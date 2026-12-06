import type { ItemId, Season, Weather, WorldState } from './types';

export interface SecretDef {
  id: string;
  title: string;
  category: 'lenda' | 'easter_egg' | 'natureza' | 'exploracao';
  badge: string;
  hint: string;
  lore: string;
  rewardDesc: string;
  rewardGold: number;
  rewardItems?: Array<{ itemId: ItemId; qty: number }>;
  restoreFullStamina?: boolean;
  spriteBonus?: boolean;
}

export const SECRETS: SecretDef[] = [
  {
    id: 'kappa_lake',
    title: 'O Kappa do Lago da Montanha',
    category: 'lenda',
    badge: 'Lenda Clássica',
    hint: 'Jogue uma colheita ou erva verde na água do Lago da Montanha, ou pesque lá durante a chuva...',
    lore: 'Entre bolhas esmeraldas, o lendário Kappa ergueu seu pratinho d’água na cabeça, piscou para você e deixou um tesouro ancestral na margem — exatamente como nos contos antigos do Vale Mineral!',
    rewardDesc: '+600 G, Energia 100% e Música Secreta do Kappa na Vitrola',
    rewardGold: 600,
    restoreFullStamina: true,
  },
  {
    id: 'grandfather_clock_0444',
    title: 'Transmissão Misteriosa das 16:44',
    category: 'easter_egg',
    badge: 'Homenagem PS1',
    hint: 'Sintonize o Canal Misterioso na TV da Casa às 16:44 — ou insista nos botões do controle remoto da TV 4 vezes...',
    lore: 'Por um segundo a tela chuviscou e mostrou a mensagem secreta deixada pelo seu Avô: “Quem escuta o vento e cuida da terra nunca está sozinho. Que o vale lhe traga paz.”',
    rewardDesc: '+350 G e 1x Relíquia do Vale',
    rewardGold: 350,
    rewardItems: [{ itemId: 'reliquia_vale', qty: 1 }],
  },
  {
    id: 'chimney_treasure',
    title: 'Cofre Oculto no Poço do Avô',
    category: 'exploracao',
    badge: 'Tesouro Rural',
    hint: 'Inspecione e encha o regador no Poço da Fazenda repetidamente (3 vezes) para ouvir algo metálico lá embaixo...',
    lore: 'Preso numa pedra solta dentro do poço antigo, você pescou a caixinha de ferramentas dourada que o avô escondeu para quando a nova safra começasse!',
    rewardDesc: '1x Barra de Ouro + 3x Adubo Orgânico',
    rewardGold: 0,
    rewardItems: [
      { itemId: 'barra_ouro', qty: 1 },
      { itemId: 'adubo', qty: 3 },
    ],
  },
  {
    id: 'konami_code',
    title: 'Código Secreto dos Fazendeiros',
    category: 'easter_egg',
    badge: 'Código Retrô',
    hint: 'Digite a lendária sequência direcional clássica no teclado (↑ ↑ ↓ ↓ ← → ← →) durante o jogo...',
    lore: 'Uma chuva dourada de pétalas e fogos cruzou o céu do vale! Os antigos espíritos dos jogos clássicos abençoaram sua jornada rural.',
    rewardDesc: '+500 G e Energia 100% restaurada',
    rewardGold: 500,
    restoreFullStamina: true,
  },
  {
    id: 'midnight_meteor',
    title: 'Estrela Cadente da Meia-Noite',
    category: 'natureza',
    badge: 'Céu Noturno',
    hint: 'Observe o céu estrelado ao ar livre após as 21:00 em qualquer noite sem chuva...',
    lore: 'Um rastro prateado cruzou a constelação do Vale Mineral e deixou um fragmento cintilante de diamante pousar suavemente perto dos seus pés!',
    rewardDesc: '1x Diamante Estelar + 200 G',
    rewardGold: 200,
    rewardItems: [{ itemId: 'diamante', qty: 1 }],
  },
  {
    id: 'golden_chicken_whisper',
    title: 'Faro Matinal do Bolinha',
    category: 'natureza',
    badge: 'Companheiro',
    hint: 'Faça carinho no Bolinha ou em uma galinha bem cedinho pela manhã (entre 06:00 e 07:10)...',
    lore: 'Com o orvalho ainda brilhando na grama, seu fiel companheiro farejou sob as raízes perto da casa e desenterrou uma raríssima Trufa Negra perfumada!',
    rewardDesc: '1x Trufa Negra + 150 G',
    rewardGold: 150,
    rewardItems: [{ itemId: 'trufa_negra', qty: 1 }],
  },
  {
    id: 'bottle_beach',
    title: 'Mensagem na Garrafa da Praia',
    category: 'exploracao',
    badge: 'Oceano',
    hint: 'Caminhe até os extremos mais afastados da areia da Praia Mineral ou pesque no mar...',
    lore: 'Trazida pela maré, uma garrafa verde selada com cera guardava o mapa de um velho marinheiro e uma pedra preciosa brilhando com sal marinho.',
    rewardDesc: '+400 G e 1x Diamante',
    rewardGold: 400,
    rewardItems: [{ itemId: 'diamante', qty: 1 }],
  },
  {
    id: 'mine_crystal_echo',
    title: 'Eco dos Cristais do 5º Subsolo',
    category: 'exploracao',
    badge: 'Subterrâneo',
    hint: 'Desça pelas escadas da Mina do Vale até alcançar as profundezas do Andar 5...',
    lore: 'Nas paredes de mitril do quinto subsolo, os cristais vibram em harmonia perfeita revelando um fóssil milenar preservado desde o nascimento das montanhas.',
    rewardDesc: '1x Fóssil Antigo + 300 G',
    rewardGold: 300,
    rewardItems: [{ itemId: 'fossil_antigo', qty: 1 }],
  },
  {
    id: 'rainbow_rain',
    title: 'Arco-Íris Depois da Garoa',
    category: 'natureza',
    badge: 'Fenômeno',
    hint: 'Passeie ao ar livre em um dia chuvoso pelo Lago, Pomar ou Fazenda para avistar um arco-íris mágico...',
    lore: 'A luz do sol atravessou a cortina de chuva pintando um arco-íris luminoso sobre o vale — e bem onde a luz tocou o chão floresceu uma Flor da Lua rara!',
    rewardDesc: '2x Flor da Lua + 250 G',
    rewardGold: 250,
    rewardItems: [{ itemId: 'flor_lua', qty: 2 }],
  },
  {
    id: 'sprite_tea_party',
    title: 'Festa do Chá dos Duendes',
    category: 'lenda',
    badge: 'Tradição Clássica',
    hint: 'Visite a Cabana dos Duendes na Primavera ou carregando Chá de Mel / Flor da Lua...',
    lore: 'Chef, Nappy e Timid estenderam uma toalha xadrez no bosque e convidaram você para a famosa Festa do Chá dos Duendes, prometendo regar sua lavoura de presente!',
    rewardDesc: '2x Chá de Mel, +2 ♥ Duendes e 1 Dia Grátis de Rega',
    rewardGold: 150,
    rewardItems: [{ itemId: 'cha_mel', qty: 2 }],
    spriteBonus: true,
  },
  {
    id: 'orchard_golden_apple',
    title: 'A Maçã Dourada do Avô',
    category: 'lenda',
    badge: 'Pomar',
    hint: 'Colha frutos maduros da Macieira antiga no Pomar das Colinas...',
    lore: 'Entre os galhos mais altos da velha macieira, brilhava o fruto dourado plantado décadas atrás — doce o bastante para render uma Cidra Dourada lendária!',
    rewardDesc: '1x Cidra Dourada + 450 G',
    rewardGold: 450,
    rewardItems: [{ itemId: 'cidra_dourada', qty: 1 }],
  },
  {
    id: 'four_seasons_master',
    title: 'Guardião das Quatro Estações',
    category: 'natureza',
    badge: 'Ciclo Completo',
    hint: 'Vivencie a beleza, os sons e os climas de todas as 4 Estações do Ano (Primavera, Verão, Outono e Inverno)...',
    lore: 'Você sentiu as pétalas da Primavera, as cigarras do Verão, o vento dourado do Outono e a aurora serena do Inverno. O Vale Mineral agora bate no mesmo ritmo do seu coração!',
    rewardDesc: '+1.500 G e 1x Elixir Dourado',
    rewardGold: 1500,
    rewardItems: [{ itemId: 'elixir_dourado', qty: 1 }],
  },
];

export const SECRET_BY_ID: Record<string, SecretDef> = Object.fromEntries(
  SECRETS.map((s) => [s.id, s])
);

export interface SeasonShowcaseInfo {
  id: Season;
  name: string;
  tagline: string;
  ambientDesc: string;
  visualDesc: string;
  cropsHighlight: string;
  defaultWeather: Weather;
  musicTitle: string;
  gradientClass: string;
  badgeBg: string;
}

export const SEASON_SHOWCASE: SeasonShowcaseInfo[] = [
  {
    id: 'primavera',
    name: 'Primavera',
    tagline: 'Renascimento em flor e brisa suave',
    ambientDesc: 'Pássaros cantando ao amanhecer, galo na fazenda e borboletas nos campos.',
    visualDesc: 'Cerejeiras rosadas, pétalas flutuando, grama vibrante e arco-íris na garoa.',
    cropsHighlight: 'Nabo, Batata, Morango (rebrota) e Repolho',
    defaultWeather: 'ensolarado',
    musicTitle: 'Manhã no Vale',
    gradientClass: 'from-rose-900/60 via-emerald-900/50 to-stone-900/80',
    badgeBg: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
  },
  {
    id: 'verao',
    name: 'Verão',
    tagline: 'Sol radiante, praia tropical e noites de vaga-lumes',
    ambientDesc: 'Canto alegre de aves, ondas e gaivotas na Praia, grilos e vaga-lumes à noite.',
    visualDesc: 'Raios de sol quentes, folhagem esmeralda intensa e céu azul profundo.',
    cropsHighlight: 'Milho, Tomate, Abacaxi e Melancia',
    defaultWeather: 'ensolarado',
    musicTitle: 'Brisa Dourada',
    gradientClass: 'from-amber-900/60 via-emerald-900/50 to-sky-950/80',
    badgeBg: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  },
  {
    id: 'outono',
    name: 'Outono',
    tagline: 'Colheitas fartas, folhas douradas e brisa nostálgica',
    ambientDesc: 'Vento suave entre folhas secas, corujas ao entardecer e sapos perto do lago.',
    visualDesc: 'Copas alaranjadas e carmim, folhas girando no ar e trufas no pomar.',
    cropsHighlight: 'Cenoura, Inhame, Pimentão e Abóbora',
    defaultWeather: 'ventando',
    musicTitle: 'Dança das Folhas',
    gradientClass: 'from-orange-900/60 via-amber-950/60 to-stone-900/85',
    badgeBg: 'bg-orange-500/20 text-orange-200 border-orange-400/35',
  },
  {
    id: 'inverno',
    name: 'Inverno',
    tagline: 'Neve cristalina, lareira acesa e Aurora Boreal',
    ambientDesc: 'Vento gelado suave, silêncio sereno da neve e águas termais quentinhas.',
    visualDesc: 'Telhados nevados com pingentes de gelo, flocos caindo, lago congelado e aurora à noite.',
    cropsHighlight: 'Flor da Neve + todas as safras na Estufa de Cristal e Mina (5 andares)',
    defaultWeather: 'nevando',
    musicTitle: 'Cristais de Neve',
    gradientClass: 'from-sky-900/65 via-indigo-950/65 to-slate-950/85',
    badgeBg: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
  },
];

export const KONAMI_DIRECTIONS = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right'] as const;

export function mapKeyToKonamiDirection(code: string): (typeof KONAMI_DIRECTIONS)[number] | null {
  if (code === 'ArrowUp' || code === 'KeyW') return 'up';
  if (code === 'ArrowDown' || code === 'KeyS') return 'down';
  if (code === 'ArrowLeft' || code === 'KeyA') return 'left';
  if (code === 'ArrowRight' || code === 'KeyD') return 'right';
  return null;
}

export function checkKonamiMatch(buffer: string[]): boolean {
  if (buffer.length < KONAMI_DIRECTIONS.length) return false;
  const tail = buffer.slice(-KONAMI_DIRECTIONS.length);
  return KONAMI_DIRECTIONS.every((dir, i) => tail[i] === dir);
}

export interface SecretUnlockResult {
  unlocked: boolean;
  secret: SecretDef;
  message: string;
}

export function unlockSecret(world: WorldState, secretId: string): SecretUnlockResult | null {
  const secret = SECRET_BY_ID[secretId];
  if (!secret) return null;
  if (!Array.isArray(world.discoveredSecrets)) {
    world.discoveredSecrets = [];
  }
  if (world.discoveredSecrets.includes(secretId)) {
    return { unlocked: false, secret, message: '' };
  }

  world.discoveredSecrets.push(secretId);
  if (secret.rewardGold > 0) {
    world.gold += secret.rewardGold;
    world.totalEarnedAllTime += secret.rewardGold;
  }
  if (secret.rewardItems) {
    for (const ri of secret.rewardItems) {
      world.inventory[ri.itemId] = (world.inventory[ri.itemId] ?? 0) + ri.qty;
      if (!world.stats.discoveredItems.includes(ri.itemId)) {
        world.stats.discoveredItems.push(ri.itemId);
      }
    }
  }
  if (secret.restoreFullStamina) {
    world.player.stamina = world.player.maxStamina;
    world.player.fatigue = 0;
  }
  if (secret.spriteBonus) {
    world.sprites.met = true;
    world.sprites.hearts = Math.min(10, world.sprites.hearts + 2);
    world.sprites.waterDaysLeft += 1;
  }

  return {
    unlocked: true,
    secret,
    message: `SEGREDO DESCOBERTO: ${secret.title}! (${secret.rewardDesc})`,
  };
}
