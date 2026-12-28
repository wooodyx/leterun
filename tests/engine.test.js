import { describe, expect, it, vi } from 'vitest'
import { createDouble, createTyper } from '../src/engine/typing.js'

const write = (t, s) => { for (const c of s) t.type(c) }
const words = (...texts) => texts.map((text, id) => ({ id, text }))

describe('motor de escritura', () => {
  it('la primera letra elige la palabra y la última la completa', () => {
    const onWord = vi.fn()
    const t = createTyper({ words: words('sol', 'camión'), onWord })
    write(t, 'camió')
    expect(t.active().text).toBe('camión')
    write(t, 'n')
    expect(onWord).toHaveBeenCalledWith(expect.objectContaining({ text: 'camión' }))
    expect(t.st).toMatchObject({ activeId: null, errors: 0 })
  })
  it('exige la tilde y no escribe la letra equivocada', () => {
    const t = createTyper({ words: words('camión') })
    write(t, 'camio')
    expect(t.st).toMatchObject({ pos: 4, errors: 1 })
    write(t, 'ó')
    expect(t.st.pos).toBe(5)
  })
  it('acepta mayúsculas y minúsculas', () => {
    const t = createTyper({ words: words('Bajo') })
    write(t, 'b')
    expect(t.st.pos).toBe(1)
  })
  it('una palabra no hereda el temblor de los errores anteriores', () => {
    const typer = createTyper({ words: [{ id: 1, text: 'sol' }, { id: 2, text: 'mar' }] })
    for (const c of 'sxx') typer.type(c)
    typer.release()
    typer.type('m')
    expect(typer.st.shake - typer.active().born).toBe(0)
    typer.type('x')
    expect(typer.st.shake - typer.active().born).toBe(1)
  })
  it('en el boss un error reinicia la palabra, salvo que se perdone', () => {
    let pardon = false
    const t = createTyper({ words: [{ id: 1, text: 'murciélago', strict: true }], onError: () => pardon })
    write(t, 'murx')
    expect(t.st).toMatchObject({ pos: 0, activeId: 1 })
    pardon = true
    write(t, 'murx')
    expect(t.st).toMatchObject({ pos: 3, errors: 1 })
  })
  it('soltar la palabra permite elegir otra', () => {
    const t = createTyper({ words: words('sol', 'mar') })
    write(t, 'so')
    t.release()
    write(t, 'm')
    expect(t.active().text).toBe('mar')
  })
  it('la ayuda de letras no pasa a la palabra siguiente', () => {
    const t = createTyper({ words: words('sol'), onWord: () => t.setWords([{ id: 9, text: 'mar' }]) })
    write(t, 's')
    t.fill(3)
    expect(t.st).toMatchObject({ activeId: null, pos: 0 })
    expect(t.st.words[0].text).toBe('mar')
  })
  it('doble pulsación: dentro del tiempo y sin encadenar tres', () => {
    const d = createDouble(300)
    expect([d(0), d(200), d(350), d(900)]).toEqual([false, true, false, false])
  })
})
