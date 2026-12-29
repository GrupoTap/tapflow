/* ============================================================================
 * TAPHUB · NÚCLEO — boletim-medicao.js (S416, issue 575)
 * ----------------------------------------------------------------------------
 * O boletim da medição da OS comum (PDF) e o link "Estou de acordo", num lugar só. Usam:
 *   · o TapField (gerar e compartilhar; mandar o link);   · o TapFlow (aba Medição: o boletim aprovado, mandar de novo);
 *   · a página do encarregado, medicao/ (guardar uma cópia).
 * `d` = { os_numero, cliente, fechada_em, propostas:[{rotulo}], valor, total_proposta, linhas, orcar }: é o `conteudo` do link
 * (335) ou o que a tf_osmed_ver devolve. O arquivo não guarda nada e não chama o servidor.
 * Mudou aqui: trocar o ?v= no TapField (e em field/sw.js), no TapFlow e em medicao/.
 * ========================================================================== */
(function(){
'use strict';
// o endereço que o cliente recebe: nunca trocar (o portal manda para a página; o que vem depois do # não sai do aparelho dele)
const BASE = 'https://tapweb.engetap.com.br/medicao/#';
const LOGO = 'data:image/jpeg;base64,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';
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const qtd = v => (Number(v) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 4 });
const TZ = 'America/Sao_Paulo';
const dia = iso => { if (!iso) return ''; const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso); return m ? m[3] + '/' + m[2] + '/' + m[1] : new Date(iso).toLocaleDateString('pt-BR', { timeZone: TZ }); };
const hora = iso => new Date(iso).toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
const quando = iso => iso ? dia(iso) + ' às ' + hora(iso) : '';

// ── os itens a orçar (vieram do TapField, S73) ──
const ROT = { valvula: 'Válvula', manometro: 'Manômetro', dreno: 'Dreno', dcbi: 'DCBI', outro: 'Outro' };
const orcTx = t => String(t == null ? '' : t).trim();
const orcSimNao = v => v === 'sim' ? 'sim' : v === 'nao' ? 'não' : '—';
/** Uma linha com os dados do item (a mesma leitura no boletim). */
function orcDados(x){
  const d = x.dados || {}, u = d.unidade ? ' ' + d.unidade : '';
  if (x.tipo === 'valvula') return 'Conexão ' + orcTx(d.conexao_tipo) + ' ' + orcTx(d.conexao_bitola) + ' · fluido ' + orcTx(d.fluido)
    + ' · PMTA ' + orcTx(d.pmta) + u + ' · abertura ' + orcTx(d.pressao_abertura) + u + ' · assentamento ' + orcTx(d.pressao_assentamento) + u;
  if (x.tipo === 'manometro') return 'Conexão ' + orcTx(d.conexao) + ' · mostrador ' + orcTx(d.mostrador)
    + ' · escala ' + orcTx(d.escala_min) + ' a ' + orcTx(d.escala_max) + u + ' · PMTA ' + orcTx(d.pmta) + u;
  if (x.tipo === 'dreno') return 'Conexão ' + orcTx(d.conexao) + ' · eletricidade perto: ' + orcSimNao(d.eletricidade) + ' · espaço para instalar: ' + orcSimNao(d.espaco);
  if (x.tipo === 'dcbi') return 'Conexão ' + orcTx(d.conexao) + ' · espaço para instalar: ' + orcSimNao(d.espaco)
    + ' · ' + (d.uso === 'juntos' ? 'manômetro e válvula juntos' : d.uso === 'um_para_cada' ? 'um para cada' : '—');
  return orcTx(d.descricao);
}
const orcTitulo = x => (x.tipo === 'outro' ? (orcTx((x.dados || {}).descricao) || 'Outro') : ROT[x.tipo] || x.tipo)
  + (Number(x.quantidade) && Number(x.quantidade) !== 1 ? ' ×' + qtd(x.quantidade) : '') + (x.tag ? ' · ' + x.tag : '');

/** "Android · Chrome", a partir do que o navegador diz de si. */
function aparelho(ua){
  const t = String(ua || '');
  const so = /iPhone/.test(t) ? 'iPhone' : /iPad/.test(t) ? 'iPad' : /Android/.test(t) ? 'Android' : /Windows/.test(t) ? 'Windows' : /Mac OS X/.test(t) ? 'Mac' : /Linux/.test(t) ? 'Linux' : '';
  const nv = /Edg\//.test(t) ? 'Edge' : /SamsungBrowser/.test(t) ? 'Samsung Internet' : /Firefox|FxiOS/.test(t) ? 'Firefox' : /Chrome|CriOS/.test(t) ? 'Chrome' : /Safari/.test(t) ? 'Safari' : '';
  return [so, nv].filter(Boolean).join(' · ') || t.slice(0, 60) || 'não informado';
}

/** A mensagem pronta para o WhatsApp. */
function mensagem(osNumero, nome, valor, codigo, agora){
  const h = Number((agora || new Date()).toLocaleString('en-US', { timeZone: TZ, hour: 'numeric', hourCycle: 'h23' }));
  return (h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite') + ', ' + String(nome || '').trim().split(/\s+/)[0] + '! Segue a medição do serviço da '
    + osNumero + ': *' + brl(valor).replace(/\u00a0/g, ' ') + '*.\n\nToque no link, confira e aperte "Estou de acordo". Não precisa de senha nem de imprimir.\n\n'
    + BASE + codigo + '\n\nEquipe Engetap';
}

/** O bloco do encarregado: a assinatura, o registro do aceite pelo link, o OK do WhatsApp ou o espaço em branco. */
function blocoAceite(a){
  a = a || {};
  const quem = (a.nome || '') + (a.cargo ? ', ' + a.cargo : '');
  if (a.tipo === 'link') return [
    { text: 'APROVADA PELO LINK', bold: true, color: '#1E6B3C' },
    { text: quem, bold: true, margin: [0, 2, 0, 0] },
    { text: 'Em ' + quando(a.em) + ' (horário de Brasília)', fontSize: 8.5, margin: [0, 2, 0, 0] },
    { text: 'Aparelho: ' + aparelho(a.aparelho) + ' · endereço de internet: ' + (a.ip || 'não informado'), fontSize: 8.5 },
    ...(a.conteudo_resumo ? [{ text: 'Identificação da cópia aprovada: ' + a.conteudo_resumo, fontSize: 7, color: '#515252', margin: [0, 2, 0, 0] }] : []),
    { text: 'Aceite eletrônico registrado no sistema da Engetap (MP 2.200-2/2001, art. 10, § 2º).', fontSize: 7.5, color: '#515252', margin: [0, 2, 0, 0] }];
  if (a.tipo === 'whatsapp') return [
    { text: 'OK PELO WHATSAPP', bold: true, color: '#1E6B3C' },
    { text: quem, bold: true, margin: [0, 2, 0, 0] },
    { text: 'Respondido em ' + dia(a.em) + '. O print da conversa está guardado com a Engetap.', fontSize: 8.5, margin: [0, 2, 0, 0] }];
  if (a.tipo === 'pdf') return [
    { text: 'ASSINADA EM DOCUMENTO À PARTE', bold: true, color: '#1E6B3C' }, { text: quem, margin: [0, 2, 0, 0] },
    { text: 'O documento assinado está guardado com a Engetap.', fontSize: 8.5, margin: [0, 2, 0, 0] }];
  if (a.tipo === 'tela') return [a.imagem ? { image: a.imagem, width: 180 } : { text: '(assinado na tela)', italics: true }, { text: quem, margin: [0, 2, 0, 0] }];
  if (a.tipo === 'aguardando') return [{ text: 'AGUARDANDO APROVAÇÃO DO CLIENTE', bold: true, color: '#8A5A12' },
    { text: '\n\n____________________________________\nNome, cargo e assinatura do encarregado', fontSize: 8.5 }];
  return [{ text: '\n\n____________________________________\nNome, cargo e assinatura (opcional)', fontSize: 8.5 }];
}

/** O documento do pdfmake (uma folha): proposto × executado, justificativas, itens a orçar e o aceite. */
function documento(d, o){
  o = o || {};
  const orc = d.orcar || [], total = Number(d.valor) || 0, prop = Number(d.total_proposta) || 0;
  const corpo = [[{ text: 'Item', bold: true }, { text: 'Previsto', bold: true, alignment: 'right' }, { text: 'Executado', bold: true, alignment: 'right' },
                  { text: 'Preço', bold: true, alignment: 'right' }, { text: 'Valor', bold: true, alignment: 'right' }]];
  (d.linhas || []).filter(l => l.incluido || !l.adicional).forEach(l => corpo.push([
    { text: (l.adicional ? '[a mais] ' : '') + l.descricao + (l.tag ? ' · ' + l.tag : '') + (l.justificativa ? '\n' + l.justificativa : ''), fontSize: 8.5 },
    { text: l.adicional ? '—' : qtd(l.previsto), alignment: 'right' }, { text: qtd(l.executado), alignment: 'right' },
    { text: brl(l.preco) + (Number(l.desconto_pct) ? ' −' + qtd(l.desconto_pct) + '%' : ''), alignment: 'right', fontSize: 8.5 },
    { text: brl(l.total), alignment: 'right' }]));
  const doc = {
    pageSize: 'A4', pageMargins: [36, 36, 36, 36], defaultStyle: { fontSize: 9.5 },
    info: { title: 'Boletim de medição ' + (d.os_numero || '') },
    content: [
      // S40 · Engetap à esquerda, o título no meio, o cliente à direita (sem logo: o nome)
      { columns: [
          { width: 120, image: LOGO, fit: [120, 40] },
          { width: '*', stack: [{ text: 'Boletim de medição', fontSize: 15, bold: true, color: '#164C77', alignment: 'center' },
                                { text: 'Engetap Engenharia', color: '#515252', alignment: 'center', fontSize: 9 }], margin: [0, 6, 0, 0] },
          o.logoCliente ? { width: 120, image: o.logoCliente, fit: [120, 40], alignment: 'right' }
                        : { width: 120, text: d.cliente || '', alignment: 'right', bold: true, fontSize: 9, margin: [0, 10, 0, 0] }],
        margin: [0, 0, 0, 12] },
      ...(o.rascunho ? [{ text: 'RASCUNHO: espera o envio do fechamento ao sistema. Não vale como boletim para o cliente.', bold: true, color: '#B3261E',
                          alignment: 'center', margin: [0, 0, 0, 10] }] : []),
      { columns: [{ text: [{ text: 'OS: ', bold: true }, d.os_numero || '', '\n', { text: 'Cliente: ', bold: true }, d.cliente || ''] },
                  { text: [{ text: 'Proposta: ', bold: true }, (d.propostas || []).map(p => p.rotulo).join(', ') || '—', '\n',
                           { text: 'Fechada em: ', bold: true }, d.fechada_em ? dia(d.fechada_em) : '(em aberto)'] }],
        margin: [0, 0, 0, 10] },
      { table: { headerRows: 1, widths: ['*', 50, 55, 70, 70], body: corpo }, layout: 'lightHorizontalLines' },
      { columns: [{ text: '' }, { width: 220, table: { widths: ['*', 90], body: [
          ['Total da proposta', { text: brl(prop), alignment: 'right' }],
          [{ text: 'Total executado', bold: true }, { text: brl(total), alignment: 'right', bold: true }],
          ['Diferença', { text: (total - prop >= 0 ? '+' : '−') + brl(Math.abs(total - prop)), alignment: 'right' }]] },
          layout: 'noBorders' }], margin: [0, 10, 0, 18] },
      // S73 (R26, FE5): o que a equipe achou para orçar — fora do valor desta medição
      ...(orc.length ? [
        { text: 'Itens identificados para orçamento', bold: true, color: '#164C77', margin: [0, 0, 0, 2] },
        { text: 'Fora do valor desta medição: o comercial da Engetap envia a proposta.', fontSize: 8.5, color: '#515252', margin: [0, 0, 0, 4] },
        { table: { headerRows: 1, widths: ['*', 75], body: [[{ text: 'Item', bold: true }, { text: 'Exigência', bold: true }]]
            .concat(orc.map(x => [{ text: orcTitulo(x) + '\n' + orcDados(x), fontSize: 8.5 },
                                  { text: x.obrigatorio ? 'Obrigatório (NR-13)' : 'Opcional', fontSize: 8.5 }])) },
          layout: 'lightHorizontalLines', margin: [0, 0, 0, 16] }] : []),
      { unbreakable: true, stack: [{ text: 'Encarregado do cliente', bold: true, margin: [0, 0, 0, 4] }, ...blocoAceite(o.aceite)] }
    ]
  };
  if (o.rascunho) doc.watermark = { text: 'RASCUNHO', color: '#B3261E', opacity: 0.12, bold: true };
  return doc;
}

/** O gerador de PDF, baixado só na hora (o mesmo do TapDoc). */
async function pdfmake(){
  if (window.pdfMake && window.pdfMake.vfs) return window.pdfMake;
  const carrega = src => new Promise((ok, err) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => err(new Error(src)); document.head.appendChild(s); });
  await carrega('../doc/vendor/pdfmake.min.js'); await carrega('../doc/vendor/vfs_fonts.js');
  return window.pdfMake;
}
async function gerar(d, o){
  const pm = await pdfmake(), doc = documento(d, o);
  return new Promise((ok, err) => { try{ pm.createPdf(doc).getBlob(ok); }catch(e){ err(e); } });
}
function baixar(blob, nome){
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
}
/** O aceite de uma medição lida pela tf_osmed_ver (a `imagem` da assinatura na tela, quem tem é o TapField). */
function aceiteDe(v, imagem){
  if (v.assinatura === 'aguardando') return { tipo: 'aguardando' };
  if (v.assinatura !== 'assinada') return {};
  const l = (v.links || []).find(x => x.situacao === 'aceito');
  if (v.assinatura_origem === 'link' && l) return { tipo: 'link', nome: l.aceito_nome, cargo: l.aceito_cargo, em: l.aceito_em, ip: l.aceito_ip, aparelho: l.aceito_aparelho, conteudo_resumo: l.conteudo_resumo };
  return { tipo: v.assinatura_origem || 'tela', nome: v.assinante_nome, cargo: v.assinante_cargo, em: v.assinada_em, imagem };
}

window.BoletimMedicao = { VERSAO: 'BM1', BASE, brl, qtd, dia, quando, orcTitulo, orcDados, aparelho, mensagem, documento, pdfmake, gerar, baixar, aceiteDe };
})();
