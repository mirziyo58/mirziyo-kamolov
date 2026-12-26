export type GameCategory =
  | 'arcade'
  | 'puzzle'
  | 'racing'
  | 'action'
  | 'strategy'
  | 'reflex'
  | 'memory'
  | 'math'
  | 'sports'
  | 'space';

export type GameEngine =
  | 'snake'
  | 'breaker'
  | 'runner'
  | 'shooter'
  | 'memory'
  | 'pong'
  | 'reaction'
  | 'math'
  | 'catcher'
  | 'tictactoe';

export interface PlayGameConfig {
  speed: number; // relative gameplay speed 1..5
  gridSize: number; // board size or rows/cols
  targetScore: number;
  lives: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  accent: string;
  accent2: string;
  symbol: string;
}

export interface PlayGame {
  id: string;
  index: number;
  title: string;
  category: GameCategory;
  engine: GameEngine;
  sizeMb: number;
  rating: string;
  description: {
    uz: string;
    en: string;
    ru: string;
  };
  config: PlayGameConfig;
}

export const GAME_CATEGORIES: { id: 'all' | GameCategory; label: { uz: string; en: string; ru: string } }[] = [
  { id: 'all', label: { uz: 'Barchasi', en: 'All', ru: 'Все' } },
  { id: 'arcade', label: { uz: 'Arkada', en: 'Arcade', ru: 'Аркада' } },
  { id: 'puzzle', label: { uz: 'Boshqotirma', en: 'Puzzle', ru: 'Головоломки' } },
  { id: 'racing', label: { uz: 'Poyga', en: 'Racing', ru: 'Гонки' } },
  { id: 'action', label: { uz: 'Jangari', en: 'Action', ru: 'Экшн' } },
  { id: 'strategy', label: { uz: 'Strategiya', en: 'Strategy', ru: 'Стратегия' } },
  { id: 'reflex', label: { uz: 'Reaksiya', en: 'Reflex', ru: 'Реакция' } },
  { id: 'memory', label: { uz: 'Xotira', en: 'Memory', ru: 'Память' } },
  { id: 'math', label: { uz: 'Mantiq', en: 'Math', ru: 'Математика' } },
  { id: 'sports', label: { uz: 'Sport', en: 'Sports', ru: 'Спорт' } },
  { id: 'space', label: { uz: 'Kosmos', en: 'Space', ru: 'Космос' } },
];

const PALETTES: [string, string][] = [
  ['#7667FF', '#20C8E5'],
  ['#F43F5E', '#FB7185'],
  ['#10B981', '#34D399'],
  ['#F59E0B', '#FBBF24'],
  ['#3B82F6', '#60A5FA'],
  ['#EC4899', '#F472B6'],
  ['#8B5CF6', '#C084FC'],
  ['#06B6D4', '#67E8F9'],
  ['#EF4444', '#F97316'],
  ['#14B8A6', '#2DD4BF'],
  ['#6366F1', '#818CF8'],
  ['#84CC16', '#A3E635'],
  ['#EAB308', '#FDE047'],
  ['#D946EF', '#E879F9'],
  ['#0EA5E9', '#38BDF8'],
];

// 20 genuinely distinct titles per category × 10 categories = 200 unique games!
const CATEGORY_CATALOG: Record<
  GameCategory,
  { engine: GameEngine; altEngine: GameEngine; symbols: string[]; titles: string[]; descUz: string; descEn: string; descRu: string }
> = {
  arcade: {
    engine: 'snake',
    altEngine: 'breaker',
    symbols: ['🐍', '🧱', '⚡', '💎', '🎮'],
    titles: [
      'Neon Viper', 'Pixel Serpent', 'Cyber Brick', 'Turbo Cobra', 'Crystal Breaker',
      'Laser Python', 'Retro Pulse', 'Glow Blocks', 'Prism Snake', 'Hyper Arkanoid',
      'Volt Slither', 'Emerald Wall', 'Magnet Bounce', 'Shadow Worm', 'Matrix Smash',
      'Nova Coil', 'Arcade Storm', 'Sonic Tiles', 'Orbit Snake', 'Plasma Crush',
    ],
    descUz: 'Tezlik va aniqlikka asoslangan rangli arkada o‘yini.',
    descEn: 'Fast-paced neon arcade challenge focused on precision.',
    descRu: 'Динамичная неоновая аркада на скорость и точность.',
  },
  puzzle: {
    engine: 'breaker',
    altEngine: 'memory',
    symbols: ['🧩', '🔷', '💠', '🔮', '♟'],
    titles: [
      'Hexa Clear', 'Ruby Matrix', 'Glass Cascade', 'Tile Zenith', 'Prism Split',
      'Logic Bricks', 'Quartz Match', 'Mirror Grid', 'Frost Blocks', 'Amber Vault',
      'Cobalt Puzzle', 'Echo Layers', 'Nova Mosaic', 'Runic Break', 'Cipher Wall',
      'Drift Cubes', 'Silent Tile', 'Flux Pattern', 'Lumen Blocks', 'Vertex Smash',
    ],
    descUz: 'Chiroyli bloklar va mantiqiy ketma-ketlik boshqotirmasi.',
    descEn: 'Clever tile and pattern puzzle with escalating stages.',
    descRu: 'Умная головоломка с блоками и усложняющимися уровнями.',
  },
  racing: {
    engine: 'runner',
    altEngine: 'catcher',
    symbols: ['🏎', '🚀', '⚡', '🛣', '🏁'],
    titles: [
      'Midnight Drift', 'Neon Sprint', 'Turbo Highway', 'Cyber Kart', 'Apex Rush',
      'Desert Dash', 'Velocity Run', 'Night Rider', 'Hyper Track', 'Drift King',
      'Nitro Escape', 'Pulse Road', 'Chrome Chase', 'Sunset Drive', 'Skyway Sprint',
      'Voltage Kart', 'Rapid Lane', 'Glacier Drift', 'Tunnel Racer', 'Flash Rally',
    ],
    descUz: 'To‘siqlardan sakrab va tezlikni oshirib marraga yeting.',
    descEn: 'High-speed endless sprint dodging neon obstacles.',
    descRu: 'Скоростной спринт с прыжками через препятствия.',
  },
  action: {
    engine: 'shooter',
    altEngine: 'reaction',
    symbols: ['⚔', '🔥', '💥', '🛡', '🎯'],
    titles: [
      'Blaze Strike', 'Cyber Guard', 'Iron Pulse', 'Neon Assault', 'Thunder Shot',
      'Vortex Blade', 'Shadow Force', 'Storm Blaster', 'Titan Wave', 'Rogue Spark',
      'Vector Raid', 'Omega Fire', 'Crimson Edge', 'Steel Hunter', 'Phantom Aim',
      'Core Defender', 'Echo Strike', 'Rapid Cannon', 'Frost Sniper', 'Zenith Brawl',
    ],
    descUz: 'To‘lqinma-to‘lqin keladigan raqiblarni to‘xtating.',
    descEn: 'Defend your zone against fast incoming enemy waves.',
    descRu: 'Отражайте волны противников и набирайте комбо.',
  },
  strategy: {
    engine: 'tictactoe',
    altEngine: 'math',
    symbols: ['♟', '👑', '🧠', '⭕', '❌'],
    titles: [
      'Neon Tactics', 'Mind Duel', 'Crown Grid', 'Royal X-O', 'Cipher Chess',
      'Grand Line', 'Smart Arena', 'Tower Logic', 'Apex Board', 'Prime Cross',
      'Hex Command', 'Shadow Play', 'Iron Gambit', 'Silver Move', 'Zero Error',
      'Core Strategy', 'Duel Master', 'Frost Matrix', 'Vector Plan', 'Checkmate Go',
    ],
    descUz: 'Aqlli raqibga qarshi strategik fikrlash o‘yini.',
    descEn: 'Outsmart the AI opponent with careful strategy.',
    descRu: 'Стратегическая дуэль против умного соперника.',
  },
  reflex: {
    engine: 'reaction',
    altEngine: 'catcher',
    symbols: ['⚡', '🎯', '⏱', '🔥', '✨'],
    titles: [
      'Flash Tap', 'Quick Hit', 'Blink Strike', 'Laser Dot', 'Snap Zone',
      'Sonic Reflex', 'Rapid Click', 'Pulse Target', 'Zero Delay', 'Instant Beat',
      'Spark Grab', 'Hyper Touch', 'Volt Tapper', 'Arrow Flash', 'Crisp Shot',
      'Nano Timer', 'Rush Point', 'Glow Catch', 'Turbo Aim', 'Reflex Pro',
    ],
    descUz: 'Bir soniyada nishonni bosib reaktsiya tezligingizni sinang.',
    descEn: 'Test your reaction speed by hitting neon targets fast.',
    descRu: 'Проверьте скорость реакции на неоновых мишенях.',
  },
  memory: {
    engine: 'memory',
    altEngine: 'tictactoe',
    symbols: ['🧠', '🃏', '✨', '🔮', '🌟'],
    titles: [
      'Pair Quest', 'Mind Flip', 'Echo Cards', 'Memory Glow', 'Twin Vault',
      'Brain Match', 'Neon Deck', 'Spark Pairs', 'Focus Grid', 'Flash Mind',
      'Atlas Memory', 'Rune Match', 'Shadow Flip', 'Crystal Twin', 'Pulse Cards',
      'Silent Recall', 'Dream Pairs', 'Optic Flip', 'Lumen Mind', 'Recall Pro',
    ],
    descUz: 'Bir xil kartalarni topib xotira va diqqatni mashq qiling.',
    descEn: 'Flip and match glowing pairs to train your memory.',
    descRu: 'Открывайте пары карточек и тренируйте память.',
  },
  math: {
    engine: 'math',
    altEngine: 'memory',
    symbols: ['➕', '➗', '🧮', '📐', '💡'],
    titles: [
      'Quick Calc', 'Number Storm', 'Prime Rush', 'Math Duel', 'Sum Sprint',
      'Brain Digits', 'Logic Count', 'Speed Plus', 'Cipher Math', 'Digit Flash',
      'Zero Genius', 'Cube Solver', 'Sigma Quiz', 'Fast Formula', 'Pulse Sums',
      'Turbo Digits', 'Sharp Mind', 'Calc Arena', 'Smart Score', 'Math Master',
    ],
    descUz: 'Vaqtga qarshi misollarni yechib aql tezligini oshiring.',
    descEn: 'Solve rapid arithmetic puzzles against the countdown.',
    descRu: 'Решайте примеры на время и прокачивайте счёт.',
  },
  sports: {
    engine: 'pong',
    altEngine: 'catcher',
    symbols: ['🏓', '⚽', '🏀', '🎾', '🏆'],
    titles: [
      'Cyber Pong', 'Neon Rally', 'Air Hockey X', 'Turbo Volley', 'Star Paddle',
      'Goal Keeper', 'Court Dash', 'Glow Tennis', 'Sky Hoop', 'Arena Bounce',
      'Street Match', 'Flash Ping', 'Ice Puck', 'Power Serve', 'Gold Trophy',
      'Spin Shot', 'Rapid Net', 'Pro Paddle', 'Pulse Bowl', 'Champ Cup',
    ],
    descUz: 'Sport maydonida aqlli raqib bilan tezkor bellashuv.',
    descEn: 'Competitive neon sports duel against an adaptive AI.',
    descRu: 'Быстрый спортивный поединок с адаптивным соперником.',
  },
  space: {
    engine: 'shooter',
    altEngine: 'snake',
    symbols: ['🚀', '🛸', '🌌', '☄', '⭐'],
    titles: [
      'Star Defender', 'Galaxy Wing', 'Orbit Blaster', 'Meteor Guard', 'Nova Pilot',
      'Cosmo Drift', 'Astro Beam', 'Solar Storm', 'Comet Chase', 'Nebula Raid',
      'Hyper Warp', 'Lunar Strike', 'Void Viper', 'Pulsar Jet', 'Saturn Dash',
      'Quasar Shot', 'Eclipse Fly', 'Orion Fleet', 'Rocket Core', 'Zero Gravity',
    ],
    descUz: 'Galaktikada meteoritlar va kemalarga qarshi jang.',
    descEn: 'Pilot your starship through waves of space hazards.',
    descRu: 'Управляйте кораблём среди астероидов и врагов.',
  },
};

export const PLAY_GAMES: PlayGame[] = (() => {
  const list: PlayGame[] = [];
  const categories = Object.keys(CATEGORY_CATALOG) as GameCategory[];
  let index = 1;

  for (const category of categories) {
    const meta = CATEGORY_CATALOG[category];
    meta.titles.forEach((title, i) => {
      const palette = PALETTES[(index + i * 2) % PALETTES.length];
      const engine = i % 3 === 2 ? meta.altEngine : meta.engine;
      const difficulty = ((i % 5) + 1) as 1 | 2 | 3 | 4 | 5;
      const speed = 1 + (i % 5);
      const gridSize = engine === 'memory' ? (i % 2 === 0 ? 12 : 16) : engine === 'snake' ? 14 + (i % 5) * 2 : 5 + (i % 4);

      list.push({
        id: `game-${String(index).padStart(3, '0')}-${category}`,
        index,
        title,
        category,
        engine,
        sizeMb: 8 + ((index * 7) % 86),
        rating: (4.3 + ((index * 3) % 7) * 0.1).toFixed(1),
        description: {
          uz: `${meta.descUz} (${difficulty}-daraja)`,
          en: `${meta.descEn} (Tier ${difficulty})`,
          ru: `${meta.descRu} (Уровень ${difficulty})`,
        },
        config: {
          speed,
          gridSize,
          targetScore: 10 + difficulty * 5,
          lives: Math.max(2, 5 - Math.floor(difficulty / 2)),
          difficulty,
          accent: palette[0],
          accent2: palette[1],
          symbol: meta.symbols[i % meta.symbols.length],
        },
      });
      index += 1;
    });
  }

  return list;
})();
