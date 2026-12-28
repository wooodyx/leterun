import { initial } from '../engine/typing.js'
import { pick } from '../engine/rng.js'

/* Bloques de color: el fondo, la tinta y la palabra son tres colores distintos. Se escribe la palabra; lo demás despista. */
export const COLORS = {
  red: { hex: '#C0362C', es: 'rojo', en: 'red' },
  blue: { hex: '#2B57B5', es: 'azul', en: 'blue' },
  green: { hex: '#23703A', es: 'verde', en: 'green' },
  black: { hex: '#14202F', es: 'negro', en: 'black' },
  white: { hex: '#F3EFE2', es: 'blanco', en: 'white' },
  yellow: { hex: '#FFD65A', es: 'amarillo', en: 'yellow' },
  orange: { hex: '#FF9A3D', es: 'naranja', en: 'orange' },
  purple: { hex: '#6B3FB0', es: 'morado', en: 'purple' },
  pink: { hex: '#FF9CC6', es: 'rosado', en: 'pink' },
  sky: { hex: '#8FD0FF', es: 'celeste', en: 'sky' },
  mint: { hex: '#7DE0C8', es: 'turquesa', en: 'turquoise' },
  brown: { hex: '#6E4420', es: 'marrón', en: 'maroon' },
  gray: { hex: '#C3CBCE', es: 'gris', en: 'gray' },
  gold: { hex: '#E0B53A', es: 'dorado', en: 'gold' },
  lilac: { hex: '#CDA8FF', es: 'lila', en: 'lilac' },
  indigo: { hex: '#33307E', es: 'índigo', en: 'indigo' },
}
const light = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a, b) => {
  const [x, y] = [light(a), light(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
const ids = Object.keys(COLORS)
/* solo parejas que se leen bien */
const PAIRS = ids.flatMap(bg => ids.filter(ink => contrast(COLORS[bg].hex, COLORS[ink].hex) >= 4.5).map(ink => [bg, ink]))

/* bloque cuya palabra no empieza como las que ya están en pantalla */
export const drawBlock = (lang, used = [], rng = Math.random) => {
  const taken = new Set(used.map(initial))
  const word = pick(ids.filter(id => !taken.has(initial(COLORS[id][lang]))), rng)
  const [bg, ink] = pick(PAIRS.filter(p => !p.includes(word)), rng)
  return { text: COLORS[word][lang], bg: COLORS[bg].hex, ink: COLORS[ink].hex }
}
