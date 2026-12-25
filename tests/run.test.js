import { describe, expect, it } from 'vitest'
import { addHelper, addRelic, battleTokens, earn, enemyFor, enter, heal, newRun, nextZone, priceOf, reachable, rngFor, spendHelper } from '../src/domain/run.js'

const make = () => newRun({ seed: 'z', lang: 'es', level: 'normal' })

describe('partida de Aventura', () => {
  it('siempre se puede llegar al final de las 3 zonas', () => {
    const run = make()
    for (let zone = 0; zone < 3; zone++) {
      for (let i = 0; i < 6; i++) enter(run, reachable(run).at(-1))
      expect(run.map.rows[run.row][run.col]).toBe('boss')
      expect(nextZone(run)).toBe(zone < 2)
    }
  })
  it('lleva 3 ayudas distintas como máximo y acumula usos', () => {
    const run = make()
    for (const id of ['letter', 'skip', 'ice']) expect(addHelper(run, id)).toBe(true)
    expect(addHelper(run, 'shield')).toBe(false)
    expect(addHelper(run, 'ice')).toBe(true)
    spendHelper(run, 'ice'); spendHelper(run, 'ice')
    expect(run.helpers.map(h => h.id)).toEqual(['letter', 'skip'])
  })
  it('las reliquias cambian vidas, monedas, precios y enemigo', () => {
    const run = make(), before = enemyFor(run, 'battle').cps
    for (const id of ['heart', 'purse', 'coupon', 'anchor', 'boots']) addRelic(run, id)
    expect(run).toMatchObject({ lives: 4, maxLives: 4 })
    expect(earn(run, 20)).toBe(25)
    expect(priceOf(run, 40)).toBe(30)
    expect(enemyFor(run, 'battle').cps).toBeLessThan(before)
    expect(enemyFor(run, 'battle').delay).toBe(3000)
    heal(run)
    expect(run.lives).toBe(4)
  })
  it('hay texto para cada tipo de batalla', () => {
    const run = make()
    for (const kind of ['battle', 'hard', 'mini', 'boss']) {
      expect(battleTokens(run, kind, rngFor(run, 't')).every(w => w.length)).toBe(true)
    }
  })
})
