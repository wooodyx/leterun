/* Todos los números del juego para ajustar el balance */
export const DOUBLE_MS = 300

export const ADVENTURE = {
  zones: 3,
  lives: 3,
  slots: 3, // ayudas distintas que se pueden llevar
  levels: { easy: 0.65, normal: 1, hard: 1.4 },
  /* velocidad del enemigo en palabras por minuto (5 letras = 1 palabra) */
  wpm: { battle: 20, hard: 28, mini: 22, boss: 24 },
  zoneSpeed: [1, 1.2, 1.4],
  rowSpeed: 0.03,
  errorPush: 1, // letras que gana el enemigo por cada error
  coins: { battle: 20, hard: 35, mini: 40, boss: 60, perfect: 10, chest: 30, gift: 25 },
  timedMs: 30000,
  lettersPerCoin: 4,
  relicPrice: 80,
}

export const HELPERS = {
  letter: { icon: '✎', price: 20, uses: 5, fill: 3 },
  skip: { icon: '⏭', price: 40, uses: 1 },
  shield: { icon: '🛡', price: 30, uses: 1 },
  ice: { icon: '❄', price: 50, uses: 1, ms: 2000 },
}

export const RELICS = {
  pardon: { icon: '🕊' }, // primer error de cada batalla perdonado
  boots: { icon: '👢', ms: 3000 }, // el enemigo sale más tarde
  purse: { icon: '💰', mult: 1.25 },
  heart: { icon: '❤' }, // +1 vida máxima
  clock: { icon: '⏳', ms: 5000 }, // más tiempo en contrarreloj
  bag: { icon: '🎒' }, // +1 uso por ayuda conseguida
  coupon: { icon: '🏷', mult: 0.75 },
  anchor: { icon: '⚓', mult: 0.92 }, // enemigos más lentos
}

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
}
RACE.total = RACE.segLen * RACE.boards.length
RACE.forks = RACE.boards.length - 1
