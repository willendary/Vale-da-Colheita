import type {
  ChildStage,
  CutsceneBackdrop,
  CutsceneDef,
  Season,
  VillagerId,
  WorldState,
} from './types';

/**
 * v0.4.0 — Relacionamentos e família.
 *
 * - 5 pretendentes (Flora, Helena, Camila, Ana Clara e Marina), cada uma com
 *   evento de coração nos 5 níveis (60/150/260/380/500 de amizade).
 * - Namoro com o Buquê do Vale (3 corações), casamento com a Aliança do Vale
 *   (5 corações, já namorando), cônjuge com rotina e ajuda na fazenda.
 * - Filho que chega depois do casamento com a casa ampliada e cresce em
 *   estágios: bebê → engatinhando → primeiros passos → criança.
 * - Arcos de amizade dos moradores não românticos (evento aos 3 corações).
 *
 * Tudo em campos opcionais do save (`story.datingId`, `story.weddingDate`,
 * `story.child`...): saves antigos continuam válidos, inclusive casados.
 */

export const ROMANCEABLE: VillagerId[] = ['popuri', 'elli', 'karen', 'ann', 'mary'];

export const HEART_THRESHOLDS = [60, 150, 260, 380, 500];

export function isRomanceable(vid: VillagerId): boolean {
  return ROMANCEABLE.includes(vid);
}

export function heartEventId(vid: VillagerId, level: number): string {
  return `heart_${vid}_${level}`;
}

export function friendshipEventId(vid: VillagerId): string {
  return `friend_${vid}_1`;
}

/** Próximo evento de coração/amizade disponível ao conversar, se houver. */
export function nextRelationshipEvent(world: WorldState, vid: VillagerId): string | null {
  const friendship = world.villagers[vid].friendship;
  if (isRomanceable(vid)) {
    for (let level = 1; level <= 5; level++) {
      const id = heartEventId(vid, level);
      if (friendship >= HEART_THRESHOLDS[level - 1] && !world.story.seenCutscenes.includes(id)) {
        return id;
      }
    }
    return null;
  }
  const id = friendshipEventId(vid);
  if (friendship >= 260 && !world.story.seenCutscenes.includes(id)) return id;
  return null;
}

export const CHILD_STAGE_LABELS: Record<ChildStage, string> = {
  bebe: 'bebê de colo',
  engatinhando: 'engatinhando pela casa',
  andando: 'dando os primeiros passos',
  crianca: 'criança curiosa do vale',
};

export function childStageForAge(ageDays: number): ChildStage {
  if (ageDays < 30) return 'bebe';
  if (ageDays < 60) return 'engatinhando';
  if (ageDays < 120) return 'andando';
  return 'crianca';
}

/** Onde a criança está agora (casa de manhã/noite, quintal de dia quando maior). */
export function getChildLocation(
  world: WorldState
): { interior: 'casa_fazenda' | null; zone: 'farm'; x: number; y: number; activity: string } | null {
  const child = world.story.child;
  if (!child) return null;
  const stage = childStageForAge(child.ageDays);
  const daytime = world.minutes >= 540 && world.minutes < 1080;
  if (stage === 'crianca' && daytime && world.weather !== 'chuvoso' && world.weather !== 'nevando') {
    return { interior: null, zone: 'farm', x: 8.2, y: 6.2, activity: 'brincando no quintal da fazenda' };
  }
  const spot =
    stage === 'bebe'
      ? { x: 4, y: 4 }
      : stage === 'engatinhando'
        ? { x: 6, y: 6 }
        : stage === 'andando'
          ? { x: 8, y: 6 }
          : { x: 5, y: 6 };
  return {
    interior: 'casa_fazenda',
    zone: 'farm',
    x: spot.x,
    y: spot.y,
    activity: CHILD_STAGE_LABELS[stage],
  };
}

export function childDialogue(world: WorldState): string {
  const child = world.story.child;
  if (!child) return '';
  const stage = childStageForAge(child.ageDays);
  const lines: Record<ChildStage, string[]> = {
    bebe: [
      `${child.name} dorme tranquila no berço, com a mãozinha fechada. Que paz.`,
      `${child.name} abre os olhinhos e sorri para você. O coração aperta de alegria.`,
    ],
    engatinhando: [
      `${child.name} engatinha até você rindo e tenta subir na sua perna!`,
      `${child.name} descobriu a panela da cozinha e faz um show de tambor.`,
    ],
    andando: [
      `${child.name} dá três passinhos cambaleantes até você e cai rindo no tapete.`,
      `“Pá... pá!” — ${child.name} aponta para o quintal, querendo passear.`,
    ],
    crianca: [
      `${child.name}: “Hoje eu ajudei a regar as plantinhas! Amanhã quero ver as galinhas!”`,
      `${child.name}: “Quando eu crescer, vou cuidar da fazenda igual a você e ao vovô do caderno!”`,
      `${child.name} desenhou a família na varanda e colou na geladeira. Ficou lindo.`,
    ],
  };
  const list = lines[stage];
  return list[(world.day - 1) % list.length];
}

export function spouseDialogue(world: WorldState, spouseName: string): string {
  const child = world.story.child;
  if (child) {
    const stage = childStageForAge(child.ageDays);
    if (stage === 'bebe') return `${spouseName} embala ${child.name} com carinho: “Ela tem o seu sorriso, sabia? Nossa maior colheita.”`;
    if (stage === 'engatinhando') return `${spouseName} ri: “${child.name} engatinhou até a porta hoje! Daqui a pouco ninguém segura.”`;
    if (stage === 'andando') return `${spouseName}: “${child.name} deu os primeiros passinhos no tapete. Chorei igual criança, confesso.”`;
    return `${spouseName}: “${child.name} quer ajudar na feira da cooperativa. Nossa família é o coração deste vale.”`;
  }
  if (world.story.childExpectedDays !== null && world.story.childExpectedDays !== undefined) {
    return `${spouseName} sorri com a mão na barriga: “Faltam poucos dias para conhecermos nossa filha. O quartinho já está pronto.”`;
  }
  const seasonLines: Record<Season, string> = {
    primavera: 'As flores da varanda abriram! Preparei café e deixei a casa cheirando a bolo.',
    verao: 'Calorão hoje! Deixei suco gelado na geladeira e reguei a horta cedinho.',
    outono: 'A colheita está linda. Separei as melhores frutas para a feira da cooperativa.',
    inverno: 'Frio lá fora, chimarrão aqui dentro. A casa fica tão aconchegante com você.',
  };
  return `${spouseName}: “${seasonLines[world.season]} Que alegria dividir a vida com você na ${world.farmName}!”`;
}

// ---------------------------------------------------------------------------
// Eventos de coração (níveis 2–5 + Marina completa) e arcos de amizade
// ---------------------------------------------------------------------------

interface EventSeed {
  vid: VillagerId;
  name: string;
  level: number;
  title: string;
  backdrop: CutsceneBackdrop;
  opening: string;
  question: string;
  goodLabel: string;
  goodReply: string;
  kindLabel: string;
  kindReply: string;
}

const HEART_SEEDS: EventSeed[] = [
  // Flora (popuri) — nível 1 já existe em story.ts
  { vid: 'popuri', name: 'Flora', level: 2, title: 'Chuva no Galinheiro', backdrop: 'village_square',
    opening: 'A chuva pegou a gente de surpresa e as galinhas estão todas arrepiadas no galinheiro!',
    question: 'Você me ajuda a fechar as janelinhas antes que molhe a ração?',
    goodLabel: 'Fechar tudo rapidinho e secar as pintinhas com um pano',
    goodReply: 'Prontinho! Olha como elas se acalmaram com você por perto... Obrigada, de verdade.',
    kindLabel: 'Segurar o guarda-chuva para a Flora trabalhar seca',
    kindReply: 'Haha, você ficou todo molhado por mim! Vou te dever um chocolate quente.' },
  { vid: 'popuri', name: 'Flora', level: 3, title: 'A Banca de Ovos da Feira', backdrop: 'village_square',
    opening: 'Montei minha primeira banca na feira da cooperativa! Ovos caipiras, flores e geleia da vovó.',
    question: 'Estou nervosa... será que o pessoal vai gostar?',
    goodLabel: 'Ajudar a arrumar a banca e chamar os vizinhos',
    goodReply: 'Vendeu tudo! Você acredita? Com você do lado, eu sinto que consigo qualquer coisa.',
    kindLabel: 'Comprar a primeira dúzia para dar sorte',
    kindReply: 'O primeiro cliente é o mais importante! Guardei a caixinha de lembrança.' },
  { vid: 'popuri', name: 'Flora', level: 4, title: 'O Sonho da Granja do Vale', backdrop: 'sunset_farm',
    opening: 'Sabe o meu sonho? Uma granja comunitária aqui no vale, para ninguém precisar ir embora da vila.',
    question: 'Você acha que é sonho bobo?',
    goodLabel: '“É o sonho mais bonito que já ouvi. Conte comigo.”',
    goodReply: 'Você... sempre acredita em mim. É por isso que meu coração dispara quando você chega.',
    kindLabel: '“Com a cooperativa de pé, esse sonho está perto.”',
    kindReply: 'Perto mesmo! E quero você do meu lado quando acontecer.' },
  { vid: 'popuri', name: 'Flora', level: 5, title: 'Pôr do Sol na Varanda', backdrop: 'morning_porch',
    opening: 'Fica mais um pouquinho? O pôr do sol da sua varanda é o mais bonito do vale inteiro.',
    question: 'Eu... queria te dizer uma coisa faz tempo. Meu lugar favorito é onde você está.',
    goodLabel: '“O meu também, Flora. Desde o primeiro dia.”',
    goodReply: 'Então tá combinado: a gente constrói essa vida juntinhos, tá? Promete?',
    kindLabel: 'Segurar a mão dela em silêncio, vendo o sol se pôr',
    kindReply: 'Não precisa dizer nada. Seu coração já respondeu por você.' },

  // Helena (elli)
  { vid: 'elli', name: 'Helena', level: 2, title: 'Plantão até Tarde', backdrop: 'clinic_room',
    opening: 'Hoje a clínica lotou: gripe na vila inteira. Estou exausta, mas ninguém ficou sem atendimento.',
    question: 'Você sempre aparece quando eu mais preciso de uma pausa...',
    goodLabel: 'Preparar um chá de ervas e arrumar a sala de espera',
    goodReply: 'Você cuida de quem cuida de todo mundo. Isso é raro, sabia?',
    kindLabel: '“Descansa, Helena. A vila precisa de você bem.”',
    kindReply: 'Prometo descansar. Obrigada por se preocupar comigo de verdade.' },
  { vid: 'elli', name: 'Helena', level: 3, title: 'A Horta Medicinal', backdrop: 'orchard_hills',
    opening: 'Estou plantando uma horta medicinal atrás da clínica: erva-cidreira, hortelã, camomila...',
    question: 'Quer plantar a primeira muda comigo? Dizem que traz sorte.',
    goodLabel: 'Plantar a muda e regar com cuidado',
    goodReply: 'Pronto! Toda vez que eu colher essas ervas, vou lembrar deste momento.',
    kindLabel: 'Trazer adubo da fazenda para a horta nascer forte',
    kindReply: 'Você pensa em tudo! Essa horta vai cuidar da vila inteira.' },
  { vid: 'elli', name: 'Helena', level: 4, title: 'Clínica Móvel do Vale', backdrop: 'village_square',
    opening: 'Meu projeto: uma clínica móvel para atender as fazendas longe da vila. A cooperativa adorou a ideia!',
    question: 'Mas confesso que dá medo de não dar conta de tudo...',
    goodLabel: '“Você dá conta. E eu vou estar do seu lado.”',
    goodReply: 'Com você acreditando assim, eu encaro qualquer estrada de terra.',
    kindLabel: 'Ajudar a montar a lista de visitas das fazendas',
    kindReply: 'Você é meu porto seguro. Obrigada por transformar medo em plano.' },
  { vid: 'elli', name: 'Helena', level: 5, title: 'Receita para Dois Corações', backdrop: 'clinic_room',
    opening: 'Fiz seu exame de rotina e está tudo ótimo. Só um sintoma eu não consigo explicar...',
    question: 'Meu coração acelera toda vez que você entra por aquela porta. Tem remédio para isso?',
    goodLabel: '“Tem: ficar juntinhos para sempre.”',
    goodReply: 'Então está receitado! Dose diária, para o resto da vida.',
    kindLabel: 'Sorrir e segurar a mão dela',
    kindReply: 'Diagnóstico confirmado. E eu não quero cura nenhuma.' },

  // Camila (karen)
  { vid: 'karen', name: 'Camila', level: 2, title: 'Mapa das Trilhas Secretas', backdrop: 'goddess_lake',
    opening: 'Desenhei um mapa das trilhas que só eu conheço: cachoeira escondida, mirante, o lago espelhado...',
    question: 'Topa explorar comigo no próximo dia de folga?',
    goodLabel: '“Topo! Levo o lanche e a câmera.”',
    goodReply: 'Fechado! Você é a melhor companhia de aventura que já tive.',
    kindLabel: '“Só se você me ensinar a ler o mapa.”',
    kindReply: 'Haha, trato feito. Primeira lição: seguir o coração... digo, a trilha!' },
  { vid: 'karen', name: 'Camila', level: 3, title: 'Chuva na Cabana do Lago', backdrop: 'goddess_lake',
    opening: 'A chuva nos prendeu na cabaninha do lago. Ainda bem que trouxe chimarrão e biscoitos.',
    question: 'Engraçado... eu que sempre quis fugir daqui, agora não quero que a chuva pare.',
    goodLabel: '“Então vamos aproveitar cada gota.”',
    goodReply: 'Você transformou esse vale no meu lugar favorito do mundo.',
    kindLabel: 'Contar histórias até a chuva passar',
    kindReply: 'Sua voz acalma mais que o barulho da chuva no telhado.' },
  { vid: 'karen', name: 'Camila', level: 4, title: 'A Carta da Cidade', backdrop: 'sunset_farm',
    opening: 'Recebi uma proposta de emprego na cidade. Salário bom, vida corrida... tudo que eu dizia querer.',
    question: 'Por que meu coração está pesado em vez de feliz?',
    goodLabel: '“Porque suas raízes já estão aqui, Camila.”',
    goodReply: 'Você me conhece melhor que eu mesma. Vou recusar — meu lugar é o vale.',
    kindLabel: '“Decida pelo coração, não pelo salário.”',
    kindReply: 'Decidi. E meu coração apontou para cá... para você.' },
  { vid: 'karen', name: 'Camila', level: 5, title: 'Raízes no Rio Claro', backdrop: 'starry_valley',
    opening: 'Olha esse céu! Viajei muito, mas nunca vi estrelas como as daqui.',
    question: 'Acho que finalmente entendi: casa não é um lugar. É uma pessoa.',
    goodLabel: '“Então fica. Constrói essa casa comigo.”',
    goodReply: 'Fico. Para sempre, se você deixar.',
    kindLabel: 'Abraçar em silêncio sob as estrelas',
    kindReply: 'Pronto. Agora sim, estou em casa.' },

  // Ana Clara (ann)
  { vid: 'ann', name: 'Ana Clara', level: 2, title: 'Receita da Vovó', backdrop: 'village_square',
    opening: 'Achei o caderno de receitas da minha avó! Tem um bolo de milho que perfumava a rua inteira.',
    question: 'Quer ser meu provador oficial enquanto eu testo a receita?',
    goodLabel: '“Aceito o cargo com honra e apetite!”',
    goodReply: 'Haha! Sabia que podia contar com você. Primeira fatia é sua.',
    kindLabel: 'Ajudar a separar os ingredientes da fazenda',
    kindReply: 'Com ingrediente da sua fazenda, o bolo fica ainda mais especial.' },
  { vid: 'ann', name: 'Ana Clara', level: 3, title: 'Pousada Lotada no Festival', backdrop: 'village_square',
    opening: 'A pousada lotou no festival e a cozinha está uma correria! Preciso de mais duas mãos!',
    question: 'Você topa vestir o avental e me salvar?',
    goodLabel: 'Vestir o avental e comandar as panelas junto',
    goodReply: 'A gente forma uma dupla perfeita na cozinha... e fora dela também.',
    kindLabel: 'Servir as mesas e encantar os hóspedes',
    kindReply: 'Os hóspedes adoraram você! Volte sempre, meu ajudante favorito.' },
  { vid: 'ann', name: 'Ana Clara', level: 4, title: 'Cardápio do Vale', backdrop: 'orchard_hills',
    opening: 'Meu sonho: um cardápio só com produtos do vale — sua colheita, o mel do pomar, o queijo artesanal...',
    question: 'A pousada viraria vitrine da cooperativa. O que você acha?',
    goodLabel: '“Acho genial. Minha fazenda entra de parceira.”',
    goodReply: 'Parceiros na cozinha e na vida, então? Gostei disso.',
    kindLabel: 'Sugerir pratos com as frutas do pomar',
    kindReply: 'Você sempre tempera minhas ideias com carinho. Obrigada!' },
  { vid: 'ann', name: 'Ana Clara', level: 5, title: 'Jantar para Dois', backdrop: 'morning_porch',
    opening: 'Hoje fechei a pousada mais cedo e cozinhei só para nós dois. Sem hóspedes, sem correria.',
    question: 'Queria que todas as noites fossem assim: mesa posta e você do outro lado.',
    goodLabel: '“Podem ser. Casa comigo um dia?”',
    goodReply: 'Um dia não... quando você quiser. Meu coração já disse sim.',
    kindLabel: 'Brindar com suco de laranja ao futuro',
    kindReply: 'Ao futuro — e a nós dois nele.' },

  // Marina (mary) — pretendente nova na v0.4.0
  { vid: 'mary', name: 'Marina', level: 1, title: 'O Livro Esquecido', backdrop: 'village_square',
    opening: 'Você chegou bem na hora! Achei um livro de receitas antigas escondido atrás da estante.',
    question: 'Tem anotações à mão nas margens... parece letra do seu avô!',
    goodLabel: 'Ler as anotações junto com ela, página por página',
    goodReply: 'Olha só: “para quem cuidar do vale com amor”. Seu avô era um poeta.',
    kindLabel: '“Guarda no museu, Marina. É um tesouro.”',
    kindReply: 'Tesouro mesmo. E você é a pessoa certa para cuidar dele comigo.' },
  { vid: 'mary', name: 'Marina', level: 2, title: 'Arquivo da Vila', backdrop: 'village_square',
    opening: 'Estou organizando o arquivo da vila: fotos, cartas e atas da cooperativa desde a fundação.',
    question: 'Quer ver a foto da primeira feira do vale? Seu avô está bem no meio!',
    goodLabel: 'Olhar cada foto e ouvir cada história',
    goodReply: 'Você escuta como ninguém. A história do vale ganha vida com você.',
    kindLabel: 'Ajudar a catalogar as caixas do arquivo',
    kindReply: 'Com sua ajuda, o arquivo finalmente vai sair do papel. Obrigada!' },
  { vid: 'mary', name: 'Marina', level: 3, title: 'Noite de Leitura', backdrop: 'starry_valley',
    opening: 'A biblioteca vai abrir à noite para leitura sob as estrelas. Trouxe cobertores e chá de mel.',
    question: 'Senta aqui do meu lado? Guardei o melhor lugar para você.',
    goodLabel: 'Sentar juntinho e dividir o cobertor',
    goodReply: 'Entre livros e estrelas, esse é meu capítulo favorito.',
    kindLabel: 'Ler um trecho em voz alta para ela',
    kindReply: 'Sua voz... eu poderia ouvir você lendo a lista telefônica.' },
  { vid: 'mary', name: 'Marina', level: 4, title: 'Exposição do Caderno', backdrop: 'village_square',
    opening: 'Quero montar uma exposição no museu com o caderno do seu avô e as sementes crioulas.',
    question: 'A vila inteira precisa conhecer essa história. Você me ajuda?',
    goodLabel: '“Ajudo. O caderno merece ser celebrado.”',
    goodReply: 'Juntos, a gente guarda a memória do vale para as próximas gerações.',
    kindLabel: 'Emprestar as páginas já recuperadas para a vitrine',
    kindReply: 'Prometo cuidar delas como tesouro. Como cuido de você.' },
  { vid: 'mary', name: 'Marina', level: 5, title: 'A Última Página', backdrop: 'starry_valley',
    opening: 'Escrevi uma história sobre um fazendeiro que salvou um vale... e o coração de uma bibliotecária.',
    question: 'Falta só a última página. Como você acha que ela termina?',
    goodLabel: '“Com os dois construindo uma vida juntos.”',
    goodReply: 'Era exatamente o final que eu sonhava escrever.',
    kindLabel: '“Com um ‘felizes para sempre’ bem merecido.”',
    kindReply: 'Então vamos escrever esse final juntos, um dia de cada vez.' },
];

const FRIEND_SEEDS: EventSeed[] = [
  { vid: 'jeff', name: 'Jorge', level: 1, title: 'O Caderno de Fiado', backdrop: 'village_square',
    opening: 'Olha meu caderno de fiado: metade da vila já comprou fiado aqui em época difícil.',
    question: 'Nunca cobrei ninguém na marra. Confiança vale mais que ouro, não acha?',
    goodLabel: '“É por isso que o armazém é o coração da vila.”',
    goodReply: 'Você entende, rapaz. Cliente assim vira família.',
    kindLabel: 'Ajudar a organizar as prateleiras do armazém',
    kindReply: 'Obrigado! Passa aqui sempre que precisar, a casa é sua.' },
  { vid: 'zack', name: 'Nestor', level: 1, title: 'Histórias da Estrada', backdrop: 'sunny_beach',
    opening: 'Já rodei esse país inteiro coletando encomendas, mas nenhum lugar tem o cheiro do Rio Claro.',
    question: 'Quer ouvir a história da maior entrega que já fiz?',
    goodLabel: 'Sentar e ouvir a história inteira',
    goodReply: 'Haha! Você é dos poucos que escuta até o fim. Valeu, amigo.',
    kindLabel: 'Ajudar a carregar as caixas da coleta',
    kindReply: 'Força e coração grande. A fazenda está em boas mãos.' },
  { vid: 'saibara', name: 'Firmino', level: 1, title: 'A Primeira Ferramenta', backdrop: 'village_square',
    opening: 'Guardei a primeira enxada que forjei, aos 14 anos. Torta, mas honesta.',
    question: 'Ferramenta boa é igual amizade: cuida todo dia, dura a vida toda.',
    goodLabel: '“Aprendi isso com o senhor, mestre.”',
    goodReply: 'Mestre nada... pode me chamar de amigo, que já está bom.',
    kindLabel: 'Ajudar a acender a fornalha da manhã',
    kindReply: 'Bom braço! Se um dia quiser aprender o ofício, a forja é sua.' },
  { vid: 'kai', name: 'Caio', level: 1, title: 'Segredo do Tempero', backdrop: 'sunny_beach',
    opening: 'Vou te contar o segredo do meu peixe grelhado: ervas do lago e paciência.',
    question: 'Mas não espalha, hein? Só conto para amigo de verdade.',
    goodLabel: '“Segredo guardado a sete chaves.”',
    goodReply: 'Sabia que podia confiar. Próximo peixe é por minha conta!',
    kindLabel: 'Provar e tentar adivinhar os ingredientes',
    kindReply: 'Quase! Você tem paladar de chef, meu amigo.' },
  { vid: 'gotz', name: 'Otávio', level: 1, title: 'A Cabana do Avô', backdrop: 'orchard_hills',
    opening: 'Fui eu que ajudei seu avô a levantar a varanda da fazenda, sabia? Madeira boa, daquelas que duram.',
    question: 'Ele falava de você com um orgulho danado...',
    goodLabel: '“Quero honrar o trabalho de vocês dois.”',
    goodReply: 'E está honrando, pode acreditar. Ele ficaria feliz.',
    kindLabel: 'Ajudar a serrar tábuas para a próxima obra',
    kindReply: 'Bom ritmo! Com você, a carpintaria rende o dobro.' },
];

function seedToCutscene(seed: EventSeed, kind: 'heart' | 'friend'): CutsceneDef {
  const id = kind === 'heart' ? heartEventId(seed.vid, seed.level) : friendshipEventId(seed.vid);
  return {
    id,
    title: seed.title,
    chapterLabel:
      kind === 'heart'
        ? `Evento de Coração ${seed.level} · ${seed.name}`
        : `Arco de Amizade · ${seed.name}`,
    steps: [
      {
        speaker: seed.vid,
        speakerName: seed.name,
        mood: 'happy',
        backdrop: seed.backdrop,
        text: seed.opening,
      },
      {
        speaker: seed.vid,
        speakerName: seed.name,
        mood: kind === 'heart' && seed.level >= 4 ? 'blush' : 'happy',
        backdrop: seed.backdrop,
        text: seed.question,
        choices: [
          {
            label: seed.goodLabel,
            reply: seed.goodReply,
            replySpeaker: seed.vid,
            replyMood: 'blush',
            friendshipBonus: { villagerId: seed.vid, amount: 30 },
          },
          {
            label: seed.kindLabel,
            reply: seed.kindReply,
            replySpeaker: seed.vid,
            replyMood: 'happy',
            friendshipBonus: { villagerId: seed.vid, amount: 20 },
          },
        ],
      },
    ],
  };
}

export const RELATIONSHIP_CUTSCENES: Record<string, CutsceneDef> = Object.fromEntries([
  ...HEART_SEEDS.map((s) => {
    const cs = seedToCutscene(s, 'heart');
    return [cs.id, cs] as const;
  }),
  ...FRIEND_SEEDS.map((s) => {
    const cs = seedToCutscene(s, 'friend');
    return [cs.id, cs] as const;
  }),
  [
    'dating_start',
    {
      id: 'dating_start',
      title: 'Um Buquê do Vale',
      chapterLabel: 'Namoro · Vale do Rio Claro',
      steps: [
        {
          speaker: 'thomas',
          speakerName: 'Flores ao Vento',
          backdrop: 'village_square',
          text: 'Você entrega o Buquê do Vale, com flores colhidas nas quatro estações. O vale inteiro parece prender a respiração...',
        },
        {
          speaker: 'thomas',
          speakerName: 'Um Novo Começo',
          mood: 'happy',
          backdrop: 'sunset_farm',
          text: 'O sorriso que você recebe de volta vale mais que qualquer colheita. Vocês estão namorando! Continue cultivando esse amor: conversas, presentes e, quem sabe um dia, a Aliança do Vale.',
        },
      ],
    } satisfies CutsceneDef,
  ] as const,
  [
    'family_child_arrival',
    {
      id: 'family_child_arrival',
      title: 'Bem-vinda, Lia!',
      chapterLabel: 'Família · Casa da Fazenda',
      steps: [
        {
          speaker: 'thomas',
          speakerName: 'Uma Nova Vida no Vale',
          mood: 'happy',
          backdrop: 'morning_porch',
          text: 'Numa manhã dourada, a Casa da Fazenda amanheceu com um choro novinho e o coração transbordando: nasceu Lia, filha do vale!',
        },
        {
          speaker: 'thomas',
          speakerName: 'Família do Rio Claro',
          mood: 'happy',
          backdrop: 'sunset_farm',
          text: 'A vila inteira mandou flores, bolos e bênçãos. Lia vai crescer entre a lavoura, os animais e as histórias do caderno do bisavô. Visite-a em casa todos os dias!',
        },
      ],
    } satisfies CutsceneDef,
  ] as const,
]);
