import { reactive } from 'vue'

/* Motor de escritura, común a Aventura y Carrera.
   - La primera letra elige la palabra; una letra equivocada no se escribe, solo cuenta como error.
   - La palabra se completa con su última letra. Mayúsculas y minúsculas valen igual; las tildes son obligatorias.
   - word: { id, text, strict, born } · strict (boss): un error devuelve la palabra al inicio.
   - born: errores que había al elegirla. Lo que tiembla es shake - born, para que no herede los errores de otra. */
export const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const initial = text => fold(text)[0]
const same = (a, b) => a.toLowerCase() === b.toLowerCase()

/* lo que pasa con cada letra buena (hit) o equivocada (miss), en cualquier pantalla: lo pone engine/sound.js */
export const hooks = { hit: () => {}, miss: () => {} }

/* onError devuelve true si el error queda perdonado (escudo, reliquia) */
export const createTyper = ({ words = [], onWord, onError } = {}) => {
  const st = reactive({ words, activeId: null, pos: 0, errors: 0, shake: 0, blocked: false })
  const active = () => st.words.find(w => w.id === st.activeId) || null
  const release = () => { st.activeId = null; st.pos = 0 }

  const advance = (w) => {
    if (st.activeId !== w.id) w.born = st.shake
    st.activeId = w.id
    st.pos++
    hooks.hit()
    if (st.pos < w.text.length) return
    release()
    onWord?.(w)
  }
  const miss = (w) => {
    st.shake++
    hooks.miss()
    if (onError?.(w)) return
    st.errors++
    if (w?.strict) st.pos = 0
  }
  const type = (ch) => {
    if (st.blocked) return
    const w = active() || st.words.find(x => same(x.text[0], ch))
    if (w && same(w.text[st.pos], ch)) advance(w)
    else miss(w)
  }
  /* escribe n letras solas en la palabra activa (o en la primera), sin pasar a la siguiente */
  const fill = (n) => {
    const w = active() || st.words[0]
    if (!w || st.blocked) return
    const times = Math.min(n, w.text.length - st.pos)
    for (let i = 0; i < times; i++) advance(w)
  }
  const setWords = (list) => {
    st.words = list
    if (!active()) release()
  }
  return { st, active, type, fill, release, setWords }
}

/* detector de doble pulsación; tras acertar, hacen falta otras dos */
export const createDouble = (ms) => {
  let last = -Infinity
  return (now = performance.now()) => {
    const hit = now - last <= ms
    last = hit ? -Infinity : now
    return hit
  }
}
