import { FESTIVALS } from './festivals';
import { ENDING_LABELS, assemblyPrep, droughtPhase } from './finale';
import { RELATIONSHIP_CUTSCENES } from './relationships';
import type { CutsceneDef, MailLetter, Season, WorldState } from './types';

export const STORY_CHAPTERS = [
  {
    chapter: 1,
    title: 'Capítulo I — Raízes',
    subtitle: 'Ano 1 · A herança, a cooperativa e a proposta da empresa',
    summary:
      'Você herdou a Fazenda Sol Nascente, no Vale do Rio Claro, com uma condição registrada pela cooperativa: em 3 anos, a fazenda precisa voltar a produzir e a vila a ter vida — senão a terra é vendida para a AgroVale, empresa de monocultura que já comprou as fazendas vizinhas. Limpe o campo, conheça os 10 moradores e recupere as primeiras páginas do caderno do avô.',
  },
  {
    chapter: 2,
    title: 'Capítulo II — A Cooperativa de Pé',
    subtitle: 'Ano 1 · Feira, banco de sementes e laços na vila',
    summary:
      'A banca da cooperativa reabre na praça e o banco de sementes crioulas volta a circular. Cada festival, colheita e amizade prova que o vale produz melhor junto do que sozinho — e a AgroVale percebe.',
  },
  {
    chapter: 3,
    title: 'Capítulo III — Seca e Comunidade',
    subtitle: 'Ano 2 · A nascente, a escola rural e quem volta para casa',
    summary:
      'O segundo ano traz seca forte, a escola rural ameaçada de fechar e um mutirão para recuperar a nascente e o açude. As páginas do meio do caderno do avô contam como a vila já venceu isso antes.',
  },
  {
    chapter: 4,
    title: 'Capítulo IV — Colheita e Decisão',
    subtitle: 'Ano 3 · A marca do vale e a assembleia final',
    summary:
      'Com as sementes crioulas de volta e a cooperativa forte, o vale decide em assembleia o destino da Fazenda Sol Nascente. A avaliação leva em conta produção, amizades, cooperativa, sementes e festivais — e a vida continua depois, no seu ritmo.',
  },
];

export interface NotebookEntry {
  page: number;
  title: string;
  text: string;
  unlockHint: string;
}

// Caderno de campo do avô: 12 páginas. As 4 primeiras contam a história do
// ano 1 (cooperativa, sementes crioulas, a empresa); as do meio guardam os
// segredos práticos do vale; as últimas só se abrem nos anos 2 e 3.
export const GRANDFATHER_DIARY_ENTRIES: NotebookEntry[] = [
  {
    page: 1,
    title: 'Página 1 — A Terra Não Tem Pressa',
    text: '“A terra nunca tem pressa, meu neto. Nosso campo tem 160 canteiros — não tente limpar tudo no primeiro dia. Use Adubo Orgânico nos canteiros mais nobres para colher safras ★★ Estrela e até colheitas gigantes!”',
    unlockHint: 'Você já chegou com esta página no bolso.',
  },
  {
    page: 2,
    title: 'Página 2 — Por Que a Cooperativa Existe',
    text: '“Quando eu era moço, cada família vendia sozinha e o atravessador ficava com metade. Fundamos a cooperativa numa noite de geada, com café passado e ata escrita à mão. Sozinho, o pequeno quebra; junto, ele negocia. Se um dia oferecerem dinheiro fácil pela fazenda, lembre: preço não é valor.”',
    unlockHint: 'Colha suas primeiras safras (ou chegue ao Festival das Flores).',
  },
  {
    page: 3,
    title: 'Página 3 — O Banco de Sementes',
    text: '“Guardei sementes crioulas de milho, feijão e abóbora — as que o vale selecionou por cem anos, sem depender de pacote de fora. A primeira, o milho crioulo, volta para a terra quando a feira reabrir. As outras esperam a seca e a assembleia. Semente guardada é futuro guardado.”',
    unlockHint: 'Explore a Mina do Vale ou chegue ao verão do ano 1.',
  },
  {
    page: 4,
    title: 'Página 4 — A Grande Seca',
    text: '“No ano da grande seca, o rio baixou até virar fio. Salvou a gente o mutirão da nascente: cada família cuidou de um pedaço da mata ciliar. Quem desmata a beira do rio bebe poeira depois. Cuide da água que ela cuida de nós.”',
    unlockHint: 'Celebre um festival e faça amizade na vila (ou chegue ao outono).',
  },
  {
    page: 5,
    title: 'Página 5 — O Cansaço e a Fonte Termal',
    text: '“Não ignore quando o suor pesar nas pálpebras. Trabalhar na chuva ou depois das 20h dobra a fadiga. Cozinhe caldos na cozinha, tome banho na Fonte Termal e procure os 5 Frutos da Terra para ampliar sua resistência.”',
    unlockHint: 'Visite a Fonte Cristalina do Lago da Montanha.',
  },
  {
    page: 6,
    title: 'Página 6 — O Pomar das Colinas e a Estufa',
    text: '“A oeste da nossa fazenda fica o Pomar das Colinas, com árvores de Maçã, Pêssego, Laranja e Cereja, além de colmeias de mel e a antiga Estufa de Cristal. O carpinteiro Otávio sabe exatamente como restaurá-la!”',
    unlockHint: 'Visite o Pomar das Colinas.',
  },
  {
    page: 7,
    title: 'Página 7 — Oficina Artesanal e Biblioteca',
    text: '“Transformar leite em Queijo Artesanal, ovos em Maionese e frutas em Geleia multiplica o valor da fazenda! E se achar gemas ou fósseis antigos, leve-os à Biblioteca da Marina para enriquecer o Museu do Vale.”',
    unlockHint: 'Produza itens artesanais ou doe relíquias ao museu.',
  },
  {
    page: 8,
    title: 'Página 8 — A Aliança do Vale',
    text: '“Quando seu coração criar raízes profundas com alguém da vila (5 Corações), adquira a Aliança do Vale no Armazém e faça o pedido! Dividir a varanda da fazenda com quem amamos é a maior colheita da vida.”',
    unlockHint: 'Crie um laço profundo com alguém da vila.',
  },
  {
    page: 9,
    title: 'Página 9 — A Escola Rural',
    text: '“Escola no campo não é luxo: é onde o filho do pequeno aprende a ler a ata da cooperativa. Se um dia quiserem fechar a nossa, junte a vila inteira. Criança que estuda perto de casa volta para casa.”',
    unlockHint: 'Comece o ano 2: a escola rural entra na pauta da cooperativa.',
  },
  {
    page: 10,
    title: 'Página 10 — O Açude e a Nascente',
    text: '“O açude atrás do pomar segura a água do inverno para o verão. Limpe a sanga, plante mata na beira e não deixe gado pisotear a nascente. Água guardada em comum vale mais que cerca nova.”',
    unlockHint: 'Enfrente o pico da seca do verão do ano 2 (o rio baixo guarda a página).',
  },
  {
    page: 11,
    title: 'Página 11 — A Marca do Vale',
    text: '“Queijo, geleia, mel e farinha com nome do vale valem o dobro na cidade. Não vendemos só produto: vendemos a história de quem fez. Um dia a cooperativa vai ter marca própria — tomara que você esteja aqui para ver.”',
    unlockHint: 'Comece o ano 3, quando a cooperativa lança a marca do vale.',
  },
  {
    page: 12,
    title: 'Página 12 — Para a Assembleia',
    text: '“Se você leu até aqui, meu neto, a fazenda já é sua de verdade — não pelo papel, mas pelo cuidado. Na assembleia, não defenda só a terra: defenda a feira, a escola, o rio e as sementes. O resto, o vale faz junto.”',
    unlockHint: 'Chegue ao outono do ano 3, na reta final para a assembleia.',
  },
];

export const CUTSCENES: Record<string, CutsceneDef> = {
  // v0.4.0: eventos de coração/amizade, namoro e chegada do filho
  ...RELATIONSHIP_CUTSCENES,
  intro_prologue: {
    id: 'intro_prologue',
    title: 'O Retorno ao Vale do Rio Claro',
    chapterLabel: 'Capítulo I — Raízes · A condição da cooperativa',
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
        text: '“Se você está lendo isto, meu neto, a fazenda agora é sua — com uma condição que eu mesmo pedi para registrar: em 3 anos ela precisa voltar a produzir, e a vila a ter vida. Deixei meu caderno de campo para você. A primeira página está no seu bolso.”',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'Bem-vindo de volta à Vila do Rio Claro! A cooperativa registrou a condição do seu avô: 3 anos para a Fazenda Sol Nascente voltar a produzir. Se não der, a terra vai a leilão — e a AgroVale, que já comprou as fazendas vizinhas para monocultura, está de olho.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'O vale continua lindo, mas encolheu: a banca da cooperativa fechou, a feira acabou e os jovens foram para a cidade. Explore o Pomar a oeste, a Mina ao norte, a Biblioteca da Marina na vila e a Praia do Rio Claro ao sul — e conheça os 10 moradores. Cada um segura um pedaço desta história.',
        choices: [
          {
            label: '“Vou honrar o nome do meu avô, dia após dia!”',
            reply: 'Hahaha, é exatamente esse brilho nos olhos que seu avô tinha! Comece devagar: limpe o mato, plante alguns nabos e visite o Armazém do Jorge.',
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
        text: 'O perfume adocicado de maçãs, pêssegos, laranjas e mel fresco envolve você! Entre as árvores frutíferas ergue-se uma antiga Estufa de Cristal e a oficina de madeira do carpinteiro Otávio.',
      },
      {
        speaker: 'gotz',
        speakerName: 'Otávio (Carpinteiro)',
        mood: 'happy',
        backdrop: 'orchard_hills',
        text: 'Ho! Você deve ser o neto do velho fazendeiro! Eu sou o Otávio. Plantei muitas destas árvores com o seu avô décadas atrás — elas dão frutas novas sempre que amadurecem!',
      },
      {
        speaker: 'gotz',
        speakerName: 'Otávio (Carpinteiro)',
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
            label: '“Essas árvores frutíferas estão lindas, Otávio!”',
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
        text: 'Eu cuido do Conservatório da Fonte Cristalina. Sempre que trouxer uma flor ou colheita fresca para a nossa cesta de amostras aqui na margem, preparo uma água mineral revigorante — e após 3 amostras, presenteio você com um raro Fruto da Terra!',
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
        speakerName: 'Firmino',
        mood: 'happy',
        backdrop: 'crystal_mine',
        text: 'Ho-ho! Então você descobriu a Mina do Vale! Use sua Enxada como picareta nos veios brilhantes — e use a Escada ao norte para descer até o 5º Andar!',
      },
      {
        speaker: 'saibara',
        speakerName: 'Firmino',
        mood: 'neutral',
        backdrop: 'crystal_mine',
        text: 'Quanto mais fundo descer, mais raros os veios: Quartzo Rosa, Ametista, Esmeralda, Diamante e o lendário Mitril! Traga tudo na minha Forja ou no Museu da Marina!',
        choices: [
          {
            label: '“Vou descer até o 5º andar em busca do Mitril!”',
            reply: 'Hmph, assim que se fala! Cuidado com a fadiga no escuro — traga sempre um lanche caseiro ou chá de mel na mochila!',
            replySpeaker: 'saibara',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'saibara', amount: 18 },
          },
          {
            label: '“Existem gemas para o Museu da Marina lá embaixo?”',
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
    title: 'A Brisa da Praia do Rio Claro',
    chapterLabel: 'Descoberta · Praia do Rio Claro',
    steps: [
      {
        speaker: 'kai',
        speakerName: 'Areias Douradas do Sul',
        backdrop: 'sunny_beach',
        text: 'O som rítmico das ondas e a brisa salgada recebem você na Praia do Rio Claro. Um longo pier de madeira estende-se sobre as águas azul-turquesa!',
      },
      {
        speaker: 'kai',
        speakerName: 'Caio',
        mood: 'happy',
        backdrop: 'sunny_beach',
        text: 'Ei!! Você deve ser o novo dono da Fazenda Sol Nascente! Eu sou o Caio, cuido da barraca aqui na praia!',
      },
      {
        speaker: 'kai',
        speakerName: 'Caio',
        mood: 'happy',
        backdrop: 'sunny_beach',
        text: 'Toda manhã a maré deixa Conchas e Estrelas-do-Mar na areia. E se jogar sua Vara de Pesca lá na ponta do pier, pode fisgar Atum Azul, Polvo Dourado ou até a rara Lagosta Real!',
        choices: [
          {
            label: '“Esse lugar é incrível, Caio! Voltarei sempre!”',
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
    title: 'A Promessa da Aliança do Vale',
    chapterLabel: 'Evento de Casamento · Vila do Rio Claro',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Pétalas ao Vento',
        backdrop: 'wedding_chapel',
        text: 'Você ergue a reluzente Aliança do Vale sob a luz dourada do vale. Os sinos da Vila do Rio Claro ecoam suavemente pelas montanhas...',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'wedding_chapel',
        text: 'Oh, que momento inesquecível!! Toda a Vila do Rio Claro se reuniu para celebrar a união de vocês dois na Fazenda Sol Nascente!',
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
    title: 'Grande Festival do Vale do Rio Claro',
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
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'Viva o Vale do Rio Claro!! Sua participação encheu a praça de alegria! Receba o prêmio do festival e o carinho redobrado de toda a nossa comunidade!',
      },
    ],
  },

  heart_popuri_1: {
    id: 'heart_popuri_1',
    title: 'A Galinha Fujona da Praça',
    chapterLabel: 'Evento de Coração · Flora',
    steps: [
      {
        speaker: 'popuri',
        speakerName: 'Flora',
        mood: 'surprised',
        backdrop: 'village_square',
        text: 'Ah!! Ainda bem que você chegou! Uma das nossas pintinhas fugiu perto da fonte e não quer voltar para o cesto!',
      },
      {
        speaker: 'popuri',
        speakerName: 'Flora',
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
            label: 'Cercar gentilmente a fonte junto com a Flora',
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
    chapterLabel: 'Evento de Coração · Helena',
    steps: [
      {
        speaker: 'elli',
        speakerName: 'Helena',
        mood: 'happy',
        backdrop: 'clinic_room',
        text: 'Espere um pouquinho! Eu reparei que você tem trabalhado tão duro no campo estes dias... preparei um sanduíche caseiro com ervas frescas!',
      },
      {
        speaker: 'elli',
        speakerName: 'Helena',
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
            label: '“Obrigado pela preocupação, Helena. Vou descansar mais.”',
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
    chapterLabel: 'Evento de Coração · Camila',
    steps: [
      {
        speaker: 'karen',
        speakerName: 'Camila',
        mood: 'neutral',
        backdrop: 'goddess_lake',
        text: 'Ei, fazendeiro... Senta aqui um pouco. Às vezes a vida na cidade parece tão acelerada, mas quando olho para a sua fazenda renascendo...',
      },
      {
        speaker: 'karen',
        speakerName: 'Camila',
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
    chapterLabel: 'Evento de Coração · Ana Clara',
    steps: [
      {
        speaker: 'ann',
        speakerName: 'Ana Clara',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'Ei, você chegou na hora exata! Acabei de tirar um omelete especial do fogão da Pousada e preciso de um provador sincero!',
      },
      {
        speaker: 'ann',
        speakerName: 'Ana Clara',
        mood: 'blush',
        backdrop: 'village_square',
        text: 'Usei ovos caipiras e ervas da montanha... E aí, o que você achou?',
        choices: [
          {
            label: '“É o melhor omelete do Vale do Rio Claro, Ana Clara!”',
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

  empresa_proposta: {
    id: 'empresa_proposta',
    title: 'A Proposta da AgroVale',
    chapterLabel: 'Capítulo I — Raízes · Primavera, Ano 1',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Varanda da Fazenda',
        backdrop: 'morning_porch',
        text: 'Um carro preto, limpo demais para estrada de terra, para na porteira. Um representante da AgroVale desce com uma pasta e um sorriso treinado.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Representante da AgroVale',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'Bom dia! A AgroVale tem interesse nesta área para expandir nosso plantio. Pagamos bem acima do mercado, à vista, sem burocracia. Pense no seu futuro na cidade...',
        choices: [
          {
            label: '“Esta terra não está à venda. É a fazenda do meu avô.”',
            reply: 'Entendo... por enquanto. A proposta fica de pé. Mas lembre: a condição da cooperativa vence em 3 anos. Boa sorte, vizinho.',
            replySpeaker: 'thomas',
            replyMood: 'neutral',
            friendshipBonus: { villagerId: 'jeff', amount: 20 },
          },
          {
            label: '“Vou pensar... mas a vila conta comigo.”',
            reply: 'Claro, pense com calma. Só não demore: terra parada não paga conta. A AgroVale sabe esperar — e sabe comprar.',
            replySpeaker: 'thomas',
            replyMood: 'neutral',
            friendshipBonus: { villagerId: 'mary', amount: 12 },
          },
        ],
      },
      {
        speaker: 'grandfather',
        speakerName: 'Caderno do Avô — Página 2',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: 'Naquela noite, você encontra a segunda página do caderno dentro da gaveta da cozinha: “Sozinho, o pequeno quebra; junto, ele negocia. Preço não é valor.” A cooperativa precisa voltar a funcionar.',
      },
    ],
  },

  cooperativa_banca: {
    id: 'cooperativa_banca',
    title: 'A Banca da Cooperativa Reabre',
    chapterLabel: 'Capítulo II — A Cooperativa de Pé · Ano 1',
    steps: [
      {
        speaker: 'jeff',
        speakerName: 'Praça da Vila do Rio Claro',
        backdrop: 'village_square',
        text: 'Bandeirinhas novas, caixas de madeira empilhadas e cheiro de café passado: a banca da cooperativa reabre na praça depois de anos fechada!',
      },
      {
        speaker: 'jeff',
        speakerName: 'Jorge (Armazém)',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'Olha só quem fez isso acontecer! Com produto da sua fazenda na banca, o pessoal voltou a acreditar. A AgroVale que se cuide: o vale vende junto agora!',
      },
      {
        speaker: 'mary',
        speakerName: 'Marina (Biblioteca)',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'E eu trouxe o arquivo da cooperativa: a ata de fundação, assinada pelo seu avô. O banco de sementes crioulas também volta a circular — a primeira é o milho crioulo dele.',
        choices: [
          {
            label: '“Isso é só o começo. O vale vai florescer de novo!”',
            reply: 'É esse o espírito! Cada festival e cada colheita daqui para frente contam para a assembleia do ano 3.',
            replySpeaker: 'jeff',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'jeff', amount: 20 },
          },
        ],
      },
    ],
  },

  caderno_sementes: {
    id: 'caderno_sementes',
    title: 'O Banco de Sementes Crioulas',
    chapterLabel: 'Capítulo II — A Cooperativa de Pé · Ano 1',
    steps: [
      {
        speaker: 'mary',
        speakerName: 'Biblioteca da Vila',
        backdrop: 'village_square',
        text: 'Marina abre uma caixa de madeira com envelopes amarelados, cada um com a letra caprichada do seu avô: milho crioulo, feijão de corda do vale, abóbora de pescoço...',
      },
      {
        speaker: 'mary',
        speakerName: 'Marina (Biblioteca)',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'São as sementes que o vale selecionou por cem anos. Seu avô deixou instruções no caderno: o milho volta primeiro, o feijão na seca do ano 2 e a abóbora para a assembleia. Semente guardada é futuro guardado.',
      },
    ],
  },


  // ---- v0.6.0: ano 2 (seca e comunidade) ----
  ano2_seca_alerta: {
    id: 'ano2_seca_alerta',
    title: 'O Rio Baixou',
    chapterLabel: 'Capítulo III — Seca e Comunidade · Primavera, Ano 2',
    steps: [
      {
        speaker: 'kai',
        speakerName: 'Margem do Rio Claro',
        backdrop: 'goddess_lake',
        text: 'As pedras do fundo do rio apareceram pela primeira vez em anos. Caio aponta as marcas antigas na ponte: o nível está abaixo da marca da grande seca que o seu avô registrou no caderno.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'sad',
        backdrop: 'village_square',
        text: 'A previsão é dura: o verão do ano 2 vem sem chuva. A cooperativa vai precisar decidir como partilhar a água — e a escola rural entrou na lista de cortes do município. Ano de cuidar um do outro, vizinho.',
      },
      {
        speaker: 'grandfather',
        speakerName: 'Caderno do Avô — Página 9',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: 'Marina entrega a página 9, achada no arquivo da escola: “Escola no campo não é luxo: é onde o filho do pequeno aprende a ler a ata da cooperativa. Se um dia quiserem fechar a nossa, junte a vila inteira.”',
      },
    ],
  },

  ano2_partilha_agua: {
    id: 'ano2_partilha_agua',
    title: 'A Partilha da Água',
    chapterLabel: 'Capítulo III — Seca e Comunidade · Verão, Ano 2',
    steps: [
      {
        speaker: 'jeff',
        speakerName: 'Assembleia da Cooperativa',
        backdrop: 'village_square',
        text: 'O verão chegou sem uma nuvem. O açude está pela metade, o rio virou fio e cada família quer garantir sua lavoura. Jorge abre a ata: “Precisamos decidir hoje como a água vai ser partilhada.”',
      },
      {
        speaker: 'mary',
        speakerName: 'Marina (Biblioteca)',
        mood: 'neutral',
        backdrop: 'village_square',
        text: 'O caderno do seu avô fala do mutirão da nascente: limpar a sanga e plantar mata ciliar segura a água para todo mundo. Custa caro e dá trabalho — mas foi assim que o vale venceu a grande seca.',
        choices: [
          {
            label: '“Rodízio justo: cada fazenda rega em dias alternados.”',
            reply: 'Ata aprovada! Rodízio organizado pela cooperativa: seu aspersor funciona em dias alternados, o regador enche cheio e ninguém fica sem água. A vila agradece.',
            replySpeaker: 'jeff',
            replyMood: 'happy',
            storyChoice: { kind: 'drought', value: 'compartilhar' },
          },
          {
            label: '“Minha fazenda primeiro. Preciso cumprir a condição.”',
            reply: 'O silêncio na praça pesa. Sua água está garantida todo dia — mas o rio vai baixar ainda mais, e a vila vai lembrar disso na assembleia do ano 3.',
            replySpeaker: 'thomas',
            replyMood: 'sad',
            storyChoice: { kind: 'drought', value: 'priorizar_fazenda' },
          },
          {
            label: '“Mutirão da nascente! Eu banco 1.200 G e a gente recupera a mata ciliar.”',
            reply: 'A praça explode em palmas! Beto, Lucas e Nino já pegaram as enxadas. Água todo dia, rio se recuperando — e o nome do seu avô ecoando na sanga limpa.',
            replySpeaker: 'mary',
            replyMood: 'happy',
            storyChoice: { kind: 'drought', value: 'mutirao_nascente' },
          },
        ],
      },
    ],
  },

  ano2_chuva_salvadora: {
    id: 'ano2_chuva_salvadora',
    title: 'A Chuva Salvadora',
    chapterLabel: 'Capítulo III — Seca e Comunidade · Verão, Ano 2',
    steps: [
      {
        speaker: 'goddess',
        speakerName: 'Clara (Botânica do Lago)',
        mood: 'happy',
        backdrop: 'goddess_lake',
        text: 'Depois de semanas de sol impiedoso, o céu fecha de repente e a chuva cai grossa sobre o vale inteiro! Crianças correm para a praça, o rio volta a cantar e o açude sobe palmo a palmo.',
      },
      {
        speaker: 'grandfather',
        speakerName: 'Caderno do Avô — Página 10',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: 'Na margem que a água devolveu, uma caixa de lata do avô aparece entre as pedras — dentro, a página 10: “Água guardada em comum vale mais que cerca nova.” A seca passou; a lição ficou.',
      },
    ],
  },

  ano2_escola_rural: {
    id: 'ano2_escola_rural',
    title: 'A Escola Não Fecha',
    chapterLabel: 'Capítulo III — Seca e Comunidade · Outono, Ano 2',
    steps: [
      {
        speaker: 'mary',
        speakerName: 'Marina (Biblioteca)',
        mood: 'sad',
        backdrop: 'village_square',
        text: 'O município quer fechar a escola rural “por economia”. Marina reuniu as atas antigas, as famílias assinaram o abaixo-assinado e a cooperativa ofereceu a banca da feira para custear o transporte das crianças.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'village_square',
        text: 'Decisão revertida! A escola fica — e um jovem que tinha ido para a cidade voltou para dar aula. É assim que um vale se mantém vivo: um ano de cada vez, todo mundo junto.',
        choices: [
          {
            label: '“Criança que estuda perto de casa volta para casa.”',
            reply: 'Palavras do seu avô, não é? A página 9 do caderno virou cartaz na parede da escola. Obrigado por estar do nosso lado na seca e na escola.',
            replySpeaker: 'mary',
            replyMood: 'happy',
            friendshipBonus: { villagerId: 'mary', amount: 20 },
          },
        ],
      },
    ],
  },

  // ---- v0.6.0: ano 3 (marca, oferta final e assembleia) ----
  ano3_marca_cooperativa: {
    id: 'ano3_marca_cooperativa',
    title: 'A Marca do Vale',
    chapterLabel: 'Capítulo IV — Colheita e Decisão · Primavera, Ano 3',
    steps: [
      {
        speaker: 'jeff',
        speakerName: 'Praça da Vila do Rio Claro',
        backdrop: 'village_square',
        text: 'Um banner novo sobre a banca: “Vale do Rio Claro — feito por quem mora aqui”. Queijo, geleia, mel e farinha da cooperativa agora têm marca própria e prateleira na cidade.',
      },
      {
        speaker: 'grandfather',
        speakerName: 'Caderno do Avô — Página 11',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: 'Marina lê a página 11 em voz alta: “Não vendemos só produto: vendemos a história de quem fez. Um dia a cooperativa vai ter marca própria — tomara que você esteja aqui para ver.” Você está.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'Este é o ano da decisão. No fim do inverno, a assembleia avalia os 3 anos: fazenda, amizades, comunidade, museu, segredos e suas escolhas. O diário (aba História) mostra a preparação — capriche!',
      },
    ],
  },

  ano3_oferta_final: {
    id: 'ano3_oferta_final',
    title: 'A Última Proposta da AgroVale',
    chapterLabel: 'Capítulo IV — Colheita e Decisão · Outono, Ano 3',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Varanda da Fazenda',
        backdrop: 'morning_porch',
        text: 'O carro preto volta à porteira, agora com dois representantes e uma pasta mais grossa. A assembleia é daqui a poucas semanas — e a AgroVale quer resolver antes dela.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Representante da AgroVale',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'Última proposta, e é generosa: 20.000 G de sinal agora pela Fazenda Sol Nascente, ou 5.000 G pelo arrendamento parcial da área de plantio. Pense no seu futuro — a assembleia pode não ser tão gentil.',
        choices: [
          {
            label: '“Não vendo. A assembleia que decida — eu confio no vale.”',
            reply: 'A vila inteira ouviu da estrada. Jorge já está ligando para todo mundo: “Ele recusou de novo!” Seja qual for o resultado, você não está sozinho.',
            replySpeaker: 'jeff',
            replyMood: 'happy',
            storyChoice: { kind: 'agrovale_final', value: 'recusar' },
          },
          {
            label: '“Arrendamento parcial: a fazenda continua minha.”',
            reply: 'Negócio fechado: 5.000 G e só a área de plantio entra no arrendamento. A casa, o pomar e as sementes crioulas seguem seus. Equilíbrio, vizinho.',
            replySpeaker: 'thomas',
            replyMood: 'neutral',
            storyChoice: { kind: 'agrovale_final', value: 'negociar' },
          },
          {
            label: '“Aceito a compra. 20.000 G de sinal, fechado.”',
            reply: 'O aperto de mão é rápido e frio. O sinal cai na sua conta, mas a praça fica em silêncio quando o carro levanta poeira na estrada. A assembleia só vai confirmar.',
            replySpeaker: 'thomas',
            replyMood: 'sad',
            storyChoice: { kind: 'agrovale_final', value: 'aceitar' },
          },
        ],
      },
      {
        speaker: 'grandfather',
        speakerName: 'Caderno do Avô — Página 12',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: 'Naquela noite, a última página se solta da contracapa do caderno: “Na assembleia, não defenda só a terra: defenda a feira, a escola, o rio e as sementes. O resto, o vale faz junto.”',
      },
    ],
  },

  final_cooperativa: {
    id: 'final_cooperativa',
    title: 'Epílogo — Triunfo da Cooperativa',
    chapterLabel: 'Assembleia Final · Fim do Ano 3',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Assembleia do Vale do Rio Claro',
        backdrop: 'village_square',
        text: 'Praça cheia, ata lida em voz alta e votação quase unânime: a condição do seu avô foi cumprida com sobra. A Fazenda Sol Nascente é sua — e a cooperativa, com marca própria, é do vale inteiro.',
      },
      {
        speaker: 'grandfather',
        speakerName: 'Voz da Memória',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: '“Você não teve pressa, cuidou da água, da escola e das sementes. Esta terra é sua para sempre, meu neto — e o vale, de todo mundo.”',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'A AgroVale desistiu do vale. Continue vivendo no seu ritmo: ano 4 em diante é jogo livre, com festivais, concursos, segredos e colheitas sem prazo. Parabéns, guardião do Rio Claro!',
      },
    ],
  },

  final_agrovale: {
    id: 'final_agrovale',
    title: 'Epílogo — A AgroVale Compra a Terra',
    chapterLabel: 'Assembleia Final · Fim do Ano 3',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Assembleia do Vale do Rio Claro',
        backdrop: 'village_square',
        text: 'A ata é lida com a praça em silêncio: a venda da Fazenda Sol Nascente para a AgroVale está confirmada. A monocultura avança — mas o contrato guarda sua casa e seu sítio no vale.',
      },
      {
        speaker: 'mary',
        speakerName: 'Marina (Biblioteca)',
        mood: 'sad',
        backdrop: 'village_square',
        text: 'O banco de sementes crioulas fica com você, guardado na biblioteca. Terra se compra e se vende; semente guardada é futuro guardado — seu avô sabia disso melhor que ninguém.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'Você continua morando e plantando no Rio Claro, no seu ritmo, ano 4 em diante. Quem sabe um dia o vento não vira e a fazenda volta para mãos do vale?',
      },
    ],
  },

  final_independente: {
    id: 'final_independente',
    title: 'Epílogo — Independente, do Seu Jeito',
    chapterLabel: 'Assembleia Final · Fim do Ano 3',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Assembleia do Vale do Rio Claro',
        backdrop: 'village_square',
        text: 'Nem triunfo nem venda: a assembleia mantém a Fazenda Sol Nascente com você. A cooperativa segue menor, a AgroVale fica na espreita — mas a terra, a feira e o rio continuam seus.',
      },
      {
        speaker: 'grandfather',
        speakerName: 'Voz da Memória',
        mood: 'happy',
        backdrop: 'sunset_farm',
        text: '“Equilíbrio também é colheita, meu neto. Nem toda vitória faz barulho — algumas só fazem sombra boa para descansar.”',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'Jogo livre daqui em diante: ano 4+, festivais, concursos e segredos sem prazo. E se um dia quiser fortalecer a cooperativa até o triunfo, o vale está aqui.',
      },
    ],
  },

  fainted_clinic: {
    id: 'fainted_clinic',
    title: 'Exaustão no Campo',
    chapterLabel: 'Clínica da Vila do Rio Claro',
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
        speakerName: 'Helena',
        mood: 'sad',
        backdrop: 'clinic_room',
        text: 'Que susto você nos deu! O Nestor encontrou você caído e trouxe correndo para a Clínica. Você dormiu até o amanhecer do dia seguinte.',
      },
      {
        speaker: 'elli',
        speakerName: 'Helena',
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
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'Bom dia! O Verão chegou ao Vale do Rio Claro. O Jorge já abasteceu o Armazém com Tomate, Milho, Melancia e o cobiçado Abacaxi, e a Praia do Rio Claro está radiante!',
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
        speakerName: 'Prefeito Heitor',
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
        text: 'Durante a madrugada, flocos silenciosos cobriram telhados, cercas e campos. O Inverno envolveu todo o Vale do Rio Claro em calma cristalina.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'neutral',
        backdrop: 'morning_porch',
        text: 'No Inverno o campo externo descansa, mas a vila esquenta: tem Festa Junina do Vale no Dia 9, com quadrilha e fogueira! E você pode cultivar a rara Flor de Neve na Estufa, descer a Mina e forjar ferramentas de Mitril!',
      },
    ],
  },

  year_review_1: {
    id: 'year_review_1',
    title: 'Um Ano no Vale do Rio Claro',
    chapterLabel: 'Avaliação do Ano 1 · Pacto do Avô',
    steps: [
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'morning_porch',
        text: 'Parabéns por completar o seu primeiro ano inteiro no Vale do Rio Claro! A Primavera retornou e toda a vila comentou sobre o seu esforço constante.',
      },
      {
        speaker: 'thomas',
        speakerName: 'Prefeito Heitor',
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
        speakerName: 'Prefeito Heitor',
        mood: 'happy',
        backdrop: 'starry_valley',
        text: 'Três anos se passaram desde aquela primeira manhã de primavera... Olhe ao redor: a fazenda do seu avô voltou a ser o coração pulsante do Vale do Rio Claro!',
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
        speakerName: 'Prefeito Heitor',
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
      sender: 'Prefeito Heitor',
      senderId: 'thomas',
      title: 'Bem-vindo à Fazenda do seu Avô!',
      body: 'Olá! Sua fazenda agora conta com 160 canteiros, Bancada Artesanal (tecla G), acesso ao Pomar & Estufa a oeste, Vila do Rio Claro a leste, Bosque & Lago ao norte e Praia ao sul!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_gotz_orchard',
      sender: 'Otávio (Carpinteiro)',
      senderId: 'gotz',
      title: 'Visite o Pomar & Estufa a Oeste!',
      body: 'Ei, jovem fazendeiro! Caminhe pela trilha oeste da sua fazenda para conhecer o Pomar das Colinas. Lá há árvores frutíferas, colmeias de mel e a antiga Estufa de Cristal!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_mary_museum',
      sender: 'Marina (Biblioteca)',
      senderId: 'mary',
      title: 'O Museu do Vale está de portas abertas!',
      body: 'Olá! Eu cuido da Biblioteca & Museu no canto sudoeste da Vila do Rio Claro. Sempre que encontrar gemas, relíquias ou peixes raros, traga para doação e receba recompensas!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_saibara_mine',
      sender: 'Firmino (Ferreiro)',
      senderId: 'saibara',
      title: 'Os 5 Andares da Mina e o Mitril!',
      body: 'Suba pelo Bosque & Lago até a Mina do Vale com sua Enxada. Use a Escada de Profundidade dentro da mina para descer até o 5º andar e achar Mitril!',
      dayReceived: 'Primavera 1, Ano 1',
      read: false,
    },
    {
      id: 'mail_ann_kitchen',
      sender: 'Ana Clara (Pousada)',
      senderId: 'ann',
      title: '26 Receitas na Cozinha da Fazenda!',
      body: 'Oi!! Sabia que agora há 26 receitas deliciosas (duas aprendidas com a vila e a TV), com qualidade de prato (Boa ★ e Obra-prima ★★) para preparar na sua Casa da Fazenda? Também colocamos a TV com Clima, Sorte do Dia e Produto em Alta (+35%)!',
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
  if (world.year >= 3 || world.story.seenCutscenes.includes('year_review_3')) return 4;
  if (world.year >= 2) return 3;
  const flags = world.story.flags ?? {};
  if (
    flags.cooperativa_reaberta ||
    world.season === 'outono' ||
    world.season === 'inverno' ||
    world.totalHarvested >= 15
  ) {
    return 2;
  }
  return 1;
}

/**
 * v0.2.0 — sincroniza flags da história e páginas do caderno do avô a partir
 * do estado do mundo. Idempotente e seguro para saves antigos: só adiciona
 * flags/páginas, nunca remove progresso.
 */
export function syncStoryProgress(world: WorldState): void {
  const story = world.story;
  story.flags = story.flags ?? {};
  story.notebookPages = story.notebookPages ?? [1];
  story.festivalAttendedKeys = story.festivalAttendedKeys ?? [];
  const flags = story.flags;
  const pages = new Set(story.notebookPages);
  const seasonIdx = { primavera: 0, verao: 1, outono: 2, inverno: 3 }[world.season];
  const maxFriend = Math.max(0, ...Object.values(world.villagers).map((v) => v.friendship));
  const festivalsAttended = story.festivalAttendedKeys.length;

  // Arco do ano 1: empresa, cooperativa e sementes
  if (world.year >= 1 && (seasonIdx > 0 || world.day >= 10)) flags.empresa_ofereceu_compra = true;
  if (flags.empresa_ofereceu_compra && (world.totalHarvested >= 10 || festivalsAttended >= 1)) {
    flags.empresa_recusada = true;
  }
  if (
    story.festivalAttendedKeys.some((k) => k.startsWith('feira_cooperativa') || k.startsWith('feira_de_verao')) ||
    world.totalHarvested >= 25
  ) {
    flags.cooperativa_reaberta = true;
  }
  if (flags.cooperativa_reaberta) flags.semente_crioula_milho = true;
  if (pages.size >= 4) flags.banco_sementes_conhecido = true;

  // Páginas do caderno (1..12)
  pages.add(1);
  if (world.totalHarvested >= 5 || seasonIdx > 0 || world.day >= 14) pages.add(2);
  if (world.stats.totalOresMined >= 3 || seasonIdx >= 1 || world.year >= 2) pages.add(3);
  if ((festivalsAttended >= 1 && maxFriend >= 120) || seasonIdx >= 2 || world.year >= 2) pages.add(4);
  if (story.goddessMet || world.stats.zonesVisited.includes('lake')) pages.add(5);
  if (world.stats.zonesVisited.includes('orchard')) pages.add(6);
  if (world.stats.totalArtisanCrafted >= 3 || world.museumDonated.length >= 3) pages.add(7);
  if (story.spouseId || maxFriend >= 300) pages.add(8);
  // v0.6.0: páginas 9–12 amarradas aos arcos dos anos 2 e 3.
  if (world.year >= 2) pages.add(9);
  if (
    world.year > 2 ||
    (world.year === 2 && (seasonIdx > 1 || (world.season === 'verao' && world.day >= 8)))
  ) {
    pages.add(10);
  }
  if (world.year >= 3) pages.add(11);
  if (world.year > 3 || (world.year === 3 && seasonIdx >= 2)) pages.add(12);

  // v0.6.0: flags dos arcos da seca, da escola, da marca e da assembleia.
  const phase = droughtPhase(world);
  if (phase) flags.seca_ano2 = true;
  if (phase === 'chuva_salvadora' || phase === 'recuperacao') flags.seca_superada = true;
  if (world.year >= 2) flags.escola_rural_ameacada = true;
  if (world.year > 2 || (world.year === 2 && seasonIdx >= 2)) flags.escola_rural_salva = true;
  if (world.year >= 3) flags.marca_cooperativa = true;
  if (pages.size >= 12) flags.caderno_completo = true;
  if (flags.caderno_completo && flags.cooperativa_reaberta) {
    flags.banco_sementes_completo = true;
  }

  story.notebookPages = [...pages].sort((a, b) => a - b);
  story.chapter = computeStoryChapter(world);
}

/** Objetivo atual da história, para o diário/HUD mostrar o próximo passo. */
export function getStoryObjective(world: WorldState): { title: string; detail: string } {
  const flags = world.story.flags ?? {};
  const pages = world.story.notebookPages ?? [1];
  if (world.year >= 4 || world.story.evaluation) {
    const ending = world.story.evaluation
      ? ENDING_LABELS[world.story.evaluation.ending].title
      : 'Guardião do Vale do Rio Claro';
    return {
      title: ending,
      detail: `Assembleia realizada${world.story.evaluation ? ` (nota ${world.story.evaluation.total}/100)` : ''}. Jogo livre: continue cultivando, celebrando concursos e completando coleções no seu ritmo.`,
    };
  }
  if (world.year === 3) {
    const prep = assemblyPrep(world);
    const done = prep.filter((item) => item.done).length;
    const next = prep.find((item) => !item.done);
    return {
      title: 'Preparar a assembleia final',
      detail: `Preparação comunitária ${done}/${prep.length} concluída${next ? ` — próximo: ${next.label} (${next.current}/${next.target})` : ' — tudo pronto!'}. Caderno ${pages.length}/12 páginas. A avaliação é no fim do inverno.`,
    };
  }
  if (world.year === 2) {
    const phase = droughtPhase(world);
    if (phase === 'alerta') {
      return {
        title: 'O rio está baixando',
        detail: 'O verão vem sem chuva: guarde sementes, encha o regador e prepare-se para decidir a partilha da água com a cooperativa.',
      };
    }
    if (phase === 'seca' || phase === 'pico') {
      return {
        title: phase === 'pico' ? 'Pico da seca: cuide da água' : 'Seca do ano 2: partilha da água',
        detail:
          'Sem chuva e com o rio baixo, planta sem água perde crescimento no pico. Regue com critério, mantenha a feira cheia e apoie a escola rural.',
      };
    }
    if (phase === 'chuva_salvadora' || phase === 'recuperacao') {
      return {
        title: 'A chuva voltou ao vale',
        detail: 'Rio se recuperando e escola rural salva. Replante, celebre os festivais e prepare o ano 3 da marca da cooperativa.',
      };
    }
    return {
      title: 'Seca e comunidade',
      detail: 'Cuide da água, apoie a escola rural e mantenha a feira da cooperativa cheia durante o ano 2.',
    };
  }
  if (!flags.empresa_ofereceu_compra) {
    return {
      title: 'Criar raízes na Fazenda Sol Nascente',
      detail: 'Limpe o campo, plante as primeiras safras, conheça os moradores e fique de olho no correio.',
    };
  }
  if (!flags.cooperativa_reaberta) {
    return {
      title: 'Reabrir a banca da cooperativa',
      detail: 'Colha e venda produtos, celebre os festivais da praça e prove que o vale produz junto. A AgroVale está observando.',
    };
  }
  return {
    title: 'Banco de sementes crioulas',
    detail: `A cooperativa está de pé e o milho crioulo voltou. Recupere as páginas do caderno do avô (${pages.length}/12) e prepare o vale para o ano 2.`,
  };
}

/** Cutscene de história para a manhã atual, se ainda não vista. */
export function getStoryCutsceneForMorning(world: WorldState): string | null {
  const seen = world.story.seenCutscenes;
  const flags = world.story.flags ?? {};
  // v0.6.0: epílogo pendente tem prioridade na manhã seguinte à assembleia.
  if (flags.avaliacao_pendente && world.story.evaluation) {
    return `final_${world.story.evaluation.ending}`;
  }
  // v0.6.0: arcos dos anos 2 e 3 por data (uma cena por manhã).
  const datedScenes: Array<[boolean, string]> = [
    [world.year === 2 && world.season === 'primavera' && world.day >= 22, 'ano2_seca_alerta'],
    [world.year === 2 && world.season === 'verao' && world.day >= 1, 'ano2_partilha_agua'],
    [world.year === 2 && world.season === 'verao' && world.day >= 26, 'ano2_chuva_salvadora'],
    [world.year === 2 && world.season === 'outono' && world.day >= 5, 'ano2_escola_rural'],
    [world.year === 3 && world.season === 'primavera' && world.day >= 3, 'ano3_marca_cooperativa'],
    [world.year === 3 && world.season === 'outono' && world.day >= 10, 'ano3_oferta_final'],
  ];
  for (const [due, id] of datedScenes) {
    if (due && !seen.includes(id)) return id;
  }
  if (
    world.year === 1 &&
    world.season === 'primavera' &&
    world.day >= 10 &&
    !seen.includes('empresa_proposta')
  ) {
    return 'empresa_proposta';
  }
  if (flags.cooperativa_reaberta && !seen.includes('cooperativa_banca')) {
    return 'cooperativa_banca';
  }
  if (
    flags.banco_sementes_conhecido &&
    seen.includes('cooperativa_banca') &&
    !seen.includes('caderno_sementes')
  ) {
    return 'caderno_sementes';
  }
  return null;
}

export function createMilestoneLetters(world: WorldState): MailLetter[] {
  const existingIds = new Set(world.mailbox.map((m) => m.id));
  const added: MailLetter[] = [];
  const stamp = `${world.season.charAt(0).toUpperCase() + world.season.slice(1)} ${world.day}, Ano ${world.year}`;

  // Anúncio na véspera de cada festival do calendário (v0.2.0)
  for (const festival of FESTIVALS) {
    const eveDay = festival.day - 1;
    if (
      world.season === festival.season &&
      world.day === eveDay &&
      !existingIds.has(`mail_fest_${festival.id}_${world.year}`)
    ) {
      added.push({
        id: `mail_fest_${festival.id}_${world.year}`,
        sender: festival.hostName,
        senderId: festival.hostId,
        title: `Amanhã: ${festival.name}!`,
        body: `${festival.description} Atividade: ${festival.activity}. ${festival.offeringHint} Passe no quadro da praça da Vila do Rio Claro para participar!`,
        dayReceived: stamp,
        read: false,
      });
    }
  }

  const flags = world.story.flags ?? {};
  if (flags.empresa_ofereceu_compra && !existingIds.has('mail_agrovale_proposta')) {
    added.push({
      id: 'mail_agrovale_proposta',
      sender: 'AgroVale S.A.',
      senderId: 'thomas',
      title: 'Proposta de compra — Fazenda Sol Nascente',
      body: 'Prezado(a) proprietário(a), a AgroVale reitera o interesse na sua área para expansão de monocultura, com pagamento à vista acima do mercado. Lembramos que a condição registrada pela cooperativa vence ao fim do ano 3. Pense com calma.',
      dayReceived: stamp,
      read: false,
    });
  }

  if (flags.cooperativa_reaberta && !existingIds.has('mail_cooperativa_banca')) {
    added.push({
      id: 'mail_cooperativa_banca',
      sender: 'Jorge (Armazém)',
      senderId: 'jeff',
      title: 'A banca da cooperativa reabriu!',
      body: 'Vizinho, a banca da cooperativa voltou para a praça e o milho crioulo do seu avô já está circulando entre as famílias. Cada feira e festival daqui para frente conta para a assembleia do ano 3. Obrigado por não vender a fazenda!',
      dayReceived: stamp,
      read: false,
    });
  }

  const pages = world.story.notebookPages ?? [1];
  if (pages.length >= 4 && !existingIds.has('mail_marina_caderno')) {
    added.push({
      id: 'mail_marina_caderno',
      sender: 'Marina (Biblioteca)',
      senderId: 'mary',
      title: 'As páginas do caderno do seu avô',
      body: `Você já recuperou ${pages.length} das 12 páginas do caderno de campo! As primeiras contam a fundação da cooperativa e o banco de sementes crioulas. Passe na biblioteca quando quiser reler — o diário da casa guarda todas.`,
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.totalHarvested >= 10 && !existingIds.has('mail_zack_harvest')) {
    added.push({
      id: 'mail_zack_harvest',
      sender: 'Nestor',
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
      sender: 'Firmino (Ferreiro)',
      senderId: 'saibara',
      title: 'Ótimos minérios da Mina!',
      body: 'Soube que você já extraiu vários minérios na Mina do Vale! Assim que sua Enxada ou Regador atingir 100% de EXP, venha na minha Forja na Vila do Rio Claro!',
      dayReceived: stamp,
      read: false,
    });
  }

  if (world.stats.totalArtisanCrafted >= 3 && !existingIds.has('mail_gotz_artisan')) {
    added.push({
      id: 'mail_gotz_artisan',
      sender: 'Otávio (Carpinteiro)',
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
      sender: 'Marina (Biblioteca)',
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
      sender: 'Flora',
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
      sender: 'Prefeito Heitor',
      senderId: 'thomas',
      title: 'Felicidades aos Recém-Casados!',
      body: 'A cerimônia da Aliança do Vale foi a mais emocionante dos últimos 20 anos na Vila do Rio Claro! Desejo que a Fazenda Sol Nascente seja sempre repleta de amor, paz e grandes colheitas!',
      dayReceived: stamp,
      read: false,
    });
  }

  // v0.6.0: cartas dos arcos dos anos 2 e 3
  const phase = droughtPhase(world);
  if (phase === 'alerta' && !existingIds.has('mail_seca_alerta')) {
    added.push({
      id: 'mail_seca_alerta',
      sender: 'Cooperativa do Rio Claro',
      senderId: 'jeff',
      title: 'Alerta de seca — verão do ano 2',
      body: 'Vizinho, o rio baixou abaixo da marca antiga e a previsão é de verão sem chuva. No primeiro dia do verão a cooperativa decide a partilha da água: rodízio, prioridade ou mutirão da nascente. Pense com carinho — a escolha ecoa até a assembleia.',
      dayReceived: stamp,
      read: false,
    });
  }
  if (phase === 'pico' && !existingIds.has('mail_seca_pico')) {
    added.push({
      id: 'mail_seca_pico',
      sender: 'Clara (Botânica do Lago)',
      senderId: 'goddess',
      title: 'O rio virou fio — cuide das plantas',
      body: 'Estamos no pico da seca: planta que passa o dia sem água perde crescimento, e o poço rende menos sem rodízio ou mutirão. A página 10 do caderno do seu avô está perto da margem baixa do lago. A chuva vem no dia 26 — aguenta firme!',
      dayReceived: stamp,
      read: false,
    });
  }
  if (flags.escola_rural_salva && !existingIds.has('mail_escola_salva')) {
    added.push({
      id: 'mail_escola_salva',
      sender: 'Marina (Biblioteca)',
      senderId: 'mary',
      title: 'A escola rural fica!',
      body: 'Conseguimos: o município voltou atrás e a escola rural continua aberta, com professor novo vindo da cidade de volta para casa. A página 9 do caderno do seu avô virou cartaz na parede. Obrigada por segurar essa com a vila!',
      dayReceived: stamp,
      read: false,
    });
  }
  if (flags.marca_cooperativa && !existingIds.has('mail_marca_cooperativa')) {
    added.push({
      id: 'mail_marca_cooperativa',
      sender: 'Jorge (Armazém)',
      senderId: 'jeff',
      title: 'Nasceu a marca Vale do Rio Claro!',
      body: 'Queijo, geleia, mel e farinha com a nossa marca já estão na cidade! Este é o ano da assembleia: fazenda, amizades, comunidade, museu, segredos e escolhas contam. O diário (aba História) mostra sua preparação.',
      dayReceived: stamp,
      read: false,
    });
  }
  if (
    world.year === 3 &&
    world.season === 'inverno' &&
    world.day >= 25 &&
    !existingIds.has('mail_assembleia_vespera')
  ) {
    added.push({
      id: 'mail_assembleia_vespera',
      sender: 'Prefeito Heitor',
      senderId: 'thomas',
      title: 'A assembleia é no fim do inverno',
      body: 'Faltam poucos dias para a assembleia que decide o destino da Fazenda Sol Nascente. Confira a preparação no diário, celebre a Noite das Histórias e durma tranquilo: o vale viu seu trabalho nestes 3 anos.',
      dayReceived: stamp,
      read: false,
    });
  }
  if (world.story.evaluation && !existingIds.has('mail_avaliacao_final')) {
    const ev = world.story.evaluation;
    added.push({
      id: 'mail_avaliacao_final',
      sender: 'Cooperativa do Rio Claro',
      senderId: 'thomas',
      title: `Ata da assembleia — nota ${ev.total}/100`,
      body: `${ENDING_LABELS[ev.ending].epilogue} Critérios: fazenda ${ev.farm}, relacionamentos ${ev.relationships}, comunidade ${ev.community}, segredos/museu ${ev.secretsMuseum}, escolhas ${ev.storyChoices}.`,
      dayReceived: stamp,
      read: false,
    });
  }

  return added;
}
