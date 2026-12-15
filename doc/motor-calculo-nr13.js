/**
 * Motor de cálculo NR-13 — TapFlow · módulo de inspeção
 * Versão R00.9 · 15/12/2026 (o tampo plano com nervuras: a PMTA pelo equipamento de referência, P_ref · 1,5·S / Sy, S312 · issue 375)
 * Versão R00.8 · 30/11/2026 (a válvula com 1 ciclo; mais ciclos com "Repetir teste", até 3; a 1ª abertura fora do esperado obriga a repetir, S255 · issue 279)
 * Versão R00.7 · 22/11/2026 (o assentamento maior que a abertura vira falta: confira a digitação, S220 · issue 240)
 * Versão R00.6 · 11/11/2026 (manômetro pela ASME B40.100 Grau D; teste da válvula pelas regras V1–V5; a etapa 1, S150 · item 81)
 * Versão R00.4 · 30/10/2026 (R00.3 + o teste de válvula com 3 ciclos: abertura e assentamento de cada um, S113)
 * Versão R00.3 · 24/10/2026 (R00.2 de 23/10 + a aferição de manômetro e o teste de válvula, R04a)
 *
 * Calcula espessura mínima requerida e PMTA de cada componente de um vaso de pressão
 * pela ASME VIII Div. 1, a PMTA governante, a categoria (NR-13 13.5.1.1) e as datas das
 * próximas inspeções (NR-13 13.5.4.5, estabelecimento sem SPIE).
 *
 * Unidades: pressão em MPa, comprimentos em mm, tensão em MPa.
 * Sem dependências. Funciona no navegador (Field e Manager) e no Node (testes).
 * Referência das fórmulas: inspecao-nr13/04-memoria-de-calculo.md
 *
 * (Cópia de `inspecao-nr13/codigo/motor-calculo-nr13.js`, do projeto, para o
 *  TapDoc do escritório — doc/. A fonte continua sendo a do projeto: mudou lá,
 *  copia aqui e troca o ?v= no doc/index.html.)
 */

const TIPOS = {
    costado: 'costado',                 // casco cilíndrico, tensão circunferencial — UG-27(c)(1)
    eliptico: 'eliptico',               // tampo elíptico 2:1 — UG-32(d)
    torisferico: 'torisferico',         // tampo torisférico ASME (raio da coroa L, junta 6%) — UG-32(e)
    hemisferico: 'hemisferico',         // tampo hemisférico (L = raio interno) — UG-32(f)
    conico: 'conico',                   // tampo cônico sem rebordo (α ≤ 30°) — UG-32(g)
    plano: 'plano',                     // tampo plano soldado/integral — UG-34 eq. (1)
    janela: 'janela',                   // janela de visita, calculada como tampo plano — UG-34 eq. (1)
    plano_nervurado: 'plano_nervurado', // tampo plano com nervuras (sem fórmula no código): pelo equipamento de referência — UG-23(c)
};

const ESPESSURA_MINIMA_ABSOLUTA = 1.5;  // mm — UG-16(b), sem a corrosão

function exigir(nome, valor) {
    if (typeof valor !== 'number' || !isFinite(valor) || valor <= 0) {
        throw new Error(`Valor inválido ou ausente para ${nome}: ${valor}`);
    }
}

/** Confere os dados geométricos de cada tipo e devolve o cosseno do cone, quando houver. */
function conferirComponente(c, E) {
    exigir('E', E);
    if (E > 1) throw new Error(`Eficiência de junta acima de 1: ${E}`);
    switch (c.tipo) {
        case TIPOS.costado:
        case TIPOS.eliptico:
            exigir('R', c.R); return null;
        case TIPOS.torisferico:
            exigir('L', c.L); return null;
        case TIPOS.hemisferico:
            exigir('L (raio interno)', c.L); return null;
        case TIPOS.conico:
            exigir('R', c.R); exigir('alfaGraus', c.alfaGraus);
            if (c.alfaGraus > 30) throw new Error(`Cone com semiângulo ${c.alfaGraus}° > 30°: fora da UG-32(g) (ver Apêndice 1-5)`);
            return Math.cos((c.alfaGraus * Math.PI) / 180);
        case TIPOS.plano:
        case TIPOS.janela:
            exigir('d', c.d); exigir('C', c.C); return null;
        case TIPOS.plano_nervurado:
            // S312: Pref = pressão do teste hidrostático aprovado de um vaso de mesma construção; Sy = escoamento;
            // tRef = espessura do tampo da referência. Nenhuma medida das nervuras.
            exigir('Pref', c.Pref); exigir('Sy', c.Sy); exigir('tRef', c.tRef); return null;
        default:
            throw new Error(`Tipo de componente desconhecido: ${c.tipo}`);
    }
}

/**
 * Espessura mínima requerida (mm) de um componente, sem corrosão.
 * c = { tipo, R, L, d, alfaGraus, C } · P pressão (MPa) · S tensão admissível (MPa) · E eficiência de junta.
 */
function espessuraMinima(c, P, S, E) {
    exigir('P', P); exigir('S', S);
    const cosA = conferirComponente(c, E);
    let e;
    switch (c.tipo) {
        case TIPOS.costado:
            if (S * E - 0.6 * P <= 0) throw new Error('S·E − 0,6·P ≤ 0: pressão alta demais para o material');
            e = (P * c.R) / (S * E - 0.6 * P); break;
        case TIPOS.eliptico:
            e = (P * c.R) / (S * E - 0.1 * P); break;
        case TIPOS.torisferico:
            e = (0.885 * P * c.L) / (S * E - 0.1 * P); break;
        case TIPOS.hemisferico:
            e = (P * c.L) / (2 * S * E - 0.2 * P); break;
        case TIPOS.conico:
            if (S * E - 0.6 * P <= 0) throw new Error('S·E − 0,6·P ≤ 0: pressão alta demais para o material');
            e = (P * c.R) / (cosA * (S * E - 0.6 * P)); break;
        case TIPOS.plano_nervurado: {
            // a inversa da pmta(): até a PMTA da referência a espessura pedida é tRef·√(P / Pnerv)
            const pn = pmtaNervurado(c, S);
            if (P > pn) throw new Error('Tampo com nervuras: a pressão passa da PMTA comprovada pela referência (' + pn.toFixed(3) + ' MPa)');
            e = c.tRef * Math.sqrt(P / pn); break;
        }
        default: // plano e janela
            e = c.d * Math.sqrt((c.C * P) / (S * E));
    }
    if (!(e > 0) || !isFinite(e)) throw new Error(`Espessura requerida inválida (${e}): conferir os dados`);
    return e;
}

/** PMTA (MPa) de um componente com a espessura medida t (mm), já descontada a corrosão futura se houver. */
function pmta(c, t, S, E) {
    exigir('t', t); exigir('S', S);
    const cosA = conferirComponente(c, E);
    switch (c.tipo) {
        case TIPOS.costado: return (S * E * t) / (c.R + 0.6 * t);
        case TIPOS.eliptico: return (S * E * t) / (c.R + 0.1 * t);
        case TIPOS.torisferico: return (S * E * t) / (0.885 * c.L + 0.1 * t);
        case TIPOS.hemisferico: return (2 * S * E * t) / (c.L + 0.2 * t);
        case TIPOS.conico: return (S * E * t * cosA) / (c.R + 0.6 * t * cosA);
        case TIPOS.plano_nervurado: return pmtaNervurado(c, S) * Math.min(1, (t / c.tRef) * (t / c.tRef));
        default: return (t * t * S * E) / (c.d * c.d * c.C); // plano e janela
    }
}

/**
 * S312 · tampo plano com nervuras: o tampo da referência passou no teste a Pref sem escoar (σ ≤ Sy); com a tensão
 * proporcional à pressão, a PMTA que deixa a maior tensão em 1,5·S (membrana + flexão, UG-23(c)) é Pref · 1,5·S / Sy.
 * Tampo mais fino que o da referência: × (t / tRef)² (pmta). Não usa E.
 */
function pmtaNervurado(c, S) { return c.Pref * 1.5 * S / c.Sy; }

/**
 * Avisos de validade das fórmulas para um componente (não impedem o cálculo, aparecem na revisão).
 */
function avisosDoComponente(c, P, S, E, t) {
    const av = [];
    if (c.tipo === TIPOS.costado) {
        if (P > 0.385 * S * E) av.push('Costado: P > 0,385·S·E — parede espessa, a UG-27 não vale (Apêndice 1-2).');
        if (t != null && t > c.R / 2) av.push('Costado: t > R/2 — parede espessa, a UG-27 não vale (Apêndice 1-2).');
    }
    if (c.tipo === TIPOS.hemisferico) {
        if (P > 0.665 * S * E) av.push('Hemisférico: P > 0,665·S·E — fora da UG-32(f) (Apêndice 1-3).');
        if (t != null && t > 0.356 * c.L) av.push('Hemisférico: t > 0,356·L — fora da UG-32(f) (Apêndice 1-3).');
    }
    if (c.tipo === TIPOS.eliptico) av.push('Elíptico: a fórmula vale só para a relação 2:1 (D/2h = 2). Outra relação exige o Apêndice 1-4(c).');
    if (c.tipo === TIPOS.torisferico) {
        av.push('Torisférico: a fórmula vale para rebordo de 6% de L e L ≤ diâmetro externo. Fora disso, Apêndice 1-4(d).');
        if (t != null && t / c.L < 0.002) av.push('Torisférico: t/L < 0,002 — aplicar o Apêndice 1-4(f).');
    }
    if (c.tipo === TIPOS.conico) av.push('Cone: o reforço da junção cone-cilindro (Apêndice 1-5) não é verificado pelo sistema.');
    if (c.tipo === TIPOS.janela && c.aparafusada !== false) {
        av.push('Janela de visita: se a tampa for aparafusada, a UG-34 exige a eq. (2), com a carga dos parafusos. O cálculo usa a eq. (1), de tampo soldado.');
    }
    if (c.tipo === TIPOS.plano_nervurado) {
        av.push('Tampo plano com nervuras: o ASME VIII-1 não tem fórmula (a UG-34 é do tampo sem reforço). A PMTA vem do teste hidrostático aprovado de um vaso de mesma construção (P_ref · 1,5·S / Sy, UG-23(c)).');
        if (t != null && c.tRef > 0 && t < c.tRef) av.push('Tampo com nervuras: a espessura medida é menor que a do tampo da referência; a PMTA foi reduzida por (t / t_ref)².');
    }
    return av;
}

/**
 * Menor leitura de uma lista — sempre comparando NÚMEROS.
 * (O TapDoc comparava textos: "10.08" < "9.95" dava verdadeiro e a mínima saía errada.)
 */
function minimaLeituras(leituras) {
    // C3 (R00.2): leitura que não é número ('abc', '1O.08' com a letra O) é ERRO, não some em silêncio.
    // Vazio (null, '') é só "sem leitura".
    const nums = leituras.filter((x) => x != null && String(x).trim() !== '').map((x) => {
        const v = typeof x === 'number' ? x : Number(String(x).trim().replace(',', '.'));
        if (typeof v !== 'number' || !isFinite(v)) throw new Error(`Leitura inválida: ${x}`);
        return v;
    });
    if (!nums.length) return null;
    return Math.min(...nums);
}

/** Categoria (NR-13 Tabela 1): linha = classe do fluido, coluna = grupo de potencial de risco. */
const CATEGORIA = {
    A: ['I', 'I', 'II', 'III', 'III'],
    B: ['I', 'II', 'III', 'IV', 'IV'],
    C: ['I', 'II', 'III', 'IV', 'V'],
    D: ['II', 'III', 'IV', 'V', 'V'],
};

/**
 * Grupo de potencial de risco pelo produto P·V (P em MPa, em módulo; V em m³) — NR-13 13.5.1.1.3.
 * Limites inferiores inclusivos: G1 ≥ 100; G2 ≥ 30; G3 ≥ 2,5; G4 ≥ 1; G5 < 1.
 */
function grupoRisco(pMPa, vM3) {
    const pv = Math.abs(pMPa) * vM3;
    if (pv >= 100) return 1;
    if (pv >= 30) return 2;
    if (pv >= 2.5) return 3;
    if (pv >= 1) return 4;
    return 5;
}

function categoria(classeFluido, pMPa, vM3) {
    // C1 (R00.2): pressão ausente não vira categoria V. Negativa (vácuo) vale; zero não.
    if (typeof pMPa !== 'number' || !isFinite(pMPa) || pMPa === 0) throw new Error(`Pressão de operação inválida ou ausente: ${pMPa}`);
    const linha = CATEGORIA[String(classeFluido || '').toUpperCase()];   // C4: classe minúscula vale (o banco aceita)
    if (!linha) throw new Error(`Classe de fluido inválida: ${classeFluido}`);
    exigir('V', vM3);
    const grupo = grupoRisco(pMPa, vM3);
    const avisos = pMPa < 0 ? ['Vaso sob vácuo: a pressão externa (UG-28) não é calculada pelo sistema.'] : [];
    return { pv: Math.abs(pMPa) * vM3, grupo, categoria: linha[grupo - 1], avisos };
}

/** Prazos máximos (anos) sem SPIE — NR-13 Tabela 2 e as exceções 13.5.1.6.1 e 13.5.4.8. */
const PRAZOS = { I: [1, 3], II: [2, 4], III: [3, 6], IV: [4, 8], V: [5, 10] };

function prazos(cat, opcoes = {}) {
    if (opcoes.semCodigoConstrucao) return { externo: 1, interno: 3, regra: '13.5.1.6.1' };
    if (!PRAZOS[cat]) throw new Error(`Categoria inválida: ${cat}`);
    // 13.5.4.8: abaixo de 0 °C, e só quando a experiência mostra que não há deterioração.
    // Interno: quando exigido pelo código de construção ou a critério do PLH (null = o PLH informa).
    if (opcoes.temperaturaAbaixoDeZeroSemDeterioracao) return { externo: 2, interno: null, regra: '13.5.4.8' };
    const [ext, int] = PRAZOS[cat];
    return { externo: ext, interno: int, regra: '13.5.4.5 (sem SPIE)' };
}

function somarAnos(dataISO, anos) {
    const d = new Date(dataISO + 'T12:00:00');
    d.setFullYear(d.getFullYear() + anos);
    return d.toISOString().slice(0, 10);
}

/**
 * Cálculo completo de um vaso.
 * vaso = { pOperacaoMPa, S, corrosaoMm?, componentes: [{ id, nome, tipo, E, R|L|d|alfaGraus|C, leituras: [] | tMin }] }
 * corrosaoMm: sobre-espessura de corrosão somada à espessura requerida e descontada da medida na PMTA (padrão 0).
 */
function calcularVaso(vaso) {
    const P = vaso.pOperacaoMPa;
    const cor = vaso.corrosaoMm || 0;
    if (cor < 0) throw new Error(`Corrosão negativa: ${cor}`);   // C2 (R00.2): não contorna o mínimo de 1,5 mm
    const avisos = [];
    const comps = vaso.componentes.map((c) => {
        const tMin = c.tMin != null ? c.tMin : minimaLeituras(c.leituras || []);
        const eCalc = espessuraMinima(c, P, vaso.S, c.E);
        const eMin = Math.max(eCalc, ESPESSURA_MINIMA_ABSOLUTA) + cor;
        const tUtil = tMin != null ? tMin - cor : null;
        const pm = tUtil != null && tUtil > 0 ? pmta(c, tUtil, vaso.S, c.E) : null;
        const av = avisosDoComponente(c, P, vaso.S, c.E, tMin);
        if (eCalc < ESPESSURA_MINIMA_ABSOLUTA) av.push(`${c.nome}: espessura calculada abaixo de 1,5 mm — vale o mínimo da UG-16(b).`);
        if (tMin == null) av.push(`${c.nome}: sem leitura — fica fora do governante.`);   // C4 (R00.2)
        avisos.push(...av);
        return {
            id: c.id, nome: c.nome, tipo: c.tipo,
            eMin, tMin, pmtaMPa: pm,
            abaixoDaMinima: tMin != null && tMin < eMin,
            avisos: av,
        };
    });
    const comPmta = comps.filter((c) => c.pmtaMPa != null);
    const governante = comPmta.reduce((a, b) => (b.pmtaMPa < a.pmtaMPa ? b : a), comPmta[0] || null);
    return {
        componentes: comps,
        governante: governante ? { id: governante.id, nome: governante.nome, pmtaMPa: governante.pmtaMPa } : null,
        pmtaAbaixoDaOperacao: governante ? governante.pmtaMPa < P : null,
        avisos,
    };
}

// ════════════════════════════════════════════════════════════════════════════
// R00.3 · AFERIÇÃO DE MANÔMETRO E TESTE DE VÁLVULA (R04a, 24/10/2026)
// Procedimento PR-ENG-001. Pressões na unidade do instrumento (a mesma nas
// leituras, na faixa, na resolução e na U do padrão); a válvula converte para
// MPa só para a tolerância ASME e a PMTA.
// ════════════════════════════════════════════════════════════════════════════
// Dentro de uma função: o motor é carregado como script comum nas páginas, e nomes soltos
// (num, deMPa, media…) colidiriam com os da página.
const R04 = (() => {
const UNIDADES_MPA = { 'MPa': 1, 'bar': 0.1, 'kgf/cm2': 0.0980665, 'psi': 0.00689476, 'kPa': 0.001 };

function paraMPa(v, unidade) {
    const f = UNIDADES_MPA[unidade];
    if (!f) throw new Error('Unidade desconhecida: ' + unidade);
    return v * f;
}
function deMPa(v, unidade) { return v / paraMPa(1, unidade); }

/** Tolerância do manômetro: ASME B40.100, Grau D (R00.6 · item 81 da lista, decisão do Bruno, 11/11/2026, 13h43):
 *  ±5% do fundo de escala em qualquer ponto, inclusive no zero (0 a 16 bar: ±0,8 bar).
 *  O fundo de escala é a escala de indicação (fim − início). Antes: NBR 14105-1 classe B (R00.5) e ±20/10/5% (24/10). */
const CLASSE_MANOMETRO = { nome: 'D', meio: 0.05, pontas: 0.05, norma: 'ASME B40.100, Grau D (±5% do fundo de escala)' };
function toleranciaManometro(nominal, faixaIni, faixaFim, refPadrao, resolucao) {
    const fundo = faixaFim - faixaIni, pos = (nominal - faixaIni) / fundo;
    const zero = Math.abs(nominal - faixaIni) < 1e-9;
    const pct = !zero && pos >= 0.25 && pos <= 0.75 ? CLASSE_MANOMETRO.meio : CLASSE_MANOMETRO.pontas;
    return { pct, tol: pct * fundo, trecho: zero ? 'zero' : pos < 0.25 ? '0–25%' : pos <= 0.75 ? '25–75%' : '75–100%', classe: CLASSE_MANOMETRO.nome };
}

function media(xs) { return xs.reduce((a, b) => a + b, 0) / xs.length; }
function desvio(xs) {
    if (xs.length < 2) return 0;
    const m = media(xs);
    return Math.sqrt(xs.reduce((a, x) => a + (x - m) * (x - m), 0) / (xs.length - 1));
}
function num(v) {
    if (v === null || v === undefined || v === '') return null;
    const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.'));
    if (!Number.isFinite(n)) throw new Error('Valor inválido: ' + v);
    return n;
}

/**
 * Aferição de manômetro: 3 cargas e 3 descargas por ponto.
 * a = { faixaIni, faixaFim, resolucao, uPadrao, kPadrao,
 *       pontos: [{ nominal, leituras: [{ sentido: 'carga'|'descarga', padrao, indicado }] }] }
 * Incerteza (GUM / EA-4/02): raiz da soma dos quadrados de tipo A (desvio dos 6 erros ÷ √n),
 * resolução ÷ (2√3) e U/k do padrão; U = 2 · uc.
 */
function afericaoManometro(a) {
    const faltas = [], avisos = [];
    // R00.6 · item 81 (decisão 11): reprovado na etapa 1 (inspeção visual e funcional) = aferição feita, NÃO CONFORME, etapa 2 não aplicável
    if (a.etapa1 && a.etapa1.ok === false) {
        if (!(a.etapa1.defeitos || []).length && !String(a.etapa1.obs || '').trim()) faltas.push('Etapa 1: diga o que tem de errado.');
        return { aprovado: false, completo: !faltas.length, etapa1: true, faltas, avisos, pontos: [], erroMax: null, Umax: null };
    }
    const ini = num(a.faixaIni), fim = num(a.faixaFim), res = num(a.resolucao);
    const uPad = num(a.uPadrao), kPad = num(a.kPadrao) || 2;
    if (ini === null || fim === null || !(fim > ini)) faltas.push('Informe a faixa de indicação (o fim maior que o início).');
    if (!(res > 0)) faltas.push('Informe a resolução de leitura.');
    if (uPad === null || !(uPad >= 0)) faltas.push('O padrão está sem a incerteza (U) no cadastro.');
    if (faltas.length) return { aprovado: false, completo: false, faltas, avisos, pontos: [] };
    const pontos = (a.pontos || []).map((p) => {
        const nominal = num(p.nominal);
        const ls = (p.leituras || []).map((l) => ({ sentido: l.sentido, padrao: num(l.padrao), indicado: num(l.indicado) }))
            .filter((l) => l.padrao !== null && l.indicado !== null);
        const nc = ls.filter((l) => l.sentido === 'carga').length, nd = ls.filter((l) => l.sentido === 'descarga').length;
        const r = { nominal, n: ls.length, completo: nc >= 3 && nd >= 3 };
        if (!ls.length) return r;
        const erros = ls.map((l) => l.indicado - l.padrao);
        r.refPadrao = media(ls.map((l) => l.padrao));
        r.erroMedio = media(erros);
        const tl = toleranciaManometro(nominal, ini, fim, r.refPadrao, res);
        Object.assign(r, tl);
        const uA = desvio(erros) / Math.sqrt(erros.length), uRes = res / (2 * Math.sqrt(3)), uP = uPad / kPad;
        r.uc = Math.sqrt(uA * uA + uRes * uRes + uP * uP);
        r.U = 2 * r.uc;
        r.ok = Math.abs(r.erroMedio) <= r.tol + 1e-9;
        r.padraoInadequado = r.trecho !== 'zero' && uPad > r.tol / 4 + 1e-12;   // no zero a tolerância é a resolução
        return r;
    });
    const naoZero = pontos.filter((p) => p.nominal !== null && Math.abs(p.nominal - ini) > 1e-9);
    if (naoZero.length < 3) faltas.push('Afira pelo menos 3 pontos além do zero.');
    if (!naoZero.some((p) => (p.nominal - ini) / (fim - ini) > 0.75)) faltas.push('Afira pelo menos um ponto acima de 75% da faixa.');
    pontos.forEach((p) => { if (!p.completo) faltas.push('Ponto ' + p.nominal + ': faltam leituras (3 cargas e 3 descargas).'); });
    pontos.filter((p) => p.padraoInadequado).forEach((p) => avisos.push('Ponto ' + p.nominal + ': padrão inadequado (U do padrão maior que 1/4 da tolerância).'));
    pontos.filter((p) => p.ok === false).forEach((p) => avisos.push('Ponto ' + p.nominal + ': erro ' + p.erroMedio.toFixed(3) + ' fora da tolerância ±' + p.tol.toFixed(3) + '.'));
    const completo = !faltas.length;
    const com = pontos.filter((p) => p.erroMedio !== undefined);
    return {
        completo, faltas, avisos, pontos,
        aprovado: completo && pontos.every((p) => p.ok),
        erroMax: com.length ? Math.max(...com.map((p) => Math.abs(p.erroMedio))) : null,
        Umax: com.length ? Math.max(...com.map((p) => p.U)) : null,
    };
}

/** Tolerância ASME da abertura (UG-126(d)): só informativa desde o R00.6 (V3: saiu do critério). Em MPa. */
function toleranciaValvulaMPa(ajusteMPa) {
    return ajusteMPa <= 70 * 0.00689476 + 1e-12 ? 2 * 0.00689476 : 0.03 * ajusteMPa;
}

/**
 * Teste da válvula (R00.6 · item 81, regras V1–V5 de 11/11/2026; R00.8 · S255 · issue 279, decisão do Bruno de 30/11):
 * V1 (R00.8) 1 ciclo (abertura + assentamento) obrigatório; o inspetor pode repetir até 3 ("Repetir teste"); cada ciclo
 *    começado precisa dos dois números; os ciclos contam até o último com algum número (os vazios do fim não contam);
 *    com 1 ciclo só e a abertura acima da PMTA ou na operação (ou abaixo), falta repetir o teste (opção B do Bruno)
 *    antes do motivo; as aferições antigas, com 3 ciclos, continuam valendo como foram gravadas;
 * V2 reajustada: antes, 1 "abertura encontrada" (só registro); sem ajuste, a 1ª abertura vale como encontrada;
 * V3 critério: as aberturas ≤ PMTA (NR-13 13.5.1.2 "a") e acima da pressão máxima de operação (sem a tolerância do ajuste);
 * V4 acima da PMTA: não é aprovada; sem ajuste possível, reprovada com o motivo; abaixo da operação: sem ajuste possível, o motivo escrito;
 * V5 a frase do certificado usa a MAIOR das aberturas.
 * v = { unidade, aberturas: [a1 (, a2, a3)], assentamentos: [s1 (, s2, s3)], reajustada, encontrada, pmtaMPa, operMPa,
 *       motivoAcima, motivoAbaixo, etapa1: { ok:false, defeitos:[], obs } }
 */
const CICLOS_MAX = 3;   // R00.8 · issue 279: o inspetor repete o teste até 3 ciclos
const FALTA_REPETIR = 'Abertura fora do esperado no 1º ciclo: repita o teste antes de fechar o resultado.';   // = tf__afericao_calcular (464)
function testeValvula(v) {
    const faltas = [], avisos = [];
    const un = v.unidade || 'bar';
    if (v.etapa1 && v.etapa1.ok === false) {
        if (!(v.etapa1.defeitos || []).length && !String(v.etapa1.obs || '').trim()) faltas.push('Etapa 1: diga o que tem de errado.');
        return { aprovada: false, completo: !faltas.length, grave: false, etapa1: true, faltas, avisos };
    }
    const ab = (Array.isArray(v.aberturas) ? v.aberturas : []).map(num), as = Array.isArray(v.assentamentos) ? v.assentamentos.map(num) : [];
    // R00.8 · issue 279: os ciclos vão até o último com algum número (mínimo 1); cada um precisa da abertura e do assentamento
    let nc = 1;
    for (let k = 0; k < Math.max(ab.length, as.length); k++) if (ab[k] != null || as[k] != null) nc = k + 1;
    if (nc > CICLOS_MAX) faltas.push('No máximo ' + CICLOS_MAX + ' ciclos.');
    for (let k = 0; k < Math.min(nc, CICLOS_MAX); k++) {
        if (ab[k] == null) faltas.push('Ciclo ' + (k + 1) + ': informe a abertura.');
        if (as[k] == null) faltas.push('Ciclo ' + (k + 1) + ': informe o assentamento.');
    }
    const enc = num(v.encontrada);
    if (v.reajustada && enc === null) faltas.push('Reajustada: informe antes a abertura encontrada (como chegou).');
    if (faltas.length) return { aprovada: false, completo: false, grave: false, faltas, avisos, ciclos: nc };
    const abv = ab.slice(0, nc), asv = as.slice(0, nc);
    const maxM = paraMPa(Math.max(...abv), un), minM = paraMPa(Math.min(...abv), un);
    const r = { completo: true, faltas, avisos, ciclos: nc, media: media(abv), abertMax: Math.max(...abv), encontrada: v.reajustada ? enc : abv[0], reajustada: !!v.reajustada };
    // R00.7 · issue 240: o assentamento maior que a abertura é fisicamente impossível (Bruno, 22/11): erro de digitação.
    // Não reprova mais: vira falta (não deixa enviar) com o ciclo, igual ao banco (tf__afericao_calcular, 451).
    r.assentamentoOk = abv.every((x, k) => asv[k] <= x + 1e-9);   // abv e asv têm os mesmos nc ciclos (R00.8)
    abv.forEach((x, k) => { if (asv[k] > x + 1e-9) faltas.push('O assentamento do ciclo ' + (k + 1) + ' está maior que a abertura: confira a digitação.'); });
    r.assentamentoMedio = media(asv);
    const pm = num(v.pmtaMPa), op = num(v.operMPa);
    r.acimaPMTA = pm !== null && maxM > pm + 1e-9;
    r.abaixoOperacao = op !== null && minM <= op + 1e-9;
    // R00.8 · issue 279 (opção B do Bruno, 30/11): com 1 ciclo só, a abertura fora do esperado pede outro ciclo antes do motivo
    r.repetir = nc === 1 && (r.acimaPMTA || r.abaixoOperacao);
    if (r.repetir) faltas.push(FALTA_REPETIR);
    if (r.acimaPMTA) {
        avisos.push('Abre acima da PMTA (' + deMPa(pm, un).toFixed(2) + ' ' + un + '): reajuste a válvula (NR-13 13.5.1.2 "a").');
        if (!r.repetir && !String(v.motivoAcima || '').trim()) faltas.push('Acima da PMTA: reajuste a válvula; sem ajuste possível, escreva o motivo (fica reprovada).');
    }
    if (r.abaixoOperacao) {
        avisos.push('Abre na pressão de operação (' + deMPa(op, un).toFixed(2) + ' ' + un + ') ou abaixo: vai abrir com o vaso trabalhando; reajuste.');
        if (!r.repetir && !String(v.motivoAbaixo || '').trim()) faltas.push('Abaixo da operação: reajuste a válvula; sem ajuste possível, escreva o motivo (o PLH vê na revisão).');
    }
    if (pm === null) avisos.push('Sem a PMTA vigente: a abertura não foi conferida contra ela.');
    r.completo = !faltas.length;
    r.grave = r.acimaPMTA;
    r.aprovada = r.completo && !r.acimaPMTA;
    return r;
}
    return { UNIDADES_MPA, paraMPa, deMPa, toleranciaManometro, CLASSE_MANOMETRO, afericaoManometro, toleranciaValvulaMPa, testeValvula, CICLOS_MAX, FALTA_REPETIR };
})();

const MotorNR13 = {
    TIPOS, ESPESSURA_MINIMA_ABSOLUTA, espessuraMinima, pmta, avisosDoComponente, minimaLeituras,
    grupoRisco, categoria, prazos, somarAnos, calcularVaso,
    // R00.3 · R04a
    UNIDADES_MPA: R04.UNIDADES_MPA, paraMPa: R04.paraMPa, deMPa: R04.deMPa, toleranciaManometro: R04.toleranciaManometro, CLASSE_MANOMETRO: R04.CLASSE_MANOMETRO,
    afericaoManometro: R04.afericaoManometro, toleranciaValvulaMPa: R04.toleranciaValvulaMPa, testeValvula: R04.testeValvula,
    CICLOS_MAX: R04.CICLOS_MAX, FALTA_REPETIR: R04.FALTA_REPETIR,   // R00.8
    versao: 'R00.9-2026-12-15',
};

if (typeof module !== 'undefined' && module.exports) module.exports = MotorNR13;
if (typeof window !== 'undefined') window.MotorNR13 = MotorNR13;
