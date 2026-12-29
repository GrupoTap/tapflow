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
  }
];
