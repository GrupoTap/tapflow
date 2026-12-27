/*
 * TapDoc · os documentos da inspeção além do relatório (S164 · issue 30, Parte 1 · 13/11/2026)
 * ─────────────────────────────────────────────────────────────────────────────
 * Desenho: processos/documentos-inspecao-desenho.md (DP1, DP5, DP7).
 * Puro, como o laudo-pdf.js: recebe a FOTOGRAFIA do laudo emitido (tf_laudo_ver → dados) e devolve a definição do
 * pdfmake. Não busca nem grava nada: quem gera o PDF, assina com o carimbo e grava é a página (doc/index.html).
 *   · DocumentosPDF.resumo(d, opc)  — o "Relatório Resumo da Inspeção" (1 página, DP7);
 *   · DocumentosPDF.registro(d, opc) — o Registro de Segurança (D2 · S165 · issue 30, Parte 2: DP8 e DP9), "livro" ou "anotacao";
 *   · DocumentosPDF.nome(tipo, ctx) — o nome padrão do arquivo (DP5);
 *   · DocumentosPDF.ROTULO          — o nome de cada documento nas telas.
 *   · DocumentosPDF.textosDaProposta(mudancas, bloco) — a proposta que espera o PLH vira o bloco de textos da minuta ("registro" ou "prontuario").
 * D3 · S166 · issue 30, Parte 3: o Prontuário (Reconstituído) usa as seções do próprio laudo-pdf.js (LaudoPDF.montar com opc.prontuario; DP1, DP11);
 *   aqui ficam o nome do arquivo dele (ROTULO.prontuario) e os textos da proposta para a minuta.
 * D4 · S167 · issue 30, Parte 4 (DP12, DP13): o fichário e as lombadas, gerados na hora (não são guardados nem assinados):
 *   · DocumentosPDF.kit(imprime, jaTemPasta) — 'completo', 'insercao' (D9: só a capa; antes, nenhuma folha nova) ou 'nao_imprime';
 *   · DocumentosPDF.fichario(d, opc) — a capa, a folha de rosto e as divisórias que existem, num PDF só por vaso;
 *   · DocumentosPDF.lombadas(itens, opc) — 2 lombadas por folha A4, de 40 ou 60 mm (itens de DocumentosPDF.lombadaDe).
 */
(function (raiz) {
'use strict';
/** S380 · issue 507 (ponto 6): o nome do cliente; no cliente com mais de uma unidade, com a unidade do vaso ao lado. */
function nomeCli(e, curto) {
  const n = (curto ? (e.nome_fantasia || e.razao_social) : (e.razao_social || e.nome_fantasia)) || '';
  return n + (e.unidade ? (n ? ' ' : '') + '(' + (/^unidade\b/i.test(e.unidade) ? '' : 'unidade ') + e.unidade + ')' : '');
}
// S294 · VD6: a empresa que emite (nome, marca, logo) vem de doc/empresa.js (EmpresaDoc), nunca daqui
function EMP() { if (raiz.EmpresaDoc) return raiz.EmpresaDoc; try { if (typeof module !== 'undefined' && module.require) return module.require('./empresa.js'); } catch (e) {} return {}; }
const MARCA = () => EMP().marca || EMP().nome || '';
const logoEmp = opc => opc.logoEmpresa || EMP().logo || (raiz.LaudoPDF && raiz.LaudoPDF.logoEmpresa) || null;
const VERSAO = 'D21-S380-2026-12-27';   // D21 (S380 · issue 507): cliente com mais de uma unidade: a unidade do vaso ao lado do nome. D20 (S370 · issue 497): sem a data de emissão, vale o dia de Brasília. D19 (S349 · issues 449, 450, 452, 453 e 454): o Registro da calibração com os traços preenchidos (Para o TapWeb e Para imprimir) e as anotações avulsas do Registro (teste hidrostático, dispensa da inspeção inicial, desativação, mudança de empresa)
// const VERSAO = 'D18-S336-2026-12-21';   // D18 (S336 · issue 425): no Registro de Segurança (livro, anotação, aferição, troca e caldeira), o desenho da assinatura eletrônica em cima da linha do PLH, com o "Aprovado eletronicamente…" embaixo; o rodapé só com o nome
// const VERSAO = 'D17-S327-2026-12-20';   // D17 (S327 · issue 276, P4b das caldeiras): o Resumo, o Registro de Segurança (com o operador presente), o fichário e a lombada da caldeira
// antes: 'D16-S299-2026-12-10';   // D16 (S299 · issue 353): o desenho da assinatura do PLH com 35 mm de largura nos rodapés (o carimbo em tamanho real); o rodapé cresce com ele
// const VERSAO = 'D15-S298-2026-12-09';   // D15 (S298 · issue 350): a DATA DO TESTE usa a mesma conta do certificado (realizada_em, senão o término da inspeção)
// D14 (S297 · issue 344, parte 3): o nome, o contato e o site do rodapé e o autor dos PDFs vêm do empresa.js v2 (emissora), não mais do modelo do laudo
// const VERSAO = 'D13-S294-2026-12-07';   // D13 (S294 · VD6): sem o nome e o logo de nenhuma empresa no código (doc/empresa.js)
// const VERSAO = 'D12-S248-2026-11-28';   // D12 (S248 · issue 245, parte 1b): a Nota Técnica do desenquadramento da NR-13 (notaTecnica(d, opc), uma por equipamento: cabeçalho com o número R, a ART e a data; I Objetivo · II Normas · III Necessidade · IV Obrigatoriedade, com os dados levantados e o motivo · V Conclusões, com o 13.2.3 · as fotos com legenda · a assinatura do PLH; textos de blocos.nota_desenq, proposta s248n)
// const VERSAO = 'D11-S228-2026-11-23';   // D11 (S228 · issues 242 parte 3 e 237 FE16, Rodada R30): o Registro de Segurança da aferição avulsa (d.so_afericao, blocos.registro_afericao) e a anotação da troca de acessório (d.troca, blocos.registro_troca), só a folha da anotação, com a mesma moldura e o mesmo rodapé
// const VERSAO = 'D10-S210-2026-11-21';   // D10 (S210 · issues 215, 216 e 227, Rodada R19): a boroscopia feita conta como exame interno ("Inspeção … Interna e Externa"); a frase do teste hidrostático desaconselhado sem a "evidência de teste anterior"; a ART sem a OS; "executou-se" sem quebrar no hífen; o nº de série da válvula no Resumo; a lombada com o QR code da imagem do TapWeb
// const VERSAO = 'D9-S208-2026-11-21';   // D9 (S208 · issue 218): a capa da pasta sai em toda inspeção — com a caixa "O cliente já tem o Registro de Segurança (livro)" marcada, o fichário é só a capa (fichario(d, { soCapa: true })); desmarcada, o kit completo
// const VERSAO = 'D8-S186-2026-11-17';   // D8 (S186 · issue 74): o volume do Resumo e do Registro é o da categoria; o Resumo sem o quadro do acessório ausente ou retirado (sem aferição) e mais compacto com 3 ou mais acessórios; a data do teste é a de quando a aferição terminou
// const VERSAO = 'D7-S183-2026-11-17';   // D7 (S183 · issue 69): a válvula aprovada em campo que abre acima da PMTA adotada conta como recomendação (rec_regra.valvula_pmta) e sai "não conforme" no Registro (a fotografia já a traz "reprovado")
// const VERSAO = 'D6-S178-2026-11-16';   // D6 (S178 · issue 60): a condição operacional "não liberado para operar nessa pressão" no Registro (PMTA adotada abaixo da pressão de operação; LaudoPDF.pressaoAbaixo)
// const VERSAO = 'D5-S173-2026-11-16';   // D5 (S173 · issue 57): o prazo reduzido do Registro pelas datas aprovadas (LaudoPDF.prazoReduzido)
const AZUL = '#1B6FA9', CINZA = '#515252', FAIXA = '#5B6770', VERDE = '#1E6B3A', VERM = '#A62D18';

// ── o nome dos arquivos (DP5) ────────────────────────────────────────────────
const ROTULO = { relatorio: 'Relatório de Inspeção', resumo: 'Resumo', registro: 'Registro de Segurança', cert_manometro: 'Certificado de Manômetro',
  cert_valvula: 'Certificado de Válvula', prontuario: 'Prontuário (Reconstituído)', fichario: 'Fichário', nota_tecnica: 'Nota Técnica' };
// D19 · S349 · issue 449: as duas versões do Registro da calibração (mudam só na frase de onde está o certificado)
const VARIANTE_ROT = { tapweb: 'TapWeb', imprimir: 'Imprimir' };
const ANOT_ROT = { hidrostatico: 'Teste hidrostático', dispensa_inicial: 'Dispensa da inspeção inicial', desativacao: 'Desativação', mudanca_empresa: 'Mudança de empresa' };
const INSTRUMENTO = { medidor_espessura: 'Certificado do Medidor de Espessura', manometro_padrao: 'Certificado do Manômetro Padrão', bancada: 'Certificado da Bancada', outro: 'Certificado do Instrumento' };
/** As letras que o Windows não aceita viram "-"; sem espaço duplo nem ponto no fim. */
/** S299 · issue 353: o desenho da assinatura no tamanho real do carimbo, 35 mm de largura (LaudoPDF.tamAssinatura), e a altura
 *  que a proporção der; o rodapé cresce com ele (rodMin). Sem o LaudoPDF, encaixa em 35 × 120 pt. */
function tamAss(url) {
  const L = raiz.LaudoPDF;
  return L && L.tamAssinatura ? L.tamAssinatura(url, L.ASS_SEM_LIMITE || 400) : { fit: [99.2, 120] };
}
/** a margem de baixo que o rodapé precisa com o desenho (h = altura dele; fixo = o resto do rodapé); nunca menos que `base` */
const rodMin = (CAR, base, fixo) => { if (!CAR) return base; const t = tamAss(CAR.imagem); return Math.max(base, Math.ceil((t.height || 120) + fixo)); };
function limpo(s) {
  return String(s == null ? '' : s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/\s+/g, ' ').trim().replace(/[. ]+$/, '');
}
/** A TAG como sai no nome: com o Nº TAP quando a OS tem duas TAG iguais ("VP-01 (120-01)"). */
/** "OS 2026-0451" (o número que já vem com "OS" na frente não ganha outro). */
function osRot(n) { const x = limpo(n || ''); return /^OS\b/i.test(x) ? x : 'OS ' + x; }
function tagNome(tag, tap, duplicada) { return limpo(tag || 'sem TAG') + (duplicada && tap ? ' (' + limpo(tap) + ')' : ''); }
/**
 * ctx: { tag, tap, duplicada, cliente, ordem, total, revisao, paraAssinar, os, instrumento }
 *  · documento do vaso: "<Documento>[ N] - <TAG> - <Cliente>[ (Rev N)][ (para assinar)].pdf"
 *  · art / lombadas: "<ART|Lombadas> - <Cliente> - OS <número>.pdf"
 *  · instrumento: "<Certificado do …> - <identificação>.pdf"
 */
function nome(tipo, ctx) {
  ctx = ctx || {};
  const cli = limpo(ctx.cliente || 'Cliente');
  const fim = (ctx.revisao ? ' (Rev ' + ctx.revisao + ')' : '') + (ctx.paraAssinar ? ' (para assinar)' : '') + '.pdf';
  if (tipo === 'art') return 'ART - ' + cli + ' - ' + osRot(ctx.os) + '.pdf';
  if (tipo === 'lombadas') return 'Lombadas - ' + cli + ' - ' + osRot(ctx.os) + '.pdf';
  if (tipo === 'anotacao') return 'Registro de Segurança - ' + limpo(ANOT_ROT[ctx.anotacao] || 'Anotação') + (ctx.variante ? ' - ' + VARIANTE_ROT[ctx.variante] : '') + ' - ' + tagNome(ctx.tag, ctx.tap, ctx.duplicada) + ' - ' + cli + fim;
  if (tipo === 'registro' && VARIANTE_ROT[ctx.variante]) return ROTULO.registro + ' - ' + VARIANTE_ROT[ctx.variante] + ' - ' + tagNome(ctx.tag, ctx.tap, ctx.duplicada) + ' - ' + cli + fim;   // D19 · issue 449
  if (tipo === 'instrumento') { const z = ctx.instrumento || {};
    return (INSTRUMENTO[z.tipo] || INSTRUMENTO.outro) + ' - ' + limpo(z.descricao || z.numero_serie || z.certificado_num || 'sem identificação') + '.pdf'; }
  const rot = ROTULO[tipo] || limpo(tipo);
  return rot + (ctx.total > 1 ? ' ' + (ctx.ordem || 1) : '') + ' - ' + tagNome(ctx.tag, ctx.tap, ctx.duplicada) + ' - ' + cli + fim;
}

// ── formatação ───────────────────────────────────────────────────────────────
function fmt(v, c) {
  if (v == null || v === '' || !isFinite(Number(v))) return '—';
  const n = Number(v).toFixed(c == null ? 2 : c), [i, dd] = n.split('.'), neg = i[0] === '-', ii = neg ? i.slice(1) : i;
  return (neg ? '−' : '') + ii.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dd ? ',' + dd : '');
}
const barMPa = mpa => mpa == null || !isFinite(Number(mpa)) ? null : fmt(Number(mpa) * 10, 2) + ' bar';   // DP7: duas casas e vírgula
const EM_BAR = { bar: 1, 'kgf/cm2': 0.980665, 'kgf/cm²': 0.980665, psi: 0.0689476, mpa: 10, kpa: 0.01 };
const emBar = (v, un) => v == null || v === '' || !isFinite(Number(v)) ? null : Number(v) * (EM_BAR[String(un || 'bar').toLowerCase()] || 1);
function dataBR(x) {
  if (!x) return null;
  const s = String(x);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
  try { return new Date(s).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }); } catch (e) { return s; }
}
const vazio = x => x == null || /^\s*(—|-+|n[ãa]o h[áa]|n\/a)?\s*$/i.test(String(x));
const UF = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás',
  MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí',
  RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
const EXTENSO = { 1: 'Um', 2: 'Dois', 3: 'Três', 4: 'Quatro', 5: 'Cinco', I: 'Um', II: 'Dois', III: 'Três', IV: 'Quatro', V: 'Cinco' };
const comExtenso = x => x == null || x === '' ? null : String(x) + (EXTENSO[String(x)] ? ' (' + EXTENSO[String(x)] + ')' : '');
const TIPO_INSP = { inicial: 'Inicial', periodica: 'Periódica', extraordinaria: 'Extraordinária' };
const POSICAO = { horizontal: 'Horizontal', vertical: 'Vertical' };
const RESULTADO = { aprovado: ['Conforme', VERDE], reprovado: ['Não conforme', VERM] };
const TITULO_AC = { valvula_seguranca: 'DADOS DA VÁLVULA DE SEGURANÇA', valvula_alivio: 'DADOS DA VÁLVULA DE ALÍVIO', manometro: 'DADOS DO MANÔMETRO', manovacuometro: 'DADOS DO MANOVACUÔMETRO' };
const ehValvula = t => t === 'valvula_seguranca' || t === 'valvula_alivio';
const TIPO_CALD = { flamotubular: 'Flamotubular', aquatubular: 'Aquatubular', mista: 'Mista' };   // D17 · S327

/** O texto da cidade e do estado ("Divinópolis · Minas Gerais"). */
function cidadeUf(emp) {
  const c = emp.cidade ? String(emp.cidade).trim() : '';
  const cid = raiz.LaudoPDF && raiz.LaudoPDF.cidadeLaudo ? raiz.LaudoPDF.cidadeLaudo(c) : /[a-zà-ÿ]/.test(c) ? c : c.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (De|Da|Do|Das|Dos) /g, m => m.toLowerCase());
  return { cidade: cid || null, estado: emp.uf ? (UF[String(emp.uf).toUpperCase()] || emp.uf) : null };
}

/**
 * O Resumo (DP7): cliente, endereço e cidade; título e Nº TAP; as faixas Dados do vaso, Dados da inspeção, e uma para
 * cada válvula e cada manômetro (com o resultado da aferição). opc: { numero, revisao, carimbo, plh, marca, logoEmpresa }.
 * O carimbo (desenho + "Aprovado eletronicamente por …") vai no rodapé, como no relatório (DP4); sem número, o nome do PLH.
 */
const aferido = a => !!(a.afericao && (a.afericao.resultado === 'aprovado' || a.afericao.resultado === 'reprovado'));
function resumo(d, opc) {
  opc = opc || {};
  const emp = d.empresa || {}, V = d.vaso || {}, I = d.inspecao || {}, R = d.resultado || {}, M = (d.modelo && d.modelo.blocos) || {};
  const cams = V.camaras || [], rcams = d.resultado_camaras || [];
  const plh = opc.plh || d.plh || null;
  const CAR = opc.numero && opc.carimbo && /^data:image\/(png|jpe?g);base64,/i.test(opc.carimbo.imagem || '') && opc.carimbo.texto ? opc.carimbo : null;
  const logoEmpD = logoEmp(opc);
  const logoCli = emp.logo && /^data:image\/(png|jpe?g);base64,/i.test(emp.logo) ? emp.logo : null;
  const empresaM = EMP().emissora || {};   // D14 · issue 344: do empresa.js (antes, doc_modelos.blocos.empresa_emissora)
  const numero = opc.numero ? opc.numero + (opc.revisao ? ' Rev. ' + opc.revisao : '') : null;
  // as pressões: a maior de operação entre as câmaras, a menor PMTA adotada (a do vaso), o PTH da câmara (ou do vaso)
  const oper = cams.map(k => k.p_operacao_max_mpa).filter(x => x != null).map(Number);
  const pOper = oper.length ? Math.max(...oper.map(Math.abs)) : (R.p_operacao_mpa != null ? Math.abs(Number(R.p_operacao_mpa)) : null);
  const pmta = rcams.length ? Math.min(...rcams.map(k => Number(k.pmta_adotada_mpa))) : (R.pmta_adotada_mpa != null ? Number(R.pmta_adotada_mpa) : null);
  const pth = (cams[0] && cams[0].pth_mpa != null) ? cams[0].pth_mpa : V.pth_mpa;
  const volume = (R.volume_m3 != null ? Number(R.volume_m3) : cams.reduce((a, k) => a + (Number(k.volume_m3) || 0), 0) || null);
  const fluido = [...new Set(cams.map(k => k.fluido).filter(Boolean))].join(' / ') || null;
  const exames = examesDe(d);   // D10 · issue 227: a boroscopia feita conta como exame interno
  const tipo = [TIPO_INSP[I.tipo] || I.tipo, exames.length ? exames.join(' e ') : null].filter(Boolean).join(', ');
  const dataInsp = dataBR(I.termino || I.inicio);
  const { cidade, estado } = cidadeUf(emp);

  const C = [];
  // o topo: o cliente à esquerda, o logo dele à direita
  const rv = (r, v) => ({ text: [{ text: r + ': ', bold: true }, { text: vazio(v) ? '—' : String(v) }] });
  C.push({ columns: [
    { width: '*', stack: [rv('CLIENTE', nomeCli(emp)),
      rv('ENDEREÇO', [emp.endereco, emp.numero, emp.complemento, emp.bairro].filter(x => !vazio(x)).join(', ') || null),
      { text: [{ text: 'CIDADE: ', bold: true }, { text: cidade || '—' }, { text: '   ESTADO: ', bold: true }, { text: estado || '—' }] }], style: 'topo' },
    logoCli ? { width: 160, image: logoCli, fit: [150, 46], alignment: 'right' } : { width: 160, text: '' }] });
  C.push({ text: 'RELATÓRIO RESUMO DA INSPEÇÃO', style: 'titulo', margin: [0, 18, 0, 2] });
  if (V.numero_tap) C.push({ text: 'Nº TAP: ' + V.numero_tap, style: 'subtitulo' });
  // uma faixa cinza e os campos em 3 colunas; campo vazio sai com o traço
  // D8 · issue 74, item 3: o acessório ausente ou retirado, sem aferição, não ganha quadro ("Não aferido" não diz nada dele);
  // com 3 ou mais quadros de acessório, as faixas ficam mais juntas, para o Resumo caber numa página (conferido com 4)
  const acs = (d.acessorios || []).filter(a => TITULO_AC[a.tipo] && !((a.situacao === 'ausente' || a.situacao === 'retirado') && !aferido(a)));
  const junto = acs.length >= 3;
  const faixa = t => C.push({ table: { widths: ['*'], body: [[{ text: t, style: 'faixa' }]] }, layout: { hLineWidth: () => 0, vLineWidth: () => 0, fillColor: () => FAIXA,
    paddingLeft: () => 8, paddingTop: () => junto ? 3 : 4, paddingBottom: () => junto ? 3 : 4 }, margin: junto ? [0, 7, 0, 3] : [0, 12, 0, 6] });
  const grade = campos => {
    const cel = campos.map(([r, v, larg, extra]) => ({ c: { text: [{ text: r + ': ', bold: true }, Object.assign({ text: vazio(v) ? '—' : String(v) }, extra || {})], style: 'campo' }, larg: larg || 1 }));
    const linhas = []; let atual = [], usadas = 0;
    cel.forEach(x => { if (usadas + x.larg > 3) { linhas.push(atual); atual = []; usadas = 0; }
      atual.push(Object.assign(x.c, x.larg > 1 ? { colSpan: x.larg } : {})); for (let k = 1; k < x.larg; k++) atual.push({ text: '' }); usadas += x.larg; });
    if (atual.length) { while (usadas < 3) { atual.push({ text: '' }); usadas++; } linhas.push(atual); }
    C.push({ table: { widths: ['*', '*', '*'], body: linhas }, layout: 'noBorders', margin: [8, 0, 0, 0] });
  };
  // D17 · S327 · issue 276 (P4b): a caldeira tem as faixas dela (ficha da caldeira, resultado aprovado pelo PLH, um prazo só)
  const CD = d.caldeira || null, CF = (CD && CD.ficha) || {}, CR = (CD && CD.resultado) || {}, CK = (CD && CD.coleta) || {};
  if (CD) {
    const TE = d.teste || {};
    faixa('DADOS DA CALDEIRA');
    grade([['TAG', V.tag], ['FABRICANTE', vazio(CF.fabricante) ? (vazio(V.fabricante) ? 'Não identificado' : V.fabricante) : CF.fabricante],
      ['ANO DE FABRICAÇÃO', CF.ano_fabricacao || V.ano_fabricacao], ['Nº DE SÉRIE', CF.numero_serie || V.numero_serie], ['TIPO', TIPO_CALD[CF.tipo_caldeira] || CF.tipo_caldeira],
      ['CÓDIGO DE CONSTRUÇÃO', CF.codigo_construcao], ['ÁREA DE TROCA', CF.area_troca_m2 != null ? fmt(CF.area_troca_m2, 0) + ' m²' : null],
      ['PRODUÇÃO DE VAPOR', CF.producao_vapor_kgh != null ? fmt(CF.producao_vapor_kgh, 0) + ' kg/h' : null], ['COMBUSTÍVEL', CF.combustivel],
      ['FLUIDO', CF.fluido || 'Vapor'], ['CATEGORIA', CR.categoria], ['LOCAL', V.localizacao]]);
    faixa('DADOS DA INSPEÇÃO');
    grade([['NÚMERO TAP', V.numero_tap], ['RELATÓRIO', numero || 'a numerar'], ['DATA DA INSPEÇÃO', dataInsp],
      ['PRESSÃO DE OPERAÇÃO', barMPa(CF.p_operacao_max_mpa)], ['PMTA', barMPa(CR.pmta_adotada_mpa)], ['TESTE DE PRESSÃO', TE.realizado ? barMPa(TE.pressao_mpa) : null],
      ['TIPO', tipo || null], ['ART', (d.art || {}).numero, 2],
      ['PRÓXIMA INSPEÇÃO (EXTERNA E INTERNA)', dataBR(CR.proxima), 3]]);
  } else {
  faixa('DADOS DO VASO');
  grade([['TAG', V.tag], ['FABRICANTE', vazio(V.fabricante) ? 'Não identificado' : V.fabricante], ['ANO DE FABRICAÇÃO', V.ano_fabricacao],
    ['MODELO', V.modelo], ['Nº DE SÉRIE', V.numero_serie], ['POSIÇÃO', POSICAO[V.posicao] || V.posicao],
    ['VOLUME', volume != null ? fmt(volume * 1000, volume * 1000 < 10 ? 1 : 0) + ' L' : null], ['FLUIDO', fluido], ['CATEGORIA', comExtenso(R.categoria)],
    ['GRUPO DE RISCO', comExtenso(R.grupo)], ['FUNÇÃO', V.funcao], ['LOCAL', V.localizacao]]);
  faixa('DADOS DA INSPEÇÃO');
  grade([['NÚMERO TAP', V.numero_tap], ['RELATÓRIO', numero || 'a numerar'], ['DATA DA INSPEÇÃO', dataInsp],
    ['PRESSÃO DE OPERAÇÃO', barMPa(pOper)], ['PMTA', barMPa(pmta)], ['PTH', barMPa(pth)],
    ['TIPO', tipo || null], ['ART', (d.art || {}).numero, 2],
    ['PRÓXIMA INSPEÇÃO EXTERNA', dataBR(R.proxima_externa), 2], ['PRÓXIMA INTERNA', dataBR(R.proxima_interna)]]);
  }
  // uma faixa por válvula e por manômetro (dois do mesmo tipo: "1", "2")
  const nTipo = {}; acs.forEach(a => { nTipo[a.tipo] = (nTipo[a.tipo] || 0) + 1; });
  const visto = {};
  acs.forEach(a => {
    visto[a.tipo] = (visto[a.tipo] || 0) + 1;
    faixa(TITULO_AC[a.tipo] + (nTipo[a.tipo] > 1 ? ' ' + visto[a.tipo] : ''));
    const f = aferido(a) ? a.afericao : null;
    const L = (f && f.leituras) || {}, un = f ? f.unidade : 'bar';
    const res = f ? RESULTADO[f.resultado] : null;
    const resultado = ['RESULTADO', res ? res[0] : 'Não aferido', 0, res ? { color: res[1], bold: true } : {}];
    const fab = vazio(a.marca) ? 'Não identificado' : a.marca, lacre = (f && f.lacre_colocado) || a.lacre_num;
    // D17 · S327: a válvula da caldeira calibrada por terceiro ou sem calibração válida (CA-D5): os dados do certificado dela
    const oc = CD && ehValvula(a.tipo) ? (CK.valvulas || {})[a.id] || {} : {};
    if (oc.opcao === 'terceiro' || oc.opcao === 'sem') {
      const ok = oc.opcao === 'terceiro' && raiz.LaudoPDF && raiz.LaudoPDF.terceiroValida ? raiz.LaudoPDF.terceiroValida(oc, CD.data_inspecao, CR.pmta_adotada_mpa) : false;
      const rot = oc.opcao === 'sem' ? ['Sem calibração válida', VERM] : ok ? ['Calibrada por terceiro, válida', VERDE] : ['Calibrada por terceiro, vencida ou inválida', VERM];
      grade([['FABRICANTE', fab], ['CONEXÃO', a.conexao], ['PRESSÃO DE ABERTURA', oc.opcao === 'terceiro' ? barMPa(oc.abertura_mpa) : null],
        ['CALIBRADA POR', oc.opcao === 'terceiro' ? oc.empresa : null], ['CERTIFICADO', oc.opcao === 'terceiro' ? oc.certificado : null],
        ['VALIDADE', oc.opcao === 'terceiro' ? dataBR(oc.validade) : null], ['LACRE', oc.lacre || a.lacre_num], ['RESULTADO', rot[0], 2, { color: rot[1], bold: true }]]);
      return;
    }
    if (ehValvula(a.tipo)) {
      const ab = (L.aberturas || []).filter(x => x != null && x !== '').map(x => emBar(x, un));
      const as = (L.assentamentos || []).filter(x => x != null && x !== '').map(x => emBar(x, un));
      const ajuste = a.pressao_ajuste_mpa != null ? Number(a.pressao_ajuste_mpa) * 10 : null;
      const serie = vazio(a.numero_serie) ? null : a.numero_serie;   // D10 · issue 216
      grade([['FABRICANTE', fab]].concat(serie ? [['Nº DE SÉRIE', serie]] : []).concat([['CONEXÃO', a.conexao], ['PRESSÃO DE ABERTURA', ab.length ? fmt(Math.max(...ab), 2) + ' bar' : (ajuste != null ? fmt(ajuste, 2) + ' bar' : null)],
        ['ASSENTAMENTO', as.length ? fmt(Math.min(...as), 2) + ' bar' : null], ['DATA DO TESTE', f ? dataBR(raiz.LaudoPDF && raiz.LaudoPDF.dataAfericao ? raiz.LaudoPDF.dataAfericao(f, I) : f.realizada_em || I.termino || f.updated_at || I.inicio) : null], ['CERTIFICADO', f ? f.codigo : null],
        ['LACRE', lacre], resultado.slice(0, 2).concat([serie ? 1 : 2, resultado[3]])]));
    } else {
      const ini = f ? emBar(f.faixa_ini || 0, un) : null, fimE = f ? emBar(f.faixa_fim, un) : null;
      const esc = fimE != null ? fmt(ini, 0) + ' – ' + fmt(fimE, fimE % 1 ? 1 : 0) + ' bar' : (a.escala || null);
      const psi = fimE != null ? fmt(ini / 0.0689476, 0) + ' – ' + fmt(fimE / 0.0689476, 0) + ' psi' : null;
      grade([['FABRICANTE', fab], ['ESCALA', esc], ['ESCALA EM PSI', psi], ['CONEXÃO', a.conexao], ['LACRE', lacre], ['CERTIFICADO', f ? f.codigo : null],
        resultado.slice(0, 2).concat([3, resultado[3]])]);
    }
  });
  const titulo = 'Resumo da inspeção ' + (numero || '') + ' · ' + (V.tag || '');
  return {
    pageSize: 'A4', pageMargins: [50, 46, 45, rodMin(CAR, 100, 34)],   // S299 · issue 353: o rodapé cresce com o desenho
    info: { title: titulo, author: empresaM.nome || EMP().nome || '', creator: 'TapFlow · TapDoc', producer: 'TapFlow · TapDoc (pdfmake)', subject: 'NR-13 · Resumo · ' + (V.tag || '') },
    watermark: opc.marca ? { text: opc.marca, color: '#B42318', opacity: 0.12, bold: true, fontSize: opc.marca.length > 12 ? 38 : 70 } : undefined,
    // o rodapé do relatório (S161): linha fina, o logo, os dados da empresa e o carimbo (ou o nome do PLH)
    footer: () => {
      const linha = { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 595.28 - 95, y2: 0, lineWidth: 0.5, lineColor: '#9AA5AE' }], margin: [0, 0, 0, 6] };
      const texto = { stack: [{ text: empresaM.nome || '', style: 'rodBold' }, { text: empresaM.contato || '', style: 'rod' }, { text: empresaM.site || '', style: 'rod' }], alignment: 'center', margin: [0, 4, 0, 0] };
      return { margin: [50, 8, 45, 0], stack: [linha, { columns: [
        logoEmpD ? { image: logoEmpD, width: 105 } : { width: 105, text: MARCA(), bold: true, color: AZUL },
        texto,
        CAR ? Object.assign({ width: 132, image: CAR.imagem, alignment: 'right' }, tamAss(CAR.imagem))   // S299 · issue 353: 35 mm de largura
            : { text: plh ? plh.nome + '\n' + (plh.registro || '') : '', style: 'rodCar', alignment: 'right', width: 150, margin: [0, 8, 0, 0] }] }]
        .concat(CAR ? [{ text: CAR.texto, style: 'rodCar', alignment: 'right', margin: [0, 3, 0, 0] }] : []) };
    },
    content: C,
    styles: {
      topo: { fontSize: 10, lineHeight: 1.3 }, titulo: { fontSize: 16, bold: true, color: AZUL, alignment: 'center' },
      subtitulo: { fontSize: 13, bold: true, color: AZUL, alignment: 'center' }, faixa: { fontSize: 10, bold: true, color: '#FFFFFF' },
      campo: { fontSize: 9.5, margin: [0, 1, 0, 1] },
      rod: { fontSize: 8, color: CINZA }, rodCar: { fontSize: 8, color: CINZA }, rodBold: { fontSize: 8.5, bold: true, color: CINZA }
    },
    defaultStyle: { font: 'Roboto', fontSize: 10, color: '#000000' }
  };
}

// ── o Registro de Segurança (D2 · S165 · issue 30, Parte 2: DP8 e DP9) ─────────
// NR-13 (Portaria MTP nº 4.219/2022), item 13.5.1.7: livro de páginas numeradas, pastas ou sistema informatizado, com as
// ocorrências das inspeções, a condição operacional do vaso e o nome legível e a assinatura do PLH.
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function dataExtenso(x) {
  if (!x) return null;
  let s = String(x);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) { try { s = new Date(s).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }); } catch (e) { return null; } }
  const [a, m, dd] = s.slice(0, 10).split('-').map(Number);
  return dd + ' de ' + MESES[m - 1] + ' de ' + a;
}
const txt = (t, v) => String(t == null ? '' : t).replace(/\{\{(\w+)\}\}/g, (m, k) => v && v[k] != null ? String(v[k]) : '');
const eLista = xs => { xs = xs.filter(Boolean); return xs.length < 2 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1]; };
const TIPO_MIN = { inicial: 'inicial', periodica: 'periódica', extraordinaria: 'extraordinária' };
const TESTE_TIPO = { hidrostatico: 'hidrostático', pneumatico: 'pneumático', hidropneumatico: 'hidropneumático' };
const maiusPal = s => String(s || '').replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (E|De|Da|Do|Das|Dos) /g, m => m.toLowerCase());

/** D10 · issue 227 (Bruno, 19/11): os exames da inspeção — a boroscopia feita (a microcâmera dentro do vaso) conta como exame
 *  interno, mesmo com a caixa "exame interno" desmarcada; o externo, como a inspeção marcou. */
function examesDe(d) {
  const I = (d && d.inspecao) || {}, B = (d && d.boroscopia) || {};
  const K = (d && d.caldeira && d.caldeira.coleta) || {};   // D17 · S327: na caldeira, o exame interno é o da tela "Caldeira" do celular (482)
  const interno = I.exame_interno === true || B.realizada === true || K.interno === 'feito', externo = I.exame_externo === true || !!(d && d.caldeira);
  return [interno ? 'interna' : null, externo ? 'externa' : null].filter(Boolean);
}
/** D10 · issue 227: o hífen e a barra presos à palavra (como no laudo): o justificado não parte "executou-se" em "executou- se". */
const presos = t => typeof t !== 'string' ? t : t.replace(/(\p{L})-(?=\p{L})/gu, '$1\u2011').replace(/(\p{L})\/(?=\p{L})/gu, '$1/\uFEFF');

/**
 * Os fatos da inspeção que escolhem as frases da anotação (DP9), todos da fotografia do laudo:
 * o tipo e os exames, as aferições terminadas (com os números M/V), o teste (feito, desaconselhado ou não feito),
 * a conservação (exame visual), o prazo reduzido e a condição operacional.
 */
function fatosRegistro(d) {
  const I = d.inspecao || {}, R = d.resultado || {}, M = (d.modelo && d.modelo.blocos) || {}, TE = d.teste || {};
  const vis = d.visual || [];
  const nc = vis.filter(x => x.conforme === false && !/aterramento/i.test(x.item || ''));   // como o laudo (S143 · item 66)
  const visOk = !nc.length && vis.some(x => x.conforme === true);
  let abaixo = false;
  try { abaixo = raiz.LaudoPDF && raiz.LaudoPDF.espessuras ? raiz.LaudoPDF.espessuras(d).some(x => x.abaixo) : false; } catch (e) { abaixo = false; }
  const afs = (d.acessorios || []).filter(a => a.afericao && (a.afericao.resultado === 'aprovado' || a.afericao.resultado === 'reprovado'));
  let teste;
  if (TE.realizado) teste = { caso: 'feito', tipo: TESTE_TIPO[TE.tipo] || TE.tipo || 'de pressão', pressao: barMPa(TE.pressao_mpa), reprovado: TE.resultado === 'reprovado' };
  // D10 · issue 227 (Bruno, 19/11): a frase sem "Pela evidência de teste hidrostático anterior" (saía em vaso sem documento nenhum)
  else if (M.teste_nao_cond && visOk && !abaixo) teste = { caso: 'desaconselhado' };
  else teste = { caso: 'nao', motivo: TE.motivo_nao || 'motivo não informado' };
  // S173 · issue 57: a frase do prazo reduzido sai das DATAS aprovadas (a mesma conta do laudo: LaudoPDF.prazoReduzido); sem o
  // gerador do laudo carregado, não se afirma redução nenhuma (antes: os anos digitados, que podiam não bater com a data)
  const RED = raiz.LaudoPDF && raiz.LaudoPDF.prazoReduzido ? raiz.LaudoPDF.prazoReduzido(d) : null;
  // condição operacional: o teste reprovado deixa o vaso inapto (o parecer do laudo); recomendação além das fixas do modelo = "com recomendações"
  let comRec = false;
  if (raiz.RecsNR13 && I.rec_ajustes !== undefined) {
    try {
      comRec = raiz.RecsNR13.montar({ B: M, ambiente: I.ambiente, categoria: R.categoria, placa: (d.vaso || {}).placa_situacao, rec_casos: I.rec_casos, ajustes: I.rec_ajustes || {},
        // D7 · issue 69: a válvula que abre acima da PMTA adotada usa o texto pronto dela (rec_regra.valvula_pmta), como no laudo
        linhas: d.recomendacoes || [], acessorios: (d.acessorios || []).map(a => ({ id: a.id,
          tipo: a.afericao && a.afericao.acima_adotada && (M.rec_regra || {}).valvula_pmta ? 'valvula_pmta' : a.tipo, situacao: a.situacao, resultado: a.afericao && a.afericao.resultado,
          grave: a.afericao && a.afericao.grave, caso_campos: a.caso_campos })) }).some(x => x.marcada && !x.fixa);
    } catch (e) { comRec = true; }
  } else comRec = (d.recomendacoes || []).length > 0 || (I.rec_casos || []).length > 0 || nc.length > 0 || afs.some(a => a.afericao.resultado === 'reprovado');
  // D6 · S178 · issue 60: a PMTA adotada abaixo da pressão de operação (aprovada pelo PLH com justificativa) nunca sai "liberado":
  // a mesma conta do laudo (LaudoPDF.pressaoAbaixo); sem o gerador do laudo carregado, a conta é refeita aqui
  const PA = raiz.LaudoPDF && raiz.LaudoPDF.pressaoAbaixo ? raiz.LaudoPDF.pressaoAbaixo(d)
    : (d.resultado_camaras || []).filter(k => k.p_operacao_mpa != null && k.pmta_adotada_mpa != null && Math.abs(Number(k.p_operacao_mpa)) > Number(k.pmta_adotada_mpa) + 0.0005);
  const condicao = TE.realizado && TE.resultado === 'reprovado' ? 'nao_liberado' : PA.length ? 'pressao' : comRec ? 'recomendacoes' : 'liberado';
  return { nc, visOk, abaixo, afs, teste, RED, condicao };
}

/**
 * O Registro de Segurança (DP8): opc.variante = 'livro' (termo de abertura, fabricante e caracterização técnica, e a
 * anotação: 3 folhas) ou 'anotacao' (só a folha da anotação, para o livro que já está no cliente).
 * O texto vem de blocos.registro do modelo da fotografia (textos prontos aprovados pelo PLH, DP9); opc.textos troca o bloco
 * (a minuta com a proposta ainda não aprovada). Sem os textos, devolve null (o Registro não sai).
 * O "Esta anotação ocupa a página ___" fica em branco (o livro é do cliente) e a assinatura à mão continua na via impressa.
 * opc: { variante, numero, revisao, carimbo, plh, marca, logoEmpresa, emitidoEm, textos }.
 */
function registro(d, opc) {
  opc = opc || {};
  if (d && d.troca) return registroTroca(d, opc);            // D11 · issue 237 (FE16): a anotação da troca de acessório
  if (d && d.so_afericao) return VARIANTE_ROT[opc.variante] ? registroCalibracao(d, opc) : registroAfericao(d, opc);   // D11 · issue 242 (P6): o vaso só aferido; D19 · issue 449: as duas versões
  if (d && d.caldeira) return registroCaldeira(d, opc);      // D17 · S327 · issue 276 (P4b): o Registro da caldeira (13.4.1.8)
  const M = (d.modelo && d.modelo.blocos) || {}, X = opc.textos || M.registro;
  if (!X || typeof X !== 'object') return null;
  const livro = opc.variante !== 'anotacao';
  const emp = d.empresa || {}, V = d.vaso || {}, I = d.inspecao || {}, R = d.resultado || {};
  const cams = V.camaras || [], rcams = d.resultado_camaras || [];
  const plh = opc.plh || d.plh || null;
  const CAR = opc.numero && opc.carimbo && /^data:image\/(png|jpe?g);base64,/i.test(opc.carimbo.imagem || '') && opc.carimbo.texto ? opc.carimbo : null;
  const logoEmpD = logoEmp(opc);
  const numero = opc.numero ? opc.numero + (opc.revisao ? ' Rev. ' + opc.revisao : '') : null;
  const F = fatosRegistro(d);
  const { cidade, estado } = cidadeUf(emp);
  const plhTxt = plh ? [plh.nome, plh.registro].filter(x => !vazio(x)).join(' – ') : 'o PLH que emitir o laudo';
  const rodTxt = [V.tag, V.numero_tap ? 'Nº TAP ' + V.numero_tap : null, 'Registro de Segurança'].filter(Boolean).join(' · ');
  const C = [];
  const quebra = () => { if (C.length) C[C.length - 1].pageBreak = 'after'; };
  const par = (t, extra) => { if (!vazio(t)) C.push(Object.assign({ text: presos(t), style: 'par' }, extra || {})); };   // D10 · issue 227

  if (livro) {
    // folha 1 · o termo de abertura
    const end = [emp.endereco, emp.numero, emp.complemento, emp.bairro].filter(x => !vazio(x)).join(', ');
    C.push({ stack: [
      { text: txt(X.termo, { tag: V.tag || '—', tap: V.numero_tap ? ', Número TAP ' + V.numero_tap : '', empresa: nomeCli(emp) || '—',
          endereco: end || '—', cidade: cidade || '—', estado: estado || '—', cnpj: emp.cnpj || '—' }), style: 'termo' },
      { text: [cidade, dataExtenso(opc.emitidoEm || d.emitido_em || I.termino || I.inicio)].filter(Boolean).join(', '), style: 'termo', alignment: 'right', margin: [0, 28, 0, 0] }],
      margin: [0, 170, 0, 0] });
    quebra();
    // folha 2 · o fabricante e a caracterização técnica (os números do relatório: a mesma fotografia)
    const linha = (r, v) => ({ text: [{ text: r + ': ', bold: true }, { text: vazio(v) ? '—' : String(v) }], style: 'carac' });
    C.push({ text: 'Fabricante do Vaso de Pressão', style: 'tituloReg', margin: [0, 0, 0, 10] });
    C.push(linha('Empresa', vazio(V.fabricante) ? 'Não identificado' : V.fabricante));
    const comp = V.componentes || [], costados = comp.filter(k => k.tipo === 'costado' || k.tipo === 'conico'), tampos = comp.filter(k => k.tipo !== 'costado' && k.tipo !== 'conico' && k.tipo !== 'janela');
    const matVaso = V.material && V.material.especificacao ? V.material.especificacao : null;
    const matDe = ks => ks.some(k => k.material_id && V.material && k.material_id !== V.material.id) ? 'conforme o relatório' : matVaso;
    const efDe = (ks, padrao) => { const e = [...new Set(ks.map(k => k.eficiencia_junta != null ? Number(k.eficiencia_junta) : padrao))]; return e.length ? e.map(x => fmt(x, 2)).join(' / ') : fmt(padrao, 2); };
    const pmta = rcams.length ? Math.min(...rcams.map(k => Number(k.pmta_adotada_mpa))) : (R.pmta_adotada_mpa != null ? Number(R.pmta_adotada_mpa) : null);
    const pth = (cams[0] && cams[0].pth_mpa != null) ? cams[0].pth_mpa : V.pth_mpa;
    const ambos = mpa => mpa == null || !isFinite(Number(mpa)) ? null : barMPa(mpa) + ' (' + fmt(mpa, 2) + ' MPa)';
    const volume = (R.volume_m3 != null ? Number(R.volume_m3) : cams.reduce((a, k) => a + (Number(k.volume_m3) || 0), 0) || null);
    const fluido = [...new Set(cams.map(k => k.fluido).filter(Boolean))].join(' / ') || null;
    const classe = [...new Set(cams.map(k => k.classe_fluido).filter(Boolean))].join(' / ') || R.classe || null;
    const codigo = V.sem_codigo_construcao ? 'Sem código de construção' : [V.codigo_construcao, V.codigo_edicao].filter(x => !vazio(x)).join(' – ') || null;
    C.push({ text: 'Caracterização Técnica do Vaso', style: 'tituloReg', margin: [0, 26, 0, 10] });
    [['Nº DE SÉRIE', V.numero_serie], ['ANO DE FABRICAÇÃO', V.ano_fabricacao], ['CÓDIGO DE CONSTRUÇÃO', codigo], ['PMTA', ambos(pmta)], ['PTH', ambos(pth)],
      ['MATERIAL DO COSTADO', matDe(costados)], ['MATERIAL DOS TAMPOS', matDe(tampos)],
      ['EFICIÊNCIA DE SOLDA', 'costado ' + efDe(costados, 0.70) + (tampos.length ? ' · tampos ' + efDe(tampos, 1.0) : '')],
      ['FLUIDO', [fluido, classe ? 'classe ' + classe : null].filter(Boolean).join(' · ') || null],
      ['GRUPO DE RISCO', comExtenso(R.grupo)], ['CATEGORIA', comExtenso(R.categoria)],
      ['VOLUME', volume != null ? fmt(volume * 1000, volume * 1000 < 10 ? 1 : 0) + ' litros' : null]].forEach(([r, v]) => C.push(linha(r, v)));
    quebra();
  }
  // a anotação (DP9: cada frase de um texto pronto, escolhido pelos dados)
  const exames = examesDe(d).join(' e ');   // D10 · issue 227: a boroscopia feita conta como exame interno
  const tipoMin = TIPO_INSP[I.tipo] ? TIPO_MIN[I.tipo] : (I.tipo || '');
  C.push({ text: maiusPal(txt(X.titulo, { tipo: tipoMin, exames })).replace(/\s+/g, ' ').trim(), style: 'tituloReg', margin: [0, 0, 0, 14] });
  const frag = F.afs.map(a => {
    const f = a.afericao, val = f.tipo === 'valvula' || ehValvula(a.tipo);
    let t = txt(val ? X.afer_valvula : X.afer_manometro, { numero: f.codigo || 'a numerar', resultado: f.resultado === 'reprovado' ? (X.afer_nc || '') : '' });
    if (a.tipo === 'manovacuometro') t = t.replace(/manômetro/g, 'manovacuômetro');
    if (a.tipo === 'valvula_alivio') t = t.replace(/válvula de segurança/g, 'válvula de alívio');
    return t;
  }).filter(x => !vazio(x));
  par(txt(X.abertura, { data: dataBR(I.termino || I.inicio) || '—', tipo: tipoMin, exames, afericoes: frag.length ? ', com ' + eLista(frag) : '',
    relatorio: numero || 'a numerar', plh: plhTxt }).replace(/\s+,/g, ','));
  const T = F.teste;
  if (T.caso === 'feito') par(txt(X.teste_feito, { tipo: T.tipo, pressao: T.pressao || '—', resultado: T.reprovado ? 'não conforme' : 'conforme' }));
  else if (T.caso === 'desaconselhado_th') par(X.teste_desaconselhado_th || X.teste_desaconselhado);
  else if (T.caso === 'desaconselhado') par(X.teste_desaconselhado);
  else par(txt(X.teste_nao, { motivo: String(T.motivo).replace(/[.\s]+$/, '').replace(/^./, c => c.toLowerCase()) }));
  par(F.nc.length ? txt(X.nao_conservado, { itens: eLista(F.nc.map(x => String(x.item || '').toLowerCase())) }) : X.conservado);
  if (F.RED) {
    const rot = raiz.LaudoPDF.prazoRotulo;   // S173 · issue 57: o prazo que a data aprovada dá ("2 anos", "18 meses" ou "até 10/05/2027")
    par(txt(X.prazo_reduzido, { prazos: eLista([F.RED.externo ? rot(F.RED.externo) + ' (exame externo)' : null, F.RED.interno ? rot(F.RED.interno) + ' (exame interno)' : null]) }));
  }
  // D6 · issue 60: o texto aprovado pelo PLH (blocos.registro_condicao_pressao; na minuta, o da proposta: opc.textosPressao); sem ele, "não liberado"
  const TPR = M.registro_condicao_pressao || (opc.textosPressao || {}).registro_condicao_pressao;
  const COND = { liberado: X.condicao_liberado, recomendacoes: X.condicao_recomendacoes, nao_liberado: X.condicao_nao_liberado,
    pressao: TPR && raiz.LaudoPDF && raiz.LaudoPDF.pressaoVars ? txt(TPR, raiz.LaudoPDF.pressaoVars(d)) : X.condicao_nao_liberado };
  if (!vazio(COND[F.condicao])) C.push({ text: [{ text: 'Condição operacional: ', bold: true }, { text: COND[F.condicao] }], style: 'par' });
  if (R.proxima_externa || R.proxima_interna) C.push({ text: [{ text: 'Próximas inspeções: ', bold: true },
    { text: txt(X.proximas, { externa: dataBR(R.proxima_externa) || '—', interna: R.proxima_interna ? ' · interna até ' + dataBR(R.proxima_interna) : '' }) }], style: 'par' });
  par(X.pagina);
  // D10 · issue 227: a linha da ART só com o número (a OS é só da empresa)
  const art = d.art || {};
  C.push({ text: [{ text: 'ART: ', bold: true }, { text: art.numero || '—' }], style: 'par' });
  // a assinatura à mão na via impressa (o oficial é o PDF assinado com o token)
  assinaturaMao(C, plh, CAR);   // D18 · issue 425: com a assinatura eletrônica, o desenho em cima da linha

  return moldura(d, opc, C, 'Registro de Segurança ' + (numero || '') + ' · ' + (V.tag || ''), rodTxt, livro, plh, CAR);
}
/**
 * D17 · S327 · issue 276 (P4b): o Registro de Segurança da caldeira (NR-13, item 13.4.1.8). Como o do vaso (DP8, DP9), com os
 * textos do bloco caldeira.registro (aprovados pelo PLH; opc.textosCaldeira.registro na minuta) e, a mais: o nome do operador de
 * caldeira presente na inspeção (D4: anotado no celular) com a linha da assinatura dele à mão, ao lado da do PLH (13.4.1.8 "b").
 * A caracterização técnica sai da ficha da caldeira; a PMTA, a categoria e a próxima inspeção (um prazo só), do resultado aprovado.
 * Sem os textos, devolve null (o Registro não sai e o banco segura a emissão).
 */
function registroCaldeira(d, opc) {
  const M = (d.modelo && d.modelo.blocos) || {};
  const X = (opc.textosCaldeira && opc.textosCaldeira.registro) || (M.caldeira && M.caldeira.registro);
  if (!X || typeof X !== 'object') return null;
  const livro = opc.variante !== 'anotacao';
  const emp = d.empresa || {}, V = d.vaso || {}, I = d.inspecao || {}, TE = d.teste || {};
  const CD = d.caldeira, CF = CD.ficha || {}, CR = CD.resultado || {}, CK = CD.coleta || {};
  const plh = opc.plh || d.plh || null, CAR = opc.numero ? carimboOk(opc) : null;
  const numero = opc.numero ? opc.numero + (opc.revisao ? ' Rev. ' + opc.revisao : '') : null;
  const { cidade, estado } = cidadeUf(emp);
  const plhTxt = plh ? [plh.nome, plh.registro].filter(x => !vazio(x)).join(' – ') : 'o PLH que emitir o laudo';
  const rodTxt = [V.tag, V.numero_tap ? 'Nº TAP ' + V.numero_tap : null, 'Registro de Segurança'].filter(Boolean).join(' · ');
  const C = [];
  const quebra = () => { if (C.length) C[C.length - 1].pageBreak = 'after'; };
  const par = (t, extra) => { if (!vazio(t)) C.push(Object.assign({ text: presos(t), style: 'par' }, extra || {})); };
  const ambos = mpa => mpa == null || !isFinite(Number(mpa)) ? null : barMPa(mpa) + ' (' + fmt(mpa, 2) + ' MPa)';
  if (livro) {
    const end = [emp.endereco, emp.numero, emp.complemento, emp.bairro].filter(x => !vazio(x)).join(', ');
    C.push({ stack: [
      { text: txt(X.termo, { tag: V.tag || '—', tap: V.numero_tap ? ', Número TAP ' + V.numero_tap : '', empresa: nomeCli(emp) || '—',
          endereco: end || '—', cidade: cidade || '—', estado: estado || '—', cnpj: emp.cnpj || '—' }), style: 'termo' },
      { text: [cidade, dataExtenso(opc.emitidoEm || d.emitido_em || I.termino || I.inicio)].filter(Boolean).join(', '), style: 'termo', alignment: 'right', margin: [0, 28, 0, 0] }],
      margin: [0, 170, 0, 0] });
    quebra();
    const linha = (r, v) => ({ text: [{ text: r + ': ', bold: true }, { text: vazio(v) ? '—' : String(v) }], style: 'carac' });
    const fab = vazio(CF.fabricante) ? (vazio(V.fabricante) ? 'Não identificado' : V.fabricante) : CF.fabricante;
    C.push({ text: 'Fabricante da Caldeira', style: 'tituloReg', margin: [0, 0, 0, 10] });
    C.push(linha('Empresa', fab));
    C.push({ text: 'Caracterização Técnica da Caldeira', style: 'tituloReg', margin: [0, 26, 0, 10] });
    [['TIPO', TIPO_CALD[CF.tipo_caldeira] || CF.tipo_caldeira], ['Nº DE SÉRIE', CF.numero_serie || V.numero_serie], ['ANO DE FABRICAÇÃO', CF.ano_fabricacao || V.ano_fabricacao],
      ['CÓDIGO DE CONSTRUÇÃO', CF.codigo_construcao], ['PMTA', ambos(CR.pmta_adotada_mpa)], ['PRESSÃO DE OPERAÇÃO', ambos(CF.p_operacao_max_mpa)],
      ['MATERIAL DO CASCO', V.material && V.material.especificacao ? V.material.especificacao : null],
      ['ÁREA DE TROCA', CF.area_troca_m2 != null ? fmt(CF.area_troca_m2, 0) + ' m²' : null], ['PRODUÇÃO DE VAPOR', CF.producao_vapor_kgh != null ? fmt(CF.producao_vapor_kgh, 0) + ' kg/h' : null],
      ['COMBUSTÍVEL', CF.combustivel], ['FLUIDO', CF.fluido || 'Vapor'], ['CATEGORIA', CR.categoria]].forEach(([r, v]) => C.push(linha(r, v)));
    quebra();
  }
  // a anotação
  const exames = examesDe(d).join(' e ');
  const tipoMin = TIPO_INSP[I.tipo] ? TIPO_MIN[I.tipo] : (I.tipo || '');
  C.push({ text: maiusPal(txt(X.titulo, { tipo: tipoMin, exames })).replace(/\s+/g, ' ').trim(), style: 'tituloReg', margin: [0, 0, 0, 14] });
  const afs = (d.acessorios || []).filter(a => a.afericao && (a.afericao.resultado === 'aprovado' || a.afericao.resultado === 'reprovado'));
  const frag = afs.map(a => {
    const f = a.afericao, val = f.tipo === 'valvula' || ehValvula(a.tipo);
    let t = txt(val ? X.afer_valvula : X.afer_manometro, { numero: f.codigo || 'a numerar', resultado: f.resultado === 'reprovado' ? (X.afer_nc || '') : '' });
    if (a.tipo === 'manovacuometro') t = t.replace(/manômetro/g, 'manovacuômetro');
    if (a.tipo === 'valvula_alivio') t = t.replace(/válvula de segurança/g, 'válvula de alívio');
    return t;
  }).filter(x => !vazio(x));
  par(txt(X.abertura, { data: dataBR(I.termino || I.inicio) || '—', tipo: tipoMin, exames, afericoes: frag.length ? ', com ' + eLista(frag) : '',
    relatorio: numero || 'a numerar', plh: plhTxt }).replace(/\s+,/g, ','));
  if (TE.realizado) par(txt(X.teste_feito, { tipo: 'de pressão', pressao: barMPa(TE.pressao_mpa) || '—', resultado: TE.resultado === 'reprovado' ? 'não conforme' : 'conforme' }));
  else par(txt(X.teste_nao, { motivo: String(TE.motivo_nao || 'motivo não informado').replace(/[.\s]+$/, '').replace(/^./, c => c.toLowerCase()) }));
  const vis = d.visual || [];
  const nc = vis.filter(x => x.conforme === false && !/aterramento/i.test(x.item || ''));
  par(nc.length ? txt(X.nao_conservado, { itens: eLista(nc.map(x => String(x.item || '').toLowerCase())) }) : X.conservado);
  // o prazo menor que o da NR-13 (o PLH justificou na aprovação)
  const pz = Number(CR.prazo_meses) || null, pzN = Number((CR.calculo || {}).prazo_meses) || null;
  if (pz && pzN && pz < pzN) par(txt(X.prazo_reduzido, { prazos: pz + ' meses (exame externo e interno)' }));
  // a condição operacional (a mesma regra do relatório da caldeira, S325): teste reprovado = não liberado; PMTA abaixo da operação =
  // o texto do PLH; recomendação além das fixas (C1, C2, C4 a C7) = com recomendações
  const abaixo = CR.pmta_adotada_mpa != null && CF.p_operacao_max_mpa != null && Number(CR.pmta_adotada_mpa) < Number(CF.p_operacao_max_mpa) - 0.00005;
  let comRec = (d.recomendacoes || []).length > 0;
  if (!comRec && raiz.LaudoPDF && raiz.LaudoPDF.recsCaldeira) {
    try { comRec = raiz.LaudoPDF.recsCaldeira({ rec: {}, coleta: CK, acessorios: d.acessorios || [], data: CD.data_inspecao, pmta: CR.pmta_adotada_mpa, linhas: [], ajustes: I.rec_ajustes || {} })
      .some(x => x.marcada && x.origem !== 'fixa'); } catch (e) { comRec = true; }
  }
  const cond = TE.realizado && TE.resultado === 'reprovado' ? X.condicao_nao_liberado
    : abaixo ? txt(X.condicao_pressao || X.condicao_nao_liberado, { operacao: barMPa(CF.p_operacao_max_mpa), pmta: barMPa(CR.pmta_adotada_mpa),
        justificativa: String(CR.justificativa || 'não informada').replace(/[.\s]+$/, '') })
    : comRec ? X.condicao_recomendacoes : X.condicao_liberado;
  if (!vazio(cond)) C.push({ text: [{ text: 'Condição operacional: ', bold: true }, { text: cond }], style: 'par' });
  if (CR.proxima) C.push({ text: [{ text: 'Próxima inspeção: ', bold: true }, { text: txt(X.proximas, { data: dataBR(CR.proxima) }) }], style: 'par' });
  C.push({ text: [{ text: 'Operador de caldeira presente: ', bold: true }, { text: vazio(CK.operador) ? '—' : String(CK.operador) }], style: 'par' });
  par(X.pagina);
  C.push({ text: [{ text: 'ART: ', bold: true }, { text: (d.art || {}).numero || '—' }], style: 'par' });
  // as duas assinaturas à mão na via impressa (13.4.1.8 "b": a do PLH e a do operador presente)
  // D18 · issue 425: a do PLH com o desenho em cima da linha (assinatura eletrônica); a do operador continua em branco, para a caneta;
  // as duas linhas na mesma altura (verticalAlignment do pdfmake não alinha colunas: o operador ganha o mesmo espaço do desenho)
  const tC = CAR ? tamAss(CAR.imagem) : null, altD = tC ? (tC.height || 120) + 6 : 44;
  const assinOp = { stack: [{ text: ' ', margin: [0, altD, 0, 0] },
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 190, y2: 0, lineWidth: 0.6, lineColor: '#1F2A33' }], alignment: 'center' },
    { text: vazio(CK.operador) ? 'Operador de caldeira' : String(CK.operador), style: 'assin' }, { text: 'Operador de caldeira', style: 'assinReg' }], alignment: 'center' };
  C.push({ columns: [{ stack: blocoAssinatura(plh, CAR, 190), alignment: 'center' }, assinOp], columnGap: 20, margin: [0, 10, 0, 0], unbreakable: true });
  return moldura(d, opc, C, 'Registro de Segurança ' + (numero || '') + ' · ' + (V.tag || ''), rodTxt, livro, plh, CAR);
}
/** D11: a página do Registro (moldura, rodapé com o logo, a identificação, o carimbo ou o nome do PLH e a folha no livro). */
function moldura(d, opc, C, titulo, rodTxt, livro, plh, CAR) {
  const M = (d.modelo && d.modelo.blocos) || {}, V = d.vaso || {};
  const logoEmpD = logoEmp(opc);
  const W = 595.28, H = 841.89, B = 42;
  return {
    pageSize: 'A4', pageMargins: [B + 36, B + 36, B + 36, 122],   // D18 · issue 425: o desenho saiu do rodapé (vai na linha do PLH); o rodapé volta à altura fixa
    info: { title: titulo, author: (EMP().emissora || {}).nome || EMP().nome || '', creator: 'TapFlow · TapDoc', producer: 'TapFlow · TapDoc (pdfmake)', subject: 'NR-13 · Registro de Segurança · ' + (V.tag || '') },
    watermark: opc.marca ? { text: opc.marca, color: '#B42318', opacity: 0.12, bold: true, fontSize: opc.marca.length > 12 ? 38 : 70 } : undefined,
    background: () => ({ canvas: [{ type: 'rect', x: B, y: B, w: W - 2 * B, h: H - 2 * B, lineWidth: 1.1, lineColor: '#1F2A33' }] }),
    // o rodapé dentro da moldura: o logo, a identificação do vaso, o carimbo (ou o nome do PLH) e a folha (só no livro)
    footer: (pag) => ({ margin: [B + 36, 6, B + 36, 0], stack: [
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: W - 2 * (B + 36), y2: 0, lineWidth: 0.5, lineColor: '#9AA5AE' }], margin: [0, 0, 0, 5] },
      { columns: [
        logoEmpD ? { image: logoEmpD, width: 78 } : { width: 78, text: MARCA(), bold: true, color: AZUL },
        { text: rodTxt + (livro ? '\nFolha ' + pag : ''), style: 'rod', margin: [8, 4, 0, 0] },
        // D18 · issue 425 (Bruno, 21/12): o desenho da assinatura vai na linha do PLH, no corpo (assinaturaMao); no rodapé, só o nome
        { width: 140, text: plh ? plh.nome + '\n' + (plh.registro || '') : '', style: 'rodCar', alignment: 'right', margin: [0, 4, 0, 0] }] }] }),
    content: C,
    styles: {
      termo: { fontSize: 13, lineHeight: 1.6, alignment: 'justify' }, tituloReg: { fontSize: 13, bold: true, alignment: 'center' },
      carac: { fontSize: 10.5, margin: [0, 2, 0, 2] }, par: { fontSize: 10.5, lineHeight: 1.35, alignment: 'justify', margin: [0, 0, 0, 9] },
      assin: { fontSize: 10, alignment: 'center', margin: [0, 3, 0, 0] }, assinReg: { fontSize: 9, alignment: 'center', color: CINZA },
      rod: { fontSize: 8, color: CINZA }, rodCar: { fontSize: 7, color: CINZA }
    },
    defaultStyle: { font: 'Roboto', fontSize: 10.5, color: '#000000' }
  };
}
/** D11: a assinatura à mão na via impressa (o oficial é o PDF assinado com o token).
 *  D18 · S336 · issue 425 (Bruno, 21/12): com a assinatura eletrônica (CAR), o desenho vai EM CIMA da linha do PLH, no tamanho real
 *  (S299), e o "Aprovado eletronicamente…" embaixo do registro; no Registro o rodapé fica só com o nome (moldura). */
function blocoAssinatura(plh, CAR, larg, nome, sub) {
  return [CAR ? Object.assign({ image: CAR.imagem, alignment: 'center', margin: [0, 6, 0, 0] }, tamAss(CAR.imagem)) : { text: ' ', margin: [0, 44, 0, 0] },
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: larg, y2: 0, lineWidth: 0.6, lineColor: '#1F2A33' }], alignment: 'center' },
    { text: nome != null ? nome : plh ? plh.nome : 'Profissional Legalmente Habilitado', style: 'assin' },
    { text: sub != null ? sub : plh && plh.registro ? plh.registro : '', style: 'assinReg' }]
    .concat(CAR && CAR.texto ? [{ text: CAR.texto, style: 'assinReg', margin: [0, 2, 0, 0] }] : []);
}
function assinaturaMao(C, plh, CAR) {
  C.push({ stack: blocoAssinatura(plh, CAR, 230), alignment: 'center', margin: [0, 10, 0, 0], unbreakable: true });
}
const carimboOk = opc => opc.carimbo && /^data:image\/(png|jpe?g);base64,/i.test(opc.carimbo.imagem || '') && opc.carimbo.texto ? opc.carimbo : null;
const plhTexto = plh => plh ? [plh.nome, plh.registro].filter(x => !vazio(x)).join(' – ') : 'que assina este documento';
/** A data da próxima aferição: a data em que terminou + a validade em meses (P4). */
function proximaAfericao(f) {
  const ini = f && (f.realizada_em || f.created_at); if (!ini || !f.validade_meses) return null;
  const dt = new Date(ini); if (isNaN(dt)) return null;
  const m = dt.getUTCMonth() + Number(f.validade_meses), ult = new Date(Date.UTC(dt.getUTCFullYear(), m + 1, 0)).getUTCDate();   // 31/01 + 1 mês = 28 ou 29/02
  const p = new Date(Date.UTC(dt.getUTCFullYear(), m, Math.min(dt.getUTCDate(), ult), 12));
  return dataBR(p.toISOString().slice(0, 10));
}
/**
 * D11 · issue 242 (P6): a anotação do Registro de Segurança do vaso só aferido (sem inspeção do vaso): uma linha por
 * certificado (válvula ou manômetro), com o resultado e a próxima aferição. Os textos: blocos.registro_afericao (proposta
 * s228a, aprovada pelo PLH); opc.textos troca o bloco (a minuta). Sem os textos, devolve null (o Registro não sai).
 */
function registroAfericao(d, opc) {
  const M = (d.modelo && d.modelo.blocos) || {}, X = opc.textos || M.registro_afericao;
  if (!X || typeof X !== 'object') return null;
  const V = d.vaso || {}, I = d.inspecao || {}, plh = opc.plh || d.plh || null, CAR = carimboOk(opc);
  const afs = (d.acessorios || []).filter(a => a.afericao && (a.afericao.resultado === 'aprovado' || a.afericao.resultado === 'reprovado'));
  const C = [];
  const par = t => { if (!vazio(t)) C.push({ text: presos(t), style: 'par' }); };
  C.push({ text: maiusPal(String(X.titulo || '')).replace(/\s+/g, ' ').trim(), style: 'tituloReg', margin: [0, 0, 0, 14] });
  const fim = afs.map(a => a.afericao.realizada_em).filter(Boolean).sort().pop();
  par(txt(X.abertura, { data: dataBR(fim || I.termino || I.inicio) || '—', plh: plhTexto(plh) }));
  const linhas = afs.map(a => {
    const f = a.afericao, val = f.tipo === 'valvula' || ehValvula(a.tipo) || a.tipo === 'quebra_vacuo';
    let t = txt(val ? X.linha_valvula : X.linha_manometro, { tag: a.tag || [a.marca, a.numero_serie ? 'nº de série ' + a.numero_serie : null].filter(Boolean).join(', ') || '',
      numero: f.codigo || 'a numerar', resultado: f.resultado === 'reprovado' ? (X.nao_conforme || 'não conforme') : (X.conforme || 'conforme'),
      proxima: proximaAfericao(f) || '—' }).replace(/\s+:/g, ':').replace(/\s{2,}/g, ' ');
    if (a.tipo === 'manovacuometro') t = t.replace(/manômetro/g, 'manovacuômetro');
    if (a.tipo === 'valvula_alivio') t = t.replace(/válvula de segurança/g, 'válvula de alívio');
    if (a.tipo === 'quebra_vacuo') t = t.replace(/válvula de segurança/g, 'válvula quebra-vácuo');
    return t.charAt(0).toUpperCase() + t.slice(1);
  });
  if (linhas.length) C.push({ ul: linhas.map(t => ({ text: presos(t), margin: [0, 0, 0, 4] })), style: 'par' });
  par(X.fecho);
  par(X.pagina);
  const art = d.art || {};
  if (art.numero) C.push({ text: [{ text: 'ART: ', bold: true }, { text: art.numero }], style: 'par' });
  assinaturaMao(C, plh, CAR);   // D18 · issue 425
  const rodTxt = [V.tag, V.numero_tap ? 'Nº TAP ' + V.numero_tap : null, 'Registro de Segurança'].filter(Boolean).join(' · ');
  return moldura(d, opc, C, 'Registro de Segurança · aferição · ' + (V.tag || ''), rodTxt, false, plh, CAR);
}
// ── D19 · S349 · issue 449: o Registro de Segurança da calibração com os traços preenchidos ─────────────────────────────
// Um parágrafo por dispositivo (o texto do adesivo da equipe) e a "Data:" do certificado; sem a próxima aferição, sem a linha
// da ART, sem o traço para assinar à mão em cada linha (a assinatura do PLH fica no fim). Os traços: [1] o serviço (marcado na
// Revisão 1, afericoes.registro.servico; sem marcar, "calibração"), [2] o dispositivo (pelo tipo; DCBI só marcando), [3] o nº do
// certificado (não conforme), o do lacre e o do relatório (com recomendação), [4] o item da NR-13 e [5] a alínea do 13.5.1.2.
// Os textos: blocos.registro_calibracao (proposta s349a, aprovada pelo PLH); opc.textos troca o bloco (a minuta).
const REG_SERVICO = { calibracao: 'calibração', afericao: 'aferição', instalacao: 'instalação', substituicao: 'substituição' };
// NR-13 (Portaria MTP 1.846/2022): 13.3.6 os instrumentos calibrados, 13.3.5 a inibição dos dispositivos; 13.5.1.2 "a" válvula, "c" DCBI, "d" manômetro
const REG_DISP = { manometro: { nome: 'manômetro', art: 'do', lac: 'lacrado', item: '13.3.6', alinea: 'd' },
  valvula: { nome: 'válvula de segurança', art: 'da', lac: 'lacrada', item: '13.3.6', alinea: 'a' },
  dcbi: { nome: 'dispositivo contra bloqueio inadvertido (DCBI)', art: 'do', lac: 'lacrado', item: '13.3.5', alinea: 'c' } };
/** O que cada traço leva, para um acessório aferido (a = o acessório com .afericao). Devolve os valores e de onde vieram. */
function tracosCalibracao(a) {
  const f = (a && a.afericao) || {}, R = (f.registro && typeof f.registro === 'object') ? f.registro : {};
  const natural = f.tipo === 'valvula' ? 'valvula' : 'manometro';
  const dk = REG_DISP[R.dispositivo] ? R.dispositivo : natural, D = REG_DISP[dk];
  let nome = D.nome, art = D.art, lac = D.lac;
  if (dk === natural) {   // o nome do próprio acessório (manovacuômetro, válvula de alívio, quebra-vácuo)
    if (a.tipo === 'manovacuometro') nome = 'manovacuômetro';
    if (a.tipo === 'valvula_alivio') nome = 'válvula de alívio';
    if (a.tipo === 'quebra_vacuo') nome = 'válvula quebra-vácuo';
  }
  const sv = REG_SERVICO[R.servico] ? R.servico : 'calibracao';
  const lim = x => vazio(x) ? null : String(x).trim();
  const alinea = String(lim(R.alinea) || D.alinea).replace(/["“”]/g, '');
  return { servico: REG_SERVICO[sv], servico_chave: sv, servico_marcado: !!REG_SERVICO[R.servico], dispositivo: dk, nome,
    do_dispositivo: art + ' ' + nome, lacrado: lac, certificado: lim(R.numero) || f.codigo || 'a numerar', lacre: lim(R.lacre) || lim(f.lacre_colocado) || '—',
    relatorio: lim(R.relatorio) || '—', recomendacao: !!R.recomendacao && f.resultado !== 'reprovado', item: lim(R.item) || D.item, alinea: '"' + alinea + '"',
    data: dataBR(f.realizada_em) || '—', reprovado: f.resultado === 'reprovado' };
}
/** A frase de um dispositivo na versão (tapweb | imprimir), com os textos X (blocos.registro_calibracao). */
function fraseCalibracao(a, X, variante) {
  const T = tracosCalibracao(a), modelo = T.reprovado ? X.nao_conforme : T.recomendacao ? X.conforme_recomendacao : X.conforme;
  const onde = variante === 'tapweb' ? X.onde_tapweb : X.onde_imprimir;
  const t = [txt(modelo, T), onde].filter(x => !vazio(x)).join(' ').replace(/\s{2,}/g, ' ').trim();
  return { texto: t.charAt(0).toUpperCase() + t.slice(1), data: txt(X.data || 'Data: {{data}}', T), tracos: T };
}
function registroCalibracao(d, opc) {
  const M = (d.modelo && d.modelo.blocos) || {}, X = opc.textos || M.registro_calibracao;
  if (!X || typeof X !== 'object') return null;
  const V = d.vaso || {}, plh = opc.plh || d.plh || null, CAR = carimboOk(opc), variante = opc.variante === 'tapweb' ? 'tapweb' : 'imprimir';
  const afs = (d.acessorios || []).filter(a => a.afericao && (a.afericao.resultado === 'aprovado' || a.afericao.resultado === 'reprovado'));
  const C = [];
  C.push({ text: maiusPal(String(X.titulo || '')).replace(/\s+/g, ' ').trim(), style: 'tituloReg', margin: [0, 0, 0, 14] });
  afs.forEach(a => { const F = fraseCalibracao(a, X, variante);
    C.push({ stack: [{ text: presos(F.texto), style: 'par', margin: [0, 0, 0, 3] }, { text: F.data, style: 'par', margin: [0, 0, 0, 12] }], unbreakable: true }); });
  assinaturaMao(C, plh, CAR);
  const rodTxt = [V.tag, V.numero_tap ? 'Nº TAP ' + V.numero_tap : null, 'Registro de Segurança', variante === 'tapweb' ? 'Para o TapWeb' : 'Para imprimir'].filter(Boolean).join(' · ');
  return moldura(d, opc, C, 'Registro de Segurança · calibração · ' + (V.tag || '') + ' · ' + VARIANTE_ROT[variante], rodTxt, false, plh, CAR);
}

// ── D19 · S349 · issues 450, 452, 453 e 454: as anotações avulsas no Registro de Segurança (sem inspeção) ──────────────
// d = { vaso: { tag, numero_tap, cliente, ano_fabricacao }, anotacao: { tipo, data, dados: { alinea, origem, destino } }, plh }.
// Os textos: blocos.anotacoes_registro (proposta s349b, aprovada pelo PLH); opc.textos troca o bloco (a minuta). O teste
// hidrostático tem as duas versões (opc.variante tapweb | imprimir); as outras três são iguais para imprimir e para o TapWeb.
/** A alínea do 13.5.4.3.1 pelo ano de fabricação (a mesma conta do laudo, laudo-pdf.js: antes de 2014 "b", de 2014 em diante "a"). */
const alineaHidro = ano => { const n = Number(ano) || null; return !n ? null : n < 2014 ? 'b' : 'a'; };
function anotacaoRegistro(d, opc) {
  opc = opc || {};
  const M = (d.modelo && d.modelo.blocos) || {}, X = opc.textos || M.anotacoes_registro;
  if (!X || typeof X !== 'object') return null;
  const V = d.vaso || {}, A = d.anotacao || {}, K = A.dados || {}, plh = opc.plh || d.plh || null, CAR = carimboOk(opc);
  const tipo = A.tipo, vars = { tag: V.tag || '—', data: dataBR(A.data) || '—', origem: K.origem || V.cliente || '—', destino: K.destino || '—',
    alinea: '"' + String(K.alinea || alineaHidro(V.ano_fabricacao) || '—').replace(/["“”]/g, '') + '"' };
  let corpo;
  if (tipo === 'hidrostatico') corpo = [X.hidrostatico, opc.variante === 'tapweb' ? X.hidrostatico_tapweb : X.hidrostatico_imprimir];
  else if (tipo === 'dispensa_inicial') corpo = [X.dispensa_inicial];
  else if (tipo === 'desativacao') corpo = [X.desativacao];
  else if (tipo === 'mudanca_empresa') corpo = [X.mudanca_empresa];
  else return null;
  const C = [];
  C.push({ text: maiusPal(String(X['titulo_' + tipo] || '')).replace(/\s+/g, ' ').trim(), style: 'tituloReg', margin: [0, 0, 0, 14] });
  C.push({ text: presos(corpo.filter(x => !vazio(x)).map(x => txt(x, vars)).join(' ').replace(/\s{2,}/g, ' ').trim()), style: 'par' });
  if (tipo === 'hidrostatico') C.push({ text: txt(X.data || 'Data: {{data}}', vars), style: 'par' });
  assinaturaMao(C, plh, CAR);
  const rodTxt = [V.tag, V.numero_tap ? 'Nº TAP ' + V.numero_tap : null, 'Registro de Segurança', tipo === 'hidrostatico' ? (opc.variante === 'tapweb' ? 'Para o TapWeb' : 'Para imprimir') : null].filter(Boolean).join(' · ');
  return moldura(d, opc, C, 'Registro de Segurança · ' + (ANOT_ROT[tipo] || '') + ' · ' + (V.tag || ''), rodTxt, false, plh, CAR);
}
const TIPO_AC = { valvula_seguranca: 'válvula de segurança', valvula_alivio: 'válvula de alívio', quebra_vacuo: 'válvula quebra-vácuo',
  manometro: 'manômetro', manovacuometro: 'manovacuômetro' };
const PMTA_TXT = mpa => mpa == null || !isFinite(Number(mpa)) ? null : barMPa(mpa) + ' (' + fmt(mpa, 2) + ' MPa)';
/** "válvula de segurança TAG PSV-1, marca X, modelo Y, nº de série Z" (sem artigo: o texto do PLH diz "saiu …; entrou …") */
function descAcessorio(a) {
  if (!a) return '';
  return [TIPO_AC[a.tipo] || 'dispositivo', a.tag ? 'TAG ' + a.tag : null].filter(Boolean).join(' ')
    + [a.marca ? 'marca ' + a.marca : null, a.modelo ? 'modelo ' + a.modelo : null, a.numero_serie ? 'nº de série ' + a.numero_serie : null].filter(Boolean).map(x => ', ' + x).join('');
}
/**
 * D11 · issue 237 (FE16 item 3): a anotação da troca de acessório no Registro de Segurança (o que saiu, o que entrou, o
 * ajuste ou a escala e o certificado). Os textos: blocos.registro_troca (proposta s228t); opc.textos troca o bloco (a minuta).
 * A pressão de ajuste só se diz "igual ou inferior à PMTA" quando o vaso tem a PMTA no cadastro (o banco recusa acima dela).
 */
function registroTroca(d, opc) {
  const M = (d.modelo && d.modelo.blocos) || {}, X = opc.textos || M.registro_troca;
  if (!X || typeof X !== 'object') return null;
  const V = d.vaso || {}, T = d.troca || {}, plh = opc.plh || d.plh || null, CAR = carimboOk(opc);
  const C = [];
  const par = t => { if (!vazio(t)) C.push({ text: presos(t), style: 'par' }); };
  C.push({ text: maiusPal(String(X.titulo || '')).replace(/\s+/g, ' ').trim(), style: 'tituloReg', margin: [0, 0, 0, 14] });
  const val = T.tipo !== 'manometro' && T.tipo !== 'manovacuometro';
  par(txt(T.antigo ? X.texto : X.texto_sem_antigo, { data: dataBR(T.instalado_em) || '—', os: T.os || '—', novo: descAcessorio(T), antigo: descAcessorio(T.antigo) }));
  const pmta = (T.vaso || {}).pmta_mpa != null ? T.vaso.pmta_mpa : V.pmta_plaqueta_mpa;   // a PMTA que o banco conferiu (vigente, senão a da placa)
  if (val) {
    const un = T.unidade || 'kgf/cm2', aj = T.pressao_ajuste_mpa != null && isFinite(Number(T.pressao_ajuste_mpa))
      ? fmt(Number(T.pressao_ajuste_mpa) / ({ MPa: 1, bar: 0.1, 'kgf/cm2': 0.0980665, psi: 0.00689476, kPa: 0.001 }[un] || 1), 2) + ' ' + un.replace('cm2', 'cm²') + ' (' + fmt(T.pressao_ajuste_mpa, 3) + ' MPa)' : '—';
    par(txt(pmta != null ? X.ajuste_valvula : X.ajuste_valvula_sem_pmta, { pressao: aj, pmta: PMTA_TXT(pmta) || '—' }));
  } else par(txt(X.escala_manometro, { escala: T.escala || '—' }));
  par(txt(T.cert_origem === 'fabricante' ? X.cert_fabricante : X.cert_engetap, { numero: T.cert_numero || '—' }));
  par(txt(X.fecho, { plh: plhTexto(plh) }));
  par(X.pagina);
  assinaturaMao(C, plh, CAR);   // D18 · issue 425
  const rodTxt = [V.tag, V.numero_tap ? 'Nº TAP ' + V.numero_tap : null, 'Registro de Segurança'].filter(Boolean).join(' · ');
  return moldura(d, opc, C, 'Registro de Segurança · troca de acessório · ' + (V.tag || ''), rodTxt, false, plh, CAR);
}
// ── D12 · S248 · issue 245, parte 1b: a Nota Técnica do desenquadramento da NR-13 ─────────────────────────
// As alíneas do item 13.2.2 (redação da Portaria MTP 1.846/2022): o que o PLH escolhe no "outro motivo" (a "s" é o motivo
// do vácuo, com a conta). O texto é o da norma, para o PLH conferir; quem escreveu não é engenheiro.
const ALINEAS_1322 = {
  a: 'recipientes transportáveis, vasos de pressão destinados ao transporte de produtos, reservatórios portáteis de fluido comprimido e extintores de incêndio',
  b: 'vasos de pressão destinados à ocupação humana', c: 'vasos de pressão integrantes de sistemas auxiliares de pacote de máquinas',
  d: 'dutos e seus componentes', e: 'fornos, serpentinas para troca térmica e aquecedores de fluido térmico',
  f: 'vasos de pressão com diâmetro interno inferior a cento e cinquenta milímetros, independentemente da classe do fluido',
  g: 'geradores de vapor não enquadrados em códigos de vasos de pressão ou caldeira', h: 'tubos de sistemas de instrumentação',
  i: 'tubulações de redes públicas de distribuição de gás',
  j: 'vasos de pressão fabricados em Plástico Reforçado de Fibra de Vidro – PRFV, inclusive aqueles sujeitos à condição de vácuo',
  k: 'caldeiras com volume inferior a cem litros', l: 'tanques estruturais de embarcações, navios e plataformas marítimas de exploração e produção de petróleo',
  m: 'vasos e acumuladores de equipamentos submarinos destinados à produção e exploração de petróleo',
  n: 'tanques enterrados ou apoiados sobre pernas, sapatas, pedestais ou selas', o: 'panelas de cocção', p: 'acumuladores e blocos hidráulicos',
  q: 'tubulações que operam com vapor, observado o disposto no subitem 13.6.2.6 da NR-13', r: 'trocador de calor de placas corrugadas gaxetadas e brasadas' };
const TIPO_EQ = { vaso: 'Vaso de pressão', veiculo: 'Veículo', aspirador: 'Aspirador / equipamento a vácuo', outro: 'Equipamento' };
const NR13_PADRAO = 'Portaria MTP nº 1.846, de 1º de julho de 2022, alterada pela Portaria MTP nº 4.219, de 20 de dezembro de 2022';
/** Número com até 3 casas, sem zeros no fim ("8", "6,4", "0,005"). */
const n3 = v => v == null || !isFinite(Number(v)) ? '—' : fmt(Number(v), 3).replace(/,?0+$/, '') || '0';
/** O volume: até 6 casas abaixo de 1 m³ (um veículo tem poucos litros), 3 acima. */
const nV = v => v == null || !isFinite(Number(v)) ? '—' : fmt(Number(v), Number(v) < 1 ? 6 : 3).replace(/(,\d*?[1-9])0+$|,0+$/, '$1') || '0';
/** As variáveis dos textos da Nota Técnica (a coleta, a conta e a escolha do PLH). */
function desenqVars(d) {
  const D = d.desenq || {}, K = D.coleta || {}, c = D.conta || {}, V = d.vaso || {}, I = d.inspecao || {};
  const pk = c.p_kpa != null ? c.p_kpa : (K.pressao_mpa != null ? Number(K.pressao_mpa) * 1000 : null);
  const al = String(D.alinea || '').toLowerCase();
  return { tipo: (TIPO_EQ[K.tipo || D.tipo_equip] || 'Equipamento').toLowerCase(), Tipo: TIPO_EQ[K.tipo || D.tipo_equip] || 'Equipamento',
    identificacao: K.identificacao || V.tag || '—', data: dataBR(I.termino || I.inicio || K.gravado_em) || '—',
    p_kpa: n3(pk), v_m3: nV(K.volume_m3 != null ? K.volume_m3 : c.v_m3), pv: n3(c.pv), classe: K.classe_fluido || '—', fluido: K.fluido || '—',
    alinea: al, alinea_texto: ALINEAS_1322[al] || '—', texto: D.texto || '', item: D.item || '' };
}
/** O texto do motivo (IV): o do PLH para este equipamento, se ajustado (fora do "outro", onde ele completa o texto pronto); senão o texto pronto do motivo. */
function desenqMotivoTexto(d, X) {
  const D = d.desenq || {}, m = D.motivo;
  if (!X || !m) return '';
  if (m !== 'outro' && D.texto) return D.texto;
  return txt(X['motivo_' + m] || '', desenqVars(d)).replace(/\s{2,}/g, ' ').trim();
}
/**
 * D12 · issue 245 (DQ7, P3): a Nota Técnica do desenquadramento, uma por equipamento. Os dados vêm da fotografia
 * (d = tf_laudo_dados + d.desenq, da tf_insp_desenq_preparar); os textos de blocos.nota_desenq (proposta s248n, aprovada
 * pelo PLH); opc.textos troca o bloco (a minuta). Sem os textos, devolve null. As fotos: d.fotos com item "desenq:…" e
 * opc.imagens { caminho: dataURL }. opc: { numero, revisao, carimbo, plh, marca, logoEmpresa, textos, imagens, escolha }.
 * opc.escolha ({ motivo, alinea, texto }) é a escolha do PLH ainda não gravada (o rascunho).
 */
function notaTecnica(d, opc) {
  opc = opc || {};
  const M = (d.modelo && d.modelo.blocos) || {}, X = opc.textos || M.nota_desenq;
  if (!X || typeof X !== 'object') return null;
  if (opc.escolha) d = Object.assign({}, d, { desenq: Object.assign({}, d.desenq || {}, opc.escolha) });
  const emp = d.empresa || {}, V = d.vaso || {}, D = d.desenq || {}, K = D.coleta || {}, c = D.conta || {};
  const plh = opc.plh || d.plh || null, CAR = opc.numero && carimboOk(opc) ? opc.carimbo : null;
  const logoEmpD = logoEmp(opc);
  const numero = opc.numero ? String(opc.numero) + (opc.revisao ? ' Rev. ' + opc.revisao : '') : (D.numero ? D.numero + ' (a confirmar)' : 'a numerar');
  const vars = Object.assign(desenqVars(d), { nr13: M.nr13_portaria || NR13_PADRAO });
  const { cidade, estado } = cidadeUf(emp);
  const C = [];
  const par = (t, extra) => { if (!vazio(t)) C.push(Object.assign({ text: presos(t), style: 'par' }, extra || {})); };
  const sec = t => C.push({ text: t, style: 'sec' });
  // o cabeçalho: o logo, o título com o tipo, o número, a ART, a data e o assunto
  C.push({ columns: [logoEmpD ? { image: logoEmpD, width: 110 } : { width: 110, text: MARCA(), bold: true, color: AZUL, fontSize: 16 },
    { width: '*', stack: [{ text: 'NOTA TÉCNICA Nº ' + numero, style: 'num' }, { text: 'ART: ' + ((d.art || {}).numero || '—'), style: 'cab' },
      { text: 'Data: ' + (dataBR(opc.emitidoEm || D.emitido_em) || dataBR(new Date())), style: 'cab' }], alignment: 'right' }] });
  C.push({ text: maiusPal(txt(X.titulo || 'Nota Técnica', vars)).replace(/\s+/g, ' ').trim(), style: 'titulo', margin: [0, 16, 0, 6] });
  C.push({ text: [{ text: 'Assunto: ', bold: true }, { text: txt(X.assunto || '', vars) }], style: 'par' });
  C.push({ table: { widths: [110, '*'], body: [
    ['Cliente', [nomeCli(emp), emp.cnpj ? 'CNPJ ' + emp.cnpj : null].filter(Boolean).join(' · ') || '—'],
    ['Local', [cidade, estado].filter(Boolean).join(' – ') || '—'], ['Equipamento', vars.Tipo + ' · ' + vars.identificacao + (V.tag && V.tag !== vars.identificacao ? ' (TAG ' + V.tag + ')' : '')],
    ['Ordem de Serviço', (d.os || {}).numero || '—']].map(([a, b]) => [{ text: a, bold: true, fillColor: '#EEF2F5' }, { text: String(b) }]) },
    layout: { hLineColor: () => '#C9D1D8', vLineColor: () => '#C9D1D8', paddingTop: () => 3, paddingBottom: () => 3 }, style: 'tab', margin: [0, 0, 0, 12] });
  sec('I. OBJETIVO'); par(txt(X.objetivo, vars));
  sec('II. NORMAS'); par(txt(X.normas, vars));
  sec('III. NECESSIDADE'); par(txt(X.necessidade, vars));
  sec('IV. OBRIGATORIEDADE'); par(txt(X.levantamento, vars));
  const pres = K.pressao_mpa == null ? '—' : (K.vacuo ? 'vácuo de ' : '') + vars.p_kpa + ' kPa'
    + (K.unidade === 'kgf/cm2' ? ' (' + n3(Number(K.pressao_mpa) / 0.0980665) + ' kgf/cm²)' : '');
  const med = K.medidas || {}, vol = K.volume_m3 == null ? '—' : nV(K.volume_m3) + ' m³ (' + n3(Number(K.volume_m3) * 1000) + ' litros; '
    + (K.volume_origem === 'medidas' ? (med.formato === 'caixa' ? 'pelas medidas: ' + n3(med.largura_mm) + ' × ' + n3(med.altura_mm) + ' × ' + n3(med.comprimento_mm) + ' mm'
        : 'pelas medidas: diâmetro ' + n3(med.diametro_mm) + ' mm × comprimento ' + n3(med.comprimento_mm) + ' mm') : 'da placa') + ')';
  const L = [['Tipo do equipamento', vars.Tipo], ['Identificação', vars.identificacao],
    ['Reservatório que guarda pressão ou vácuo', K.tem_reservatorio === true ? 'sim' : K.tem_reservatorio === false ? 'não' : '—']];
  if (K.tem_reservatorio) L.push(['Fluido', [K.fluido, K.classe_fluido ? 'classe ' + K.classe_fluido : null].filter(Boolean).join(' · ') || '—'],
    ['Pressão máxima de operação', pres], ['Volume interno', vol], ...(c.pv != null ? [['P.V (P em kPa, V em m³)', vars.pv]] : []),
    ['Placa do fabricante', K.sem_placa ? 'sem placa' : 'com placa (foto)']);
  if (K.observacao) L.push(['Observação', K.observacao]);
  C.push({ table: { widths: [190, '*'], body: L.map(([a, b]) => [{ text: a, bold: true, fillColor: '#EEF2F5' }, { text: String(b) }]) },
    layout: { hLineColor: () => '#C9D1D8', vLineColor: () => '#C9D1D8', paddingTop: () => 3, paddingBottom: () => 3 }, style: 'tab', margin: [0, 0, 0, 10] });
  C.push({ text: [{ text: 'Item da NR-13: ', bold: true }, { text: D.item || '—' }], style: 'par' });
  par(desenqMotivoTexto(d, X));
  sec('V. CONCLUSÕES'); par(txt(X.conclusao, vars)); par(txt(X.manutencao, vars));
  // as fotos com legenda (duas por linha)
  const img = opc.imagens || {}, FT = (d.fotos || []).filter(f => /^desenq:/.test(f.item || f.item_ref || '') && ehImg(img[f.path || f.storage_path]));
  if (FT.length) {
    C.push({ text: txt(X.fotos || 'Registro fotográfico', vars).toUpperCase(), style: 'sec', pageBreak: FT.length > 2 ? 'before' : undefined });
    const ROT = { 'desenq:geral': 'Vista geral com a identificação', 'desenq:detalhe': 'Detalhe', 'desenq:placa': 'Placa do fabricante' };
    for (let k = 0; k < FT.length; k += 2) C.push({ columns: [0, 1].map(j => { const f = FT[k + j]; if (!f) return { width: '*', text: '' };
      return { width: '*', stack: [{ image: img[f.path || f.storage_path], fit: [230, 170], alignment: 'center' },
        { text: 'Foto ' + (k + j + 1) + ' · ' + (f.legenda || ROT[f.item || f.item_ref] || 'foto'), style: 'leg' }] }; }), columnGap: 14, margin: [0, 0, 0, 10], unbreakable: true });
  }
  assinaturaMao(C, plh);
  const rodTxt = ['Nota Técnica ' + numero, vars.identificacao].filter(Boolean).join(' · ');
  return {
    pageSize: 'A4', pageMargins: [50, 46, 45, rodMin(CAR, 90, 42)],   // S299 · issue 353: o rodapé cresce com o desenho
    info: { title: 'Nota Técnica ' + numero + ' · ' + vars.identificacao, author: (EMP().emissora || {}).nome || EMP().nome || '', creator: 'TapFlow · TapDoc',
      producer: 'TapFlow · TapDoc (pdfmake)', subject: 'NR-13 · desenquadramento · ' + vars.identificacao },
    watermark: opc.marca ? { text: opc.marca, color: '#B42318', opacity: 0.12, bold: true, fontSize: opc.marca.length > 12 ? 38 : 70 } : undefined,
    footer: (pag, total) => ({ margin: [50, 10, 45, 0], stack: [
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 500, y2: 0, lineWidth: 0.5, lineColor: '#9AA5AE' }], margin: [0, 0, 0, 5] },
      { columns: [{ text: rodTxt + '\nPágina ' + pag + ' de ' + total, style: 'rod' },
        CAR ? { width: 150, stack: [Object.assign({ image: CAR.imagem, alignment: 'right' }, tamAss(CAR.imagem)), { text: CAR.texto, style: 'rodCar', alignment: 'right', margin: [0, 2, 0, 0] }] }   // S299 · issue 353
            : { width: 150, text: plh ? plh.nome + '\n' + (plh.registro || '') : '', style: 'rodCar', alignment: 'right' }] }] }),
    content: C,
    styles: {
      num: { fontSize: 12, bold: true, color: AZUL }, cab: { fontSize: 9.5, color: CINZA, margin: [0, 2, 0, 0] },
      titulo: { fontSize: 13.5, bold: true, alignment: 'center' }, sec: { fontSize: 11, bold: true, color: AZUL, margin: [0, 8, 0, 4] },
      par: { fontSize: 10.5, lineHeight: 1.3, alignment: 'justify', margin: [0, 0, 0, 7] }, tab: { fontSize: 9.5 }, leg: { fontSize: 8.5, color: CINZA, alignment: 'center', margin: [0, 3, 0, 0] },
      assin: { fontSize: 10, alignment: 'center', margin: [0, 3, 0, 0] }, assinReg: { fontSize: 9, alignment: 'center', color: CINZA },
      rod: { fontSize: 8, color: CINZA }, rodCar: { fontSize: 7, color: CINZA }
    },
    defaultStyle: { font: 'Roboto', fontSize: 10.5, color: '#000000' }
  };
}
/** A proposta de textos ainda não aprovada vira o bloco do Registro ou do Prontuário (para a minuta): [{ chave:'registro.x', depois }] → { x: … }. */
function textosDaProposta(mudancas, bloco) {
  const out = {}, pre = (bloco || 'registro') + '.';   // D3: também "prontuario"
  (mudancas || []).forEach(m => { const k = String(m.chave || ''); if (k.indexOf(pre) === 0 && /^\w+$/.test(k.slice(pre.length)) && typeof m.depois === 'string') out[k.slice(pre.length)] = m.depois; });
  return Object.keys(out).length ? out : null;
}

// ── o fichário e as lombadas (D4 · S167 · issue 30, Parte 4: DP12 e DP13) ───────
// Não são documentos técnicos: não levam carimbo, número nem assinatura, e não são guardados (a página gera na hora, da
// fotografia do laudo emitido, como a placa: DP3, DP4). Só para cliente com "Imprime a pasta" = sim (cadastro do cliente).
const MM = 72 / 25.4, A4W = 595.28, A4H = 841.89;
const xml = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ehImg = x => typeof x === 'string' && /^data:image\/(png|jpe?g);base64,/i.test(x);
const n1 = v => (Math.round(v * 100) / 100).toString();
/** O que sai do fichário para o vaso (DP12): cliente que não imprime a pasta = nada; já tem o livro = kit de inserção
 *  (D9 · issue 218: só a capa, que sai em toda inspeção); não tem = kit completo (capa, folha de rosto e divisórias). Quem diz "já tem" é a caixa da regra 45. */
function kit(imprime, jaTemPasta) { return imprime === false ? 'nao_imprime' : jaTemPasta ? 'insercao' : 'completo'; }
/** O logo oficial da empresa, com o ®, em vetor (os contornos de vendor/placa-letras.js, o mesmo da placa): o texto de um SVG.
 *  Sem os contornos, null (quem chama usa o logo em imagem, que não tem o ®). */
function logoSvg(letras) {
  const G = (letras || raiz.PlacaLetras || {}).logo;
  if (!G || !G.formas || !G.w || !G.h) return null;
  let defs = '', corpo = '';
  G.formas.forEach((f, i) => {
    if (f.g) {   // o degradê do símbolo (na placa, em CMYK; aqui, as cores do logo de tela)
      defs += '<linearGradient id="lg' + i + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0" gradientTransform="matrix(' + f.g.join(' ') + ')">'
        + '<stop offset="0" stop-color="#1A4E96"/><stop offset="1" stop-color="#0089D0"/></linearGradient>';
      corpo += '<path d="' + f.d + '" fill="url(#lg' + i + ')"/>';
    } else corpo += '<path d="' + f.d + '" fill="' + (f.c === 'nome' ? '#535454' : '#0089D0') + '"/>';
  });
  // os contornos estão com o y para cima (como no PDF da placa): o grupo vira
  return { w: G.w, h: G.h, corpo: (defs ? '<defs>' + defs + '</defs>' : '') + '<g transform="matrix(1 0 0 -1 0 ' + G.h + ')">' + corpo + '</g>' };
}
const svgDoLogo = g => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + g.w + ' ' + g.h + '" width="' + g.w + '" height="' + g.h + '">' + g.corpo + '</svg>';

// as divisórias, na ordem do fichário (DP12); "linhas" = como o título quebra na folha
const DIVISORIAS = [
  { k: 'prontuario', nome: 'PRONTUÁRIO', linhas: ['PRONTUÁRIO'] },
  { k: 'relatorio', nome: 'RELATÓRIO DE INSPEÇÃO', linhas: ['RELATÓRIO DE', 'INSPEÇÃO'] },
  { k: 'certificados', nome: 'CERTIFICADOS VÁLVULA E MANÔMETRO', linhas: ['CERTIFICADOS', 'VÁLVULA E', 'MANÔMETRO'] },
  { k: 'anexos', nome: 'ANEXOS', linhas: ['ANEXOS'] },
  { k: 'registro', nome: 'REGISTRO DE SEGURANÇA', linhas: ['REGISTRO DE', 'SEGURANÇA'] }];
/** As divisórias que existem neste vaso: sem certificado, sem a divisória deles; sem o Prontuário emitido, sem a dele (regra 46).
 *  opc.prontuario = o vaso tem o Prontuário (Reconstituído) emitido; opc.certificados = tem certificado M/V (sem dizer, olha as aferições da fotografia). */
function divisorias(d, opc) {
  opc = opc || {};
  const temCert = opc.certificados != null ? !!opc.certificados
    : ((d && d.acessorios) || []).some(a => a.afericao && (a.afericao.resultado === 'aprovado' || a.afericao.resultado === 'reprovado'));
  return DIVISORIAS.filter(x => x.k === 'prontuario' ? !!opc.prontuario : x.k === 'certificados' ? temCert : true);
}
const fotoCapa = (d, opc) => ehImg(opc.foto) ? opc.foto : (() => { const img = opc.imagens || {}, f = ((d && d.fotos) || []).find(x => x.secao === 'capa' && ehImg(img[x.path])); return f ? img[f.path] : null; })();

/**
 * O fichário do vaso, kit completo (DP12): a capa, a folha de rosto e as divisórias que existem, num PDF só.
 *  · capa: a capa do relatório sem o tipo da inspeção e sem a cidade e a data (serve para todas as inspeções do vaso);
 *  · folha de rosto: a função do vaso, a TAG, o Nº TAP e a lista das divisórias;
 *  · divisórias: Prontuário · Relatório de Inspeção · Certificados Válvula e Manômetro · Anexos · Registro de Segurança.
 * A folha de rosto e as divisórias deixam 30 mm na margem esquerda para os furos do fichário.
 * opc: { foto | imagens, prontuario, certificados, letras, logoEmpresa, soCapa }. soCapa (D9): só a capa (o kit de inserção).
 */
function fichario(d, opc) {
  opc = opc || {};
  const emp = d.empresa || {}, V = d.vaso || {};
  const g = logoSvg(opc.letras), logoPng = logoEmp(opc);
  const logo = (larg, extra) => Object.assign(g ? { svg: svgDoLogo(g), width: larg } : logoPng ? { image: logoPng, width: larg } : { text: MARCA(), bold: true, color: AZUL, fontSize: larg / 6 }, extra || {});
  const FX = 30 * MM, FD = 13 * MM, FY = 13 * MM, PAD = 26;          // a moldura: 30 mm à esquerda (os furos), 13 mm nos outros lados
  const ML = FX + PAD, MR = FD + PAD, MT = FY + PAD, altura = A4H - 2 * MT;
  const divs = divisorias(d, opc), foto = fotoCapa(d, opc);
  const funcao = vazio(V.funcao) ? (d.caldeira ? 'Caldeira' : vazio(V.nome) ? 'Vaso de pressão' : V.nome) : V.funcao;   // D17 · S327: a caldeira
  const C = [];
  // 1 · a capa (sem os furos: vai na frente do fichário), centrada na folha
  C.push({ margin: [-(ML - MR), 0, 0, 0], stack: [
    logo(280, { alignment: 'center', margin: [0, 0, 0, 26] }),
    { text: nomeCli(emp) || '', style: 'capaEmp' },
    { text: emp.cnpj ? 'CNPJ: ' + emp.cnpj : '', style: 'capaCnpj' },
    foto ? { image: foto, fit: [440, 330], alignment: 'center', margin: [0, 26, 0, 22] } : { text: '', margin: [0, 190, 0, 0] },
    { text: V.tag || '', style: 'capaTag' },
    { text: [funcao, V.numero_tap ? 'Número TAP: ' + V.numero_tap : null].filter(Boolean).join(' · '), style: 'capaSub' }] });
  // 2 · a folha de rosto: a função, a TAG, o Nº TAP e a lista das divisórias (no pé da moldura). D9: no kit de inserção, só a capa.
  if (!opc.soCapa) {
  C.push(logo(150, { pageBreak: 'before' }));
  C.push({ stack: [{ text: String(funcao).toUpperCase(), style: 'rostoTit' }, { text: V.tag || '', style: 'rostoTit', margin: [0, 10, 0, 0] },
    V.numero_tap ? { text: 'Número TAP: ' + V.numero_tap, style: 'rostoSub', margin: [0, 14, 0, 0] } : { text: '' }], margin: [0, 170, 0, 0] });
  C.push({ absolutePosition: { x: ML + 24, y: A4H - MT - 34 - divs.length * 24 }, stack: divs.map((x, i) => ({ text: (i + 1) + '. ' + x.nome, style: 'rostoLista' })) });
  // 3 · uma folha por divisória, com o título no meio
  divs.forEach(x => {
    C.push(logo(150, { pageBreak: 'before' }));
    C.push({ text: x.linhas.join('\n'), style: 'divTit', margin: [0, Math.max(40, (altura - 60 - x.linhas.length * 48) / 2 - 30), 0, 0] });
  });
  }
  return {
    pageSize: 'A4', pageMargins: [ML, MT, MR, MT],
    info: { title: 'Fichário · ' + (V.tag || ''), author: EMP().nome || '', creator: 'TapFlow · TapDoc', producer: 'TapFlow · TapDoc (pdfmake)', subject: 'NR-13 · Fichário · ' + (V.tag || '') },
    background: (pag) => pag === 1 ? null : { canvas: [{ type: 'rect', x: FX, y: FY, w: A4W - FX - FD, h: A4H - 2 * FY, lineWidth: 1.1, lineColor: '#1F2A33' }] },
    content: C,
    styles: {
      capaEmp: { fontSize: 15, bold: true, alignment: 'center' }, capaCnpj: { fontSize: 11, alignment: 'center', margin: [0, 2, 0, 0] },
      capaTag: { fontSize: 22, bold: true, alignment: 'center' }, capaSub: { fontSize: 12, alignment: 'center', margin: [0, 4, 0, 0] },
      rostoTit: { fontSize: 28, alignment: 'center', lineHeight: 1.15 }, rostoSub: { fontSize: 15, alignment: 'center' },
      rostoLista: { fontSize: 12, margin: [0, 0, 0, 9] }, divTit: { fontSize: 36, alignment: 'center', lineHeight: 1.25 }
    },
    defaultStyle: { font: 'Roboto', fontSize: 11, color: '#1F2A33' }
  };
}

// ── as lombadas (DP13) ───────────────────────────────────────────────────────
const TIPO_EQUIP = { vaso: 'Vaso de Pressão', caldeira: 'Caldeira', tubulacao: 'Tubulação', tanque: 'Tanque' };
const LARGURAS = [40, 60], LOMB_ALT = 265;                            // mm: 40 (padrão) ou 60 (o fichário maior); a altura da tira
/** A lombada de um vaso, da fotografia do laudo: extra = { link (o do TapWeb, o mesmo da placa), foto | imagens, largura }. */
function lombadaDe(d, extra) {
  extra = extra || {};
  const emp = (d && d.empresa) || {}, V = (d && d.vaso) || {}, cams = V.camaras || [];
  const CF = (d && d.caldeira && d.caldeira.ficha) || null;   // D17 · S327: a caldeira (a ficha dela; o tipo pela fotografia, mesmo sem o nr13_tipo)
  return { tag: V.tag || '', tipo: CF ? TIPO_EQUIP.caldeira : TIPO_EQUIP[V.nr13_tipo] || TIPO_EQUIP.vaso,
    fluido: CF ? CF.fluido || 'Vapor' : [...new Set(cams.map(k => k.fluido).filter(Boolean))].join(' / ') || V.fluido || null,
    local: vazio(V.localizacao) ? null : String(V.localizacao).trim(), link: vazio(extra.link) ? null : String(extra.link).trim(),
    qr: qrDeTexto(extra.qr),   // D10 · issue 215: os módulos lidos da imagem baixada do TapWeb (equipamentos.tapweb_qr)
    foto: fotoCapa(d, extra), logoCliente: ehImg(emp.logo) ? emp.logo : null, largura: LARGURAS.indexOf(Number(extra.largura)) >= 0 ? Number(extra.largura) : 40 };
}
/** O que a lombada não tem e sai sem (a tela avisa): o QR code sem o link do TapWeb, a foto, a logomarca do cliente. */
function avisosLombada(x) {
  const a = [];
  if (!x.link && !x.qr) a.push('sem o QR code do TapWeb (a imagem ou o link): sai sem o QR code');
  if (!x.foto) a.push(x.tipo === TIPO_EQUIP.caldeira ? 'sem a foto da caldeira' : 'sem a foto do vaso');
  if (!x.logoCliente) a.push('sem a logomarca do cliente');
  return a;
}
/** D10 · issue 215: os módulos guardados ("0" e "1", linha a linha: n × n) → { n, linhas }; formato errado, null. */
function qrDeTexto(t) {
  t = typeof t === 'string' ? t.trim() : ''; const n = Math.round(Math.sqrt(t.length));
  if (!t || n * n !== t.length || n < 21 || (n - 21) % 4 || /[^01]/.test(t)) return null;
  const linhas = []; for (let r = 0; r < n; r++) linhas.push(t.slice(r * n, r * n + n).split('').map(c => c === '1'));
  return { n, linhas };
}
function qrModulos(qrcode, texto) {
  const q = qrcode(0, 'M'); q.addData(String(texto)); q.make();
  const n = q.getModuleCount(), linhas = [];
  for (let r = 0; r < n; r++) { const l = []; for (let c = 0; c < n; c++) l.push(q.isDark(r, c)); linhas.push(l); }
  return { n, linhas };
}
/**
 * As lombadas da OS (DP13): 2 por folha A4, cada uma com a largura escolhida para o vaso (40 ou 60 mm) e 265 mm de altura.
 * De cima para baixo: a logomarca do cliente; "TAG – Vaso de Pressão – Fluido" e "Local: …" em pé; o QR code do link do
 * TapWeb (o mesmo da placa); a foto do vaso; o logo da empresa com o ®. Sem a logo antiga da Proper.
 * itens: os de lombadaDe(); opc: { qrcode (a biblioteca vendor/qrcode.js), letras, logoEmpresa, os, cliente }. Sem itens, null.
 */
function lombadas(itens, opc) {
  opc = opc || {}; itens = (itens || []).filter(Boolean);
  if (!itens.length) return null;
  const Q = opc.qrcode || raiz.qrcode, g = logoSvg(opc.letras), logoPng = logoEmp(opc);
  const dims = raiz.LaudoPDF && raiz.LaudoPDF.dimsImg ? raiz.LaudoPDF.dimsImg : () => null;
  const y0 = (297 - LOMB_ALT) / 2 * MM, H = LOMB_ALT * MM, x0 = 15 * MM, VAO = 10 * MM, PAD = 3 * MM, ESP = 4 * MM;
  const C = [];
  /** a imagem centrada na caixa (com as medidas da imagem); sem as medidas, encaixada no canto */
  const imagem = (url, x, y, w, h) => { const z = dims(url), k = z && z.w && z.h ? Math.min(w / z.w, h / z.h) : null;
    return k ? { image: url, width: z.w * k, height: z.h * k, absolutePosition: { x: x + (w - z.w * k) / 2, y: y + (h - z.h * k) / 2 } } : { image: url, fit: [w, h], absolutePosition: { x, y } }; };
  for (let p = 0; p * 2 < itens.length; p++) {
    let svg = '', x = x0; const imgs = [];
    itens.slice(p * 2, p * 2 + 2).forEach(it => {
      const W = it.largura * MM, util = W - 2 * PAD, cx = x + W / 2;
      svg += '<rect x="' + n1(x) + '" y="' + n1(y0) + '" width="' + n1(W) + '" height="' + n1(H) + '" fill="none" stroke="#1F2A33" stroke-width="0.6"/>';
      svg += '<text x="' + n1(x) + '" y="' + n1(y0 - 5) + '" font-family="Roboto" font-size="7" fill="#5B6770">' + xml(String(it.tag || 'sem TAG').slice(0, it.largura >= 60 ? 22 : 12) + ' · ' + it.largura + ' mm') + '</text>';
      // em cima: a logomarca do cliente
      const hLogo = 0.42 * W, yLogo = y0 + ESP;
      if (it.logoCliente) imgs.push(imagem(it.logoCliente, x + PAD, yLogo, util, hLogo));
      // embaixo, de baixo para cima: o logo da empresa, a foto do vaso e o QR code
      let yb = y0 + H - ESP;
      const hEng = g ? util * g.h / g.w : util * 0.34; yb -= hEng;
      if (g) svg += '<g transform="translate(' + n1(x + PAD) + ' ' + n1(yb) + ') scale(' + (util / g.w).toFixed(5) + ')">' + g.corpo + '</g>';
      else if (logoPng) imgs.push(imagem(logoPng, x + PAD, yb, util, hEng));
      else svg += '<text x="' + n1(cx) + '" y="' + n1(yb + hEng * 0.7) + '" text-anchor="middle" font-family="Roboto" font-weight="bold" font-size="' + n1(util / 6) + '" fill="' + AZUL + '">' + MARCA().replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>';
      if (it.foto) { const hF = 0.6 * W; yb -= ESP + hF; imgs.push(imagem(it.foto, x + PAD, yb, util, hF)); }
      if (it.qr || (it.link && typeof Q === 'function')) {
        const lado = 0.6 * W, qr = it.qr || qrModulos(Q, it.link), mod = lado / (qr.n + 4), qx = cx - lado / 2; yb -= ESP + lado;
        svg += '<rect x="' + n1(qx) + '" y="' + n1(yb) + '" width="' + n1(lado) + '" height="' + n1(lado) + '" fill="#FFFFFF"/>';
        let dd = '';
        qr.linhas.forEach((l, r) => { let c = 0; while (c < qr.n) { if (!l[c]) { c++; continue; } let f = c; while (f < qr.n && l[f]) f++;
          dd += 'M' + n1(qx + (c + 2) * mod) + ' ' + n1(yb + (r + 2) * mod) + 'h' + n1((f - c) * mod) + 'v' + n1(mod + 0.03) + 'h-' + n1((f - c) * mod) + 'z'; c = f; } });
        svg += '<path d="' + dd + '" fill="#000000"/>';
      }
      // no meio, em pé (lê-se de baixo para cima): "TAG – Vaso de Pressão – Fluido" e, na linha de baixo, "Local: …"
      const topo = yLogo + (it.logoCliente ? hLogo : 0) + ESP, cabe = yb - ESP - topo, cy = topo + cabe / 2;
      const l1 = [it.tag || 'sem TAG', it.tipo, it.fluido].filter(Boolean).join(' – '), l2 = it.local ? 'Local: ' + it.local : null;
      const tam = (t, base, fator) => Math.max(7, Math.min(base, cabe / (Math.max(1, t.length) * fator)));
      const f1 = tam(l1, it.largura >= 60 ? 22 : 17, 0.58), f2 = l2 ? tam(l2, it.largura >= 60 ? 16 : 12.5, 0.54) : 0;
      const aperta = (t, f, fator) => t.length * f * fator > cabe ? ' textLength="' + n1(cabe) + '" lengthAdjust="spacingAndGlyphs"' : '';
      const entre = l2 ? Math.max(5, f1 * 0.45) : 0, larg = 0.72 * f1 + (l2 ? entre + 0.72 * f2 : 0), yl1 = -larg / 2 + 0.72 * f1;
      svg += '<g transform="translate(' + n1(cx) + ' ' + n1(cy) + ') rotate(-90)">'
        + '<text x="0" y="' + n1(yl1) + '" text-anchor="middle" font-family="Roboto" font-weight="bold" font-size="' + n1(f1) + '" fill="#1F2A33"' + aperta(l1, f1, 0.58) + '>' + xml(l1) + '</text>'
        + (l2 ? '<text x="0" y="' + n1(yl1 + entre + 0.72 * f2) + '" text-anchor="middle" font-family="Roboto" font-size="' + n1(f2) + '" fill="#1F2A33"' + aperta(l2, f2, 0.54) + '>' + xml(l2) + '</text>' : '') + '</g>';
      x += W + VAO;
    });
    C.push(Object.assign({ svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + A4W + ' ' + A4H + '" width="' + A4W + '" height="' + A4H + '">' + svg + '</svg>',
      width: A4W, absolutePosition: { x: 0, y: 0 } }, p ? { pageBreak: 'before' } : {}));
    imgs.forEach(i => C.push(i));
  }
  const tit = 'Lombadas · ' + [opc.cliente, opc.os ? osRot(opc.os) : null].filter(Boolean).join(' · ');
  return { pageSize: 'A4', pageMargins: [0, 0, 0, 0],
    info: { title: tit, author: EMP().nome || '', creator: 'TapFlow · TapDoc', producer: 'TapFlow · TapDoc (pdfmake)', subject: 'NR-13 · Lombadas do fichário' },
    content: C, defaultStyle: { font: 'Roboto', fontSize: 10, color: '#1F2A33' } };
}

const DocumentosPDF = { resumo, registro, registroAfericao, registroTroca, registroCalibracao, tracosCalibracao, fraseCalibracao, anotacaoRegistro, alineaHidro,
  REG_SERVICO, REG_DISP, VARIANTE_ROT, ANOT_ROT, proximaAfericao, fatosRegistro, textosDaProposta, dataExtenso, nome, limpo, tagNome, osRot, ROTULO,
  notaTecnica, desenqMotivoTexto, desenqVars, ALINEAS_1322, TIPO_EQ,
  kit, divisorias, fichario, lombadaDe, lombadas, avisosLombada, logoSvg, DIVISORIAS, LARGURAS, examesDe, qrDeTexto, versao: VERSAO };
if (typeof module !== 'undefined' && module.exports) module.exports = DocumentosPDF; else raiz.DocumentosPDF = DocumentosPDF;
})(typeof window !== 'undefined' ? window : globalThis);
