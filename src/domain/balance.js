/* Todos los números del juego para ajustar el balance */
export const DOUBLE_MS = 300;

/* share: probabilidad de que una palabra salga del tema del día (seasons.js); primero la fecha especial y luego el mes */
export const SEASON = { share: 0.7 };

export const ADVENTURE = {
  /* por bioma: rondas (mapas seguidos del mismo bioma). shapes: forma del mapa (SHAPES en map.js) de los de una ronda; con varias, todos son routeShape */
  rounds: [1, 1, 1, 2, 2, 3, 3],
  shapes: ["short", "long", "mix"],
  routeShape: "short",
  biomes: 7,
  levels: { easy: 0.65, normal: 1, hard: 1.4 },
  /* velocidad del enemigo en palabras por minuto (5 letras = 1 palabra) */
  wpm: { battle: 20, hard: 28, mini: 22, boss: 24 },
  zoneSpeed: [1, 1.2, 1.4],
  soloSpeed: [1, 1.1, 1.2], // por bioma, en las partidas de una sola ronda
  rowSpeed: 0.03,
  errorPush: 1, // letras que gana el enemigo por cada error
  coins: {
    battle: 20,
    hard: 35,
    mini: 40,
    boss: 60,
    perfect: 10,
    chest: 30,
    gift: 25,
  },
  timedMs: 30000,
  lettersPerCoin: 4,
  relicPrice: 80,
  /* bloques de color en mitad de una batalla: probabilidad de cada uno, por zona */
  fightBlocks: [[0.5], [0.8, 0.3], [1, 0.5]],
  /* poderes del boss: avisa y lanza al llegar a cada punto del recorrido. Escudo, guardia o hielo activos lo anulan.
     El segundo siempre es el modo disparos (shots) */
  boss: {
    at: [0.25, 0.5, 0.75],
    warnMs: 2000,
    inkMs: 4000,
    rushMs: 2000,
    rushMult: 2,
  },
  /* contra un boss: cada `words` palabras seguidas sin error le pegan, y pierde `back` letras */
  combo: { words: 3, back: 4 },
  /* modo disparos: bajan palabras del boss. push: letras que gana si una te llega · back: las que pierde por cada una derribada */
  shots: {
    count: 8,
    max: 3,
    fallMs: 8000,
    gapMs: 2600,
    push: 6,
    back: 2,
    endMs: 1100,
    backMs: 1000,
  },
  /* evento propio: caen bloques y hay que romperlos antes de que toquen el suelo */
  wall: { count: 12, max: 3, fallMs: 8500, gapMs: 2600, coin: 4, perfect: 15 },
};

/* experiencia por superar cada zona de una ruta (soloXp: por bioma, en partidas de una ronda), y la total que pide cada nivel. Cada nivel después del primero abre un bioma */
export const PROGRESS = {
  zoneXp: [100, 150, 200],
  soloXp: [40, 60, 80],
  levels: [0, 100, 300, 600, 1000],
  startBiomes: 3,
};

/* lives y slots (ayudas distintas) son los de inicio · power: se recarga en cada combate, `uses` veces */
export const HEROES = {
  lete: { lives: 3, slots: 3, power: "dash", uses: 2, fill: 3 }, // escribe letras
  bruma: { lives: 2, slots: 3, power: "mist", uses: 1, back: 8 }, // el enemigo retrocede letras
  yunque: { lives: 3, slots: 2, power: "guard", uses: 1, ms: 4000 }, // los errores no cuentan
};

export const HELPERS = {
  letter: { icon: "✎", price: 20, uses: 5, fill: 3 },
  skip: { icon: "⏭", price: 40, uses: 1 },
  shield: { icon: "🛡", price: 30, uses: 1 },
  ice: { icon: "❄", price: 50, uses: 1, ms: 2000 },
};

export const RELICS = {
  pardon: { icon: "🕊" }, // primer error de cada batalla perdonado
  boots: { icon: "👢", ms: 3000 }, // el enemigo sale más tarde
  purse: { icon: "💰", mult: 1.25 },
  heart: { icon: "❤" }, // +1 vida máxima
  clock: { icon: "⏳", ms: 5000 }, // más tiempo en contrarreloj
  bag: { icon: "🎒" }, // +1 uso por ayuda conseguida
  coupon: { icon: "🏷", mult: 0.75 },
  anchor: { icon: "⚓", mult: 0.92 }, // enemigos más lentos
};

export const RACE = {
  max: 5,
  min: 2,
  segLen: 60, // letras por tramo
  boards: [1, 2, 3, 4, 4], // palabras en pantalla en cada tramo
  shieldMs: 10000,
  turboMs: 5000,
  iceMs: 2000,
  immuneMs: 5000,
  countdownMs: 3500,
  finishMs: 20000,
  maxCps: 25, // tope de letras por segundo que acepta el anfitrión
};
RACE.total = RACE.segLen * RACE.boards.length;
RACE.forks = RACE.boards.length - 1;
