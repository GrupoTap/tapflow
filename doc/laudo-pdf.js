/*
 * TapDoc · gerador do laudo em PDF (R06a, S94 · 25/10/2026)
 * ─────────────────────────────────────────────────────────
 * Puro: recebe os dados (tf_laudo_dados, ou a "fotografia" do laudo emitido) e
 * as imagens já baixadas, e devolve a definição do documento do pdfmake. Não
 * busca nada, não grava nada: quem baixa as fotos, gera o PDF, junta os anexos
 * (pdf-lib) e grava é a página (app/doc/index.html).
 *
 * Os textos fixos vêm do MODELO (doc_modelos, versão no laudo); aqui só está a
 * lógica de qual texto entra. Desenho: inspecao-nr13/rodadas/R06-laudo-desenho.md.
 * A conta da espessura mínima e da PMTA é a do motor (motor-calculo-nr13.js);
 * aqui ela só é ESCRITA com os números (a memória de cálculo do laudo).
 *
 * S380 · issue 507 (27/12/2026): cliente com mais de uma unidade: a unidade do vaso ao lado do nome (capa, cabeçalho, objetivo e seção 4).
 * S353 · issue 437, parte 6 (23/12/2026): a lista da seção 11 sai de recsDoLaudo(d), a mesma que o portal do cliente recebe (recsPortal); o PDF é o mesmo.
 * S343b · S342 · issue 437, parte 3 (22/12/2026): o quadro do QR "Conferir este laudo" (opc.conferir) depois da assinatura do PLH.
 * S193 · S297 · issue 344, parte 3 (07/12/2026): o nome, o contato e o site do rodapé (o "emissora") vêm do empresa.js v2,
 *   não mais do modelo do laudo (doc_modelos.blocos.empresa_emissora); o PDF é o mesmo.
 * S192 · S294 · VD6 (07/12/2026): sem o nome, o logo e o selo de nenhuma empresa no código: vêm de doc/empresa.js (EmpresaDoc),
 *   carregado antes deste; o resultado é o mesmo. Exporta logoEmpresa, seloEmpresa e empresa() (o documentos-pdf.js usa).
 * S178 · S210 · Rodada R19 da auditoria (teste de 19/11; issues 216, 223, 224, 225, 226 e 228, 21/11/2026): o Quadro 1 com a 1ª
 *   letra maiúscula e os tampos só pelo tipo; sem documento anterior, a frase sem "nos documentos anteriores"; o 7.3 sem o parágrafo
 *   das siglas e com a conclusão (conforme ou não, ou o ajuste da inspeção); o 9.1 do laudo antigo (com o prontuário ou estimado);
 *   as fórmulas em fração, numeradas, com o resultado em amarelo, e os tampos iguais numa conta só no 9.3; os anexos só do medidor
 *   e da ART; o relatório de aferição com carga e descarga, a bancada pela marca e o padrão pelo número do certificado; o nº de
 *   série da válvula; a portaria da NR-13 pelo texto "nr13_portaria". Os textos novos vêm da proposta s210 (o PLH aprova).
 * S177 · S186 · issue 74 (Revisão TapDoc · Rodada 11, 17/11/2026): o volume do quadro 6.1 é o da categoria (o total informado pelo PLH
 *   quando falta o volume de uma câmara); o 7.3 diz "+N" quando o ponto tem mais de 4 leituras; a data do certificado de aferição
 *   é a de quando ela terminou (dataAfericao).
 * S176 · S183 · issue 69 (17/11/2026, opção B do Bruno): a válvula aprovada em campo que abre ACIMA da PMTA adotada pelo PLH chega na
 *   fotografia como "reprovado" (afericao.acima_adotada, tf_laudo_dados 446): o 7.6 sai NÃO CONFORME pelo motivo da PMTA, o certificado
 *   diz por quê e a seção 11 leva a recomendação de reajustar ou substituir (rec_regra.valvula_pmta; tipoRec). A frase "A pressão de
 *   ajuste da válvula é de …" não sai quando o ajuste não foi informado (semFrase).
 * S175 · S180 · issues 32 e 66 (17/11/2026): a foto do estado geral do vaso no 7.4 (teste não feito) é a escolhida na revisão
 *   (`estado_geral`, 445); sem escolha, a regra do S161 (a foto do teste ou a da capa). A foto tirada do laudo na revisão
 *   (`fora_laudo`) não entra (a página já as tira de `d.fotos`; aqui também, por garantia).
 * S174 · S178 · issue 60 (16/11/2026): PMTA adotada abaixo da pressão de operação, aprovada pelo PLH com justificativa (443): o parecer da seção 12 sai
 *   "NÃO está liberado para operar nessa pressão" (blocos.parecer_pressao, com as pressões e a justificativa), nunca "apto" (pressaoAbaixo, pressaoVars).
 * S173 · issue 57 (16/11/2026): o "reduzido" da seção 13 e o prazo do quadro saem das DATAS aprovadas pelo PLH (prazoReduzido):
 *   só é reduzido o exame com a data antes da da norma, e o prazo escrito é o que a data dá; "definido pelo PLH" só com a data diferente da norma.
 * S166 · issue 30, Parte 3 (15/11/2026): o Prontuário (Reconstituído) sai deste mesmo gerador — montar(d, { prontuario: { numero, textos } }):
 *   só as seções do sumário de 12 (DP11), renumeradas, com a capa "RECONSTITUIÇÃO DE PRONTUÁRIO" e "Prontuário Nº P…" no cabeçalho; o relatório não muda.
 * S164 · issue 30, Parte 1 (13/11/2026): o logo da empresa e a grafia da cidade exportados (hoje logoEmpresa, cidadeLaudo) para o documentos-pdf.js (o Resumo); o relatório
 *   não muda aqui: quem deixa de juntar os certificados é a página (doc/index.html, gerarLaudo).
 * S161 · issues 16, 17, 22, 24, 25 e 26 (13/11/2026): a foto no 7.4 (do teste; sem teste, o estado geral do vaso); a figura 1 + 2
 *   com a de cima na largura das duas de baixo; o quadro da seção 13 sem "(reduzido)"; "Indicado (média)" no relatório de aferição
 *   do manômetro; a capa sem o "Exame externo"; os rodapés do modelo antigo (linha fina; capa só com o texto da empresa).
 * S154 · issue 9 (12/11/2026): a foto da medição de espessura tem lugar próprio (430, "lugar:medicao_espessura", seção
 *   componentes): sai no 7.3, grande e no meio; sem ela, o motivo. Os detalhes do 7.1 são só os lugares da seção "geral".
 * S153 · issue 6 (11/11/2026): a APARÊNCIA do laudo conforme as escolhas do Bruno (texto 12 preto; cabeçalho e
 * quadros em letra 10; rodapé com o carimbo legível; capa com o logo e a foto grandes; legendas 10 sem itálico;
 * quadro de rótulo e valor curto centralizado e longo em dois pares; fórmulas em bloco; PMTA final em caixa).
 * O texto dos modelos e a conta não mudaram.
 */
(function (raiz) {
'use strict';
// S268 · issue 309 (Bruno, 02/12): a mesma logo em branco (fundo transparente), para a faixa azul-escura do rodapé do laudo
// S263 · issue 295: o visual novo do relatório e do prontuário (o mesmo dos certificados do S261)
const AZN = '#1F5FA0', NAVY = '#12355B', CZN = '#4A5A70', LINN = '#C9D3E0', ZEBN = '#F2F6FB';
/** S380 · issue 507 (ponto 6): o nome do cliente; no cliente com mais de uma unidade, com a unidade do vaso ao lado. */
function nomeCli(e, curto) {
  const n = (curto ? (e.nome_fantasia || e.razao_social) : (e.razao_social || e.nome_fantasia)) || '';
  return n + (e.unidade ? (n ? ' ' : '') + '(' + (/^unidade\b/i.test(e.unidade) ? '' : 'unidade ') + e.unidade + ')' : '');
}
// S294 · VD6: a empresa que emite (nome, logos, selo, rodapé, procedimento) vem de doc/empresa.js, nunca daqui
function EMP() { if (raiz.EmpresaDoc) return raiz.EmpresaDoc; try { if (typeof module !== 'undefined' && module.require) return module.require('./empresa.js'); } catch (e) {} return {}; }
function imgEmp(src, o, alt) { return src ? Object.assign({ image: src }, o) : Object.assign({ text: alt || '' }, o, { bold: true }); }
const COR = '#1B6FA9', CINZA = '#515252', CLARO = '#78838A', PRETO = '#000000', FAIXA = '#F1F4F7', AMARELO = '#FFF2A8';   // S178 · issue 224: o resultado da conta

// ── formatação (pt-BR: vírgula decimal, decisão do desenho, pergunta 7) ─────
function fmt(v, c) {
  if (v == null || v === '' || !isFinite(Number(v))) return '—';
  const n = Number(v).toFixed(c == null ? 2 : c);
  const [i, d] = n.split('.');
  const neg = i[0] === '-', ii = neg ? i.slice(1) : i;
  return (neg ? '−' : '') + ii.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}
const bar = (mpa, c) => mpa == null ? '—' : fmt(Number(mpa) * 10, c == null ? 2 : c) + ' bar';
const mpaTxt = (mpa, c) => mpa == null ? '—' : fmt(mpa, c == null ? 3 : c) + ' MPa';
/** S298 · issue 350 (item 0): a data da aferição é a do dia em que ela foi FEITA (realizada_em), que o escritório pode
 *  corrigir na revisão (tf_insp_revisao_afericao_corrigir, campo "realizada_em", com motivo). Até o S297 era a última
 *  gravação (updated_at, regra 74.5 do S177), e o envio da inspeção grava de novo: o certificado saía com o dia seguinte.
 *  Sem realizada_em (aferição antiga), o término da inspeção; sem ele, a última gravação. O Resumo (documentos-pdf.js) usa a mesma conta. */
function dataAfericao(f, I) {
  return (f && f.realizada_em) || (I && I.termino) || (f && f.updated_at) || (I && I.inicio) || null;
}
function dataBR(x) {
  if (!x) return '—';
  const s = String(x);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
  try { return new Date(s).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }); } catch (e) { return s; }
}
const dataSP = x => x ? new Date(x).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }) : null;
function txt(t, v) { return String(t == null ? '' : t).replace(/\{\{(\w+)\}\}/g, (m, k) => v && v[k] != null ? String(v[k]) : ''); }
// S178 · issue 228: a redação da NR-13 em vigor, só quando o modelo ainda não tem o texto "nr13_portaria" (o PLH aprova a proposta s210)
const NR13_PORTARIA = 'Portaria MTP nº 1.846, de 1º de julho de 2022, alterada pela Portaria MTP nº 4.219, de 20 de dezembro de 2022';
const maiuscula = x => x == null || x === '' ? x : String(x).replace(/^\s*\S/, c => c.toUpperCase());   // S178 · issue 223: "Reservatório…", "Cilíndrico"
// S178 · issue 223: sem laudo anterior conferido e com o prontuário a reconstituir, o vaso não tem documento anterior nenhum
const semDocAnterior = d => !d.laudo_anterior && ((d.inspecao || {}).reconstituir_prontuario === true);
// ── S174 · S178 · issue 60: a PMTA adotada abaixo da pressão máxima de operação ──
// Decisão do Bruno (opção B): o PLH aprova com justificativa escrita (443: resultado_camaras[].justificativa_operacao) e o
// relatório e o Registro de Segurança saem "não liberado para operar nessa pressão". A mesma conta do banco (tf_insp_avancar):
// |pressão de operação| > PMTA adotada + 0,0005 MPa. NR-13: glossário (PMTA), 13.5.1.2 "a", 13.5.4.11 "k", 13.3.1 "e".
function pressaoAbaixo(d) {
  return ((d && d.resultado_camaras) || []).filter(k => k.p_operacao_mpa != null && k.pmta_adotada_mpa != null
      && Math.abs(Number(k.p_operacao_mpa)) > Number(k.pmta_adotada_mpa) + 0.0005)
    .map(k => ({ nome: k.nome || '', operacao: Math.abs(Number(k.p_operacao_mpa)), pmta: Number(k.pmta_adotada_mpa), justificativa: String(k.justificativa_operacao || '').trim() }));
}
/** O que os textos pedem: {{pressoes}} (a operação e a PMTA de cada câmara nessa situação) e {{justificativa}} (a do PLH, sem o ponto final). */
function pressaoVars(d) {
  const L = pressaoAbaixo(d), varias = ((d && d.resultado_camaras) || []).length > 1;
  const semPonto = t => String(t || '').replace(/[.\s]+$/, '');
  const just = [...new Set(L.map(x => semPonto(x.justificativa)).filter(Boolean))];
  return { pressoes: L.map(x => (varias && x.nome ? 'câmara ' + x.nome + ': ' : '') + 'pressão máxima de operação de ' + bar(x.operacao) + ' e PMTA adotada de ' + bar(x.pmta)).join('; '),
    justificativa: just.length ? (just.length > 1 ? L.filter(x => x.justificativa).map(x => (x.nome ? x.nome + ': ' : '') + semPonto(x.justificativa)).join('; ') : just[0]) : 'não informada' };
}
// ── S176 · issue 69 (opção B): a válvula aprovada em campo que abre acima da PMTA adotada ──
/** O tipo que a lista das recomendações (recomendacoes.js) usa para o texto pronto do acessório: a válvula que abre acima da PMTA
 *  adotada usa rec_regra.valvula_pmta, se o modelo tiver; senão, o texto do tipo dela (rec_regra.<tipo>). RG = blocos.rec_regra. */
function tipoRec(a, RG) {
  return a && a.afericao && a.afericao.acima_adotada && RG && RG.valvula_pmta ? 'valvula_pmta' : (a || {}).tipo;
}
/** Tira do texto a frase (até o ponto final) que tem o marcador {{nome}}: para o dado que não foi informado não sair "é de —". */
function semFrase(t, nome) {
  return String(t || '').replace(new RegExp('(^|[.!?]\\s+)[^.!?{]*\\{\\{' + nome + '\\}\\}[^.!?]*[.!?]\\s*'), '$1');
}
// ── S173 · issue 57: o prazo das próximas inspeções sai das DATAS aprovadas pelo PLH ──
// A NR-13 dá os prazos MÁXIMOS (13.5.4.5, Tabela 2); o relatório traz a data prevista da próxima inspeção (13.5.4.11 "l") e o
// Registro anota a alteração dos prazos (13.5.1.7 "a"). Então só é "reduzido" o exame cuja data aprovada é ANTERIOR à da norma,
// e o prazo escrito é o que essa data dá — não o número digitado em campo ou na revisão. A mesma conta serve ao Registro
// (documentos-pdf.js chama LaudoPDF.prazoReduzido). A base é a da revisão: o término da inspeção (ou o início), no fuso de SP.
const somaAnosISO = (b, n) => { const [y, m, dd] = b.split('-').map(Number); return new Date(Date.UTC(y + n, m - 1, dd)).toISOString().slice(0, 10); };
const diaISO = x => x ? String(x).slice(0, 10) : null;
function prazosNorma(d) {
  const I = (d && d.inspecao) || {}, R = (d && d.resultado) || {}, base = dataSP(I.termino || I.inicio);
  const nE = base && R.prazo_externo_anos != null ? somaAnosISO(base, Number(R.prazo_externo_anos)) : null;
  const nI = base && R.prazo_interno_anos != null ? somaAnosISO(base, Number(R.prazo_interno_anos)) : null;
  const pE = diaISO(R.proxima_externa), pI = diaISO(R.proxima_interna), plh = !!R.datas_pelo_plh;
  const plhExt = plh && (!nE || pE !== nE), plhInt = plh && (nI ? pI !== nI : !!pI);
  return { base, nE, nI, pE, pI, plhExt, plhInt, plhMudou: plhExt || plhInt };
}
function prazoEntre(base, data) {
  for (let n = 1; n <= 20; n++) if (somaAnosISO(base, n) === data) return { anos: n };
  const [y1, m1, d1] = base.split('-').map(Number), [y2, m2, d2] = data.split('-').map(Number), meses = (y2 - y1) * 12 + (m2 - m1);
  return d1 === d2 && meses > 0 ? { meses } : { ate: data };
}
/** O prazo reduzido de verdade: o motivo das datas é o da redução (em campo ou na revisão) e a data aprovada fica antes da norma.
 *  null = não há redução (sai o texto da norma ou o das datas do PLH). Cada exame: { anos } | { meses } | { ate: 'AAAA-MM-DD' }. */
function prazoReduzido(d) {
  const I = (d && d.inspecao) || {}, R = (d && d.resultado) || {}, P = I.prazo_red;
  if (!P || !R.datas_pelo_plh || R.justificativa_datas !== P.just) return null;
  const Z = prazosNorma(d); if (!Z.base) return null;
  const externo = Z.nE && Z.pE && Z.pE < Z.nE ? prazoEntre(Z.base, Z.pE) : null;
  const interno = Z.nI && Z.pI && Z.pI < Z.nI ? prazoEntre(Z.base, Z.pI) : null;
  return externo || interno ? { externo, interno, just: P.just, caso: P.caso } : null;
}
const prazoRotulo = p => p.anos != null ? p.anos + (p.anos === 1 ? ' ano' : ' anos') : p.meses != null ? p.meses + (p.meses === 1 ? ' mês' : ' meses') : 'até ' + dataBR(p.ate);
const prazosRedTxt = (RED, liga) => [RED.externo ? prazoRotulo(RED.externo) + ' (exame externo)' : null, RED.interno ? prazoRotulo(RED.interno) + ' (exame interno)' : null].filter(Boolean).join(liga);
const maiusc1 = s => s ? String(s).charAt(0).toUpperCase() + String(s).slice(1) : s;
// S143 · item 68: o texto justificado do pdfmake parte a palavra no hífen e na barra ("Conclui- se", "kgf/ cm²");
// o hífen que não quebra (U+2011, que a Roboto tem) e a barra presa à letra seguinte (U+FEFF) resolvem
const presos = s => typeof s !== 'string' ? s : s.replace(/(\p{L})-(?=\p{L})/gu, '$1‑').replace(/(\p{L})\/(?=\p{L})/gu, '$1/﻿');
// S143 · item 67: só a palavra do resultado se destaca (seminegrito), com o ponto: verde CONFORME, vermelho NÃO CONFORME
const VERDE = '#1E7B34', VERMELHO = '#B42318';
const RES = { ok: 'CONFORME', nc: 'NÃO CONFORME' };
function comResultado(t, v, res) {
  const s = presos(txt(t, Object.assign({}, v, { resultado: '\u0001' })));
  const i = s.indexOf('\u0001');
  if (i < 0 || !RES[res]) return s.replace('\u0001', '');
  const depois = s.slice(i + 1), ponto = depois.charAt(0) === '.' ? '.' : '';
  return [s.slice(0, i), { text: RES[res] + ponto, bold: true, color: res === 'ok' ? VERDE : VERMELHO }, depois.slice(ponto.length)].filter(x => x !== '');
}
// S143 · item 62: a cidade do cadastro vem de muitos jeitos ("DIVINOPOLIS", "Divinopolis", "Para De Minas"); no laudo
// sai com a grafia certa: maiúsculas de nome próprio, "de/da/do" minúsculos e o acento das cidades conhecidas
const CIDADES_ACENTO = ('Araújos|Araxá|Bambuí|Barão de Cocais|Belém|Brasília|Carmópolis de Minas|Cláudio|Conceição do Pará|Cuiabá|Divinópolis|' +
  'Florianópolis|Goiânia|Indianópolis|Itaúna|Itatiaiuçu|Jaboatão dos Guararapes|Japaraíba|João Monlevade|Maceió|Macapá|Niterói|Perdigão|' +
  'Petrópolis|Pará de Minas|Pompéu|Poços de Caldas|Ribeirão das Neves|Santa Bárbara|Santo Antônio do Monte|São Gonçalo do Pará|' +
  'São João de Meriti|São Joaquim de Bicas|São José da Lapa|São José dos Pinhais|São Luís|São Paulo|São Sebastião do Oeste|Teófilo Otoni|' +
  'Três Corações|Três Marias|Uberlândia|Unaí|Vitória').split('|');
const semAcento = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const MAPA_CIDADES = {}; CIDADES_ACENTO.forEach(c => { MAPA_CIDADES[semAcento(c)] = c; });
function cidadeLaudo(c) {
  if (!c) return c;
  const s = String(c).trim().replace(/\s+/g, ' ');
  if (MAPA_CIDADES[semAcento(s)]) return MAPA_CIDADES[semAcento(s)];
  if (/[a-zà-ÿ]/.test(s) && !/\b(De|Da|Do|Das|Dos)\b/.test(s)) return s;   // já digitada com cuidado
  return s.toLowerCase().split(' ').map((p, i) => i > 0 && /^(de|da|do|das|dos|e|del)$/.test(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
}
// lista "a, b e c"
const eLista = xs => xs.length <= 1 ? (xs[0] || '') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1];
// litros (item 64): o volume mostrado é sempre em litros; o m³ fica só na conta da categoria
const litros = m3 => m3 == null || !isFinite(Number(m3)) ? null : fmt(Number(m3) * 1000, Number(m3) * 1000 < 10 ? 1 : 0) + ' litros';
// pressão de outra unidade em bar (para comparar a abertura da válvula com a PMTA)
const EM_BAR = { bar: 1, 'kgf/cm2': 0.980665, 'kgf/cm²': 0.980665, psi: 0.0689476, mpa: 10, kpa: 0.01 };
const emBar = (v, un) => v == null ? null : Number(v) * (EM_BAR[String(un || 'bar').toLowerCase()] || 1);

const TIPOS_COMP = { costado: 'Costado', eliptico: 'Tampo elíptico 2:1', torisferico: 'Tampo torisférico', hemisferico: 'Tampo hemisférico',
  conico: 'Cone', plano: 'Tampo plano', plano_nervurado: 'Tampo plano com nervuras', janela: 'Janela de visita' };
const TIPOS_ACESS = { valvula_seguranca: 'Válvula de segurança', valvula_alivio: 'Válvula de alívio', quebra_vacuo: 'Quebra-vácuo',
  manometro: 'Manômetro', manovacuometro: 'Manovacuômetro', disco_ruptura: 'Disco de ruptura', termometro: 'Termômetro', pressostato: 'Pressostato', dreno: 'Dreno', ihm: 'IHM', outro: 'Outro' };
const TIPOS_TESTE = { hidrostatico: 'hidrostático', pneumatico: 'pneumático', hidropneumatico: 'hidropneumático', caldeira: 'de pressão' };   // S325: o da caldeira (CA-D2)
const POSICAO = { horizontal: 'Horizontal', vertical: 'Vertical' };

// ── S325 · issue 276, P4a: o Relatório de Inspeção da caldeira (modelo de 2026, seções 1 a 12; CA-D1, CA-D4, CA8) ──
// O relatório da caldeira é o do vaso (as premissas do vaso valem, decisão do Bruno de 19/12), com os textos do bloco
// "caldeira" do modelo (proposta s325, aprovada pelo PLH) no lugar dos do vaso. Do modelo do vaso só vêm os textos neutros
// (portaria, abreviações, capa, marcas, empresa). Texto em branco (C9b, C11 a C20, a 7.7 de terceiro e sem calibração, a PMTA
// abaixo da operação, o prazo de 24 meses) sai marcado no rascunho; o banco não emite com ele em branco (tf__laudo_cald_faltas, 484).
const CAL_NEUTRAS = ['nr13_portaria', 'abreviacoes', 'capa_tipo', 'capa_exames', 'capa_data_um_dia', 'capa_data_periodo', 'marca_piloto', 'marca_rascunho',
  'empresa_emissora', 'site', 'contato', 'nome', 'responsaveis_assinatura', 'material', 'conclusao_intro', 'rec_prazo', 'parecer_destaque', 'anexos'];
const CAL_LISTAS = ['referencias', 'pmta_casco_legenda', 'pmta_espelhos_legenda'];
const CAL_TEXTOS = ('objetivo referencias localizacao ambiente.aberto ambiente.fechado vaso_intro vaso_intro_sem_placa vaso_intro_placa_ilegivel vaso_fonte '
  + 'vaso_fonte_sem_doc acessorios_intro acessorios_nenhum escopo visual_intro visual_ok_outro visual_nc visual_conclusao visual_fora_integridade interno_feito '
  + 'interno_nao alim_bombas alim_rearme_ok alim_alarme_ok alim_conclusao ultrassom_intro teste_ok teste_reprovado teste_nao manometro_nao manometro_nenhum '
  + 'valvula_nenhuma valvula_terceiro_valida valvula_terceiro_invalida valvula_sem codigo_conhecido codigo_estimado pmta_casco_intro pmta_casco_legenda '
  + 'pmta_espelhos_intro pmta_espelhos_legenda pmta_outras pmta_calculada pmta_anterior_mantida pmta_plh pmta_final categoria_intro recomendacoes_intro '
  + 'rec.C1 rec.C2 rec.C3 rec.C4 rec.C5 rec.C6 rec.C7 rec.C8 rec.C9 rec.C9b rec.C10 rec.C11 rec.C12 rec.C13 rec.C14 rec.C15 rec.C16 rec.C17 rec.C18 rec.C19 '
  + 'rec.C20 conc.visual_ok conc.visual_nc conc.interno_feito conc.interno_nao conc.alim_ok conc.alim_nc conc.us conc.teste_ok conc.teste_reprovado conc.teste_nao '
  + 'conc.man_ok conc.man_nc conc.man_nao conc.man_nenhum conc.valv_ok conc.valv_nc conc.valv_nao conc.valv_nenhuma conc.valv_terceiro_valida '
  + 'conc.valv_terceiro_invalida conc.valv_sem parecer_apto parecer_inapto parecer_pressao proximas_tabela proximas_plh proximas_24 responsaveis_intro '
  + 'manometro_feito manometro_reprovado manometro_lacre valvula_feita valvula_reprovada valvula_lacre valvula_nao valvula_motivo_pmta '
  + 'valvula_motivo_tolerancia ultrassom_nao_medido').split(' ');
const CAL_BRANCO = k => '[texto em branco: caldeira · ' + k + ' — o PLH escreve em Textos do laudo]';
/** Os textos do relatório da caldeira: os neutros do modelo do vaso + o bloco "caldeira" (MC); o que falta, marcado. */
function textosCaldeira(M0, MC) {
  const M = {};
  CAL_NEUTRAS.forEach(k => { if (M0[k] !== undefined) M[k] = M0[k]; });
  Object.keys(MC || {}).forEach(k => { M[k] = MC[k] && typeof MC[k] === 'object' && !Array.isArray(MC[k]) ? Object.assign({}, MC[k]) : MC[k]; });
  M.titulos = Object.assign({}, M0.titulos || {}, (MC || {}).titulos || {});
  const vz = x => x == null || (typeof x === 'string' && !x.trim()) || (Array.isArray(x) && !x.length);
  CAL_TEXTOS.forEach(k => {
    const p = k.split('.'); let o = M;
    for (let i = 0; i < p.length - 1; i++) { if (!o[p[i]] || typeof o[p[i]] !== 'object') o[p[i]] = {}; o = o[p[i]]; }
    const u = p[p.length - 1];
    if (vz(o[u])) o[u] = CAL_LISTAS.indexOf(k) >= 0 ? [CAL_BRANCO(k)] : CAL_BRANCO(k);
  });
  return M;
}
/** A válvula calibrada por terceiro vale: certificado emitido até o dia da inspeção, na validade nesse dia, e abertura até a PMTA adotada (a mesma regra do banco, 484). */
function terceiroValida(o, dataInsp, pmtaMpa) {
  o = o || {};
  return !!(o.validade && dataInsp && String(o.validade) >= String(dataInsp).slice(0, 10)
    && (!o.data_calib || String(o.data_calib).slice(0, 10) <= String(dataInsp).slice(0, 10))   // certificado emitido depois da inspeção não vale
    && o.abertura_mpa != null && pmtaMpa != null && Number(o.abertura_mpa) <= Number(pmtaMpa) + 0.00005);
}
const CAL_CASA_REC = { aterramento: 'C3', cobertura: 'C11', manual: 'C12', luminarias: 'C13', iluminacao: 'C14', isolamento: 'C15', bloqueio: 'C16',
  saidas: 'C17', ventilacao: 'C18', manometro: 'C9b' };
const CAL_SEMPRE = ['C1', 'C2', 'C4', 'C5', 'C6', 'C7'];
const numC = k => parseFloat(String(k).slice(1)) + (/b$/.test(k) ? 0.5 : 0);
/**
 * As recomendações da caldeira (seção 9; desenho, seção 5: C1 a C20). ctx = { rec: os textos (bloco caldeira.rec), coleta,
 * acessorios:[{ id, tipo, situacao, afericao }], data, pmta (MPa), linhas:[recomendações escritas na revisão], ajustes:{ fora, textos } }.
 * Sempre: C1, C2, C4, C5, C6 e C7. Quando: C3 e C11 a C18 (casa de caldeiras = não), C9b (sem manômetro), C8 (manômetro não
 * aferido), C9 (reprovado), C10 (válvula sem calibração válida, de terceiro inválida, não aferida ou reprovada), C19 (alarme falhou ou não
 * existe), C20 (rearme falhou). As escritas na revisão vêm primeiro. Devolve [{ chave, texto, origem, marcada, prazo }].
 */
function recsCaldeira(ctx) {
  const REC = ctx.rec || {}, K = ctx.coleta || {}, casa = K.casa || {}, VV = K.valvulas || {}, acs = (ctx.acessorios || []).filter(a => ['ausente', 'retirado'].indexOf(a.situacao) < 0);
  const aj = ctx.ajustes || {}, fora = Array.isArray(aj.fora) ? aj.fora : [], textos = aj.textos || {};
  const cs = new Set(CAL_SEMPRE);
  Object.keys(CAL_CASA_REC).forEach(k => { if (casa[k] === 'nao') cs.add(CAL_CASA_REC[k]); });
  const mans = acs.filter(a => a.tipo === 'manometro' || a.tipo === 'manovacuometro');
  if (mans.some(a => !a.afericao || ['aprovado', 'reprovado'].indexOf(a.afericao.resultado) < 0)) cs.add('C8');
  if (mans.some(a => a.afericao && a.afericao.resultado === 'reprovado')) cs.add('C9');
  acs.filter(a => a.tipo === 'valvula_seguranca' || a.tipo === 'valvula_alivio').forEach(a => {
    const o = VV[a.id] || {};
    const semResultado = o.opcao !== 'sem' && o.opcao !== 'terceiro' && (!a.afericao || ['aprovado', 'reprovado'].indexOf(a.afericao.resultado) < 0);   // aferida pela casa, sem resultado
    if (o.opcao === 'sem' || (o.opcao === 'terceiro' && !terceiroValida(o, ctx.data, ctx.pmta)) || semResultado || (a.afericao && a.afericao.resultado === 'reprovado')) cs.add('C10'); });
  if (K.alarme === 'falhou' || K.alarme === 'nao_tem') cs.add('C19');
  if (K.rearme === 'falhou') cs.add('C20');
  const out = (ctx.linhas || []).map(r => ({ chave: 'r:' + r.id, texto: r.texto, origem: 'livre', marcada: true, prazo: r.prazo || null }));
  [...cs].sort((a, b) => numC(a) - numC(b)).forEach(k => { const ch = 'cald:' + k, ed = textos[ch] != null && String(textos[ch]).trim();
    out.push({ chave: ch, texto: ed ? String(textos[ch]).trim() : REC[k], origem: CAL_SEMPRE.indexOf(k) >= 0 ? 'fixa' : 'regra', editada: !!ed, marcada: fora.indexOf(ch) < 0, prazo: null }); });
  return out;
}
/**
 * S353 · issue 437, parte 6: as recomendações que ESTE laudo imprime na seção 11 (dados ou fotografia do laudo), já sem as que o PLH tirou.
 * Vaso: a lista única do recomendacoes.js; caldeira: C1 a C20 (textosCald = os textos da minuta). A fotografia de antes da 433 (sem
 * rec_ajustes) devolve as escritas na revisão e as prontas; as frases da norma daquele modelo ficam só no PDF.
 */
function recsDoLaudo(d, textosCald) {
  const M0 = (d.modelo && d.modelo.blocos) || {}, I = d.inspecao || {}, V = d.vaso || {}, acs = d.acessorios || [], linhas = d.recomendacoes || [], CD = d.caldeira || null;
  if (CD) {
    const pmta = (CD.resultado || {}).pmta_adotada_mpa;
    return recsCaldeira({ rec: textosCaldeira(M0, textosCald || M0.caldeira || {}).rec, coleta: CD.coleta || {}, acessorios: acs, data: CD.data_inspecao,
      pmta: pmta != null ? Number(pmta) : null, linhas, ajustes: I.rec_ajustes || {} }).filter(x => x.marcada);
  }
  if (I.rec_ajustes === undefined) {
    const PR = M0.prontos || {};
    return linhas.map(r => ({ chave: 'r:' + r.id, tipo: r.tipo, texto: r.texto, origem: 'livre', prazo: r.prazo || null }))
      .concat((I.rec_casos || []).filter(k => PR[k]).map(k => ({ chave: 'pr:' + k, tipo: PR[k].tipo, texto: PR[k].texto, origem: 'pronta', prazo: null })));
  }
  const RC = raiz.RecsNR13;
  if (!RC) throw new Error('Falta o recomendacoes.js para montar as recomendações do laudo.');
  return RC.montar({ B: M0, ambiente: I.ambiente, categoria: (d.resultado || {}).categoria, placa: V.placa_situacao || (V.sem_placa ? 'sem' : 'indelevel'), rec_casos: I.rec_casos,
    ajustes: I.rec_ajustes || {}, linhas, acessorios: acs.map(a => ({ id: a.id, tipo: tipoRec(a, M0.rec_regra), situacao: a.situacao, resultado: a.afericao && a.afericao.resultado,
      grave: a.afericao && a.afericao.grave, caso_campos: a.caso_campos })) }).filter(x => x.marcada);
}
/** As que podem ir para o portal do cliente (RS1): todas as do laudo, menos as frases fixas da norma que ninguém editou. */
const recsPortal = d => recsDoLaudo(d).filter(x => !(x.origem === 'fixa' && !x.editada))
  .map(x => ({ chave: x.chave, texto: String(x.texto || '').trim().replace(/[;.\s]*$/, '') + '.', prazo: x.prazo ? String(x.prazo).slice(0, 10) : null }));
const LEG_FOTO = { plaqueta: 'Placa de identificação do vaso', acessorios: 'Acessório do vaso', localizacao: 'Local de instalação do vaso',
  visual: 'Exame visual', boroscopia: 'Boroscopia', componentes: 'Medição de espessura', teste: 'Teste de pressão', geral: 'Estado geral do vaso',
  operacao: 'Vaso em operação', capa: 'Vaso de pressão' };

// ── geometria: a MESMA regra do escritório e do celular (geoPadrao, pendência 2) ──
// S312 · issue 375: o tampo plano com nervuras tira a PMTA do equipamento de referência (pressão do teste, espessura e Sy), nada das nervuras
const GEO_CAMPOS = { costado: ['R'], eliptico: ['R'], conico: ['R', 'alfaGraus'], torisferico: ['L'], hemisferico: ['L'], plano: ['d', 'C'], janela: ['d', 'C'],
  plano_nervurado: ['Pref', 'tRef', 'Sy'] };
const GEO_COL = { R: 'r_mm', L: 'l_mm', d: 'd_mm', C: 'fator_c', alfaGraus: 'alfa_graus', E: 'eficiencia_junta', Pref: 'ref_p_teste_mpa', tRef: 'ref_t_mm', Sy: 'ref_sy_mpa' };
function geoDe(vaso, c) {
  const rx = vaso.circunferencia_mm > 0 ? vaso.circunferencia_mm / (2 * Math.PI) : null;
  const p = { E: (c.tipo === 'costado' || c.tipo === 'conico') ? 0.7 : 1 };
  if (rx) {
    if (['costado', 'eliptico', 'conico'].indexOf(c.tipo) >= 0) p.R = rx;
    if (c.tipo === 'torisferico') p.L = 2 * rx;
    if (c.tipo === 'hemisferico') p.L = rx;
    if (c.tipo === 'plano') p.d = 2 * rx;
  }
  if (c.tipo === 'plano' || c.tipo === 'janela') p.C = 0.33;
  const g = { tipo: c.tipo, padrao: [], refTag: c.ref_tag || null };
  (GEO_CAMPOS[c.tipo] || []).concat(['E']).forEach(k => {
    const x = c[GEO_COL[k]];
    if (x != null && x !== '') g[k] = Number(x); else if (p[k] != null) { g[k] = p[k]; g.padrao.push(k); }
  });
  return g;
}
// a memória de cálculo escrita: fórmula, substituição e resultado (as contas do motor R00)
function memoria(g, P, S, t) {
  const m = memoriaTxt(g, P, S, t);
  // S178 · issue 224 (Bruno, 19/11: o formato dos laudos anteriores): cada conta também em fração — o que fica à esquerda, o
  // numerador e o denominador —, primeiro com as letras e depois com os números; o texto de uma linha (fe, se, fp, sp) continua
  const fr = (x, temNum) => { if (!x) return null;
    const k = x.indexOf(' = '), esq = x.slice(0, k + 2), dir = x.slice(k + 3);
    // a janela: "d · √(C·P / (S·E))" — o radical fica à esquerda, com a fração dentro
    const rz = /^(.*?)\s*√\((.*)\)$/.exec(dir);
    if (rz) { const [n, dd] = partir(rz[2]); return { esq: esq + ' ' + rz[1].replace(/\s*·$/, ' ·') + ' √', num: n, den: dd, raiz: true }; }
    const [n, dd] = partir(dir); return { esq, num: n, den: dd };
  };
  return Object.assign(m, { Fe: fr(m.fe), Se: fr(m.se), Fp: fr(m.fp), Sp: fr(m.sp) });
}
/** S178 · issue 224: "A / (B)" → [A, B] (a barra de fora; os parênteses de fora do denominador saem). */
function partir(x) {
  let d = 0, k = -1;
  for (let i = 0; i < x.length; i++) { const c = x[i]; if (c === '(') d++; else if (c === ')') d--; else if (c === '/' && d === 0) { k = i; break; } }
  if (k < 0) return [x.trim(), ''];
  let num = x.slice(0, k).trim(), den = x.slice(k + 1).trim();
  const fora = y => { if (y[0] !== '(' || y[y.length - 1] !== ')') return y; let dd = 0;
    for (let i = 0; i < y.length; i++) { if (y[i] === '(') dd++; else if (y[i] === ')') { dd--; if (dd === 0 && i < y.length - 1) return y; } } return y.slice(1, -1).trim(); };
  return [fora(num), fora(den)];
}
function memoriaTxt(g, P, S, t) {
  const E = g.E, f = (x, c) => fmt(x, c == null ? 3 : c), cos = g.alfaGraus != null ? Math.cos(g.alfaGraus * Math.PI / 180) : null;
  switch (g.tipo) {
    case 'costado': return { fe: 'e = P·R / (S·E − 0,6·P)', se: `e = ${f(P)} · ${f(g.R, 2)} / (${f(S, 1)} · ${f(E, 2)} − 0,6 · ${f(P)})`, e: P * g.R / (S * E - 0.6 * P),
      fp: 'PMTA = S·E·t / (R + 0,6·t)', sp: t == null ? null : `PMTA = ${f(S, 1)} · ${f(E, 2)} · ${f(t, 2)} / (${f(g.R, 2)} + 0,6 · ${f(t, 2)})`, p: t == null ? null : S * E * t / (g.R + 0.6 * t), ref: 'UG-27(c)(1)' };
    case 'eliptico': return { fe: 'e = P·R / (S·E − 0,1·P)', se: `e = ${f(P)} · ${f(g.R, 2)} / (${f(S, 1)} · ${f(E, 2)} − 0,1 · ${f(P)})`, e: P * g.R / (S * E - 0.1 * P),
      fp: 'PMTA = S·E·t / (R + 0,1·t)', sp: t == null ? null : `PMTA = ${f(S, 1)} · ${f(E, 2)} · ${f(t, 2)} / (${f(g.R, 2)} + 0,1 · ${f(t, 2)})`, p: t == null ? null : S * E * t / (g.R + 0.1 * t), ref: 'UG-32(d), com D = 2R' };
    case 'torisferico': return { fe: 'e = 0,885·P·L / (S·E − 0,1·P)', se: `e = 0,885 · ${f(P)} · ${f(g.L, 2)} / (${f(S, 1)} · ${f(E, 2)} − 0,1 · ${f(P)})`, e: 0.885 * P * g.L / (S * E - 0.1 * P),
      fp: 'PMTA = S·E·t / (0,885·L + 0,1·t)', sp: t == null ? null : `PMTA = ${f(S, 1)} · ${f(E, 2)} · ${f(t, 2)} / (0,885 · ${f(g.L, 2)} + 0,1 · ${f(t, 2)})`, p: t == null ? null : S * E * t / (0.885 * g.L + 0.1 * t), ref: 'UG-32(e)' };
    case 'hemisferico': return { fe: 'e = P·L / (2·S·E − 0,2·P)', se: `e = ${f(P)} · ${f(g.L, 2)} / (2 · ${f(S, 1)} · ${f(E, 2)} − 0,2 · ${f(P)})`, e: P * g.L / (2 * S * E - 0.2 * P),
      fp: 'PMTA = 2·S·E·t / (L + 0,2·t)', sp: t == null ? null : `PMTA = 2 · ${f(S, 1)} · ${f(E, 2)} · ${f(t, 2)} / (${f(g.L, 2)} + 0,2 · ${f(t, 2)})`, p: t == null ? null : 2 * S * E * t / (g.L + 0.2 * t), ref: 'UG-32(f)' };
    case 'conico': return { fe: 'e = P·R / (cos α·(S·E − 0,6·P))', se: `e = ${f(P)} · ${f(g.R, 2)} / (${f(cos, 4)} · (${f(S, 1)} · ${f(E, 2)} − 0,6 · ${f(P)}))`, e: P * g.R / (cos * (S * E - 0.6 * P)),
      fp: 'PMTA = S·E·t·cos α / (R + 0,6·t·cos α)', sp: t == null ? null : `PMTA = ${f(S, 1)} · ${f(E, 2)} · ${f(t, 2)} · ${f(cos, 4)} / (${f(g.R, 2)} + 0,6 · ${f(t, 2)} · ${f(cos, 4)})`,
      p: t == null ? null : S * E * t * cos / (g.R + 0.6 * t * cos), ref: 'UG-32(g), α = ' + fmt(g.alfaGraus, 1) + '°' };
    case 'plano_nervurado': {   // S312 · issue 375: PMTA = P_ref · 1,5·S / Sy (UG-23(c)), reduzida por (t / t_ref)² se o tampo for mais fino
      if (!(g.Pref > 0) || !(g.tRef > 0) || !(g.Sy > 0)) throw new Error('Tampo com nervuras sem os dados do equipamento de referência');
      const pn = g.Pref * 1.5 * S / g.Sy, fino = t != null && t < g.tRef;
      return { fe: 'e = t_ref · √(P · Sy / (P_ref · 1,5·S))', se: `e = ${f(g.tRef, 2)} · √(${f(P)} · ${f(g.Sy, 0)} / (${f(g.Pref)} · 1,5 · ${f(S, 1)}))`, e: g.tRef * Math.sqrt(P / pn),
        fp: fino ? 'PMTA = P_ref · 1,5·S · t² / (Sy · t_ref²)' : 'PMTA = P_ref · 1,5·S / Sy',
        sp: t == null ? null : fino ? `PMTA = ${f(g.Pref)} · 1,5 · ${f(S, 1)} · ${f(t, 2)}² / (${f(g.Sy, 0)} · ${f(g.tRef, 2)}²)` : `PMTA = ${f(g.Pref)} · 1,5 · ${f(S, 1)} / ${f(g.Sy, 0)}`,
        p: t == null ? null : pn * Math.min(1, (t / g.tRef) * (t / g.tRef)), ref: 'UG-23(c) · teste do ' + (g.refTag || 'equipamento de referência') };
    }
    default: return { fe: 'e = d·√(C·P / (S·E))', se: `e = ${f(g.d, 2)} · √(${f(g.C, 2)} · ${f(P)} / (${f(S, 1)} · ${f(E, 2)}))`, e: g.d * Math.sqrt(g.C * P / (S * E)),
      fp: 'PMTA = S·E·t² / (C·d²)', sp: t == null ? null : `PMTA = ${f(S, 1)} · ${f(E, 2)} · ${f(t, 2)}² / (${f(g.C, 2)} · ${f(g.d, 2)}²)`, p: t == null ? null : S * E * t * t / (g.C * g.d * g.d), ref: 'UG-34' };
  }
}

// S140 · item 49 (416): os lugares das fotos (a lista vem dos dados do laudo; sem ela, a mesma regra do banco)
function lugaresDe(d) {
  if (((d.inspecao || {}).lugares || []).length) return d.inspecao.lugares;
  const vt = (d.vaso || {}).posicao === 'vertical';
  return [['placa_fabricacao', 'plaqueta', 'Placa de fabricação'], ['placa_tag', 'plaqueta', 'Placa de TAG'], ['placa_categoria', 'plaqueta', 'Placa de categoria'],   // S149 · item 82
    [vt ? 'tampo_superior' : 'tampo_direito', 'geral', vt ? 'Tampo superior' : 'Tampo direito'], [vt ? 'tampo_inferior' : 'tampo_esquerdo', 'geral', vt ? 'Tampo inferior' : 'Tampo esquerdo'],
    ['conexoes', 'geral', 'Conexões'], ['base', 'geral', 'Base de sustentação / aterramento']].map(([lugar, secao, rotulo]) => ({ lugar, secao, rotulo }));
}
// S140 · item 51: a sigla da região do costado (pela posição; sem ela, pelo nome)
const REG_SIGLA = { frontal: 'CF', traseiro: 'CT', superior: 'CS', inferior: 'CI', direito: 'CLD', esquerdo: 'CLE' };
// S143: o nome manda (no piloto o CS veio com a posição "inferior"); sem sigla no nome, a posição
function siglaReg(c) {
  const m = String(c.nome || '').match(/\b(CF|CT|CS|CI|CLD|CLE)\s*$/i);
  if (m) return m[1].toUpperCase();
  return REG_SIGLA[c.posicao] || null;
}
// S143 · item 78 (7.3): o nome inteiro com a sigla: "Costado superior (CS)", "Tampo direito (TD)"
const REG_NOME = { CF: 'Costado frontal', CT: 'Costado traseiro', CS: 'Costado superior', CI: 'Costado inferior', CLD: 'Costado lateral direito', CLE: 'Costado lateral esquerdo' };
const TAMPO_SIGLA = { direito: 'TD', esquerdo: 'TE', superior: 'TS', inferior: 'TI' };
function siglaComp(c) {
  if (!c) return null;
  if (c.tipo === 'costado') return siglaReg(c);
  if (c.tipo !== 'conico' && c.tipo !== 'janela' && TAMPO_SIGLA[c.posicao]) return TAMPO_SIGLA[c.posicao];
  const m = String(c.nome || '').match(/\b(direito|esquerdo|superior|inferior)\b/i);
  return c.tipo !== 'conico' && c.tipo !== 'janela' && m ? TAMPO_SIGLA[m[1].toLowerCase()] : null;
}
// S148 · item 85: a ordem do medidor (a mesma do celular e da revisão): CF, CT, CS/CLD, CI/CLE, tampo direito ou superior, tampo esquerdo ou inferior
const ORDEM_SIGLA = { CF: 0, CT: 1, CS: 2, CLD: 2, CI: 3, CLE: 3, TD: 4, TS: 4, TE: 5, TI: 5 };
function rankMedicao(c) {
  const sg = siglaComp(c);
  if (sg && sg in ORDEM_SIGLA) return ORDEM_SIGLA[sg];
  return c.tipo === 'costado' ? -1 : 6;
}
function ordemMedicao(V) {
  const camOrd = c => { const k = (V.camaras || []).find(x => x.id === c.camara_id); return k ? (k.ordem || 0) : 0; };
  return (a, b) => camOrd(a) - camOrd(b) || rankMedicao(a) - rankMedicao(b) || (a.ordem || 0) - (b.ordem || 0);
}
/** S148 · item 90 → S178 · issue 225 (Bruno, 19/11: igual ao laudo antigo): os anexos do relatório, na ordem em que o PDF os junta:
 *  o certificado do medidor de espessura e a ART. O certificado de cada manômetro padrão vai com o relatório de aferição (o
 *  documento da aferição cita o número dele), não com o laudo. Laudo de antes (a fotografia sem "padroes"): null, e vale a lista do modelo. */
function anexosDoLaudo(d) {
  if (!Array.isArray(d.padroes)) return null;
  return ['Anexo 1 – Certificado de Calibração do Medidor de Espessura;', 'Anexo 2 – ART.'];
}
const MESMA_FOTO = /^Mesma foto da placa de TAG/;   // S149 · item 82

/**
 * S150 · item 81 (desenho 09, 4ª e 5ª rodadas de 11/11): o documento de cada aferição, separado, no pacote do laudo.
 *  Manômetro: "Relatório de Aferição de Manômetro" — conforme; não conforme pelas leituras (o ponto fora destacado);
 *  não conforme na etapa 1 (sem leituras: "etapa 2 não aplicável"). Válvula: "Certificado de Inspeção e Teste de
 *  Válvula de Segurança", com a frase "adequada para vasos com PMTA ≥ X" (X = a maior das aberturas, V5; a PMTA não vai
 *  no certificado, decisão 10). Sem "Rede Brasileira de Calibração", "17025", "IT.INM033" nem "mínimo 5 ciclos" (decisão 6).
 *  Devolve a lista de { codigo, resultado, def } (uma definição do pdfmake por documento), na ordem dos acessórios.
 */
/** S182 · issue 279: quantos ciclos a válvula teve (até o último com abertura ou assentamento; mínimo 1). */
function ciclosFeitos(L) {
  const vale = v => v != null && v !== '' && isFinite(Number(String(v).replace(',', '.')));
  const ab = (L && L.aberturas) || [], as = (L && L.assentamentos) || [];
  let n = 0; for (let k = 0; k < Math.max(ab.length, as.length); k++) if (vale(ab[k]) || vale(as[k])) n = k + 1;
  return Math.max(1, n);
}
/** S182 · issue 279: o texto da válvula com 1 ciclo só, no singular ("Nos 1 ciclos…" não). Só troca a frase de sempre;
 *  se o PLH tiver mudado a redação, o texto fica como ele aprovou. */
function textoUmCiclo(t) {
  return String(t || '').replace('Nos {{ciclos}} ciclos de teste, as pressões de abertura foram de {{aberturas}}, e as de assentamento, de {{assentamentos}}.',
    'No teste, a pressão de abertura foi de {{aberturas}}, e a de assentamento, de {{assentamentos}}.')
    .replace('A maior pressão de abertura ({{maior}})', 'A pressão de abertura ({{maior}})');
}
// S261 · issue 291 (Bruno, 01/12: desenho "Certificado de aferição · novo visual"): a mesma identidade do desenho — faixa azul no
// alto, o logo e o selo da empresa (sem norma: a empresa não é acreditada), a faixa com o número, a data e o
// resultado, as seções com título azul, as tabelas com cabeçalho escuro e linhas alternadas, o quadro do resultado verde ou vermelho
// e o rodapé azul-escuro. O CONTEÚDO não mudou (os textos, os itens da NR-13 e as contas são os de antes). Sem a data da próxima
// aferição (NBR ISO/IEC 17025, 7.8.4.3: o lembrete é só interno). opc.marca (ex.: "RASCUNHO") sai como marca-d'água (issue 294).
/** S185 · issue 301: o motivo da reprovação na etapa 1 = os itens que o inspetor marcou (em minúsculas, separados por "; ");
 *  as observações = o texto que ele digitou, como escreveu, sem o ponto final (quem usa põe um só). A tela da revisão usa os mesmos. */
function motivoEtapa1(e1) { return [].concat((e1 && e1.defeitos) || []).map(x => String(x == null ? '' : x).trim()).filter(Boolean).join('; ').toLowerCase(); }
function obsEtapa1(e1) { return String((e1 && e1.obs) || '').trim().replace(/[\s.;]+$/, ''); }
function documentosAfericao(d, opc) {
  opc = opc || {};
  const AZ = '#1F5FA0', NAVY = '#12355B', CZ = '#4A5A70', LIN = '#C9D3E0', ZEB = '#F2F6FB', VERM = '#B42318', VERDE = '#1E6B35';
  const vazio = x => x == null || /^\s*(—|-|não há|nao ha|n\/a)?\s*$/i.test(String(x));
  const emp = d.empresa || {}, V = d.vaso || {}, I = d.inspecao || {};
  const plh = opc.plh || d.plh || null, CAR = opc.carimbo && opc.carimbo.imagem ? opc.carimbo : null;
  const LARG = 505;   // A4 (595) menos as margens de 45
  const sec = (t, w) => ({ stack: [{ text: t.toUpperCase(), style: 'sec' }, { canvas: [{ type: 'line', x1: 0, y1: 0, x2: w || LARG, y2: 0, lineWidth: 1.5, lineColor: AZ }] }], margin: [0, 7, 0, 3] });   // S189 · issue 329: uma página só (antes 10 e 5)
  const zebra = { hLineWidth: (i, n) => (i === 0 || i === n.table.body.length ? 0 : 0.5), vLineWidth: () => 0, hLineColor: () => LIN,
    fillColor: (i, n) => (i === 0 && n.table.headerRows ? NAVY : i % 2 === (n.table.headerRows ? 1 : 0) ? ZEB : null),
    paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 2.5, paddingBottom: () => 2.5 };   // S189 · issue 329: linhas mais baixas (antes 4)
  const zebraJusta = Object.assign({}, zebra, { paddingTop: () => 1.5, paddingBottom: () => 1.5 });   // S189: a tabela do manômetro com mais de 12 pontos (S190: mais de 10)
  const zebraMinima = Object.assign({}, zebra, { paddingTop: () => 0.5, paddingBottom: () => 0.5 });   // S190 · issue 332: mais de 12 pontos
  const ALT_ASSIN = 70;   // S190 · issue 332: a altura do espaço da assinatura digital, acima da linha
  const pares = { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 6, paddingTop: () => 2, paddingBottom: () => 2 };
  const caixa = (fundo, borda) => ({ hLineWidth: () => 0.8, vLineWidth: () => 0.8, hLineColor: () => borda, vLineColor: () => borda,
    fillColor: () => fundo, paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 5, paddingBottom: () => 5 });
  const out = [];
  // S336 · issue 422 (Bruno, 21/12): a assinatura vai no centro, embaixo do quadro do resultado, sempre que o certificado couber em
  // uma página; com o desenho em pé, o item traz também `lado()` (a assinatura ao lado do quadro, S299): quem gera o PDF conta as
  // páginas e, passando de uma, usa o `lado()` (gerarPdfCert em doc/index.html). Cada chamada monta o documento de novo (o pdfmake
  // mexe nos objetos ao montar).
  const um = (a, aoLado) => {
    const f = a.afericao;
    if (!f || (f.resultado !== 'aprovado' && f.resultado !== 'reprovado')) return null;
    const L = f.leituras || {}, cal = f.calculo || {}, e1 = !!(L.etapa1 && L.etapa1.ok === false);
    const vv = f.tipo === 'valvula', un = String(f.unidade || 'bar').replace('kgf/cm2', 'kgf/cm²'), ok = f.resultado === 'aprovado';
    const pz = f.padrao || {};
    const titulo = vv ? 'Certificado de Inspeção e Teste de Válvula de Segurança' : 'Relatório de Aferição de Manômetro';
    const C = [];
    const linha = (r, v) => [{ text: r, style: 'rot' }, { text: v == null || v === '' ? '—' : String(v), style: 'td' }];
    // o cabeçalho: o logo, o título e o selo
    const E = EMP();
    C.push({ columns: [imgEmp(E.logo, { width: 132, margin: [0, 6, 0, 0] }, E.marca || E.nome),
      { width: '*', stack: [{ text: titulo, style: 'titulo' }], margin: [8, 14, 8, 0] },   // S185 · issue 298: sem a linha que repetia o título
      imgEmp(E.selo, { width: 58 })], columnGap: 6, margin: [0, 0, 0, 6] });
    // a faixa: o número, a data e o resultado
    const cel = (r, v, cor, fundo) => ({ stack: [{ text: r.toUpperCase(), style: 'faixaRot', color: cor === VERDE || cor === VERM ? cor : CZ }, { text: v, style: 'faixaVal', color: cor || NAVY }], fillColor: fundo || ZEB });
    C.push({ table: { widths: ['*', '*', '*'], body: [[cel(vv ? 'Certificado nº' : 'Relatório nº', f.codigo || 'a numerar'),
        cel('Data da aferição', dataBR(dataAfericao(f, I))),   // S298 · issue 350: o dia em que foi feita
        cel('Resultado', ok ? 'CONFORME' : 'NÃO CONFORME', ok ? VERDE : VERM, ok ? '#E8F5EC' : '#FDECEA')]] },
      layout: { hLineWidth: () => 0.8, vLineWidth: () => 0.8, hLineColor: () => LIN, vLineColor: () => LIN, paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 4, paddingBottom: () => 4 } });
    // o solicitante e o instrumento, lado a lado
    const solic = [linha('Cliente', nomeCli(emp)), linha('Vaso de pressão', [V.tag, V.numero_tap ? 'Número TAP ' + V.numero_tap : null].filter(Boolean).join(' · '))];
    const instr = [linha(vv ? 'Válvula' : 'Manômetro', [TIPOS_ACESS[a.tipo] || a.tipo, a.tag, !vazio(a.marca) ? 'marca ' + a.marca : null,
        vv && !vazio(a.numero_serie) ? 'nº de série ' + a.numero_serie : null, a.conexao ? 'conexão ' + a.conexao : null].filter(Boolean).join(' · ')),   // S178 · issue 216
      linha(vv ? 'Unidade' : 'Escala de indicação', vv ? un : (f.faixa_fim != null ? fmt(f.faixa_ini || 0, 1) + ' a ' + fmt(f.faixa_fim, 1) + ' ' + un + (f.resolucao ? ' · resolução ' + fmt(f.resolucao, 2) : '') : '—'))];
    C.push({ columns: [
      { width: '*', stack: [sec('Solicitante', (LARG - 18) / 2), { table: { widths: [78, '*'], body: solic }, layout: pares }] },
      { width: '*', stack: [sec(vv ? 'Válvula ensaiada' : 'Instrumento aferido', (LARG - 18) / 2), { table: { widths: [78, '*'], body: instr }, layout: pares }] }], columnGap: 18 });
    // o padrão (S178 · issue 225, item 3: pelo número do CERTIFICADO; issue 226: a bancada pela marca)
    if (!e1) {
      C.push(sec('Padrão utilizado'));
      // S185 · issue 300: a coluna do nº do certificado do padrão na largura do número (não quebra a linha); o espaço sai do "Padrão"
      C.push({ table: { headerRows: 1, widths: ['auto', '*', 62, '*', 52], body: [['Certificado nº', 'Padrão', 'Nº de série', 'Calibrado por', 'Validade'].map(t => ({ text: t, style: 'th' })),
        [pz.certificado_num, pz.descricao, pz.numero_serie, pz.laboratorio, pz.validade ? dataBR(pz.validade) : null].map(x => ({ text: vazio(x) ? '—' : String(x), style: 'td' }))] }, layout: zebra });
      if (f.bancada && [f.bancada.marca, f.bancada.modelo, f.bancada.descricao].some(x => !vazio(x)))
        C.push({ text: [{ text: 'Bancada de aferição: ', bold: true, color: CZ }, [!vazio(f.bancada.marca) ? 'marca ' + f.bancada.marca : null, !vazio(f.bancada.modelo) ? 'modelo ' + f.bancada.modelo : null,
          vazio(f.bancada.marca) && vazio(f.bancada.modelo) ? f.bancada.descricao : null].filter(Boolean).join(' · ')], style: 'par', margin: [0, 4, 0, 0] });
    }
    // o procedimento
    C.push(sec('Procedimento'));
    C.push({ text: (E.procedimento || 'Procedimento da empresa') + ', aprovado pelo PLH: ' + (vv ? 'desmontada até onde a construção permite, inspecionada, limpa e testada (NR-13, item 13.5.4.9).'
        : 'etapa 1, inspeção visual e funcional; etapa 2, comparação com o padrão em 3 cargas e 3 descargas por ponto.'), style: 'par' });
    if (!vv && !e1) C.push({ text: [{ text: 'Critério: ', bold: true, color: CZ }, 'ASME B40.100, Grau D (±5% do fundo de escala, em qualquer ponto).'], style: 'par' });
    // os resultados
    C.push(sec('Resultados obtidos'));
    // S189 · issue 329: a etapa 1 aprovada numa linha só, com o que foi conferido entre parênteses
    C.push({ text: [{ text: 'Etapa 1 · inspeção visual e funcional: ', bold: true }, { text: e1 ? 'reprovado' : 'aprovado', bold: true, color: e1 ? VERM : VERDE }, e1 ? '' : (vv ? ' (sem dano aparente, desmontada, inspecionada e limpa).' : ' (visor, ponteiro, retorno ao zero, escala legível, rosca e lacre em condições).')], style: 'par' });
    if (e1) {
      // S185 · issue 301: o que o inspetor marcou (o motivo) separado do que ele digitou (as observações, como escreveu)
      const mot = motivoEtapa1(L.etapa1), obs = obsEtapa1(L.etapa1);
      if (mot) C.push({ text: [{ text: 'Motivo: ', bold: true }, mot + '.'], style: 'par' });
      if (obs) C.push({ text: [{ text: 'Observações do inspetor: ', bold: true }, obs + '.'], style: 'par' });
      C.push({ text: 'Etapa 2 (comparação com o padrão): não aplicável.', style: 'par', color: CZ });
    }
    if (!e1 && !vv) {
      C.push({ text: 'Etapa 2 · comparação com o padrão', style: 'h2' });
      // S178 · issue 226 (opção A do Bruno): as leituras do manômetro em carga e em descarga (a média das 3 de cada sentido) antes da média
      const corpo = [['Ponto', 'Indicado · carga', 'Indicado · descarga', 'Indicado (média)', 'Erro médio', 'Tolerância', 'Incerteza (U, k = 2)', 'Dentro da tolerância?'].map(t => ({ text: t, style: 'th' }))]
        .concat((cal.pontos || []).map(p => [fmt(p.nominal, 2), fmt(indicadoSentido(L, p, 'carga'), 2), fmt(indicadoSentido(L, p, 'descarga'), 2), fmt(indicadoMedio(p), 2),
          (p.erro_medio > 0 ? '+' : '') + fmt(p.erro_medio, 2), '±' + fmt(p.tol, 2), fmt(p.U, 2),
          { text: p.ok ? 'Sim' : 'NÃO', bold: true, color: p.ok ? VERDE : VERM }].map(x => typeof x === 'object' ? Object.assign({ style: 'td', alignment: 'center' }, x) : { text: x, style: 'td', alignment: 'center' })));
      C.push({ table: { headerRows: 1, widths: [34, '*', '*', '*', '*', '*', '*', 56], body: corpo }, layout: (cal.pontos || []).length > 12 ? zebraMinima : (cal.pontos || []).length > 10 ? zebraJusta : zebra, margin: [0, 2, 0, 4] },
             { text: 'Valores em ' + un + '. Incerteza pela EA-4/02: raiz da soma dos quadrados da repetição, da resolução e do padrão, vezes k = 2.', style: 'nota' });
    }
    if (!e1 && vv) {
      // S182 · issue 279: os ciclos feitos (1 a 3; até o último com algum número)
      const ab = L.aberturas || [], as = L.assentamentos || [], nCic = ciclosFeitos(L);
      // S268 · issue 313 (Bruno, 02/12: a equipe faz 1 ciclo): sem a coluna "Ciclo", uma linha só — a pressão de abertura, a abertura e o
      // assentamento; com o teste repetido, a do último ciclo (a nota diz quantos foram)
      const ul = nCic - 1;
      C.push({ text: 'Etapa 2 · teste na bancada (valores em ' + un + ')', style: 'h2' });
      C.push({ table: { headerRows: 1, widths: ['*', '*', '*'], body: [['Pressão de abertura (plaqueta/certificado)', 'Abertura medida', 'Assentamento medido'].map(t => ({ text: t, style: 'th' })),
        [f.ajuste == null || f.ajuste === '' ? '—' : fmt(f.ajuste, 2), fmt(ab[ul], 2), fmt(as[ul], 2)].map(t => ({ text: t, style: 'td', alignment: 'center' }))] }, layout: zebra, margin: [0, 2, 0, 4] });
      if (nCic > 1) C.push({ text: 'Teste repetido em ' + nCic + ' ciclos; no quadro, o último.', style: 'nota' });
      const enc = L.reajustada ? L.encontrada : ab[0];
      // S298 · issue 351 (Bruno, 09/12): "Pressão de abertura (plaqueta/certificado)" no quadro (decisão de 30/10) e a frase da abertura
      // encontrada sem "ajuste" (lida ao lado do quadro, "sem ajuste" parecia contradição)
      if (enc != null) C.push({ text: 'Na chegada, abriu a ' + fmt(enc, 2) + ' ' + un + (L.reajustada ? '; foi reajustada.' : '; não precisou de reajuste.'), style: 'par' });
      const mx = ab.filter(x => x != null).length ? Math.max(...ab.filter(x => x != null).map(Number)) : null;
      if (ok && mx != null) C.push({ text: 'Adequada para instalação em vasos com PMTA igual ou maior que ' + fmt(mx, 2) + ' ' + un + ' (NR-13, item 13.5.1.2 "a").', style: 'destaque' });
      // S176 · issue 69: aprovada no teste e, depois, acima da PMTA que o PLH adotou na inspeção
      if (f.acima_adotada && mx != null) C.push({ text: 'A maior abertura (' + fmt(mx, 2) + ' ' + un + ') ficou acima da PMTA adotada pelo PLH nesta inspeção ('
        + fmt(Number(f.pmta_adotada_mpa) * 10 / (EM_BAR[String(f.unidade || 'bar').toLowerCase()] || 1), 2) + ' ' + un + '): a válvula não atende à alínea "a" do item 13.5.1.2 da NR-13 neste vaso.', style: 'par' });
      // S179 · issue 242 (P5, texto confirmado pelos dois PLH em 23/11): na aferição avulsa, o vaso sem PMTA cadastrada não teve a
      // abertura comparada com ela (o cálculo avisa "Sem a PMTA vigente"): o certificado diz isso em destaque
      if (d.so_afericao && [].concat(cal.avisos || []).some(x => /^Sem a PMTA vigente/.test(String(x || ''))))
        C.push({ text: 'Sem comparação com a PMTA do vaso: PMTA não informada.', style: 'destaque', color: VERM });
      if (L.motivo_acima) C.push({ text: 'Sem ajuste possível: ' + L.motivo_acima, style: 'par' });
      if (L.motivo_abaixo) C.push({ text: 'Observação: ' + L.motivo_abaixo, style: 'par' });
    }
    // o quadro do resultado (verde ou vermelho), com a recomendação
    const res = [{ text: [{ text: 'Resultado: ' }, { text: ok ? 'CONFORME' : 'NÃO CONFORME', color: ok ? VERDE : VERM }, { text: e1 ? ' (reprovado na etapa 1).' : '.' }], style: 'resultado' }];
    if (!ok && f.acima_adotada) res.push({ text: 'Recomendação: reajustar a válvula para abrir em pressão igual ou inferior à PMTA adotada e testá-la de novo, ou substituí-la por outra ajustada e testada (NR-13, item 13.5.1.2, alínea "a").', style: 'par', margin: [0, 3, 0, 0] });
    else if (!ok) res.push({ text: 'Recomendação: substituir ' + (vv ? 'a válvula por outra em condições e testada' : 'o manômetro por outro em condições e aferido') + ' (NR-13, item 13.3.6).', style: 'par', margin: [0, 3, 0, 0] });
    // S189 · issue 329: o lacre dentro do quadro do resultado (o reprovado continua sem lacre, S188)
    if (f.lacre_colocado && ok) res.push({ text: 'Lacre colocado nº ' + f.lacre_colocado + '. A violação do lacre implica a perda desta aferição.', style: 'par', margin: [0, 2, 0, 0] });
    const quadro = { table: { widths: ['*'], body: [[{ stack: res }]] }, layout: ok ? caixa('#F1F9F3', '#A9D3B5') : caixa('#FDF3F2', '#F1B5AE'), margin: [0, 6, 0, 0], unbreakable: true };
    // a assinatura, no centro (S189 · issue 329: o vão de 22 para 10 e a imagem de 60 para 50 de altura)
    // S190 · issue 332 (Bruno, 04/12): um espaço livre de ALT_ASSIN acima da linha, para o PLH assinar digitalmente em cima dela
    // (com o desenho da assinatura, ele fica no fundo desse espaço, junto da linha)
    // S292 · issue 339 (Bruno, 06/12): o desenho ocupa os 70 pt inteiros (antes 50; o desenho em pé saía com 1,5 cm de largura);
    // o carimbo do rodapé saiu dos certificados (repetia a assinatura numa caixa branca sobre a faixa azul)
    // S299 · issue 353 (Bruno, 10/12): o desenho com 35 mm de largura (o carimbo em tamanho real); mais baixo que os 70 pt, no fundo,
    // junto da linha; MAIS ALTO (o desenho em pé), a assinatura vai para o lado do quadro do resultado, para caber em uma página (regra 94)
    const tA = CAR ? tamAssinatura(CAR.imagem, ASS_SEM_LIMITE) : null, alto = !!(tA && tA.height > ALT_ASSIN), LA = alto && aoLado ? 175 : 260;
    const assin = (CAR ? [Object.assign({ image: CAR.imagem, alignment: 'center', margin: [0, alto ? 0 : Math.max(0, Math.round((ALT_ASSIN - (tA.height || ALT_ASSIN)) * 10) / 10), 0, 0] }, tA)]
      : [{ canvas: [{ type: 'rect', x: 0, y: 0, w: 1, h: ALT_ASSIN, color: '#FFFFFF' }] }]).concat([
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: LA, y2: 0, lineWidth: 0.6, lineColor: '#1A2433' }] },
      { text: plh ? plh.nome + (plh.registro ? ' · ' + plh.registro : '') : 'Profissional Legalmente Habilitado', style: 'assin', alignment: 'center' },
      { text: CAR ? CAR.texto : 'Profissional Legalmente Habilitado (PLH)', style: 'nota', alignment: 'center' }]);
    if (alto && aoLado) C.push({ margin: [0, 6, 0, 0], unbreakable: true, columnGap: 14, columns: [Object.assign(quadro, { width: '*', margin: [0, 0, 0, 0] }), { width: LA, stack: assin }] });
    else {
      C.push(quadro);
      C.push({ margin: [0, 10, 0, 0], unbreakable: true, columns: [{ width: '*', text: '' }, { width: LA, stack: assin }, { width: '*', text: '' }] });
    }
    return { codigo: f.codigo || null, resultado: f.resultado, etapa1: e1, tipo: f.tipo, alto, def: {
      pageSize: 'A4', pageMargins: [45, 34, 45, 62], info: { title: titulo + ' ' + (f.codigo || ''), author: E.nome || '', creator: 'TapDoc' },
      watermark: opc.marca ? { text: opc.marca, color: VERM, opacity: 0.12, bold: true, fontSize: opc.marca.length > 12 ? 38 : 70 } : undefined,
      // a faixa azul no alto, o logo-d'água e o rodapé azul-escuro (sem o carimbo do PLH por cima desde o S292 · issue 339)
      background: (pag, tam) => [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 6, color: AZ }, { type: 'rect', x: 0, y: tam.height - 30, w: tam.width, h: 30, color: NAVY }] },
        imgEmp(E.logo, { width: 420, opacity: 0.045, absolutePosition: { x: (tam.width - 420) / 2, y: tam.height / 2 - 70 } })],
      // S292 · issue 339 (Bruno, 06/12): o texto do rodapé no meio da faixa (a faixa tem 30 pt: começa 32 pt abaixo do fim do conteúdo; o texto a 42 fica centrado)
      footer: (pag, total) => ({ margin: [45, 42, 45, 0], columns: [{ text: E.rodape || E.nome || '', style: 'rodape' },
        { text: (f.codigo || '') + ' · página ' + pag + ' de ' + total, style: 'rodape', alignment: 'right', width: 'auto' }] }),
      content: C, defaultStyle: { fontSize: 9.5, color: '#1A2433' },
      styles: { titulo: { fontSize: 14, bold: true, color: NAVY, alignment: 'center' }, subtit: { fontSize: 10, color: CZ, alignment: 'center', margin: [0, 2, 0, 0] },
        faixaRot: { fontSize: 7, characterSpacing: 0.4 }, faixaVal: { fontSize: 13, bold: true, margin: [0, 1, 0, 0] },
        sec: { fontSize: 9, bold: true, color: AZ, characterSpacing: 0.5, margin: [0, 0, 0, 2] },
        h2: { fontSize: 9.5, bold: true, color: NAVY, margin: [0, 6, 0, 3] }, par: { fontSize: 9.5, lineHeight: 1.2, margin: [0, 0, 0, 3] },
        th: { fontSize: 8, bold: true, color: '#FFFFFF', alignment: 'center' }, rot: { fontSize: 8.5, color: CZ }, td: { fontSize: 8.5 },
        resultado: { fontSize: 11, bold: true }, assin: { fontSize: 9, bold: true, margin: [0, 3, 0, 0] },
        nota: { fontSize: 7.5, italics: true, color: '#6B7A8F' }, rodape: { fontSize: 7.5, color: '#FFFFFF' },
        destaque: { fontSize: 10, bold: true, margin: [0, 6, 0, 6] } } } };
  };
  (d.acessorios || []).forEach(a => { const x = um(a, false); if (!x) return;
    if (x.alto) x.lado = () => um(a, true).def;
    out.push(x); });
  return out;
}
/** S178 · issue 226: a média do que o manômetro marcou num sentido (carga ou descarga), das leituras guardadas na aferição
 *  (leituras.pontos[].leituras[] = { sentido, padrao, indicado }, o formato do motor); sem as leituras, null (sai "—"). */
function indicadoSentido(L, p, sentido) {
  const pt = ((L && L.pontos) || []).find(x => x && x.nominal != null && p.nominal != null && Math.abs(Number(String(x.nominal).replace(',', '.')) - Number(p.nominal)) < 1e-9);
  const vs = ((pt && pt.leituras) || []).filter(l => l && l.sentido === sentido).map(l => Number(String(l.indicado).replace(',', '.'))).filter(x => isFinite(x));
  return vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : null;
}
/** S161 · issue 24: o que o manômetro do vaso marcou, em média (o banco guarda a média do padrão e o erro médio = indicado − padrão). */
function indicadoMedio(p) {
  return p.ref_padrao == null || p.erro_medio == null ? null : Number(p.ref_padrao) + Number(p.erro_medio);
}

/** S299 · issue 353 (Bruno, 10/12): o desenho da assinatura do PLH no tamanho real do carimbo, em todo documento: o carimbo
 *  impresso do PLH, medido com régua, tem ~35 mm de largura (o texto de 3 linhas); o desenho guardado (o rabisco em cima do
 *  carimbo, em pé) sai com essa largura e a altura que a proporção der: os espaços (quadro do certificado, rodapés) crescem
 *  com ele (decisão do Bruno: "utilize o que está no sistema, apenas redimensione"). O desenho já chega sem o branco em volta
 *  (doc/index.html, aparaCarimbo). `altMax` só para um lugar que não pode crescer. Sem as medidas da imagem, encaixa na caixa. */
const ASS_LARG = 99.2, ASS_SEM_LIMITE = 400;   // 35 mm
function tamAssinatura(url, altMax, largMax) {
  const L = Math.min(ASS_LARG, largMax || ASS_LARG), z = dimsImg(url);
  if (!z || !z.w || !z.h) return { fit: [L, altMax] };
  let w = L, h = w * z.h / z.w;
  if (h > altMax) { h = altMax; w = h * z.w / z.h; }
  return { width: Math.round(w * 10) / 10, height: Math.round(h * 10) / 10 };
}
/** S161 · issue 17: largura e altura de uma imagem em data URL (JPEG ou PNG), lidas do cabeçalho; null se não der. */
function dimsImg(url) {
  try {
    const m = /^data:image\/(png|jpe?g);base64,/i.exec(url || ''); if (!m) return null;
    const b64 = url.slice(m[0].length, m[0].length + 160000).replace(/[^A-Za-z0-9+/]/g, '');
    const cru = b64.slice(0, b64.length - (b64.length % 4));
    const bin = typeof atob === 'function' ? atob(cru) : globalThis.Buffer.from(cru, 'base64').toString('binary');   // no teste em node, o Buffer
    const u8 = k => bin.charCodeAt(k) & 255, u16 = k => (u8(k) << 8) | u8(k + 1);
    if (/png/i.test(m[1])) return bin.length >= 24 ? { w: (u16(16) << 16) | u16(18), h: (u16(20) << 16) | u16(22) } : null;
    let k = 2;
    while (k + 9 < bin.length) {
      if (u8(k) !== 0xFF) { k++; continue; }
      const mk = u8(k + 1);
      if (mk === 0xD8 || mk === 0x01 || (mk >= 0xD0 && mk <= 0xD7) || mk === 0xFF) { k += mk === 0xFF ? 1 : 2; continue; }
      if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) { const w = u16(k + 7), h = u16(k + 5); return w && h ? { w, h } : null; }
      k += 2 + u16(k + 2);
    }
  } catch (e) { /* sem as medidas: quem chama usa 4:3 */ }
  return null;
}

/** S161 · issue 17: figura "1 em cima + 2 embaixo" — a de cima com a largura das duas de baixo somadas, bordas alinhadas, sem cortar
 *  nenhuma foto (as de baixo com a mesma altura). Bloco de ~2/3 da página; se ficar alto demais, encolhe tudo junto. */
function grade1mais2(cima, baixo, larg, altMax, gap) {
  larg = larg || 330; altMax = altMax || 540; gap = gap == null ? 10 : gap;
  const raz = u => { const d = dimsImg(u); return d && d.w > 0 && d.h > 0 ? d.w / d.h : 4 / 3; };
  const r0 = raz(cima), rb = baixo.map(raz), soma = rb.reduce((a, b) => a + b, 0);
  const vaos = gap * Math.max(0, baixo.length - 1);
  const altura = W => W / r0 + (soma ? (W - vaos) / soma : 0);
  let W = larg;
  if (altura(W) > altMax) W = (altMax + (soma ? vaos / soma : 0)) / (1 / r0 + (soma ? 1 / soma : 0));
  const hb = soma ? (W - vaos) / soma : 0, r = x => Math.round(x * 100) / 100;
  const st = [{ image: cima, width: r(W), height: r(W / r0), alignment: 'center', margin: [0, 2, 0, baixo.length ? gap : 2] }];
  // as de baixo: colunas de largura fixa, com o vão como coluna vazia e uma coluna vazia de cada lado (centraliza)
  const cols = [{ width: '*', text: '' }];
  baixo.forEach((u, k) => { if (k) cols.push({ width: gap, text: '' }); cols.push({ width: r(rb[k] * hb), image: u, height: r(hb) }); });
  cols.push({ width: '*', text: '' });
  if (baixo.length) st.push({ columns: cols, columnGap: 0, margin: [0, 0, 0, 2] });
  return { stack: st, largura: r(W) };
}

function nomeComp(c) {
  if (!c) return '';
  const sg = siglaComp(c);
  if (c.tipo === 'costado' && sg) return REG_NOME[sg] + ' (' + sg + ')';
  return c.nome + (sg && String(c.nome).indexOf('(' + sg + ')') < 0 ? ' (' + sg + ')' : '');
}

/** S143 · item 78 (7.3): o mapa dos pontos de medição, desenhado (SVG) com as siglas que têm leitura. */
function mapaSvg(posicao, siglas) {
  const tem = s => siglas.indexOf(s) >= 0;
  const ponto = (x, y, rot, tx, ty, anc) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#B42318"/>'
    + '<text x="' + tx + '" y="' + ty + '" font-size="12" font-weight="bold" fill="#14181B" text-anchor="' + (anc || 'middle') + '">' + rot + '</text>';
  let s = '';
  if (posicao === 'vertical') {
    s += '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">'
      + '<path d="M95 70 L95 230 A55 28 0 0 0 205 230 L205 70 A55 28 0 0 0 95 70 Z" fill="#E3EEF7" stroke="#1B6FA9" stroke-width="2"/>'
      + '<ellipse cx="150" cy="70" rx="55" ry="28" fill="#D3E4F2" stroke="#1B6FA9" stroke-width="2"/>';
    if (tem('TS')) s += ponto(150, 62, 'TS', 150, 30);
    if (tem('TI')) s += ponto(150, 252, 'TI', 150, 284);
    if (tem('CF')) s += ponto(150, 150, 'CF', 150, 140);
    if (tem('CT')) s += ponto(150, 185, 'CT (atrás)', 150, 176);
    if (tem('CLD')) s += ponto(200, 150, 'CLD', 215, 154, 'start');
    if (tem('CLE')) s += ponto(100, 150, 'CLE', 85, 154, 'end');
  } else {
    s += '<svg xmlns="http://www.w3.org/2000/svg" width="420" height="190" viewBox="0 0 420 190">'
      + '<path d="M110 45 L310 45 A45 50 0 0 1 310 145 L110 145 A45 50 0 0 1 110 45 Z" fill="#E3EEF7" stroke="#1B6FA9" stroke-width="2"/>';
    if (tem('CS')) s += ponto(210, 50, 'CS', 210, 32);
    if (tem('CI')) s += ponto(210, 140, 'CI', 210, 170);
    if (tem('CF')) s += ponto(170, 95, 'CF', 170, 85);
    if (tem('CT')) s += ponto(250, 95, 'CT (atrás)', 250, 85);
    if (tem('TD')) s += ponto(345, 95, 'TD', 372, 99, 'start');
    if (tem('TE')) s += ponto(75, 95, 'TE', 48, 99, 'end');
  }
  return s + '</svg>';
}

/** As fotos que o laudo usa, na ordem (a página baixa e devolve em `imagens`). */
function fotosDoLaudo(d) {
  const ordem = ['capa', 'localizacao', 'plaqueta', 'acessorios', 'visual', 'boroscopia', 'componentes', 'teste', 'geral'];
  const mp = (d.inspecao || {}).mapa;   // S151 · issue 7: a imagem do mapa dos pontos (o desenho 3D gravado na revisão, ou o desenho próprio)
  const eg = (d.fotos || []).find(f => f.estado_geral && !f.fora_laudo && ordem.indexOf(f.secao) < 0);   // S175 · issue 32: a do 7.4, de qualquer seção
  return (d.fotos || []).filter(f => ordem.indexOf(f.secao) >= 0 && !f.fora_laudo)
    .sort((a, b) => ordem.indexOf(a.secao) - ordem.indexOf(b.secao)).map(f => f.path)
    .concat(eg ? [eg.path] : [])
    .concat(mp && mp.modo !== '2d' && mp.path ? [mp.path] : []);
}

/** A comparação das espessuras com a inspeção anterior (a mesma regra da revisão, 20/10). */
function espessuras(d) {
  const ants = d.espessuras_anteriores || [], base = dataSP(d.inspecao.termino || d.inspecao.inicio), resol = 0.01;
  return (d.resultado_componentes || []).map(rc => {
    const a = ants.find(y => y.componente_id === rc.componente_id);
    const o = { id: rc.componente_id, nome: rc.nome, atual: rc.t_min_mm, req: rc.e_min_mm, ant: a ? Number(a.t_ant) : null, dataAnt: a ? a.data_ant : null,
      fonte: a ? a.fonte : null, taxa: null, semPerda: false, abaixo: rc.abaixo_minima };
    if (o.ant != null && o.atual != null && o.dataAnt && base) {
      const anos = (new Date(base) - new Date(o.dataAnt)) / (365.25 * 864e5);
      if (anos > 0) { const perda = o.ant - o.atual; if (perda < resol) o.semPerda = true; else o.taxa = perda / anos; }
    }
    return o;
  });
}

/** S251 · issue 260 (LP10): os campos mínimos do laudo, para o leitor do laudo anterior (doc/leitor-laudo.js, LeitorLaudo.ler);
 *  S274 (LP13): também a plaqueta, o material e o S, os componentes e as válvulas (o leitor L2 os lê). Mude junto com o lerDados. */
function dadosEscondidos(x) {
  const k = (x.cams.length <= 1 ? x.cams[0] : null) || {}, dia = v => v ? String(v).slice(0, 10) : null;
  const num = v => v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v);
  const o = { v: 1, emissor: x.empresa || EMP().nome || null, plh: x.plh ? x.plh.nome || null : null, crea: x.plh ? x.plh.registro || null : null,
    numero: x.numero, data: x.fim || null, tipo: x.I.tipo || null,
    pmta_mpa: x.cams.length <= 1 ? num(x.pmtaVaso) : null, categoria: x.R.categoria || null,
    proxima_externa: dia(x.R.proxima_externa), proxima_interna: dia(x.R.proxima_interna), interna_nao_se_aplica: x.R.proxima_externa && !x.R.proxima_interna ? true : false,
    fluido: x.cams.length <= 1 ? k.fluido || null : null, classe_fluido: x.cams.length <= 1 ? k.classe_fluido || null : null,
    p_operacao_mpa: x.cams.length <= 1 ? num(k.p_operacao_max_mpa) : null, volume_m3: num(x.volume),
    tem_memoria_calculo: true, tag: x.V.tag || null, numero_tap: x.numeroTap || null };
  // S274 · issue 260, parte 2 (LP13): a plaqueta, o material e o S, os componentes com a menor espessura medida (sem a corrosão) e as
  // válvulas com o ajuste. Vaso de várias câmaras: a plaqueta e os componentes ficam de fora (por câmara, digitados, como a PMTA).
  const pos = v => { const n = num(v); return n != null && n > 0 ? n : null; };
  o.pmta_plaqueta_mpa = x.cams.length <= 1 ? pos(k.pmta_plaqueta_mpa != null ? k.pmta_plaqueta_mpa : x.V.pmta_plaqueta_mpa) : null;
  const mt = x.mat || {};
  o.material = mt.especificacao ? { id: mt.id || null, especificacao: mt.especificacao, forma: mt.forma || null } : null;
  o.s_mpa = pos(x.S);
  if (x.cams.length <= 1) {
    const NOME = { costado: 'Costado', conico: 'Cone', eliptico: 'Tampos', torisferico: 'Tampos', hemisferico: 'Tampos', plano: 'Tampos', plano_nervurado: 'Tampos', janela: 'Janela' };
    const grupos = [];
    (x.rcomps || []).forEach(rc => {
      const c = x.compDe(rc.componente_id) || { tipo: rc.tipo, nome: rc.nome }, t = pos(rc.t_min_mm);
      if (t == null) return;
      const g = geoDe(x.V, c), mm = v => pos(v) == null ? null : Math.round(Number(v) * 100) / 100;
      const q = { tipo: c.tipo || rc.tipo, r_mm: mm(g.R), l_mm: mm(g.L), d_mm: mm(g.d), fator_c: pos(g.C), alfa_graus: pos(g.alfaGraus), eficiencia_junta: pos(g.E) };
      const ch = JSON.stringify(q), gr = grupos.find(z => z.ch === ch);
      if (gr) { gr.c.t_min_mm = Math.min(gr.c.t_min_mm, t); gr.n++; }
      else grupos.push({ ch, n: 1, nome: c.nome || rc.nome || null, c: Object.assign(q, { t_min_mm: t }) });
    });
    o.componentes = grupos.map(gr => { const c = { tipo: gr.c.tipo, nome: gr.n > 1 ? NOME[gr.c.tipo] || gr.nome : gr.nome };
      Object.keys(gr.c).forEach(k2 => { if (k2 !== 'tipo' && gr.c[k2] != null) c[k2] = gr.c[k2]; }); return c; });
  } else o.componentes = null;
  o.valvulas = (x.acs || []).filter(a => (a.tipo === 'valvula_seguranca' || a.tipo === 'valvula_alivio') && ['ausente', 'retirado'].indexOf(a.situacao) < 0
    && pos(a.pressao_ajuste_mpa) != null).map(a => ({ tag: a.tag || null, ajuste_mpa: pos(a.pressao_ajuste_mpa) }));
  return 'TAPDOC-LAUDO:' + JSON.stringify(o);
}
/** S342 · issue 437 (PC11): o quadro do QR; c: { link, qrcode: a biblioteca vendor/qrcode.js }. Um desenho só, nítido em qualquer impressora. */
function blocoConferir(c) {
  const q = c.qrcode(0, 'M'); q.addData(c.link); q.make();
  const M = 4, n = q.getModuleCount(), T = n + 2 * M; let p = '';   // 4 módulos de margem branca, o mínimo da norma do QR code
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += 'M' + (x + M) + ' ' + (y + M) + 'h1v1h-1z';
  return { unbreakable: true, margin: [0, 2, 0, 10], columnGap: 10, columns: [
    { width: 78, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + T + ' ' + T + '"><rect width="' + T + '" height="' + T + '" fill="#FFFFFF"/><path d="' + p + '" fill="#000000"/></svg>', fit: [78, 78] },
    { width: '*', margin: [0, 12, 0, 0], stack: [{ text: 'Conferir este laudo', bold: true, link: c.link },
      { text: 'Aponte a câmera do celular para o código: abre o relatório assinado que está valendo, sem precisar de senha. Se este relatório tiver sido corrigido ou cancelado, a página avisa.', style: 'nota' }] }] };
}
function montar(d, opc) {
  opc = opc || {};
  const M0 = (d.modelo && d.modelo.blocos) || {};
  // S325 · issue 276 (P4a): a caldeira — os textos do bloco "caldeira" (na minuta, os da proposta s325: opc.textosCaldeira)
  const CD = d.caldeira || null, CDR = CD ? CD.resultado || {} : null, CDF = CD ? CD.ficha || {} : null, CDK = CD ? CD.coleta || {} : null;
  // S327 · issue 276: na minuta, o bloco com as propostas pendentes (opc.textosCaldeira) vem antes do aprovado; no emitido não há opc.textosCaldeira
  const M = CD ? textosCaldeira(M0, opc.textosCaldeira || M0.caldeira || {}) : M0, T = M.titulos || {};
  // S166 · issue 30, Parte 3 (DP11): o Prontuário (Reconstituído) sai DESTE gerador (mesmas contas, mesmo mapa, mesmo texto), da mesma
  // fotografia: opc.prontuario = { numero, textos }. Ficam só as seções do sumário de 12 — objetivo, referências, abreviações, empresa,
  // equipamento (vaso e acessórios), espessuras com o mapa, teste hidrostático, espessura mínima, PMTA, categoria, conclusão e anexos —,
  // renumeradas; o exame visual, as recomendações e os prazos ficam no relatório. Os textos só dele vêm de blocos.prontuario (XP).
  // NR-13 (Portaria MTP nº 4.219/2022), itens 13.5.1.6 e 13.5.4.12.
  const PRT = opc.prontuario || null, XP = PRT ? (PRT.textos || M.prontuario || {}) : null;
  const N_PRT = { '6': '5', '6.1': '5.1', '6.2': '5.2', '7.3': '6', '7.4': '7', '12': '11', '15': '12' };
  // S325: a caldeira tem a 7.3 do sistema de alimentação e a PMTA na seção 8 (o modelo de 2026): do 7.3 em diante, a numeração anda
  const N_CAL = { '7.3': '7.4', '7.4': '7.5', '7.5': '7.6', '7.6': '7.7', '11': '9', '12': '10', '13': '11', '14': '12', '15': '13' };
  const nS = n => PRT && N_PRT[n] ? N_PRT[n] : CD && N_CAL[n] ? N_CAL[n] : n;
  // S146 · item 79: os textos prontos (o caso escolhido em campo ou na revisão), da versão do modelo do laudo
  const PR = CD ? {} : (M.prontos || {});   // S325: os textos prontos falam do vaso (a caldeira usa os dela)
  const trocarPalavra = (tipo, k, t) => { t = String(t || '');
    if (tipo === 'manovacuometro') t = t.replace(/manômetro/g, 'manovacuômetro');
    if (tipo === 'valvula_alivio' && k !== 'V4' && k !== 'V5') t = t.replace(/válvula de segurança/g, 'válvula de alívio');
    return t; };
  const caso = (k, campos, tipo, extra) => { const c = k && PR[k]; if (!c) return null;
    const vs = Object.assign({}, campos || {}, extra || {});
    return { c, texto: trocarPalavra(tipo, k, txt(c.texto, Object.assign({}, vs, { resultado: '{{resultado}}' }))), conc: c.conc ? trocarPalavra(tipo, k, txt(c.conc, vs)) : null }; };
  const parCaso = x => par(x.c.res === 'ok' || x.c.res === 'nc' ? comResultado(x.texto, {}, x.c.res) : presos(x.texto.replace('{{resultado}}', '')));
  const I = d.inspecao || {}, V = d.vaso || {}, emp = d.empresa || {};
  const R = CD ? Object.assign({}, d.resultado || {}, { categoria: CDR.categoria || null, volume_m3: CDF.volume_m3 }) : d.resultado || {};   // S325
  const img = opc.imagens || {};
  // S145 · A2: o carimbo (o desenho confirmado pelo PLH e o texto da aprovação com a digital); só no laudo com número
  const CAR = opc.numero && opc.carimbo && /^data:image\/(png|jpe?g);base64,/i.test(opc.carimbo.imagem || '') && opc.carimbo.texto ? opc.carimbo : null;
  // S299 · issue 353: a área do carimbo no rodapé tem altura FIXA de 130 pt (antes 72), com ou sem o desenho: o rascunho quebra as
  // páginas como o emitido (teste_s153). Cabe o desenho do PLH em pé com 35 mm de largura (99,2 × 115,4 pt); mais alto, fica mais estreito.
  const ZONA_ROD = 130, TAM_ROD = CAR ? tamAssinatura(CAR.imagem, ZONA_ROD - 14) : null;
  const numero = opc.numero ? opc.numero + (opc.revisao ? ' Rev. ' + opc.revisao : '') : (opc.marca || 'RASCUNHO');
  const numeroP = PRT ? (PRT.numero ? PRT.numero + (opc.revisao ? ' Rev. ' + opc.revisao : '') : 'a numerar') : null;   // S166: P + mês + ano − sequência
  const relatorioP = opc.numero ? numero : 'a numerar';
  const ini = dataSP(I.inicio), fim = dataSP(I.termino || I.inicio);
  const dataTopo = dataBR(fim);
  const cams = (V.camaras || []), rcams = d.resultado_camaras || [], rcomps = d.resultado_componentes || [];
  const pmtaVaso = CD ? (CDR.pmta_adotada_mpa != null ? Number(CDR.pmta_adotada_mpa) : null)   // S325: a PMTA adotada da caldeira (483)
    : rcams.length ? Math.min(...rcams.map(k => Number(k.pmta_adotada_mpa))) : (R.pmta_adotada_mpa != null ? Number(R.pmta_adotada_mpa) : null);
  const numeroTap = V.numero_tap || null;   // S143 · item 63: o campo nasce na D2; sem ele, a linha não sai
  let fig = 0, quadro = 0;
  const FOTO_SO = [420, 300];   // S153 · item 9: a foto sozinha
  const CONT = []; let C = CONT;   // o conteúdo
  // S166: no Prontuário, a seção que fica só no relatório é montada "calada" (as contas e os dados dela continuam valendo para as
  // seções seguintes; o que ela escreveria e as figuras e quadros que numeraria não contam)
  let figC = 0, quadroC = 0;
  const calar = (on, forca) => { if (!PRT && !forca) return;   // S325: forca = a caldeira cala o 8 a 10 do vaso
    if (on) { if (C === CONT) { figC = fig; quadroC = quadro; C = []; } }
    else if (C !== CONT) { C = CONT; fig = figC; quadro = quadroC; } };
  // S263 · issue 295: o número da seção numa etiqueta azul (o mesmo texto no sumário)
  // S268 · issue 308: no sumário, o capítulo em azul-escuro e negrito (com o número na etiqueta) e o subitem recuado, em cinza
  const sec = (n, t) => C.push({ text: [{ text: ' ' + n + ' ', color: '#FFFFFF', background: AZN }, '  ' + t], style: 'h1', tocItem: true, tocMargin: [0, 3, 0, 0],
    tocStyle: { bold: true, color: NAVY, fontSize: 10.5 }, tocNumberStyle: { bold: true, color: NAVY, fontSize: 10.5 }, headlineLevel: 1 });
  const sub = (n, t) => C.push({ text: n + '  ' + t, style: 'h2', tocItem: true, tocMargin: [26, 0, 0, 0],
    tocStyle: { color: CZN, fontSize: 10 }, tocNumberStyle: { color: CZN, fontSize: 10 }, headlineLevel: 2 });
  const par = (t, extra) => { if (PRT && typeof t === 'string') t = t.replace(/recomendações da seção 11/g, 'recomendações do Relatório de Inspeção');   // S166
    if (t && (typeof t !== 'string' || t.trim())) C.push(Object.assign({ text: Array.isArray(t) ? t : presos(t), style: 'par' }, extra || {})); };
  const lista = (itens, ol) => { const xs = (itens || []).filter(Boolean).map(presos); if (xs.length) C.push(Object.assign({ style: 'lista', margin: [14, 2, 0, 8] }, ol ? { ol: xs } : { ul: xs })); };
  const vazio = x => x == null || x === '' || /^\s*(—|-+|n[ãa]o h[áa]|n\/a)\s*$/i.test(String(x));
  // S153: o bloco que não se parte (quadro pequeno, conta) leva junto o título que vem logo antes dele, para o título não ficar sozinho no pé da página
  const junto = no => { const u = C[C.length - 1];
    if (u && u.headlineLevel && no.unbreakable) { C.pop(); C.push({ stack: [Object.assign({}, u, { headlineLevel: undefined }), Object.assign({}, no, { unbreakable: false })], unbreakable: true }); } else C.push(no); };
  // (um bloco só, e o título de dentro sem a regra da quebra: uma quebra de página dentro do bloco que não se parte some com o conteúdo)
  // S153 · issue 6, itens 10 a 12: com cabeçalho, as colunas depois da primeira saem centralizadas (os números);
  // `centro` = quadro só da largura do conteúdo, no meio da página
  const tabela = (cab, linhas, larg, titulo, centro) => {
    // quadro pequeno não se parte entre páginas (título, cabeçalho e linhas juntos); o grande repete o cabeçalho
    const alvo = linhas.length <= 14 ? [] : C;
    if (titulo) alvo.push({ text: 'Quadro ' + (++quadro) + ' – ' + titulo, style: 'legenda', margin: [0, 6, 0, 3] });
    const tb = { table: { headerRows: cab ? 1 : 0, dontBreakRows: true, widths: larg || Array((cab || linhas[0]).length).fill('*'),
      body: (cab ? [cab.map(x => ({ text: x, style: 'th' }))] : []).concat(linhas.map(l => l.map((x, k) => {
        const cel = typeof x === 'object' && x !== null ? x : { text: x == null ? '—' : presos(String(x)), style: 'td' };
        if (cab && k > 0 && cel.text != null && cel.alignment == null) cel.alignment = 'center';
        return cel; }))) },
      layout: { hLineWidth: (i, no) => i === 0 || i === no.table.body.length || (cab && i === 1) ? 0.8 : 0.4, vLineWidth: (i, no) => i === 0 || i === no.table.widths.length ? 0.8 : 0,
        hLineColor: () => LINN, vLineColor: () => LINN, paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 4, paddingBottom: () => 4,
        fillColor: (i) => cab && i === 0 ? NAVY : (cab ? i % 2 === 1 : i % 2 === 0) ? ZEBN : null } };   // S263 · issue 295
    alvo.push(centro ? { columns: [{ width: '*', text: '' }, Object.assign({ width: 'auto' }, tb), { width: '*', text: '' }], margin: [0, 0, 0, 10] } : Object.assign(tb, { margin: [0, 0, 0, 10] }));
    if (alvo !== C) junto({ stack: alvo, unbreakable: true });
  };
  // linhas "rótulo | valor" que somem quando o valor está vazio (S143 · regra geral do "bem bolado")
  const tabelaRV = (linhas, larg, titulo) => {
    // S153 · issue 6 (regra geral): quadro curto (até 10 linhas) só da largura do conteúdo e centralizado; o longo, com
    // dois pares de rótulo e valor por linha, na largura toda
    const ls = linhas.filter(([, b]) => !vazio(b));
    if (!ls.length) return;
    if (ls.length <= 10) { tabela(null, ls.map(([a, b]) => [{ text: a, style: 'thl' }, String(b)]), ['auto', 'auto'], titulo, true); return; }
    const corpo = [];
    for (let k = 0; k < ls.length; k += 2) { const a = ls[k], b = ls[k + 1];
      corpo.push([{ text: a[0], style: 'thl' }, String(a[1]), b ? { text: b[0], style: 'thl' } : { text: '' }, b ? String(b[1]) : { text: '' }]); }
    tabela(null, corpo, ['auto', '*', 'auto', '*'], titulo);
  };
  // S143 · item 65: as figuras numeradas na ordem em que aparecem; uma figura pode ter várias fotos lado a lado
  const figura = (imgs, legenda, alvo, fitSo) => {
    const n = ++fig, fit = imgs.length >= 3 ? [160, 150] : imgs.length === 1 ? (fitSo || FOTO_SO) : [235, 175];   // S153 · item 9; S161 · issue 16: o tamanho da foto sozinha
    const linhas = [];
    for (let k = 0; k < imgs.length; k += (imgs.length >= 3 ? 3 : 2)) linhas.push(imgs.slice(k, k + (imgs.length >= 3 ? 3 : 2)));
    const bloco = { stack: linhas.map(l => l.length === 1 ? { image: l[0], fit, alignment: 'center', margin: [0, 2, 0, 2] }
        : { columns: l.map(im => ({ image: im, fit, alignment: 'center' })), columnGap: 10, margin: [0, 2, 0, 2] })
      .concat([{ text: 'Figura ' + n + ' – ' + presos(legenda) + '.', style: 'legenda' }]), margin: [0, 4, 0, 10], unbreakable: true };
    (alvo || C).push(bloco);
    return n;
  };
  // duas figuras pequenas por linha (os detalhes do vaso: tampos, conexões, base)
  // S153 · item 9: a foto sozinha sai grande e no meio; a que sobra de uma grade ímpar, no meio, no tamanho da grade
  const pares = (cel) => {
    if (cel.length === 1) {
      const im = (cel[0].stack || [])[0]; if (im && im.image) im.fit = FOTO_SO;
      C.push(Object.assign({}, cel[0], { margin: [0, 4, 0, 10], unbreakable: true })); return;
    }
    for (let k = 0; k < cel.length; k += 2) {
      const par2 = cel.slice(k, k + 2);
      C.push(par2.length === 1 ? { columns: [{ width: '*', text: '' }, Object.assign({ width: 244 }, par2[0]), { width: '*', text: '' }], margin: [0, 4, 0, 10], unbreakable: true }
        : { columns: par2, columnGap: 12, margin: [0, 4, 0, 10], unbreakable: true });
    }
  };
  // S140 · item 49: as fotos de lugar, na ordem dos lugares; sem foto, o motivo no lugar dela (2 por linha: 4 detalhes = grade 2×2)
  const LUG = lugaresDe(d), SEMAC = I.fotos_sem_acesso || {};
  const deLugar = f => /^lugar:/.test(f.item || '');
  const fotoDoLugar = l => (d.fotos || []).find(x => x.item === 'lugar:' + l.lugar && img[x.path]);
  const fotosLugares = lista => {
    const cel = [];
    lista.forEach(l => {
      const f = fotoDoLugar(l), mot = String(SEMAC[l.lugar] || '').trim();
      if (f) cel.push({ stack: [{ image: img[f.path], fit: [235, 175], alignment: 'center' }, { text: 'Figura ' + (++fig) + ' – ' + presos(l.rotulo) + '.', style: 'legenda' }] });
      else if (mot) cel.push({ stack: [{ text: presos(l.rotulo) + ': sem foto', bold: true, alignment: 'center', margin: [0, 40, 0, 4] }, { text: presos(mot), style: 'legenda', margin: [0, 0, 0, 40] }] });
    });
    pares(cel);
  };
  const legFoto = sc => { const l = LEG_FOTO[sc]; return !CD || !l ? l : l.replace(/do vaso/, 'da caldeira').replace(/^Vaso de pressão$/, 'Caldeira').replace(/^Vaso em/, 'Caldeira em'); };
  const fotos = (secao, legPad, filtro) => {
    const fs = (d.fotos || []).filter(f => f.secao === secao && img[f.path] && (!filtro || filtro(f)));
    pares(fs.map(f => ({ stack: [{ image: img[f.path], fit: [235, 175], alignment: 'center' },
      { text: 'Figura ' + (++fig) + ' – ' + presos(f.legenda || (f.item && !/^cald:/.test(f.item) ? f.item + (f.anomalia ? ': ' + f.anomalia : '') : legPad || legFoto(secao) || 'Foto')) + '.', style: 'legenda' }] })));
    return fs.length;
  };
  const compDe = id => (V.componentes || []).find(x => x.id === id);

  // ── capa ────────────────────────────────────────────────────────────────
  const capaFoto = (d.fotos || []).find(f => f.secao === 'capa' && img[f.path]);
  // S263 · issue 295: a capa nova (o desenho "Relatório e prontuário · novo visual"): logo e selo, o tipo e o título com a barra azul,
  // a TAG grande, quatro caixas (número, data, categoria, PMTA adotada), o cliente e o PLH. S268 · issue 307: a foto do vaso grande, abaixo da TAG.
  // Os textos de antes continuam na capa: o tipo (capaTipo), a TAG, a cidade e a frase da data (capaRodape).
  const eqPlhCapa = (d.equipe || []).find(q => q.papel === 'plh') || null;
  const plhCapa = opc.plh || d.plh || (eqPlhCapa ? { nome: eqPlhCapa.nome, registro: eqPlhCapa.registro } : null);
  const tipoCapa = PRT ? (XP.capa || 'RECONSTITUIÇÃO DE PRONTUÁRIO') : (M.capa_tipo || {})[I.tipo] || 'INSPEÇÃO';   // S166 · DP11 (quadro 8)
  const cidadeUF = [cidadeLaudo(emp.cidade), emp.uf].filter(Boolean).join(' – ');
  const capaCx = (r, v) => ({ stack: [{ text: r, style: 'capaRot' }, { text: v == null || v === '' ? '—' : String(v), style: 'capaVal' }] });
  const capaLin = [['Cliente', nomeCli(emp)], ['CNPJ', emp.cnpj],
    ['Local', [V.localizacao ? String(V.localizacao).replace(/[.\s]+$/, '') : null, cidadeUF].filter(x => !vazio(x)).join(' · ')],
    ['ART', (d.art || {}).numero]].filter(([, v]) => !vazio(v));
  const capa = [
    { columns: [imgEmp(EMP().logo, { width: 230 }, EMP().marca || EMP().nome), { width: '*', text: '' }, imgEmp(EMP().selo, { width: 76 })], margin: [0, -44, 0, 22] },   // S153 · item 6: a capa não tem cabeçalho; o logo sobe
    { canvas: [{ type: 'rect', x: 0, y: 0, w: 5, h: 56, color: AZN }], margin: [0, 0, 0, -56] },
    // S161 · issue 25: a capa só com o tipo (PERIÓDICA ou EXTRAORDINÁRIA), sem o "Exame externo", como no modelo antigo
    PRT ? { text: 'VASO DE PRESSÃO · NR-13, ITEM 13.5.1.6', style: 'capaSobre', margin: [18, 4, 0, 2] } : { text: tipoCapa, style: 'capaTipo', margin: [18, 4, 0, 2] },
    PRT ? { text: tipoCapa, style: 'capaTipo', fontSize: 22, color: NAVY, characterSpacing: 0, margin: [18, 0, 0, 18] }
        : { text: 'Relatório de Inspeção de Segurança', style: 'capaTitulo', margin: [18, 0, 0, 18] },
    { text: V.tag || '', style: 'capaTag' },
    { text: [V.funcao ? String(V.funcao).toLowerCase() : CD ? 'caldeira' : 'vaso de pressão', V.fluido ? String(V.fluido).toLowerCase() : null,
      numeroTap ? 'Número TAP ' + numeroTap : null].filter(x => !vazio(x)).join(' · '), style: 'capaSub' },   // S143 · item 63: o Número TAP (a OS não aparece no laudo)
    // S268 · issue 307 (Bruno, 02/12: o jeito da capa antiga): a foto de capa grande, logo abaixo da TAG (o celular não envia sem ela)
    capaFoto ? { image: img[capaFoto.path], fit: [505, 235], alignment: 'center', margin: [0, 10, 0, 0] } : { text: '' },
    { table: { widths: ['*', '*', '*', '*'], body: [[capaCx(PRT ? 'Prontuário nº' : 'Relatório nº', PRT ? numeroP : relatorioP),
        capaCx(PRT ? 'Data da reconstituição' : 'Data da inspeção', ini === fim || PRT ? dataBR(fim) : dataBR(ini) + ' a ' + dataBR(fim)),
        capaCx('Categoria NR-13', R.categoria), capaCx('PMTA adotada', pmtaVaso != null ? bar(pmtaVaso) : null)]] },
      layout: { hLineWidth: () => 0.8, vLineWidth: () => 0.8, hLineColor: () => LINN, vLineColor: () => LINN, fillColor: () => ZEBN,
        paddingLeft: () => 9, paddingRight: () => 9, paddingTop: () => 7, paddingBottom: () => 7 }, margin: [0, 14, 0, 12] },
    capaLin.length ? { table: { widths: [70, '*'], body: capaLin.map(([a, b]) => [{ text: a, style: 'capaRotL' }, { text: presos(String(b)), style: 'capaValL' }]) },
      layout: 'noBorders', margin: [0, 0, 0, 8] } : { text: '' },
    capaFoto ? { text: '' } : { text: '', margin: [0, 60, 0, 0] },
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 500, y2: 0, lineWidth: 0.8, lineColor: LINN }], margin: [0, 4, 0, 6] },
    { text: plhCapa ? ['Profissional Legalmente Habilitado: ', { text: plhCapa.nome || '', bold: true, color: '#1A2433' }, plhCapa.registro ? ' · ' + plhCapa.registro : ''] : '', style: 'capaPlh' },
    { text: cidadeUF, style: 'capaRodape', margin: [0, 6, 0, 0] },
    { text: txt(PRT ? (XP.capa_data || 'Reconstituição de prontuário realizada em {{data}}') : ini === fim ? M.capa_data_um_dia : M.capa_data_periodo,
        { inicio: dataBR(ini), termino: dataBR(fim), data: dataBR(fim) }), style: 'capaRodape', pageBreak: 'after' }
  ];
  C.push(...capa);
  // S268 · issue 308: o sumário no visual novo — o título com a barra azul da capa e uma linha embaixo; o resto pelos tocStyle de sec/sub
  C.push({ toc: { title: { stack: [
      { canvas: [{ type: 'rect', x: 0, y: 0, w: 5, h: 26, color: AZN }], margin: [0, 0, 0, -26] },
      { text: 'Sumário', style: 'sumario', margin: [16, 1, 0, 6] },
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 500, y2: 0, lineWidth: 1.5, lineColor: AZN }], margin: [0, 0, 0, 8] }] },
    textStyle: { fontSize: 11 }, numberStyle: { fontSize: 11 } }, pageBreak: 'after' });

  // ── 1 a 3 ───────────────────────────────────────────────────────────────
  sec('1', T.objetivo || 'OBJETIVO');
  // S178 · issue 228: a portaria da NR-13 num texto só ("nr13_portaria", nos Textos do laudo); o objetivo e a referência a citam por {{nr13}}
  const NR13 = { nr13: M.nr13_portaria || NR13_PORTARIA };
  par(PRT ? txt(XP.objetivo, Object.assign({ tag: V.tag || '—', tap: numeroTap ? ', Número TAP ' + numeroTap : '', empresa: nomeCli(emp) || '—', relatorio: relatorioP }, NR13)) : txt(M.objetivo, NR13));
  sec('2', T.referencias || 'REFERÊNCIAS'); lista((M.referencias || []).map(r => txt(r, NR13)));
  sec('3', T.abreviacoes || 'LISTA DE ABREVIAÇÕES'); lista(M.abreviacoes);
  // ── 4 · a empresa (S143 · item 78: ramo, CNAE e grau de risco do cadastro; linha vazia não sai) ──
  sec('4', T.empresa || 'IDENTIFICAÇÃO DA EMPRESA');
  const end = [emp.endereco, emp.numero, emp.complemento, emp.bairro].filter(x => !vazio(x)).join(', ');
  const resp = emp.responsavel || null;
  tabelaRV([
    ['Razão social', emp.razao_social],
    ...(emp.unidade ? [['Unidade', emp.unidade]] : []),
    ['CNPJ', emp.cnpj],
    ['Ramo de atividade', emp.ramo_atividade || emp.cnae_descricao],
    ['CNAE', emp.cnae],
    ['Grau de risco', emp.grau_risco != null ? String(emp.grau_risco) : null],
    ['Endereço', end],
    ['Cidade', [cidadeLaudo(emp.cidade), emp.uf].filter(Boolean).join(' – ') + (emp.cep ? ' · CEP ' + emp.cep : '')],
    ['Responsável', resp ? [resp.nome, resp.cargo].filter(x => !vazio(x)).join(', ') : null],
    ['Telefone', resp ? resp.telefone : null]
  ], [120, '*']);
  // ── 5 · localização ─────────────────────────────────────────────────────
  calar(true);   // S166: a localização fica só no relatório
  sec('5', T.localizacao || 'LOCALIZAÇÃO DO EQUIPAMENTO');
  par(txt(M.localizacao, { local: V.localizacao ? ', em ' + String(V.localizacao).replace(/[.\s]+$/, '') : '',
    coordenadas: V.latitude != null ? ', nas coordenadas ' + fmt(V.latitude, 6) + ', ' + fmt(V.longitude, 6) : '',
    ambiente: (M.ambiente || {})[I.ambiente] || 'de ambiente não informado' }));
  fotos('localizacao');

  // ── 6 · o equipamento ───────────────────────────────────────────────────
  calar(false);
  sec(nS('6'), T.equipamento || 'IDENTIFICAÇÃO DO EQUIPAMENTO');
  sub(nS('6.1'), T.vaso || 'Identificação do vaso de pressão');
  const funcao = V.funcao ? String(V.funcao).toLowerCase().replace(/^(um|uma) /, '') : null;
  const qVaso = quadro + 1;
  // S148 · item 91: a placa com três respostas (com placa indelével, ilegível ou não indelével, sem placa)
  const placa = V.placa_situacao || (V.sem_placa ? 'sem' : 'indelevel');
  const introIlegivel = M.vaso_intro_placa_ilegivel || (M.vaso_intro_sem_placa ? M.vaso_intro_sem_placa.replace('não possui placa de identificação, exigida pelo',
    'possui placa de identificação ilegível ou não indelével, em desacordo com o') : null);
  par(txt(placa === 'sem' && M.vaso_intro_sem_placa ? M.vaso_intro_sem_placa : placa === 'ilegivel' && introIlegivel ? introIlegivel : M.vaso_intro, { serie: V.numero_serie || 'não informado',
    fabricante: (CD && CDF.fabricante) || V.fabricante || 'fabricante não identificado', funcao: funcao ? ' e funciona como ' + funcao : '', quadro: qVaso }));
  const volume = (R.volume_m3 != null ? Number(R.volume_m3) : cams.reduce((a, k) => a + (Number(k.volume_m3) || 0), 0) || null);
  // S143 · item 78: "Tampos: 2, elípticos 2:1" e "Costado: cilíndrico" no lugar das siglas soltas
  const ativos = (V.componentes || []).filter(c => c.ativo !== false).sort(ordemMedicao(V));   // S148 · item 85
  // S178 · issue 223 (Bruno, 19/11): os tampos só pelo tipo ("Elíptico 2:1"; tipos diferentes: "Elíptico 2:1 / Torisférico"), sem a quantidade
  const TAMPO_TIPO = { eliptico: 'Elíptico 2:1', torisferico: 'Torisférico', hemisferico: 'Hemisférico', plano: 'Plano', plano_nervurado: 'Plano com nervuras' };
  const tampos = ativos.filter(c => TAMPO_TIPO[c.tipo]);
  const tamposTxt = tampos.length ? [...new Set(tampos.map(c => c.tipo))].map(t => TAMPO_TIPO[t]).join(' / ') : null;
  const costadoTxt = [ativos.some(c => c.tipo === 'costado') ? 'Cilíndrico' : null, ativos.some(c => c.tipo === 'conico') ? 'cônico' : null].filter(Boolean).join(' e ');
  const costadoTxtM = maiuscula(costadoTxt) || null;
  const janelas = ativos.filter(c => c.tipo === 'janela').length;
  const codigo = V.sem_codigo_construcao ? 'Sem código de construção' : V.codigo_construcao ? V.codigo_construcao + (V.codigo_edicao ? ' / ' + V.codigo_edicao : '') : 'ASME VIII Div. 1 – adotado';
  const linhas1 = [['Fabricante', V.fabricante], ['TAG', V.tag], ['Número TAP', numeroTap], ['Função', maiuscula(V.funcao)], ['Nº de série', V.numero_serie], ['Modelo', V.modelo], ['Ano de fabricação', V.ano_fabricacao],
    ['Código de construção', codigo], ['Posição', maiuscula(POSICAO[V.posicao] || V.posicao)], ['Tampos', tamposTxt], ['Costado', costadoTxtM], ['Janelas de visita', janelas || null],
    ['Volume', litros(volume)]];
  if (cams.length <= 1) {
    const k = cams[0] || {};
    linhas1.push(['Fluido', maiuscula(k.fluido)], ['Classe do fluido', k.classe_fluido], ['Pressão máxima de operação', k.p_operacao_max_mpa != null ? bar(k.p_operacao_max_mpa) : null],
      ['PMTA de plaqueta', (k.pmta_plaqueta_mpa != null ? k.pmta_plaqueta_mpa : V.pmta_plaqueta_mpa) != null ? bar(k.pmta_plaqueta_mpa != null ? k.pmta_plaqueta_mpa : V.pmta_plaqueta_mpa) : null],
      ['PTH de plaqueta', (k.pth_mpa != null ? k.pth_mpa : V.pth_mpa) != null ? bar(k.pth_mpa != null ? k.pth_mpa : V.pth_mpa) : null]);
  }
  linhas1.push(['PMTA adotada nesta inspeção', pmtaVaso != null ? bar(pmtaVaso) : null], ['Grupo de potencial de risco', R.grupo != null ? String(R.grupo) : null], ['Categoria (NR-13)', R.categoria]);
  // S325: a caldeira, com o quadro do modelo de 2026 (a ficha da caldeira, 481)
  if (CD) linhas1.splice(0, linhas1.length, ['Local de instalação', V.localizacao], ['Posição', maiuscula(POSICAO[V.posicao] || V.posicao)],
    ['Fabricante', CDF.fabricante || V.fabricante], ['TAG', V.tag], ['Número TAP', numeroTap], ['Nº de série', CDF.numero_serie || V.numero_serie],
    ['Tipo', { flamotubular: 'Flamotubular', aquatubular: 'Aquatubular', mista: 'Mista' }[CDF.tipo_caldeira] || null],
    ['Código de construção', CDF.codigo_construcao || 'ASME Seção I – adotado'], ['Ano de fabricação', CDF.ano_fabricacao || V.ano_fabricacao],
    ['Pressão máxima de operação', CDF.p_operacao_max_mpa != null ? bar(CDF.p_operacao_max_mpa) : null],
    ['Pressão de teste', CDF.pressao_teste_mpa != null ? bar(CDF.pressao_teste_mpa) : null], ['PMTA (ficha)', CDF.pmta_mpa != null ? bar(CDF.pmta_mpa) : null],
    ['PMTA adotada nesta inspeção', pmtaVaso != null ? bar(pmtaVaso) : null], ['Fluido', maiuscula(CDF.fluido)], ['Categoria (NR-13)', R.categoria],
    ['Superfície de aquecimento', CDF.area_troca_m2 != null ? fmt(CDF.area_troca_m2, 1) + ' m²' : null], ['Volume', litros(CDF.volume_m3)],
    ['Produção de vapor', CDF.producao_vapor_kgh != null ? fmt(CDF.producao_vapor_kgh, 0) + ' kg/h' : null], ['Combustível', maiuscula(CDF.combustivel)],
    ['Passes', CDF.passes != null ? String(CDF.passes) : null]);
  tabelaRV(linhas1, [170, '*'], 'Descrição do equipamento');
  if (cams.length > 1 && !CD) tabela(['Câmara', 'Fluido', 'Classe', 'Operação', 'Volume', 'PMTA de plaqueta', 'PTH'],
    cams.map(k => [k.nome, maiuscula(k.fluido), k.classe_fluido, bar(k.p_operacao_max_mpa), litros(k.volume_m3) || '—', bar(k.pmta_plaqueta_mpa), bar(k.pth_mpa)]), null, 'Câmaras do vaso');
  // S143 · item 65: as placas numa figura só ("Detalhamento das plaquetas de identificação"), e o texto cita o número dela
  const placas = LUG.filter(l => l.secao === 'plaqueta').map(fotoDoLugar).filter(Boolean)
    .concat((d.fotos || []).filter(f => f.secao === 'plaqueta' && !deLugar(f) && img[f.path])).map(f => img[f.path]);
  const blocoPlacas = [];
  const nPlaca = placas.length ? figura(placas, T.fig_placas || 'Detalhamento das plaquetas de identificação', blocoPlacas) : null;
  // S178 · issue 223: o vaso sem laudo anterior conferido e com o prontuário a reconstituir não tem "documentos anteriores": o texto
  // "vaso_fonte_sem_doc" (proposta s210); antes de o PLH aprovar, a frase de hoje sem esse trecho (que não seria verdade)
  const fonteTxt = !semDocAnterior(d) ? M.vaso_fonte : M.vaso_fonte_sem_doc || String(M.vaso_fonte || '').replace(/,\s*nos documentos anteriores\s*(e|,)/, ' $1').replace(/\s+e\s+e\s+/, ' e ');
  par(txt(fonteTxt, { figura: nPlaca ? ' (Figura ' + nPlaca + ')' : '', quadro: qVaso }));
  C.push(...blocoPlacas);
  LUG.filter(l => l.secao === 'plaqueta' && !fotoDoLugar(l) && String(SEMAC[l.lugar] || '').trim() && !MESMA_FOTO.test(SEMAC[l.lugar]))   // S149 · item 82: a mesma foto serve para as duas
    .forEach(l => par(presos(l.rotulo) + ': sem foto (' + String(SEMAC[l.lugar]).trim().replace(/[.\s]+$/, '') + ').', { style: 'legenda' }));
  sub(nS('6.2'), T.acessorios || 'Identificação dos acessórios do vaso de pressão');
  const acs = d.acessorios || [];
  const nBombas = CD ? Number(CDK.bombas != null ? CDK.bombas : CDF.bombas_alimentacao) || 0 : 0;   // S325: as bombas de alimentação da caldeira
  if (!acs.length && !nBombas) par(M.acessorios_nenhum);
  else {
    par(M.acessorios_intro);
    lista(acs.map(a => {
      const p = [TIPOS_ACESS[a.tipo] || a.tipo, a.tag ? a.tag : null].filter(Boolean).join(' ');
      // S141 · itens 32 e 48: o lacre é o colocado na aferição; "Não há" não é marca nem modelo
      // S188 · issue 327 (Bruno, 04/12): a aferição reprovada não é lacrada — o acessório sai sem lacre
      const nh = x => vazio(x) ? null : x, lacre = a.afericao && a.afericao.resultado === 'reprovado' ? null : (a.afericao && a.afericao.lacre_colocado) || a.lacre_num;
      // S144 · item 72: o acessório não tem "modelo"; o manômetro sai com a escala (a da aferição; sem ela, a anotada em campo)
      const f = a.afericao || {}, ehMed = a.tipo === 'manometro' || a.tipo === 'manovacuometro';
      const escala = ehMed ? (f.faixa_fim != null ? 'escala de ' + fmt(f.faixa_ini || 0, 0) + ' a ' + fmt(f.faixa_fim, 0) + ' ' + String(f.unidade || 'bar').replace('kgf/cm2', 'kgf/cm²')
        : (nh(a.escala) ? 'escala ' + String(a.escala).replace(/^escala\s*/i, '') : null)) : null;
      const det = [nh(a.marca) ? 'marca ' + a.marca : null, nh(a.numero_serie) ? 'nº de série ' + a.numero_serie : null, escala,   // S178 · issue 216
        a.pressao_ajuste_mpa != null ? (a.tipo === 'disco_ruptura' ? 'ruptura ' : 'pressão de abertura (plaqueta) ') + bar(a.pressao_ajuste_mpa) : null, a.conexao ? 'conexão ' + a.conexao : null, lacre ? 'lacre nº ' + lacre : null].filter(Boolean).join(', ');
      const sit = { ok: '', substituir: ' — a substituir', ausente: ' — ausente', inoperante: ' — inoperante', retirado: ' — retirado nesta inspeção' }[a.situacao] || '';
      return p + (det ? ': ' + det : '') + sit + ';';
    }).concat(nBombas ? [nBombas + (nBombas === 1 ? ' bomba de alimentação;' : ' bombas de alimentação;')] : []), true);   // S325
  }
  // S143 · item 78 (6.2): uma figura por acessório, com as fotos dele lado a lado e a legenda do que mostram
  const fotosAc = (d.fotos || []).filter(f => f.secao === 'acessorios' && img[f.path] && !/^afer:/.test(f.item || ''));   // S144 · item 69: a foto da aferição vai no 7.5/7.6
  const grupos = [];
  fotosAc.forEach(f => { const g = grupos.find(x => x.item === (f.item || f.id)); if (g) g.fs.push(f); else grupos.push({ item: f.item || f.id, fs: [f] }); });
  grupos.forEach(g => {
    const a = acs.find(x => x.id === g.item);
    const nome = a ? [TIPOS_ACESS[a.tipo] || a.tipo, a.tag].filter(Boolean).join(' ') : (g.fs[0].legenda || (CD ? 'Acessório da caldeira' : 'Acessório do vaso'));
    figura(g.fs.map(f => img[f.path]), nome);
  });

  // ── 7 · o escopo e os exames ────────────────────────────────────────────
  calar(true);   // S166: o escopo, o exame visual e a boroscopia ficam só no relatório
  sec('7', T.escopo || 'ESCOPO DA INSPEÇÃO');
  par(txt(M.escopo, { periodo: ini === fim ? 'em ' + dataBR(ini) : 'de ' + dataBR(ini) + ' a ' + dataBR(fim) }));
  const B = d.boroscopia || {}, TE = d.teste || {};
  // S141 · item 61 (decisão do Bruno, 10/11): feito, o título é o tipo do teste; não feito, "Teste Hidrostático", como no modelo
  const TIT_TESTE = { hidrostatico: 'Teste Hidrostático', pneumatico: 'Teste Pneumático', hidropneumatico: 'Teste Hidropneumático', caldeira: T.teste || 'Teste de pressão' };
  const tituloTeste = TE.realizado && TIT_TESTE[TE.tipo] ? TIT_TESTE[TE.tipo] : CD ? (T.teste || 'Teste de pressão') : 'Teste Hidrostático';
  const tituloValv = T.valvula || 'Aferição da válvula de segurança';
  // S143 · item 73: a lista só com o número e o nome (o motivo de não fazer fica na própria seção)
  if (CD) lista(['7.1 ' + T.visual + ';', '7.2 ' + T.interno + ';', '7.3 ' + T.alimentacao + ';', '7.4 ' + T.ultrassom + ';', '7.5 ' + tituloTeste + ';',
    '7.6 ' + T.manometro + ';', '7.7 ' + tituloValv + '.']); else
  lista(['7.1 ' + (T.visual || 'Exame visual externo') + ';', '7.2 ' + (T.boroscopia || 'Inspeção interna por boroscopia') + ';',
    '7.3 ' + (T.ultrassom || 'Medição de espessura por ultrassom') + ';', '7.4 ' + tituloTeste + ';',
    '7.5 ' + (T.manometro || 'Aferição do manômetro') + ';', '7.6 ' + tituloValv + '.']);
  // 7.1 visual · S143 · item 66: o resultado sai só da integridade do vaso (costado, tampos, conexões, base); o aterramento não conta
  sub('7.1', T.visual || 'Exame visual externo');
  const vis = d.visual || [];
  const foraIntegridade = x => /aterramento/i.test(x.item || '');
  const nc = vis.filter(x => x.conforme === false && !foraIntegridade(x)), ncFora = vis.filter(x => x.conforme === false && foraIntegridade(x));
  par(M.visual_intro);
  lista(vis.map(x => x.conforme === false ? txt(M.visual_nc, { item: x.item, anomalia: String(x.anomalia || 'anomalia registrada').replace(/[;.\s]+$/, '') })
    : x.conforme === true ? ((M.visual_ok || {})[x.item] || txt(M.visual_ok_outro, { item: x.item })) : x.item + ': não avaliado;'));
  par(comResultado(M.visual_conclusao, {}, nc.length ? 'nc' : 'ok'));
  if (ncFora.length && M.visual_fora_integridade) par(txt(M.visual_fora_integridade, { itens: eLista(ncFora.map(x => String(x.item).toLowerCase())) }));
  fotosLugares(LUG.filter(l => l.secao === 'geral'));   // os detalhes do vaso (tampos, conexões, base), logo depois da lista (S154: a da medição vai no 7.3)
  fotos('visual');
  fotos('geral', null, f => !deLugar(f) && !/^cald:/.test(f.item || ''));   // S325: as do exame interno da caldeira vão no 7.2
  // S325: na caldeira, 7.2 inspeção interna e 7.3 sistema de alimentação / controle de nível (a tela "Caldeira" do celular, 482)
  const alimRes = !CD ? null : (CDK.alarme === 'falhou' || CDK.alarme === 'nao_tem' || CDK.rearme === 'falhou') ? 'nc'
    : (CDK.alarme === 'funcionou' && CDK.rearme === 'funcionou') ? 'ok' : null;
  if (CD) {
    sub('7.2', T.interno);
    if (CDK.interno === 'feito') par(txt(M.interno_feito, { texto: String(CDK.interno_texto || '').trim() }));
    else par(txt(M.interno_nao, { motivo: String(CDK.interno_motivo || 'não informado').trim() }));
    fotos('geral', T.interno, f => f.item === 'cald:interno');   // as fotos do exame interno (482)
    sub('7.3', T.alimentacao);
    const nb = nBombas ? (nBombas === 1 ? 'uma bomba' : nBombas + ' bombas') : null;
    if (nb) par(txt(M.alim_bombas, { bombas: nb }));
    const ROT = { funcionou: 'funcionou', falhou: 'falhou', nao_feito: 'não foi feito', nao_tem: 'a caldeira não tem alarme' };
    if (CDK.rearme === 'funcionou') par(M.alim_rearme_ok);
    else if (CDK.rearme) par('Teste de rearme da bomba: ' + ROT[CDK.rearme] + (CDK.rearme_obs ? '. Observação: ' + String(CDK.rearme_obs).trim().replace(/[.\s]+$/, '') : '') + '.');
    if (CDK.alarme === 'funcionou') par(M.alim_alarme_ok);
    else if (CDK.alarme) par('Teste do alarme de abastecimento insuficiente: ' + ROT[CDK.alarme] + (CDK.alarme_obs ? '. Observação: ' + String(CDK.alarme_obs).trim().replace(/[.\s]+$/, '') : '') + '.');
    if (alimRes) par(comResultado(M.alim_conclusao, {}, alimRes));
  } else {
  // 7.2 boroscopia
  sub('7.2', T.boroscopia || 'Inspeção interna por boroscopia');
  const boroSubst = m => /fluido|conex|opera|substitu/i.test(m || '');
  if (B.realizada) par(comResultado(B.resultado === 'com_anomalia' ? M.boro_anomalia : M.boro_ok, { anomalia: B.anomalia || 'anomalia registrada' }, B.resultado === 'com_anomalia' ? 'nc' : 'ok'));
  else if (caso(B.caso, B.caso_campos)) parCaso(caso(B.caso, B.caso_campos));   // S146 · item 79 (B1–B6)
  else { par(txt(M.boro_nao, { motivo: B.motivo_nao || 'não informado' })); if (boroSubst(B.motivo_nao)) par(M.boro_substituida); }
  fotos('boroscopia');
  }
  // 7.3 ultrassom
  calar(false);   // S166: no Prontuário, a seção 6
  if (PRT) sec(nS('7.3'), String(T.ultrassom || 'Medição de espessura por ultrassom').toUpperCase()); else
  sub(nS('7.3'), T.ultrassom || 'Medição de espessura por ultrassom');
  const med = d.medidor || {};
  const leit = d.leituras || [], comps = ativos;
  const comLeitura = comps.filter(c => leit.some(l => l.componente_id === c.id));
  const siglasMapa = comLeitura.map(siglaComp).filter(Boolean);
  // S151 · issue 7: com a imagem guardada (3D ou desenho próprio), é ela que sai; sem ela (laudo antigo, vaso fora do padrão, aparelho sem 3D), o desenho 2D
  const imgMapa = I.mapa && I.mapa.modo !== '2d' && I.mapa.path && img[I.mapa.path] ? img[I.mapa.path] : null;
  const qUS = quadro + 1, fMapa = siglasMapa.length || imgMapa ? fig + 1 : null;
  par(txt(M.ultrassom_intro, { medidor: [med.marca, med.modelo].filter(Boolean).join(' ') || med.descricao || '—', serie: med.numero_serie || '—',
    certificado: med.certificado_num || '—', laboratorio: med.laboratorio ? ', ' + med.laboratorio : '', validade: dataBR(med.validade), quadro: qUS }));
  // S178 · issue 223 (Bruno, 19/11): o parágrafo das siglas da figura do mapa não sai mais (a figura e o quadro já trazem os nomes)
  const linhasUS = [];
  let maisDe4 = false;   // S177 · issue 74, item 4: ponto com 5 leituras ou mais
  comLeitura.forEach(c => {
    const ls = leit.filter(l => l.componente_id === c.id);
    const pontos = [...new Set(ls.map(l => l.ponto))].sort((a, b) => a - b);
    pontos.forEach((p, k) => {
      const vs = ls.filter(l => l.ponto === p).sort((a, b) => a.leitura - b.leitura).map(l => Number(l.valor_mm));
      // S177 · issue 74, item 4: o quadro tem 4 colunas de leitura e a "Mínima" olha todas; com 5 ou mais, a 4ª coluna diz quantas
      // ficaram de fora ("+N") e uma nota explica, para a mínima nunca parecer não estar entre as leituras
      const extra = vs.length > 4 ? vs.length - 3 : 0; if (extra) maisDe4 = true;
      linhasUS.push([k === 0 ? { text: presos(nomeComp(c)), style: 'td', rowSpan: pontos.length } : {}, String(p)]
        .concat([0, 1, 2, 3].map(i => extra && i === 3 ? '+' + extra : vs[i] != null ? fmt(vs[i], 2) : ''))
        .concat([{ text: fmt(Math.min(...vs), 2), style: 'td', bold: true }]));
    });
  });
  if (linhasUS.length) tabela(['Componente', 'Ponto', 'Leitura 1', 'Leitura 2', 'Leitura 3', 'Leitura 4', 'Mínima'], linhasUS, ['*', 38, 54, 54, 54, 54, 52], 'Medição de espessura (mm)');
  if (maisDe4) C.push({ text: '"+N" na coluna Leitura 4: o ponto teve mais leituras, que não cabem no quadro; a mínima considera todas as leituras do ponto.', style: 'nota', margin: [0, 2, 0, 6] });
  if (fMapa) { fig++; C.push({ stack: [imgMapa ? { image: imgMapa, fit: [500, 392], alignment: 'center' } : { svg: mapaSvg(V.posicao, siglasMapa), alignment: 'center', width: V.posicao === 'vertical' ? 240 : 380 },
    { text: 'Figura ' + fMapa + ' – ' + presos(T.fig_mapa || 'Representação dos pontos no mapa de medição') + '.', style: 'legenda' }], margin: [0, 4, 0, 10], unbreakable: true }); }
  const semL = I.ultrassom_sem_leitura || {};
  comps.filter(c => (semL[c.id] || '').trim()).forEach(c => par(txt(M.ultrassom_nao_medido, { componente: nomeComp(c), motivo: semL[c.id] })));
  const ES = espessuras(d);
  ES.forEach(x => { x.nome = nomeComp(compDe(x.id)) || x.nome; });
  if (ES.length) {
    tabela(['Componente', 'Mínima medida', 'Mínima requerida', 'Anterior', 'Taxa de perda'],
      ES.map(x => [x.nome, fmt(x.atual, 2) + ' mm', fmt(x.req, 2) + ' mm', x.ant != null ? fmt(x.ant, 2) + ' mm (' + dataBR(x.dataAnt) + ')' : '—',
        x.taxa != null ? fmt(x.taxa, 3) + ' mm/ano' : x.semPerda ? 'sem perda mensurável' : '—']), ['*', 62, 66, 108, 88], 'Espessuras: medida, requerida e anterior');
    // S143 · item 78 (7.3): a frase final sai da perda (nunca fixa): perda que esgota a espessura antes do prazo do exame interno é "perda significativa"
    const comAnt = ES.filter(x => x.ant != null), fonte = comAnt.length ? comAnt[0].fonte + (comAnt[0].dataAnt ? ' de ' + dataBR(comAnt[0].dataAnt) : '') : null;
    const prazoRef = Number(R.prazo_interno_anos || R.prazo_externo_anos) || null;
    const signif = comAnt.filter(x => x.taxa != null && x.atual != null && x.req != null && (x.taxa > 0) && ((x.atual - x.req) / x.taxa < (prazoRef || 0)))
      .sort((a, b) => b.taxa - a.taxa);
    if (!comAnt.length) par(M.ultrassom_sem_anterior);
    else if (signif.length) par(txt(M.ultrassom_perda, { fonte, taxa: fmt(signif[0].taxa, 3), componente: signif[0].nome }));
    else par(txt(M.ultrassom_sem_perda, { fonte }));
    const abaixo = ES.filter(x => x.abaixo).map(x => x.nome);
    // S178 · issue 223: a conclusão da medição — o texto conforme ou não conforme dos Textos do laudo (proposta s210), ou o que quem
    // revisou ajustou nesta inspeção (inspecoes.textos_ajustes); sem o texto aprovado, o de antes (só o aviso das espessuras abaixo)
    const ajUS = String(((I.textos_ajustes || {}).ultrassom_conclusao) || '').trim();
    if (ajUS) par(ajUS, abaixo.length ? { bold: true } : undefined);
    else if (abaixo.length) par(txt(M.ultrassom_conclusao_nc || M.ultrassom_abaixo, { componentes: eLista(abaixo) }), { bold: true });
    else if (M.ultrassom_conclusao_ok && !signif.length) par(M.ultrassom_conclusao_ok);
  }
  // S154 · issue 9 (430): a foto da medição de espessura (lugar próprio; sem ela, o motivo); as outras fotos da seção, como antes
  fotosLugares(LUG.filter(l => l.secao === 'componentes'));
  fotos('componentes', T.fig_medicao || 'Medição de espessura', f => !deLugar(f));
  // 7.4 teste
  if (PRT) sec(nS('7.4'), tituloTeste.toUpperCase()); else   // S166: no Prontuário, a seção 7
  sub(nS('7.4'), tituloTeste);
  const visOk = !nc.length && vis.some(x => x.conforme === true);
  const abaixoAlgum = ES.some(x => x.abaixo);
  if (TE.realizado) par(comResultado(TE.resultado === 'reprovado' ? M.teste_reprovado : M.teste_ok, { tipo: TIPOS_TESTE[TE.tipo] || TE.tipo || 'de pressão', pressao: bar(TE.pressao_mpa),
    duracao: TE.duracao_min ? ', durante ' + fmt(TE.duracao_min, 0) + ' minutos' : '', anomalia: TE.anomalia || 'anomalia registrada' }, TE.resultado === 'reprovado' ? 'nc' : 'ok'));
  else if (M.teste_nao_cond && visOk && !abaixoAlgum) {
    // S143 · item 78 (7.4): a justificativa no jeito do modelo, só com o que é verdade para este vaso
    const K4 = M.teste_cond || {};
    const temAnt = ES.some(x => x.ant != null);
    const conds = [K4.visual, temAnt ? K4.espessura_sem_perda : K4.espessura_acima, I.ambiente === 'fechado' ? K4.coberto : null,
      TE.th_fabricacao_comprovado ? txt(K4.th, { comprovacao: String(TE.th_comprovacao || 'documento do fabricante').toLowerCase() }) : null].filter(Boolean);
    par(txt(M.teste_nao_cond, { condicoes: eLista(conds) }));
  } else par(txt(M.teste_nao, { motivo: TE.motivo_nao || 'não informado' }));
  if (CD) { /* S325: o teste hidrostático de fabricação é regra do vaso (13.5.4.3) */ }
  else if (!TE.realizado && TE.th_fabricacao_comprovado && !(M.teste_nao_cond && visOk && !abaixoAlgum)) par(txt(M.th_comprovado, { comprovacao: TE.th_comprovacao || 'documento do fabricante' }));
  else if (TE.realizado && TE.th_fabricacao_comprovado) par(txt(M.th_comprovado, { comprovacao: TE.th_comprovacao || 'documento do fabricante' }));
  else if (!TE.th_fabricacao_comprovado && !(TE.realizado && TE.tipo === 'hidrostatico' && TE.resultado !== 'reprovado')) {
    const ano = Number(V.ano_fabricacao) || null;
    par(!ano ? M.th_ano_desconhecido : ano < 2014 ? M.th_antes_2014 : M.th_depois_2014);
  }
  // S161 · issue 16: a foto no 7.4, no meio, com cerca de metade da largura da página. Teste feito: a foto do teste ("Teste hidrostático",
  // o tipo usado). Não feito: a foto da seção do teste, se o inspetor tirou; sem ela, a da capa, como "Estado geral do vaso de pressão"
  const FOTO_74 = [250, 330];
  const fTeste = (d.fotos || []).filter(f => f.secao === 'teste' && img[f.path]);
  if (TE.realizado && fTeste.length) {
    const leg = 'Teste ' + (TIPOS_TESTE[TE.tipo] || 'de pressão');
    if (fTeste.length === 1) figura([img[fTeste[0].path]], leg, null, FOTO_74);
    else pares(fTeste.map(f => ({ stack: [{ image: img[f.path], fit: [235, 175], alignment: 'center' }, { text: 'Figura ' + (++fig) + ' – ' + presos(leg) + '.', style: 'legenda' }] })));
  } else if (!TE.realizado) {
    // S175 · issue 32: a foto escolhida na revisão; sem ela, a do teste ou a da capa
    const fGeral = (d.fotos || []).find(f => f.estado_geral && !f.fora_laudo && img[f.path]) || fTeste[0] || (d.fotos || []).find(f => f.secao === 'capa' && img[f.path]);
    if (fGeral) figura([img[fGeral.path]], T.fig_estado_geral || 'Estado geral do vaso de pressão', null, FOTO_74);
  }
  calar(true);   // S166: as aferições ficam no relatório e nos certificados (o Prontuário cita os certificados nos anexos)
  // 7.5 e 7.6 aferições (S143 · itens 69, 74 e 75: "aferição", nunca "calibração", para o que a empresa faz)
  const presentes = a => ['ausente', 'retirado'].indexOf(a.situacao) < 0;
  const unidadeTxt = (v, un) => v == null ? '—' : fmt(v, 2) + ' ' + String(un || 'bar').replace('kgf/cm2', 'kgf/cm²');
  const numsTxt = (xs, un) => eLista(xs.map(x => fmt(x, 2))) + ' ' + String(un || 'bar').replace('kgf/cm2', 'kgf/cm²');
  // o padrão: marca (sem repetir a descrição), laboratório e certificado
  const padraoVars = pz => ({ padrao_marca: !vazio(pz.marca) ? ' da marca ' + pz.marca : '',
    laboratorio: pz.laboratorio ? (/^laborat/i.test(pz.laboratorio) ? ' pelo ' + pz.laboratorio.replace(/^Laborat/, 'laborat') : ' pelo laboratório ' + pz.laboratorio) + ',' : '',
    certificado: pz.certificado_num || '—' });
  // S178 · issue 226: a bancada pela marca do cadastro de instrumentos ("da marca X, modelo Y"); sem marca nem modelo, nada
  const bancadaTxt = bz => { const mc = !vazio(bz.marca) ? bz.marca : null, md = !vazio(bz.modelo) ? bz.modelo : null;
    return mc ? ' da marca ' + mc + (md ? ', modelo ' + md + ',' : '') : md ? ' (modelo ' + md + ')' : ''; };
  const conc = { man: [], valv: [] }, K = M.conc || {};
  // S144 · item 69: a foto da aferição (tirada no celular, no lugar próprio do acessório) entra como figura
  // S149 · item 83: as 3 fotos com nome — a bancada montada em cima, larga; o padrão e o instrumento em teste lado a lado embaixo
  const fotoAfer = (a, legenda) => {
    const doLugar = k => (d.fotos || []).find(f => f.secao === 'acessorios' && f.item === 'afer:' + a.id + ':' + k && img[f.path]);
    const ban = doLugar('bancada'), baixo = [doLugar('padrao'), doLugar('instrumento')].filter(Boolean);
    const soltas = (d.fotos || []).filter(f => f.secao === 'acessorios' && f.item === 'afer:' + a.id && img[f.path]);   // as de antes do S149
    if (!ban && !baixo.length) { if (soltas.length) figura(soltas.map(f => img[f.path]), legenda); return; }
    const n = ++fig, st = [];
    // S161 · issue 17: a de cima com a largura das duas de baixo somadas, bordas alinhadas, o bloco no meio (~2/3 da página)
    if (ban) st.push(...grade1mais2(img[ban.path], baixo.map(f => img[f.path])).stack);
    else st.push({ columns: baixo.map(f => ({ image: img[f.path], fit: [235, 175], alignment: 'center' })), columnGap: 10, margin: [0, 2, 0, 2] });
    st.push({ text: 'Figura ' + n + ' – ' + presos(legenda) + '.', style: 'legenda' });
    C.push({ stack: st, margin: [0, 4, 0, 10], unbreakable: true });
  };
  sub(nS('7.5'), T.manometro || 'Aferição do manômetro');
  const mans = acs.filter(a => (a.tipo === 'manometro' || a.tipo === 'manovacuometro') && (presentes(a) || (a.situacao === 'ausente' && PR[a.afericao_caso])));   // S146: M3–M5
  if (!mans.length) { par(M.manometro_nenhum); conc.man.push(K.man_nenhum); }
  mans.forEach(a => {
    const f = a.afericao, tipoNome = a.tipo === 'manovacuometro' ? 'manovacuômetro' : 'manômetro';
    const e1m = f && f.leituras && f.leituras.etapa1 && f.leituras.etapa1.ok === false;   // S150 · item 81: reprovado na etapa 1
    if (e1m && f.resultado === 'reprovado') {
      par(comResultado('O ' + tipoNome + (!vazio(a.marca) ? ' da marca ' + a.marca : '') + ' foi reprovado na etapa 1 da aferição (inspeção visual e funcional): '
        + [].concat(f.leituras.etapa1.defeitos || []).concat(f.leituras.etapa1.obs ? [f.leituras.etapa1.obs] : []).join('; ').toLowerCase()
        + '. A comparação com o padrão (etapa 2) não se aplica. O instrumento deve ser substituído por outro em condições e aferido (NR-13, item 13.3.6). Classificado como: {{resultado}}. Relatório de aferição nº ' + (f.codigo || 'a numerar') + ', no pacote deste relatório.', {}, 'nc'));
      fotoAfer(a, 'Aferição do ' + tipoNome);
      conc.man.push(K.man_nc);
    } else if (f && (f.resultado === 'aprovado' || f.resultado === 'reprovado')) {
      const pz = f.padrao || {}, bz = f.bancada || {}, esc = (f.leituras || {}).escala || {};
      const escala = f.faixa_fim != null ? ', com escala de ' + fmt(f.faixa_ini || 0, 0) + ' a ' + fmt(f.faixa_fim, 0) + ' ' + String(f.unidade || 'bar').replace('kgf/cm2', 'kgf/cm²') : (a.escala ? ', com escala ' + a.escala : '');
      const pontos = Array.isArray((f.leituras || {}).pontos) ? f.leituras.pontos.length : (esc.graduacoes || null);
      const ident = [!vazio(a.marca) ? 'da marca ' + a.marca : null, escala ? escala.replace(/^, /, '') : null].filter(Boolean);
      par(comResultado(f.resultado === 'aprovado' ? M.manometro_feito : M.manometro_reprovado, Object.assign({ tipo: tipoNome, ident: ident.length ? ', ' + ident.join(', ') + ',' : '',
        bancada: bancadaTxt(bz), pontos: pontos ? ' em ' + pontos + ' pontos da escala,' : '', lacre: f.lacre_colocado && f.resultado === 'aprovado' ? txt(M.manometro_lacre, { lacre: f.lacre_colocado }) : '',
        codigo: f.codigo || 'a numerar' }, padraoVars(pz)), f.resultado === 'aprovado' ? 'ok' : 'nc'));
      fotoAfer(a, 'Aferição do ' + tipoNome);
      conc.man.push(f.resultado === 'aprovado' ? K.man_ok : K.man_nc);
    } else if (caso(a.afericao_caso, a.caso_campos, a.tipo)) { const x = caso(a.afericao_caso, a.caso_campos, a.tipo); parCaso(x); conc.man.push(x.conc); }   // S146 · item 79
    else { par(txt(M.manometro_nao, { acessorio: !vazio(a.marca) ? a.marca : '', motivo: a.afericao_motivo || 'não informado' }).replace(/ {2,}/g, ' ')); conc.man.push(txt(K.man_nao, { motivo: a.afericao_motivo || 'motivo não informado' })); }
  });
  sub(nS('7.6'), tituloValv);
  const valvs = acs.filter(a => ['valvula_seguranca', 'valvula_alivio', 'quebra_vacuo', 'disco_ruptura'].indexOf(a.tipo) >= 0 && (presentes(a) || (a.situacao === 'ausente' && PR[a.afericao_caso])));   // S146: o disco, V4 e Q2
  if (!valvs.length) { par(M.valvula_nenhuma); conc.valv.push(K.valv_nenhuma); }
  valvs.forEach(a => {
    const f = a.afericao, tipoNome = (TIPOS_ACESS[a.tipo] || 'Válvula de segurança').toLowerCase();
    const kc = CD ? { pmta_adotada_mpa: pmtaVaso } : rcams.find(k => k.camara_id === a.camara_id) || rcams[0] || {};
    // S325 · CA-D5: a válvula da caldeira calibrada por terceiro ou sem calibração válida (a 7.7 própria; sem certificado V)
    const oc = CD ? (CDK.valvulas || {})[a.id] || {} : {};
    if (oc.opcao === 'terceiro' || oc.opcao === 'sem') {
      const ok = oc.opcao === 'terceiro' && terceiroValida(oc, CD.data_inspecao, pmtaVaso);
      const k = oc.opcao === 'sem' ? 'valvula_sem' : ok ? 'valvula_terceiro_valida' : 'valvula_terceiro_invalida';
      const ident = [!vazio(a.marca) ? 'da marca ' + a.marca : null, !vazio(a.numero_serie) ? 'nº de série ' + a.numero_serie : null, a.conexao ? 'com conexão ' + a.conexao : null].filter(Boolean);
      par(txt(M[k], { tipo: tipoNome, ident: ident.length ? ', ' + ident.join(', ') + ',' : '', empresa: oc.empresa || '—', certificado: oc.certificado || '—',
        data: dataBR(oc.data_calib), validade: dataBR(oc.validade), abertura: oc.abertura_mpa != null ? bar(oc.abertura_mpa) : '—', lacre: oc.lacre || '—',
        pmta: bar(pmtaVaso), motivo: String(oc.motivo || 'não informado').replace(/[.\s]+$/, '') }));
      conc.valv.push(K[k.replace('valvula_', 'valv_')]);
      return;
    }
    if (a.tipo === 'disco_ruptura') {   // S146 · item 79 (T4, D4): vale a pressão do certificado do fabricante
      const pr = a.pressao_ajuste_mpa != null ? Number(a.pressao_ajuste_mpa) : null, pm = kc.pmta_adotada_mpa != null ? Number(kc.pmta_adotada_mpa) : null;
      if (pr == null || pm == null) {   // sem as duas pressões não há comparação: nada de "conforme"
        par('O dispositivo de segurança do vaso é um disco de ruptura' + (pr != null ? ', com pressão de ruptura de ' + bar(pr) + ', segundo o fabricante' : ', sem a pressão de ruptura informada')
          + '; a comparação com a PMTA não foi feita.');
        conc.valv.push('Conforme a seção 7.6, o disco de ruptura não foi comparado com a PMTA;');
        return;
      }
      const x = caso(pr > pm + 1e-9 ? 'D2' : 'D1', null, a.tipo, { pressao: bar(pr), pmta: bar(pm) });
      if (x) { parCaso(x); conc.valv.push(x.conc); }
      else par('O dispositivo de segurança do vaso é um disco de ruptura, com pressão de ruptura de ' + bar(pr) + ', segundo o fabricante.');
      return;
    }
    const e1v = f && f.leituras && f.leituras.etapa1 && f.leituras.etapa1.ok === false;   // S150 · item 81: reprovada na etapa 1
    if (e1v && f.resultado === 'reprovado') {
      par(comResultado('A ' + tipoNome + (!vazio(a.marca) ? ' da marca ' + a.marca : '') + ' foi reprovada na etapa 1 do teste (inspeção visual e funcional): '
        + [].concat(f.leituras.etapa1.defeitos || []).concat(f.leituras.etapa1.obs ? [f.leituras.etapa1.obs] : []).join('; ').toLowerCase()
        + '. O teste em bancada (etapa 2) não se aplica. Deve passar por manutenção ou ser substituída e testada' + (CD ? '' : ' (NR-13, item 13.5.4.9)') + '. Classificada como: {{resultado}}. Certificado nº ' + (f.codigo || 'a numerar') + ', no pacote deste relatório.', {}, 'nc'));
      fotoAfer(a, 'Aferição da ' + tipoNome);
      conc.valv.push(K.valv_nc);
    } else if (f && (f.resultado === 'aprovado' || f.resultado === 'reprovado')) {
      const pz = f.padrao || {}, bz = f.bancada || {}, ab = ((f.leituras || {}).aberturas || []).filter(x => x != null && x !== '').map(Number).filter(x => isFinite(x)),   // S182: o ciclo vazio não vira 0
        asv = ((f.leituras || {}).assentamentos || []).filter(x => x != null && x !== '').map(Number).filter(x => isFinite(x));
      const pmtaBar = kc.pmta_adotada_mpa != null ? Number(kc.pmta_adotada_mpa) * 10 : null, maior = ab.length ? Math.max(...ab) : null;
      // S176 · issue 69: a conta do banco (tf__afericao_adotada, com a folga do arredondamento) vale quando veio; senão, a de sempre
      const acima = f.acima_adotada === true || (maior != null && pmtaBar != null && emBar(maior, f.unidade) > pmtaBar + 1e-6);
      const comAj = t => f.ajuste == null || f.ajuste === '' ? semFrase(t, 'ajuste') : t;   // sem a pressão de ajuste, a frase dela não sai
      const lacre = f.resultado === 'aprovado' ? f.lacre_colocado || a.lacre_num : null;   // S188 · issue 327: reprovada não se lacra
      const ident = [!vazio(a.marca) ? 'da marca ' + a.marca : null, !vazio(a.numero_serie) ? 'nº de série ' + a.numero_serie : null, a.conexao ? 'com conexão ' + a.conexao : null].filter(Boolean);   // S178 · issue 216
      const vars = Object.assign({ tipo: tipoNome, ident: ident.length ? ', ' + ident.join(', ') + ',' : '',
        bancada: bancadaTxt(bz), ajuste: unidadeTxt(f.ajuste, f.unidade), aberturas: ab.length ? numsTxt(ab, f.unidade) : '—', assentamentos: asv.length ? numsTxt(asv, f.unidade) : '—',
        ciclos: ab.length || 1, maior: maior != null ? unidadeTxt(maior, f.unidade) : '—', pmta: pmtaBar != null ? bar(kc.pmta_adotada_mpa) : '—',
        lacre: lacre ? txt(M.valvula_lacre, { lacre }) : '', codigo: f.codigo || 'a numerar' }, padraoVars(pz));
      const um = t => ab.length === 1 ? textoUmCiclo(t) : t;   // S182 · issue 279
      if (f.resultado === 'aprovado') par(comResultado(comAj(um(M.valvula_feita)), vars, 'ok'));
      else par(comResultado(comAj(um(M.valvula_reprovada)), Object.assign(vars, { motivo: acima ? txt(M.valvula_motivo_pmta, vars) : M.valvula_motivo_tolerancia }), 'nc'));
      fotoAfer(a, 'Aferição da ' + tipoNome);
      conc.valv.push(f.resultado === 'aprovado' ? K.valv_ok : K.valv_nc);
    } else if (caso(a.afericao_caso, a.caso_campos, a.tipo)) { const x = caso(a.afericao_caso, a.caso_campos, a.tipo); parCaso(x); conc.valv.push(x.conc); }   // S146 · item 79
    else { par(txt(M.valvula_nao, { acessorio: !vazio(a.marca) ? a.marca : '', motivo: a.afericao_motivo || 'não informado' })); conc.valv.push(txt(K.valv_nao, { motivo: a.afericao_motivo || 'motivo não informado' })); }
  });

  // ── S325 · a seção 8 da caldeira: código, casco (PG-27.2.2), espelhos (PG-46), a PMTA adotada e a categoria (o resultado aprovado, 483) ──
  function pmtaCaldeira() {
    const CL = CDR.calculo || {}, CA = CL.casco || {}, ESP = CL.espelhos || [], f2 = (v, c) => fmt(v, c == null ? 2 : c);
    sec('8', T.pmta || 'PRESSÃO MÁXIMA DE TRABALHO ADMISSÍVEL');
    sub('8.1', T.pmta_codigo || 'Código de construção');
    String(txt(CDF.codigo_construcao ? M.codigo_conhecido : M.codigo_estimado, { tag: V.tag || '—', tap: numeroTap ? ', Número TAP ' + numeroTap : '', codigo: CDF.codigo_construcao || 'ASME Seção I' }))
      .split(/\n\s*\n/).forEach(x => par(x.trim()));
    sub('8.2', T.pmta_casco || 'Cálculo da PMTA para o casco');
    par(M.pmta_casco_intro);
    lista(M.pmta_casco_legenda);
    tabelaRV([['Espessura mínima medida no casco', CA.t_min_mm != null ? f2(CA.t_min_mm) + ' mm' : null], ['Corrosão descontada', f2(CA.corrosao_mm || 0) + ' mm'],
      ['Material', (CL.material || {}).especificacao], ['Diâmetro externo (D)', CA.d_mm != null ? f2(CA.d_mm, 1) + ' mm' : null],
      ['Tensão admissível (S)', CA.s_mpa != null ? f2(CA.s_mpa, 1) + ' MPa' : null], ['Sobre-espessura (C)', f2(CA.c_mm || 0) + ' mm'],
      ['Coeficiente de temperatura (y)', f2(CA.y != null ? CA.y : 0.4, 1)], ['Eficiência de junta (E)', CA.e != null ? f2(CA.e) : null]], [190, '*'], 'Valores para o cálculo da PMTA do casco');
    if (CA.pmta_mpa != null) junto(blocoConta(null, CA.regra || 'ASME I, PG-27.2.2',
      { esq: 'PMTA =', num: '2 · S · E · (t − C)', den: 'D − 2 · y · (t − C)' },
      { esq: 'PMTA =', num: '2 · ' + f2(CA.s_mpa, 1) + ' · ' + f2(CA.e) + ' · (' + f2(CA.t_mm) + ' − ' + f2(CA.c_mm || 0) + ')',
        den: f2(CA.d_mm, 1) + ' − 2 · ' + f2(CA.y != null ? CA.y : 0.4, 1) + ' · (' + f2(CA.t_mm) + ' − ' + f2(CA.c_mm || 0) + ')' },
      'PMTA = ' + f2(CA.pmta_mpa, 3) + ' MPa (' + bar(CA.pmta_mpa) + ')'));
    C.push({ text: 'Conversão de unidades: 1 MPa = 10 bar ≈ 10,2 kgf/cm².', style: 'nota', margin: [0, 0, 0, 8] });
    sub('8.3', T.pmta_espelhos || 'Cálculo da PMTA para os espelhos');
    par(M.pmta_espelhos_intro);
    lista(M.pmta_espelhos_legenda);
    ESP.forEach(e => { if (e.pmta_mpa == null) return;
      junto(blocoConta(e.nome, e.regra || 'ASME I, PG-46', { esq: 'PMTA =', num: 't² · S · C', den: 'p²' },
        { esq: 'PMTA =', num: f2(e.t_mm) + '² · ' + f2(e.s_mpa, 1) + ' · ' + f2(e.c, 1), den: f2(e.passo_mm, 1) + '²' },
        'PMTA = ' + f2(e.pmta_mpa, 3) + ' MPa (' + bar(e.pmta_mpa) + ')',
        { text: 'Espessura mínima medida ' + f2(e.t_min_mm) + ' mm' + (CA.corrosao_mm ? ', com ' + f2(CA.corrosao_mm) + ' mm de corrosão descontados' : '') + '.', style: 'resConta' })); });
    const O = CL.outras || {}, ov = [['fornalha', O.fornalha_mm], ['tubos', O.tubos_mm], ['tubulão', O.tubulao_mm]].filter(x => x[1] != null);
    if (ov.length) par(txt(M.pmta_outras, { valores: ov.map(x => x[0] + ' ' + f2(x[1]) + ' mm').join(', ') }));
    // a PMTA adotada pela regra que o PLH escolheu na aprovação (calculada, a anterior da ficha ou outro valor com a justificativa)
    const contas = [{ nome: 'casco', p: CA.pmta_mpa }].concat(ESP.map(e => ({ nome: String(e.nome || 'espelho').replace(/^./, x => x.toLowerCase()), p: e.pmta_mpa }))).filter(x => x.p != null);
    const gov = contas.length ? contas.reduce((a, b) => Number(b.p) < Number(a.p) ? b : a) : null;
    const vars = { governante: gov ? gov.nome : 'componente governante', calculada: bar(CDR.pmta_calc_mpa), pmta: bar(pmtaVaso), justificativa: String(CDR.justificativa || '').replace(/[.\s]+$/, '') };
    par(txt(CDR.regra === 'calculada' ? M.pmta_calculada : CDR.regra === 'anterior' ? M.pmta_anterior_mantida : M.pmta_plh, vars));
    C.push({ unbreakable: true, margin: [0, 8, 0, 12], columns: [{ width: '*', text: '' },
      { width: 'auto', table: { body: [[{ text: presos(txt(M.pmta_final, { pmta: bar(pmtaVaso) })), style: 'caixaPmta', noWrap: true }]] },
        layout: { hLineWidth: () => 2, vLineWidth: () => 2, hLineColor: () => NAVY, vLineColor: () => NAVY, paddingLeft: () => 26, paddingRight: () => 26, paddingTop: () => 10, paddingBottom: () => 10 } },
      { width: '*', text: '' }] });
    sub('8.4', T.categoria || 'Determinação da categoria da caldeira');
    par(txt(M.categoria_intro, { categoria: R.categoria || '—' }));
    const pOp = CDF.p_operacao_max_mpa != null ? Number(CDF.p_operacao_max_mpa) : null, vol = CDF.volume_m3 != null ? Number(CDF.volume_m3) : null;
    tabela(['Pressão máxima de operação', 'Volume', 'Fluido', 'P·V (kPa·m³)', 'Categoria'],
      [[pOp != null ? bar(pOp) : '—', vol != null ? fmt(vol, 2) + ' m³' : '—', maiuscula(CDF.fluido) || '—', pOp != null && vol != null ? fmt(pOp * 1000 * vol, 0) : '—',
        { text: R.categoria || '—', style: 'td', bold: true }]], null);
  }

  // ── 8 · espessura mínima requerida ──────────────────────────────────────
  calar(false);
  if (CD) calar(true, true);   // S325: o 8 a 10 do vaso não saem na caldeira (a seção 8 dela vem depois do 10)
  sec('8', T.calculo || 'ESPESSURA MÍNIMA REQUERIDA');
  const mat = V.material || {}, S = R.s_mpa != null ? Number(R.s_mpa) : Number(mat.s_mpa), cor = Number(R.corrosao_mm) || 0;
  par(M.calculo_intro);
  lista(M.calculo_legenda);
  par(txt(M.calculo_minimo, { corrosao: fmt(cor, 2) }));
  // a conta de cada componente (o motor R00): geometria, P e t útil
  const MEM = {};
  rcomps.forEach(rc => {
    const c = compDe(rc.componente_id) || { tipo: rc.tipo, nome: rc.nome };
    const k = rcams.find(x => x.camara_id === rc.camara_id) || rcams[0] || {};
    const P = Math.abs(Number(k.p_operacao_mpa != null ? k.p_operacao_mpa : R.p_operacao_mpa));
    const g = geoDe(V, c), tU = rc.t_min_mm != null ? Number(rc.t_min_mm) - cor : null;
    try { MEM[rc.componente_id] = Object.assign(memoria(g, P, S, tU), { g, P, tU }); } catch (e) { MEM[rc.componente_id] = null; }
  });
  // S143 · item 78 (8): uma conta só para o costado (CF, CT, CS e CI: mesmo R, E e P) e para tampos iguais
  const multiCam = rcams.length > 1;
  const camNome = id => multiCam ? ((rcams.find(k => k.camara_id === id) || {}).nome || '') + ' · ' : '';
  const chaveGeo = m => m ? [m.g.tipo, m.g.R, m.g.L, m.g.d, m.g.C, m.g.alfaGraus, m.g.E, m.P, m.g.Pref, m.g.tRef, m.g.Sy].map(x => x == null ? '' : Number(x).toFixed(4)).join('|') : '';
  const gruposCalc = [];
  rcomps.forEach(rc => {
    const m = MEM[rc.componente_id]; if (!m) return;
    const fam = rc.tipo === 'costado' ? 'costado' : rc.tipo === 'conico' ? 'cone' : rc.tipo === 'janela' ? 'janela' : 'tampos';
    let g = gruposCalc.find(x => x.fam === fam && x.cam === rc.camara_id);
    if (!g) { g = { fam, cam: rc.camara_id, contas: [] }; gruposCalc.push(g); }
    let ct = g.contas.find(x => x.chave === chaveGeo(m));
    if (!ct) { ct = { chave: chaveGeo(m), m, rcs: [] }; g.contas.push(ct); }
    ct.rcs.push(rc);
  });
  const ORD_FAM = { costado: 0, cone: 1, tampos: 2, janela: 3 };
  gruposCalc.sort((a, b) => ORD_FAM[a.fam] - ORD_FAM[b.fam]);
  const TIT_FAM = { costado: 'Costado', tampos: 'Tampos', cone: 'Cone', janela: 'Janelas de visita' };
  // S153 · issue 6, item 13: o bloco da conta — o nome em negrito com a referência da norma em cinza à direita; a fórmula e a
  // conta numa faixa cinza-clara (os "e =" e os "PMTA =" alinhados à esquerda); o resultado em negrito logo abaixo
  // S178 · issue 224 (Bruno, 19/11: o formato dos laudos anteriores, com a vírgula): cada fórmula em fração, no meio da página, com o
  // número dela à direita ([1], [2]…); primeiro com as letras, depois com os números; o resultado em destaque amarelo
  let nEq = 0;
  const fracao = (F, numero) => !F ? null : { columns: [{ width: '*', text: '' },
      { width: 'auto', text: F.esq, style: 'formula', margin: [0, F.den ? 9 : 1, 5, 0] },
      F.den ? { width: 'auto', table: { body: [[{ text: F.num, style: 'formula', alignment: 'center' }], [{ text: F.den, style: 'formula', alignment: 'center' }]] },
        layout: { hLineWidth: i => i === 1 ? 0.8 : 0, vLineWidth: () => 0, hLineColor: () => PRETO, paddingLeft: () => 3, paddingRight: () => 3, paddingTop: () => 1, paddingBottom: () => 1 } }
        : { width: 'auto', text: F.num, style: 'formula', margin: [0, 1, 0, 0] },
      { width: '*', text: '' },
      { width: 34, text: numero ? '[' + numero + ']' : '', style: 'formula', alignment: 'right', margin: [0, F.den ? 9 : 1, 0, 0] }], columnGap: 0, margin: [0, 3, 0, 3] };
  const destaque = t => ({ columns: [{ width: '*', text: '' }, { width: 'auto', table: { body: [[{ text: t, style: 'formulaRes', fillColor: AMARELO }]] },
      layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 8, paddingRight: () => 8, paddingTop: () => 3, paddingBottom: () => 3 } }, { width: '*', text: '' }], margin: [0, 4, 0, 4] });
  // S268 · issue 310 (Bruno, 02/12: o visual novo do 9.3 nas contas do 8 e do 9.3): a fórmula com as letras, a conta com os números e o
  // resultado em amarelo dentro de uma faixa cinza-clara com borda fina; o nome e a referência da norma em cima, o texto do resultado embaixo
  const faixaConta = { hLineWidth: () => 0.6, vLineWidth: () => 0.6, hLineColor: () => LINN, vLineColor: () => LINN, fillColor: () => ZEBN,
    paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 6, paddingBottom: () => 6 };
  const blocoConta = (nome, ref, letras, numeros, res, resultado) => ({ unbreakable: true, margin: [0, 2, 0, 14], stack: [
    nome ? { columns: [{ width: '*', text: presos(nome), style: 'h3' }, { width: 'auto', text: ref || '', style: 'refNorma' }], columnGap: 10 } : null,
    { table: { widths: ['*'], body: [[{ stack: [fracao(letras, ++nEq), fracao(numeros, null), destaque(res)].filter(Boolean) }]] }, layout: faixaConta, margin: [0, 3, 0, 4] },
    resultado || null].filter(Boolean) });
  const siglasDe = rcs => eLista(rcs.map(rc => siglaComp(compDe(rc.componente_id)) || rc.nome));
  gruposCalc.forEach((g, k) => {
    const unica = g.contas.length === 1;
    sub('8.' + (k + 1), camNome(g.cam) + TIT_FAM[g.fam] + (unica ? ' (' + siglasDe(g.contas[0].rcs) + ') – ' + g.contas[0].m.ref : ''));
    g.contas.forEach(ct => {
      const m = ct.m, emin = Math.max(...ct.rcs.map(rc => Number(rc.e_min_mm)));
      // conta única: o nome e a norma já estão no título da subseção
      junto(blocoConta(unica ? null : ct.rcs.map(rc => nomeComp(compDe(rc.componente_id)) || rc.nome).join(' e '), unica ? null : m.ref,
        m.Fe, m.Se, 'e = ' + fmt(m.e, 3) + ' mm',
        { text: 'Espessura mínima requerida: ' + fmt(emin, 3) + ' mm' + (m.e < 1.5 ? ' (mínimo de 1,5 mm)' : '') + (cor ? ', com ' + fmt(cor, 2) + ' mm de corrosão' : '') + '.', style: 'resConta' }));
    });
  });

  // ── 9 · PMTA ────────────────────────────────────────────────────────────
  sec('9', T.pmta || 'PRESSÃO MÁXIMA DE TRABALHO ADMISSÍVEL (PMTA)');
  // 9.1 · o código de construção (S143 · item 78: sai do 8 e vem para cá, como no modelo)
  sub('9.1', T.pmta_codigo || 'Código de construção');
  if (V.sem_codigo_construcao) par(M.codigo_sem);
  else if (M.codigo_prontuario) {
    // S178 · issue 223 (Bruno, 19/11): o texto do laudo antigo, em duas versões, escolhidas pela caixa "Reconstituir o prontuário"
    // (marcada = o vaso não tem prontuário: a estimativa, com os indícios); o código é o da placa ou, sem ele, o ASME VIII Div. 1 adotado
    const semPront = I.reconstituir_prontuario === true;
    const cod = V.codigo_construcao ? V.codigo_construcao + (V.codigo_edicao ? ' / ' + V.codigo_edicao : '') : 'ASME Seção VIII, Divisão 1';
    const indicios = eLista(['a reputação do fabricante do vaso', 'as características físicas observadas', placa !== 'sem' ? 'a placa de identificação fixada no corpo do vaso' : null].filter(Boolean));
    String(txt(semPront ? M.codigo_estimado : M.codigo_prontuario, { tag: V.tag || '—', tap: numeroTap ? ', Número TAP ' + numeroTap : '', codigo: cod, indicios }))
      .split(/\n\s*\n/).forEach(x => par(x.trim()));
  } else
  par(V.codigo_construcao ? txt(M.codigo_conhecido, /\{\{edicao\}\}/.test(M.codigo_conhecido || '')
    ? { codigo: V.codigo_construcao, edicao: V.codigo_edicao ? ', edição ' + V.codigo_edicao : '' } : { codigo }) : M.codigo_estimado);   // S146 · C1
  // 9.2 · os parâmetros
  sub('9.2', T.pmta_parametros || 'Parâmetros do cálculo');
  const fonteS = String(mat.fonte || 'ASME Seção II, Parte D').replace(/\s*\(imagens da pasta[^)]*\)\)?/i, '').replace(/ASME\s+II-D/i, 'ASME Seção II, Parte D').replace(/\s+$/, '');
  const Es = fam => { const xs = [...new Set(rcomps.filter(rc => (fam === 'costado' ? rc.tipo === 'costado' || rc.tipo === 'conico' : rc.tipo !== 'costado' && rc.tipo !== 'conico' && rc.tipo !== 'plano_nervurado') && MEM[rc.componente_id])
    .map(rc => fmt(MEM[rc.componente_id].g.E, 2)))]; return xs.length ? xs.join(' / ') : null; };
  const Rs = [...new Set(rcomps.filter(rc => MEM[rc.componente_id] && MEM[rc.componente_id].g.R != null).map(rc => fmt(MEM[rc.componente_id].g.R, 2) + ' mm'))];
  const Ps = [...new Set(rcams.map(k => k.p_operacao_mpa).concat(rcams.length ? [] : [R.p_operacao_mpa]).filter(x => x != null).map(x => fmt(Math.abs(x), 3) + ' MPa (' + bar(Math.abs(x)) + ')'))];
  // S268 · issue 311 (Bruno, 02/12: o quadro do laudo antigo, com o visual do Quadro 1): os valores do cálculo e, na 3ª coluna, de onde veio
  // cada um — a menor espessura medida de cada componente (7.3), os dados do vaso (6.1), a tensão pela tabela do material, o E pela UW-12
  const TIT_T = { costado: 'costado', conico: 'cone', eliptico: 'tampo elíptico', torisferico: 'tampo torisférico', hemisferico: 'tampo hemisférico',
    plano: 'tampo plano', plano_nervurado: 'tampo plano com nervuras', janela: 'janela de visita' };
  const espMed = [];
  rcomps.forEach(rc => { if (rc.t_min_mm == null || !isFinite(Number(rc.t_min_mm))) return;
    const rot = camNome(rc.camara_id) + (TIT_T[rc.tipo] || String(rc.nome || rc.tipo).toLowerCase());
    const x = espMed.find(e => e.rot === rot);
    if (!x) espMed.push({ rot, t: Number(rc.t_min_mm) }); else x.t = Math.min(x.t, Number(rc.t_min_mm)); });
  const origemV = 'Identificação do vaso (' + nS('6.1') + ')';
  // S312 · issue 375: o tampo plano com nervuras — os dados do equipamento de referência entram no quadro
  const refsCalc = () => { const out = [], vist = {};
    rcomps.forEach(rc => { const m = MEM[rc.componente_id]; if (!m || m.g.tipo !== 'plano_nervurado') return;
      const ch = [m.g.refTag, m.g.Pref, m.g.tRef, m.g.Sy].join('|'); if (vist[ch]) return; vist[ch] = true;
      const de = 'Equipamento de referência' + (m.g.refTag ? ' ' + m.g.refTag : '');
      out.push(['Pressão do teste hidrostático aprovado da referência (P_ref)', m.g.Pref != null ? fmt(m.g.Pref, 3) + ' MPa (' + bar(m.g.Pref) + ')' : null, de],
        ['Espessura do tampo da referência (t_ref)', m.g.tRef != null ? fmt(m.g.tRef, 2) + ' mm' : null, de],
        ['Limite de escoamento (Sy)', m.g.Sy != null ? fmt(m.g.Sy, 0) + ' MPa' : null, fonteS]); });
    return out; };
  const valCalc = espMed.map(e => ['Menor espessura medida – ' + e.rot, fmt(e.t, 2) + ' mm', 'Medição por ultrassom (' + nS('7.3') + ')'])
    .concat([['Material', [mat.especificacao, mat.forma].filter(Boolean).join(', '), origemV],
      ['Raio interno (R)', Rs.join(' / ') || null, origemV],
      ['Tensão admissível (S)', isFinite(S) ? fmt(S, 1) + ' MPa' : null, fonteS],
      ['Eficiência de junta (E) – costado', Es('costado'), 'ASME VIII Div. 1, UW-12'], ['Eficiência de junta (E) – tampos', Es('tampos'), 'ASME VIII Div. 1, UW-12'],
      ['Pressão máxima de operação (P)', Ps.join(' / ') || null, origemV]]).concat(refsCalc()).concat([
      ['Sobre-espessura de corrosão', fmt(cor, 2) + ' mm', 'Adotada pelo PLH']]).filter(([, v]) => !vazio(v));
  if (valCalc.length) tabela(['Item', 'Dados do vaso', 'Origem'], valCalc.map(([r, v, o]) => [{ text: presos(r), style: 'thl' },
      { text: presos(String(v)), style: 'td', bold: true, alignment: 'left' }, { text: presos(String(o || '—')), style: 'td', color: CZN, alignment: 'left' }]),
    [190, '*', 150], 'Valores para cálculo da PMTA');
  // 9.3 · a conta por componente (o costado pela região da menor leitura, S140 · item 51) e o quadro com o governante
  sub('9.3', T.pmta_calculo || 'Cálculo da PMTA');
  const rcCalc = [], vistos = {};
  // S178 · issue 224: os tampos iguais (mesmo tipo, mesma geometria, mesmo E e mesma pressão) numa conta só, com o mais crítico (a menor
  // espessura): "Tampos (TD e TE) — menor leitura no TE"; tampos diferentes, uma conta cada, como antes
  const TAMPOS_T = ['eliptico', 'torisferico', 'hemisferico', 'plano', 'plano_nervurado'];
  const vistosT = {};
  rcomps.forEach(rc => {
    if (TAMPOS_T.indexOf(rc.tipo) >= 0 && MEM[rc.componente_id]) {
      const ch = rc.camara_id + '|' + chaveGeo(MEM[rc.componente_id]);
      const iguais = rcomps.filter(x => TAMPOS_T.indexOf(x.tipo) >= 0 && x.camara_id === rc.camara_id && MEM[x.componente_id] && chaveGeo(MEM[x.componente_id]) === chaveGeo(MEM[rc.componente_id]));
      if (iguais.length > 1) {
        if (vistosT[ch]) return; vistosT[ch] = true;
        const comT = iguais.filter(x => x.t_min_mm != null).sort((a, b) => Number(a.t_min_mm) - Number(b.t_min_mm));
        const rep = iguais.find(x => rcams.some(k => k.governante_id === x.componente_id)) || comT[0] || iguais[0];
        const sgRep = siglaComp(compDe(rep.componente_id));
        rcCalc.push(Object.assign({}, rep, { nome: 'Tampos (' + siglasDe(iguais) + ')' + (sgRep && comT.length ? ' — menor leitura no ' + sgRep : '') }));
        return;
      }
    }
    const mesmos = rc.tipo === 'costado' ? rcomps.filter(x => x.tipo === 'costado' && x.camara_id === rc.camara_id) : [];
    if (mesmos.length < 2) { rcCalc.push(Object.assign({}, rc, { nome: nomeComp(compDe(rc.componente_id)) || rc.nome })); return; }
    if (vistos[rc.camara_id]) return; vistos[rc.camara_id] = true;
    const comT = mesmos.filter(x => x.t_min_mm != null).sort((a, b) => Number(a.t_min_mm) - Number(b.t_min_mm));
    const rep = mesmos.find(x => rcams.some(k => k.governante_id === x.componente_id)) || comT[0] || mesmos[0];
    const sg = siglaComp(compDe(rep.componente_id) || { nome: rep.nome, tipo: 'costado' });
    rcCalc.push(Object.assign({}, rep, { nome: 'Costado' + (sg ? ' (menor leitura no ' + sg + ')' : '') }));
  });
  rcCalc.forEach(rc => {
    const m = MEM[rc.componente_id]; if (!m || !m.sp) return;
    const gov = rcams.some(x => x.governante_id === rc.componente_id);
    junto(blocoConta(camNome(rc.camara_id) + rc.nome + (gov ? ' — governante' : ''), m.ref, m.Fp, m.Sp, 'PMTA = ' + fmt(m.p, 3) + ' MPa (' + bar(m.p) + ')'));
    // S312 · issue 375: a premissa da conta do tampo plano com nervuras, logo abaixo dela
    if (m.g.tipo === 'plano_nervurado') par('Tampo plano reforçado por nervuras internas, sem acesso para medir as nervuras. A PMTA vem do equipamento de referência'
      + (m.g.refTag ? ' ' + m.g.refTag : '') + ', de mesma construção, aprovado no teste hidrostático a ' + fmt(m.g.Pref, 3) + ' MPa (' + bar(m.g.Pref) + '): '
      + 'no teste, a tensão do tampo não passou do limite de escoamento (Sy = ' + fmt(m.g.Sy, 0) + ' MPa); na operação, o limite de membrana mais flexão é 1,5·S '
      + '(ASME VIII Div. 1, UG-23(c)). Por isso PMTA = P_ref · 1,5·S / Sy' + (m.tU != null && m.tU < m.g.tRef ? ', reduzida por (t / t_ref)², porque o tampo medido é mais fino que o da referência' : '') + '.');
  });
  tabela(['Componente', 't medida', 't útil', 'E', 'PMTA'], rcCalc.map(rc => {
    const m = MEM[rc.componente_id] || {}, gov = rcams.some(x => x.governante_id === rc.componente_id);
    return [{ text: presos(camNome(rc.camara_id) + rc.nome + (gov ? ' (governante)' : '')), style: 'td', bold: gov }, fmt(rc.t_min_mm, 2) + ' mm', m.tU != null ? fmt(m.tU, 2) + ' mm' : '—',
      m.g && m.g.tipo !== 'plano_nervurado' ? fmt(m.g.E, 2) : '—', rc.pmta_mpa != null ? fmt(rc.pmta_mpa, 3) + ' MPa (' + bar(rc.pmta_mpa) + ')' : '—'];
  }), ['*', 58, 58, 38, 122], 'PMTA por componente');
  // 9.4 · a PMTA adotada, com o texto montado pela regra (S143 · item 78: some o "Justificativa: …" cru)
  sub('9.4', T.pmta_adotada || 'PMTA adotada');
  const ant = d.laudo_anterior || null;
  rcams.forEach(k => {
    const nm = multiCam ? k.nome + ': ' : '';
    const cGov = compDe(k.governante_id), sgGov = siglaComp(cGov);
    const gov = cGov ? (cGov.tipo === 'costado' ? 'costado' + (sgGov ? ', na região ' + sgGov : '') : nomeComp(cGov).replace(/^./, x => x.toLowerCase())) : 'componente governante';
    const camV = cams.find(x => x.id === k.camara_id) || {};
    const placa = camV.pmta_plaqueta_mpa != null ? Number(camV.pmta_plaqueta_mpa) : (V.pmta_plaqueta_mpa != null ? Number(V.pmta_plaqueta_mpa) : null);
    const anterior = camV.pmta_vigente_mpa != null ? Number(camV.pmta_vigente_mpa) : (ant && ant.pmta_mpa != null ? Number(ant.pmta_mpa) : placa);
    const calc = k.pmta_calculada_mpa != null ? Number(k.pmta_calculada_mpa) : null, adot = Number(k.pmta_adotada_mpa);
    const igual = (a, b) => a != null && b != null && Math.abs(a - b) < 0.0005;
    const vars = { governante: gov, calculada: bar(calc), placa: bar(placa), anterior: bar(anterior), pmta: bar(adot), justificativa: String(k.justificativa_pmta || '').replace(/[.\s]+$/, '') };
    let t;
    if (calc != null && placa != null && igual(adot, placa) && calc >= placa - 0.0005) t = M.pmta_placa_mantida;
    else if (calc != null && anterior != null && igual(adot, anterior) && calc >= anterior - 0.0005) t = M.pmta_anterior_mantida;
    else if (calc != null && igual(adot, calc) && anterior != null && calc < anterior - 0.0005) t = M.pmta_reduzida;
    else if (calc != null && igual(adot, calc)) t = M.pmta_calculada;
    else t = M.pmta_plh;
    par(nm + txt(t, vars));
    if (k.pmta_externa_mpa != null) par(nm + txt(M.pmta_externa, { pmta: bar(k.pmta_externa_mpa), justificativa: k.justificativa_externa || '' }));
  });
  // S153 · issue 6, item 14: a PMTA final dentro de uma caixa, no meio da página
  C.push({ unbreakable: true, margin: [0, 8, 0, 12], columns: [{ width: '*', text: '' },
    { width: 'auto', table: { body: [[{ text: presos(txt(M.pmta_final, { pmta: bar(pmtaVaso) })), style: 'caixaPmta', noWrap: true }]] },
      layout: { hLineWidth: () => 2, vLineWidth: () => 2, hLineColor: () => NAVY, vLineColor: () => NAVY, paddingLeft: () => 26, paddingRight: () => 26, paddingTop: () => 10, paddingBottom: () => 10 } },   // S263
    { width: '*', text: '' }] });

  // ── 10 · categoria ──────────────────────────────────────────────────────
  sec('10', T.categoria || 'CATEGORIA DO VASO');
  par(M.categoria_intro);
  tabela(['Classe do fluido', 'P (MPa)', 'V (m³)', 'P·V', 'Grupo', 'Categoria'],
    [[R.classe_fluido, fmt(Math.abs(R.p_operacao_mpa), 3), fmt(R.volume_m3, 3), fmt(R.pv, 3), R.grupo != null ? String(R.grupo) : '—', { text: R.categoria || '—', style: 'td', bold: true }]], null);
  if (CD) { calar(false, true); pmtaCaldeira(); }   // S325

  // ── 11 · recomendações ──────────────────────────────────────────────────
  calar(true);   // S166: as recomendações, a conclusão da inspeção, os prazos e os responsáveis ficam só no relatório
  sec(nS('11'), T.recomendacoes || 'RECOMENDAÇÕES');
  par(M.recomendacoes_intro);
  const recs = d.recomendacoes || [];
  const comPrazo = r => r.texto.replace(/[;.\s]*$/, '') + ';' + (r.prazo ? ' ' + txt(M.rec_prazo, { prazo: dataBR(r.prazo) }) : '');
  if (CD) lista(recsDoLaudo(d, opc.textosCaldeira).map(comPrazo), true);   // S325: uma lista só, como no modelo de 2026
  else
  // S163 · issues 12, 18 e 20: a lista única (recomendacoes.js RC1), com o que o campo e a revisão tiraram ou editaram.
  // A fotografia de antes da 433 não tem rec_ajustes: o laudo emitido antes continua como era.
  if (I.rec_ajustes !== undefined) {
    const L = recsDoLaudo(d);
    sub('11.1', T.rec_seguranca || 'Recomendações de segurança');
    lista(L.filter(x => x.tipo !== 'conservacao').map(comPrazo), true);
    sub('11.2', T.rec_conservacao || 'Recomendações de conservação');
    lista(L.filter(x => x.tipo === 'conservacao').map(comPrazo), true);
  } else {
  sub('11.1', T.rec_seguranca || 'Recomendações de segurança');
  lista([].concat(recs.filter(r => r.tipo === 'seguranca').map(comPrazo), recs.filter(r => r.tipo === 'geral').map(comPrazo), M.rec_seguranca_gerais || [],
    [I.ambiente && (M.rec_instalacao || {})[I.ambiente]], ['I', 'II'].indexOf(R.categoria) >= 0 ? [txt(M.rec_manual_cat12, { categoria: R.categoria })] : [],
    (I.rec_casos || []).filter(k => PR[k] && PR[k].tipo !== 'conservacao').map(k => PR[k].texto),   // S146 · item 79 (T7) · S149 · item 88: pelo tipo
    acs.some(a => a.tipo === 'disco_ruptura' && presentes(a) && (a.caso_campos || {}).sem_certificado) && PR.D3 ? [PR.D3.texto] : []), true);
  sub('11.2', T.rec_conservacao || 'Recomendações de conservação');
  lista([].concat(recs.filter(r => r.tipo === 'conservacao').map(comPrazo), M.rec_conservacao_gerais || [],
    (I.rec_casos || []).filter(k => PR[k] && PR[k].tipo === 'conservacao').map(k => PR[k].texto)), true);   // S149 · item 88
  }

  // ── 12 · conclusão (S143 · item 76: "Conforme a seção 7.x, …", montado pelos resultados) ──
  sec(nS('12'), T.conclusao || 'CONCLUSÃO');
  par(M.conclusao_intro);
  const motivoCurto = m => String(m || 'motivo não informado').replace(/[.\s]+$/, '').replace(/^./, x => x.toLowerCase());
  const tituloTesteMin = tituloTeste.replace(/^Teste /, 'teste ').replace(/Hidrostático|Pneumático|Hidropneumático/, x => x.toLowerCase());
  if (CD) lista([nc.length ? K.visual_nc : K.visual_ok,   // S325: as linhas da caldeira (7.1 a 7.7)
    CDK.interno === 'feito' ? K.interno_feito : txt(K.interno_nao, { motivo: motivoCurto(CDK.interno_motivo) }),
    alimRes === 'nc' ? K.alim_nc : alimRes === 'ok' ? K.alim_ok : null, K.us,
    TE.realizado ? txt(TE.resultado === 'reprovado' ? K.teste_reprovado : K.teste_ok, { tipo: tituloTesteMin, pressao: bar(TE.pressao_mpa) })
      : txt(K.teste_nao, { tipo: tituloTesteMin, motivo: motivoCurto(TE.motivo_nao) })]
    .concat(conc.man).concat(conc.valv).filter(Boolean).map((x, i, a) => String(x).replace(/[;.]\s*$/, i === a.length - 1 ? '.' : ';')));
  else
  lista([nc.length ? K.visual_nc : K.visual_ok,
    B.realizada ? (B.resultado === 'com_anomalia' ? K.boro_anomalia : K.boro_ok)
      : caso(B.caso, B.caso_campos) && caso(B.caso, B.caso_campos).conc ? caso(B.caso, B.caso_campos).conc : txt(K.boro_nao, { motivo: motivoCurto(B.motivo_nao) }),   // S146: a frase do caso
    abaixoAlgum ? K.us_abaixo : K.us_ok,
    TE.realizado ? txt(TE.resultado === 'reprovado' ? K.teste_reprovado : K.teste_ok, { tipo: tituloTesteMin, pressao: bar(TE.pressao_mpa) })
      : (M.teste_nao_cond && visOk && !abaixoAlgum ? txt(K.teste_desaconselhado, { tipo: tituloTesteMin }) : txt(K.teste_nao, { tipo: tituloTesteMin, motivo: motivoCurto(TE.motivo_nao) }))]
    .concat(conc.man).concat(conc.valv).map((x, i, a) => x ? String(x).replace(/[;.]\s*$/, i === a.length - 1 ? '.' : ';') : x));
  const inapto = TE.realizado && TE.resultado === 'reprovado';
  // S174 · issue 60: com a PMTA adotada abaixo da pressão de operação o parecer nunca é o "apto": sai o texto aprovado pelo PLH
  // (blocos.parecer_pressao; na minuta, o da proposta: opc.textosPressao) e, sem ele, o parecer de inaptidão (o banco não deixa emitir sem o texto)
  const abaixoOp = pressaoAbaixo(d), TP = opc.textosPressao || {};
  // S263 · issue 295: o parecer numa caixa, verde quando apto, vermelha quando não (o texto é o mesmo)
  const caixaParecer = (t, bom) => { const n0 = C.length; par(t, M.parecer_destaque ? { style: 'destaque' } : null); if (C.length === n0) return;
    const p0 = Object.assign({}, C.pop(), { margin: [0, 0, 0, 0] });
    C.push({ table: { widths: ['*'], body: [[p0]] }, margin: [0, 4, 0, 10], unbreakable: true,
      layout: { hLineWidth: () => 1, vLineWidth: () => 1, hLineColor: () => bom ? '#A9D3B5' : '#F1A9A0', vLineColor: () => bom ? '#A9D3B5' : '#F1A9A0',
        fillColor: () => bom ? '#F1F9F3' : '#FDF1F0', paddingLeft: () => 12, paddingRight: () => 12, paddingTop: () => 8, paddingBottom: () => 8 } }); };
  if (CD) caixaParecer(txt(inapto ? M.parecer_inapto : CDF.p_operacao_max_mpa != null && pmtaVaso != null && pmtaVaso < Number(CDF.p_operacao_max_mpa) - 0.00005
    ? M.parecer_pressao : M.parecer_apto, { pmta: bar(pmtaVaso), operacao: bar(CDF.p_operacao_max_mpa), justificativa: String(CDR.justificativa || '').replace(/[.\s]+$/, '') }),
    !inapto && !(CDF.p_operacao_max_mpa != null && pmtaVaso != null && pmtaVaso < Number(CDF.p_operacao_max_mpa) - 0.00005));   // S325
  else if (!inapto && abaixoOp.length) caixaParecer(M.parecer_pressao || TP.parecer_pressao ? txt(M.parecer_pressao || TP.parecer_pressao, pressaoVars(d)) : txt(M.parecer_inapto, { pmta: bar(pmtaVaso) }), false);
  else caixaParecer(txt(inapto ? M.parecer_inapto : M.parecer_apto, { pmta: bar(pmtaVaso) }), !inapto);

  // ── 13 · próximas inspeções ─────────────────────────────────────────────
  sec(nS('13'), T.proximas || 'PRÓXIMAS INSPEÇÕES');
  if (CD) {   // S325 · CA7: um prazo só (inspeção externa e interna), em meses, contado da data da inspeção (483)
    const pzN = Number((CDR.calculo || {}).prazo_meses) || null, pz = Number(CDR.prazo_meses) || null;
    if (pz === 24) par(M.proximas_24);
    else if (pz && pzN && pz < pzN) par(txt(M.proximas_plh, { justificativa: String(CDR.justificativa || '').replace(/[.\s]+$/, '') }));
    else par(txt(M.proximas_tabela, { categoria: R.categoria || '—' }));
    tabela(['Inspeção periódica', 'Prazo', 'Data limite'], [['Externa e interna', pz ? (pz % 12 === 0 ? (pz / 12 === 1 ? '1 ano' : pz / 12 + ' anos') : pz + ' meses') : '—',
      { text: CDR.proxima ? dataBR(CDR.proxima) : '—', style: 'td', bold: true }]], [140, '*', 120]);
  } else {
  // S144 · item 70: o prazo reduzido em campo ou na revisão (o PLH aprovou com as datas desse prazo)
  // S173 · issue 57: o "reduzido" e o prazo escrito saem das DATAS aprovadas (prazoReduzido), não do número digitado antes
  const RED = prazoReduzido(d), PZ = prazosNorma(d);
  const anosTxt = n => n + (Number(n) === 1 ? ' ano' : ' anos');
  // S163 · issue 21: a justificativa da lista (A1, A2, B, Outros), montada e fechada pela frase fixa do modelo
  const pRED = RED && raiz.RecsNR13 && M.prazo_just ? raiz.RecsNR13.partes(RED.caso) : null;
  const tRED = pRED ? raiz.RecsNR13.prazoTexto(RED.caso, pRED.indexOf('O') >= 0 ? RED.just : null, M.prazo_just) : null;
  if (tRED) par(tRED);
  else if (RED && RED.caso && PR[RED.caso]) par(PR[RED.caso].texto);   // S146 · item 79 (P1)
  else if (RED) par(txt(M.proximas_reduzido || 'Os prazos foram reduzidos para {{prazos}}, a critério do PLH, em razão de: {{justificativa}}.',
    { prazos: prazosRedTxt(RED, ' e '), justificativa: String(RED.just || '').replace(/[.\s]+$/, '').replace(/^./, x => x.toLowerCase()) }));
  else if (PZ.plhMudou && R.justificativa_datas) par(txt(M.proximas_plh, { justificativa: R.justificativa_datas }));   // S173: datas iguais às da norma = o texto da norma
  else if (V.sem_codigo_construcao) par(M.proximas_sem_codigo);
  else if (V.abaixo_zero_sem_deterioracao) par(M.proximas_abaixo_zero);
  else par(txt(M.proximas_tabela, { categoria: R.categoria || '—' }));
  // S173 · issue 57 (Fase 4): "definido pelo PLH" só quando a data dele é outra que a da norma
  const prazoTxt = (n, plh, red) => red ? prazoRotulo(red) : plh ? 'definido pelo PLH' : n == null ? 'a critério do PLH' : anosTxt(n);
  tabela(['Exame', 'Prazo', 'Data limite'], [
    ['Externo', prazoTxt(R.prazo_externo_anos, PZ.plhExt, RED && RED.externo), { text: dataBR(R.proxima_externa), style: 'td', bold: true }],
    ['Interno', prazoTxt(R.prazo_interno_anos, PZ.plhInt, RED && RED.interno),
      { text: R.proxima_interna ? dataBR(R.proxima_interna) : '—', style: 'td', bold: true }]], [120, '*', 120]);
  }

  // ── 14 · responsáveis ───────────────────────────────────────────────────
  sec(nS('14'), T.responsaveis || 'RESPONSÁVEIS PELA INSPEÇÃO');
  // S343 · issue 439 (Bruno, 22/12): só o PLH sai no laudo; os nomes da equipe e a confirmação de cada um ficam no sistema (tela do vaso), e a
  // frase de abertura perde o "com a participação dos técnicos relacionados" (o texto do modelo não muda no banco)
  par(String(M.responsaveis_intro || '').replace(/,?\s*com a participação dos técnicos relacionados(\s*\(NR-13[^)]*\))?/i, ''));
  const eqPlh = (d.equipe || []).find(q => q.papel === 'plh') || null;
  const plh = opc.plh || d.plh || (eqPlh ? { nome: eqPlh.nome, registro: eqPlh.registro } : null);
  tabela(['Nome', 'Função', 'Registro'], [[{ text: plh ? plh.nome : 'O PLH que emitir o laudo', style: 'thl' }, 'Profissional Legalmente Habilitado (responsável técnico)',
    vazio(plh && plh.registro) ? '' : String(plh.registro)]], ['*', 190, 110]);
  par(M.responsaveis_assinatura, { italics: true, color: CLARO });
  // S145 · A2: o desenho da assinatura do PLH com o texto da aprovação (o laudo vale pela assinatura com o certificado)
  if (CAR) C.push({ unbreakable: true, margin: [0, 4, 0, 8], stack: [
    Object.assign({ image: CAR.imagem }, tamAssinatura(CAR.imagem, ASS_SEM_LIMITE)),   // S299 · issue 353: 35 mm de largura
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 220, y2: 0, lineWidth: 0.5, lineColor: CINZA }] },
    { text: CAR.texto, style: 'nota', margin: [0, 2, 0, 0] }] });
  // S342 · issue 437 (PC11): o QR "Conferir laudo", que abre no portal o PDF assinado que vale; só no laudo com número e com o portal no ar
  if (opc.conferir && !PRT) C.push(blocoConferir(opc.conferir));
  if (opc.numero) par('Relatório nº ' + numero + ', emitido em ' + dataBR(opc.emitidoEm) + (opc.revisao ? '. Revisão ' + opc.revisao + (opc.motivoRev ? ': ' + opc.motivoRev : '') : '') + '.', { color: CLARO });

  // ── S166 · o Prontuário: 11 · conclusão e 12 · anexos (os textos só dele, blocos.prontuario) ──
  calar(false);
  if (PRT) {
    sec(nS('12'), T.conclusao || 'CONCLUSÃO');
    par(txt(XP.conclusao, { tag: V.tag || '—', pmta: bar(pmtaVaso), categoria: R.categoria || '—',
      plh: plh ? [plh.nome, plh.registro].filter(x => !vazio(x)).join(' – ') : 'que emitir o laudo' }));
    par(txt(XP.relatorio, { relatorio: relatorioP }));
    par(XP.atualizacao);
    if (CAR) C.push({ unbreakable: true, margin: [0, 4, 0, 8], stack: [
      Object.assign({ image: CAR.imagem }, tamAssinatura(CAR.imagem, ASS_SEM_LIMITE)),   // S299 · issue 353: 35 mm de largura
      { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 220, y2: 0, lineWidth: 0.5, lineColor: CINZA }] },
      { text: CAR.texto, style: 'nota', margin: [0, 2, 0, 0] }] });
    if (PRT.numero) par(txt(XP.emitido || 'Prontuário nº {{numero}}, emitido em {{data}}.', { numero: numeroP, data: dataBR(opc.emitidoEm) })
      + (opc.revisao && opc.motivoRev ? ' Revisão ' + opc.revisao + ': ' + opc.motivoRev + '.' : ''), { color: CLARO });
  }
  // ── 15 · anexos ─────────────────────────────────────────────────────────
  sec(nS('15'), T.anexos || 'ANEXOS');
  const NOME_AC = a => a.tipo === 'manovacuometro' ? 'manovacuômetro' : a.tipo === 'manometro' ? 'manômetro' : (TIPOS_ACESS[a.tipo] || 'válvula de segurança').toLowerCase();
  // S268 · issue 312 (Bruno, 02/12): um anexo por linha, sem marcador, com o "Anexo N" em negrito
  const anexosLinhas = itens => { const xs = [].concat(itens || []).filter(x => !vazio(x)).map(x => String(x).trim());
    if (xs.length) C.push({ stack: xs.map(x => { const m = /^(Anexo\s+\d+)\s*([–-])\s*/.exec(x);
      return { text: m ? [{ text: m[1], bold: true }, ' ' + m[2] + ' ' + presos(x.slice(m[0].length))] : presos(x), style: 'lista', margin: [0, 0, 0, 4] }; }), margin: [0, 2, 0, 8] }); };
  anexosLinhas(PRT ? [txt(XP.anexo_relatorio, { relatorio: relatorioP })]
      .concat(acs.filter(a => a.afericao && (a.afericao.resultado === 'aprovado' || a.afericao.resultado === 'reprovado'))
        .map(a => txt(XP.anexo_certificado, { numero: a.afericao.codigo || 'a numerar', acessorio: NOME_AC(a) })))
      .concat([txt(XP.anexo_art, { art: (d.art || {}).numero || '—' })])
    : anexosDoLaudo(d) || M.anexos);   // S148 · item 90: a mesma lista que o PDF junta (medidor, padrões, ART)

  // ── a página ────────────────────────────────────────────────────────────
  const logoCli = emp.logo && /^data:image\/(png|jpe?g);base64,/i.test(emp.logo) ? emp.logo : null;
  const empresaM = EMP().emissora || {};   // S193 · issue 344: o nome, o contato e o site do rodapé vêm do empresa.js (antes, doc_modelos.blocos.empresa_emissora)
  return {
    // S153 · issue 6: o cabeçalho em letra 10 e o rodapé cerca de 1 cm mais alto (o carimbo legível); a mesma margem com e sem o carimbo,
    // para o rascunho quebrar as páginas como o laudo emitido
    pageSize: 'A4', pageMargins: [50, 98, 45, ZONA_ROD + 28],   // S299 · issue 353: a área do carimbo tem 130 pt fixos (o desenho em tamanho real; o rascunho igual ao emitido)
    info: { title: (PRT ? 'Prontuário (Reconstituído) ' + numeroP : 'Relatório de inspeção ' + numero) + ' · ' + (V.tag || ''), author: empresaM.nome || EMP().nome || '', creator: 'TapFlow · TapDoc', producer: 'TapFlow · TapDoc (pdfmake)',
      subject: 'NR-13 · ' + (PRT ? 'Prontuário (Reconstituído) · ' : '') + (V.tag || '') + ' · modelo ' + ((d.modelo || {}).versao || '—'),
      // S251 · issue 260 (LP10): o relatório com número leva os campos mínimos do laudo anterior escondidos nas palavras-chave do PDF;
      // na próxima inspeção, o leitor do TapDoc (leitor-laudo.js) os lê com certeza. Nada muda no que se vê.
      keywords: opc.numero && !PRT ? dadosEscondidos({ d, V, R, I, cams, numero, pmtaVaso, volume, plh, numeroTap, fim, empresa: empresaM.nome, mat, S, rcomps, compDe, acs: d.acessorios || [] }) : undefined },
    watermark: opc.marca ? { text: opc.marca, color: '#B42318', opacity: 0.12, bold: true, fontSize: opc.marca.length > 12 ? 38 : 70 } : undefined,
    // S263 · issue 295: o fundo de todas as páginas (a faixa azul em cima, a faixa azul-escura embaixo, o logo d'água)
    background: (pag, tam) => [{ canvas: [{ type: 'rect', x: 0, y: 0, w: tam.width, h: 6, color: AZN }, { type: 'rect', x: 0, y: tam.height - 30, w: tam.width, h: 30, color: NAVY }] },
      imgEmp(EMP().logo, { width: 440, opacity: 0.045, absolutePosition: { x: (tam.width - 440) / 2, y: tam.height / 2 - 70 } })],
    // S143 · item 63 e S263: o logo (o do cliente, se houver; senão o da empresa) · o número e a TAG, o cliente, a ART, o Número TAP e a data · a página
    header: (pag, total) => pag === 1 ? null : {
      margin: [50, 18, 45, 0], stack: [{ columns: [
        logoCli ? { image: logoCli, fit: [104, 46], width: 110 } : imgEmp(EMP().logo, { fit: [104, 46], width: 110 }, EMP().marca || EMP().nome),
        { width: '*', alignment: 'center', margin: [0, 9, 0, 0], stack: [
          { text: (PRT ? 'Prontuário Nº ' + numeroP : 'Relatório nº ' + numero) + ' · TAG ' + (V.tag || '—'), style: 'cabNum' },
          { text: [nomeCli(emp, true), 'ART: ' + ((d.art || {}).numero || '—'), numeroTap ? 'Número TAP ' + numeroTap : null, dataTopo].filter(x => !vazio(x)).join(' · '), style: 'cabTxt' }] },
        { width: 'auto', margin: [0, 14, 0, 0], table: { body: [[{ text: 'Página ' + pag + ' de ' + total, style: 'cabPag', fillColor: NAVY, noWrap: true }]] },
          layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 8, paddingRight: () => 8, paddingTop: () => 3, paddingBottom: () => 3 } }], columnGap: 10 },
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 595.28 - 95, y2: 0, lineWidth: 1.5, lineColor: AZN }], margin: [0, 6, 0, 0] }]
    },
    // S153 · issue 6, item 5: o carimbo com cerca de 4 cm e a linha da aprovação (só no laudo com número), logo acima da faixa do rodapé.
    // S161 · issue 26 e S263: na faixa, o texto da empresa à esquerda e, nas páginas depois da capa, o nome do PLH à direita
    footer: (pag) => {
      // S268 · issue 309 (sugestão do Túlio, aprovada pelo Bruno em 02/12): a logo da empresa em branco no começo da faixa, em toda página
      const banda = { columns: [
        Object.assign({ width: 72 }, imgEmp(EMP().logoBranca, { fit: [68, 23], margin: [0, -1, 0, 0] })),
        { width: '*', stack: [{ text: empresaM.nome || '', style: 'rodBold' }, { text: [empresaM.contato, empresaM.site].filter(x => !vazio(x)).join(' · '), style: 'rod' }] },
        pag === 1 || !plh ? { width: 'auto', text: '' } : { width: 'auto', text: plh.nome + (plh.registro ? '\n' + plh.registro : ''), style: 'rod', alignment: 'right' }], columnGap: 8 };
      // a área do rodapé tem 100 pt: 72 pt para o carimbo (uma tabela de altura fixa) e a faixa nos últimos 28
      const zona = { table: { widths: ['*'], heights: [ZONA_ROD], body: [[pag === 1 || !CAR ? { text: '' } : { columns: [{ width: '*', text: '' }, { width: 300, stack: [
        Object.assign({ image: CAR.imagem, alignment: 'right' }, TAM_ROD), { text: CAR.texto, style: 'rodCar', alignment: 'right', margin: [0, 2, 0, 0] }] }] }]] },   // S299 · issue 353: 35 mm de largura
        layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 0, paddingTop: () => 0, paddingBottom: () => 0 } };
      return { margin: [50, 0, 45, 0], stack: [zona, Object.assign(banda, { margin: [0, 6, 0, 0] })] };
    },
    content: CONT,
    // título não fica sozinho no pé da página. S153: o pdfmake conta como "seguintes" também os nós do cabeçalho e do rodapé
    // da página; aqui só vale o que vem ABAIXO do título, dentro da área do texto, e que não seja outro título
    pageBreakBefore: (no, seguintes) => !!no.headlineLevel && !!no.startPosition
      && !seguintes.some(n => !n.headlineLevel && n.startPosition && n.startPosition.top > no.startPosition.top && n.startPosition.top < 841.89 - 100),
    styles: {
      // S153 · issue 6: texto corrido 12, preto, sem recuo (item 2); quadros em letra 10 (itens 10 a 12); legendas 10, pretas, sem itálico (itens 8 e 9)
      // S263 · issue 295: títulos azul-escuro (a seção com o número na etiqueta azul) e as subseções em azul
      h1: { fontSize: 13, bold: true, color: NAVY, margin: [0, 16, 0, 7] },
      h2: { fontSize: 12, bold: true, color: AZN, margin: [0, 11, 0, 5] },
      h3: { fontSize: 11, bold: true, color: NAVY, margin: [0, 6, 0, 2] },
      par: { fontSize: 12, lineHeight: 1.25, alignment: 'justify', color: PRETO, margin: [0, 0, 0, 7] },
      lista: { fontSize: 12, lineHeight: 1.2, color: PRETO },
      th: { fontSize: 10, bold: true, color: '#FFFFFF', alignment: 'center' },   // S263: o cabeçalho do quadro em azul-escuro
      thl: { fontSize: 10, bold: true, color: CZN },
      td: { fontSize: 10 },
      legenda: { fontSize: 10, bold: true, alignment: 'center', color: NAVY, margin: [0, 3, 0, 0] },
      formula: { fontSize: 11, margin: [0, 1, 0, 1] }, formulaRes: { fontSize: 11.5, bold: true, color: PRETO },
      refNorma: { fontSize: 10, color: CLARO, margin: [0, 8, 0, 0] },
      resConta: { fontSize: 12, bold: true, color: PRETO },
      caixaPmta: { fontSize: 13, bold: true, color: NAVY, alignment: 'center' },
      nota: { fontSize: 8, italics: true, color: CLARO },
      destaque: { fontSize: 12, bold: true, margin: [0, 6, 0, 10] },
      sumario: { fontSize: 20, bold: true, color: NAVY },   // S268 · issue 308
      // S263 · issue 295: a capa nova
      capaSobre: { fontSize: 11, bold: true, color: CZN, characterSpacing: 1 }, capaTipo: { fontSize: 11, bold: true, color: CZN, characterSpacing: 1 },
      capaTitulo: { fontSize: 24, bold: true, color: NAVY }, capaTag: { fontSize: 40, bold: true, color: AZN },
      capaSub: { fontSize: 11, color: CZN, margin: [0, 0, 0, 0] }, capaRot: { fontSize: 7.5, color: CZN, characterSpacing: 0.4 }, capaVal: { fontSize: 13, bold: true, color: NAVY },
      capaRotL: { fontSize: 10.5, color: CZN }, capaValL: { fontSize: 10.5, color: '#1A2433' }, capaPlh: { fontSize: 9.5, color: CZN }, capaRodape: { fontSize: 10, alignment: 'right', color: CZN },
      cabNum: { fontSize: 10, bold: true, color: NAVY }, cabTxt: { fontSize: 8.5, color: CZN }, cabMin: { fontSize: 10 }, cabPag: { fontSize: 8.5, bold: true, color: '#FFFFFF' },   // S153 · item 4
      rod: { fontSize: 8, color: '#FFFFFF' }, rodCar: { fontSize: 7.5, color: CZN }, rodBold: { fontSize: 8.5, bold: true, color: '#FFFFFF' }   // S153 · item 5; S263: na faixa azul-escura
    },
    defaultStyle: { font: 'Roboto', fontSize: 10, color: PRETO }
  };
}

const LaudoPDF = { textosCaldeira, terceiroValida, recsCaldeira, recsDoLaudo, recsPortal, motivoEtapa1, obsEtapa1, ciclosFeitos, textoUmCiclo, montar, fotosDoLaudo, anexosDoLaudo, documentosAfericao, espessuras, memoria, geoDe, fmt, dimsImg, tamAssinatura, ASS_LARG, ASS_SEM_LIMITE, grade1mais2, indicadoMedio, get logoEmpresa() { return EMP().logo || null; }, get seloEmpresa() { return EMP().selo || null; }, empresa: EMP, cidadeLaudo, prazoReduzido, prazosNorma, prazoRotulo, prazosRedTxt, pressaoAbaixo, tipoRec, semFrase, pressaoVars, dataAfericao, versao: 'R06a-S353-2026-12-23', dadosEscondidos };
if (typeof module !== 'undefined' && module.exports) module.exports = LaudoPDF; else raiz.LaudoPDF = LaudoPDF;
})(typeof window !== 'undefined' ? window : globalThis);
