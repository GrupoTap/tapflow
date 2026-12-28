/* nucleo/saude.js · SD1 (S399, issue 547) — a peça comum dos painéis de "saúde": o medidor de 0 a 100, "O que pede ação hoje", os
 * cartões dos sinais, a lista atrás de cada número e as réguas em Configurações. Usado pela Saúde do comercial (crm/); a saúde do
 * processo (TapFlow) usa o mesmo arquivo. O banco (236) dá a cor e a nota; cada página monta os textos dos sinais dela e passa:
 *   sinal = { id, nome, valor (já escrito), detalhe, regra, cor: 'ok' | 'at' | 'al' | null, acao (o que fazer), lista: true/false,
 *             sem: a etiqueta quando não há cor ("Não se aplica", "Sem dado"; de saída, "Só informa") }. Sem cor não entra na nota.
 * O clique no número ou em "Ver a lista" é da página: ligar em [data-sd] (o id do sinal).
 * Só depende do núcleo (Nucleo.util.esc) e das cores de telas.css. O estilo é o nucleo/saude.css. */
const TapSaude = (() => {
  const esc = s => Nucleo.util.esc(s);
  const COR = { ok:'Em dia', at:'Atenção', al:'Alerta' };
  const MES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const faixa = n => n == null ? '' : n >= 75 ? 'ok' : n >= 50 ? 'at' : 'al';
  const NOME = { '':'Sem dados', ok:'Saudável', at:'Pede atenção', al:'Em alerta' };
  /** s = o sinal. Sem cor: "Só informa", ou s.sem ("Não se aplica", "Sem dado"…). */
  const etiqueta = s => '<span class="sdEtq ' + (s.cor || 'info') + '">' + esc(COR[s.cor] || s.sem || 'Só informa') + '</span>';

  /** O medidor: a nota, quantos sinais em cada cor e as notas dos meses guardados. */
  function medidor(nota, sinais, historico){
    const f = faixa(nota), q = c => sinais.filter(s => s.cor === c).length, h = historico || [], ult = h[h.length - 1];
    return '<section class="sdBloco sdMed"><h4>Medidor</h4>'
      + '<svg viewBox="0 0 220 124" role="img" aria-label="' + (nota == null ? 'Sem nota' : 'Nota ' + nota + ' de 100: ' + NOME[f]) + '">'
      + '<path class="sdTrilho" d="M 20 114 A 90 90 0 0 1 200 114"/>'
      + (nota ? '<path class="sdArco ' + f + '" d="M 20 114 A 90 90 0 0 1 200 114" stroke-dasharray="' + (282.7 * nota / 100).toFixed(1) + ' 400"/>' : '')
      + '<text x="110" y="98" class="sdNota">' + (nota == null ? '—' : nota) + '</text><text x="110" y="118" class="sdDe">de 100</text></svg>'
      + '<div class="sdNome ' + f + '">' + NOME[f] + '</div>'
      + '<p class="nota">' + q('ok') + ' em dia · ' + q('at') + ' em atenção · ' + q('al') + ' em alerta<br>'
      + (ult ? 'Mês passado: <b>' + ult.nota + '</b>' : 'A nota de cada mês fica guardada a partir deste.') + '</p>'
      + (h.length > 1 ? '<ol class="sdHist" aria-label="Notas dos meses anteriores">' + h.map(x => '<li><span>' + MES[+x.mes.slice(5, 7) - 1] + '</span><b class="' + faixa(x.nota) + '">' + x.nota + '</b></li>').join('') + '</ol>' : '')
      + '</section>';
  }

  /** Os três primeiros: os alertas e depois as atenções, na ordem da tela. */
  function acoes(sinais){
    const ls = sinais.filter(s => s.cor === 'al').concat(sinais.filter(s => s.cor === 'at')).slice(0, 3);
    return '<section class="sdBloco sdAcoes"><h4>O que pede ação hoje</h4>' + (ls.length ? ls.map(s =>
        '<div class="sdAcao ' + s.cor + '">' + etiqueta(s) + '<div class="t"><b>' + esc(s.nome) + ': ' + esc(s.valor) + '</b><span>' + esc(s.acao || s.detalhe) + '</span></div>'
        + (s.lista ? '<button type="button" class="btn mini" data-sd="' + esc(s.id) + '" aria-label="Ver a lista: ' + esc(s.nome) + '">Ver a lista</button>' : '') + '</div>').join('')
      : '<p class="nota">Nada em alerta nem em atenção.</p>') + '</section>';
  }

  function cartao(s){
    return '<div class="sdCard"><div class="sdTopo"><h5>' + esc(s.nome) + '</h5>' + etiqueta(s) + '</div>'
      + (s.lista ? '<button type="button" class="sdValor ' + (s.cor || '') + '" data-sd="' + esc(s.id) + '" aria-label="' + esc(s.nome + ': ' + s.valor) + '. Ver a lista">' + esc(s.valor) + '</button>'
                 : '<div class="sdValor ' + (s.cor || '') + '">' + esc(s.valor) + '</div>')
      + '<p class="sdDet">' + esc(s.detalhe) + '</p><p class="sdRegra">' + esc(s.regra) + '</p></div>';
  }
  /** grupos = [[nome, pergunta, [ids]]] */
  function grupos(lista, sinais){
    return lista.map(([nome, pergunta, ids]) => '<section class="sdGrupo"><div class="sdGTit"><h4>' + esc(nome) + '</h4><span class="nota">' + esc(pergunta) + '</span></div><div class="sdCards">'
      + ids.map(id => sinais.find(s => s.id === id)).filter(Boolean).map(cartao).join('') + '</div></section>').join('');
  }

  function barras(titulo, sub, itens){
    const max = Math.max(1, ...itens.map(i => i.qtd));
    return '<section class="sdBloco sdBarras"><h4>' + esc(titulo) + '</h4><p class="nota">' + esc(sub) + '</p>' + itens.map(i =>
      '<div class="sdBarra"><div><span>' + esc(i.nome) + '</span><b>' + i.qtd + '</b></div><i><i style="width:' + Math.round(i.qtd * 100 / max) + '%"></i></i></div>').join('') + '</section>';
  }

  /** As réguas de um módulo (Configurações, só o administrador). nomes = { sinal: [nome, unidade, o que são os dias] }. */
  async function reguas(el, modulo, nomes, { rpc, toast, aviso }){
    el.innerHTML = '<p class="nota">Carregando…</p>';
    let ls;
    try{ ls = await rpc('tf_saude_reguas', { p_modulo: modulo }); }
    catch(e){ el.innerHTML = '<div class="aviso">Não deu para ler as réguas: ' + esc(e.message || '') + '</div>'; return; }
    if (!el.isConnected) return;
    ls = Object.keys(nomes).map(k => ls.find(r => r.sinal === k)).filter(Boolean);
    const num = (r, k, t) => '<label>' + t + ' <input type="number" min="0" step="any" data-k="' + k + '" value="' + esc(String(+r[k])) + '"></label>';
    el.innerHTML = '<div class="painel"><h3 style="margin-top:0">Réguas da saúde</h3><p class="nota">' + esc(aviso) + '</p>'
      + ls.map(r => { const [nome, un, dias] = nomes[r.sinal], lado = r.sentido === 'menor' ? 'acima de' : 'abaixo de';
        return '<div class="sdRegLin" data-s="' + esc(r.sinal) + '"><div class="n"><b>' + esc(nome) + '</b><span class="nota">' + esc(un) + '</span></div>'
          + num(r, 'atencao', 'Atenção ' + lado) + num(r, 'alerta', 'Alerta ' + lado) + (r.dias != null ? num(r, 'dias', dias) : '')
          + '<button type="button" class="btn">Gravar</button><span class="nota q">' + (r.quem ? 'mudada por ' + esc(r.quem) + ' em ' + esc(r.em.split('-').reverse().join('/')) : '') + '</span></div>'; }).join('') + '</div>';
    el.querySelectorAll('.sdRegLin').forEach(l => l.querySelector('button').addEventListener('click', async ev => {
      const v = k => { const i = l.querySelector('[data-k="' + k + '"]'); return i && i.value !== '' ? Number(i.value) : null; }, b = ev.currentTarget;
      b.disabled = true;
      try{ await rpc('tf_saude_regua_gravar', { p_modulo: modulo, p_sinal: l.dataset.s, p_atencao: v('atencao'), p_alerta: v('alerta'), p_dias: v('dias') }); toast('Régua gravada.', 'ok'); }
      catch(e){ toast(e.message, 'err'); }
      b.disabled = false;
    }));
  }

  return { medidor, acoes, grupos, barras, reguas, etiqueta, faixa };
})();
