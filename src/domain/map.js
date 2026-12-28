import { ADVENTURE } from './balance.js'
import { createRng, shuffle } from '../engine/rng.js'

/* Mapa de una zona: varias filas para elegir y, en la última, el boss.
   En partidas de varias rondas, solo la última tiene boss: las demás terminan en EXIT, a elegir entre minijefe y camino normal.
   wordLen: cuanto más difícil el nodo, más larga la palabra que hay que escribir para entrar */
export const NODES = {
  battle: { icon: '⚔', wordLen: 's' },
  hard: { icon: '🔥', wordLen: 'l' },
  timed: { icon: '⏱', wordLen: 'm' },
  mini: { icon: '👹', wordLen: 'b' },
  blocks: { icon: '🧱', wordLen: 'm' },
  event: { icon: '❓', wordLen: 'm' },
  shop: { icon: '🛒', wordLen: 's' },
  night: { icon: '🌙', wordLen: 's' },
  boss: { icon: '💀', wordLen: 'b' },
}
/* fixed: siempre sale · pool: se completa al azar sin repetir · size: cuántos salen (sin él, 2 o 3) */
const ANY = ['battle', 'hard', 'timed', 'event', 'shop', 'blocks']
const REST = { fixed: ['night', 'shop'], pool: ['event', 'hard'] }
const LONG = [
  { fixed: ['battle'], pool: ['timed', 'hard', 'event', 'blocks'] },
  { fixed: [], pool: ['battle', 'hard', 'timed', 'event', 'shop', 'blocks'] },
  { fixed: ['battle'], pool: ['hard', 'timed', 'event', 'night', 'blocks'] },
  { fixed: ['mini'], pool: ['shop', 'event', 'timed', 'hard', 'blocks'] },
  REST,
]
/* mix alterna pasos de una sola opción con otros de varias */
export const SHAPES = {
  short: [LONG[0], { fixed: ['battle'], pool: ['timed', 'event', 'blocks', 'shop'] }, REST],
  long: LONG,
  mix: [
    { size: 1, fixed: ['battle'], pool: [] }, { size: 3, fixed: [], pool: ANY },
    { size: 1, fixed: ['blocks'], pool: [] }, { size: 3, fixed: ['battle'], pool: ['hard', 'timed', 'event', 'night'] },
    { size: 1, fixed: ['mini'], pool: [] }, REST,
  ],
}
const EXIT = ['mini', 'battle']
export const shapeOf = biome => (ADVENTURE.rounds[biome] > 1 ? ADVENTURE.routeShape : ADVENTURE.shapes[biome])
export const stepsOf = biome => SHAPES[shapeOf(biome)].length

/* recorre las dos filas a la vez: ningún nodo queda suelto y las líneas no se cruzan */
const connect = (a, b, rng) => {
  const edges = [[0, 0]]
  let i = 0, j = 0
  while (i < a - 1 || j < b - 1) {
    const r = rng()
    const canI = i < a - 1, canJ = j < b - 1
    if (canI && canJ && r < 0.4) { i++; j++ }
    else if (canI && (!canJ || r < 0.7)) i++
    else j++
    edges.push([i, j])
  }
  return edges
}

export const makeMap = (seed, zone, shape, exit = false) => {
  const rng = createRng(`${seed}-map-${zone}`)
  const rows = SHAPES[shape].map(({ size: n, fixed, pool }) => {
    const size = n || Math.max(fixed.length, 2 + Math.floor(rng() * 2))
    return shuffle([...fixed, ...shuffle(pool, rng).slice(0, size - fixed.length)], rng)
  })
  rows.push(exit ? EXIT : ['boss'])
  const edges = rows.slice(1).map((row, r) => connect(rows[r].length, row.length, rng))
  /* a la salida se llega desde cualquier nodo: siempre se puede elegir */
  if (exit) edges[edges.length - 1] = rows.at(-2).flatMap((_, i) => EXIT.map((_, j) => [i, j]))
  return { rows, edges }
}
