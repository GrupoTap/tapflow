/* TapDoc · leitor do PDF do laudo anterior (issue 260, parte 1 · R02b2). Desenho: processos/leitura-laudo-anterior-desenho.md.
 * Puro: recebe o que o pdf.js tira do PDF ({ info, paginas: [[{ s, x, y }]] }) e devolve os campos que achou COM CERTEZA.
 * Roda no navegador (doc/) e no node (teste). O PDF não sai do navegador (LP3).
 *  · formato 'dados'        — laudo do TapDoc novo com os dados escondidos no PDF (LP10, desde o laudo-pdf R06a-S181);
 *    (o laudo do TapDoc novo emitido antes dos dados escondidos, de 22/11 a 29/11/2026, não é lido: a tabela dele quebra os
 *    rótulos em duas linhas e o leitor não teria certeza; digita, como o de outra empresa);
 *  · formato 'tapdoc_antigo'— o TapDoc antigo (pdfmake, 2021–2026: "Quadro 1", "Relatório N° R…", "PRÓXIMAS INSPEÇÕES");
 *  · null                   — formato que o leitor não conhece: nada é preenchido.
 * Regra de ouro (issue 260): leitura errada é pior que campo vazio. Qualquer dúvida deixa o campo de fora.
 * LP11: só preenche os campos de LIGADOS (campo que errou na medição com laudos reais fica desligado até ser corrigido). */
(function (raiz) {
  'use strict';
  const VERSAO = 'L1';
  // LP11 (medição de 29/11/2026, S251): os campos que acertaram em todos os laudos reais medidos
  const LIGADOS = ['emissor', 'plh', 'crea', 'numero', 'data_laudo', 'tipo', 'pmta_mpa', 'categoria', 'proxima_externa', 'proxima_interna',
    'interna_nao_se_aplica', 'fluido', 'classe_fluido', 'p_operacao_mpa', 'volume_m3', 'tem_memoria_calculo'];
  const MARCA_DADOS = 'TAPDOC-LAUDO:';
  const EM_MPA = { 'bar': 0.1, 'kgf/cm²': 0.0980665, 'kgf/cm2': 0.0980665, 'mpa': 1, 'psi': 0.00689476 };
  const ROMANO = { 'I': 'I', 'II': 'II', 'III': 'III', 'IV': 'IV', 'V': 'V' };

  const tira = s => String(s == null ? '' : s).normalize('NFC').replace(/\s+/g, ' ').trim();
  const semAcento = s => tira(s).normalize('NFD').replace(/[̀-ͯ]/g, '');

  /** Número com certeza: "14.48", "14,48", "1.000,5" (regra 50); "1.000" (ponto com 3 casas e sem vírgula) é dúvida → null. */
  function numero(t) {
    t = tira(t);
    if (!/^-?\d[\d.,]*$/.test(t)) return null;
    if (t.indexOf(',') >= 0 && t.indexOf('.') >= 0) {
      if (!/^-?\d{1,3}(\.\d{3})+,\d+$/.test(t)) return null;
      t = t.replace(/\./g, '').replace(',', '.');
    } else if (t.indexOf(',') >= 0) {
      if ((t.match(/,/g) || []).length > 1) return null;
      t = t.replace(',', '.');
    } else if (t.indexOf('.') >= 0) {
      if ((t.match(/\./g) || []).length > 1) return null;
      if (/^-?\d{1,3}\.\d{3}$/.test(t)) return null;   // "1.000": mil ou um? dúvida
    }
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  }
  /** Pressão com a unidade escrita: devolve MPa ou null (unidade desconhecida). */
  function pressao(valor, unidade) {
    const n = numero(valor), k = EM_MPA[String(unidade || '').toLowerCase().replace(/[\[\]]/g, '')];
    if (n == null || !k) return null;
    return Math.round(n * k * 1e6) / 1e6;
  }
  function volume(valor, unidade) {
    const n = numero(valor), u = semAcento(unidade).toLowerCase();
    if (n == null || n <= 0) return null;
    if (/^(litros?|l)$/.test(u)) return Math.round(n / 1000 * 1e6) / 1e6;
    if (/^m(3|³)$/.test(u) || u === 'm3' || unidade === 'm³') return Math.round(n * 1e6) / 1e6;
    return null;
  }
  function dataISO(t) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(tira(t));
    if (!m) return null;
    const d = +m[1], me = +m[2], a = +m[3];
    if (me < 1 || me > 12 || d < 1 || d > 31 || a < 1990 || a > 2100) return null;
    const dt = new Date(Date.UTC(a, me - 1, d));
    if (dt.getUTCDate() !== d) return null;
    return m[3] + '-' + m[2] + '-' + m[1];
  }

  /** As linhas de cada página: os itens na mesma altura (±2 pt), da esquerda para a direita. */
  function linhasDe(pag) {
    const it = (pag || []).filter(i => tira(i.s) !== '').slice().sort((a, b) => b.y - a.y || a.x - b.x);
    const L = [];
    it.forEach(i => { let l = L.find(z => Math.abs(z.y - i.y) < 2); if (!l) { l = { y: i.y, c: [] }; L.push(l); } l.c.push(i); });
    L.sort((a, b) => b.y - a.y);
    return L.map(l => { l.c.sort((a, b) => a.x - b.x); // o pdfmake quebra a palavra no hífen em dois itens ("VP-" e "TESTE"): junta sem o espaço
      return { y: l.y, c: l.c, t: tira(l.c.reduce((a, c, i) => a + (i && !(/[A-Za-zÀ-ÿ0-9]-$/.test(a) && /^[A-Za-zÀ-ÿ0-9]/.test(c.s)) ? ' ' : '') + c.s, '')) }; });
  }
  /** Um valor só: todas as ocorrências iguais; nenhuma ou diferentes = null. */
  function unico(lista) {
    const v = lista.filter(x => x != null && x !== '');
    if (!v.length) return null;
    return v.every(x => x === v[0]) ? v[0] : null;
  }

  // ── o laudo novo com os dados escondidos (LP10) ──────────────────────────
  function lerDados(info) {
    const k = String((info && (info.Keywords || info.keywords)) || '');
    const i = k.indexOf(MARCA_DADOS);
    if (i < 0) return null;
    let o; try { o = JSON.parse(k.slice(i + MARCA_DADOS.length)); } catch (e) { return null; }
    if (!o || o.v !== 1) return null;
    const c = {};
    const s = x => (typeof x === 'string' && tira(x)) ? tira(x) : null;
    const n = x => (typeof x === 'number' && Number.isFinite(x)) ? x : null;
    const d = x => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)) ? x : null;
    c.emissor = s(o.emissor); c.plh = s(o.plh); c.crea = s(o.crea); c.numero = s(o.numero); c.data_laudo = d(o.data);
    c.tipo = ['periodica', 'inicial', 'extraordinaria'].indexOf(o.tipo) >= 0 ? o.tipo : null;
    c.pmta_mpa = n(o.pmta_mpa); c.categoria = ROMANO[o.categoria] || null;
    c.proxima_externa = d(o.proxima_externa); c.proxima_interna = d(o.proxima_interna);
    c.interna_nao_se_aplica = o.interna_nao_se_aplica === true ? true : (c.proxima_interna ? false : null);
    c.fluido = s(o.fluido); c.classe_fluido = /^[ABCD]$/.test(o.classe_fluido || '') ? o.classe_fluido : null;
    c.p_operacao_mpa = n(o.p_operacao_mpa); c.volume_m3 = n(o.volume_m3) && o.volume_m3 > 0 ? o.volume_m3 : null;
    c.tem_memoria_calculo = o.tem_memoria_calculo === true ? true : null;
    return { formato: 'dados', campos: c, tag: s(o.tag), numero_tap: s(o.numero_tap) };
  }

  // ── a ART como texto (PLH e CREA; LP7) ──────────────────────────────────
  function lerArt(P, artCab) {
    let plh = null, crea = null, ok = false;
    P.forEach(L => {
      const i = L.findIndex(l => /^1\. Respons[áa]vel T[ée]cnico$/i.test(l.t));
      if (i < 0) return;
      const nArt = unico(L.map(l => (/^N[ºo°] (MG\d{8,})$/.exec(l.t) || [])[1]).filter(Boolean));
      if (!artCab || nArt !== artCab) return;   // a ART tem de ser a do cabeçalho do laudo
      const nome = L[i + 1] && L[i + 1].t;
      if (nome && /^[A-ZÀ-Ü][A-ZÀ-Ü .']{5,}$/.test(nome)) plh = nome;
      const r = L.slice(i + 1, i + 6).map(l => (/^Registro: ([A-Z]{2}\d{5,}[A-Z]?)\b/.exec(l.t) || [])[1]).filter(Boolean);
      if (r.length === 1) crea = r[0];
      ok = true;
    });
    return ok ? { plh, crea } : { plh: null, crea: null };
  }

  // ── o TapDoc antigo (pdfmake) ───────────────────────────────────────────
  function lerAntigo(P) {
    const todas = [].concat(...P), txt = todas.map(l => l.t);
    const engetap = txt.some(t => /^Engetap - Engenharia com Tecnologia Aplicada$/.test(t));
    const nums = txt.map(t => (/^Relat[óo]rio N[°ºo] (R\d{4}-\d{3}(?: Rev\.? ?\d+)?)$/.exec(t) || [])[1]).filter(Boolean);
    const iQ = P.findIndex(L => L.some(l => /^Quadro 1 [-‑–] Descri[çc][õo]es do equipamento\.?$/.test(l.t)));
    if (!engetap || !nums.length || iQ < 0) return null;
    const c = {};
    c.emissor = 'Engetap';
    c.numero = unico(nums);
    const tags = txt.map(t => (/^TAG (\S.*)$/.exec(t) || [])[1]).filter(Boolean);
    const taps = txt.map(t => (/^N[úu]mero TAP (\S+)$/.exec(t) || [])[1]).filter(Boolean);
    const arts = txt.map(t => (/^ART: (MG\d{8,})$/.exec(t) || [])[1]).filter(Boolean);
    // a capa: "INSPEÇÃO PERIÓDICA" e "Inspeção Periódica realizada em dd/mm/aaaa"
    const capa = (P[0] || []).map(l => l.t);
    const TIPO = { 'PERIODICA': 'periodica', 'INICIAL': 'inicial', 'EXTRAORDINARIA': 'extraordinaria' };
    c.tipo = unico(capa.map(t => { const m = /^INSPE[ÇC][ÃA]O (PERI[ÓO]DICA|INICIAL|EXTRAORDIN[ÁA]RIA)$/.exec(semAcento(t).toUpperCase()); return m ? TIPO[m[1]] : null; }));
    c.data_laudo = unico(capa.map(t => { const m = /realizada em (\d{2}\/\d{2}\/\d{4})$/.exec(t); return m ? dataISO(m[1]) : null; }));
    // o Quadro 1: das linhas depois do título até "As informações apresentadas"
    const Q = [];
    for (let k = iQ; k < P.length && k <= iQ + 1; k++) {
      const L = P[k]; let dentro = k > iQ;
      for (const l of L) {
        if (/^Quadro 1 [-‑–] /.test(l.t)) { dentro = true; continue; }
        if (!dentro) continue;
        if (/^As informa[çc][õo]es apresentadas/.test(l.t) || /^Figura \d/.test(l.t) || /^Engetap - /.test(l.t)) { dentro = false; k = P.length; break; }
        Q.push(l.t);
      }
    }
    const rot = (re) => Q.map(t => re.exec(t)).filter(Boolean);
    // vaso de mais de uma câmara (o Quadro 1 traz dois valores na linha: "PMTA 17.33 bar 10.19 bar"): o Quadro 1 não é lido (digita, como a PMTA por câmara)
    const duas = Q.some(t => /^(PMTA|Press[ãa]o de opera[çc][ãa]o) [\d.,]+ ?\S+ [\d.,]+/.test(t)) || Q.some(t => /^(PMTA|Press[ãa]o de opera[çc][ãa]o) (vaso|tanque|interno|externo|c[âa]mara)/i.test(t));
    const um = (lista, f) => { const v = lista.map(f); return v.some(x => x == null) ? null : unico(v); };
    const UNP = '(bar|kgf\\/cm²|kgf\\/cm2|MPa|psi)';
    c.volume_m3 = um(rot(/^Volume ([\d.,]+) ?(litros?|m³|m3)$/i), m => volume(m[1], m[2]));
    const fl = rot(/^Fluido (.+)$/).map(m => tira(m[1]));
    c.fluido = fl.length === 1 && !/^[-–—]$/.test(fl[0]) ? fl[0] : null;
    const pq = um(rot(new RegExp('^PMTA ([\\d.,]+) ?' + UNP + '$', 'i')), m => pressao(m[1], m[2]));
    c.p_operacao_mpa = um(rot(new RegExp('^Press[ãa]o de opera[çc][ãa]o ([\\d.,]+) ?' + UNP + '$', 'i')), m => pressao(m[1], m[2]));
    c.classe_fluido = um(rot(/^Classe do fluido ([ABCD])$/), m => m[1]);
    c.categoria = um(rot(/^Categoria segundo NR ?-?13 (I|II|III|IV|V) \(/), m => m[1]);
    // a seção da categoria confirma o Quadro 1: "Categoria do Vaso de Pressão: IV" e "Tipo do Fluido: Ar comprimido - Classe C"
    const corrido0 = todas.map(l => l.t).join(' ');
    const cat10 = [...corrido0.matchAll(/Categoria do Vaso de Press[ãa]o: ((?:I ?){1,3}V?|I ?V|V)\b/g)].map(m => m[1].replace(/ /g, ''));
    const tf10 = [...corrido0.matchAll(/Tipo do Fluido: (.+?) - Classe ([ABCD])\b/g)];
    if (cat10.length && !(cat10.length === 1 && cat10[0] === c.categoria)) c.categoria = null;
    if (tf10.length !== 1 || tf10[0][2] !== c.classe_fluido) c.classe_fluido = null;
    if (tf10.length !== 1 || !c.fluido || semAcento(tf10[0][1]).toLowerCase() !== semAcento(c.fluido).toLowerCase()) c.fluido = null;
    if (duas) { c.volume_m3 = c.fluido = c.classe_fluido = c.p_operacao_mpa = c.categoria = null; }
    // a PMTA atribuída: a da conclusão ("poderá operar até uma PMTA de X [bar]"), que tem de bater com a do Quadro 1
    const corrido = todas.map(l => l.t).join(' ');
    const pc = [...corrido.matchAll(/poder[áa] operar at[ée] uma PMTA de ([\d.,]+) ?\[?(bar|kgf\/cm²|MPa|psi)\]?/gi)].map(m => pressao(m[1], m[2]));
    const pConc = pc.length && pc.every(x => x != null && x === pc[0]) ? pc[0] : null;
    c.pmta_mpa = !duas && pConc != null && pq != null && Math.abs(pConc - pq) < 1e-6 ? pConc : null;
    // a seção da categoria ("P * V = 0.70 * 3.90", P em MPa e V em m³) tem de bater com o Quadro 1; diferente, o laudo se contradiz: fica de fora
    const pv = [...corrido.matchAll(/P \* V = ([\d.,]+) \* ([\d.,]+) =/g)];
    if (pv.length === 1) {
      const P10 = numero(pv[0][1]), V10 = numero(pv[0][2]);
      const casas = t => ((String(t).split(/[.,]/)[1] || '').length);
      const perto = (a, b, t) => a != null && b != null && Math.abs(a - b) <= 0.5 * Math.pow(10, -casas(t)) + 1e-9;
      if (c.p_operacao_mpa != null && !perto(Math.abs(c.p_operacao_mpa), P10, pv[0][1])) c.p_operacao_mpa = null;
      if (c.volume_m3 != null && !perto(c.volume_m3, V10, pv[0][2])) c.volume_m3 = null;
    }
    // as próximas: a tabela da seção "PRÓXIMAS INSPEÇÕES"
    let ext = [], int = [], intNa = false, achou = false;
    P.forEach((L, k) => {
      const i = L.findIndex(l => /^\d+ PR[ÓO]XIMAS INSPE[ÇC][ÕO]ES$/.test(l.t));
      if (i < 0) return;
      achou = true;
      // a tabela pode passar para a página seguinte (o texto da redução dos prazos vem antes dela): vai até "ANEXOS"
      const seg = L.slice(i + 1).concat(P[k + 1] || []), fim = seg.findIndex(l => /^\d+ ANEXOS$/.test(l.t));
      (fim >= 0 ? seg.slice(0, fim) : seg.slice(0, 40)).forEach(l => {
        let m = /^Inspe[çc][ãa]o Externa .*?(\d{2}\/\d{2}\/\d{4})$/.exec(l.t); if (m) ext.push(dataISO(m[1]));
        m = /^Inspe[çc][ãa]o Interna(.*)$/.exec(l.t);
        if (m) { const d = /(\d{2}\/\d{2}\/\d{4})$/.exec(m[1]); if (d) int.push(dataISO(d[1])); else if (/n[ãa]o se aplica/i.test(m[1])) intNa = true; }   // só escrito; o traço ("-") é dúvida
      });
    });
    if (achou) {
      c.proxima_externa = ext.length === 1 ? ext[0] : null;
      c.proxima_interna = int.length === 1 && !intNa ? int[0] : null;
      c.interna_nao_se_aplica = intNa && !int.length ? true : (c.proxima_interna ? false : null);
    }
    c.tem_memoria_calculo = txt.some(t => /^\d+(\.\d+)? (C[áa]lculo da Press[ãa]o M[áa]xima de Trabalho Admiss[íi]vel|VERIFICA[ÇC][ÃA]O DA PRESS[ÃA]O M[ÁA]XIMA)/i.test(t)) ? true : null;
    const art = lerArt(P, unico(arts));
    c.plh = art.plh; c.crea = art.crea;
    return { formato: 'tapdoc_antigo', campos: c, tag: unico(tags), numero_tap: unico(taps) };
  }

  /** Lê o laudo. Devolve { formato, versao, campos (só os ligados e achados), tag, numero_tap }. */
  function ler(entrada) {
    entrada = entrada || {};
    const info = entrada.info || {};
    let r = lerDados(info);
    if (!r) {
      const P = (entrada.paginas || []).map(linhasDe);
      r = lerAntigo(P);
    }
    if (!r) return { formato: null, versao: VERSAO, campos: {}, tag: null, numero_tap: null };
    const campos = {};
    LIGADOS.forEach(k => { const v = r.campos[k]; if (v != null && v !== '') campos[k] = v; });
    return { formato: r.formato, versao: VERSAO, campos, tag: r.tag || null, numero_tap: r.numero_tap || null };
  }
  /** A mesma TAG? Compara sem espaços, hífens e zeros à esquerda ("VP-01" = "VP 01" = "vp01"; "VP-1" ≠ "VP-01" não importa: ambos viram "VP1"). */
  function mesmaTag(a, b) {
    const n = t => semAcento(t).toUpperCase().replace(/[\s\-_./]/g, '').replace(/(^|[A-Z])0+(?=\d)/g, '$1');
    return !!a && !!b && n(a) === n(b);
  }
  /** Os dados escondidos do laudo novo (LP10): o texto que vai nas palavras-chave (Keywords) do PDF. */
  function dadosParaPdf(o) { return MARCA_DADOS + JSON.stringify(Object.assign({ v: 1 }, o || {})); }

  const LeitorLaudo = { ler, mesmaTag, dadosParaPdf, numero, pressao, volume, dataISO, linhasDe, versao: VERSAO, LIGADOS, MARCA_DADOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = LeitorLaudo;
  else raiz.LeitorLaudo = LeitorLaudo;
})(typeof window !== 'undefined' ? window : this);
