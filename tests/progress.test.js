import { expect, it } from 'vitest'
import { ADVENTURE, PROGRESS } from '../src/domain/balance.js'
import { levelFor, levelInfo, levelOf, openBiomes } from '../src/domain/progress.js'
import { newRun } from '../src/domain/run.js'

it('empieza con 3 biomas y el último nivel los abre todos', () => {
  expect(openBiomes(0)).toBe(3)
  expect(openBiomes(1e6)).toBe(ADVENTURE.biomes)
  expect(PROGRESS.zoneXp).toHaveLength(Math.max(...ADVENTURE.rounds))
  expect(PROGRESS.soloXp).toHaveLength(ADVENTURE.rounds.filter(n => n === 1).length)
})
it('superar una zona sube un nivel como mucho', () => {
  for (let xp = 0; xp < 1200; xp += 10) for (const n of [...PROGRESS.zoneXp, ...PROGRESS.soloXp]) expect(levelOf(xp + n) - levelOf(xp)).toBeLessThanOrEqual(1)
})
it('cada bioma se abre justo en el nivel que anuncia', () => {
  for (let i = 0; i < ADVENTURE.biomes; i++) expect(openBiomes(PROGRESS.levels[levelFor(i) - 1])).toBeGreaterThan(i)
  for (let i = 3; i < ADVENTURE.biomes; i++) expect(openBiomes(PROGRESS.levels[levelFor(i) - 1] - 1)).toBe(i)
})
it('informa lo que falta para el siguiente nivel', () => {
  expect(levelInfo(150)).toEqual({ level: 2, have: 50, need: 200 })
  expect(levelInfo(5000).need).toBe(0)
})
it('al azar solo salen biomas abiertos', () => {
  for (let s = 0; s < 100; s++) for (const b of newRun({ seed: s, lang: 'es', level: 'normal', open: 4 }).biomes) expect(b).toBeLessThan(4)
})
