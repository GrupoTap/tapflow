/* placa-pdf.js · P6 (S372 · issue 472: v.portal_link) · P5 (S352 · issue 276) — a arte da PLACA DE IDENTIFICAÇÃO do vaso e a da PLACA DE DESENQUADRAMENTO, para a gráfica.
   (P1, S155 · issue 8: a placa de identificação; P3: o modelo 'desenquadramento', 140 × 90 mm, amarelo e preto — gerarDesenq.)
   Puro: dados do vaso + contornos das letras (vendor/placa-letras.js) + biblioteca de QR code (vendor/qrcode.js)
   → os bytes de um PDF de 120 × 100 mm.

   O que a gráfica pediu (Bruno, 12/11/2026):
     · LETRAS EM CURVAS: nenhum texto vai como fonte; cada letra é desenhada pelo contorno (o PDF não tem fonte nenhuma);
     · CMYK: toda cor é escrita em CMYK (operadores k/K e o degradê do símbolo em DeviceCMYK); o preto é só K;
     · SEM MARGEM: a página tem exatamente o tamanho da placa (sem sobra para corte, sem marcas).
   Por isso o PDF é escrito aqui mesmo, operador por operador (sem pdfmake nem pdf-lib): uma página, um conteúdo, um degradê.

   Modelos (os dois primeiros da issue 8):
     · 'vaso'  — uma câmara, uma PMTA;
     · '2pmta' — duas PMTA: vácuo (interna e externa) ou duas câmaras (casco e tubo).
     · 'caldeira' — P5 (S352 · issue 276, CA10): os campos da NR-13 13.4.1.3 e os da placa de caldeira que a inspetora já usava.
   Tanque/tubulação ficam para depois: modelo() devolve o motivo.

   As pressões chegam em MPa (regra 4 do TapDoc) e saem na placa em kgf/cm², como no modelo de hoje. */
(function (raiz) {
'use strict';
const VERSAO = 'P6';   // P6 (S372 · issue 472): sem o link do TapWeb antigo, o QR da ficha no portal novo (v.portal_link)
// const VERSAO = 'P5';   // P5 (S352 · issue 276, CA10): o modelo 'caldeira'
// const VERSAO = 'P4';   // P4 (S294 · VD6): sem o nome de nenhuma empresa no código (o aviso do cabeçalho diz "da empresa"); o logo em vetor segue em vendor/placa-letras.js
// const VERSAO = 'P3';   // P3 (S277 · issue 273, PL1–PL6): o modelo 'desenquadramento' (gerarDesenq, faltasDesenq, camposDesenq), 140 × 90 mm, amarelo e preto, com a frase e a transcrição do item aprovadas pelo PLH (placa_desenq), a portaria pelo nr13_portaria e a faixa com a identificação, o tipo, o nº R e a data
// const VERSAO = 'P2';   // P2 (S210 · issue 215): o QR code pela imagem baixada do TapWeb (lerQR guarda os módulos; a placa os desenha em vetor); sem ela, pelo link, como no P1
const MM = 72 / 25.4, W = 120 * MM, H = 100 * MM;
const KGF = 10.197162;                                   // 1 MPa em kgf/cm²

// cores (CMYK, de 0 a 1)
const PRETO = [0, 0, 0, 1], BRANCO = [0, 0, 0, 0], FUNDO = [0, 0, 0, 0.07];
const AZUL = [0.99, 0.32, 0.01, 0], NOME = [0, 0, 0, 0.70];        // o azul do arquivo oficial; o nome em cinza (identidade nova)
const GRAD = { de: [1, 0.86, 0.25, 0.01], ate: [0.79, 0.32, 0.01, 0] };   // o degradê do símbolo, do arquivo oficial
const LOGO_L = 368.7, LOGO_A = 88.7;                    // largura e altura do logo sem o ® (unidades do arquivo)

const n2 = (v) => { const s = (Math.round(v * 100) / 100).toFixed(2); return s.replace(/\.?0+$/, '') || '0'; };
const num = (v, casas) => (v == null || v === '' || !isFinite(Number(v))) ? '' : Number(v).toFixed(casas).replace('.', ',');
const kgf = (mpa) => (mpa == null || mpa === '' || !isFinite(Number(mpa))) ? '' : num(Number(mpa) * KGF, 2);
const limpo = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

// ── o modelo e o que falta ──────────────────────────────────────────────────
// P6 · issue 472: o link do QR. O colado do TapWeb antigo manda; sem ele, o da ficha no portal novo (juntarQR, só cliente do portal).
function linkDe(v){ return limpo(v.tapweb_link) || limpo(v.portal_link); }
function camarasDe(v){ return (v.camaras || []).filter(Boolean); }
function modelo(v){
  const tipo = v.nr13_tipo || 'vaso', cs = camarasDe(v);
  if (tipo === 'caldeira') return { modelo: 'caldeira' };
  if (tipo !== 'vaso') return { modelo: null, motivo: 'A placa de ' + (tipo === 'tubulacao' ? 'tubulação' : tipo) + ' ainda não é gerada pelo sistema (só vaso, vaso com 2 PMTA e caldeira).' };
  if (!cs.length) return { modelo: null, motivo: 'O vaso não tem câmara no resultado.' };
  const ext = cs.filter(c => c.pmta_externa_mpa != null);
  if (cs.length === 1) return { modelo: ext.length ? '2pmta' : 'vaso' };
  if (cs.length === 2 && !ext.length) return { modelo: '2pmta' };
  return { modelo: null, motivo: 'Vaso com mais de duas PMTA: a placa ainda é feita à mão.' };
}
/** O que impede a placa de sair (lista vazia = pode gerar). */
function faltas(v){
  const f = [], m = modelo(v), cald = m.modelo === 'caldeira', do_ = cald ? 'da caldeira' : 'do vaso';
  if (!m.modelo) f.push(m.motivo);
  if (!limpo(v.tag)) f.push('Falta a TAG ' + do_ + '.');
  if (!linkDe(v) && !qrDeTexto(v.tapweb_qr)) f.push('Falta o QR code ' + do_ + ' no TapWeb (a imagem baixada do TapWeb ou o link da ficha).');   // P2 · issue 215
  if (!limpo(v.numero_tap)) f.push('Falta o Nº TAP ' + do_ + '.');
  if (!limpo(v.categoria)) f.push('Falta a categoria (resultado liberado).');
  if (cald && v.pmta_mpa == null) f.push('Falta a PMTA aprovada pelo PLH.');
  if (m.modelo && !cald && camarasDe(v).some(c => c.pmta_mpa == null)) f.push('Falta a PMTA no resultado.');
  return f;
}
function codigoDe(v){
  if (v.sem_codigo_construcao) return 'Sem código de construção';
  const c = limpo(v.codigo_construcao), e = limpo(v.codigo_edicao);
  if (c) return c + (e ? ' / ' + e : '');
  if (v.nr13_tipo === 'caldeira') return 'ASME Seção I - Adotado';   // P5: a caldeira é calculada pela ASME I
  return 'ASME Seção VIII Divisão 1 - Adotado';          // sem código na placa nem no prontuário: o adotado para o cálculo (texto do laudo)
}
function fluidoDe(v){
  const fs = []; camarasDe(v).forEach(c => { const f = limpo(c.fluido); if (f && fs.indexOf(f) < 0) fs.push(f); });
  return fs.length ? fs.join(' / ') : limpo(v.fluido);
}
function rotuloCamara(c, i, cs){
  if (cs.length === 1) return i === 0 ? 'INTERNA' : 'EXTERNA';
  const t = c.tipo === 'casco' ? 'CASCO' : c.tipo === 'tubo' ? 'TUBO' : c.tipo === 'camisa' ? 'CAMISA' : '';
  return t || limpo(c.nome).toUpperCase() || ('CÂMARA ' + (i + 1));
}
const TIPO_CALD = { flamotubular: 'Flamotubular', aquatubular: 'Aquatubular', mista: 'Mista' };
/** P5: os campos da placa da caldeira. Os que a NR-13 (13.4.1.3) exige e o cadastro não tem saem com um traço e um aviso. */
function camposCaldeira(v, ctx){
  const em = ctx.emissora || {}, avisos = [], nr = [];
  const c = { modelo: 'caldeira', tag: limpo(v.tag), fabricante: limpo(v.fabricante), serie: limpo(v.numero_serie), ano: v.ano_fabricacao ? String(v.ano_fabricacao) : '',
    categoria: limpo(v.categoria), tap: limpo(v.numero_tap), codigo: codigoDe(v), tipo: TIPO_CALD[v.tipo_caldeira] || '',
    vapor: num(v.producao_vapor_kgh, 0).replace(/\B(?=(\d{3})+$)/g, '.'), area: num(v.area_troca_m2, 1), volume: num(v.volume_m3, 3), fluido: limpo(v.fluido),
    cliente: limpo(ctx.cliente).toUpperCase(), qr: linkDe(v),
    emissora: { linhas: (em.linhas || []).map(limpo).filter(Boolean).slice(0, 2), cnpj: limpo(em.cnpj), site: limpo(em.site) },
    rotuloTeste: 'PRESSÃO DE TESTE:',   // Bruno, 23/12: serve para o teste de acumulação e para o hidrostático
    pressoes: [{ rotulo: '', pmta: kgf(v.pmta_mpa), pth: kgf(v.pth_mpa) }] };
  if (!c.fabricante){ c.fabricante = 'Não identificado'; avisos.push('Sem fabricante na ficha: sai "Não identificado".'); }
  [['serie', 'o número de série'], ['ano', 'o ano de fabricação'], ['vapor', 'a produção de vapor'], ['area', 'a superfície de aquecimento']].forEach(k => { if (!c[k[0]]){ c[k[0]] = '—'; nr.push(k[1]); } });
  if (nr.length) avisos.push('A NR-13 (13.4.1.3) pede na placa ' + nr.join(', ') + ': sem isso na Ficha da caldeira, sai um traço.');
  if (!c.pressoes[0].pth){ c.pressoes[0].pth = '—'; avisos.push('Sem a pressão de teste na ficha: sai um traço.'); }
  [['tipo', 'o tipo da caldeira'], ['volume', 'o volume'], ['fluido', 'o fluido']].forEach(k => { if (!c[k[0]]){ c[k[0]] = '—'; avisos.push('Sem ' + k[1] + ': sai um traço.'); } });
  if (Number(v.volume_m3) >= 100) avisos.push('Volume de ' + c.volume + ' m³: confira se não foi digitado em litros.');
  if (!v.sem_codigo_construcao && !limpo(v.codigo_construcao)) avisos.push('Sem código de construção na ficha: sai "ASME Seção I - Adotado".');
  if (!c.emissora.linhas.length || !c.emissora.cnpj) avisos.push('Faltam os dados da empresa no cabeçalho da placa.');
  return { campos: c, avisos };
}
/** Os textos como saem na placa (a tela mostra e os testes conferem) e os avisos do que saiu em branco. */
function campos(v, ctx){
  if (modelo(v).modelo === 'caldeira') return camposCaldeira(v, ctx || {});
  ctx = ctx || {}; const cs = camarasDe(v), m = modelo(v).modelo, avisos = [];
  const em = ctx.emissora || {};
  const c = {
    modelo: m, tag: limpo(v.tag), fabricante: limpo(v.fabricante), ano: v.ano_fabricacao ? String(v.ano_fabricacao) : '',
    categoria: limpo(v.categoria), classe: limpo(v.classe_fluido), tap: limpo(v.numero_tap), codigo: codigoDe(v),
    volume: num(v.volume_m3, 3), fluido: fluidoDe(v), cliente: limpo(ctx.cliente).toUpperCase(), qr: linkDe(v),
    emissora: { linhas: (em.linhas || []).map(limpo).filter(Boolean).slice(0, 2), cnpj: limpo(em.cnpj), site: limpo(em.site) },
    pressoes: []
  };
  if (m === 'vaso') c.pressoes = [{ rotulo: '', pmta: kgf(cs[0].pmta_mpa), pth: kgf(cs[0].pth_mpa != null ? cs[0].pth_mpa : v.pth_mpa) }];
  else if (m === '2pmta' && cs.length === 1) c.pressoes = [
    { rotulo: 'INTERNA', pmta: kgf(cs[0].pmta_mpa), pth: kgf(cs[0].pth_mpa != null ? cs[0].pth_mpa : v.pth_mpa) },
    { rotulo: 'EXTERNA', pmta: kgf(cs[0].pmta_externa_mpa), pth: null }];
  else if (m === '2pmta') c.pressoes = cs.map((k, i) => ({ rotulo: rotuloCamara(k, i, cs), pmta: kgf(k.pmta_mpa), pth: kgf(k.pth_mpa) }));
  if (!c.fabricante){ c.fabricante = 'Não identificado'; avisos.push('Sem fabricante no cadastro: sai "Não identificado".'); }
  if (!c.ano){ c.ano = '—'; avisos.push('Sem ano de fabricação: sai um traço.'); }
  if (c.pressoes.some(p => p.pth === '')){ c.pressoes.forEach(p => { if (p.pth === '') p.pth = '—'; }); avisos.push('Sem a pressão de teste hidrostático de fabricação (PTH): sai um traço.'); }
  if (!c.classe){ c.classe = '—'; avisos.push('Sem a classe do fluido: sai um traço.'); }
  if (!c.volume){ c.volume = '—'; avisos.push('Sem o volume: sai um traço.'); }
  if (!c.fluido){ c.fluido = '—'; avisos.push('Sem o fluido: sai um traço.'); }
  if (!v.sem_codigo_construcao && !limpo(v.codigo_construcao)) avisos.push('Sem código de construção no cadastro: sai "ASME Seção VIII Divisão 1 - Adotado".');
  if (!c.emissora.linhas.length || !c.emissora.cnpj) avisos.push('Faltam os dados da empresa no cabeçalho da placa.');
  return { campos: c, avisos };
}

// ── as letras em curvas ─────────────────────────────────────────────────────
const SEM_ACENTO = (ch) => { try { return ch.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { return ch; } };
function Letras(L){
  const cache = {};
  function glifo(peso, ch){
    const t = L[peso] || L.n;
    if (t[ch]) return { g: t[ch], ch };
    const b = SEM_ACENTO(ch);
    if (b && b !== ch && b.length === 1 && t[b]) return { g: t[b], ch: b, troca: true };
    return { g: t['?'], ch: '?', troca: true };
  }
  function comandos(peso, ch, g){
    const k = peso + ch; if (cache[k]) return cache[k];
    const out = []; const re = /([MLQCZ])([^MLQCZ]*)/g; let m;
    while ((m = re.exec(g[1]))) out.push([m[1]].concat(m[2].trim() ? m[2].trim().split(/\s+/).map(Number) : []));
    return (cache[k] = out);
  }
  /** largura do texto em pontos */
  function largura(txt, peso, tam){ let w = 0; for (const ch of String(txt)) w += glifo(peso, ch).g[0]; return w * tam / L.em; }
  /** os operadores do texto (só os caminhos; quem chama pinta), com a linha de base em (x, y); ex = achatar na largura */
  function caminho(txt, peso, tam, x, y, ex, trocas){
    const s = tam / L.em, sx = s * (ex || 1); let pen = 0; const o = [];
    for (const ch0 of String(txt)){
      const G = glifo(peso, ch0); if (G.troca && trocas) trocas.push(ch0);
      let cx = 0, cy = 0;
      for (const c of comandos(peso, G.ch, G.g)){
        const X = (i) => x + (pen + c[i]) * sx, Y = (i) => y + c[i] * s;
        if (c[0] === 'M'){ o.push(n2(X(1)) + ' ' + n2(Y(2)) + ' m'); cx = c[1]; cy = c[2]; }
        else if (c[0] === 'L'){ o.push(n2(X(1)) + ' ' + n2(Y(2)) + ' l'); cx = c[1]; cy = c[2]; }
        else if (c[0] === 'Q'){                                   // quadrática → cúbica
          const a1 = cx + 2 / 3 * (c[1] - cx), b1 = cy + 2 / 3 * (c[2] - cy), a2 = c[3] + 2 / 3 * (c[1] - c[3]), b2 = c[4] + 2 / 3 * (c[2] - c[4]);
          o.push(n2(x + (pen + a1) * sx) + ' ' + n2(y + b1 * s) + ' ' + n2(x + (pen + a2) * sx) + ' ' + n2(y + b2 * s) + ' ' + n2(X(3)) + ' ' + n2(Y(4)) + ' c');
          cx = c[3]; cy = c[4];
        }
        else if (c[0] === 'C'){ o.push(n2(X(1)) + ' ' + n2(Y(2)) + ' ' + n2(X(3)) + ' ' + n2(Y(4)) + ' ' + n2(X(5)) + ' ' + n2(Y(6)) + ' c'); cx = c[5]; cy = c[6]; }
        else if (c[0] === 'Z') o.push('h');
      }
      pen += G.g[0];
    }
    return o;
  }
  return { largura, caminho };
}

// ── o QR code (módulos em vetor) ────────────────────────────────────────────
function qrModulos(qrcode, texto){
  const q = qrcode(0, 'M'); q.addData(String(texto)); q.make();
  const n = q.getModuleCount(), linhas = [];
  for (let r = 0; r < n; r++){ const l = []; for (let c = 0; c < n; c++) l.push(q.isDark(r, c)); linhas.push(l); }
  return { n, linhas };
}

/** P2 · issue 215: os módulos guardados ("0" e "1", linha a linha: n × n) → { n, linhas }; formato errado, null. */
function qrDeTexto(t){
  t = typeof t === 'string' ? t.trim() : ''; const n = Math.round(Math.sqrt(t.length));
  if (!t || n * n !== t.length || n < 21 || (n - 21) % 4 || /[^01]/.test(t)) return null;
  const linhas = []; for (let r = 0; r < n; r++) linhas.push(t.slice(r * n, r * n + n).split('').map(c => c === '1'));
  return { n, linhas };
}
/** P2 · issue 215 (Bruno, 19/11: a imagem do QR code que o TapWeb entrega, aba "QR Code" › Download): lê os módulos da imagem
 *  ({ width, height, data } com RGBA, o ImageData do canvas) e devolve o texto de "0" e "1" (linha a linha) que o banco guarda.
 *  Confere os 3 quadrados dos cantos e as linhas de tempo; o que não bate é recusado (a placa nunca sai com um QR errado).
 *  A imagem precisa ter só o QR code em cima (a margem branca em volta pode; texto embaixo é ignorado). */
function lerQR(img){
  const W = img && img.width, H = img && img.height, px = img && img.data;
  if (!W || !H || !px || px.length < W * H * 4) throw new Error('Não consegui abrir a imagem.');
  const lum = new Float32Array(W * H); let mn = 255, mx = 0;
  for (let i = 0; i < W * H; i++){ const a = px[i * 4 + 3] / 255, y = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) * a + 255 * (1 - a);
    lum[i] = y; if (y < mn) mn = y; if (y > mx) mx = y; }
  if (mx - mn < 60) throw new Error('A imagem não tem contraste de QR code (preto no branco).');
  const lim = (mn + mx) / 2, esc = (x, y) => lum[y * W + x] < lim;
  let x0 = W, y0 = H, x1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (esc(x, y)){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; }
  if (x1 < 0) throw new Error('A imagem está em branco.');
  // o tamanho do módulo pelo quadrado do canto de cima, à esquerda (7 módulos de lado): o maior trecho escuro da 1ª faixa
  let run = 0;
  for (let dy = 0; dy < 4 && y0 + dy < H; dy++){ let x = x0, r = 0; while (x < W && esc(x, y0 + dy)){ r++; x++; } if (r > run) run = r; }
  let runV = 0;
  for (let dx = 0; dx < 4 && x0 + dx < W; dx++){ let y = y0, r = 0; while (y < H && esc(x0 + dx, y)){ r++; y++; } if (r > runV) runV = r; }
  const modEst = (run + runV) / 14;
  if (!(modEst >= 1)) throw new Error('A imagem é pequena demais para ler o QR code: baixe a imagem maior do TapWeb.');
  const larg = x1 - x0 + 1, n0 = larg / modEst, n = 21 + 4 * Math.max(0, Math.round((n0 - 21) / 4));
  if (Math.abs(n0 - n) > 1.5 || n > 177) throw new Error('A imagem não foi lida como um QR code: anexe só a imagem do QR code baixada do TapWeb.');
  const mod = larg / n;
  if (y0 + n * mod > H + 1) throw new Error('A imagem está cortada embaixo: baixe de novo do TapWeb.');
  const escuro = (r, c) => { const cx = x0 + (c + 0.5) * mod, cy = y0 + (r + 0.5) * mod, d = Math.max(0, Math.floor(mod / 4)); let s = 0, k = 0;
    for (let yy = Math.round(cy) - d; yy <= Math.round(cy) + d; yy++) for (let xx = Math.round(cx) - d; xx <= Math.round(cx) + d; xx++)
      if (xx >= 0 && yy >= 0 && xx < W && yy < H){ s += lum[yy * W + xx]; k++; }
    return k && s / k < lim; };
  const M = []; for (let r = 0; r < n; r++){ const l = []; for (let c = 0; c < n; c++) l.push(escuro(r, c)); M.push(l); }
  // a conferência: os 3 quadrados (borda escura, anel claro, miolo 3 × 3 escuro), a faixa clara em volta e as linhas de tempo
  let erros = 0;
  const quad = (r0, c0) => { for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++){
    const borda = r === 0 || r === 6 || c === 0 || c === 6, miolo = r >= 2 && r <= 4 && c >= 2 && c <= 4;
    if (M[r0 + r][c0 + c] !== (borda || miolo)) erros++; } };
  quad(0, 0); quad(0, n - 7); quad(n - 7, 0);
  for (let k = 0; k < 8; k++){ if (M[7][k] || M[k][7] || M[7][n - 1 - k] || M[k][n - 8] || M[n - 8][k] || M[n - 1 - k][7]) erros++; }
  for (let k = 8; k < n - 8; k++){ if (M[6][k] !== (k % 2 === 0)) erros++; if (M[k][6] !== (k % 2 === 0)) erros++; }
  if (erros > 3) throw new Error('A imagem não foi lida como um QR code (' + erros + ' pontos não batem): anexe a imagem do QR code baixada do TapWeb, sem cortar nem girar.');
  return M.map(l => l.map(b => b ? '1' : '0').join('')).join('');
}

// ── o desenho ───────────────────────────────────────────────────────────────
/** P3: o logo oficial (com o ®) em vetor, com o canto de baixo à esquerda em (lx, ly) e a largura dada (pontos). */
function logoOps(o, L, lx, ly, largura){
  const s = largura / LOGO_L;
  o.push('q', [s, 0, 0, s, lx, ly].map(v => (Math.round(v * 100000) / 100000).toString()).join(' ') + ' cm');
  (L.logo.formas || []).forEach(f => {
    const d = f.d.replace(/([MLCZ])/g, ' $1 ').trim().split(/\s+/), ops = []; let i = 0;
    while (i < d.length){
      const c = d[i++];
      if (c === 'M'){ ops.push(d[i] + ' ' + d[i + 1] + ' m'); i += 2; }
      else if (c === 'L'){ ops.push(d[i] + ' ' + d[i + 1] + ' l'); i += 2; }
      else if (c === 'C'){ ops.push(d.slice(i, i + 6).join(' ') + ' c'); i += 6; }
      else if (c === 'Z') ops.push('h');
    }
    if (f.g) o.push('q', ops.join('\n'), 'W n', f.g.join(' ') + ' cm', '/Sh0 sh', 'Q');
    else { o.push((f.c === 'nome' ? NOME : AZUL).map(n2).join(' ') + ' k'); o.push(ops.join('\n'), 'f'); }
  });
  o.push('Q');
}
/** P3: o QR code em quadradinhos (com a margem branca de 1 módulo), no quadrado (qx, qy) de lado ql (pontos). */
function qrOps(o, qr, qx, qy, ql){
  const mod = ql / (qr.n + 2), ret = (x, y, w, h) => o.push([x, y, w, h].map(n2).join(' ') + ' re');
  o.push(BRANCO.map(n2).join(' ') + ' k'); ret(qx, qy, ql, ql); o.push('f'); o.push(PRETO.map(n2).join(' ') + ' k');
  qr.linhas.forEach((l, rr) => {
    let c = 0;
    while (c < qr.n){
      if (!l[c]){ c++; continue; }
      let f = c; while (f < qr.n && l[f]) f++;
      ret(qx + (c + 1) * mod, qy + ql - (rr + 2) * mod - 0.02, (f - c) * mod, mod + 0.02); c = f;      // corridas na linha; 0,02 pt de sobra tira o fio branco entre linhas
    }
  });
  o.push('f');
}
/** Monta o conteúdo da página (texto de operadores PDF). */
function conteudo(C, L, qr){
  const T = Letras(L), o = [], trocas = [], apertos = [];
  const cor = (c) => o.push(c.map(n2).join(' ') + ' k');
  const traco = (c) => o.push(c.map(n2).join(' ') + ' K');
  const ret = (x, y, w, h) => o.push([x, y, w, h].map(n2).join(' ') + ' re');
  /** texto em curvas: alinhamento 'e' (esquerda), 'c' (centro); larguraMax encolhe a letra e, no limite, achata */
  function texto(txt, x, y, o2){
    o2 = o2 || {}; const peso = o2.negrito ? 'b' : 'n'; let tam = o2.tam || 6.4, ex = 1; txt = String(txt == null ? '' : txt);
    if (!txt) return 0;
    if (o2.max){
      let w = T.largura(txt, peso, tam);
      if (w > o2.max){ tam = Math.max(o2.min || 5, tam * o2.max / w); w = T.largura(txt, peso, tam); }
      if (w > o2.max){ ex = o2.max / w; apertos.push(txt); }
    }
    const w = T.largura(txt, peso, tam) * ex, x0 = o2.al === 'c' ? x - w / 2 : x;
    cor(o2.cor || PRETO); T.caminho(txt, peso, tam, x0, y, ex, trocas).forEach(l => o.push(l)); o.push('f');
    return w;
  }
  const rot = (x, y, txt, tam) => String(txt).split('\n').forEach((t, i) => texto(t, x, y - i * 2.6 * MM, { negrito: true, tam: tam || 6.4 }));
  function caixa(x, y, w, txt, tam){
    cor(BRANCO); traco(PRETO); o.push('0.4 w'); ret(x, y - 1.6 * MM, w, 6 * MM); o.push('B');
    const max = w - 1.6 * MM; tam = tam || 10.5; txt = String(txt == null ? '' : txt);
    // texto que não cabe nem com a letra em 6: vai em duas linhas (parte no espaço mais perto do meio)
    if (T.largura(txt, 'n', 6) > max && txt.indexOf(' ') > 0){
      let melhor = -1; const meio = txt.length / 2;
      for (let i = 0; i < txt.length; i++) if (txt[i] === ' ' && (melhor < 0 || Math.abs(i - meio) < Math.abs(melhor - meio))) melhor = i;
      const l1 = txt.slice(0, melhor), l2 = txt.slice(melhor + 1);
      const t2 = Math.min(6.5, 6.5 * max / Math.max(T.largura(l1, 'n', 6.5), T.largura(l2, 'n', 6.5)));
      texto(l1, x + w / 2, y + 1.9 * MM, { tam: t2, al: 'c', max, min: 4 }); texto(l2, x + w / 2, y - 0.5 * MM, { tam: t2, al: 'c', max, min: 4 });
      return;
    }
    texto(txt, x + w / 2, y, { tam, al: 'c', max, min: 6 });
  }
  function un(x, y, t){                                    // "kgf/cm²": o expoente menor e levantado
    const base = t.replace(/[²³]$/, ''), w = texto(base, x, y, { tam: 6 });
    if (base !== t) texto(/²$/.test(t) ? '2' : '3', x + w + 0.2 * MM, y + 1.0 * MM, { tam: 4.5 });
  }

  // fundo e moldura (dentro da página: a placa não tem sobra para corte)
  const r = 3 * MM, bx = 1.2 * MM, by = 1.2 * MM, bw = W - 2.4 * MM, bh = H - 2.4 * MM, k = 0.5523 * r;
  cor(FUNDO); traco(PRETO); o.push(n2(1.8 * MM) + ' w');
  o.push(n2(bx + r) + ' ' + n2(by) + ' m', n2(bx + bw - r) + ' ' + n2(by) + ' l',
    [bx + bw - r + k, by, bx + bw, by + r - k, bx + bw, by + r].map(n2).join(' ') + ' c', n2(bx + bw) + ' ' + n2(by + bh - r) + ' l',
    [bx + bw, by + bh - r + k, bx + bw - r + k, by + bh, bx + bw - r, by + bh].map(n2).join(' ') + ' c', n2(bx + r) + ' ' + n2(by + bh) + ' l',
    [bx + r - k, by + bh, bx, by + bh - r + k, bx, by + bh - r].map(n2).join(' ') + ' c', n2(bx) + ' ' + n2(by + r) + ' l',
    [bx, by + r - k, bx + r - k, by, bx + r, by].map(n2).join(' ') + ' c', 'h B');

  // logo oficial (com o ®), em vetor: 50 mm de largura, no alto à esquerda
  const s = 50 * MM / LOGO_L;
  logoOps(o, L, 5 * MM, H - 19 * MM + (14 * MM - LOGO_A * s) / 2, 50 * MM);

  // cabeçalho: a empresa que emite (placa_config)
  const cx = 81 * MM;
  C.emissora.linhas.forEach((t, i) => texto(t, cx, H - 8 * MM - i * 3 * MM, { negrito: true, tam: 7.2, al: 'c', max: 52 * MM }));
  if (C.emissora.cnpj) texto('CNPJ: ' + C.emissora.cnpj, cx, H - 14 * MM, { negrito: true, tam: 6.6, al: 'c', max: 52 * MM });
  if (C.emissora.site) texto(C.emissora.site, cx, H - 17 * MM, { negrito: true, tam: 6.6, al: 'c', max: 52 * MM });

  // QR code: 21 mm com a margem branca de 1 módulo
  const ql = 21 * MM, qx = 95 * MM, qy = H - 45 * MM;
  qrOps(o, qr, qx, qy, ql);

  // os campos
  let y = H - 26 * MM; rot(5 * MM, y, 'FABRICANTE:'); caixa(30 * MM, y, 58 * MM, C.fabricante);
  y = H - 34 * MM; rot(5 * MM, y, 'ANO DE FABRICAÇÃO'); caixa(31 * MM, y, 13 * MM, C.ano); rot(47 * MM, y, 'TAG'); caixa(54 * MM, y, 15 * MM, C.tag);
  let yCat = H - 60 * MM;
  if (C.modelo === '2pmta'){
    const col = [54 * MM, 73 * MM], lw = 15 * MM, y1 = H - 43.5 * MM, y2 = H - 52 * MM;
    C.pressoes.forEach((p, i) => texto(p.rotulo, col[i] + lw / 2, y1 + 5 * MM, { negrito: true, tam: 5, al: 'c', max: 18 * MM, min: 3.5 }));
    rot(5 * MM, y1 + 1.3 * MM, 'PRESSÃO MÁXIMA DE TRABALHO\nADMISSÍVEL (PMTA):'); un(42 * MM, y1 - 1.3 * MM, 'kgf/cm²');
    C.pressoes.forEach((p, i) => caixa(col[i], y1, lw, p.pmta));
    rot(5 * MM, y2 + 1.3 * MM, 'PRESSÃO DE TESTE HIDROSTÁTICO\nDE FABRICAÇÃO (PTH):'); un(42 * MM, y2 - 1.3 * MM, 'kgf/cm²');
    C.pressoes.forEach((p, i) => { if (p.pth != null) caixa(col[i], y2, lw, p.pth); });
    yCat = H - 60.5 * MM;
  } else {
    y = H - 42 * MM; rot(5 * MM, y + 1.3 * MM, 'PRESSÃO MÁXIMA DE TRABALHO\nADMISSÍVEL (PMTA):'); caixa(54 * MM, y, 15 * MM, C.pressoes[0].pmta); un(70 * MM, y, 'kgf/cm²');
    y = H - 51 * MM; if (C.rotuloTeste) rot(5 * MM, y, C.rotuloTeste); else rot(5 * MM, y + 1.3 * MM, 'PRESSÃO DE TESTE HIDROSTÁTICO DE\nFABRICAÇÃO (PTH):'); caixa(54 * MM, y, 15 * MM, C.pressoes[0].pth); un(70 * MM, y, 'kgf/cm²');
  }
  if (C.modelo === 'caldeira'){                            // P5: daqui para baixo, a largura toda (o QR code acaba em 45 mm)
    y = yCat; rot(5 * MM, y, 'CATEGORIA'); caixa(22 * MM, y, 10 * MM, C.categoria);
    rot(36 * MM, y, 'Nº DE SÉRIE'); caixa(52 * MM, y, 28 * MM, C.serie); rot(84 * MM, y, 'Nº TAP'); caixa(95 * MM, y, 20 * MM, C.tap);
    y = H - 69 * MM; rot(5 * MM, y + 1.3 * MM, 'CÓDIGO DE PROJETO /\nANO DE EDIÇÃO:'); caixa(36 * MM, y, 79 * MM, C.codigo, 8.5);
    y = H - 78 * MM; rot(5 * MM, y + 1.3 * MM, 'PRODUÇÃO\nDE VAPOR'); caixa(22 * MM, y, 22 * MM, C.vapor); un(45 * MM, y, 'kg/h');
    rot(58 * MM, y + 1.3 * MM, 'SUPERFÍCIE DE\nAQUECIMENTO'); caixa(80 * MM, y, 22 * MM, C.area); un(103 * MM, y, 'm²');
    y = H - 87 * MM; rot(5 * MM, y, 'VOLUME'); caixa(18 * MM, y, 15 * MM, C.volume); un(34 * MM, y, 'm³');
    rot(41 * MM, y, 'FLUIDO:'); caixa(52 * MM, y, 28 * MM, C.fluido); rot(83 * MM, y, 'TIPO:'); caixa(91 * MM, y, 24 * MM, C.tipo);
  } else {
  y = yCat; rot(5 * MM, y, 'CATEGORIA'); caixa(22 * MM, y, 10 * MM, C.categoria);
  rot(36 * MM, y + 1.3 * MM, 'CLASSE\nDO FLUIDO:'); caixa(52 * MM, y, 10 * MM, C.classe);
  rot(66 * MM, y, 'Nº TAP'); caixa(77 * MM, y, 15 * MM, C.tap);
  y = H - 70 * MM; rot(5 * MM, y + 1.3 * MM, 'CÓDIGO DE PROJETO /\nANO DE EDIÇÃO:'); caixa(36 * MM, y, 56 * MM, C.codigo, 8.5);
  y = H - 80 * MM; rot(5 * MM, y, 'VOLUME'); caixa(18 * MM, y, 15 * MM, C.volume); un(34 * MM, y, 'm³');
  rot(43 * MM, y, 'FLUIDO:'); caixa(56 * MM, y, 36 * MM, C.fluido);
  }
  if (C.cliente) texto('[' + C.cliente + ']', 5 * MM, 5 * MM, { negrito: true, tam: 5.5, max: 108 * MM, min: 4 });
  return { ops: o.join('\n') + '\n', trocas, apertos };
}

// ── P3 · S277 · issue 273: a PLACA DE DESENQUADRAMENTO ──────────────────────
// Decisões do Bruno (03/12/2026, PL1–PL6; desenho aprovado no Claude Design): 140 × 90 mm, fundo amarelo e texto preto (PL4);
// a logomarca só da empresa (PL1); o título da arte "Equipamento DESENQUADRADO DA NR-13" e, por motivo, uma frase curta e a
// transcrição do item, os dois do texto que o PLH aprova em Textos do laudo (blocos.placa_desenq, proposta s277p; PL2); a
// faixa embaixo com a identificação, o tipo, o nº R e a data (PL3); o QR code da nota técnica daquele equipamento no TapWeb
// (PL5: a imagem baixada do TapWeb ou o link gravado no equipamento); a portaria pelo texto único nr13_portaria (PL6).
// Mesmas regras da gráfica (letras em curvas, CMYK, sem margem de corte). Só sai com a Nota Técnica assinada.
const DQ_W = 140 * MM, DQ_H = 90 * MM;
const AMARELO = [0, 0.05, 1, 0];                                      // o amarelo de processo da arte de hoje
const TIPO_DQ = { vaso: 'Vaso de pressão', veiculo: 'Veículo', aspirador: 'Aspirador / equipamento a vácuo', outro: 'Equipamento' };
const MOTIVOS_DQ = ['nao_vaso', 'pv_b', 'pv_d', 'vacuo_s', 'outro'];
const PORTARIA_PADRAO = 'Portaria MTP nº 1.846, de 1º de julho de 2022, alterada pela Portaria MTP nº 4.219, de 20 de dezembro de 2022';
const TITULO_DQ = ['Equipamento ', 'DESENQUADRADO DA NR-13'];
/** As aspas e os travessões tipográficos viram os simples (as letras da placa são do Latin-1). */
const latin1 = (t) => String(t == null ? '' : t).replace(/[“”„″]/g, '"').replace(/[‘’‚′]/g, "'").replace(/[–—‒]/g, '-').replace(/…/g, '...');
const preencher = (t, vars) => limpo(latin1(String(t == null ? '' : t).replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => vars[k] != null ? vars[k] : '')));
const dataDQ = (d) => { const t = String(d || ''); return /^\d{4}-\d{2}-\d{2}/.test(t) ? t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) : limpo(t); };

/** O que impede a placa de desenquadramento de sair. v = um item de tf_placa_desenq_dados; ctx = { textos, nr13, alineas }. */
function faltasDesenq(v, ctx){
  ctx = ctx || {}; const f = [], X = ctx.textos, m = v && v.motivo;
  if (!v || !v.assinada){ f.push('A Nota Técnica ainda não foi assinada: a placa sai depois da assinatura.'); return f; }
  if (MOTIVOS_DQ.indexOf(m) < 0) f.push('A Nota Técnica não tem o motivo do desenquadramento.');
  if (!X || typeof X !== 'object') f.push('Os textos da placa de desenquadramento ainda não foram aprovados pelo PLH (Textos do laudo › "Placa de desenquadramento").');
  else if (m && (!limpo(X['frase_' + m]) || !limpo(X['item_' + m]))) f.push('Falta o texto da placa para este motivo (Textos do laudo › "Placa de desenquadramento").');
  if (m === 'outro' && !(ctx.alineas || {})[String(v.alinea || '').toLowerCase()]) f.push('Falta o texto da alínea do 13.2.2 escolhida pelo PLH.');
  if (!limpo(v.identificacao || v.tag)) f.push('Falta a identificação do equipamento (TAG ou placa).');
  if (!limpo(v.numero)) f.push('Falta o número da Nota Técnica.');
  if (!linkDe(v) && !qrDeTexto(v.tapweb_qr)) f.push('Falta o QR code da nota técnica no TapWeb (a imagem baixada do TapWeb ou o link do equipamento).');
  return f;
}
/** Os textos como saem na placa de desenquadramento (a tela mostra e os testes conferem). */
function camposDesenq(v, ctx){
  ctx = ctx || {}; const X = ctx.textos || {}, m = v.motivo, al = String(v.alinea || '').toLowerCase(), avisos = [];
  const vars = { alinea: al, alinea_texto: (ctx.alineas || {})[al] || '' };
  const c = { modelo: 'desenquadramento', identificacao: limpo(v.identificacao || v.tag), tipo: TIPO_DQ[v.tipo_equip] || 'Equipamento',
    numero: limpo(v.numero), data: dataDQ(v.data), frase: preencher(X['frase_' + m], vars), item: preencher(X['item_' + m], vars),
    portaria: preencher(ctx.nr13 || PORTARIA_PADRAO, {}), titulo: TITULO_DQ.slice(), qr: linkDe(v) };
  if (!ctx.nr13) avisos.push('Sem o texto da portaria aprovado (nr13_portaria): sai a portaria em vigor escrita no sistema.');
  if (!c.data){ c.data = '—'; avisos.push('Sem a data da assinatura: sai um traço.'); }
  return { campos: c, avisos };
}
/** Quebra as palavras ([{ t, b }]) em linhas de até max pontos. */
function quebrar(T, palavras, tam, max){
  const linhas = []; let l = [], w = 0; const esp = T.largura(' ', 'n', tam);
  palavras.forEach(p => { const pw = T.largura(p.t, p.b ? 'b' : 'n', tam);
    if (l.length && w + esp + pw > max){ linhas.push(l); l = []; w = 0; }
    w += (l.length ? esp : 0) + pw; l.push(p); });
  if (l.length) linhas.push(l);
  return linhas;
}
const palavrasDe = (t, b) => String(t || '').split(/\s+/).filter(Boolean).map(x => ({ t: x, b: !!b }));
/** A transcrição do item: o rótulo antes do ")" ou do ":" (até 24 letras) sai em negrito, como na arte. */
function palavrasItem(t){
  const m = /^(.{1,24}?[):])\s/.exec(t || '');
  return m ? palavrasDe(m[1], true).concat(palavrasDe(t.slice(m[0].length))) : palavrasDe(t);
}
function conteudoDesenq(C, L, qr){
  const T = Letras(L), o = [], trocas = [], apertos = [], W2 = DQ_W, H2 = DQ_H;
  const cor = (c) => o.push(c.map(n2).join(' ') + ' k');
  const ret = (x, y, w, h) => o.push([x, y, w, h].map(n2).join(' ') + ' re');
  const Y = (mm) => H2 - mm * MM;                                      // as medidas de cima para baixo, em mm
  /** uma linha de palavras: alinhamento 'e' (esquerda), 'd' (direita) ou 'c' (centro); encolhe até max e, no limite, achata */
  function linha(pals, x, y, tam, o2){
    o2 = o2 || {}; const esp = T.largura(' ', 'n', tam);
    let w = pals.reduce((s, p, i) => s + (i ? esp : 0) + T.largura(p.t, p.b ? 'b' : 'n', tam), 0), ex = 1;
    if (o2.max && w > o2.max){ ex = o2.max / w; w = o2.max; apertos.push(pals.map(p => p.t).join(' ')); }
    let px = o2.al === 'd' ? x - w : o2.al === 'c' ? x - w / 2 : x;
    cor(PRETO);
    let subIni = null;                                                 // o sublinhado corre por baixo das palavras e dos espaços entre elas
    const fechaSub = (fim) => { if (subIni != null){ ret(subIni, y - tam * 0.12, fim - subIni, Math.max(0.5, tam * 0.06)); o.push('f'); subIni = null; } };
    pals.forEach((p, i) => { const fimAnt = px; if (i) px += esp * ex; const pw = T.largura(p.t, p.b ? 'b' : 'n', tam) * ex;
      if (!p.sub) fechaSub(fimAnt); else if (subIni == null) subIni = px;
      T.caminho(p.t, p.b ? 'b' : 'n', tam, px, y, ex, trocas).forEach(l => o.push(l)); o.push('f');
      px += pw; });
    fechaSub(px);
    return w;
  }
  /** um parágrafo que cabe em max × altura: diminui a letra até caber (mínimo tamMin); devolve a altura usada (pontos) */
  function paragrafo(pals, x, yTopo, tam, max, altura, tamMin, o2){
    let t = tam, ls = quebrar(T, pals, t, max);
    while (altura && ls.length * t * 1.18 > altura && t > tamMin){ t = Math.max(tamMin, t - 0.25); ls = quebrar(T, pals, t, max); }
    if (altura && ls.length * t * 1.18 > altura) apertos.push(pals.map(p => p.t).join(' ').slice(0, 60) + '…');
    ls.forEach((l, i) => linha(l, x, yTopo - t * 0.82 - i * t * 1.18, t, Object.assign({ max }, o2 || {})));
    return ls.length * t * 1.18;
  }

  // o fundo amarelo até a borda (adesivo sem margem de corte) e a moldura preta arredondada
  cor(AMARELO); ret(0, 0, W2, H2); o.push('f');
  const r = 2.6 * MM, bx = 1.6 * MM, by = 1.6 * MM, bw = W2 - 3.2 * MM, bh = H2 - 3.2 * MM, k = 0.5523 * r;
  o.push(PRETO.map(n2).join(' ') + ' K', n2(0.55 * MM) + ' w');
  o.push(n2(bx + r) + ' ' + n2(by) + ' m', n2(bx + bw - r) + ' ' + n2(by) + ' l',
    [bx + bw - r + k, by, bx + bw, by + r - k, bx + bw, by + r].map(n2).join(' ') + ' c', n2(bx + bw) + ' ' + n2(by + bh - r) + ' l',
    [bx + bw, by + bh - r + k, bx + bw - r + k, by + bh, bx + bw - r, by + bh].map(n2).join(' ') + ' c', n2(bx + r) + ' ' + n2(by + bh) + ' l',
    [bx + r - k, by + bh, bx, by + bh - r + k, bx, by + bh - r].map(n2).join(' ') + ' c', n2(bx) + ' ' + n2(by + r) + ' l',
    [bx, by + r - k, bx + r - k, by, bx + r, by].map(n2).join(' ') + ' c', 'h S');

  const XL = 6 * MM, XR = 134 * MM, LARG = XR - XL;
  // a logomarca da empresa (PL1), 40 mm, no alto à esquerda; a portaria à direita (PL6)
  const logoL = 40 * MM, logoA = LOGO_A * logoL / LOGO_L;
  logoOps(o, L, XL, Y(5.5) - logoA, logoL);
  paragrafo(palavrasDe(C.portaria), XR, Y(5.8), 6.6, 80 * MM, 9.6 * MM, 5, { al: 'd' });
  // o título da arte (PL2): "Equipamento" e o "DESENQUADRADO DA NR-13" sublinhado
  const tit = palavrasDe(C.titulo[0], true).concat(palavrasDe(C.titulo[1], true).map(p => Object.assign(p, { sub: true })));
  let tt = 20; while (tt > 12 && quebrar(T, tit, tt, LARG).length > 1) tt -= 0.5;
  linha(tit, XL, Y(22.3), tt, { max: LARG });
  // a frase do motivo, em negrito, até 3 linhas
  const hFrase = paragrafo(palavrasDe(C.frase, true), XL, Y(24.6), 9.6, LARG, 12.5 * MM, 7);
  // embaixo: a faixa (PL3) à esquerda e o QR code (PL5) à direita
  const QX = 110 * MM, QL = 23 * MM, QTOP = 54.5;
  qrOps(o, qr, QX, Y(QTOP) - QL, QL);
  linha(palavrasDe('Leia este QR code para'), QX + QL / 2, Y(QTOP + 26.3), 6, { al: 'c', max: 27 * MM });
  linha(palavrasDe('consultar a nota técnica'), QX + QL / 2, Y(QTOP + 28.7), 6, { al: 'c', max: 27 * MM });
  const GX = XL, GW = 100 * MM, GT = 66.4, RH = 9;            // a faixa: 2 × 2 células brancas, 9 mm de altura cada
  cor(BRANCO); o.push(PRETO.map(n2).join(' ') + ' K', n2(0.4 * MM) + ' w'); ret(GX, Y(GT + 2 * RH), GW, 2 * RH * MM); o.push('B');
  o.push(n2(0.26 * MM) + ' w', n2(GX) + ' ' + n2(Y(GT + RH)) + ' m', n2(GX + GW) + ' ' + n2(Y(GT + RH)) + ' l',
    n2(GX + GW / 2) + ' ' + n2(Y(GT)) + ' m', n2(GX + GW / 2) + ' ' + n2(Y(GT + 2 * RH)) + ' l', 'S');
  [['Identificação', C.identificacao, 10.5], ['Tipo', C.tipo, 9], ['Nota técnica nº', C.numero, 9.5], ['Data', C.data, 9.5]].forEach((cel, i) => {
    const cx = GX + (i % 2) * GW / 2 + 2 * MM, cy = GT + Math.floor(i / 2) * RH, mx = GW / 2 - 4 * MM;
    linha(palavrasDe(cel[0]), cx, Y(cy + 3.3), 6.5, { max: mx });
    let tv = cel[2]; const pv = palavrasDe(cel[1], true);
    while (tv > 6.5 && pv.reduce((s, p, j) => s + (j ? T.largura(' ', 'n', tv) : 0) + T.largura(p.t, 'b', tv), 0) > mx) tv -= 0.25;
    linha(pv, cx, Y(cy + 7.4), tv, { max: mx });
  });
  // a transcrição do item, no espaço entre a frase e a faixa (a letra diminui até caber)
  const topoItem = Y(24.6) - hFrase - 2 * MM, alturaItem = topoItem - Y(GT - 1.6);
  paragrafo(palavrasItem(C.item), XL, topoItem, 9, GW, alturaItem, 5.5);
  return { ops: o.join('\n') + '\n', trocas, apertos };
}
function nomeArquivoDesenq(id){ return 'Placa desenquadramento ' + (limpo(id).replace(/[\\/:*?"<>|]+/g, '-') || 'sem identificação') + '.pdf'; }
/** Gera a placa de desenquadramento. v = um item de tf_placa_desenq_dados; ctx = { textos, nr13, alineas }; libs = { letras, qrcode }.
    Devolve { bytes, nome, modelo, campos, avisos }; se algo impede, lança um erro com a lista (use faltasDesenq() antes). */
function gerarDesenq(v, ctx, libs){
  libs = libs || {}; const L = libs.letras || raiz.PlacaLetras, Q = libs.qrcode || raiz.qrcode;
  if (!L || !L.n || !L.logo) throw new Error('Faltam os contornos das letras (vendor/placa-letras.js).');
  if (typeof Q !== 'function') throw new Error('Falta a biblioteca do QR code (vendor/qrcode.js).');
  const f = faltasDesenq(v, ctx); if (f.length) throw new Error('A placa de desenquadramento do ' + (limpo(v.identificacao || v.tag) || 'equipamento') + ' não pode ser gerada: ' + f.join(' '));
  const cc = camposDesenq(v, ctx), C = cc.campos, avisos = cc.avisos.slice();
  const d = conteudoDesenq(C, L, qrDeTexto(v.tapweb_qr) || qrModulos(Q, C.qr));
  if (d.trocas.length) avisos.push('Letra(s) que a placa não tem e foram trocadas: ' + Array.from(new Set(d.trocas)).join(' ') + '.');
  if (d.apertos.length) avisos.push('Texto comprido demais (saiu apertado ou com a letra pequena): ' + d.apertos.join(' · ') + '.');
  return { bytes: pdf(d.ops, 'Placa de desenquadramento ' + C.identificacao, DQ_W, DQ_H), nome: nomeArquivoDesenq(C.identificacao), modelo: 'desenquadramento', campos: C, avisos };
}

// ── o arquivo PDF ───────────────────────────────────────────────────────────
function hexUtf16(s){ let h = 'FEFF'; for (let i = 0; i < s.length; i++) h += ('0000' + s.charCodeAt(i).toString(16).toUpperCase()).slice(-4); return '<' + h + '>'; }
function pdf(ops, titulo, w, h){
  const cx = '[0 0 ' + n2(w || W) + ' ' + n2(h || H) + ']';
  const obj = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox ' + cx + ' /TrimBox ' + cx + ' /Resources << /Shading << /Sh0 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length ' + ops.length + ' >>\nstream\n' + ops + 'endstream',
    '<< /ShadingType 2 /ColorSpace /DeviceCMYK /Coords [0 0 1 0] /Domain [0 1] /Extend [true true] /Function << /FunctionType 2 /Domain [0 1] /C0 ['
      + GRAD.de.join(' ') + '] /C1 [' + GRAD.ate.join(' ') + '] /N 1 >> >>',
    '<< /Title ' + hexUtf16(titulo) + ' /Creator (TapHub TapDoc) /Producer (placa-pdf.js ' + VERSAO + ') >>'
  ];
  let s = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'; const pos = [];
  obj.forEach((t, i) => { pos.push(s.length); s += (i + 1) + ' 0 obj\n' + t + '\nendobj\n'; });
  const x = s.length;
  s += 'xref\n0 ' + (obj.length + 1) + '\n0000000000 65535 f \n' + pos.map(p => ('0000000000' + p).slice(-10) + ' 00000 n \n').join('')
    + 'trailer\n<< /Size ' + (obj.length + 1) + ' /Root 1 0 R /Info 6 0 R >>\nstartxref\n' + x + '\n%%EOF\n';
  const b = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); if (c > 255) throw new Error('placa-pdf: caractere fora do PDF na posição ' + i); b[i] = c; }
  return b;
}
function nomeArquivo(tag){ return 'Placa ' + (limpo(tag).replace(/[\\/:*?"<>|]+/g, '-') || 'sem TAG') + '.pdf'; }

/** Gera a placa de um vaso. v = o vaso de tf_placa_dados; ctx = { emissora, cliente }; libs = { letras, qrcode }.
    Devolve { bytes, nome, modelo, campos, avisos }; se algo impede, lança um erro com a lista (use faltas() antes). */
function gerar(v, ctx, libs){
  libs = libs || {}; const L = libs.letras || raiz.PlacaLetras, Q = libs.qrcode || raiz.qrcode;
  if (!L || !L.n || !L.logo) throw new Error('Faltam os contornos das letras (vendor/placa-letras.js).');
  if (typeof Q !== 'function') throw new Error('Falta a biblioteca do QR code (vendor/qrcode.js).');
  const f = faltas(v); if (f.length) throw new Error('A placa do ' + (limpo(v.tag) || 'equipamento') + ' não pode ser gerada: ' + f.join(' '));
  const cc = campos(v, ctx), C = cc.campos, avisos = cc.avisos.slice();
  const d = conteudo(C, L, qrDeTexto(v.tapweb_qr) || qrModulos(Q, C.qr));   // P2 · issue 215: a imagem do TapWeb manda
  if (d.trocas.length) avisos.push('Letra(s) que a placa não tem e foram trocadas: ' + Array.from(new Set(d.trocas)).join(' ') + '.');
  if (d.apertos.length) avisos.push('Texto comprido demais para a caixa (saiu apertado): ' + d.apertos.join(' · ') + '.');
  return { bytes: pdf(d.ops, 'Placa ' + C.tag), nome: nomeArquivo(C.tag), modelo: C.modelo, campos: C, avisos };
}

const PlacaPDF = { gerar, faltas, campos, modelo, nomeArquivo, kgf, lerQR, qrDeTexto, gerarDesenq, faltasDesenq, camposDesenq, TIPO_DQ,
  versao: VERSAO, LARGURA_MM: 120, ALTURA_MM: 100, DESENQ_LARGURA_MM: 140, DESENQ_ALTURA_MM: 90 };
if (typeof module !== 'undefined' && module.exports) module.exports = PlacaPDF; else raiz.PlacaPDF = PlacaPDF;
})(typeof window !== 'undefined' ? window : globalThis);
