import type { CutsceneDef, MailLetter, Season, WorldState } from './types';

export const STORY_CHAPTERS = [
  {
    chapter: 1,
    title: 'Capítulo I — A Promessa ao Avô',
    subtitle: 'Restaurando as raízes da Fazenda Sol Nascente',
    summary:
      'O Prefeito Thomas confiou a você 3 anos para devolver a vida à imensa fazenda do seu avô. Limpe o campo, cultive suas primeiras safras, visite o Pomar das Colinas e conheça os 10 moradores da Vila Mineral.',
  },
  {
    chapter: 2,
    title: 'Capítulo II — Raízes na Comunidade',
    subtitle: 'Oficina artesanal, mineração profunda, culinária e amizades',
    summary:
      'A fazenda ganha vida nova. Extraia minérios e gemas nos 5 andares da Mina, pesque na Praia, produza queijos e geleias na Oficina Artesanal, doe relíquias ao Museu da Mary e conte com a Cooperativa dos Aprendizes.',
  },
  {
    chapter: 3,
    title: 'Capítulo III — O Coração do Vale',
    subtitle: 'Estufa de Cristal, Mitril, festivais e laços eternos',
    summary:
      'O vale inteiro celebra sua dedicação. Com a Estufa de Cristal, ferramentas de Mitril, Cavalo Relâmpago, Frutas do Poder e laços profundos na vila, você se aproxima de cumprir o legado do avô.',
  },
  {
    chapter: 4,
    title: 'Capítulo IV — O Legado Cumprido',
    subtitle: 'Guardião eterno do Vale da Colheita',
    summary:
      'A fazenda floresce em todas as estações e a Vila Mineral o abraça como um verdadeiro filho da terra. Seu avô estaria imensamente orgulhoso.',
  },
];

export const GRANDFATHER_DIARY_ENTRIES = [
  {
    title: 'Página 1 — O Segredo da Paciência',
    text: '“A terra nunca tem pressa, meu neto. Nosso campo tem 160 canteiros — não tente limpar tudo no primeiro dia. Use Adubo Orgânico nos canteiros mais nobres para colher safras ★★ Estrela e até colheitas gigantes!”',
  },
  {
    title: 'Página 2 — O Cansaço e a Fonte Termal',
    text: '“Não ignore quando o suor pesar nas pálpebras. Trabalhar na chuva ou depois das 20h dobra a fadiga. Cozinhe caldos na cozinha, tome banho na Fonte Termal e procure as 5 Frutas do Poder para ampliar sua resistência.”',
  },
  {
    title: 'Página 3 — Os 5 Andares da Mina e o Mitril',
    text: '“Ao norte do Bosque & Lago existe a antiga Mina do Vale. Desça pela Escada de Profundidade até o 5º andar para encontrar Ametista, Esmeralda, Diamante e o lendário Mitril para o Saibara forjar!”',
  },
  {
    title: 'Página 4 — A Brisa da Praia Mineral',
    text: '“Siga para o sul da fazenda ou da praça e sentirá o cheiro do oceano. O pier esconde Atum Azul, Polvo Dourado e Lagosta Real — e o jovem Kai sempre adora uma boa conversa à beira-mar.”',
  },
  {
    title: 'Página 5 — A Fonte Cristalina e os Aprendizes',
    text: '“A botânica Clara cuida da Fonte Cristalina do Lago da Montanha, e no canto sudoeste do bosque fica a Casa dos Aprendizes — onde Beto, Lucas e Nino estão sempre prontos para ajudar na rega, colheita e cuidados dos animais.”',
  },
  {
    title: 'Página 6 — O Pomar das Colinas e a Estufa',
    text: '“A oeste da nossa fazenda fica o Pomar das Colinas, com árvores de Maçã, Pêssego, Laranja e Cereja, além de colmeias de mel e a antiga Estufa de Cristal. O carpinteiro Gotz sabe exatamente como restaurá-la!”',
  },
  {
    title: 'Página 7 — Oficina Artesanal e Biblioteca',
    text: '“Transformar leite em Queijo Artesanal, ovos em Maionese e frutas em Geleia multiplica o valor da fazenda! E se achar gemas ou fósseis antigos, leve-os à Biblioteca da Mary para enriquecer o Museu do Vale.”',
  },
  {
    title: 'Página 8 — A Pena Azul do Amor',
    text: '“Quando seu coração criar raízes profundas com alguém da vila (5 Corações), adquira a Pena Azul no Armazém e faça o pedido! Dividir a varanda da fazenda com quem amamos é a maior colheita da vida.”',
  },
];

export const CUTSCENES: Record<string, CutsceneDef> = {
  intro_prologue: {
    id: 'intro_prologue',
    title: 'O Retorno ao Vale Mineral',
    chapterLabel: 'Prólogo · O Pacto de 3 Anos',
    steps: [
      {
        speaker: 'grandfather',
        speakerName: 'Memória de Infância',
        backdrop: 'sunset_farm',
        text: 'Anos atrás, você passou o verão mais feliz da sua vida na imensa fazenda do seu avô. Quando o outono chegou, você prometeu que um dia voltaria para cuidar daquelas terras...',
      },
      {
        speaker: 'grandfather',
        speakerName: 'Carta do Avô',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: '“Se você está lendo isto, meu neto, a fazenda agora é sua. O campo de 160 canteiros foi tomado pelo mato, mas a terra ainda guarda calor. Cuide dela com paciência, dia após dia.”',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'Bem-vindo de volta à Vila Mineral! Fiquei emocionado quando soube que você aceitou a herança do seu avô. Os 10 moradores concordaram em lhe dar 3 anos completos para restaurar a fazenda!',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'O vale cresceu muito: explore o Pomar & Estufa a oeste, a Mina de 5 andares ao norte, a Biblioteca da Mary na vila e a Praia Mineral ao sul! Confira a Bancada Artesanal e o Quadro de Missões!',
        choices: [
          {
            label: '“Vou honrar o nome do meu avô, dia após dia!”',
            reply: 'Hahaha, é exatamente esse brilho nos olhos que seu avô tinha! Comece devagar: limpe o mato, plante alguns nabos e visite o Armazém do Jeff.',
            replySpeaker: 'thomas',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'jeff', amount: 12 },
          },
          {
            label: '“Mal posso esperar para explorar cada canto do vale!”',
            reply: 'Ótima disposição! Use o Mapa do Vale no topo da tela para se orientar, e não se esqueça da Caixa de Correio ao lado da casa. Boa sorte!',
            replySpeaker: 'thomas',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'ann', amount: 12 },
          },
        ],
      },
    ],
  },

  orchard_discovery: {
    id: 'orchard_discovery',
    title: 'O Pomar & Estufa das Colinas',
    chapterLabel: 'Descoberta · Pomar das Colinas',
    steps: [
      {
        speaker: 'gotz',
        speakerName: 'Colinas Oeste do Vale',
        backdrop: 'orchard_hills',
        text: 'O perfume adocicado de maçãs, pêssegos, laranjas e mel fresco envolve você! Entre as árvores frutíferas ergue-se uma antiga Estufa de Cristal e a oficina de madeira do carpinteiro Gotz.',
      },
      {
        speaker: 'gotz',
        speakerName: 'Gotz (Carpinteiro)',
        mood: 'happy',
        backdrop: 'orchard_hills',
        text: 'Ho! Você deve ser o neto do velho fazendeiro! Eu sou o Gotz. Plantei muitas destas árvores com o seu avô décadas atrás — elas dão frutas novas sempre que amadurecem!',
      },
      {
        speaker: 'gotz',
        speakerName: 'Gotz (Carpinteiro)',
        mood: 'neutral',
        backdrop: 'orchard_hills',
        text: 'Se juntar recursos, posso restaurar a Estufa de Cristal para você plantar qualquer cultura no Inverno, construir o Poço Irrigador Automático e até o Estábulo do Cavalo!',
        choices: [
          {
            label: '“Vou trabalhar duro para restaurar a Estufa!”',
            reply: 'Gosto dessa determinação! Sempre que quiser encomendar obras para a fazenda ou colher mel nas colmeias, venha me visitar aqui no pomar!',
            replySpeaker: 'gotz',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'gotz', amount: 22 },
          },
          {
            label: '“Essas árvores frutíferas estão lindas, Gotz!”',
            reply: 'A natureza retribui quando a respeitamos! Experimente levar essas frutas para a sua Bancada Artesanal e fazer Cidra Dourada ou Geleia!',
            replySpeaker: 'gotz',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'gotz', amount: 16 },
          },
        ],
      },
    ],
  },

  sprites_meeting: {
    id: 'sprites_meeting',
    title: 'A Casa dos Aprendizes Rurais',
    chapterLabel: 'Cooperativa do Bosque · Aprendizes',
    steps: [
      {
        speaker: 'sprite',
        speakerName: 'Casa dos Aprendizes no Bosque',
        backdrop: 'goddess_lake',
        text: 'Entre árvores frondosas e hortas bem cuidadas, a porta de madeira se abre com risadas animadas! Três jovens aprendizes rurais saem acenando com regadores e cestos de vime!',
      },
      {
        speaker: 'sprite',
        speakerName: 'Beto, Lucas e Nino',
        mood: 'happy',
        backdrop: 'goddess_lake',
        text: 'Olá, vizinho! Nós somos a Cooperativa dos Aprendizes da Vila: Beto rega sua lavoura, Lucas colhe os vegetais maduros e Nino cuida dos seus animais logo ao amanhecer!',
      },
      {
        speaker: 'sprite',
        speakerName: 'Beto, Lucas e Nino',
        mood: 'happy',
        backdrop: 'goddess_lake',
        text: 'Sempre que precisar de ajuda extra por 3 dias seguidos, passe na nossa casa aqui no bosque! Adoramos aprender e trabalhar no campo!',
      },
    ],
  },

  goddess_meeting: {
    id: 'goddess_meeting',
    title: 'A Fonte Cristalina do Lago',
    chapterLabel: 'Evento Especial · Bosque & Lago',
    steps: [
      {
        speaker: 'goddess',
        speakerName: 'Margem do Lago da Montanha',
        backdrop: 'goddess_lake',
        text: 'As águas limpas da fonte natural correm entre pedras polidas sob a brisa fresca da montanha. Uma pesquisadora sorridente anota observações em seu caderno de botânica...',
      },
      {
        speaker: 'goddess',
        speakerName: 'Clara (Botânica do Lago)',
        mood: 'happy',
        backdrop: 'goddess_lake',
        text: 'Olá!! Há quanto tempo não via um fazendeiro tão dedicado por estas trilhas! Você é o neto do antigo dono da fazenda, não é?',
      },
      {
        speaker: 'goddess',
        speakerName: 'Clara (Botânica do Lago)',
        mood: 'neutral',
        backdrop: 'goddess_lake',
        text: 'Eu cuido do Conservatório da Fonte Cristalina. Sempre que trouxer uma flor ou colheita fresca para a nossa cesta de amostras aqui na margem, preparo uma água mineral revigorante — e após 3 amostras, presenteio você com uma rara Fruta do Poder!',
        choices: [
          {
            label: '“Obrigado, Clara! Cuidarei bem de toda a natureza.”',
            reply: 'Que alegria ouvir isso! E se caminhar até o canto sudoeste deste bosque, encontrará a Casa dos Aprendizes Rurais — eles adoram ajudar na fazenda!',
            replySpeaker: 'goddess',
            replyMood: 'happy',
          },
          {
            label: '“Você estuda o clima das quatro estações?”',
            reply: 'Sim! Cada estação dura 30 dias preciosos. Respeite o ritmo do sol, da chuva e da neve, e o vale retribuirá em dobro!',
            replySpeaker: 'goddess',
            replyMood: 'happy',
          },
        ],
      },
    ],
  },

  mine_discovery: {
    id: 'mine_discovery',
    title: 'Os 5 Andares da Mina do Vale',
    chapterLabel: 'Descoberta · Mina do Vale',
    steps: [
      {
        speaker: 'saibara',
        speakerName: 'Caverna Iluminada por Tochas',
        backdrop: 'crystal_mine',
        text: 'O ar fresco da montanha ecoa pelos corredores de pedra. Lanternas antigas refletem brilhos de cobre, prata, ouro, gemas e uma escada que desce rumo às profundezas!',
      },
      {
        speaker: 'saibara',
        speakerName: 'Saibara',
        mood: 'happy',
        backdrop: 'crystal_mine',
        text: 'Ho-ho! Então você descobriu a Mina do Vale! Use sua Enxada como picareta nos veios brilhantes — e use a Escada ao norte para descer até o 5º Andar!',
      },
      {
        speaker: 'saibara',
        speakerName: 'Saibara',
        mood: 'neutral',
        backdrop: 'crystal_mine',
        text: 'Quanto mais fundo descer, mais raros os veios: Quartzo Rosa, Ametista, Esmeralda, Diamante e o lendário Mitril! Traga tudo na minha Forja ou no Museu da Mary!',
        choices: [
          {
            label: '“Vou descer até o 5º andar em busca do Mitril!”',
            reply: 'Hmph, assim que se fala! Cuidado com a fadiga no escuro — traga sempre um lanche caseiro ou chá de mel na mochila!',
            replySpeaker: 'saibara',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'saibara', amount: 18 },
          },
          {
            label: '“Existem gemas para o Museu da Mary lá embaixo?”',
            reply: 'Muitas! Ametistas, Esmeraldas e até Fósseis e Relíquias dormem nas camadas profundas!',
            replySpeaker: 'saibara',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'saibara', amount: 12 },
          },
        ],
      },
    ],
  },

  beach_arrival: {
    id: 'beach_arrival',
    title: 'A Brisa da Praia Mineral',
    chapterLabel: 'Descoberta · Praia Mineral',
    steps: [
      {
        speaker: 'kai',
        speakerName: 'Areias Douradas do Sul',
        backdrop: 'sunny_beach',
        text: 'O som rítmico das ondas e a brisa salgada recebem você na Praia Mineral. Um longo pier de madeira estende-se sobre as águas azul-turquesa!',
      },
      {
        speaker: 'kai',
        speakerName: 'Kai',
        mood: 'happy',
        backdrop: 'sunny_beach',
        text: 'Ei!! Você deve ser o novo dono da Fazenda Sol Nascente! Eu sou o Kai, cuido da barraca aqui na praia!',
      },
      {
        speaker: 'kai',
        speakerName: 'Kai',
        mood: 'happy',
        backdrop: 'sunny_beach',
        text: 'Toda manhã a maré deixa Conchas e Estrelas-do-Mar na areia. E se jogar sua Vara de Pesca lá na ponta do pier, pode fisgar Atum Azul, Polvo Dourado ou até a rara Lagosta Real!',
        choices: [
          {
            label: '“Esse lugar é incrível, Kai! Voltarei sempre!”',
            reply: 'Haha, fechou! Se algum dia plantar Abacaxi ou Melancia no Verão, lembra de mim — eu simplesmente piro neles!',
            replySpeaker: 'kai',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'kai', amount: 18 },
          },
          {
            label: '“Vou testar minha habilidade de pesca no pier hoje mesmo!”',
            reply: 'Boa sorte, pescador! Com uma Lagosta Real você consegue até preparar o lendário Banquete do Vale na sua cozinha!',
            replySpeaker: 'kai',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'kai', amount: 12 },
          },
        ],
      },
    ],
  },

  blue_feather_proposal: {
    id: 'blue_feather_proposal',
    title: 'A Promessa da Pena Azul',
    chapterLabel: 'Evento de Casamento · Vila Mineral',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Pétalas ao Vento',
        backdrop: 'wedding_chapel',
        text: 'Você ergue a reluzente Pena Azul sob a luz dourada do vale. Os sinos da Vila Mineral ecoam suavemente pelas montanhas...',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'wedding_chapel',
        text: 'Oh, que momento inesquecível!! Toda a Vila Mineral se reuniu para celebrar a união de vocês dois na Fazenda Sol Nascente!',
      },
      {
        speaker: 'thomas',
        speakerName: 'Novo Capítulo a Dois',
        mood: 'happy',
        backdrop: 'wedding_chapel',
        text: 'A partir de hoje, sua pessoa amada viverá ao seu lado na fazenda, preparando presentes matinais e compartilhando cada estação ao seu lado. Felicidades eternas!',
      },
    ],
  },

  festival_celebration: {
    id: 'festival_celebration',
    title: 'Grande Festival do Vale Mineral',
    chapterLabel: 'Celebração Sazonal · Dia 14',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Praça Decorada com Bandeirinhas',
        backdrop: 'village_square',
        text: 'Fogos coloridos iluminam o céu, a banda local toca a valsa do vale e todos os 10 moradores erguem taças celebrando a estação!',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'Viva o Vale Mineral!! Sua participação encheu a praça de alegria! Receba o prêmio do festival e o carinho redobrado de toda a nossa comunidade!',
      },
    ],
  },

  heart_popuri_1: {
    id: 'heart_popuri_1',
    title: 'A Galinha Fujona da Praça',
    chapterLabel: 'Evento de Coração · Popuri',
    steps: [
      {
        speaker: 'popuri',
        speakerName: 'Popuri',
        mood: 'surprised',
        backdrop: 'village_square',
        text: 'Ah!! Ainda bem que você chegou! Uma das nossas pintinhas fugiu perto da fonte e não quer voltar para o cesto!',
      },
      {
        speaker: 'popuri',
        speakerName: 'Popuri',
        mood: 'sad',
        backdrop: 'village_square',
        text: 'Se ela correr para o bosque, vai se assustar toda... O que você acha que devemos fazer?',
        choices: [
          {
            label: 'Abaixar devagar e oferecer sementes na palma da mão',
            reply: 'Olha!! Ela veio bicando bem calminha! Você tem um jeito incrível com os animais, sabia? Muito obrigada!',
            replySpeaker: 'popuri',
            replyMood: 'blush',
            friendshipBonus: { villagerId: 'popuri', amount: 30 },
          },
          {
            label: 'Cercar gentilmente a fonte junto com a Popuri',
            reply: 'Conseguimos! Haha, quase caí na fonte, mas ela está sã e salva! Obrigada por estar sempre por perto.',
            replySpeaker: 'popuri',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'popuri', amount: 18 },
          },
        ],
      },
    ],
  },

  heart_elli_1: {
    id: 'heart_elli_1',
    title: 'Lanche na Clínica da Vila',
    chapterLabel: 'Evento de Coração · Elli',
    steps: [
      {
        speaker: 'elli',
        speakerName: 'Elli',
        mood: 'happy',
        backdrop: 'clinic_room',
        text: 'Espere um pouquinho! Eu reparei que você tem trabalhado tão duro no campo estes dias... preparei um sanduíche caseiro com ervas frescas!',
      },
      {
        speaker: 'elli',
        speakerName: 'Elli',
        mood: 'blush',
        backdrop: 'clinic_room',
        text: 'É minha primeira vez testando essa receita da vovó... Será que ficou bom mesmo?',
        choices: [
          {
            label: '“Está delicioso! Devolveu toda a minha energia!”',
            reply: 'Sério mesmo?! Que alívio! Fico muito feliz em cuidar de quem cuida tão bem da nossa terra.',
            replySpeaker: 'elli',
            replyMood: 'blush',
            friendshipBonus: { villagerId: 'elli', amount: 30 },
          },
          {
            label: '“Obrigado pela preocupação, Elli. Vou descansar mais.”',
            reply: 'Prometa que vai mesmo! Se exagerar na fadiga, vai acabar vindo parar aqui na clínica de verdade!',
            replySpeaker: 'elli',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'elli', amount: 20 },
          },
        ],
      },
    ],
  },

  heart_karen_1: {
    id: 'heart_karen_1',
    title: 'Brisa ao Entardecer no Lago',
    chapterLabel: 'Evento de Coração · Karen',
    steps: [
      {
        speaker: 'karen',
        speakerName: 'Karen',
        mood: 'neutral',
        backdrop: 'goddess_lake',
        text: 'Ei, fazendeiro... Senta aqui um pouco. Às vezes a vida na cidade parece tão acelerada, mas quando olho para a sua fazenda renascendo...',
      },
      {
        speaker: 'karen',
        speakerName: 'Karen',
        mood: 'blush',
        backdrop: 'goddess_lake',
        text: 'Eu percebo por que as pessoas amam tanto este vale. Você nunca pensa em desistir quando o trabalho pesa?',
        choices: [
          {
            label: '“Ver cada colheita nascer faz cada gota de suor valer.”',
            reply: 'Haha, você fala igualzinho ao seu avô! Acho que eu também estou começando a criar raízes por aqui...',
            replySpeaker: 'karen',
            replyMood: 'blush',
            friendshipBonus: { villagerId: 'karen', amount: 30 },
          },
          {
            label: '“Ter boas companhias na vila torna tudo mais leve.”',
            reply: 'Olha só, que resposta boa! Quando quiser escapar do serviço, sabe onde me encontrar.',
            replySpeaker: 'karen',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'karen', amount: 22 },
          },
        ],
      },
    ],
  },

  heart_ann_1: {
    id: 'heart_ann_1',
    title: 'O Tempero Secreto da Pousada',
    chapterLabel: 'Evento de Coração · Ann',
    steps: [
      {
        speaker: 'ann',
        speakerName: 'Ann',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'Ei, você chegou na hora exata! Acabei de tirar um omelete especial do fogão da Pousada e preciso de um provador sincero!',
      },
      {
        speaker: 'ann',
        speakerName: 'Ann',
        mood: 'blush',
        backdrop: 'village_square',
        text: 'Usei ovos caipiras e ervas da montanha... E aí, o que você achou?',
        choices: [
          {
            label: '“É o melhor omelete do Vale Mineral, Ann!”',
            reply: 'Haha!! Sabia que você tinha ótimo paladar! Qualquer dia desses me convida para cozinharmos juntos na sua fazenda!',
            replySpeaker: 'ann',
            replyMood: 'blush',
            friendshipBonus: { villagerId: 'ann', amount: 30 },
          },
          {
            label: '“Ficou ótimo! Me ensina essa receita depois?”',
            reply: 'Claro que ensino! Quem cozinha com carinho sempre faz amigos por toda a vila!',
            replySpeaker: 'ann',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'ann', amount: 22 },
          },
        ],
      },
    ],
  },

  fainted_clinic: {
    id: 'fainted_clinic',
    title: 'Exaustão no Campo',
    chapterLabel: 'Clínica da Vila Mineral',
    steps: [
      {
        speaker: 'elli',
        speakerName: 'Escuridão Súbita',
        mood: 'sad',
        backdrop: 'clinic_room',
        text: 'Suas pernas fraquejam e a visão escurece devido à fadiga acumulada... Você desmaiou durante o trabalho!',
      },
      {
        speaker: 'elli',
        speakerName: 'Elli',
        mood: 'sad',
        backdrop: 'clinic_room',
        text: 'Que susto você nos deu! O Zack encontrou você caído e trouxe correndo para a Clínica. Você dormiu até o amanhecer do dia seguinte.',
      },
      {
        speaker: 'elli',
        speakerName: 'Elli',
        mood: 'neutral',
        backdrop: 'clinic_room',
        text: 'Por favor, observe sua Energia e Fadiga! Prepare pratos na Cozinha, tome banho na Fonte Termal e não trabalhe até tarde demais na chuva. Cuide-se!',
      },
    ],
  },

  season_verao: {
    id: 'season_verao',
    title: 'O Sol Dourado do Verão',
    chapterLabel: 'Nova Estação · Verão',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Virada de Estação',
        backdrop: 'season_turn',
        text: 'As pétalas da primavera se despedem na brisa quente. O sol brilha alto sobre o vale e o canto das cigarras anuncia a chegada do Verão!',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'Bom dia! O Verão chegou ao Vale Mineral. O Jeff já abasteceu o Armazém com Tomate, Milho, Melancia e o cobiçado Abacaxi, e a Praia Mineral está radiante!',
      },
    ],
  },

  season_outono: {
    id: 'season_outono',
    title: 'Folhas Âmbar do Outono',
    chapterLabel: 'Nova Estação · Outono',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Virada de Estação',
        backdrop: 'sunset_farm',
        text: 'As copas das árvores tingem-se de cobre e ouro. O aroma da terra úmida e das colheitas fartas enche a manhã de Outono.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'O Outono é a estação preferida dos fazendeiros veteranos! Cenoura, Batata-Doce, Pimentão e Abóbora Gigante prosperam neste clima ameno!',
      },
    ],
  },

  season_inverno: {
    id: 'season_inverno',
    title: 'O Silêncio Branco do Inverno',
    chapterLabel: 'Nova Estação · Inverno',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Virada de Estação',
        backdrop: 'starry_valley',
        text: 'Durante a madrugada, flocos silenciosos cobriram telhados, cercas e campos. O Inverno envolveu todo o Vale Mineral em calma cristalina.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'No Inverno o campo externo descansa, mas você pode cultivar a rara Flor de Neve na Estufa de Cristal, descer até o 5º andar da Mina e forjar ferramentas de Mitril!',
      },
    ],
  },

  year_review_1: {
    id: 'year_review_1',
    title: 'Um Ano no Vale Mineral',
    chapterLabel: 'Avaliação do Ano 1 · Pacto do Avô',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'Parabéns por completar o seu primeiro ano inteiro no Vale Mineral! A Primavera retornou e toda a vila comentou sobre o seu esforço constante.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'Ainda restam dois anos do nosso pacto para transformar esta terra em um exemplo vivo. Continue cultivando com calma, cumprindo missões e cultivando amizades!',
      },
    ],
  },

  year_review_3: {
    id: 'year_review_3',
    title: 'O Legado do Avô Cumprido',
    chapterLabel: 'Final da História · Ano 3',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'starry_valley',
        text: 'Três anos se passaram desde aquela primeira manhã de primavera... Olhe ao redor: a fazenda do seu avô voltou a ser o coração pulsante do Vale Mineral!',
      },
      {
        speaker: 'grandfather',
        speakerName: 'Voz da Memória',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: '“Você não teve pressa, respeitou cada estação e conquistou o carinho de toda a vila. Esta terra é sua para sempre, meu neto.”',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Thomas',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'A vila decidiu por unanimidade: a Fazenda Sol Nascente pertence oficialmente a você! Continue vivendo no seu ritmo por quantos anos desejar.',
      },
    ],
  },
};

export function createStarterMailbox(): MailLetter[] {
  return [
    {
      id: 'mail_welcome_thomas',
      sender: 'Prefeito Thomas',
      senderId: 'thomas',
      title: 'Bem-vindo à Fazenda do seu Avô!',
      body: 'Olá! Sua fazenda agora conta com 160 canteiros, Bancada Artesanal (tecla G), acesso ao Pomar & Estufa a oeste, Vila Mineral a leste, Bosque & Lago ao norte e Praia ao sul!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_gotz_orchard',
      sender: 'Gotz (Carpinteiro)',
      senderId: 'gotz',
      title: 'Visite o Pomar & Estufa a Oeste!',
      body: 'Ei, jovem fazendeiro! Caminhe pela trilha oeste da sua fazenda para conhecer o Pomar das Colinas. Lá há árvores frutíferas, colmeias de mel e a antiga Estufa de Cristal!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_mary_museum',
      sender: 'Mary (Biblioteca)',
      senderId: 'mary',
      title: 'O Museu do Vale está de portas abertas!',
      body: 'Olá! Eu cuido da Biblioteca & Museu no canto sudoeste da Vila Mineral. Sempre que encontrar gemas, relíquias ou peixes raros, traga para doação e receba recompensas!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_saibara_mine',
      sender: 'Saibara (Ferreiro)',
      senderId: 'saibara',
      title: 'Os 5 Andares da Mina e o Mitril!',
      body: 'Suba pelo Bosque & Lago até a Mina do Vale com sua Enxada. Use a Escada de Profundidade dentro da mina para descer até o 5º andar e achar Mitril!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_ann_kitchen',
      sender: 'Ann (Pousada)',
      senderId: 'ann',
      title: '20 Receitas na Cozinha da Fazenda!',
      body: 'Oi!! Sabia que agora há 20 receitas deliciosas para preparar na sua Casa da Fazenda? Também colocamos a TV com Clima, Sorte do Dia e Produto em Alta (+35%)!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
  ];
}

export function getSeasonCutsceneId(season: Season, year: number): string | null {
  if (season === 'verao' && year === 1) return 'season_verao';
  if (season === 'outono' && year === 1) return 'season_outono';
  if (season === 'inverno' && year === 1) return 'season_inverno';
  if (season === 'primavera' && year === 2) return 'year_review_1';
  if (season === 'primavera' && year >= 4) return 'year_review_3';
  return null;
}

export function computeStoryChapter(world: WorldState): number {
  if (world.year >= 4 || world.story.seenCutscenes.includes('year_review_3')) return 4;
  const maxFriend = Math.max(...Object.values(world.villagers).map((v) => v.friendship));
  const anyUpgraded =
    world.player.toolTiers.enxada > 0 ||
    world.player.toolTiers.regador > 0 ||
    world.player.toolTiers.foice > 0;
  if (world.year >= 2 || (world.totalHarvested >= 25 && maxFriend >= 220 && anyUpgraded)) {
    return 3;
  }
  if (
    world.story.totalDaysPlayed >= 8 ||
    world.totalHarvested >= 6 ||
    world.story.goddessMet ||
    world.stats.totalOresMined >= 3 ||
    world.stats.totalArtisanCrafted >= 2
  ) {
    return 2;
  }
  return 1;
}

export function createMilestoneLetters(world: WorldState): MailLetter[] {
  const existingIds = new Set(world.mailbox.map((m) => m.id));
  const added: MailLetter[] = [];
  const stamp = `${world.season.charAt(0).toUpperCase() + world.season.slice(1)} ${world.day}, Ano ${world.year}`;

  if (world.day === 13 && !existingIds.has(`mail_fest_${world.season}_${world.year}`)) {
    added.push({
      id: `mail_fest_${world.season}_${world.year}`,
      sender: 'Prefeito Thomas',
      senderId: 'thomas',
      title: 'Amanhã tem Festival na Praça!',
      body: 'Lembrete especial da prefeitura: amanhã (Dia 14) celebraremos nosso grande Festival Sazonal na Praça da Vila Mineral! Visite o Quadro ou fale comigo na praça para participar e ganhar prêmios!',
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.totalHarvested >= 10 && !existingIds.has('mail_zack_harvest')) {
    added.push({
      id: 'mail_zack_harvest',
      sender: 'Zack',
      senderId: 'zack',
      title: 'Sua Caixa de Envio está fazendo fama!',
      body: 'E aí, parceiro! Já recolhi mais de 10 colheitas fresquinhas da sua fazenda. Fique de olho na TV para descobrir qual produto está em Alta Demanda (+35%) todo dia!',
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.stats.totalOresMined >= 5 && !existingIds.has('mail_saibara_ores')) {
    added.push({
      id: 'mail_saibara_ores',
      sender: 'Saibara (Ferreiro)',
      senderId: 'saibara',
      title: 'Ótimos minérios da Mina!',
      body: 'Soube que você já extraiu vários minérios na Mina do Vale! Assim que sua Enxada ou Regador atingir 100% de EXP, venha na minha Forja na Vila Mineral!',
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.stats.totalArtisanCrafted >= 3 && !existingIds.has('mail_gotz_artisan')) {
    added.push({
      id: 'mail_gotz_artisan',
      sender: 'Gotz (Carpinteiro)',
      senderId: 'gotz',
      title: 'Parabéns pela Oficina Artesanal!',
      body: 'Que beleza ver seus queijos e geleias fazendo sucesso! Se quiser ampliar a Oficina Artesanal para ganhar +20% em todas as receitas, passe na minha oficina no Pomar!',
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.museumDonated.length >= 3 && !existingIds.has('mail_mary_thanks')) {
    added.push({
      id: 'mail_mary_thanks',
      sender: 'Mary (Biblioteca)',
      senderId: 'mary',
      title: 'O Museu está ficando maravilhoso!',
      body: 'Obrigada pelas doações incríveis! As crianças da vila não param de admirar os cristais e relíquias que você trouxe. Continue explorando!',
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.villagers.popuri?.friendship >= 120 && !existingIds.has('mail_popuri_friend')) {
    added.push({
      id: 'mail_popuri_friend',
      sender: 'Popuri',
      senderId: 'popuri',
      title: 'Obrigada pela amizade!',
      body: 'Oi!! Queria agradecer por sempre conversar comigo na praça. Quando tiver um tempinho, dê um pulo perto da fonte — acho que vou precisar da sua ajuda com uma pintinha levada!',
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.story.spouseId && !existingIds.has('mail_thomas_wedding')) {
    added.push({
      id: 'mail_thomas_wedding',
      sender: 'Prefeito Thomas',
      senderId: 'thomas',
      title: 'Felicidades aos Recém-Casados!',
      body: 'A cerimônia da Pena Azul foi a mais emocionante dos últimos 20 anos na Vila Mineral! Desejo que a Fazenda Sol Nascente seja sempre repleta de amor, paz e grandes colheitas!',
      dayReceived: stamp,
      read: false,
    });
  }

  return added;
}
