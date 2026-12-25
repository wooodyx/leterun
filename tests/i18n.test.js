import 'vue' // antes de simular document
import { expect, it, vi } from 'vitest'

vi.stubGlobal('document', { documentElement: {} })
const { DICTS } = await import('../src/i18n.js')

it('los dos idiomas tienen las mismas claves y variables', () => {
  expect(Object.keys(DICTS.en).sort()).toEqual(Object.keys(DICTS.es).sort())
  const vars = s => (String(s).match(/\{\w+\}/g) || []).sort()
  for (const k of Object.keys(DICTS.es)) expect(vars(DICTS.en[k]), k).toEqual(vars(DICTS.es[k]))
})
