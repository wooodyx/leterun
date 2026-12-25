import { describe, expect, it } from 'vitest'
import { applyMsg, createRace, makeForks, ranking, snapshot, tick } from '../src/domain/race.js'
import { RACE } from '../src/domain/balance.js'
import { cleanFromGuest, cleanFromHost } from '../src/net/sanitize.js'

const T0 = RACE.countdownMs
const make = (n = 3) => createRace(Array.from({ length: n }, (_, i) => i + 1), 's', 0)
const w = (race, id, d, len, now) => applyMsg(race, id, { t: 'w', d, len }, now).ok
const P = (race, id) => race.players.find(p => p.id === id)

describe('carrera', () => {
  it('no acepta avances antes de la salida, imposibles ni demasiado rápidos', () => {
    const r = make()
    expect(w(r, 1, 5, 5, T0 - 1)).toBe(false)
    expect(w(r, 1, 12, 5, T0 + 1000)).toBe(false)
    expect(w(r, 1, 5, 5, T0 + 1000)).toBe(true)
    let d = 5, ok = 0
    for (let i = 0; i < 10; i++) if (w(r, 1, d + 5, 5, T0 + 1001)) { d += 5; ok++ }
    expect(ok).toBeLessThan(9)
  })
  it('no se pasa de la bifurcación sin elegir camino, y el camino da su poder', () => {
    const r = make()
    P(r, 1).d = 58
    expect(w(r, 1, 63, 5, T0 + 5000)).toBe(false)
    expect(w(r, 1, 60, 5, T0 + 5000)).toBe(true)
    expect(applyMsg(r, 1, { t: 'f', i: 1, pick: 'mid' }, T0 + 6000).ok).toBe(false)
    expect(applyMsg(r, 1, { t: 'f', i: 0, pick: 'mid' }, T0 + 6000).ok).toBe(true)
    expect(P(r, 1)).toMatchObject({ fork: 1, power: 'shield' })
  })
  it('el turbo duplica el avance solo mientras dura', () => {
    const r = make()
    P(r, 1).power = 'turbo'
    applyMsg(r, 1, { t: 'u' }, T0 + 1000)
    expect(w(r, 1, 10, 5, T0 + 2000)).toBe(true)
    expect(w(r, 1, 20, 5, T0 + 9000)).toBe(false)
  })
  it('el hielo va al de delante; si vas primero, al que te sigue', () => {
    const r = make()
    P(r, 1).d = 30; P(r, 2).d = 20; P(r, 3).d = 10
    const ice = (id, now) => { P(r, id).power = 'ice'; return applyMsg(r, id, { t: 'u' }, now).event }
    expect(ice(3, T0 + 100).to).toBe(2)
    expect(w(r, 2, 25, 5, T0 + 1500)).toBe(false)
    expect(ice(1, T0 + 200).to).toBe(3) // el 2 es inmune
    expect(ice(2, T0 + 5000).to).toBe(1)
  })
  it('el escudo bloquea y se rompe; sin objetivo el hielo se conserva', () => {
    const r = make(2)
    P(r, 1).power = 'shield'; P(r, 2).power = 'ice'
    applyMsg(r, 1, { t: 'u' }, T0 + 1)
    expect(applyMsg(r, 2, { t: 'u' }, T0 + 2).event).toMatchObject({ to: 1, blocked: true })
    expect(P(r, 1)).toMatchObject({ frozen: 0, shield: 0 })
    P(r, 1).left = true; P(r, 2).power = 'ice'
    expect(applyMsg(r, 2, { t: 'u' }, T0 + 3).event).toBeNull()
    expect(P(r, 2).power).toBe('ice')
  })
  it('termina 20 s después del primero y ordena el podio', () => {
    const r = make()
    Object.assign(P(r, 2), { d: 298, fork: 4 }); P(r, 3).d = 40
    expect(w(r, 2, 300, 3, T0 + 60000)).toBe(true)
    expect(tick(r, T0 + 79999)).toBe(false)
    expect(tick(r, T0 + 80000)).toBe(true)
    expect(ranking(r).map(p => p.id)).toEqual([2, 3, 1])
  })
  it('todos comparten los mismos caminos', () => expect(makeForks('q')).toEqual(makeForks('q')))
})

describe('mensajes de red', () => {
  it('descarta lo desconocido y limita los valores', () => {
    for (const m of [null, 5, {}, { t: 'x' }]) { expect(cleanFromGuest(m)).toBeNull(); expect(cleanFromHost(m)).toBeNull() }
    expect(cleanFromGuest({ t: 'w', d: 1e9, len: NaN })).toEqual({ t: 'w', d: RACE.total, len: 0 })
    expect(cleanFromGuest({ t: 'hello', name: ' a\n\u0000b'.padEnd(99, 'c'), lang: 'fr' }).name).toHaveLength(14)
    expect(cleanFromHost({ t: 'ev', power: '__proto__' })).toBeFalsy()
    expect(cleanFromHost({ t: 'lobby', players: Array(50).fill(null) }).players).toHaveLength(5)
  })
  it('una foto real de la carrera pasa entera', () => {
    const s = { t: 'snap', ...snapshot(make(), T0) }
    expect(cleanFromHost(s)).toEqual(s)
  })
})
