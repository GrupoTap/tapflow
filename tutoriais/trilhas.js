/* ============================================================================
 * tutoriais/trilhas.js · as trilhas da página Tutoriais (S414 · issue 573)
 * ----------------------------------------------------------------------------
 * Só texto e desenho, sem código. Quem escreve é a rodada; quem aprova o texto é o Bruno (TR10).
 * MUDOU UMA TELA QUE ESTÁ AQUI? Mude o passo na mesma rodada e a versão em `conferido`.
 *
 * Cada trilha: id (vai no endereço: tutoriais/#visita-envios; sem hífen no id) · portas (os módulos que dão acesso; os mesmos
 *   nomes de nucleo/modulos.js) · aba, titulo, resumo · app (o nome que aparece em "conferido no…")
 *   · onde (as telas em que os nomes de botão são procurados) · passos.
 * Cada passo:
 *   id        curto e fixo: é ele que guarda o "visto" neste aparelho
 *   caminho   onde a pessoa toca, na ordem
 *   faz       as instruções. O que está entre **asteriscos** é nome de botão ou de campo da tela
 *   dica      opcional
 *   telas     as miniaturas: { t: título, i: [itens], l: legenda }. Item = [tipo, texto, texto menor, número]:
 *             bt (botão cheio) · bl (botão de contorno) · li (linha) · ca (campo) · av (aviso) · ok (deu certo)
 *             tx (texto solto) · pin (teclado) · foto · ck (caixa marcada). O número liga o desenho à instrução.
 *   abrir     [endereço, texto do botão] quando a tela tem endereço próprio (TR8)
 *   conferido a versão da tela em que o passo foi conferido (app, onde: só quando o passo é de outra tela que não a da trilha)
 *   partes    nome que a tela monta em pedaços: { 'Abrir o recibo': ['data-abrir>Abrir ', 'o recibo'] }
 *
 * TR6: _teste_local/conferir_codigo.mjs (e o portão) procura cada nome de **faz**, `caminho` e botão (bt, bl) das
 *   miniaturas nas telas de `onde`. Sumiu ou mudou de nome: a rodada não passa enquanto o passo não for acertado.
 * Dados das miniaturas: sempre inventados.
 * ========================================================================== */
window.TUTORIAIS = [
  {
    id: 'minha', portas: ['seg'], aba: 'Minha área', titulo: 'Trilha da Minha área', resumo: 'Ponto, documentos, EPI, diárias e férias',
    app: 'TapField', onde: ['field/index.html', 'nucleo/nucleo.js', 'nucleo/modulos.js', 'index.html'],
    passos: [
      {
        id: 'entrar', t: 'Entrar com o PIN ou a digital', caminho: ['TapHub'], conferido: 'S91',
        faz: [
          'Na primeira vez, entre com o seu e-mail e a sua senha, crie um PIN de 6 números e toque em **Lembrar este aparelho**.',
          'Nas outras vezes, basta o PIN ou a digital: **Usar PIN** ou **Usar digital**.',
          'Para ligar a digital, toque no seu nome, no alto do TapHub, e depois em **Usar digital neste aparelho**. Se aparecer **Pedir a liberação**, toque e espere o escritório liberar.'
        ],
        dica: 'Esqueceu o PIN? Toque em **Esqueci o PIN: pedir um novo**. Com 5 erros seguidos, o PIN trava por 15 minutos.',
        telas: [
          { t: 'Bom dia, Carlos', i: [['pin'], ['bl', 'Usar digital', '', 2]], l: 'Todo dia: o PIN ou a digital' },
          { t: 'Meus aparelhos e digital', i: [['li', 'Este celular', 'lembrado'], ['bt', 'Usar digital neste aparelho', '', 3]], l: 'Tocando no seu nome, no alto' }
        ],
        abrir: ['', 'Abrir o Início']
      },
      {
        id: 'ponto', t: 'Bater o ponto, com ou sem sinal', caminho: ['Minha área', 'Registrar ponto'], conferido: 'S91',
        faz: [
          'Toque em **Registrar ponto**. No Início do TapHub, o botão **Bater ponto** leva ao mesmo lugar.',
          'Confira o que aparece em **Vai contar como** (entrada, saída para o almoço…). Se não for, troque ali do lado.',
          'Toque em **Tirar foto e confirmar**. Se o app pedir, confirme com a digital ou o PIN.',
          'Espere aparecer **Ponto registrado**.'
        ],
        dica: 'Sem sinal, aparece **Ponto guardado no celular**. Vale a hora em que você tocou, e a batida sobe sozinha quando o sinal voltar. Não bata de novo.',
        telas: [
          { t: 'Minha área', i: [['tx', '07:58', 'terça-feira'], ['bt', 'Registrar ponto', '', 1], ['bl', 'Pedidos e ajustes']], l: 'O ponto fica no alto' },
          { t: 'Entrada', i: [['ca', 'Vai contar como', 'Entrada (1ª batida do dia)', 2], ['ca', 'Hora (do servidor)', '07:58'], ['bt', 'Tirar foto e confirmar', '', 3]], l: 'Confira e tire a foto' },
          { t: 'Pronto', i: [['ok', 'Ponto registrado ✓', '07:58 · entrada', 4], ['bl', 'Ver comprovante']], l: 'Com sinal, já tem comprovante' }
        ],
        abrir: ['field/#ponto', 'Abrir o ponto']
      },
      {
        id: 'engano', t: 'Bati por engano: pedir para desconsiderar', caminho: ['Minha área', 'Pedidos e ajustes', 'Novo pedido'], conferido: 'S91',
        faz: [
          'Em **Pedidos e ajustes**, toque em **Novo pedido** e escolha **Bati por engano**.',
          'Escolha o dia. Em **Qual batida foi por engano**, toque na batida errada.',
          'Escolha o motivo e toque em **Enviar pedido**.'
        ],
        dica: 'A batida não é apagada: se o escritório aprovar, ela sai da conta das horas. Faltou bater? O caminho é o mesmo, com **Esqueci de bater**.',
        telas: [
          { t: 'Novo pedido', i: [['bl', 'Esqueci de bater'], ['bt', 'Bati por engano', '', 1], ['ca', 'Dia', '12/08']], l: 'Escolha o tipo do pedido' },
          { t: 'Novo pedido', i: [['ca', 'Qual batida foi por engano', '12:01 · 12:03', 2], ['ca', 'Motivo', 'Toquei duas vezes'], ['bt', 'Enviar pedido', '', 3]], l: 'Toque na batida e envie' }
        ],
        abrir: ['field/#minha', 'Abrir a Minha área']
      },
      {
        id: 'espelho', t: 'Conferir e assinar o espelho do mês', caminho: ['Minha área', 'Conferir e assinar'], conferido: 'S91',
        faz: [
          'Quando o escritório fecha o mês, aparece um cartão na Minha área. Toque em **Conferir e assinar**.',
          'Toque em **Conferir o espelho do mês** e veja dia por dia.',
          'Está certo? Marque a caixa **Conferi o espelho de** (o mês) e toque em **Assinar (digital ou PIN)**.',
          'Não está certo? Toque em **Discordo**, escreva o que não confere e toque em **Enviar ao escritório**. A resposta aparece ali.'
        ],
        dica: 'Antes do fechamento, o app pode perguntar o que fazer com as horas: ficar no banco ou receber em dinheiro. Escolha e toque em **Salvar a escolha**.',
        telas: [
          { t: 'Minha área', i: [['av', 'Fechar julho', 'o espelho está pronto'], ['bt', 'Conferir e assinar', '', 1]], l: 'O cartão aparece sozinho' },
          { t: 'Fechar julho', i: [['bl', 'Conferir o espelho do mês', '', 2], ['ck', 'Conferi o espelho de julho', '', 3], ['bt', 'Assinar (digital ou PIN)'], ['bl', 'Discordo', '', 4]], l: 'Confira antes de assinar' }
        ],
        abrir: ['field/#minha', 'Abrir a Minha área']
      },
      {
        id: 'documento', t: 'Assinar um documento ou recibo', caminho: ['Minha área', 'Documentos'], conferido: 'S91',
        partes: { 'Abrir o recibo': ['data-abrir>Abrir ', 'o recibo'], 'Não é meu recibo': ['Não é ', 'meu recibo'] },
        faz: [
          'Chegou um documento: aparece o aviso **Documento para assinar**. Toque em **Abrir e assinar**.',
          'Toque em **Abrir o recibo** e leia até o fim.',
          'Digite o **Seu PIN** e toque em **Assinar**.',
          'O documento não é seu? Toque em **Não é meu recibo**. O escritório é avisado.'
        ],
        dica: 'Dúvida sobre os valores? Fale com o administrativo antes de assinar. O que você já assinou fica guardado em **Documentos**.',
        telas: [
          { t: 'Minha área', i: [['av', 'Documento para assinar', 'recibo de julho'], ['bt', 'Abrir e assinar', '', 1]], l: 'O aviso fica no alto' },
          { t: 'Documentos', i: [['bl', 'Abrir o recibo', '', 2], ['ca', 'Seu PIN', '••••••', 3], ['bt', 'Assinar'], ['bl', 'Não é meu recibo', '', 4]], l: 'Leia antes de assinar' }
        ],
        abrir: ['field/#minha', 'Abrir a Minha área']
      },
      {
        id: 'epi', t: 'Confirmar o EPI que recebeu', caminho: ['Minha área', 'Segurança'], conferido: 'S91',
        faz: [
          'Recebeu um EPI ou uniforme: aparece o aviso **EPI para confirmar**. Toque em **Conferir e confirmar**.',
          'Confira cada item da lista: o nome, a quantidade e o tamanho.',
          'Algum item não chegou? Toque em **não recebi este**, ao lado dele, e depois em **Avisar**.',
          'Está tudo com você: toque em **Confirmo o recebimento** e confirme com a digital ou o PIN.'
        ],
        dica: 'Só confirme o que está na sua mão. Precisa de internet.',
        telas: [
          { t: 'Minha área', i: [['av', 'EPI para confirmar', '2 itens'], ['bt', 'Conferir e confirmar', '', 1]], l: 'O aviso fica no alto' },
          { t: 'Entrega para confirmar', i: [['li', 'Capacete × 1', 'CA 00000', 2], ['li', 'Luva × 2', 'não recebi este', 3], ['bt', 'Confirmo o recebimento', '', 4]], l: 'Confira item por item' }
        ],
        abrir: ['field/#minha', 'Abrir a Minha área']
      },
      {
        id: 'diaria', t: 'Pedir diária e mandar o canhoto', caminho: ['Minha área', 'Diárias'], conferido: 'S91',
        faz: [
          'Comeu na rua a serviço: abra **Diárias** e toque no que usou: **Café da manhã**, **Almoço** ou **Jantar**. Tocar de novo desfaz.',
          'Foi em outro dia? Troque o dia no alto. Se quiser, escolha a **OS do serviço**.',
          'Comprou no cartão da empresa: toque em **Canhotos** e tire a foto do canhoto.',
          'Digite o **Valor do canhoto**, responda **É de uma OS?** e toque em **Enviar**.'
        ],
        dica: 'Comida é diária, não canhoto. Sem sinal, os dois ficam guardados no celular e sobem sozinhos. Mês fechado: fale com o escritório.',
        telas: [
          { t: 'Refeições na rua', i: [['tx', '‹  Hoje  ›', '', 2], ['li', 'Café da manhã', ''], ['bt', 'Almoço', '', 1], ['li', 'Jantar', '']], l: 'Toque no que usou' },
          { t: 'Canhoto do cartão', i: [['foto', 'foto do canhoto', '', 3], ['ca', 'Valor do canhoto', 'R$ 48,00', 4], ['ca', 'É de uma OS?', 'Sim · Não'], ['bt', 'Enviar']], l: 'Uma foto por canhoto' }
        ],
        abrir: ['field/#minha', 'Abrir a Minha área']
      },
      {
        id: 'folga', t: 'Pedir folga ou férias', caminho: ['Minha área', 'Folga e férias'], conferido: 'S91',
        faz: [
          'Abra **Folga e férias**. Em **O que você quer pedir?**, toque em **Folga** ou **Férias**.',
          'Folga: escolha **Dia inteiro** ou **Parte do dia**. Férias: marque o **Primeiro dia** e o **Último dia**.',
          'O app confere as datas na hora. Se estiver certo, toque em **Enviar pedido**.',
          'Acompanhe em **Meus pedidos**. Mudou de ideia? Toque em **Desistir do pedido**.'
        ],
        dica: 'Férias se pedem com 30 dias de antecedência e começam de segunda a quinta. Folga não precisa de antecedência.',
        telas: [
          { t: 'Folga e férias', i: [['tx', 'O que você quer pedir?', ''], ['bl', 'Folga', '', 1], ['bl', 'Férias']], l: 'Escolha o pedido' },
          { t: 'Folga', i: [['bt', 'Dia inteiro', '', 2], ['bl', 'Parte do dia'], ['ca', 'Primeiro dia', '21/08'], ['bt', 'Enviar pedido', '', 3]], l: 'Marque a data e envie' },
          { t: 'Meus pedidos', i: [['li', 'Folga 21/08', 'aguardando o escritório', 4], ['bl', 'Desistir do pedido']], l: 'A resposta aparece aqui' }
        ],
        abrir: ['field/#minha', 'Abrir a Minha área']
      },
      {
        id: 'relatar', t: 'Relatar um problema', caminho: ['Minha área', 'Relatar problema ou sugerir'], conferido: 'S91',
        faz: [
          'Toque em **Relatar problema ou sugerir**, no fim da Minha área. Nos módulos do escritório, ele está no menu **Trocar de módulo**.',
          'Escolha **Problema** ou **Sugestão**.',
          'Conte **O que aconteceu** com as suas palavras. Se puder, junte o print da tela.',
          'Toque em **Enviar**. A resposta aparece em **Seus relatos**.'
        ],
        dica: 'Ajuda muito dizer em que tela você estava e o que tocou por último.',
        telas: [
          { t: 'Relatar', i: [['ck', 'Problema', '', 2], ['ca', 'O que aconteceu', 'A foto não subiu…', 3], ['bt', 'Enviar', '', 4]], l: 'Escreva do seu jeito' },
          { t: 'Seus relatos', i: [['li', 'A foto não subiu', 'respondido']], l: 'A resposta aparece aqui' }
        ],
        abrir: ['field/#minha', 'Abrir a Minha área']
      }
    ]
  },
  {
    id: 'visita', portas: ['campo'], aba: 'Inspetor · a visita', titulo: 'Trilha do inspetor · a visita', resumo: 'Do escritório ao cliente',
    app: 'TapField', onde: ['field/index.html', 'nucleo/nucleo.js', 'nucleo/modulos.js'],
    passos: [
      {
        id: 'dia', t: 'Ver as visitas do dia', caminho: ['Visitas e OS'], conferido: 'S91',
        faz: [
          'No TapHub, toque no cartão **Visitas e OS**.',
          'Em **Hoje** está o que foi marcado para você hoje. Em **Para você** estão as outras OS no seu nome.',
          'Ficou alguma coisa atrasada? Use **Mover pra hoje** ou **Outro dia**.'
        ],
        dica: 'As OS dos colegas ficam em **Outras OS no campo**.',
        telas: [
          { t: 'TapHub', i: [['bt', 'Visitas e OS', '', 1], ['bl', 'Minha área']], l: 'O cartão no Início' },
          { t: 'Visitas e OS', i: [['tx', 'Hoje · 1 tarefa', '', 2], ['li', 'OS 1200 · Laticínio Exemplo', 'Executar a inspeção'], ['tx', 'Para você', ''], ['li', 'OS 1204 · Padaria Modelo', 'Levantamento']], l: 'O seu dia' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'antes', t: 'Abrir a visita ainda com internet, antes de sair', caminho: ['Visitas e OS', 'a OS da visita'], conferido: 'S91',
        faz: [
          'Antes de sair, com internet, abra **Visitas e OS** e espere a lista carregar.',
          'O celular guarda sozinho as OS que estão no seu nome e avisa: **guardadas no celular para usar sem sinal**.',
          'Abra a OS que vai fazer e confira o cliente, o endereço e a etapa.',
          'Se for inspeção, abra também a inspeção uma vez e veja se os vasos aparecem.'
        ],
        dica: 'No cliente, sem sinal, a lista abre do que ficou guardado, e as inspeções ficam em **Inspeções guardadas neste celular**.',
        telas: [
          { t: 'Visitas e OS', i: [['li', 'OS 1200 · Laticínio Exemplo', 'Executar a inspeção', 3], ['ok', '1 inspeção guardada', 'no celular para usar sem sinal', 2]], l: 'Ainda com internet' },
          { t: 'Visitas e OS', i: [['av', 'Sem sinal', 'lista de 07:10'], ['li', 'Inspeções guardadas neste celular', 'OS 1200 · 2 vasos']], l: 'No cliente, sem sinal' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'aceitar', t: 'Aceitar a OS e sair', caminho: ['Visitas e OS', 'a OS da visita'], conferido: 'S91',
        faz: [
          'Abra a OS. A etapa que está com você aparece no alto.',
          'A OS ainda não está no seu nome? Toque em **Assumir esta OS** e informe o dia e o tempo.',
          'No levantamento, a primeira etapa é **Aceitar OS e deslocar**. Ao sair para o cliente, toque em **Concluir etapa**.'
        ],
        dica: 'A OS de inspeção não tem essa etapa: nela, a sua é **Executar a inspeção**, do próximo passo.',
        telas: [
          { t: 'OS 1204', i: [['tx', 'Aceitar OS e deslocar', 'Padaria Modelo'], ['bt', 'Assumir esta OS', '', 2], ['bl', 'Concluir etapa', '', 3]], l: 'A etapa que está com você' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'inspecao', t: 'Abrir a inspeção e escolher o vaso', caminho: ['Visitas e OS', 'a OS da visita', 'Abrir a inspeção (TapDoc)'], conferido: 'S91',
        onde: ['field/index.html', 'field/doc/index.html', 'nucleo/modulos.js'],
        faz: [
          'Na OS, na etapa **Executar a inspeção**, toque em **Abrir a inspeção (TapDoc)**.',
          'Os vasos já começados ficam em **Em inspeção nesta OS**. Os outros, em **Vasos do cliente**.',
          'Ache pela TAG da plaqueta. Com muitos vasos, use **Procurar pela TAG**.',
          'Toque no vaso para começar.'
        ],
        dica: 'O vaso existe na planta e não na lista? Toque em **O vaso não está na lista**, preencha a TAG e toque em **Criar**. Se o botão da inspeção não aparecer, peça ao escritório para pôr você na etapa.',
        telas: [
          { t: 'OS 1200', i: [['tx', 'Executar a inspeção', 'Laticínio Exemplo'], ['bt', 'Abrir a inspeção (TapDoc)', '', 1]], l: 'Na etapa da OS' },
          { t: 'OS 1200', i: [['ca', 'Procurar pela TAG', '', 3], ['tx', 'Em inspeção nesta OS', '', 2], ['li', 'VP-01', '3 de 11 seções'], ['tx', 'Vasos do cliente', ''], ['li', 'VP-02', '', 4], ['bl', 'O vaso não está na lista']], l: 'Os vasos do cliente' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'envios', t: 'Conferir os envios', caminho: ['a inspeção da OS', 'Ver'], conferido: 'S91',
        onde: ['field/doc/index.html', 'field/index.html'],
        faz: [
          'Tudo o que você preenche fica guardado no celular e sobe sozinho quando há sinal.',
          'A faixa **envios aguardando** mostra quantos faltam subir. Com sinal, toque em **Tentar agora**.',
          'Toque em **Ver** para abrir a lista **Envios desta OS**.',
          'Se algum foi recusado, toque em **corrigir em**, acerte o dado e depois em **Tentar de novo os parados**.'
        ],
        dica: 'Só vá embora com a faixa zerada, ou abra o app com internet assim que puder. Não limpe os dados do navegador com envio aguardando: as fotos ainda estão só no celular.',
        telas: [
          { t: 'OS 1200', i: [['av', '3 envios aguardando', '', 2], ['bl', 'Ver', '', 3], ['bl', 'Tentar agora']], l: 'A faixa no alto da inspeção' },
          { t: 'Envios desta OS', i: [['li', 'VP-01', '2 fotos a enviar'], ['li', 'VP-02', 'Recusado', 4], ['bt', 'Tentar de novo os parados']], l: 'O que falta subir' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'fechar', t: 'Fechar o levantamento com o cliente', caminho: ['Visitas e OS', 'a OS da visita'], conferido: 'S91',
        faz: [
          'Com a lista pronta, abra a etapa **Fechar levantamento com o cliente**.',
          'Confira a lista junto com o responsável da planta e marque **Conferiu a lista com o responsável da planta?**',
          'Peça a assinatura dele e toque em **Tirar foto**.',
          'Toque em **Concluir etapa**. A OS segue para o escritório.'
        ],
        dica: 'Este passo é só do levantamento e precisa de internet. A foto da assinatura é obrigatória.',
        telas: [
          { t: 'OS 1204', i: [['tx', 'Fechar levantamento', 'Padaria Modelo', 1], ['ck', 'Conferiu a lista com o responsável da planta?', '', 2], ['foto', 'assinatura do responsável', '', 3], ['bt', 'Concluir etapa', '', 4]], l: 'A última etapa no cliente' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      }
    ]
  },
  {
    id: 'vaso', portas: ['campo'], aba: 'Inspetor · o vaso', titulo: 'Trilha do inspetor · o vaso no TapDoc', resumo: 'As telas da inspeção, uma por uma',
    app: 'TapDoc do celular', onde: ['field/doc/index.html'],
    passos: [
      {
        id: 'local', t: 'Começar o vaso e dizer onde ele fica', caminho: ['a inspeção da OS', 'o vaso', 'Localização'], conferido: '54',
        faz: [
          'Toque no vaso, escolha a **Posição do vaso** (vertical ou horizontal) e toque em **Começar a inspeção deste vaso**.',
          'Abra **Localização** e escreva o **Local de instalação**.',
          'Em **O vaso fica em**, marque **Local fechado** ou **Céu aberto**.',
          'Ao lado do vaso, toque em **Capturar o GPS** e tire até 3 fotos: o vaso inteiro e o acesso.'
        ],
        dica: 'A posição dá os nomes dos tampos: superior e inferior no vertical, esquerdo e direito no horizontal. Precisão do GPS ruim? Tente de novo ao ar livre.',
        telas: [
          { t: 'VP-01', i: [['ca', 'Posição do vaso', 'vertical', 1], ['bt', 'Começar a inspeção deste vaso']], l: 'Antes de começar' },
          { t: 'Localização', i: [['ca', 'Local de instalação', 'Casa de compressores', 2], ['ca', 'O vaso fica em', 'Local fechado', 3], ['bl', 'Capturar o GPS', '', 4], ['foto', 'até 3 fotos']], l: 'Ao lado do vaso' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'laudo', t: 'Coletar o laudo anterior', caminho: ['a inspeção do vaso', 'Laudo anterior'], conferido: '54',
        faz: [
          'O cliente tem o laudo impresso: tire uma foto por página, na ordem da lista, tocando em **Foto**.',
          'O cliente deu o arquivo: toque em **Anexar o PDF**.',
          'Não há laudo: toque em **O cliente não tem** ou em **O vaso nunca teve laudo** e escreva o motivo.'
        ],
        dica: 'A digitação do laudo é do escritório. Se aparecer **Já conferido pelo escritório.**, não há nada a coletar.',
        telas: [
          { t: 'Laudo anterior', i: [['li', '1 · Folha de rosto', '✓'], ['li', '2 · Conclusão', 'PMTA e categoria'], ['bt', 'Foto', '', 1], ['bl', 'Anexar o PDF', '', 2]], l: 'Uma foto por página' },
          { t: 'Laudo anterior', i: [['tx', 'Não há laudo para coletar', ''], ['bl', 'O cliente não tem', '', 3], ['bl', 'O vaso nunca teve laudo']], l: 'Sem laudo, diga o motivo' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'plaqueta', t: 'Preencher a plaqueta', caminho: ['a inspeção do vaso', 'Plaqueta'], conferido: '54',
        faz: [
          'Comece pelas fotos: **Placa de fabricação**, **Placa de TAG** e **Placa de categoria**.',
          'Preencha o **Fabricante**, a **Função do vaso**, o **Nº de série**, o **Ano de fabricação** e o **Código de construção**.',
          'Em **Unidade como está na plaqueta**, escolha a unidade antes de digitar as pressões.',
          'Digite a **PMTA** e a **PTH (teste)** como estão na plaqueta.'
        ],
        dica: 'As placas de TAG e de categoria aparecem na mesma foto? Toque em **A foto da placa de TAG mostra as duas**. O código não consta? Marque **Sem código de construção (não consta)**.',
        telas: [
          { t: 'Plaqueta', i: [['foto', 'Placa de fabricação', '', 1], ['ca', 'Fabricante', 'Fabricante Exemplo', 2], ['ca', 'Nº de série', '12345'], ['ca', 'Ano de fabricação', '2015']], l: 'Primeiro as fotos' },
          { t: 'Pressões da plaqueta', i: [['ca', 'Unidade como está na plaqueta', 'kgf/cm²', 3], ['ca', 'PMTA', '10,5', 4], ['ca', 'PTH (teste)', '13,7']], l: 'Como está na plaqueta' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'semplaca', t: 'Vaso sem placa ou com a placa ilegível', caminho: ['a inspeção do vaso', 'Plaqueta'], conferido: '54',
        faz: [
          'Em **Placa de identificação**, escolha **Sem placa** ou **Placa ilegível ou não indelével**.',
          'Preencha só o que dá para ler. O resto fica em branco.',
          'Na foto que não dá para tirar, toque em **Sem acesso / não há**, escolha o motivo e toque em **Gravar**.'
        ],
        dica: 'Com essa resposta, o laudo já recomenda providenciar ou substituir a placa.',
        telas: [
          { t: 'Plaqueta', i: [['ca', 'Placa de identificação', 'Sem placa', 1], ['ca', 'Nº de série', ''], ['tx', 'Placa de fabricação', 'falta'], ['bl', 'Sem acesso / não há', '', 3]], l: 'Diga que não há placa' },
          { t: 'Sem foto · Placa de fabricação', i: [['ca', 'Por que não dá para fotografar', 'O vaso não tem esta placa.'], ['bt', 'Gravar']], l: 'O motivo sai no laudo' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'operacao', t: 'Operação e câmaras', caminho: ['a inspeção do vaso', 'Operação e câmaras'], conferido: '54',
        faz: [
          'Digite a **Circunferência medida (mm)**, com a trena por fora do costado, e confira o **Material do costado**.',
          'Escolha o **Fluido**. A **Classe do fluido** é sugerida: confira.',
          'Digite a **Pressão máx. de operação** e o **Volume (litros)**. Não sabe o volume? Marque **Volume desconhecido**.',
          'Trocador de calor ou vaso com camisa: toque em **+ câmara (casco, tubos ou camisa)** e preencha cada câmara.'
        ],
        dica: 'O volume é sempre em litros. A categoria do vaso é calculada pelo sistema: ninguém escolhe. Trocou o material que o escritório definiu? O app pede o motivo.',
        telas: [
          { t: 'Operação e câmaras', i: [['ca', 'Circunferência medida (mm)', '1885', 1], ['ca', 'Material do costado', 'SA-285 C']], l: 'O vaso' },
          { t: 'Única', i: [['ca', 'Fluido', 'Ar comprimido', 2], ['ca', 'Classe do fluido', 'C'], ['ca', 'Pressão máx. de operação', '8,0', 3], ['ca', 'Volume (litros)', '500'], ['bl', '+ câmara (casco, tubos ou camisa)', '', 4]], l: 'Uma parte por câmara' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'componentes', t: 'Componentes e medidas do vaso', caminho: ['a inspeção do vaso', 'Componentes'], conferido: '54',
        faz: [
          'Em **Medidas do vaso**, confira a **Circunferência do costado (mm)** e digite o **Comprimento do costado (mm)**, entre as soldas dos dois tampos.',
          'Toque em cada componente para abrir e confira o **Tipo** e a **Posição**.',
          'Faltou um? Toque em **+ componente (tampo, cone ou janela)**. Para medir o costado em outro lugar, abra o costado e toque em **+ região**.',
          'Tem componente a mais? Abra e toque em **Tirar este componente**.'
        ],
        partes: { 'Tirar este componente': ['">Tirar \' + ', 'este componente'] },
        dica: 'O vaso já começa com o costado e dois tampos. O ultrassom usa esta mesma lista. As medidas fazem o desenho dos pontos no laudo; sem elas, dá para enviar, e sai o desenho simples.',
        telas: [
          { t: 'Medidas do vaso', i: [['ca', 'Circunferência do costado (mm)', '1885', 1], ['ca', 'Comprimento do costado (mm)', '1500']], l: 'Com a trena, por fora' },
          { t: 'Componentes', i: [['li', 'Costado · 4 regiões', 'CF · CT · CLD · CLE', 2], ['li', 'Tampo superior · elíptico', 'superior'], ['li', 'Tampo inferior · elíptico', 'inferior'], ['bl', '+ componente (tampo, cone ou janela)', '', 3]], l: 'Confira um por um' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'visual', t: 'Exame visual', caminho: ['a inspeção do vaso', 'Exame visual'], conferido: '54',
        faz: [
          'Em **Fotos de detalhe**, tire a foto de cada lugar: os dois tampos, as conexões e a base com o aterramento.',
          'Responda **Conforme** ou **Não conforme** em cada item: costado, tampos, conexões, base ou suporte e aterramento.',
          'No **Não conforme**, escreva **O que foi encontrado** (local, tamanho e tipo) e tire pelo menos uma foto.',
          'Viu outra coisa? Toque em **+ outro item**.'
        ],
        dica: 'A conclusão do exame sai sozinha das respostas. Não dá para fotografar um lugar? Toque em **Sem acesso / não há** e diga o motivo.',
        telas: [
          { t: 'Fotos de detalhe', i: [['foto', 'Tampo superior', '', 1], ['foto', 'Conexões'], ['bl', 'Sem acesso / não há']], l: 'Uma foto por lugar' },
          { t: 'Costado', i: [['bl', 'Conforme'], ['bt', 'Não conforme', '', 2], ['ca', 'O que foi encontrado', 'Corrosão junto à base, 30 mm', 3], ['foto', 'foto do defeito']], l: 'Descreva e fotografe' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'ultrassom', t: 'Ultrassom: o medidor, a foto e o CSV', caminho: ['a inspeção do vaso', 'Ultrassom'], conferido: '54',
        faz: [
          'Escolha o **Medidor** usado. Só aparecem os que estão com o certificado válido.',
          'Escreva a **Pasta no medidor** em que as leituras ficaram gravadas.',
          'Em **Foto da medição de espessura**, tire uma foto do medidor encostado no vaso.',
          'O arquivo CSV do medidor é anexado no escritório. Se já estiver no celular, toque em **Importar o CSV do medidor**, diga quais pontos são de cada componente, toque em **Conferir** e depois em **Gravar**.'
        ],
        dica: 'Sem as leituras dá para enviar o vaso. Sem o medidor e sem a foto (ou o motivo dela), não.',
        telas: [
          { t: 'Ultrassom', i: [['ca', 'Medidor', 'Medidor Exemplo · nº 001', 1], ['ca', 'Pasta no medidor', 'FD-33', 2], ['foto', 'medidor encostado no vaso', '', 3], ['bl', 'Importar o CSV do medidor', '', 4]], l: 'O que o campo preenche' },
          { t: 'Importar o CSV', i: [['ca', 'Costado CF', 'de 1 até 4'], ['ca', 'Costado CT', 'de 5 até 8'], ['bt', 'Conferir']], l: 'Só se o arquivo está no celular' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'manual', t: 'Anotar a espessura à mão ou dizer que não mediu', caminho: ['a inspeção do vaso', 'Ultrassom'], conferido: '54',
        faz: [
          'Só se for anotar as leituras à mão: em **Ultrassom**, toque em **Inserir medição manual**.',
          'Digite as leituras de cada ponto, em milímetros. Cabem até 4 por ponto, e vale a menor. Para outro ponto, toque em **+ ponto**.',
          'Não deu para medir uma parte? Volte ao vaso, abra **Componentes**, toque na parte e em **Não medir…**.',
          'Escolha o **Motivo** e toque em **Gravar**.'
        ],
        dica: 'Apareceu **ABAIXO DA MÍNIMA** em vermelho? Confira a leitura. É só uma prévia: o resultado oficial sai na revisão, no escritório.',
        telas: [
          { t: 'Ultrassom', i: [['bl', 'Inserir medição manual', '', 1], ['ca', 'Tampo superior · P1', '6,42 · 6,40 · 6,45', 2], ['bl', '+ ponto']], l: 'Leituras à mão' },
          { t: 'Componentes', i: [['li', 'Tampo inferior · elíptico', 'inferior'], ['bl', 'Não medir…', '', 3], ['ca', 'Motivo', 'Sem acesso ao componente.', 4]], l: 'O motivo sai no laudo' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'boroscopia', t: 'Inspeção interna (boroscopia)', caminho: ['a inspeção do vaso', 'Inspeção interna (boroscopia)'], conferido: '54',
        faz: [
          'Responda **Foi feita a inspeção interna por boroscopia?** com **Sim** ou **Não**.',
          'Foi feita: marque **Sem anomalia** ou **Com anomalia**. Com anomalia, escreva **O que foi encontrado**.',
          'Não foi feita: toque em **Escolher o motivo**, escolha o caso e toque em **Gravar**. O texto vai pronto para o laudo.',
          'Se quiser, conte ao escritório em **O que você observou**.'
        ],
        dica: 'As imagens do boroscópio sobem no escritório. As fotos do celular são opcionais.',
        telas: [
          { t: 'Boroscopia feita', i: [['bt', 'Sim', '', 1], ['bl', 'Sem anomalia', '', 2], ['bl', 'Com anomalia'], ['ca', 'O que você observou', '', 4]], l: 'O que você viu' },
          { t: 'Boroscopia não feita', i: [['bt', 'Não', '', 1], ['bl', 'Escolher o motivo', '', 3]], l: 'Diga por quê' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'teste', t: 'Teste de pressão', caminho: ['a inspeção do vaso', 'Teste de pressão'], conferido: '54',
        faz: [
          'Responda **Foi feito o teste de pressão?** com **Sim** ou **Não**.',
          'Foi feito: escolha o tipo (**Hidrostático**, **Pneumático** ou **Hidropneumático**), confira a **Pressão do teste** e digite a **Duração (min)**.',
          'Marque **Aprovado** ou **Reprovado**. Reprovado pede **O que reprovou** e uma foto.',
          'Não foi feito: escolha o **Motivo**.'
        ],
        dica: 'A pressão do teste já vem com a PTH da plaqueta: troque se o teste foi com outra pressão.',
        telas: [
          { t: 'Teste feito', i: [['bt', 'Sim', '', 1], ['ca', 'Tipo', 'Hidrostático', 2], ['ca', 'Pressão do teste', '13,7 kgf/cm²'], ['ca', 'Duração (min)', '30'], ['bl', 'Aprovado', '', 3]], l: 'Os dados do teste' },
          { t: 'Teste não feito', i: [['bt', 'Não', '', 1], ['ca', 'Motivo', 'O cliente não autorizou o teste.', 4]], l: 'O motivo sai no laudo' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'fotos', t: 'Onde cada foto vai no laudo', caminho: ['a inspeção do vaso', 'a tela da foto'], conferido: '54',
        faz: [
          'As fotos com nome já têm lugar certo no laudo: as placas, os tampos, as conexões, a base e a medição de espessura.',
          'Nas outras, o app pergunta **Onde vai no laudo?**. Escolha na lista ou marque **Outro (escrever)**, e toque em **Tirar a foto**.',
          'Pode tirar na hora, em **+ câmera**, ou escolher uma já tirada, em **+ galeria**.',
          'Saiu deitada? Toque em ↻ para girar. Ficou ruim? Toque em × e tire outra.'
        ],
        dica: 'A foto escolhida da galeria leva a marca "galeria". A foto do defeito fica no próprio item do exame visual.',
        telas: [
          { t: 'Onde vai no laudo?', i: [['ck', 'Vista geral do vaso no local', '', 2], ['li', 'Local de instalação', ''], ['li', 'Outro (escrever)', ''], ['bt', 'Tirar a foto']], l: 'O nome que sai no laudo' },
          { t: 'Fotos do vaso', i: [['foto', '+ câmera', '', 3], ['foto', '+ galeria']], l: 'Na hora ou da galeria' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'enviar', t: 'Fechar e enviar o vaso', caminho: ['a inspeção do vaso', 'Fechamento e envio'], conferido: '54',
        partes: { 'ir para': ['>ir para '] },
        faz: [
          'Veja a lista **Falta para enviar**: cada linha tem um botão **ir para** que abre a tela certa.',
          'Tire a **Foto de capa**: o vaso inteiro, de frente.',
          'Confira as **Recomendações do laudo**: desmarque a que não vale para este vaso. Se precisar, escreva as **Observações do vaso**.',
          'Quando aparecer **Pronto para enviar**, toque em **Enviar a inspeção deste vaso**.'
        ],
        dica: 'Sem sinal, o vaso vai quando o sinal voltar. Depois do envio, cada um da equipe confirma a participação no próprio celular, na Minha área.',
        telas: [
          { t: 'Fechamento e envio', i: [['av', 'Falta para enviar', 'Teste de pressão sem resposta', 1], ['foto', 'Foto de capa', '', 2]], l: 'O que ainda falta' },
          { t: 'Fechamento e envio', i: [['ok', 'Pronto para enviar', 'tudo preenchido'], ['ck', 'Recomendações do laudo', '', 3], ['bt', 'Enviar a inspeção deste vaso', '', 4]], l: 'Um vaso por vez' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      }
    ]
  },
  {
    id: 'acessorios', portas: ['campo'], aba: 'Inspetor · válvulas e manômetros', titulo: 'Trilha do inspetor · válvulas e manômetros', resumo: 'A tela Acessórios e a aferição na bancada',
    app: 'TapDoc do celular', onde: ['field/doc/index.html'],
    passos: [
      {
        id: 'cadastrar', t: 'Cadastrar a válvula e o manômetro', caminho: ['a inspeção do vaso', 'Acessórios'], conferido: '54',
        faz: [
          'O vaso já foi inspecionado antes? Toque em **Trazer os da inspeção anterior** e confirme um por um.',
          'Para cada acessório novo, toque em **+ acessório** e escolha o tipo.',
          'Marque a **Situação** e preencha a **Marca** e a **Conexão**. Na válvula, a **Pressão de abertura (plaqueta/certificado)**; no manômetro, a **Escala**.',
          'Tire a **Foto do item** e, no fim, marque **Conferi: a lista está completa**.'
        ],
        dica: 'O acessório saiu do vaso? Marque a situação "retirado", não apague. Mesmo sem nenhum acessório, marque que conferiu a lista.',
        telas: [
          { t: 'Acessórios', i: [['bt', 'Trazer os da inspeção anterior', '', 1], ['bl', '+ acessório', '', 2]], l: 'Traga ou acrescente' },
          { t: 'Válvula de segurança', i: [['ca', 'Situação', 'ok', 3], ['ca', 'Conexão', '1/2"'], ['ca', 'Pressão de abertura (plaqueta/certificado)', '10,0'], ['foto', 'Foto do item', '', 4], ['ck', 'Conferi: a lista está completa']], l: 'Os dados de cada um' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'comecar', t: 'Começar a aferição', caminho: ['a inspeção do vaso', 'Acessórios', 'Aferir'], conferido: '54',
        faz: [
          'No cartão do acessório, toque em **Aferir a válvula** ou **Aferir o manômetro** (em algumas visitas o botão é só **Aferir**).',
          'Faça a **Etapa 1 · inspeção visual e funcional**. Está bom: **Aprovado: seguir para a etapa 2**.',
          'Escolha o **Manômetro padrão**, a **Bancada usada** e a **Unidade**.',
          'Se quiser falar em vez de digitar, toque em **Ditar leituras**. No manômetro, o botão aparece depois de gerar os pontos.'
        ],
        dica: 'Começou por engano? Toque em **Cancelar esta aferição** e diga por quê. O selo **Fora do escopo** quer dizer que aquele acessório não foi contratado nesta visita: o envio não pede a aferição.',
        telas: [
          { t: 'Acessórios', i: [['li', 'Aferição da válvula', 'Contratado'], ['bt', 'Aferir a válvula', '', 1]], l: 'No cartão do acessório' },
          { t: 'Aferição da válvula', i: [['bt', 'Aprovado: seguir para a etapa 2', '', 2], ['bl', 'Reprovado'], ['ca', 'Manômetro padrão', 'Padrão Exemplo · até 06/2027', 3], ['ca', 'Bancada usada', 'Bancada 1'], ['bl', 'Ditar leituras', '', 4]], l: 'Primeiro olhar, depois medir' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'pontos', t: 'Manômetro: gerar os pontos', caminho: ['a inspeção do vaso', 'Acessórios', 'Aferir o manômetro'], conferido: '54',
        faz: [
          'Em **Escala do manômetro**, digite o início e o fim da escala de indicação.',
          'Digite a **Quantidade de graduações**. Ela divide a escala em partes iguais: de 0 a 20 com 4 graduações, os pontos são 5, 10, 15 e 20.',
          'Se só vai usar parte da escala, mude a escala de utilização. Digite também a resolução.',
          'Toque em **Gerar os pontos da aferição**.'
        ],
        dica: 'A resolução é o que dá para ler no mostrador, por exemplo meia divisão. Gerar de novo pode apagar leituras já feitas: o app avisa antes.',
        telas: [
          { t: 'Escala do manômetro', i: [['ca', 'Escala de indicação: início', '0', 1], ['ca', 'Escala de indicação: fim', '20'], ['ca', 'Quantidade de graduações', '4', 2], ['ca', 'Escala de utilização: fim', '20', 3], ['bt', 'Gerar os pontos da aferição', '', 4]], l: 'Pontos: 5 · 10 · 15 · 20' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'ciclos', t: 'Manômetro: os 3 ciclos', caminho: ['a inspeção do vaso', 'Acessórios', 'Aferir o manômetro'], conferido: '54',
        faz: [
          'São 3 ciclos, cada um com a carga (subindo) e a descarga (descendo).',
          'Em cada ponto, digite em **Indicado** o que o manômetro mostra. O **Padrão** já vem com o valor do ponto: mude se o padrão marcou outro.',
          'Veja a cor de cada quadro: verde está certo, amarelo falta ponto e vermelho tem leitura fora da tolerância.',
          'Leitura marcada em vermelho? Confira o número e corrija, ou confirme que está certa.'
        ],
        dica: 'O quadro vermelho avisa, mas não reprova sozinho: a aprovação sai pela média de cada ponto.',
        telas: [
          { t: 'Ciclo 1 · carga (subindo)', i: [['ca', 'Ponto 5 · Padrão 5', 'Indicado 5,0', 2], ['ca', 'Ponto 10 · Padrão 10', 'Indicado 10,1'], ['ok', '4 de 4 pontos ✓', 'maior erro 0,5%', 3]], l: 'Um quadro para subir' },
          { t: 'Ciclo 1 · descarga (descendo)', i: [['ca', 'Ponto 20 · Padrão 20', 'Indicado 20,0'], ['av', '1 de 4 pontos', 'falta completar']], l: 'Outro para descer' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'valvula', t: 'Válvula: abertura e assentamento', caminho: ['a inspeção do vaso', 'Acessórios', 'Aferir a válvula'], conferido: '54',
        faz: [
          'Precisou mexer no ajuste? Marque **A válvula foi reajustada** e anote a abertura encontrada, antes do ajuste.',
          'Em **Teste na bancada**, digite a **Abertura** e o **Assentamento**.',
          'Apareceu **A abertura saiu fora do esperado: repita o teste.**? Toque em **Repetir teste**. São até 3 ciclos.',
          'Apareceu **Abre acima da PMTA: reajuste a válvula.**? Reajuste e teste de novo. Sem ajuste possível, escreva o motivo: ela fica reprovada.'
        ],
        dica: 'Sem ajuste, a 1ª abertura vale como a encontrada.',
        telas: [
          { t: 'Teste na bancada', i: [['ck', 'A válvula foi reajustada', '', 1], ['ca', 'Abertura', '10,0 bar', 2], ['ca', 'Assentamento', '9,2 bar'], ['bl', 'Repetir teste', '', 3]], l: 'Um ciclo; repita se precisar' },
          { t: 'Aferição da válvula', i: [['av', 'Abre acima da PMTA: reajuste a válvula.', '', 4], ['ca', 'Sem ajuste possível: o motivo', '']], l: 'O app avisa na hora' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'conforme', t: 'Deu CONFORME: o lacre e as fotos', caminho: ['a inspeção do vaso', 'Acessórios', 'Abrir a aferição'], conferido: '54',
        faz: [
          'Coloque o lacre e digite o **Número do lacre**.',
          'Confira **Próxima aferição em quantos meses?**. Já vem preenchido: mude só se o prazo for outro.',
          'Veja o **Resultado** no fim da tela: ele diz se ainda falta alguma coisa.',
          'Volte a **Acessórios** e tire as 3 fotos em **Fotos da aferição**: **Bancada montada**, **Manômetro padrão** e o instrumento em teste.'
        ],
        dica: 'Sem o número do lacre, a aferição aprovada fica incompleta. O número do certificado sai sozinho no envio. Na caldeira, a válvula não passa do prazo da inspeção dela.',
        telas: [
          { t: 'Aferição da válvula', i: [['ca', 'Número do lacre', '000123', 1], ['ca', 'Próxima aferição em quantos meses?', '24', 2], ['ok', 'Resultado', 'CONFORME', 3]], l: 'Lacre, prazo e resultado' },
          { t: 'Fotos da aferição', i: [['foto', 'Bancada montada', '', 4], ['foto', 'Manômetro padrão'], ['foto', 'Válvula em teste']], l: 'As 3 vão no laudo' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'naoconforme', t: 'Deu NÃO CONFORME: não se lacra', caminho: ['a inspeção do vaso', 'Acessórios', 'Abrir a aferição'], conferido: '54',
        faz: [
          'Reprovou na etapa 1? Toque em **Reprovado** e marque o que tem de errado. A aferição termina ali: basta a foto do instrumento em teste.',
          'Reprovou na etapa 2? O campo do lacre some e aparece **Reprovado: não lacrar.**',
          'A situação do acessório vira "substituir", e a recomendação entra no laudo.',
          'O cliente trocou na hora? No cartão do reprovado, toque em **Calibrar o novo no lugar deste** e afira o novo.'
        ],
        dica: 'A aferição reprovada também é serviço feito e sai com relatório. A do novo entra sozinha na medição da OS.',
        telas: [
          { t: 'Etapa 1', i: [['bt', 'Reprovado', '', 1], ['ck', 'Visor quebrado'], ['ck', 'Não volta ao zero']], l: 'Marque o defeito' },
          { t: 'Acessórios', i: [['av', 'Reprovado: não lacrar.', 'situação: substituir', 2], ['bt', 'Calibrar o novo no lugar deste', '', 4]], l: 'O novo no lugar do reprovado' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'naoaferir', t: 'Não dá para aferir ou foi calibrada por terceiro', caminho: ['a inspeção do vaso', 'Acessórios', 'Não aferir…'], conferido: '54',
        faz: [
          'Contratado nesta OS e com defeito que impede: toque em **Não dá para aferir (defeito)…** e escolha o defeito. Só um defeito dispensa a aferição contratada.',
          'Nas outras visitas, toque em **Não aferir…** e escolha o caso. O texto vai pronto para o laudo.',
          'Calibrado por outra empresa e dentro da validade: escolha o caso "aferido por terceiro", preencha o que o app pedir e toque em **Gravar**.',
          'Mudou de ideia? Toque em **Aferir mesmo assim**.'
        ],
        dica: 'Na caldeira é diferente: a válvula calibrada por terceiro é preenchida na tela Caldeira, com os dados e a foto do certificado.',
        telas: [
          { t: 'Aferição da válvula', i: [['li', 'Contratado', 'Aferir nesta visita.'], ['bt', 'Aferir a válvula'], ['bl', 'Não dá para aferir (defeito)…', '', 1]], l: 'Contratado: só com defeito' },
          { t: 'Aferição da válvula', i: [['bt', 'Aferir'], ['bl', 'Não aferir…', '', 2], ['li', 'Aferida por terceiro', 'dentro da validade', 3], ['bl', 'Aferir mesmo assim', '', 4]], l: 'Nas outras visitas' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      }
    ]
  },
  {
    id: 'casos', portas: ['campo'], aba: 'Inspetor · casos fora do comum', titulo: 'Trilha do inspetor · casos fora do comum', resumo: 'Quando a visita não sai como o previsto',
    app: 'TapDoc do celular', onde: ['field/doc/index.html'],
    passos: [
      {
        id: 'foralista', t: 'O vaso não está na lista', caminho: ['a inspeção da OS', 'O vaso não está na lista'], conferido: '54',
        faz: [
          'Confira antes a lista **Vasos do cliente**: use **Procurar pela TAG**, quando aparecer.',
          'Não está mesmo? Toque em **O vaso não está na lista**.',
          'Digite a **TAG do vaso** como está pintada no vaso ou na plaqueta. Se o app perguntar, escolha a **Unidade do cliente**.',
          'Toque em **Criar** e faça a inspeção normalmente.'
        ],
        dica: 'O vaso nasce com a marca "provisório". Se essa TAG já existir, o app abre o vaso que está na lista.',
        telas: [
          { t: 'OS 1200', i: [['ca', 'Procurar pela TAG', '', 1], ['tx', 'Vasos do cliente', ''], ['li', 'VP-02', ''], ['bl', 'O vaso não está na lista', '', 2]], l: 'No fim da lista' },
          { t: 'Vaso fora da lista', i: [['ca', 'TAG do vaso', 'VP-09', 3], ['bt', 'Criar', '', 4]], l: 'Só a TAG é obrigatória' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'naoinsp', t: 'Não foi possível inspecionar', caminho: ['a inspeção do vaso', 'Fechamento e envio', 'Não foi possível inspecionar este vaso'], conferido: '54',
        faz: [
          'Comece o vaso normalmente e abra **Fechamento e envio**.',
          'No fim da tela, toque em **Não foi possível inspecionar este vaso**.',
          'Escolha o **Motivo**. Se for outro, escreva o **Detalhe**.',
          'Toque em **Confirmar**. O vaso segue para o escritório como não inspecionado.'
        ],
        dica: 'O equipamento não trabalha com pressão (um silo, por exemplo)? Há um motivo próprio na lista. Se houver placa, tire a foto antes.',
        telas: [
          { t: 'Fechamento e envio', i: [['bl', 'Não foi possível inspecionar este vaso', '', 2]], l: 'O último botão da tela' },
          { t: 'Não foi possível inspecionar', i: [['ca', 'Motivo', 'Não houve acesso ao vaso.', 3], ['ca', 'Detalhe', ''], ['bt', 'Confirmar', '', 4]], l: 'O escritório recebe o motivo' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'desenq', t: 'Desenquadramento: fora da NR-13', caminho: ['a inspeção da OS', 'o equipamento', 'Começar o desenquadramento'], conferido: '54',
        faz: [
          'O equipamento marcado pelo escritório mostra o selo **Desenquadramento**. Abra e toque em **Começar o desenquadramento**.',
          'Preencha o **Tipo do equipamento**, a **Identificação** e se ele tem reservatório que guarde pressão ou vácuo.',
          'Com reservatório: informe o **Fluido**, a **Pressão máxima de operação** e o **Volume** (**Da placa** ou **Pelas medidas**), e tire a foto da placa.',
          'Tire as fotos, veja o quadro da conta e toque em **Enviar o desenquadramento**.'
        ],
        dica: 'A conta na tela é só uma sugestão: quem decide é o PLH. Se aparecer **Enquadrado na NR-13**, avise o escritório.',
        telas: [
          { t: 'Desenquadramento', i: [['ca', 'Tipo do equipamento', 'Veículo', 2], ['ca', 'Identificação', 'ABC-0000'], ['ca', 'Fluido', 'Ar comprimido', 3], ['ca', 'Volume', 'Da placa']], l: 'Uma tela só' },
          { t: 'Desenquadramento', i: [['ok', 'Fora da NR-13 (sugestão)', 'quem decide é o PLH'], ['foto', 'foto geral com a identificação'], ['bt', 'Enviar o desenquadramento', '', 4]], l: 'Confira e envie' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'caldeira', t: 'Caldeira: a tela a mais', caminho: ['a inspeção da caldeira', 'Caldeira'], conferido: '54',
        faz: [
          'A caldeira usa as mesmas telas do vaso, com os espelhos no lugar dos tampos, e ganha a tela **Caldeira**.',
          'Responda o **Exame interno**, o teste do alarme de nível baixo e o **Teste de rearme da bomba**.',
          'Para cada válvula, escolha **Aferida pela Engetap**, **Calibrada por terceiro** ou **Sem calibração válida**. A de terceiro pede os dados e a foto do certificado.',
          'Responda as perguntas da **Casa de caldeiras** e escreva o nome do **Operador presente**.'
        ],
        dica: 'O quadro **Falta nesta tela**, no fim, mostra o que ainda não foi respondido. As fotos do laudo da caldeira são com o celular deitado. O teste de pressão pede a foto do manômetro durante o teste.',
        telas: [
          { t: 'Caldeira', i: [['ca', 'Exame interno', 'Feito', 2], ['ca', 'Teste de rearme da bomba', 'Funcionou'], ['tx', 'Válvulas de segurança', '', 3], ['bl', 'Aferida pela Engetap'], ['bl', 'Calibrada por terceiro'], ['bl', 'Sem calibração válida']], l: 'O que é só da caldeira' },
          { t: 'Caldeira', i: [['tx', 'Casa de caldeiras', '', 4], ['li', '1. Existe cobertura?', 'Sim · Não · Não se aplica'], ['ca', 'Operador presente', 'Carlos Exemplo'], ['av', 'Falta nesta tela', '2 perguntas']], l: 'Até o quadro ficar verde' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'reabrir', t: 'Já enviei e preciso corrigir', caminho: ['a inspeção da OS', 'o vaso', 'Reabrir para corrigir'], conferido: '54',
        faz: [
          'Com internet, abra o vaso que já foi enviado.',
          'Toque em **Reabrir para corrigir**, escreva **O que vai corrigir** e toque em **Reabrir**.',
          'Acerte o que for preciso e envie de novo em **Fechamento e envio**.'
        ],
        dica: 'Só dá para reabrir enquanto o escritório não começou a revisão. Depois disso, peça ao escritório.',
        telas: [
          { t: 'VP-01', i: [['av', 'Inspeção enviada', 'O campo não grava mais neste vaso.'], ['bl', 'Reabrir para corrigir', '', 2]], l: 'No vaso já enviado' },
          { t: 'Reabrir para corrigir', i: [['ca', 'O que vai corrigir', 'Troquei a foto da plaqueta'], ['bt', 'Reabrir']], l: 'Diga o que vai mudar' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      },
      {
        id: 'recusado', t: 'O servidor recusou um envio', caminho: ['a inspeção da OS', 'o vaso'], conferido: '54',
        partes: { 'O servidor recusou': ['<b>O servidor recusou '] },
        faz: [
          'O vaso aparece com a marca **envio recusado**. Abra o vaso.',
          'O quadro vermelho **O servidor recusou** diz qual foi o dado e o motivo.',
          'Toque em **corrigir em**, que leva à tela certa, e acerte o dado. A correção toma o lugar do envio recusado.',
          'Se o vaso já tinha sido enviado, ele volta para o campo: envie de novo em **Fechamento e envio**.'
        ],
        dica: 'Se o quadro disser que não se corrige na tela, fale com o escritório e depois toque em **Tentar agora**. Nada se perde.',
        telas: [
          { t: 'OS 1200', i: [['li', 'VP-02', 'envio recusado', 1], ['av', '1 envio aguardando', ''], ['bl', 'Tentar agora']], l: 'A marca na lista' },
          { t: 'VP-02', i: [['av', 'O servidor recusou um envio', 'PMTA da plaqueta', 2], ['bl', 'corrigir em', 'Plaqueta', 3]], l: 'O motivo e o caminho' }
        ],
        abrir: ['field/#trabalho', 'Abrir Visitas e OS']
      }
    ]
  },
  {
    id: 'inspecao', portas: ['tapdoc'], aba: 'Escritório · inspeção', titulo: 'Escritório · a inspeção no computador', resumo: 'Da preparação da OS ao portal do cliente',
    app: 'TapDoc', onde: ['doc/index.html'],
    passos: [
      {
        id: 'vasos', t: 'Separar os vasos da visita', caminho: ['TapDoc', 'A preparar', 'a OS'], conferido: 'E122',
        faz: [
          'No TapDoc, abra a etapa **A preparar** e clique na OS.',
          'Em **Outros vasos do cliente**, marque a caixa **Na OS** de cada vaso que será inspecionado. Ele passa para **Vasos desta OS**.',
          'O vaso não está na lista? Clique em **+ Vaso não cadastrado** e escreva a TAG.',
          'Vai só aferir válvula ou manômetro? Marque **Só aferição** no vaso. Equipamento fora da norma? Marque **Desenquadramento** e escolha o tipo.'
        ],
        dica: 'Marcou por engano? Desmarque antes de a equipe começar o vaso em campo. **Só aferição** e **Desenquadramento** também só se trocam antes da coleta.',
        telas: [
          { t: 'TapDoc', i: [['li', '1 · A preparar', 'vasos da OS antes de ir ao cliente', 1], ['li', '2 · Em campo', ''], ['li', '3 · A revisar', ''], ['li', '4 · Assinar e entregar', '']], l: 'As quatro etapas do trabalho' },
          { t: 'OS 1200 · preparar', i: [['tx', 'Vasos desta OS (2)', ''], ['ck', 'VP-01', 'Na OS'], ['ck', 'VP-02', 'Na OS · Só aferição', 4], ['tx', 'Outros vasos do cliente (1)', '', 2], ['li', 'VP-03', ''], ['bl', '+ Vaso não cadastrado', '', 3]], l: 'Marque só o que vai ser feito' }
        ],
        abrir: ['doc/#aba=os', 'Abrir A preparar']
      },
      {
        id: 'preparar', t: 'Preparar a inspeção', caminho: ['TapDoc', 'A preparar', 'a OS'], conferido: 'E122',
        faz: [
          'Em **ART da OS**, escreva o número, clique em **Gravar o número** e depois em **Anexar o PDF** (já assinado pelo PLH).',
          'Em cada vaso, escreva as **Instruções para o campo**: acesso, chave, com quem falar, o que levar.',
          'Clique em **Laudo anterior** no vaso e em **Anexar PDF ou foto**. O sistema lê o laudo e preenche o que conseguir.',
          'Confira o quadro **1 · O que o laudo declara**, clique em **Gravar e conferir** e, no fim, em **Concluir a conferência**.',
          'Volte à OS. Quando o quadro **Falta para concluir:** sumir, clique em **Concluir a preparação**.'
        ],
        dica: 'Sem o laudo na mão? Use **O laudo não veio: pegar no cliente** (o inspetor fotografa em campo) ou **Sem laudo anterior…**. Na visita de contrato, a ART do contrato entra sozinha. OS só de aferição não precisa de ART.',
        telas: [
          { t: 'OS 1200 · preparar', i: [['tx', 'ART da OS', ''], ['ca', 'Nº da ART', 'MG0000000000', 1], ['bl', 'Gravar o número'], ['bl', 'Anexar o PDF'], ['ca', 'Instruções para o campo', 'Pedir a chave na portaria 2', 2]], l: 'A ART e as instruções' },
          { t: 'VP-01 · laudo anterior', i: [['bl', 'Anexar PDF ou foto', '', 3], ['ca', 'Nº do laudo *', 'EX-001'], ['ca', 'PMTA atribuída *', '1,08 MPa'], ['bt', 'Gravar e conferir', '', 4], ['bt', 'Concluir a conferência']], l: 'O asterisco é o mínimo' },
          { t: 'OS 1200 · preparar', i: [['ok', 'Preparação completa.', ''], ['bt', 'Concluir a preparação', '', 5]], l: 'A OS segue para o campo' }
        ],
        abrir: ['doc/#aba=os', 'Abrir A preparar']
      },
      {
        id: 'chegou', t: 'Conferir o que chegou do campo', caminho: ['TapDoc', 'Em campo'], conferido: 'E122',
        faz: [
          'Abra **Em campo**. Cada vaso mostra a situação: preparado, começado em campo, enviado, em revisão ou não inspecionado.',
          'O vaso já enviado tem o botão **Revisar**: dá para começar a revisão sem esperar a OS terminar.',
          'Falta marcar ou tirar um vaso com a equipe no cliente? Clique na OS e ajuste ali mesmo.'
        ],
        dica: 'Vaso que o inspetor cadastrou em campo chega para o escritório conferir. Abra a OS e use **Confirmar cadastro**.',
        telas: [
          { t: 'Em campo', i: [['tx', 'OS 1200', 'Cliente Exemplo'], ['li', 'VP-01', 'enviado', 1], ['bl', 'Revisar', '', 2], ['li', 'VP-02', 'começado em campo']], l: 'Vaso por vaso' }
        ],
        abrir: ['doc/#aba=campo', 'Abrir Em campo']
      },
      {
        id: 'rev1', t: 'Revisão 1: quem esteve em campo', caminho: ['TapDoc', 'A revisar', 'o vaso'], conferido: 'E122',
        partes: { 'Concluir a Revisão 1': ['>Concluir a \'', '\'Revisão 1\''] },
        faz: [
          'Abra **A revisar** e clique no vaso marcado "é sua" na coluna **Revisão 1**. Ela é de quem fez a inspeção.',
          'Comece por **1 · O que o sistema confere**: o vermelho impede de aprovar, o amarelo pede atenção.',
          'Confira os dados contra as fotos. Achou diferença? Clique em **Corrigir**, no próprio quadro, e escreva o motivo.',
          'Em **2 · Anomalias e recomendações**, clique em **Recomendar** no que estiver sem recomendação, ou em **+ recomendação livre**.',
          'Em **5 · Boroscopia**, clique em **Lançar**, diga o resultado e use **Anexar imagens**.',
          'Marque "conferido" em cada quadro e clique em **Concluir a Revisão 1**.'
        ],
        dica: 'O medidor gravou as espessuras em arquivo? Use **Anexar o CSV do medidor**. Se o erro só se resolve no cliente, use **Reabrir para o campo**: a equipe corrige no celular.',
        telas: [
          { t: 'VP-01 · Revisão 1', i: [['tx', '1 · O que o sistema confere', '', 2], ['av', 'Falta a foto da plaqueta', ''], ['ok', 'Espessuras completas', ''], ['bl', 'Corrigir', '', 3]], l: 'O sistema aponta, você confere' },
          { t: 'VP-01 · Revisão 1', i: [['li', 'Escada solta', 'sem recomendação'], ['bl', 'Recomendar', '', 4], ['bl', 'Lançar', 'boroscopia', 5], ['ck', 'conferido', ''], ['bt', 'Concluir a Revisão 1', '', 6]], l: 'Um quadro de cada vez' }
        ],
        abrir: ['doc/#aba=rev', 'Abrir A revisar']
      },
      {
        id: 'rev2', t: 'Revisão 2, PMTA e a aprovação', caminho: ['TapDoc', 'A revisar', 'o vaso'], conferido: 'E122',
        partes: { 'Concluir a Revisão 2': ['>Concluir a \'', '\'Revisão 2\''] },
        faz: [
          'Quem faz a Revisão 2 é outra pessoa, nunca quem fez a Revisão 1. Confira os mesmos quadros.',
          'Em **3 · PMTA**, compare **Operação**, **Calculada**, **Anterior** e **Plaqueta**, e escolha a **Adotada**.',
          'Em **4 · Espessuras contra o laudo anterior**, olhe a **Vida remanescente**. Vermelho: menor que o prazo até a próxima inspeção.',
          'Clique em **Ver o rascunho do laudo** para ler como vai sair e depois em **Concluir a Revisão 2**.',
          'O PLH confere e clica em **Aprovar e liberar para o laudo**. Só então o laudo pode ser gerado.'
        ],
        dica: 'A PMTA adotada nunca pode passar da calculada: o sistema recusa. Outro valor ou a de plaqueta pedem uma justificativa curta. Equipamento de desenquadramento tem uma conferência só: **Conferir e liberar**.',
        telas: [
          { t: '3 · PMTA', i: [['ca', 'Operação', '0,80 MPa', 2], ['ca', 'Calculada', '1,21 MPa'], ['ca', 'Anterior', '1,08 MPa'], ['ca', 'Plaqueta', '1,08 MPa'], ['ca', 'Adotada', 'a anterior (1,08)']], l: 'A escolha fica registrada' },
          { t: 'VP-01 · Revisão 2', i: [['li', 'Costado', 'vida remanescente 14 anos', 3], ['bl', 'Ver o rascunho do laudo', '', 4], ['bt', 'Concluir a Revisão 2'], ['bt', 'Aprovar e liberar para o laudo', '', 5]], l: 'Revisão 2 e depois o PLH' }
        ],
        abrir: ['doc/#aba=rev', 'Abrir A revisar']
      },
      {
        id: 'assinar', t: 'Assinar e entregar', caminho: ['TapDoc', 'Assinar e entregar'], conferido: 'E122',
        faz: [
          'Este passo é do PLH. Abra **Assinar e entregar** e, no cartão da OS, clique em **Gerar todos os documentos da OS**.',
          'Clique em **Baixar o pacote (.zip)** e extraia o arquivo: vem uma pasta por OS.',
          'Assine os PDFs no Assinador SERPRO, com o token. Não abra nem salve os PDFs em outro programa.',
          'Clique em **Devolver os assinados** e escolha todos de uma vez. O TapDoc confere cada um e diz se algum não serviu.'
        ],
        dica: 'Laudo com erro depois de aprovado? Abra o vaso e use **Reabrir a inspeção**. Depois de corrigir, gere e assine de novo.',
        telas: [
          { t: 'Assinar e entregar', i: [['tx', 'OS 1200', '2 vasos'], ['li', 'VP-01', 'falta gerar'], ['li', 'VP-02', 'falta gerar'], ['bt', 'Gerar todos os documentos da OS', '', 1]], l: 'Um cartão por OS' },
          { t: 'Para assinar com o token', i: [['bl', 'Baixar o pacote (.zip)', '', 2], ['tx', 'Assinador SERPRO', 'fora do TapHub', 3], ['bt', 'Devolver os assinados', '', 4], ['ok', 'VP-01', 'assinado']], l: 'Baixar, assinar, devolver' }
        ],
        abrir: ['doc/#aba=laudos', 'Abrir Assinar e entregar']
      },
      {
        id: 'placa', t: 'A placa do vaso', caminho: ['TapDoc', 'a OS', 'Placas de identificação (arte para a gráfica)'], conferido: 'E122',
        faz: [
          'Abra a OS e desça até **Placas de identificação (arte para a gráfica)**.',
          'Confira a situação de cada vaso: "pronta", "falta" (diz o que falta) ou "espera o resultado liberado".',
          'Clique em **Baixar a placa**. Com várias prontas, o botão do alto baixa todas num arquivo só.',
          'Mande os PDFs para a gráfica. Eles já saem no tamanho e nas cores certas.'
        ],
        dica: 'O QR da placa abre a ficha do vaso no portal do cliente. Vaso que já tem o link antigo do TapWeb continua com ele. Reabriu a inspeção? Baixe a placa de novo. Vaso só de aferição não tem placa.',
        telas: [
          { t: 'Placas de identificação', i: [['tx', '1 de 2 placa(s) pronta(s)', ''], ['li', 'VP-01', 'pronta', 2], ['bl', 'Baixar a placa', '', 3], ['li', 'VP-02', 'espera o resultado liberado']], l: 'Na tela da OS' }
        ],
        abrir: ['doc/#aba=laudos', 'Abrir o TapDoc']
      },
      {
        id: 'portal', t: 'Publicar no portal do cliente', caminho: ['TapWeb', 'Para publicar'], conferido: 'W36', onde: ['tapweb/index.html'],
        partes: { 'Publicar 2 vasos (6 PDFs)': ["'Publicar ' + plural(", "'PDFs')"] },
        faz: [
          'Abra o TapWeb em **Para publicar**. O vaso aparece quando todos os documentos dele estão assinados.',
          'Abra o cliente e deixe marcados os vasos que vão ao portal.',
          'Clique no botão azul "Publicar", que diz quantos vasos e quantos PDFs vão. O cliente só vê depois desse clique.',
          'Confira em **No portal**. Publicou errado? Clique em **Retirar** e o documento some na hora para o cliente.'
        ],
        dica: 'Cliente com o selo "Fora do portal"? O administrador usa **Pôr este cliente no portal**. Com todos os vasos da OS publicados, a tarefa "Adicionar/atualizar no TapWeb" se conclui sozinha.',
        telas: [
          { t: 'Para publicar', i: [['tx', 'Cliente Exemplo', 'No portal'], ['ck', 'VP-01', 'Pronto', 2], ['ck', 'VP-02', 'Pronto'], ['bt', 'Publicar 2 vasos (6 PDFs)', '', 3]], l: 'Escolha e publique' },
          { t: 'No portal', i: [['li', 'VP-01', 'No portal', 4], ['bl', 'Retirar']], l: 'O que o cliente vê hoje' }
        ],
        abrir: ['tapweb/', 'Abrir o TapWeb']
      }
    ]
  },
  {
    id: 'os', portas: ['tapflow'], aba: 'Escritório · OS', titulo: 'Escritório · a OS do começo ao fim', resumo: 'Abrir, agendar, medir, faturar e fechar',
    app: 'TapFlow', onde: ['manager/index.html'],
    passos: [
      {
        id: 'nova', t: 'Abrir a OS', caminho: ['TapFlow', '+ Nova OS'], conferido: 'S416',
        partes: { '+ Nova OS': ['>+ <span class="tbNova">Nova </span>OS<'] },
        faz: [
          'Em qualquer tela do TapFlow, clique em **+ Nova OS**, no alto.',
          'Procure o **Cliente** e escolha o **Tipo de serviço**: inspeção, inspeção de contrato ou fornecimento.',
          'Escreva a **Descrição** e, se já souber, a **Data prevista (opcional)**. Clique em **Abrir OS**.',
          'O número sai sozinho e a lista de tarefas já nasce pronta.'
        ],
        dica: 'A proposta foi aprovada no TapCRM? Abra a OS por lá: ela já vem com os itens e o valor. Cliente novo se cadastra antes, em Cadastros. Use a prioridade **Urgente — passa na frente de todas** só quando for mesmo.',
        telas: [
          { t: 'Nova ordem de serviço', i: [['ca', 'Cliente', 'Cliente Exemplo', 2], ['ca', 'Tipo de serviço', 'Inspeção NR-13'], ['ca', 'Descrição', 'Inspeção periódica de 2 vasos', 3], ['bt', 'Abrir OS']], l: 'Só o essencial' }
        ],
        abrir: ['manager/?ir=adm', 'Abrir o TapFlow']
      },
      {
        id: 'quadro', t: 'O quadro e as tarefas', caminho: ['TapFlow', 'Equipe Administrativa', 'a OS'], conferido: 'S416',
        faz: [
          'No menu, escolha o quadro da equipe: **Equipe Administrativa**, **Equipes de Inspeção** ou **Equipe Técnico Administrativa**. Cada OS é um cartão.',
          'Clique no cartão. A aba **Tarefas** mostra o que já foi feito, o que é agora e o que vem depois.',
          'Para pegar a tarefa, clique em **Assumir** e diga o dia e o tempo. Quando terminar, clique em **Concluir**.',
          'O cartão muda de coluna sozinho: a coluna é o resultado das tarefas, ninguém arrasta.'
        ],
        dica: 'Concluiu por engano? Use **reabrir** na linha da tarefa, enquanto o botão aparecer. As tarefas da inspeção (campo, revisões, assinatura e placas) se concluem sozinhas pelo TapDoc: ali o botão é **Abrir no TapDoc**.',
        telas: [
          { t: 'Equipe Administrativa', i: [['tx', 'Entrada e Registro', ''], ['li', 'OS 1200', 'Lançar na planilha de controle', 1], ['tx', 'Faturamento e Expedição', ''], ['li', 'OS 1188', 'Emitir boleto / nota fiscal']], l: 'Um cartão por OS' },
          { t: 'OS 1200 · Tarefas', i: [['ok', 'Lançar na planilha de controle', ''], ['li', 'Agendar serviço (data e hora)', 'agora', 2], ['bl', 'Assumir', '', 3], ['bt', 'Concluir']], l: 'Dentro da OS' }
        ],
        abrir: ['manager/?ir=adm', 'Abrir os quadros']
      },
      {
        id: 'agenda', t: 'Agendar e acompanhar a agenda', caminho: ['TapFlow', 'Agenda'], conferido: 'S416',
        faz: [
          'Para marcar a inspeção, abra a tarefa "Agendar serviço" da OS e clique em **Agendar e concluir**.',
          'Escolha **Quem executa**, o **Dia de início**, a hora e o tempo. Em **Quem vai junto**, marque o apoio.',
          'Em **Agenda**, veja o time por **Dia**, **Semana** ou **Mês**. Clique num dia da pessoa para ver as tarefas.',
          'Em **Sem dia** ficam as tarefas que ninguém marcou ainda. Algo que não é de OS entra em **+ Compromisso**.'
        ],
        dica: 'Tarefa atrasada aparece num aviso ao entrar: use **Mover pra hoje** ou **Reagendar pra outro dia**. Se a pessoa estiver de férias ou afastada, o sistema avisa antes de gravar.',
        telas: [
          { t: 'Agendar e concluir', i: [['ca', 'Quem executa', 'Carlos Exemplo', 2], ['ca', 'Dia de início', '05/01 · 08:00'], ['ca', 'Tempo', '8 h'], ['ca', 'Quem vai junto', 'Ana Exemplo'], ['bt', 'Agendar e concluir', '', 1]], l: 'Vai para a agenda dos dois' },
          { t: 'Agenda da equipe', i: [['tx', 'Dia · Semana · Mês · Sem dia', '', 3], ['li', 'Carlos Exemplo', 'seg 8 h · ter 6 h'], ['li', 'Ana Exemplo', 'seg 8 h'], ['bl', '+ Compromisso', '', 4]], l: 'A carga de cada um' }
        ],
        abrir: ['manager/?ir=age', 'Abrir a Agenda']
      },
      {
        id: 'art', t: 'A ART da OS', caminho: ['TapFlow', 'a OS', 'Emitir ART'], conferido: 'S416', onde: ['manager/index.html', 'doc/index.html'],
        faz: [
          'Marcado o dia da inspeção, a tarefa **Emitir ART** abre sozinha. Emita a ART no site do CREA e peça a assinatura do PLH.',
          'Guarde no TapDoc: abra a OS em **A preparar** e, em **ART da OS**, use **Gravar o número** e **Anexar o PDF**.',
          'Volte à OS no TapFlow e clique em **Concluir** na tarefa **Emitir ART**.'
        ],
        dica: 'A ART sai no laudo sozinha, por isso basta anexar uma vez por OS. Cliente de contrato: anexe na ficha do contrato, em **Anexar o PDF da ART**, e as visitas recebem sozinhas. OS só de aferição não precisa.',
        telas: [
          { t: 'OS 1200 · Tarefas', i: [['li', 'Emitir ART', 'agora', 1], ['li', 'Preparar a inspeção', 'agora'], ['bt', 'Concluir', '', 3]], l: 'No TapFlow' },
          { t: 'ART da OS', i: [['ca', 'Nº da ART', 'MG0000000000', 2], ['bl', 'Gravar o número'], ['bl', 'Anexar o PDF']], l: 'No TapDoc, na OS' }
        ],
        abrir: ['doc/#aba=os', 'Abrir o TapDoc']
      },
      {
        id: 'medicao', t: 'A medição e o "Estou de acordo"', caminho: ['TapFlow', 'a OS', 'Medição'], conferido: 'S416', onde: ['manager/index.html'],
        faz: [
          'A equipe fecha a medição no celular, ainda no cliente. No computador, abra a OS e a aba **Medição**: ela compara o previsto com o executado.',
          'Se passou da proposta e o encarregado não assinou na hora, clique em **Mandar o link para o encarregado**.',
          'Escreva o nome e o cargo dele e clique em **Criar o link**. Depois, **Copiar a mensagem** ou **Abrir o WhatsApp**.',
          'A tela mostra se ele abriu, se tem dúvida e quando aprovou. Aprovada, use **Ver o boletim aprovado**.'
        ],
        dica: 'Ele respondeu "OK" na conversa, sem usar o link? Clique em **Ele já respondeu OK no WhatsApp** e guarde o print. Achou erro na medição? **Reabrir a medição**.',
        telas: [
          { t: 'OS 1200 · Medição', i: [['li', 'Inspeção de vaso', 'prev. 2 · exec. 3', 1], ['av', 'Falta o encarregado aprovar', ''], ['bt', 'Mandar o link para o encarregado', '', 2], ['bl', 'Ele já respondeu OK no WhatsApp']], l: 'Previsto e executado' },
          { t: 'Mandar o link', i: [['ca', 'Nome do encarregado', 'Paulo Exemplo', 3], ['ca', 'Cargo', 'Encarregado'], ['bt', 'Criar o link'], ['bl', 'Copiar a mensagem'], ['bl', 'Abrir o WhatsApp']], l: 'O link vale 60 dias' }
        ],
        abrir: ['manager/?ir=campo', 'Abrir os quadros']
      },
      {
        id: 'contrato', t: 'Contrato: a visita e a medição do mês', caminho: ['TapFlow', 'Contratos', 'o contrato'], conferido: 'S416',
        faz: [
          'Em **Contratos**, abra o contrato e clique em **+ Nova visita**. A visita é o mês inteiro: uma OS só.',
          'Na OS, em **Dias de campo**, use **+ Marcar dia de campo** para cada ida e **Preencher o RDO** depois de cada dia.',
          'Terminou o mês? Clique em **Encerrar a execução**.',
          'Na aba **Medição**, clique em **Montar a medição**. As linhas vêm dos vasos e dos dias, com o preço do contrato. Confira e clique em **Fechar a medição**.',
          'Mande o boletim ao cliente (**Baixar o Excel** ou **Baixar o PDF**). Quando vier o pedido, clique em **Lançar o pedido do cliente**: é o que libera a nota.'
        ],
        dica: 'O quadro **Para fechar:** diz o que falta: volume do vaso, vaso a conferir ou item sem preço. Linha que não será cobrada se desmarca, não se apaga.',
        telas: [
          { t: 'OS de contrato', i: [['bt', '+ Marcar dia de campo', '', 2], ['li', '05/01 08:00', 'marcado'], ['bl', 'Preencher o RDO'], ['bl', 'Encerrar a execução', '', 3]], l: 'A aba Dias de campo' },
          { t: 'Medição do mês', i: [['ck', 'Inspeção de vaso', '3 × preço do contrato', 4], ['ck', 'Diária de equipe', '2 × preço do contrato'], ['bt', 'Fechar a medição'], ['bl', 'Baixar o Excel', '', 5], ['bt', 'Lançar o pedido do cliente']], l: 'A aba Medição' }
        ],
        abrir: ['manager/?ir=ctr', 'Abrir Contratos']
      },
      {
        id: 'faturar', t: 'Enviar ao faturamento', caminho: ['TapFlow', 'a OS', 'Emitir boleto / nota fiscal'], conferido: 'S416',
        faz: [
          'Antes, confira se a medição está fechada. Se não estiver, a nota sai pelo valor da proposta, e a tarefa avisa.',
          'O cliente usa pedido de compra? Na tarefa do pedido, clique em **Anexar o pedido**.',
          'Na tarefa **Emitir boleto / nota fiscal**, quem é do financeiro clica em **Faturar no TapFin** e emite por lá.',
          'Com a nota de todo o valor aprovado, a tarefa se conclui sozinha e mostra o número da nota.'
        ],
        dica: 'Não aparece **Faturar no TapFin** para você? É porque o botão é só de quem abre o TapFin. Se a nota for cancelada, a tarefa reabre sozinha.',
        telas: [
          { t: 'OS 1200 · Tarefas', i: [['ok', 'Fechar a medição', '', 1], ['li', 'Emitir boleto / nota fiscal', 'agora', 3], ['bt', 'Faturar no TapFin']], l: 'O caminho para o financeiro' },
          { t: 'OS 1200 · Tarefas', i: [['ok', 'Emitir boleto / nota fiscal', 'concluída pelo TapFin · NF 000', 4]], l: 'Depois da nota' }
        ],
        abrir: ['manager/?ir=adm', 'Abrir os quadros']
      },
      {
        id: 'fechar', t: 'Fechar a OS', caminho: ['TapFlow', 'Equipes de Inspeção', 'a OS'], conferido: 'S416',
        faz: [
          'A última tarefa é a entrega da documentação. Ela só abre quando os documentos, as placas, a medição e a nota estiverem prontos.',
          'Entregue ao cliente e clique em **Concluir**.',
          'O sistema pergunta se foi mesmo feito. Clique em **Sim, foi feito**: a OS inteira se encerra.',
          'Para achar uma OS encerrada, abra **Todas as OS** e procure pelo número, cliente ou descrição.'
        ],
        dica: 'Depois de encerrada, a OS abre só para leitura. Se foi engano, fale com o administrador.',
        telas: [
          { t: 'Confirmar conclusão', i: [['av', 'Concluir esta tarefa encerra a OS inteira', ''], ['bt', 'Sim, foi feito', '', 3]], l: 'A última confirmação' },
          { t: 'Todas as OS', i: [['tx', 'Todas · Abertas · Concluídas · Canceladas', ''], ['li', 'OS 1200', 'concluída', 4]], l: 'Onde achar depois' }
        ],
        abrir: ['manager/?ir=todas', 'Abrir Todas as OS']
      }
    ]
  },
  {
    id: 'comercial', portas: ['tapcrm'], aba: 'Comercial', titulo: 'Comercial · do contato à OS', resumo: 'Negócio, proposta, renovação e recomendações',
    app: 'TapCRM', onde: ['crm/index.html', 'nucleo/propostas.js'],
    passos: [
      {
        id: 'negocio', t: 'Abrir e acompanhar o negócio', caminho: ['TapCRM', 'Equipe Comercial'], conferido: 'CRM29',
        faz: [
          'Em **Equipe Comercial**, clique em **+ Novo negócio** e escolha **O que o cliente quer**.',
          'Já é cliente? Procure em **Cliente já cadastrado**. Ainda não é? Preencha o **Nome do lead** e o contato. Depois, **Criar negócio**.',
          'Falou com o cliente? Abra o negócio, escreva o que aconteceu na aba **Histórico** e clique em **Registrar**.',
          'Para marcar uma visita, use a aba **Agenda** e o botão **Agendar**.',
          'Não deu certo? Na aba **Ações**, clique em **Registrar perda** e escolha o motivo.'
        ],
        dica: 'O cartão muda de coluna sozinho: a primeira anotação leva para "Contato realizado"; a proposta enviada, para "Proposta enviada". Se a perda voltar a andar, use **Reabrir negócio**.',
        telas: [
          { t: 'Novo negócio', i: [['ca', 'O que o cliente quer', 'Inspeção NR-13', 1], ['ca', 'Cliente já cadastrado', 'Cliente Exemplo', 2], ['bt', 'Criar negócio']], l: 'Entra na coluna Leads' },
          { t: 'Cliente Exemplo · Histórico', i: [['tx', 'Falei com a manutenção: querem a visita em janeiro.', '', 3], ['bt', 'Registrar'], ['li', 'Próximo passo', 'Agendar a visita']], l: 'O negócio aberto' }
        ],
        abrir: ['crm/', 'Abrir a Equipe Comercial']
      },
      {
        id: 'proposta', t: 'Montar a proposta', caminho: ['TapCRM', 'Equipe Comercial', 'o negócio', 'Proposta'], conferido: 'CRM29',
        faz: [
          'Abra o negócio e a aba **Proposta**. Marque os serviços de cada equipamento.',
          'Para marcar de uma vez o que está vencendo, use **Marcar o que vence até…** e escolha a data.',
          'Clique em **Acrescentar os marcados**. Eles viram as linhas da proposta.',
          'Serviço que não é de um equipamento: preencha **Descrição**, **Qtd.** e **Preço unit. (R$)** e clique em **Acrescentar linha**.',
          'Confira em **Como o cliente vê**, acerte a **Validade** e clique em **Registrar proposta**.'
        ],
        dica: 'Deixe o **Número da proposta** em branco: o sistema numera. Se a proposta já foi enviada, registrar de novo cria uma revisão, e a antiga continua guardada.',
        telas: [
          { t: 'Montar a proposta', i: [['bl', 'Marcar o que vence até…', '', 2], ['ck', 'VP-01 · inspeção interna', 'vence 10/02', 1], ['ck', 'VP-02 · inspeção externa', 'vence 12/02'], ['bt', 'Acrescentar os marcados', '', 3]], l: 'Os equipamentos do cliente' },
          { t: 'A proposta', i: [['li', 'Inspeção interna · VP-01', 'R$ 1.000,00'], ['li', 'Inspeção externa · VP-02', 'R$ 500,00'], ['ca', 'Validade', '30/01'], ['bt', 'Registrar proposta', '', 5]], l: 'As linhas e o total' }
        ],
        abrir: ['crm/', 'Abrir a Equipe Comercial']
      },
      {
        id: 'enviar', t: 'Enviar a proposta e anotar a resposta', caminho: ['TapCRM', 'Equipe Comercial', 'o negócio', 'Proposta'], conferido: 'CRM29',
        faz: [
          'Na proposta registrada, clique em **Gerar o documento (.docx)**, escolha o modelo e clique em **Gerar e baixar o .docx**.',
          'Confira o arquivo no Word e mande ao cliente pelo seu e-mail ou WhatsApp. O sistema não manda sozinho.',
          'Mandou? Clique em **Registrar envio**: para quem, por onde e quando.',
          'O cliente respondeu? Clique em **Resposta do cliente**, marque **Aprovado** ou **Não aprovado**, diga **Quem respondeu** e clique em **Registrar resposta**.'
        ],
        dica: 'A resposta só abre depois do envio registrado. Se o cliente aprovou só uma parte, registre uma revisão com o que ele quis e responda **Aprovado** nela.',
        telas: [
          { t: 'Proposta registrada', i: [['bl', 'Gerar o documento (.docx)', '', 1], ['bl', 'Registrar envio', '', 3], ['bl', 'Resposta do cliente', '', 4]], l: 'Um botão para cada momento' },
          { t: 'Resposta do cliente', i: [['ck', 'Aprovado'], ['ca', 'Quem respondeu', 'Ana Exemplo · Compras'], ['ca', 'Por onde', 'E-mail'], ['bt', 'Registrar resposta', '', 4]], l: 'Fica no histórico' }
        ],
        abrir: ['crm/', 'Abrir a Equipe Comercial']
      },
      {
        id: 'virou', t: 'Proposta aprovada vira OS', caminho: ['TapCRM', 'Equipe Comercial', 'o negócio', 'Proposta'], conferido: 'CRM29',
        faz: [
          'Abra o negócio aprovado na aba **Proposta**. Ela avisa que a proposta ainda não virou OS.',
          'Escolha o **Tipo de serviço**.',
          'Clique em **Abrir OS a partir desta proposta**. Os itens aprovados vão junto, e o trabalho continua no TapFlow.',
          'O cliente mudou o pedido antes de a OS andar? Use **Revisar a proposta aprovada**.'
        ],
        dica: 'Abra a OS sempre por aqui, e não pela aba **Ações**: assim ela nasce com os itens e os preços da proposta.',
        telas: [
          { t: 'Cliente Exemplo · Proposta', i: [['av', 'A proposta foi aprovada e ainda não virou OS', '', 1], ['ca', 'Tipo de serviço', 'Inspeção', 2], ['bt', 'Abrir OS a partir desta proposta', '', 3]], l: 'O aviso no alto da aba' },
          { t: 'OS 1200', i: [['ok', 'OS aberta'], ['li', 'Inspeção interna · VP-01'], ['li', 'Inspeção externa · VP-02']], l: 'Já com os itens' }
        ],
        abrir: ['crm/', 'Abrir a Equipe Comercial']
      },
      {
        id: 'renovar', t: 'Chamar o cliente para renovar', caminho: ['TapCRM', 'Renovações a abrir'], conferido: 'CRM29',
        faz: [
          'Abra **Renovações a abrir**. Os vencidos há mais tempo e sem retorno vêm primeiro: comece por eles.',
          'Clique em **Ver o que vence** para saber quais equipamentos e datas.',
          'Clique em **Abrir negócio**, ligue para o cliente e siga pela proposta.',
          'O negócio já estava aberto? Clique em **É esta renovação**, para não abrir outro.',
          'O cliente não quer? Clique em **Não vai renovar** e escreva o motivo.'
        ],
        dica: 'Quem não renovou volta sozinho para a lista quando aparecer um vencimento novo. Marcou por engano? Use **Voltar para a lista**.',
        telas: [
          { t: 'Renovações a abrir', i: [['li', 'Cliente Exemplo', 'vencido sem retorno', 1], ['bl', 'Ver o que vence', '', 2], ['bt', 'Abrir negócio', '', 3], ['bl', 'Não vai renovar', '', 5]], l: 'Um cartão por cliente' }
        ],
        abrir: ['crm/?ir=ren', 'Abrir as Renovações']
      },
      {
        id: 'carteira', t: 'Ver a carteira inteira', caminho: ['TapCRM', 'Painel da carteira'], conferido: 'CRM29',
        faz: [
          'Abra **Painel da carteira**. São quatro blocos: inspeção interna, inspeção externa, válvulas e manômetros.',
          'Em cada bloco veja quantos estão **Em dia**, **À vencer** e **Vencidos**.',
          'Clique no número para abrir a lista dos equipamentos, com o cliente e a data.',
          'Quer trabalhar a lista fora do sistema? Clique em **Baixar planilha**.'
        ],
        dica: 'O painel mostra todos os clientes juntos. Para saber quem chamar primeiro, use **Renovações a abrir**.',
        telas: [
          { t: 'Inspeção externa', i: [['li', 'Em dia', '80'], ['li', 'À vencer', '12', 2], ['li', 'Vencidos', '3', 3]], l: 'Um dos quatro blocos' },
          { t: 'Vencidos', i: [['li', 'VP-01 · Cliente Exemplo', '10/12'], ['li', 'VP-07 · Indústria Exemplo', '15/12'], ['bl', 'Baixar planilha', '', 4]], l: 'A lista de um número' }
        ],
        abrir: ['crm/?ir=cart', 'Abrir o Painel da carteira']
      },
      {
        id: 'recomendacoes', t: 'Vender as recomendações em aberto', caminho: ['TapCRM', 'Recomendações em aberto'], conferido: 'CRM29',
        faz: [
          'Abra **Recomendações em aberto** e a aba **Prontos para proposta**. Clique em **Abrir** no cliente.',
          'Marque o que será oferecido. **Marcar todas** e **Só as normativas** marcam de uma vez.',
          'Clique em **Montar proposta de adequações**. Confira o serviço, a quantidade e o preço de cada linha.',
          'Clique em **Criar a proposta de adequações**. Ela abre dentro do negócio, pronta para gerar o documento.',
          'Não é para oferecer? No menu ⋯ da recomendação, escolha **Não vamos ofertar**.'
        ],
        dica: 'Em **Aguardando o fim das inspeções** ficam os clientes com inspeção ainda andando: espere acabar para mandar uma proposta só. Serviço feito por outra empresa: marque **Serviço de parceiro**.',
        telas: [
          { t: 'Cliente Exemplo', i: [['ck', 'VP-01 · trocar o manômetro'], ['ck', 'VP-02 · instalar a plaqueta'], ['bl', 'Só as normativas', '', 2], ['bt', 'Montar proposta de adequações', '', 3]], l: 'As recomendações dos laudos' },
          { t: 'Proposta de adequações', i: [['ca', 'Serviço', 'Troca de manômetro'], ['ca', 'Qtd.', '1'], ['ca', 'Preço unit.', 'R$ 200,00'], ['bt', 'Criar a proposta de adequações', '', 4]], l: 'Conferir antes de criar' }
        ],
        abrir: ['crm/?ir=rec', 'Abrir as Recomendações']
      }
    ]
  },
  {
    id: 'financeiro', portas: ['tapfin'], aba: 'Financeiro', titulo: 'Financeiro · contas, notas e cartões', resumo: 'Pagar, receber, conferir e fechar o mês',
    app: 'TapFin', onde: ['fin/index.html', 'nucleo/fin-painel.js'],
    passos: [
      {
        id: 'pagar', t: 'Lançar uma conta a pagar', caminho: ['TapFin', 'Contas a Pagar'], conferido: 'F48',
        faz: [
          'Em **Contas a Pagar**, clique em **+ Nova conta a pagar**.',
          'Preencha **Fornecedor**, **Categoria**, **Descrição** e **Valor**.',
          'Em **Competência (mês da despesa)**, ponha o mês em que o gasto aconteceu. Em **Vencimento**, o dia de pagar.',
          'Responda **É de uma OS?**. Se for, escolha a OS: o custo entra na margem dela.',
          'Clique em **Lançar**.'
        ],
        dica: 'Conta que se repete, como aluguel e internet: cadastre em **Recorrentes**, com **+ Nova recorrência**. Lançou errado? No menu ⋯ da conta há **Editar** e **Anular**.',
        telas: [
          { t: 'Nova conta a pagar', i: [['ca', 'Fornecedor', 'Fornecedor Exemplo', 2], ['ca', 'Valor', 'R$ 300,00'], ['ca', 'Competência (mês da despesa)', '01/2027', 3], ['ca', 'Vencimento', '10/02/2027'], ['ca', 'É de uma OS?', 'Sim · OS 1200', 4], ['bt', 'Lançar', '', 5]], l: 'O mês do gasto pode ser outro' }
        ],
        abrir: ['fin/?ir=finpg', 'Abrir as Contas a Pagar']
      },
      {
        id: 'baixa', t: 'Dar baixa no que foi pago ou recebido', caminho: ['TapFin', 'Contas a Pagar'], conferido: 'F48',
        faz: [
          'Confira no banco se o dinheiro saiu ou entrou de verdade.',
          'Na linha da conta, clique em **Baixar**. Serve para **Contas a Pagar** e **Contas a Receber**.',
          'Confira a **Data** e a **Conta bancária**. Houve diferença? Use **Juros/multa (opcional)** ou **Desconto concedido (opcional)**.',
          'Clique em **Registrar baixa**.',
          'Baixou errado? Abra **Baixas** na conta e clique em **Estornar**, com o motivo.'
        ],
        dica: 'Várias contas pagas no mesmo dia: marque as caixinhas e baixe todas de uma vez. Compra no cartão não se baixa aqui: ela é paga pela fatura. O boleto do Inter dá baixa sozinho.',
        telas: [
          { t: 'Contas a Pagar', i: [['li', 'Fornecedor Exemplo', 'R$ 300,00 · vence hoje'], ['bl', 'Baixar', '', 2]], l: 'O botão fica na linha' },
          { t: 'Baixar', i: [['ca', 'Data', '10/02/2027', 3], ['ca', 'Conta bancária', 'Inter'], ['ca', 'Juros/multa (opcional)', 'R$ 0,00'], ['bt', 'Registrar baixa', '', 4]], l: 'O valor que saiu do banco' }
        ],
        abrir: ['fin/?ir=finpg', 'Abrir as Contas a Pagar']
      },
      {
        id: 'nota', t: 'Emitir a nota e o boleto', caminho: ['TapFin', 'Contas a Receber'], conferido: 'F48',
        faz: [
          'Em **Contas a Receber**, ache a conta "A faturar" e clique em **Emitir nota**.',
          'Confira o e-mail, a **Descrição do serviço (sai na nota)** e o pedido de compra do cliente. Clique em **Emitir**.',
          'Nota pronta, clique em **Emitir boleto**, confira o **Vencimento** e confirme.',
          'Use **Copiar linha** ou **Copiar Pix** para mandar ao cliente.'
        ],
        dica: 'Nota e boleto valem de verdade: confira antes de confirmar. Pagamento em parcelas: use **Dividir em parcelas** antes de emitir. Errou? **Cancelar nota fiscal** e **Cancelar boleto** pedem o motivo.',
        telas: [
          { t: 'Contas a Receber', i: [['li', 'Cliente Exemplo · OS 1200', 'A faturar'], ['bl', 'Emitir nota', '', 1], ['bl', 'Emitir boleto', '', 3]], l: 'Primeiro a nota, depois o boleto' },
          { t: 'Boleto emitido', i: [['ok', 'R$ 1.500,00 · vence 10/02'], ['bl', 'Copiar linha', '', 4], ['bl', 'Copiar Pix']], l: 'O pagamento dá baixa sozinho' }
        ],
        abrir: ['fin/?ir=finre', 'Abrir as Contas a Receber']
      },
      {
        id: 'cartoes', t: 'Conferir os cartões', caminho: ['TapFin', 'Cartões'], conferido: 'F48',
        faz: [
          'Em **Cartões**, aba **Canhotos**, confira a foto e o valor, escolha a **Categoria** e clique em **Lançar**. Ilegível ou errado: **Devolver**, com o motivo.',
          'Chegou a fatura? Em **Importações**, clique em **Enviar a fatura** e mande o arquivo.',
          'Volte a **Cartões**, aba **Faturas**. O sistema liga cada compra ao canhoto dela.',
          'Resolva o que sobrou: **Usar este** quando o canhoto quase bateu, **Lançar** ou **Cobrar canhoto de** quando não há canhoto.',
          'Com a diferença em zero, clique em **Fechar fatura** e, no dia do pagamento, em **Pagar fatura…**.'
        ],
        dica: 'O motivo da devolução aparece no celular da pessoa, que manda o canhoto de novo. Fechou antes da hora? Use **Reabrir**.',
        telas: [
          { t: 'Canhotos', i: [['foto'], ['li', 'Combustível', 'Carlos Exemplo · R$ 150,00'], ['bt', 'Lançar', '', 1], ['bl', 'Devolver']], l: 'O que a equipe mandou pelo celular' },
          { t: 'Fatura de janeiro', i: [['ok', '18 compras com canhoto', '', 3], ['av', '2 sem canhoto', '', 4], ['li', 'Diferença', 'R$ 0,00'], ['bt', 'Fechar fatura', '', 5]], l: 'Só fecha quando bate' }
        ],
        abrir: ['fin/?ir=fincar', 'Abrir os Cartões']
      },
      {
        id: 'projecao', t: 'Ver se vai faltar dinheiro', caminho: ['TapFin', 'Projeções'], conferido: 'F48',
        faz: [
          'Abra **Projeções** e veja o quadro **Vai faltar dinheiro?**.',
          'Clique em **Ver a conta mês a mês** para entender de onde vem o número.',
          'Leia **O que pede decisão**: é a lista do que mexe com o caixa nos próximos meses.',
          'Escolha um mês e olhe **Dia a dia** para achar o dia mais apertado.'
        ],
        dica: 'O **Painel** mostra só o que já foi lançado. As **Projeções** somam também o que se espera, por isso são uma estimativa: conta esquecida deixa o número bonito demais.',
        telas: [
          { t: 'Projeções', i: [['tx', 'Vai faltar dinheiro?', '', 1], ['ok', 'Não, até março'], ['bl', 'Ver a conta mês a mês', '', 2]], l: 'O primeiro quadro' },
          { t: 'O que pede decisão', i: [['li', '2 notas por emitir', 'R$ 3.000,00', 3], ['li', '1 conta atrasada', 'R$ 300,00']], l: 'Por onde começar' }
        ],
        abrir: ['fin/?ir=fincr', 'Abrir as Projeções']
      },
      {
        id: 'fechar', t: 'Fechar o mês', caminho: ['TapFin', 'Relatórios'], conferido: 'F48', onde: ['fin/index.html', 'nucleo/fin-painel.js', 'gestao/index.html'],
        faz: [
          'Em **Recorrentes**, clique em **Gerar títulos do mês**. Em **Importações**, veja se todos os arquivos do mês foram enviados.',
          'Em **Contas Bancárias**, abra **Ver extrato** e compare com o banco. Dinheiro que mudou de conta entra por **⇄ Transferir entre contas**.',
          'Acerte as contas que ainda estão com "valor a confirmar" e as que passaram do vencimento.',
          'Em **Relatórios**, confira a **Síntese** e a **DRE Anual**. **Exportar Excel** baixa a planilha.',
          'Por último, no TapGestão, clique em **Fechar o mês**: os indicadores ficam guardados.'
        ],
        dica: 'Fechar no TapGestão guarda a foto do mês. Nota ou baixa lançada depois não muda o que foi guardado, então confira tudo antes. Só fecha quem tem essa permissão no TapGestão.',
        telas: [
          { t: 'Contas Bancárias', i: [['li', 'Inter', 'R$ 10.000,00'], ['bl', 'Ver extrato', '', 2], ['bl', '⇄ Transferir entre contas']], l: 'O saldo tem de bater com o banco' },
          { t: 'TapGestão', i: [['li', 'Janeiro de 2027', 'em andamento'], ['bt', 'Fechar o mês', '', 5]], l: 'O último passo' }
        ],
        abrir: ['fin/?ir=finrl', 'Abrir os Relatórios']
      }
    ]
  },
  {
    id: 'pessoal', portas: ['taprh', 'tapseg'], aba: 'Pessoal e segurança', titulo: 'Pessoal e segurança do trabalho', resumo: 'EPI, ASO, férias, ponto, recibos e senhas',
    app: 'TapRH', onde: ['rh/index.html'],
    passos: [
      {
        id: 'epi', t: 'Entregar EPI', caminho: ['TapSeg', 'Segurança do Trabalho', 'Entregas'], conferido: 'G17', app: 'TapSeg', onde: ['seg/index.html'],
        faz: [
          'No TapSeg, clique em **Nova entrega de EPI** e escolha o **Funcionário**.',
          'Toque nos previstos que ainda faltam ou escolha o EPI na lista. Mais de um? **+ outro EPI**.',
          'Confira **Tamanho**, **Qtd.** e **Motivo** e clique em **Lançar entrega**.',
          'Confirme com a sua digital ou o seu PIN: é você quem está entregando.',
          'Clique em **Avisar pelo WhatsApp**. A pessoa confirma no celular dela, em Minha área.'
        ],
        dica: 'Só depois que a pessoa confirma a entrega entra na ficha dela. Pedido feito pelo celular aparece na aba **Pedidos**: use **Separar** e depois **Entreguei**. Sem saldo no estoque, dê entrada antes.',
        telas: [
          { t: 'Nova entrega', i: [['ca', 'Funcionário', 'Carlos Exemplo', 1], ['li', 'Capacete', 'previsto', 2], ['ca', 'Tamanho', 'único', 3], ['bt', 'Lançar entrega']], l: 'Vários EPIs de uma vez' },
          { t: 'Entrega lançada', i: [['av', 'Aguardando a confirmação dele'], ['bt', 'Avisar pelo WhatsApp', '', 5]], l: 'Falta a pessoa confirmar' }
        ],
        abrir: ['seg/?aba=entregas', 'Abrir as Entregas']
      },
      {
        id: 'aso', t: 'Lançar o ASO e o curso de NR', caminho: ['TapSeg', 'Funcionários', 'a pessoa'], conferido: 'G17', app: 'TapSeg', onde: ['seg/index.html'],
        faz: [
          'No TapSeg, abra **Funcionários**, clique na pessoa e na aba **ASO**. Clique em **Novo ASO**.',
          'Preencha o **Tipo**, a **Data do exame** e o **Resultado**, envie o **PDF do ASO** e clique em **Gravar ASO**. A validade é calculada.',
          'Curso feito fora: na aba **Treinamentos**, clique em **Registrar treinamento externo** e anexe o certificado.',
          'Treinamento dado na empresa: clique em **Incluir numa lista interna**. Cada participante confirma a presença no celular.'
        ],
        dica: 'O que está vencido ou vencendo aparece no **Painel** do TapSeg. ASO é dado de saúde: só a pessoa e quem está em **Quem vê** abrem. Lançou errado? **Anular** e lançar de novo.',
        telas: [
          { t: 'Novo ASO', i: [['ca', 'Tipo', 'Periódico', 2], ['ca', 'Data do exame', '05/01/2027'], ['ca', 'Resultado', 'Apto'], ['ca', 'PDF do ASO', 'aso.pdf'], ['bt', 'Gravar ASO']], l: 'A validade aparece na hora' },
          { t: 'Treinamentos', i: [['bt', 'Registrar treinamento externo', '', 3], ['bl', 'Incluir numa lista interna', '', 4], ['li', 'NR-35', 'vale até 10/2028']], l: 'Na ficha da pessoa' }
        ],
        abrir: ['seg/?ir=rhf', 'Abrir os Funcionários do TapSeg']
      },
      {
        id: 'kit', t: 'Montar o kit de documentos do cliente', caminho: ['TapSeg', 'Segurança do Trabalho', 'Kit do cliente'], conferido: 'G17', app: 'TapSeg', onde: ['seg/index.html'],
        faz: [
          'Na aba **Kit do cliente**, digite o nome do **Cliente** e escolha na lista.',
          'Marque **Quem vai à visita** e ponha a **Data da visita**.',
          'Escolha o **Formato**: pasta compactada (ZIP) ou um PDF único.',
          'Clique em **Conferir o kit**. Em vermelho está o que falta ou vence antes da visita.',
          'Acerte o que der, confira de novo e clique em **Gerar e baixar**. Mande o arquivo ao cliente.'
        ],
        partes: { 'Gerar e baixar': ['>Gerar e baixar ('] },
        dica: 'Cada cliente pode pedir documentos diferentes: em **Exigências deste cliente**, clique em **Editar** uma vez, e vale para os próximos kits. A conta usa a data da visita, não a de hoje.',
        telas: [
          { t: 'Kit do cliente', i: [['ca', 'Cliente', 'Cliente Exemplo', 1], ['ck', 'Carlos Exemplo', '', 2], ['ca', 'Data da visita', '12/01/2027'], ['bt', 'Conferir o kit', '', 4]], l: 'Quem vai e quando' },
          { t: 'Conferido', i: [['ok', 'ASO', 'vale até 05/01/2028'], ['av', 'NR-33 vence antes da visita'], ['bt', 'Gerar e baixar', '', 5]], l: 'O vermelho aparece antes do envio' }
        ],
        abrir: ['seg/?aba=kit', 'Abrir o Kit do cliente']
      },
      {
        id: 'ausencia', t: 'Lançar férias, folga e atestado', caminho: ['TapRH', 'Ausências'], conferido: 'RH38',
        faz: [
          'No TapRH, em **Ausências**, olhe primeiro **Pedidos esperando decisão**: clique em **Aprovar** ou **Recusar**.',
          'Para lançar você mesmo, clique em **+ Nova ausência**. Escolha o **Funcionário**, o **Tipo** e os dias.',
          'Atestado: diga a **Quantidade de dias** e use **+ Anexar arquivo** para guardar a foto ou o PDF.',
          'Clique em **Lançar**. A pessoa fica como ausente na agenda e no ponto. Se já havia trabalho marcado, o sistema avisa: marque outra pessoa.',
          'Folga para a equipe toda, como uma ponte de feriado: **+ Folga para vários**.'
        ],
        dica: 'Atestado de só algumas horas: marque "Parte do dia". A folga sai do banco de horas; se a empresa vai assumir, clique em **Por conta da empresa** na linha dela. Em **Saldos de férias** está quanto cada um ainda tem.',
        telas: [
          { t: 'Pedidos esperando decisão', i: [['li', 'Ana Exemplo · Férias', '01/02 a 15/02', 1], ['bt', 'Aprovar'], ['bl', 'Recusar']], l: 'Ela vê o motivo da recusa' },
          { t: 'Nova ausência', i: [['ca', 'Funcionário', 'Carlos Exemplo', 2], ['ca', 'Tipo', 'Atestado/licença'], ['ca', 'Quantidade de dias', '2', 3], ['bt', 'Lançar', '', 4]], l: 'Atestado, folga ou férias' }
        ],
        abrir: ['rh/?ir=rhaus', 'Abrir as Ausências']
      },
      {
        id: 'pedidos', t: 'Responder os pedidos do ponto', caminho: ['TapRH', 'Ponto', 'Pedidos'], conferido: 'RH38',
        faz: [
          'Em **Ponto**, abra a aba **Pedidos**. Cada cartão mostra as batidas do dia e o que a pessoa pede.',
          'Está certo? **Aprovar**. Não está? **Recusar com motivo**: ela lê o motivo no celular.',
          'Declaração de comparecimento: escolha **Abonar** ou **Descontar do banco**.',
          'A pessoa esqueceu de bater e não pediu? Em **Espelhos**, use **Incluir batida**. Ela confirma no celular.'
        ],
        dica: 'A batida original nunca é apagada: o acerto fica ao lado dela, com o nome de quem aprovou. Quem ainda não bateu hoje aparece na aba **Hoje**.',
        telas: [
          { t: 'Carlos Exemplo · 05/01', i: [['tx', 'Batidas do dia: 07:01 · 12:00 · 13:02', '', 1], ['tx', 'Pede: incluir a saída às 17:00'], ['bt', 'Aprovar', '', 2], ['bl', 'Recusar com motivo']], l: 'Um cartão por pedido' }
        ],
        abrir: ['rh/?ir=rhpt', 'Abrir o Ponto']
      },
      {
        id: 'ponto', t: 'Fechar o ponto do mês', caminho: ['TapRH', 'Ponto', 'Fechamento'], conferido: 'RH38',
        faz: [
          'Antes, responda todos os **Pedidos** e acerte as batidas que faltam em **Espelhos**.',
          'Na aba **Fechamento**, veja a intenção de cada um para as horas do banco. Quem combinou outra coisa: **Lançar a escolha combinada**.',
          'Clique em **Liberar**. O espelho do mês fica parado e vai para a pessoa assinar no celular.',
          'Quem demorar, chame em **Cobrar pelo WhatsApp**. Quem marcou "Discordo" espera a sua resposta em **Responder**.',
          'Assine pela empresa e guarde o **PDF assinado**.'
        ],
        dica: 'Achou um erro depois de liberar? Use **Reabrir**, com o motivo, acerte e libere de novo: a pessoa assina outra vez.',
        telas: [
          { t: 'Fechamento de janeiro', i: [['li', 'Carlos Exemplo', 'banco +4h'], ['bt', 'Liberar', '', 3], ['li', 'Ana Exemplo', 'falta assinar', 4], ['bl', 'Cobrar pelo WhatsApp']], l: 'Uma linha por pessoa' }
        ],
        abrir: ['rh/?ir=rhpt', 'Abrir o Ponto']
      },
      {
        id: 'recibo', t: 'Contador e demonstrativo de pagamento', caminho: ['TapRH', 'Demonstrativo de Pagamento'], conferido: 'RH38',
        faz: [
          'Em **Ponto**, aba **Fechamento**, baixe o **Resumo para o contador (PDF)** ou a planilha e mande à contabilidade. **Mensagem para a contabilidade** traz o texto pronto.',
          'O contador devolveu os recibos? Em **Demonstrativo de Pagamento**, clique em **Subir PDFs de** e escolha os arquivos do mês.',
          'Confira se cada página está com a pessoa certa e clique em **Liberar**.',
          'Cada um assina no celular. No fim, use **Baixar assinados (.zip)** para guardar.'
        ],
        partes: { 'Subir PDFs de': ['Subir PDFs de '] },
        dica: 'Confira página por página antes de liberar: recibo é dado pessoal e não pode ir para outra pessoa. Foi para a pessoa errada? Use **Recolher** na hora.',
        telas: [
          { t: 'Resumo do mês', i: [['bl', 'Resumo para o contador (PDF)', '', 1], ['bl', 'Mensagem para a contabilidade']], l: 'No Fechamento do ponto' },
          { t: 'Demonstrativos de janeiro', i: [['li', 'Página 1', 'Carlos Exemplo', 3], ['bt', 'Liberar'], ['li', 'Página 2', 'Ana Exemplo'], ['bl', 'Baixar assinados (.zip)', '', 4]], l: 'Uma página por pessoa' }
        ],
        abrir: ['rh/?ir=rhdp', 'Abrir os Demonstrativos']
      },
      {
        id: 'senha', t: 'Senha ou PIN provisório', caminho: ['Pessoas e acessos', 'Pedidos de senha e PIN'], conferido: 'A12', app: 'Pessoas e acessos', onde: ['acessos/index.html', 'nucleo/modulos.js'],
        faz: [
          'Em **Pessoas e acessos**, veja **Pedidos de senha e PIN**: ali está quem esqueceu.',
          'Clique em **Gerar PIN provisório** ou **Gerar senha provisória** e confirme em **Gerar**.',
          'Clique em **Copiar** e passe só para a pessoa. O código aparece uma vez e vale 24 horas.',
          'No primeiro uso, ela cria a senha ou o PIN dela.'
        ],
        partes: { 'Gerar PIN provisório': ['>Gerar \' + ', ' provisório'], 'Gerar senha provisória': ['>Gerar \' + ', '\'senha\' : \'PIN\''] },
        dica: 'Só quem tem "Autoriza acesso" vê esta tela, e ninguém gera o próprio código. Antes de passar, confirme que é mesmo a pessoa. Gerar a senha tira a pessoa de todos os aparelhos.',
        telas: [
          { t: 'Pedidos de senha e PIN', i: [['li', 'Carlos Exemplo', 'esqueceu o PIN', 1], ['bt', 'Gerar PIN provisório', '', 2]], l: 'Quem pediu' },
          { t: 'PIN provisório', i: [['tx', '••• •••', 'vale 24 horas'], ['bl', 'Copiar', '', 3]], l: 'Aparece uma vez só' }
        ],
        abrir: ['acessos/#pedidos', 'Abrir Pessoas e acessos']
      }
    ]
  }
];
