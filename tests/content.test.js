import { describe, expect, it } from 'vitest'
import { WORDS, bucketOf, drawMany } from '../src/domain/words.js'
import { ADVENTURE } from '../src/domain/balance.js'
import { COLORS, contrast, drawBlock } from '../src/domain/blocks.js'
import { PHRASES } from '../src/domain/phrases.js'
import { makeMap, SHAPES, stepsOf } from '../src/domain/map.js'
import { createRng } from '../src/engine/rng.js'
import { initial } from '../src/engine/typing.js'

describe('textos', () => {
  it.each(['es', 'en'])('%s: cada grupo tiene variedad y ninguna palabra trae símbolos', (lang) => {
    for (const list of Object.values(WORDS[lang])) {
      expect(new Set(list.map(initial)).size).toBeGreaterThan(14)
      for (const w of list) expect(w).toMatch(/^[a-záéíóúüñ]+$/)
    }
  })
  it.each(['es', 'en'])('%s: nunca hay dos palabras con la misma inicial en pantalla', (lang) => {
    const rng = createRng('x')
    for (let i = 0; i < 300; i++) {
      const w = drawMany(lang, ['s', 'm', 'l', 'b', 'b', 'b'], rng)
      expect(new Set(w.map(initial)).size).toBe(6)
      expect(w.map(bucketOf)).toEqual(['s', 'm', 'l', 'b', 'b', 'b'])
    }
  })
  it('las frases solo usan caracteres que se pueden teclear', () => {
    for (const { epic, boss } of Object.values(PHRASES)) {
      for (const p of [...epic, ...boss.flat()]) expect(p).toMatch(/^[a-záéíóúüñA-ZÁÉÍÓÚÑ ,.;:'-]+$/)
    }
  })
  it('hay dos textos de boss por bioma', () => {
    for (const { boss } of Object.values(PHRASES)) expect(boss.map(b => b.length)).toEqual(Array(ADVENTURE.biomes).fill(2))
  })
  it('cada boss en español lleva al menos 8 tildes', () => {
    for (const p of PHRASES.es.boss.flat()) expect(p.match(/[áéíóú]/g).length).toBeGreaterThanOrEqual(8)
  })
})

describe('bloques de color', () => {
  it.each(['es', 'en'])('%s: se leen, engañan y no repiten inicial', (lang) => {
    const rng = createRng('c'), hexOf = Object.fromEntries(Object.values(COLORS).map(c => [c[lang], c.hex]))
    for (let i = 0; i < 500; i++) {
      const list = []
      for (let n = 0; n < ADVENTURE.wall.max; n++) list.push(drawBlock(lang, list.map(b => b.text), rng))
      expect(new Set(list.map(b => initial(b.text))).size).toBe(list.length)
      for (const b of list) {
        expect(contrast(b.bg, b.ink)).toBeGreaterThanOrEqual(4.5)
        expect(new Set([hexOf[b.text], b.bg, b.ink]).size).toBe(3)
      }
    }
  })
})

describe('mapa', () => {
  it('es igual con la misma semilla', () => expect(makeMap('a', 1, 'short')).toEqual(makeMap('a', 1, 'short')))
  it('el primero tiene 3 pasos, el segundo 5, el tercero es mixto y los de las rutas, 3', () => {
    expect([0, 1, 3, 4, 5, 6].map(stepsOf)).toEqual([3, 5, 3, 3, 3, 3])
    for (let s = 0; s < 50; s++) expect(makeMap(s, 0, 'mix').rows.map(r => r.length).slice(0, 5)).toEqual([1, 3, 1, 3, 1])
  })
  it('todos los nodos están conectados y hay descanso antes del final', () => {
    const shapes = Object.keys(SHAPES)
    for (let s = 0; s < 360; s++) {
      const shape = shapes[s % 3], exit = s % 2 === 1, { rows, edges } = makeMap(s, s % 3, shape, exit)
      expect(rows).toHaveLength(SHAPES[shape].length + 1)
      expect(rows.at(-1)).toEqual(exit ? ['mini', 'battle'] : ['boss'])
      expect(rows.at(-2)).toEqual(expect.arrayContaining(['night', 'shop']))
      if (exit) expect(edges.at(-1)).toHaveLength(rows.at(-2).length * 2) // desde todos se puede elegir
      edges.forEach((e, r) => {
        expect(rows[r].length).toBeLessThanOrEqual(3)
        expect(new Set(rows[r]).size).toBe(rows[r].length)
        expect(new Set(e.map(x => x[0])).size).toBe(rows[r].length)
        expect(new Set(e.map(x => x[1])).size).toBe(rows[r + 1].length)
      })
    }
  })
})
