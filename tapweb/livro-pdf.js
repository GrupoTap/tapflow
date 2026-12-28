// S402: cópia do site/livro-pdf.js do portal do cliente (tapweb-portal): o mesmo PDF que o cliente baixa. Mudou lá, copiar aqui.
// O Registro de Segurança em PDF: capa com o termo de abertura e a caracterização do vaso, as anotações em ordem e, se a pessoa quiser,
// as folhas assinadas e os anexos no fim. Páginas numeradas. A biblioteca (pdf-lib) só é baixada quando alguém pede o livro.
(() => {
  let carregando = null;
  const carregar = () => carregando ??= new Promise((ok, erro) => {
    const s = document.createElement('script'); s.src = 'vendor/pdf-lib.min.js?v=1';
    s.onload = () => ok(window.PDFLib); s.onerror = () => { carregando = null; erro(new Error('pdf-lib')); };
    document.head.append(s);
  });
  // a letra padrão do PDF não tem todos os sinais: troca os comuns e tira o resto, em vez de falhar
  const TROCAS = { '≤': '<=', '≥': '>=', '≠': '<>', '−': '-', '→': '->', '✓': 'x', '\u00a0': ' ', '\u202f': ' ', '\t': ' ' };
  const limpo = (t, fonte) => [...String(t ?? '').normalize('NFC')].map(c => TROCAS[c] ?? c).join('')
    .split('').filter(c => { try { fonte.encodeText(c); return true; } catch { return false; } }).join('');

  // dados: { titulo, subtitulo, daCaracterizacao: 'Caracterização…', caracterizacao: [[nome, valor]] ou o texto pronto, termo, nota, anotacoes: [{ numero, titulo, linhas, texto, marca }],
  //          juntar: [{ nome, abrir: async () => Blob }], rodape }
  window.montarLivro = async (dados, avisar = () => {}) => {
    const { PDFDocument, StandardFonts, rgb, PageSizes } = await carregar();
    const pdf = await PDFDocument.create(), F = await pdf.embedFont(StandardFonts.Helvetica), N = await pdf.embedFont(StandardFonts.HelveticaBold);
    pdf.setTitle(dados.titulo); pdf.setLanguage('pt-BR');
    const AZUL = rgb(.12, .24, .45), PRETO = rgb(.13, .15, .16), CINZA = rgb(.35, .38, .41), LINHA = rgb(.77, .81, .87);
    const [L, A] = PageSizes.A4, M = 50, BAIXO = 60;
    let pag, y;
    const nova = () => { pag = pdf.addPage(PageSizes.A4); y = A - M; };
    const cabe = h => { if (y - h < BAIXO) nova(); };
    const quebrar = (texto, fonte, tam, larg) => String(texto ?? '').split(/\r?\n/).flatMap(par => {
      const linhas = []; let linha = '';
      for (let p of limpo(par, fonte).split(/ +/)) {
        while (fonte.widthOfTextAtSize(p, tam) > larg) {              // palavra maior que a linha (um código, um endereço)
          let n = p.length; while (n > 1 && fonte.widthOfTextAtSize(p.slice(0, n), tam) > larg) n--;
          if (linha) { linhas.push(linha); linha = ''; } linhas.push(p.slice(0, n)); p = p.slice(n);
        }
        const junto = linha ? `${linha} ${p}` : p;
        if (fonte.widthOfTextAtSize(junto, tam) > larg) { linhas.push(linha); linha = p; } else linha = junto;
      }
      return [...linhas, linha];
    });
    const escrever = (texto, { fonte = F, tam = 10.5, cor = PRETO, x = M, larg = L - 2 * M, depois = 4 } = {}) => {
      for (const l of quebrar(texto, fonte, tam, larg)) { cabe(tam * 1.4); y -= tam * 1.4; pag.drawText(l, { x, y: y + tam * .3, size: tam, font: fonte, color: cor }); }
      y -= depois;
    };

    nova();
    escrever(dados.titulo, { fonte: N, tam: 20, cor: AZUL, depois: 2 });
    escrever(dados.subtitulo, { tam: 12, cor: CINZA, depois: 14 });
    escrever(dados.daCaracterizacao, { fonte: N, tam: 13, cor: AZUL });
    if (typeof dados.caracterizacao === 'string') escrever(dados.caracterizacao);
    else for (const [nome, valor] of dados.caracterizacao) {
      const linhas = quebrar(valor, F, 10.5, L - 2 * M - 170); cabe(linhas.length * 15 + 5); const topo = y;
      escrever(nome, { fonte: N, larg: 160, depois: 0 }); const fim = y; y = topo;
      escrever(valor, { x: M + 170, larg: L - 2 * M - 170, depois: 0 }); y = Math.min(y, fim) - 4;
      pag.drawLine({ start: { x: M, y }, end: { x: L - M, y }, thickness: .5, color: LINHA });
    }
    y -= 16;
    escrever('Termo de abertura', { fonte: N, tam: 13, cor: AZUL });
    escrever(dados.termo, { depois: 10 });
    if (dados.nota) escrever(dados.nota, { tam: 9.5, cor: CINZA });

    nova();
    escrever('Anotações', { fonte: N, tam: 15, cor: AZUL, depois: 8 });
    for (const a of dados.anotacoes) {
      cabe(70);
      escrever(`${a.numero}. ${a.titulo}`, { fonte: N, tam: 11.5, depois: 0 });
      if (a.marca) escrever(a.marca, { fonte: N, tam: 9.5, cor: rgb(.56, .09, .13), depois: 0 });
      escrever(a.texto, { depois: 2 });
      a.linhas.forEach(l => escrever(l, { tam: 9, cor: CINZA, depois: 0 }));
      y -= 8; cabe(4); pag.drawLine({ start: { x: M, y }, end: { x: L - M, y }, thickness: .5, color: LINHA }); y -= 8;
    }

    const faltou = [], copias = new Map();                             // página → de onde veio
    let feitos = 0;
    for (const arq of dados.juntar || []) {
      avisar(`Juntando ${++feitos} de ${dados.juntar.length}…`);
      try {
        const blob = await arq.abrir(), bytes = await blob.arrayBuffer();
        if (blob.type.startsWith('image/')) {
          const img = await pdf.embedJpg(bytes); nova();
          const k = Math.min((L - 2 * M) / img.width, (A - 2 * M - 20) / img.height, 1);
          pag.drawImage(img, { x: (L - img.width * k) / 2, y: (A - img.height * k) / 2, width: img.width * k, height: img.height * k });
          copias.set(pdf.getPageCount() - 1, arq.nome);
        } else {
          const outro = await PDFDocument.load(bytes);
          for (const p of await pdf.copyPages(outro, outro.getPageIndices())) { pdf.addPage(p); copias.set(pdf.getPageCount() - 1, arq.nome); }
        }
      } catch (e) { if (e.tipo === 'sessao' || e.tipo === 'rede') throw e; faltou.push(arq.nome); }
    }
    if (faltou.length) { nova(); escrever('Arquivos que não entraram neste livro', { fonte: N, tam: 13, cor: AZUL });
      escrever('Não foi possível copiar os arquivos abaixo para dentro deste PDF. Eles continuam no portal, e podem ser baixados um a um.');
      faltou.forEach(n => escrever(`• ${n}`)); }

    const paginas = pdf.getPages(), total = paginas.length;
    paginas.forEach((p, i) => {
      const de = copias.get(i), texto = limpo(`${dados.rodape}${de ? ` · Cópia: ${de}` : ''}`, F), num = `Página ${i + 1} de ${total}`;
      const { x: x0, y: y0, width: w } = p.getCropBox(), y1 = y0 + (de ? 8 : 28), tam = de ? 7 : 8.5;
      if (de) p.drawRectangle({ x: x0, y: y0, width: w, height: 20, color: rgb(1, 1, 1), opacity: .85 });
      const larg = F.widthOfTextAtSize(num, tam); let t = texto; while (t && F.widthOfTextAtSize(t, tam) > w - larg - (de ? 40 : 2 * M + 20)) t = t.slice(0, -1);
      p.drawText(t, { x: x0 + (de ? 12 : M), y: y1, size: tam, font: F, color: CINZA });
      p.drawText(num, { x: x0 + w - larg - (de ? 12 : M), y: y1, size: tam, font: F, color: CINZA });
    });
    return { blob: new Blob([await pdf.save()], { type: 'application/pdf' }), paginas: total, faltou: faltou.length };
  };
})();
