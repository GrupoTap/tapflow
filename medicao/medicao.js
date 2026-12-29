/* MEDIÇÃO DO CLIENTE · medicao/medicao.js (S416 · issue 575). O que é esta página: cabeçalho do index.html.
 * Mudou aqui? Trocar APP_VERSION e o ?v= do index.html. */
'use strict';
const APP_VERSION = 'MD1';
const CFG = window.TF_CONFIG || {}, B = window.BoletimMedicao;
const main = document.getElementById('main');
const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const codigoDoLink = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).trim();
let codigo = '', D = null, quem = null, rascunhoDuvida = '';

async function chamar(funcao, dados){
  const ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000);
  try{
    const r = await fetch(CFG.SUPABASE_URL + '/rest/v1/rpc/' + funcao, { method: 'POST', cache: 'no-store', credentials: 'omit', signal: ab.signal,
      headers: { apikey: CFG.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
const SEM_REDE = 'Não deu para falar com o sistema. Confira a internet e toque de novo.';
/** Um toque por vez: o botão espera a resposta. */
function _semDuploEnvio_(b, f){ if (b.disabled) return; b.disabled = true; const t = b.textContent; b.textContent = 'Um momento…';
  return Promise.resolve().then(f).finally(() => { if (b.isConnected){ b.disabled = false; b.textContent = t; } }); }
const ligar = (id, f) => { const b = document.getElementById(id); if (b) b.addEventListener('click', () => f(b)); };
function pintar(html){ main.innerHTML = html; window.scrollTo(0, 0); }
function erro(txt){ const e = document.getElementById('erro'); if (e) e.textContent = txt || ''; }

const RECADOS = {
  novo: ['Este link foi trocado', 'A Engetap mandou um link mais novo desta medição. Abra a última mensagem que você recebeu.'],
  reaberta: ['A medição mudou', 'Esta medição foi corrigida depois que o link foi mandado. Peça à Engetap o link novo.'],
  outro_meio: ['Esta medição já foi aprovada', 'O aceite foi registrado de outro jeito. Não precisa fazer nada.'],
  vencida: ['Este link venceu', 'Ele valia por 60 dias. Peça à Engetap um link novo.'],
  invalida: ['Link não encontrado', 'Confira se o endereço veio inteiro: toque no link direto na mensagem. Se não abrir, peça outro à Engetap.'],
  muitas: ['Muitas tentativas', 'Espere uns 10 minutos e toque no link da mensagem de novo.']
};
function telaRecado(k){ const r = RECADOS[k] || RECADOS.invalida; pintar('<div class="cx"><h1>' + escHtml(r[0]) + '</h1><p>' + escHtml(r[1]) + '</p></div>'); }

function receber(r){
  D = r;
  if (!r || r.situacao === 'cancelada') return telaRecado(r && r.motivo || 'reaberta');
  if (r.situacao === 'aprovada') return telaPronto();
  if (r.situacao !== 'aberta') return telaRecado(r.situacao);
  if (!quem) quem = { nome: r.nome || '', cargo: r.cargo || '' };
  telaMedicao(r.recado);
}
async function abrir(){
  codigo = codigoDoLink(); quem = null; rascunhoDuvida = '';
  if (!codigo) return telaRecado('invalida');
  pintar('<div class="cx"><p>Carregando…</p></div>');
  try{ receber(await chamar('tf_medicao_link_ver', { p_codigo: codigo })); }
  catch(e){
    pintar('<div class="cx"><h1>Sem resposta</h1><p>' + escHtml(SEM_REDE) + '</p><button class="bt az" type="button" id="btTenta">Tentar de novo</button></div>');
    ligar('btTenta', abrir);
  }
}

function item(l){
  const f = Number(l.executado) || 0, p = Number(l.previsto) || 0, porque = String(l.justificativa || '').trim();
  const q = l.adicional ? 'Feito: ' + B.qtd(f) + ' · não estava na proposta'
    : f === p ? 'Feito: ' + B.qtd(f) + ', igual à proposta'
    : f > p ? 'Feito: ' + B.qtd(f) + ', ' + B.qtd(f - p) + ' a mais que a proposta'
    : 'Feito: ' + B.qtd(f) + ', de ' + B.qtd(p) + ' da proposta';
  return '<div class="it"><div class="l"><span>' + escHtml(l.descricao + (l.tag ? ' · ' + l.tag : '')) + '</span><span>' + escHtml(B.brl(l.total)) + '</span></div>'
    + '<div class="q">' + escHtml(q) + '</div>'
    + (porque && (l.adicional || f !== p) ? '<div class="av">' + escHtml((l.adicional || f > p ? 'A mais: ' : '') + porque) + '</div>' : '') + '</div>';
}
function telaMedicao(recado){
  const c = D.conteudo || {}, prop = Number(c.total_proposta) || 0, orc = c.orcar || [];
  const igual = Math.abs((Number(c.valor) || 0) - prop) < 0.01;
  pintar('<div class="cx"><h1>' + escHtml(c.os_numero) + ' · ' + escHtml(c.cliente) + '</h1>'
    + '<p class="peq">Serviço de ' + escHtml(B.dia(c.servico_em)) + ((c.propostas || []).length ? ' · Proposta ' + escHtml(c.propostas.map(p => p.rotulo).join(', ')) : '') + '</p>'
    + '<div class="valor">' + escHtml(B.brl(c.valor)) + '</div><p class="peq">' + (igual ? 'Igual à proposta.' : 'A proposta era de ' + escHtml(B.brl(prop)) + '.') + '</p></div>'
    + '<div class="cx"><h2>O que foi feito</h2>' + (c.linhas || []).map(item).join('')
    + '<div class="tot"><span>Total</span><span>' + escHtml(B.brl(c.valor)) + '</span></div></div>'
    + (orc.length ? '<div class="cx"><h2>A orçar, fora deste valor</h2>' + orc.map(x => '<div class="it"><div class="l"><span>' + escHtml(B.orcTitulo(x)) + '</span></div><div class="q">'
        + escHtml(B.orcDados(x)) + '</div></div>').join('') + '<p class="peq">O comercial da Engetap envia a proposta.</p></div>' : '')
    + '<div class="cx"><p id="quem">Aprovando como <b>' + escHtml(quem.nome) + '</b>, ' + escHtml(quem.cargo) + '.</p>'
    + '<button class="lk" type="button" id="btOutro">Não sou eu</button>'
    + '<button class="bt ok" type="button" id="btAprova">Estou de acordo</button>'
    + '<button class="bt" type="button" id="btDuvida">Tenho uma dúvida</button>'
    + '<p class="erro" id="erro" role="alert">' + escHtml(recado || '') + '</p>'
    + '<p class="peq" style="margin-top:12px">Ao aprovar, registramos seu nome, cargo, data, hora, aparelho e endereço de internet, como prova do aceite.</p></div>');
  ligar('btOutro', () => telaOutro());
  ligar('btDuvida', () => telaDuvida());
  ligar('btAprova', b => _semDuploEnvio_(b, async () => {
    erro('');
    try{ receber(await chamar('tf_medicao_link_responder', { p_codigo: codigo, p_acao: 'aprovar', p_nome: quem.nome, p_cargo: quem.cargo })); }
    catch(e){ erro(SEM_REDE); }
  }));
}
function telaOutro(){
  pintar('<div class="cx"><h1>Quem está aprovando?</h1><label for="oNome">Seu nome</label><input id="oNome" maxlength="80" autocomplete="name">'
    + '<label for="oCargo">Seu cargo</label><input id="oCargo" maxlength="60" autocomplete="organization-title">'
    + '<p class="erro" id="erro" role="alert"></p><button class="bt az" type="button" id="btSegue">Continuar</button><button class="bt" type="button" id="btVolta">Voltar à medição</button></div>');
  ligar('btVolta', () => telaMedicao());
  ligar('btSegue', () => {
    const n = document.getElementById('oNome').value.trim(), c = document.getElementById('oCargo').value.trim();
    if (n.length < 3 || c.length < 2) return erro('Escreva seu nome e seu cargo.');
    quem = { nome: n, cargo: c }; telaMedicao();
  });
  document.getElementById('oNome').focus();
}
function telaDuvida(){
  pintar('<div class="cx"><h1>Qual é a sua dúvida?</h1><p class="peq">A Engetap recebe agora e entra em contato. A medição fica esperando você.</p>'
    + '<label for="dTxt">Sua dúvida</label><textarea id="dTxt" maxlength="1000"></textarea><p class="erro" id="erro" role="alert"></p>'
    + '<button class="bt az" type="button" id="btEnvia">Enviar a dúvida</button><button class="bt" type="button" id="btVolta">Voltar à medição</button></div>');
  const t = document.getElementById('dTxt'); t.value = rascunhoDuvida; t.focus();
  t.addEventListener('input', () => { rascunhoDuvida = t.value; });
  ligar('btVolta', () => telaMedicao());
  ligar('btEnvia', b => _semDuploEnvio_(b, async () => {
    if (t.value.trim().length < 3) return erro('Escreva a sua dúvida.');
    try{
      const r = await chamar('tf_medicao_link_responder', { p_codigo: codigo, p_acao: 'duvida', p_nome: quem.nome, p_texto: t.value.trim() });
      if (r.situacao !== 'aberta') return receber(r);
      if (r.recado) return erro(r.recado);
      D = r; rascunhoDuvida = '';
      pintar('<div class="cx feito"><i aria-hidden="true">✓</i><h1>Dúvida enviada</h1><p>A Engetap recebeu e vai entrar em contato. A medição fica esperando você.</p>'
        + '<button class="bt" type="button" id="btVolta">Voltar à medição</button></div>');
      ligar('btVolta', () => telaMedicao());
    }catch(e){ erro(SEM_REDE); }
  }));
}
function telaPronto(){
  const c = D.conteudo || {}, a = D.aceite || {};
  pintar('<div class="cx feito"><i aria-hidden="true">✓</i><h1>Medição aprovada</h1><p>Obrigado, ' + escHtml(String(a.nome || '').split(' ')[0]) + '. Não precisa devolver nada.</p>'
    + '<div class="par"><span>Serviço</span><b>' + escHtml(c.os_numero) + '</b></div><div class="par"><span>Valor</span><b>' + escHtml(B.brl(c.valor)) + '</b></div>'
    + '<div class="par"><span>Aprovada por</span><b>' + escHtml(a.nome + ', ' + a.cargo) + '</b></div><div class="par"><span>Aprovada em</span><b>' + escHtml(B.quando(a.em)) + '</b></div>'
    + '<button class="bt" type="button" id="btPdf">Guardar uma cópia em PDF</button><p class="erro" id="erro" role="alert"></p></div>');
  ligar('btPdf', b => _semDuploEnvio_(b, async () => {
    try{ B.baixar(await B.gerar(c, { aceite: Object.assign({ tipo: 'link' }, a) }), 'Medicao ' + c.os_numero + '.pdf'); erro(''); }
    catch(e){ console.error('[pdf]', e); erro('Não deu para gerar o PDF agora. Confira a internet e toque de novo.'); }
  }));
}
window.addEventListener('hashchange', abrir);
abrir();
