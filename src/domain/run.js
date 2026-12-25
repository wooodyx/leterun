import { ADVENTURE as A, HELPERS, RELICS } from './balance.js'
import { PHRASES } from './phrases.js'
import { makeMap } from './map.js'
import { drawMany } from './words.js'
import { createRng, pick, shuffle } from '../engine/rng.js'

/* Reglas de una partida de Aventura, sin interfaz. `run` es un objeto plano que se guarda en localStorage. */
export const newRun = ({ seed, lang, level }) => ({
  seed, lang, level, zone: 0, map: makeMap(seed, 0), row: -1, col: 0, path: [],
  lives: A.lives, maxLives: A.lives, coins: 0, helpers: [], relics: [], words: 0, errors: 0,
})
export const has = (run, relic) => run.relics.includes(relic)
export const rngFor = (run, tag) => createRng(`${run.seed}-${run.zone}-${run.row}-${run.col}-${tag}`)

export const reachable = (run) => {
  const next = run.row + 1
  const cols = run.row < 0
    ? run.map.rows[0].map((_, i) => i)
    : run.map.edges[run.row].filter(([from]) => from === run.col).map(([, to]) => to)
  return cols.map(col => ({ row: next, col, kind: run.map.rows[next][col] }))
}
export const enter = (run, { row, col }) => { run.row = row; run.col = col; run.path.push(col) }
export const nextZone = (run) => {
  if (run.zone + 1 >= A.zones) return false
  run.zone++
  Object.assign(run, { map: makeMap(run.seed, run.zone), row: -1, col: 0, path: [] })
  return true
}

export const earn = (run, n) => {
  const got = Math.round(n * (has(run, 'purse') ? RELICS.purse.mult : 1))
  run.coins += got
  return got
}
export const priceOf = (run, base) => Math.round(base * (has(run, 'coupon') ? RELICS.coupon.mult : 1))
export const canAdd = (run, id) => run.helpers.length < A.slots || run.helpers.some(h => h.id === id)
export const addHelper = (run, id) => {
  if (!canAdd(run, id)) return false
  const uses = HELPERS[id].uses + (has(run, 'bag') ? 1 : 0)
  const own = run.helpers.find(h => h.id === id)
  if (own) own.uses += uses
  else run.helpers.push({ id, uses })
  return true
}
export const spendHelper = (run, id) => {
  const own = run.helpers.find(h => h.id === id)
  if (!own) return
  own.uses--
  if (own.uses <= 0) run.helpers = run.helpers.filter(h => h !== own)
}
export const heal = (run) => { run.lives = Math.min(run.maxLives, run.lives + 1) }
export const addRelic = (run, id) => {
  if (has(run, id)) return
  run.relics.push(id)
  if (id === 'heart') { run.maxLives++; run.lives++ }
}
export const offerRelics = (run, n, rng) => shuffle(Object.keys(RELICS).filter(id => !has(run, id)), rng).slice(0, n)

/* textos y enemigo de cada batalla */
export const battleTokens = (run, kind, rng) => {
  const { epic, boss } = PHRASES[run.lang]
  switch (kind) {
    case 'boss': return pick(boss[run.zone], rng).split(' ')
    case 'mini': return drawMany(run.lang, Array(6).fill('b'), rng)
    case 'hard': return shuffle(epic, rng).slice(0, 2).join(' ').split(' ')
    default: return pick(epic, rng).split(' ')
  }
}
export const enemyFor = (run, kind) => {
  const wpm = A.wpm[kind] * A.levels[run.level] * A.zoneSpeed[run.zone] * (1 + A.rowSpeed * Math.max(0, run.row))
  return {
    cps: (wpm * 5 / 60) * (has(run, 'anchor') ? RELICS.anchor.mult : 1),
    delay: has(run, 'boots') ? RELICS.boots.ms : 0,
  }
}
