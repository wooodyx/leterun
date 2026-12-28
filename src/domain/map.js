import { createRng, shuffle } from '../engine/rng.js'

/* Mapa de una zona: 5 filas para elegir y el boss en la sexta.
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
/* fixed: siempre sale · pool: se completa al azar sin repetir */
const ROWS = [
  { fixed: ['battle'], pool: ['timed', 'hard', 'event', 'blocks'] },
  { fixed: [], pool: ['battle', 'hard', 'timed', 'event', 'shop', 'blocks'] },
  { fixed: ['battle'], pool: ['hard', 'timed', 'event', 'night', 'blocks'] },
  { fixed: ['mini'], pool: ['shop', 'event', 'timed', 'hard', 'blocks'] },
  { fixed: ['night', 'shop'], pool: ['event', 'hard'] },
]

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

export const makeMap = (seed, zone) => {
  const rng = createRng(`${seed}-map-${zone}`)
  const rows = ROWS.map(({ fixed, pool }) => {
    const size = Math.max(fixed.length, 2 + Math.floor(rng() * 2))
    return shuffle([...fixed, ...shuffle(pool, rng).slice(0, size - fixed.length)], rng)
  })
  rows.push(['boss'])
  const edges = rows.slice(1).map((row, r) => connect(rows[r].length, row.length, rng))
  return { rows, edges }
}
