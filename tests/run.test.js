import { describe, expect, it } from 'vitest'
import { ADVENTURE } from '../src/domain/balance.js'
import { addBlocks, addHelper, addRelic, battleTokens, bossPowers, earn, enemyFor, enter, heal, newRun, nextZone, priceOf, reachable, rngFor, spendHelper, upgrade } from '../src/domain/run.js'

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
  it('cada partida cruza 3 biomas distintos, y entre muchas salen los 7', () => {
    const seen = new Set()
    for (let s = 0; s < 100; s++) {
      const { biomes } = newRun({ seed: s, lang: 'es', level: 'normal' })
      expect(new Set(biomes).size).toBe(3)
      biomes.forEach(b => seen.add(b))
    }
    expect(seen.size).toBe(ADVENTURE.biomes)
  })
  it('respeta la ruta elegida y completa al azar lo que falte', () => {
    const route = biomes => newRun({ seed: 'z', lang: 'es', level: 'normal', biomes }).biomes
    expect(route([6, 0, 4])).toEqual([6, 0, 4])
    for (const b of [[], [5], [5, 2]]) {
      expect(route(b).slice(0, b.length)).toEqual(b)
      expect(new Set(route(b)).size).toBe(3)
    }
  })
  it('un boss usa un poder distinto en cada punto', () => {
    for (let s = 0; s < 50; s++) expect(new Set(bossPowers(rngFor(make(), s))).size).toBe(ADVENTURE.boss.at.length)
  })
  it('cada héroe empieza con sus vidas y sus huecos', () => {
    const bruma = newRun({ seed: 'z', lang: 'es', level: 'normal', hero: 'bruma' })
    expect(bruma).toMatchObject({ lives: 2, maxLives: 2 })
    const yunque = newRun({ seed: 'z', lang: 'es', level: 'normal', hero: 'yunque' })
    expect(['letter', 'skip', 'ice'].map(id => addHelper(yunque, id))).toEqual([true, true, false])
  })
  it('una partida guardada antes de los héroes sigue sirviendo', () => {
    const old = make()
    delete old.hero; delete old.biomes
    expect(upgrade(old)).toMatchObject({ hero: 'lete', biomes: [0, 1, 2], lives: 3 })
    expect(upgrade(null)).toBe(null)
  })
  it('los bloques se meten entre las palabras sin tocar la frase, y nunca contra un boss', () => {
    let total = 0
    for (let s = 0; s < 200; s++) {
      const run = { ...make(), zone: s % 3 }, words = battleTokens(run, 'hard', rngFor(run, s))
      const { tokens, blocks } = addBlocks(run, 'hard', words, rngFor(run, `b${s}`))
      const at = Object.keys(blocks).map(Number)
      total += at.length
      expect(tokens.filter((_, i) => !blocks[i])).toEqual(words)
      for (const i of at) {
        expect(i).toBeGreaterThan(0)
        expect(i).toBeLessThan(tokens.length - 1)
        expect(tokens[i]).toBe(blocks[i].text)
      }
      expect(addBlocks(run, 'boss', words, Math.random)).toEqual({ tokens: words, blocks: {} })
    }
    expect(total).toBeGreaterThan(100)
  })
  it('hay texto para cada tipo de batalla', () => {
    const run = make()
    for (const kind of ['battle', 'hard', 'mini', 'boss']) {
      expect(battleTokens(run, kind, rngFor(run, 't')).every(w => w.length)).toBe(true)
    }
  })
})
