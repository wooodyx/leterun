import { RACE as R } from './balance.js'
import { createRng, pick } from '../engine/rng.js'

/* Reglas de la carrera. Las ejecuta solo el anfitrión, que valida lo que manda cada jugador.
   Tras cada tramo (salvo el último) hay una bifurcación; `fork` cuenta las ya pasadas. */
export const POWERS = { shield: '🛡', turbo: '⚡', ice: '❄' }
const GRACE = 1000 // margen por latencia al acabar un turbo o empezar un hielo
const FORK_LEN = { safe: 2, mid: 5, boss: 10 }

export const makeForks = (seed) => {
  const rng = createRng(`${seed}-forks`)
  return Array.from({ length: R.forks }, () => [
    { id: 'safe', bucket: 's', power: null },
    { id: 'mid', bucket: 'm', power: 'shield' },
    { id: 'boss', bucket: 'b', power: pick(['ice', 'turbo'], rng) },
  ])
}
export const capOf = p => (p.fork + 1) * R.segLen
export const atFork = p => p.fork < R.forks && p.d >= capOf(p)

export const createRace = (ids, seed, now) => ({
  forks: makeForks(seed), startAt: now + R.countdownMs, firstAt: null, over: false,
  players: ids.map(id => ({
    id, d: 0, fork: 0, power: null, shield: 0, turbo: 0, frozenAt: 0, frozen: 0, immune: 0,
    finishedAt: null, left: false, budget: 20, seenAt: now + R.countdownMs,
  })),
})

const spend = (p, len, now) => {
  p.budget = Math.min(60, p.budget + Math.max(0, now - p.seenAt) / 1000 * R.maxCps)
  p.seenAt = now
  if (len > p.budget) return false
  p.budget -= len
  return true
}
/* el de justo delante; si vas primero, el que te sigue. Se salta a los inmunes */
const iceTarget = (race, me, now) => {
  const others = race.players.filter(p => p !== me && !p.left && p.finishedAt == null && p.immune <= now)
  const ahead = others.filter(p => p.d > me.d).sort((a, b) => a.d - b.d)
  const behind = others.filter(p => p.d <= me.d).sort((a, b) => b.d - a.d)
  return ahead[0] || behind[0] || null
}
const usePower = (race, p, now) => {
  const power = p.power
  switch (power) {
    case 'shield': p.shield = now + R.shieldMs; break
    case 'turbo': p.turbo = now + R.turboMs; break
    case 'ice': {
      const to = iceTarget(race, p, now)
      if (!to) return null // nadie a quien congelar: el poder se conserva
      p.power = null
      const blocked = to.shield > now
      if (blocked) to.shield = 0
      else Object.assign(to, { frozenAt: now, frozen: now + R.iceMs, immune: now + R.iceMs + R.immuneMs })
      return { power, from: p.id, to: to.id, blocked }
    }
    default: return null
  }
  p.power = null
  return { power, from: p.id, to: null, blocked: false }
}

/* devuelve { ok, event }: si ok es false, el anfitrión reenvía al jugador su posición real */
export const applyMsg = (race, id, msg, now) => {
  const p = race.players.find(x => x.id === id)
  if (!p || p.left || p.finishedAt != null || race.over || now < race.startAt) return { ok: false }
  if (now < p.frozen && now > p.frozenAt + GRACE) return { ok: false }
  switch (msg.t) {
    case 'w': {
      const mult = now < p.turbo + GRACE && p.turbo ? 2 : 1
      const gain = msg.d - p.d
      if (gain <= 0 || gain > msg.len * mult || msg.d > capOf(p) || !spend(p, msg.len, now)) return { ok: false }
      p.d = msg.d
      if (p.d >= R.total) {
        p.finishedAt = now
        race.firstAt ??= now
      }
      return { ok: true }
    }
    case 'f': {
      const path = atFork(p) && msg.i === p.fork && race.forks[p.fork].find(o => o.id === msg.pick)
      if (!path || !spend(p, FORK_LEN[path.id], now)) return { ok: false }
      p.fork++
      if (path.power) p.power = path.power
      return { ok: true }
    }
    case 'u': return { ok: true, event: usePower(race, p, now) }
    default: return { ok: false }
  }
}

export const tick = (race, now) => {
  const running = race.players.some(p => !p.left && p.finishedAt == null)
  if (!running || (race.firstAt != null && now >= race.firstAt + R.finishMs)) race.over = true
  return race.over
}
export const ranking = race => [...race.players].sort((a, b) =>
  a.left - b.left || (a.finishedAt ?? Infinity) - (b.finishedAt ?? Infinity) || b.d - a.d).map(p => ({
  id: p.id, d: p.d, left: p.left, ms: p.finishedAt == null ? null : p.finishedAt - race.startAt,
}))
/* los tiempos viajan como "ms restantes": los relojes de cada equipo no coinciden */
export const snapshot = (race, now) => ({
  endIn: race.firstAt == null ? null : Math.max(0, race.firstAt + R.finishMs - now),
  players: race.players.map(p => ({
    id: p.id, d: p.d, fork: p.fork, power: p.power, left: p.left, done: p.finishedAt != null,
    shield: Math.max(0, p.shield - now), turbo: Math.max(0, p.turbo - now), frozen: Math.max(0, p.frozen - now),
  })),
})
