/* TapDoc · leitor do PDF do laudo anterior (issue 260, parte 1 · R02b2). Desenho: processos/leitura-laudo-anterior-desenho.md.
 * Puro: recebe o que o pdf.js tira do PDF ({ info, paginas: [[{ s, x, y }]] }) e devolve os campos que achou COM CERTEZA.
 * Roda no navegador (doc/) e no node (teste). O PDF não sai do navegador (LP3).
 *  · formato 'dados'        — laudo do TapDoc novo com os dados escondidos no PDF (LP10, desde o laudo-pdf R06a-S181);
 *    (o laudo do TapDoc novo emitido antes dos dados escondidos, de 22/11 a 29/11/2026, não é lido: a tabela dele quebra os
 *    rótulos em duas linhas e o leitor não teria certeza; digita, como o de outra empresa);
 *  · formato 'tapdoc_antigo'— o TapDoc antigo (pdfmake, 2021–2026: "Quadro 1", "Relatório N° R…", "PRÓXIMAS INSPEÇÕES");
 *  · null                   — formato que o leitor não conhece: nada é preenchido.
 * Regra de ouro (issue 260): leitura errada é pior que campo vazio. Qualquer dúvida deixa o campo de fora.
 * LP11: só preenche os campos de LIGADOS (campo que errou na medição com laudos reais fica desligado até ser corrigido).
 * L2 (S274 · issue 260, parte 2; LP13): também a plaqueta, o material e o S, os componentes com as espessuras e as válvulas com o ajuste
 * (do TapDoc antigo: o material, o S, os componentes das contas da seção 9 e a válvula aferida da 7.6; a PMTA de plaqueta só nos dados
 * escondidos, porque o laudo antigo a mostra só na foto da plaqueta). */
(function (raiz) {
  'use strict';
  const VERSAO = 'L3';   // L3 (S312 · issue 375): o tampo plano com nervuras passa pela leitura dos dados escondidos (a espessura anterior não se perde)
  // LP11 (medição de 29/11/2026, S251): os campos que acertaram em todos os laudos reais medidos
  const LIGADOS = ['emissor', 'plh', 'crea', 'numero', 'data_laudo', 'tipo', 'pmta_mpa', 'categoria', 'proxima_externa', 'proxima_interna',
    'interna_nao_se_aplica', 'fluido', 'classe_fluido', 'p_operacao_mpa', 'volume_m3', 'tem_memoria_calculo',
    // L2 (medição de 03/12/2026, S274): a parte 2
    'pmta_plaqueta_mpa', 'material', 's_mpa', 'componentes', 'valvulas'];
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
    // L2 (LP13, laudo-pdf R06a-S187): a parte 2, quando o laudo a traz
    c.pmta_plaqueta_mpa = n(o.pmta_plaqueta_mpa) && o.pmta_plaqueta_mpa > 0 ? o.pmta_plaqueta_mpa : null;
    c.material = o.material && s(o.material.especificacao) ? { id: s(o.material.id), especificacao: s(o.material.especificacao), forma: s(o.material.forma) } : null;
    c.s_mpa = n(o.s_mpa) && o.s_mpa > 0 ? o.s_mpa : null;
    c.componentes = Array.isArray(o.componentes) ? o.componentes.map(limparComp).filter(Boolean) : null;
    c.valvulas = Array.isArray(o.valvulas) ? o.valvulas.filter(v => v && n(v.ajuste_mpa) && v.ajuste_mpa > 0).map(v => ({ tag: s(v.tag), ajuste_mpa: v.ajuste_mpa })) : null;
    return { formato: 'dados', campos: c, tag: s(o.tag), numero_tap: s(o.numero_tap) };
  }

  // ── L2 · a parte 2: material, S, componentes e válvulas ─────────────────
  const TIPOS_COMP = ['costado', 'eliptico', 'torisferico', 'hemisferico', 'conico', 'plano', 'plano_nervurado', 'janela'];
  const COMP_NUM = ['r_mm', 'l_mm', 'd_mm', 'fator_c', 'alfa_graus', 'eficiencia_junta', 't_min_mm'];
  const casas = t => ((String(t).split(/[.,]/)[1] || '').length);
  /** O número das contas do TapDoc antigo: ele escreve sempre com ponto decimal e sem separador de milhar ("29.182", "2950.10"). */
  const dec = t => { t = tira(t); return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null; };
  /** O resultado escrito ("29.182") bate com a conta refeita, até 1 na última casa (o TapDoc antigo às vezes corta em vez de arredondar)? */
  const confere = (conta, escrito) => { const e = dec(escrito); return e != null && Number.isFinite(conta) && Math.abs(conta - e) <= Math.pow(10, -casas(escrito)) + 1e-9; };
  /** As contas da PMTA do TapDoc antigo (seção 9): a linha "PMTA = = 29.182 MPa [6]" com o numerador em cima e o denominador embaixo.
   *  Só entra o componente cuja conta, refeita com os números escritos, dá o resultado escrito (prova de que a leitura não trocou nada). */
  function lerContas(todas, tipoTampo) {
    const i0 = todas.findIndex(l => /^9\.3 C[áa]lculo da Press[ãa]o M[áa]xima de Trabalho Admiss[íi]vel para o costado$/i.test(l.t));
    if (i0 < 0) return null;
    const fim = todas.findIndex((l, k) => k > i0 && /^10 DETERMINA[ÇC][ÃA]O DA CATEGORIA/.test(l.t));
    const L = todas.slice(i0, fim > 0 ? fim : todas.length).map(l => l.t);
    const N = '(\\d+(?:\\.\\d+)?)', sp = ' ?';
    const reSEt = new RegExp('^' + N + sp + '\\*' + sp + N + sp + '\\*' + sp + N + '$');
    const reCost = new RegExp('^' + N + ' \\+ \\(' + sp + '0\\.60?' + sp + '\\*' + sp + N + sp + '\\)$');
    const reElip = new RegExp('^' + N + ' ([+-]) \\(' + sp + '0\\.10?' + sp + '\\*' + sp + N + sp + '\\)$');
    const reTori = new RegExp('^\\(' + sp + '0\\.885' + sp + '\\*' + sp + N + sp + '\\) ([+-]) \\(' + sp + '0\\.10?' + sp + '\\*' + sp + N + sp + '\\)$');
    const reQuad = new RegExp('^' + N + '\\^2' + sp + '\\*' + sp + N + '$');
    const contas = [], tt = semAcento(tipoTampo || '').toLowerCase();
    let estranhas = 0;
    L.forEach((t, k) => {
      const mr = /^PMTA = = ([\d.]+) MPa \[\d+\]$/.exec(t);
      if (!mr) { if (/PMTA = = /.test(t)) estranhas++; return; }
      const cima = L[k - 1] || '', baixo = L[k + 1] || '', res = mr[1];
      let m = reSEt.exec(cima), d;
      if (m) {
        const S = dec(m[1]), E = dec(m[2]), tm = dec(m[3]);
        if ((d = reCost.exec(baixo))) {
          const R = dec(d[1]);
          if (dec(d[2]) === tm && confere(S * E * tm / (R + 0.6 * tm), res)) return contas.push({ S, c: { tipo: 'costado', nome: 'Costado', r_mm: R, eficiencia_junta: E, t_min_mm: tm } });
        } else if ((d = reElip.exec(baixo)) && /el[i]ptic/.test(tt)) {
          const R = dec(d[1]);
          if (dec(d[3]) === tm && confere(S * E * tm / (R + (d[2] === '+' ? 1 : -1) * 0.1 * tm), res)) return contas.push({ S, c: { tipo: 'eliptico', r_mm: R, eficiencia_junta: E, t_min_mm: tm } });
        } else if ((d = reTori.exec(baixo)) && /toriesf.*\b6 ?%/.test(tt)) {   // só o ASME 6% (0,885 L); o de 10% (1,52 L) o motor não tem
          const Lc = dec(d[1]);
          if (dec(d[3]) === tm && confere(S * E * tm / (0.885 * Lc + (d[2] === '+' ? 1 : -1) * 0.1 * tm), res)) return contas.push({ S, c: { tipo: 'torisferico', l_mm: Lc, eficiencia_junta: E, t_min_mm: tm } });
        }
      } else if ((m = reQuad.exec(cima)) && (d = reQuad.exec(baixo)) && /\breto\b/.test(tt)) {   // tampo reto (plano): t² S / (d² N)
        const tm = dec(m[1]), S = dec(m[2]), dd = dec(d[1]), C = dec(d[2]);
        if (confere(tm * tm * S / (dd * dd * C), res)) return contas.push({ S, c: { tipo: 'plano', d_mm: dd, fator_c: C, t_min_mm: tm } });
      }
      estranhas++;
    });
    return { contas, estranhas };
  }
  /** Material, S e componentes do TapDoc antigo: o Quadro 3 ("Valores para cálculo da PMTA") tem de bater com as contas. */
  function lerParte2Antigo(P, todas, Q, duas) {
    const o = { material: null, s_mpa: null, componentes: null };
    const tipoTampo = (Q.map(t => (/^Tipo do tampo (.+)$/.exec(t) || [])[1]).filter(Boolean));
    const r = lerContas(todas, tipoTampo.length === 1 ? tipoTampo[0] : '');
    // o Quadro 3
    const i3 = todas.findIndex(l => /^Quadro 3:? Valores para c[áa]lculo da PMTA$/i.test(l.t));
    const Q3 = i3 < 0 ? [] : todas.slice(i3 + 1, i3 + 30).map(l => l.t);
    const f3 = Q3.findIndex(t => /^9\.3 /.test(t)); if (f3 >= 0) Q3.length = f3;
    const q = re => Q3.map(t => re.exec(t)).filter(Boolean);
    const mat = q(/^Material do Vaso (.+)$/).map(m => tira(m[1]));
    if (mat.length === 1 && /\d/.test(mat[0])) o.material = { especificacao: mat[0] };
    const s3 = q(/^Tens[ãa]o Admiss[íi]vel ([\d.,]+) ?MPa\b/i).map(m => dec(m[1]));
    if (!r || !r.contas.length) return o;
    const Ss = r.contas.map(x => x.S);
    const S = Ss.every(x => x === Ss[0]) ? Ss[0] : null;
    if (S == null || s3.length > 1 || (s3.length === 1 && s3[0] !== S)) return { material: o.material, s_mpa: null, componentes: null };
    o.s_mpa = S;
    if (duas || r.estranhas) return o;   // duas câmaras ou uma conta que o leitor não entendeu: os componentes se digitam
    // o Quadro 3 confirma: as espessuras, o raio interno e as eficiências
    const esp = q(/^Espessura M[íi]nima ([\d.,]+) mm\b/).map(m => dec(m[1]));
    const raio = q(/^Raio Interno ([\d.,]+) mm$/).map(m => dec(m[1]));
    const eCost = q(/^Coeficiente de Costado ([\d.,]+)$/).map(m => dec(m[1]));
    const eTamp = q(/^Tampos ([\d.,]+)$/).map(m => dec(m[1]));
    const cs = r.contas.map(x => x.c);
    for (const c of cs) {
      if (esp.length && esp.indexOf(c.t_min_mm) < 0) return o;
      if (c.tipo === 'costado' && ((raio.length && raio.indexOf(c.r_mm) < 0) || (eCost.length && eCost[0] !== c.eficiencia_junta))) return o;
      if (c.tipo === 'eliptico' && raio.length && raio.indexOf(c.r_mm) < 0) return o;
      if (c.tipo !== 'costado' && c.tipo !== 'plano' && eTamp.length && eTamp[0] !== c.eficiencia_junta) return o;
      if (c.tipo === 'plano') c.eficiencia_junta = eTamp.length === 1 && eTamp[0] === 1 ? 1 : null;   // a conta do reto não escreve o E
    }
    const costados = cs.filter(c => c.tipo === 'costado'), tampos = cs.filter(c => c.tipo !== 'costado');
    if (costados.length !== 1) return o;
    const chave = c => COMP_NUM.map(k => c[k] == null ? '' : c[k]).join('|') + c.tipo;
    const tU = tampos.filter((c, i) => tampos.findIndex(x => chave(x) === chave(c)) === i);
    const NOME_T = { eliptico: 'Tampo elíptico', torisferico: 'Tampo torisférico', plano: 'Tampo reto' };
    tU.forEach(c => { c.nome = tU.length === 1 ? 'Tampos' : NOME_T[c.tipo]; });
    if (tU.length > 1 && new Set(tU.map(c => c.tipo)).size !== tU.length) return o;   // dois tampos do mesmo tipo e diferentes: qual é qual?
    o.componentes = costados.concat(tU);
    return o;
  }
  /** A válvula do TapDoc antigo: a aferida na 7.6 ("abertura foi confirmada em: X bar", sem calibração e com o lacre), e só quando a 6.2
   *  lista uma válvula só (com duas, a lista ficaria pela metade). O ajuste é a pressão de abertura confirmada. Sem TAG (o laudo não dá). */
  function lerValvulaAntiga(todas) {
    const i62 = todas.findIndex(l => /^6\.2 Identifica[çc][ãa]o dos acess[óo]rios do vaso de press[ãa]o$/.test(l.t));
    const i7 = todas.findIndex((l, k) => k > i62 && /^7 ESCOPO DA INSPE[ÇC][ÃA]O$/.test(l.t));
    if (i62 < 0 || i7 < 0) return null;
    const nV = todas.slice(i62, i7).filter(l => /^\d+\. V[áa]lvula de (Seguran[çc]a|Al[íi]vio)\b/i.test(l.t)).length;
    if (nV !== 1) return null;
    const i76 = todas.findIndex(l => /^7\.6 Aferi[çc][ãa]o da V[áa]lvula$/.test(l.t));
    const i8 = todas.findIndex((l, k) => k > i76 && /^8 C[ÁA]LCULO DA ESPESSURA/.test(l.t));
    if (i76 < 0 || i8 < 0) return null;
    const txt = todas.slice(i76 + 1, i8).map(l => l.t).filter(t => !/^(Engetap - |Contato:|www\.|N[úu]mero TAP |Relat[óo]rio N|TAG |ART: |\d{2}\/\d{2}\/\d{4} P[áa]gina )/.test(t)).join(' ');
    const ms = [...txt.matchAll(/V[áa]lvula de Seguran[çc]a, marca: .{1,60}? foi aferida .{0,120}?abertura foi confirmada em: ([\d.,]+) ?\[?(bar|kgf\/cm²|MPa|psi)\]?,? e sua press[ãa]o de assentamento .{0,160}?n[ãa]o houve a necessidade de calibra[çc][ãa]o .{0,60}?lacre: N[ºo°] ?\d+/g)];
    if (ms.length !== 1 || !/[.,]/.test(ms[0][1])) return null;   // "1 bar" sem casas: o modelo não preenchido
    const aj = pressao(ms[0][1], ms[0][2]);
    return aj != null && aj > 0 ? [{ tag: null, ajuste_mpa: aj }] : null;
  }
  /** Os componentes, as válvulas e o material vindos dos dados escondidos (LP13): só o que tem forma certa. */
  function limparComp(x) {
    if (!x || TIPOS_COMP.indexOf(x.tipo) < 0) return null;
    const c = { tipo: x.tipo, nome: (typeof x.nome === 'string' && tira(x.nome)) ? tira(x.nome).slice(0, 60) : null };
    COMP_NUM.forEach(k => { if (typeof x[k] === 'number' && Number.isFinite(x[k]) && x[k] > 0) c[k] = x[k]; });
    return c.t_min_mm != null || c.r_mm != null || c.l_mm != null || c.d_mm != null ? c : null;
  }
  /** O material do catálogo que corresponde ao texto do laudo ("ASTM A-285-C" = "SA-285 Gr. C"): um só, senão null.
   *  lista: [{ id, especificacao, forma }]. Com o mesmo nome em várias formas, vale a chapa (o casco do vaso é de chapa). */
  function materialDoCatalogo(m, lista) {
    if (!m || !Array.isArray(lista)) return null;
    if (m.id) { const x = lista.find(z => z.id === m.id); if (x) return x; }
    const cod = t => semAcento(t).toUpperCase().replace(/^(ASTM|ASME)\s+/, '').replace(/\bGR\.?\b/g, '').replace(/[^A-Z0-9]/g, '').replace(/^SA(?=\d)/, 'A');
    const k = cod(m.especificacao || '');
    if (!k || !/\d/.test(k)) return null;
    const ach = lista.filter(z => cod(z.especificacao || '') === k);
    if (ach.length === 1) return ach[0];
    const chapa = ach.filter(z => semAcento(z.forma || '').toLowerCase() === 'chapa');
    return chapa.length === 1 ? chapa[0] : null;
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
    // L2 · a parte 2 (LP13): o material, o S e os componentes das contas da seção 9; a válvula aferida da 7.6
    const p2 = lerParte2Antigo(P, todas, Q, duas);
    c.material = p2.material; c.s_mpa = p2.s_mpa; c.componentes = p2.componentes;
    c.valvulas = lerValvulaAntiga(todas);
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
    LIGADOS.forEach(k => { const v = r.campos[k]; if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) campos[k] = v; });
    return { formato: r.formato, versao: VERSAO, campos, tag: r.tag || null, numero_tap: r.numero_tap || null };
  }
  /** A mesma TAG? Compara sem espaços, hífens e zeros à esquerda ("VP-01" = "VP 01" = "vp01"; "VP-1" ≠ "VP-01" não importa: ambos viram "VP1"). */
  function mesmaTag(a, b) {
    const n = t => semAcento(t).toUpperCase().replace(/[\s\-_./]/g, '').replace(/(^|[A-Z])0+(?=\d)/g, '$1');
    return !!a && !!b && n(a) === n(b);
  }
  /** Os dados escondidos do laudo novo (LP10): o texto que vai nas palavras-chave (Keywords) do PDF. */
  function dadosParaPdf(o) { return MARCA_DADOS + JSON.stringify(Object.assign({ v: 1 }, o || {})); }

  const LeitorLaudo = { ler, mesmaTag, dadosParaPdf, materialDoCatalogo, numero, pressao, volume, dataISO, linhasDe, versao: VERSAO, LIGADOS, MARCA_DADOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = LeitorLaudo;
  else raiz.LeitorLaudo = LeitorLaudo;
})(typeof window !== 'undefined' ? window : this);
