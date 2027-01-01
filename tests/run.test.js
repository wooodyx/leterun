import { describe, expect, it } from 'vitest'
import { ADVENTURE } from '../src/domain/balance.js'
import { bossOf, landOf, miniOf, addBlocks, addHelper, addRelic, atExit, battleTokens, bossPowers, earn, enemyFor, enter, fallFor, heal, newRun, nextZone, priceOf, reachable, rngFor, spendHelper, upgrade, xpOf } from '../src/domain/run.js'

const make = () => newRun({ seed: 'z', lang: 'es', level: 'normal', biome: 6 })

describe('partida de Aventura', () => {
  it('tres rondas son 3 mapas de 3 pasos: los intermedios terminan en minijefe o camino normal, y solo el último en boss', () => {
    const run = make()
    for (let zone = 0; zone < 3; zone++) {
      while (run.row < run.map.rows.length - 1) enter(run, reachable(run).at(-1))
      expect(run.map.rows).toHaveLength(4)
      expect(run.map.rows.at(-1)).toEqual(zone < 2 ? ['mini', 'battle'] : ['boss'])
      expect(atExit(run)).toBe(zone < 2)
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
  it('todas las rondas son del bioma elegido', () => {
    const at = biome => newRun({ seed: 'z', lang: 'es', level: 'normal', biome }).biomes
    expect([0, 3, 6].map(at)).toEqual([[0], [3, 3], [6, 6, 6]])
    for (let s = 0; s < 50; s++) expect(newRun({ seed: s, lang: 'es', level: 'normal', open: 3 }).biomes[0]).toBeLessThan(3)
  })
  it('cada ronda tiene un mapa distinto', () => {
    const run = make(), first = JSON.stringify(run.map.rows.slice(0, 3))
    nextZone(run)
    expect(JSON.stringify(run.map.rows.slice(0, 3))).not.toBe(first)
  })
  it('las partidas de una ronda van de menos a más', () => {
    const solo = [0, 1, 2].map(biome => newRun({ seed: 'z', lang: 'es', level: 'normal', biome }))
    const speed = solo.map(r => enemyFor(r, 'battle').cps), xp = solo.map(xpOf)
    for (const list of [speed, xp]) expect(list).toEqual([...list].sort((m, n) => m - n))
    expect(new Set(speed).size).toBe(3)
    for (const r of solo) expect(nextZone(r)).toBe(false)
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
    delete old.hero; delete old.biomes; delete old.topic
    expect(upgrade(old)).toMatchObject({ hero: 'lete', biomes: [0, 1, 2], topic: '', lives: 3 })
    expect(upgrade(null)).toBe(null)
  })
  it('una partida con tema es de una ronda, con su paisaje, su boss y un minijefe suyo que no cambia', () => {
    const at = topic => newRun({ seed: 'z', lang: 'es', level: 'normal', topic })
    const space = at('espacio')
    expect(space.biomes).toEqual([1])
    expect(space.map.rows.flat()).toContain('mini')
    expect([landOf(space), bossOf(space)]).toEqual([8, 'espacio'])
    expect(['cazacometas', 'satelite']).toContain(miniOf(space))
    expect(miniOf(space)).toBe(miniOf(JSON.parse(JSON.stringify(space))))
    expect(miniOf(at('fisica'))).toBe('')
    expect([landOf(make()), bossOf(make()), miniOf(make())]).toEqual([7, '7', ''])
  })
  it('a mitad de la pelea, el boss siempre pasa al modo disparos', () => {
    for (let s = 0; s < 50; s++) expect(bossPowers(rngFor(make(), s))[1]).toBe('shots')
    const { shots, boss } = ADVENTURE
    expect(boss.at[1]).toBe(0.5)
    expect(shots.push).toBeGreaterThan(shots.back)
  })
  it('las palabras del boss caen más rápido cuanto más difícil es la partida', () => {
    const at = level => fallFor(newRun({ seed: 'z', lang: 'es', level, biome: 0 }), 'shots').fallMs
    expect(at('easy')).toBeGreaterThan(at('normal'))
    expect(at('normal')).toBeGreaterThan(at('hard'))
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
