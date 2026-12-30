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
 *   conferido a versão da tela em que o passo foi conferido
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
  }
];
