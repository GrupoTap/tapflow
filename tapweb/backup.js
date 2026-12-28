// backup.js — o Backup de um cliente (S402, issue 551), como no TapWeb antigo: a nuvem na barra abre a lista dos itens, a pessoa marca e baixa
// um .zip com Serviço / Título do item / o Registro de Segurança em PDF e as pastas da Documentação com os arquivos.
// O zip é montado aqui no computador, sem compactar (PDF já vem compactado) e sem segurar tudo na memória: cada arquivo vira um pedaço (Blob).
// Usa do index.html: $, esc, ponte, plural, erroDe, daPagina, dataBR, diaDe.
'use strict';
(() => {
  const SERVICO = 'Inspeção de Vasos de Pressão', LIMITE = 1.5e9;   // passou de 1,5 GB: continua em outro zip (parte 2, 3…)
  const NOMES = { relatorio:'Relatório de Inspeção', resumo:'Resumo da Inspeção', certificado_valvula:'Certificado de Válvula', certificado_manometro:'Certificado de Manômetro',
    registro_seguranca:'Registro de Segurança', prontuario:'Prontuário', art:'ART', avulso:'Documento' };
  const texto = t => new TextEncoder().encode(t);

  /* ── o zip ── */
  const TAB = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  function crc32(b){ let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TAB[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  class Zip {
    constructor(){ this.pedacos = []; this.fim = []; this.pos = 0; this.n = 0; const d = new Date();
      this.hora = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1; this.dia = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate(); }
    async por(caminho, blob){
      const nome = texto(caminho), crc = crc32(new Uint8Array(await blob.arrayBuffer()));
      // assinatura, versão, nome em UTF-8 (bit 11), sem compactar, hora, dia, crc, tamanho duas vezes, tamanho do nome
      const meio = v => { v.u16(20); v.u16(0x800); v.u16(0); v.u16(this.hora); v.u16(this.dia); v.u32(crc); v.u32(blob.size); v.u32(blob.size); v.u16(nome.length); v.u16(0); };
      const a = campos(30); a.u32(0x04034b50); meio(a);
      const c = campos(46); c.u32(0x02014b50); c.u16(20); meio(c); c.u16(0); c.u16(0); c.u16(0); c.u32(0); c.u32(this.pos);
      this.pedacos.push(a.b, nome, blob); this.fim.push(c.b, nome); this.pos += 30 + nome.length + blob.size; this.n++;
    }
    fechar(){
      const tam = this.fim.reduce((s, x) => s + x.length, 0), f = campos(22);
      f.u32(0x06054b50); f.u16(0); f.u16(0); f.u16(this.n); f.u16(this.n); f.u32(tam); f.u32(this.pos); f.u16(0);
      return new Blob([...this.pedacos, ...this.fim, f.b], { type:'application/zip' });
    }
  }
  function campos(n){ const b = new Uint8Array(n), v = new DataView(b.buffer); let p = 0; return { b, u16(x){ v.setUint16(p, x, true); p += 2; }, u32(x){ v.setUint32(p, x, true); p += 4; } }; }

  /* ── os nomes: o Windows não aceita alguns sinais, nem dois iguais na mesma pasta (nem mudando só a maiúscula) ── */
  const limpo = t => String(t == null ? '' : t).normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/\s+/g, ' ').trim().slice(0, 90).replace(/[. ]+$/, '') || 'sem nome';
  function unico(usados, base, ext){ let n = 1, t = base + ext; while (usados.has(t.toLowerCase())) t = base + ' (' + ++n + ')' + ext; usados.add(t.toLowerCase()); return t; }
  const tituloDe = v => v.titulo || [v.tag, v.nome].filter(Boolean).join(' · ');
  function caminhoDe(d, tag){
    const nome = d.titulo ? d.titulo.replace(/\.pdf$/i, '') : [NOMES[d.tipo] || 'Documento', tag, d.numero && String(d.numero).replace(/\//g, '-'), d.revisao ? 'rev ' + d.revisao : ''].filter(Boolean).join(' ');
    const pastas = d.pasta.length ? d.pasta : d.titulo ? [] : ['Inspeções ' + String(d.data_inspecao || d.data).slice(0, 4)];   // o do laudo não tem pasta: vai na do ano
    return [...pastas.map(limpo), limpo(nome) + (d.situacao === 'substituido' ? ' (substituído)' : '')].join('/');
  }

  /* ── o Registro de Segurança em PDF, com os textos do portal (app.js) para o livro que não trouxe os do TapWeb antigo ── */
  let carregando = null;
  const comLivro = () => carregando = carregando || new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'livro-pdf.js?v=1';
    s.onload = ok; s.onerror = () => { carregando = null; s.remove(); erro(new Error('Não consegui carregar o gerador do Registro de Segurança.')); }; document.head.append(s); });
  const num = v => Number(v).toLocaleString('pt-BR', { minimumFractionDigits:1, maximumFractionDigits:3 });
  const ORIGEM = { escritorio:'Escritório', antigo:'TapWeb antigo' };
  async function livroPdf(v, l){
    await comLivro();
    const que = v.caldeira ? 'da caldeira' : v.outro_servico ? 'do item' : 'do vaso', c = l.cliente || {};
    const termo = l.termo || 'Este é o Registro de Segurança ' + (v.caldeira ? 'da caldeira ' + v.tag : v.outro_servico ? 'do item ' + v.tag + ' (' + v.servico + ')' : 'do vaso de pressão ' + v.tag) + ', da empresa ' + v.empresa + ', unidade ' + v.unidade
      + ', mantido em sistema informatizado' + (v.outro_servico ? '' : ', conforme o item ' + (v.caldeira ? '13.4.1.8' : '13.5.1.7') + ' da NR-13') + '. Aqui ficam registradas as ocorrências importantes, capazes de influir nas condições de segurança ' + que
      + ', e as inspeções de segurança. As anotações são numeradas em sequência. Nenhuma é apagada: a que tiver erro é corrigida por outra anotação, e as duas continuam no livro.'
      + (v.caldeira ? ' Se a caldeira for considerada inadequada para uso, este registro recebe o encerramento formal (item 13.4.1.9) e não aceita mais anotações.' : '');
    const ficha = [['TAG', v.tag], ['Nome', v.nome], ['Serviço', v.outro_servico && v.servico], ['Número TAP', v.numero_tap], ['Empresa', v.empresa], ['CNPJ', c.cnpj], ['Unidade', v.unidade], ['Endereço', c.endereco], ['Setor', v.setor],
      ['Categoria', v.categoria], ['Grupo de risco', v.grupo_risco], ['Volume', v.volume_m3 != null && num(v.volume_m3) + ' m³'], ['PMTA', v.pmta_mpa != null && num(v.pmta_mpa) + ' MPa'], ['Pressão de teste (PTH)', v.pth_mpa != null && num(v.pth_mpa) + ' MPa'],
      ['Fluido', v.fluido && v.fluido + (v.classe_fluido ? ' (classe ' + v.classe_fluido + ')' : '')], ['Nº de série', v.numero_serie], ['Ano de fabricação', v.ano_fabricacao], ['CAF', v.caf], ['Edição do código ASME', v.edicao_asme]].filter(x => x[1]).map(x => [x[0], String(x[1])]);
    const notas = l.anotacoes.slice().sort((a, b) => a.numero - b.numero);
    const r = await window.montarLivro({ titulo:'Registro de Segurança', subtitulo:[v.tag, v.nome, v.empresa].filter(Boolean).join(' · '),
      daCaracterizacao:'Caracterização Técnica ' + (v.caldeira ? 'da Caldeira' : v.outro_servico ? 'do Item' : 'do Vaso'), caracterizacao:l.caracterizacao || ficha,
      termo:termo + (l.aberto_em ? '\nAberto em ' + dataBR(l.aberto_em) + '.' : '') + (l.encerrado ? '\nEncerrado em ' + dataBR(l.encerrado.data) + ', pela anotação ' + l.encerrado.numero + '.' : ''),
      nota:(notas.length ? 'Livro inteiro, com ' + plural(notas.length, 'anotação', 'anotações') : 'Nenhuma anotação no livro ainda') + '. Emitido em ' + diaDe(new Date()) + '. As folhas assinadas são arquivos à parte, na mesma pasta deste.',
      anotacoes:notas.map(a => ({ numero:a.numero, titulo:dataBR(a.data) + ' · ' + a.titulo, texto:a.texto,
        marca:a.sem_efeito_em ? 'SEM EFEITO' + (a.motivo ? ': ' + a.motivo : '') : a.corrigida_por.length ? 'Corrigida pela anotação ' + a.corrigida_por.join(', ') : a.corrige ? 'Corrige a anotação ' + a.corrige : '',
        linhas:['Por ' + (a.quem || ORIGEM[a.origem] || 'Cliente') + (a.entrou_em ? ', no livro desde ' + diaDe(a.entrou_em) : ''), a.folha && 'Folha assinada' + (a.folha.numero ? ' nº ' + a.folha.numero : '') + '.', a.anexo && 'Arquivo: ' + a.anexo].filter(Boolean) })),
      juntar:[], rodape:'Registro de Segurança · ' + v.tag });
    return r.blob;
  }

  /* ── a janela ── */
  const IC = { espera:['<circle cx="12" cy="12" r="10"/><path d="M7 12h10"/>', 'Não baixado'], indo:['', 'Baixando'], ok:['<circle cx="12" cy="12" r="10"/><path d="m7 12.5 3.4 3.4L17 9"/>', 'Pronto'],
    falta:['<circle cx="12" cy="12" r="10"/><path d="M12 6.5v7M12 17v.2"/>', 'Faltou arquivo'] };
  const status = k => '<span class="bk-st ' + k + '" title="' + IC[k][1] + '">' + (k === 'indo' ? '<i class="bk-roda"></i>' : '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k][0] + '</svg>') + '<span class="bk-so">' + IC[k][1] + '</span></span>';
  const marca = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11M7 10l5 5 5-5M4 20h16"/></svg>';

  window.abrirBackup = empresa => {
    const S = { itens:[], marcados:new Set(), sit:{}, busca:'', unidade:null, baixando:false, parar:false, dados:null, vez:0 };
    const j = document.createElement('dialog'); j.className = 'bk'; j.setAttribute('aria-labelledby', 'bkTit');
    j.innerHTML = '<div class="bk-h"><h2 id="bkTit">Backup</h2><button type="button" class="bk-x" aria-label="Fechar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button></div>'
      + '<div class="bk-b"><div class="bk-f"><form class="bk-busca" role="search"><input type="search" id="bkBusca" placeholder="O que deseja procurar?" aria-label="O que deseja procurar?" autocomplete="off"><button aria-label="Procurar"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg></button></form>'
      + '<select id="bkUni" aria-label="Unidade" hidden></select></div><div id="bkLista"><p class="vazio">Carregando…</p></div><div class="paginas" id="bkPag"></div></div>'
      + '<div class="bk-and" id="bkAnd" hidden><p class="bk-aviso"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 22 20.5H2ZM12 10v5M12 17.6v.2"/></svg><span><b>Deixe esta janela aberta até o fim.</b> Se ela for fechada, o backup para. Você pode usar outras abas e programas enquanto isso.</span></p>'
      + '<div class="bk-conta"><b id="bkFalta"></b><span id="bkQuanto"></span></div><progress id="bkBarra" max="1" value="0" aria-label="Andamento do backup"></progress></div>'
      + '<div class="bk-p"><p id="bkMsg" role="status"></p><button type="button" class="btn pri" id="bkBaixar" disabled>' + marca + '<span>Baixar Todos</span></button></div>';
    document.body.append(j); j.showModal();
    const vivo = () => j.isConnected, msg = (t, ruim) => { $('bkMsg').textContent = t || ''; $('bkMsg').className = ruim ? 'ruim' : ''; };
    const fechar = () => { S.parar = true; j.close(); };
    j.addEventListener('close', () => j.remove());
    j.addEventListener('cancel', ev => { if (S.baixando) ev.preventDefault(); });          // o Esc não para o que está baixando; o X para
    j.querySelector('.bk-x').addEventListener('click', async () => { if (!S.baixando || await perguntar('Parar o backup?', 'O que já foi baixado até aqui se perde.')) fechar(); });
    j.querySelector('.bk-busca').addEventListener('submit', ev => ev.preventDefault());
    $('bkBusca').addEventListener('input', () => { S.busca = $('bkBusca').value; listar(); });
    $('bkUni').addEventListener('change', () => { S.unidade = $('bkUni').value; ler(); });
    $('bkBaixar').addEventListener('click', baixar);

    /** A pergunta do antigo, por cima da janela. */
    function perguntar(linha, forte){
      return new Promise(ok => {
        const p = document.createElement('dialog'); p.className = 'bk bk-perg'; p.setAttribute('aria-label', linha);
        p.innerHTML = '<div class="bk-h"><p>' + esc(linha) + '<br><b>' + esc(forte) + '</b></p></div><div class="bk-p"><button type="button" class="btn" data-r="">Não</button><button type="button" class="btn sim" data-r="1">Sim</button></div>';
        p.addEventListener('click', ev => { const b = ev.target.closest('[data-r]'); if (b) p.close(b.dataset.r); });
        p.addEventListener('close', () => { p.remove(); ok(p.returnValue === '1'); });
        document.body.append(p); p.showModal();
      });
    }
    const filtrados = () => { const q = S.busca.trim().toLowerCase(); return S.itens.filter(x => !q || [tituloDe(x), x.tag, x.numero_tap, x.servico].join(' ').toLowerCase().includes(q)); };
    const chave = x => x.id || 'soltos';
    function botao(){
      const n = S.marcados.size, b = $('bkBaixar');
      b.disabled = !n || S.baixando; b.querySelector('span').textContent = S.baixando ? 'Baixando…' : n && n < S.itens.length ? 'Baixar ' + n + ' de ' + S.itens.length : 'Baixar Todos';
      const t = $('bkTodos'), f = filtrados(); if (t){ const m = f.filter(x => S.marcados.has(chave(x))).length; t.checked = m > 0 && m === f.length; t.indeterminate = m > 0 && m < f.length; }
    }
    function listar(){
      const f = filtrados(), aqui = daPagina('bkPag', f, S.unidade + '|' + S.busca, listar), tr = S.baixando ? ' disabled' : '';
      $('bkLista').innerHTML = !f.length ? '<p class="vazio">' + (S.itens.length ? 'Nada com essa busca.' : 'Nenhum item nesta unidade.') + '</p>'
        : '<table><thead><tr><th scope="col"><input type="checkbox" id="bkTodos" aria-label="Marcar todos"' + tr + '></th><th scope="col">Título</th><th scope="col">Tag</th><th scope="col">Número Tap</th><th scope="col">Status</th></tr></thead><tbody>'
          + aqui.map(x => '<tr><td><input type="checkbox" data-i="' + chave(x) + '" aria-label="' + esc(tituloDe(x)) + '"' + (S.marcados.has(chave(x)) ? ' checked' : '') + tr + '></td><th scope="row">' + esc(tituloDe(x)) + '</th><td data-r="Tag">' + esc(x.tag || '—')
            + '</td><td data-r="Número Tap">' + esc(x.numero_tap || '—') + '</td><td data-r="Status" data-st="' + chave(x) + '">' + status(S.sit[chave(x)] || 'espera') + '</td></tr>').join('') + '</tbody></table>';
      if ($('bkTodos')) $('bkTodos').addEventListener('change', ev => { f.forEach(x => ev.target.checked ? S.marcados.add(chave(x)) : S.marcados.delete(chave(x))); listar(); $('bkTodos').focus(); });
      $('bkLista').querySelectorAll('[data-i]').forEach(c => c.addEventListener('change', () => { if (c.checked) S.marcados.add(c.dataset.i); else S.marcados.delete(c.dataset.i); botao(); }));
      botao();
    }
    function situacao(k, s){ S.sit[k] = s; const c = $('bkLista').querySelector('[data-st="' + k + '"]'); if (c) c.innerHTML = status(s); }
    async function ler(){
      const minha = ++S.vez; S.itens = []; S.marcados.clear(); S.sit = {}; msg(''); $('bkPag').innerHTML = ''; $('bkLista').innerHTML = '<p class="vazio">Carregando…</p>'; $('bkBaixar').disabled = true;
      try{
        const r = await ponte({ acao:'backup', empresa, unidade:S.unidade || undefined }); if (!vivo() || minha !== S.vez) return;
        S.dados = r; S.unidade = r.unidade;
        S.itens = r.itens.concat(r.soltos ? [{ id:null, titulo:'Documentos sem item (' + r.soltos + ')', tag:'', numero_tap:'', servico:'' }] : []);
        $('bkUni').hidden = r.unidades.length < 2;
        $('bkUni').innerHTML = r.unidades.map(u => '<option value="' + esc(u.hub_id) + '"' + (u.hub_id === r.unidade ? ' selected' : '') + '>' + esc(u.nome) + '</option>').join('');
        listar();
      }catch(e){ if (vivo() && minha === S.vez){ $('bkLista').innerHTML = ''; msg(erroDe(e), true); } }
    }

    /** A contagem regressiva: o tempo médio por arquivo, vezes o que falta (o Registro de cada item conta como um). Refaz a conta a cada arquivo; entre um e outro, desce de segundo em segundo.
     *  S403: o 1º arquivo é o mais lento (abre a conexão e o gerador do Registro) e não entra na média; antes de 5 segundos e de 4 arquivos, "Calculando o tempo…". */
    function contagem(total){
      const inicio = Date.now(); let feitos = 0, fim = 0, base = null;
      const mostrar = () => {
        const s = Math.round((fim - Date.now()) / 1000);
        $('bkFalta').textContent = !fim ? 'Calculando o tempo…' : s < 1 ? 'Quase pronto…' : 'Faltam cerca de ' + (s >= 3600 ? Math.floor(s / 3600) + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') : Math.floor(s / 60)) + ':' + String(s % 60).padStart(2, '0');
        $('bkQuanto').textContent = feitos + ' de ' + plural(total, 'arquivo', 'arquivos'); $('bkBarra').value = feitos / total;
      };
      const relogio = setInterval(() => { if (vivo()) mostrar(); }, 1000);
      $('bkAnd').hidden = false; mostrar();
      return {
        mais(n = 1){ const agora = Date.now(); feitos = Math.min(total, feitos + n); base = base || { quando:agora, feitos };
          if (agora - inicio >= 5000 && feitos - base.feitos >= 3) fim = agora + (agora - base.quando) / (feitos - base.feitos) * (total - feitos); if (vivo()) mostrar(); },
        parar(){ clearInterval(relogio); if (vivo()) $('bkAnd').hidden = true; }
      };
    }
    async function pegar(url){
      for (let n = 1; ; n++){
        try{ const r = await fetch(url, { credentials:'omit', cache:'no-store' }); if (!r.ok) throw new Error('código ' + r.status); return await r.blob(); }
        catch(e){ if (n === 3 || S.parar) throw e; await new Promise(ok => setTimeout(ok, 1000 * n)); }
      }
    }
    async function baixar(){
      if (S.baixando) return;
      const vao = S.itens.filter(x => S.marcados.has(chave(x)));
      if (!vao.length || !await perguntar('Deseja realmente fazer o backup dos dados?', 'Deixe a janela aberta até o fim') || !vivo()) return;
      S.baixando = true; S.sit = {}; $('bkUni').disabled = true; msg(''); listar();
      const sair = ev => { ev.preventDefault(); ev.returnValue = ''; }; window.addEventListener('beforeunload', sair);
      const uni = S.dados.unidades.find(u => u.hub_id === S.unidade), hoje = new Date().toLocaleDateString('en-CA', { timeZone:'America/Sao_Paulo' }).replace(/-/g, '');
      const nome = limpo('backup_ ' + uni.nome.toLowerCase() + '_' + hoje), faltou = [], usados = new Set(), conta = contagem(vao.reduce((s, x) => s + (x.id ? 1 + x.arquivos : S.dados.soltos), 0)); let zip = new Zip(), parte = 1, feitos = 0;
      const guardar = ultima => { const a = document.createElement('a'); a.href = URL.createObjectURL(zip.fechar()); a.download = nome + (parte > 1 || !ultima ? '_parte' + parte : '') + '.zip';
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 600000); zip = new Zip(); parte++; };
      const por = async (caminho, blob) => { if (zip.n && (zip.pos + blob.size > LIMITE || zip.n > 60000)) guardar(false); await zip.por(caminho, blob); };
      try{
        for (const x of vao){
          const k = chave(x), antes = faltou.length; situacao(k, 'indo'); msg('Preparando ' + (feitos + 1) + ' de ' + vao.length + ': ' + tituloDe(x));
          const raiz = x.id ? limpo(x.servico || SERVICO) + '/' + unico(usados, limpo(x.servico || SERVICO) + '/' + limpo(tituloDe(x)), '').split('/').pop() : 'Documentos sem item', dela = new Set();
          try{
            const r = await ponte({ acao:'backup_item', empresa, unidade:S.unidade, item:x.id, itens:feitos ? undefined : vao.length }); if (S.parar) return;
            if (x.id){
              const reg = unico(dela, 'Registro Segurança (' + limpo(x.tag) + ')', '.pdf');
              try{ await por(raiz + '/' + reg, await livroPdf(r.item, r.livro)); } catch(e){ console.error(e); faltou.push(raiz + '/' + reg); }
              conta.mais();
            }
            const docs = r.documentos.map(d => ({ url:d.url, caminho:unico(dela, caminhoDe(d, x.tag), '.pdf') }));
            for (let i = 0; i < docs.length && !S.parar; i += 4){                       // de quatro em quatro, na ordem
              const lote = docs.slice(i, i + 4), bs = await Promise.all(lote.map(d => (d.url ? pegar(d.url).catch(() => null) : Promise.resolve(null)).then(b => { conta.mais(); return b; })));
              for (let n = 0; n < lote.length; n++) if (bs[n]) await por(raiz + '/' + lote[n].caminho, bs[n]); else faltou.push(raiz + '/' + lote[n].caminho);
            }
          }catch(e){ if (!vivo()) return; conta.mais(x.id ? 1 + x.arquivos : S.dados.soltos); faltou.push(raiz + ' (o item inteiro: ' + erroDe(e) + ')'); }
          if (S.parar || !vivo()) return;
          feitos++; situacao(k, faltou.length > antes ? 'falta' : 'ok');
        }
        if (faltou.length) await por('Arquivos que faltaram.txt', new Blob(['\ufeffEstes arquivos não vieram neste backup. Eles continuam no portal: faça o backup destes itens de novo.\r\n\r\n' + faltou.join('\r\n') + '\r\n']));
        msg('Preparando arquivo…'); guardar(true);
        const partes = parte - 1;
        msg(faltou.length ? 'Backup baixado, mas ' + plural(faltou.length, 'arquivo não veio', 'arquivos não vieram') + ': a lista está dentro do zip.' : 'Backup baixado' + (partes > 1 ? ' em ' + partes + ' arquivos .zip' : '') + '.', !!faltou.length);
      }catch(e){ if (vivo()) msg('Não consegui montar o backup: ' + erroDe(e), true); }
      finally{ conta.parar(); window.removeEventListener('beforeunload', sair); S.baixando = false; if (vivo()){ $('bkUni').disabled = false; listar(); } }
    }
    ler();
  };
})();
