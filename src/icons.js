import { bossOf, miniOf } from './domain/run.js'

/* SVG del diseño como texto, para dibujarlos dentro de la página sin pedir archivos sueltos. */
const load = files => Object.fromEntries(Object.entries(files).map(([path, raw]) => [path.split('/').pop().replace('.svg', ''), raw]))
/* identificadores propios para cada copia de un SVG: sus degradados se buscan por id en toda la página */
export const uniq = (svg, id) => svg.replace(/(id="|url\(#)/g, `$1${id}-`)
const inner = raw => raw.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')

export const ICONS = load(import.meta.glob('./assets/svg/iconos/*.svg', { eager: true, query: '?raw', import: 'default' }))
/* personajes de cuerpo entero (héroes con su cara, enemigos, bosses y corredores), y biomas de pantalla completa por número de zona */
export const FIGHTERS = load(import.meta.glob('./assets/svg/luchadores/*.svg', { eager: true, query: '?raw', import: 'default' }))
export const LANDS = load(import.meta.glob('./assets/svg/biomas/*.svg', { eager: true, query: '?raw', import: 'default' }))
/* escenas ya compuestas: traen marcas donde va cada personaje. Se usan con Picture */
export const PICTURES = load(import.meta.glob('./assets/svg/cuadros/*.svg', { eager: true, query: '?raw', import: 'default' }))
export const BOXES = Object.fromEntries(Object.entries(PICTURES).map(([k, raw]) => [k, raw.match(/viewBox="([^"]+)"/)[1]]))
for (const set of [ICONS, FIGHTERS, LANDS, PICTURES]) for (const k in set) set[k] = inner(set[k])
/* dormido: el de siempre con los ojos cerrados */
for (const h of ['lete', 'bruma', 'yunque']) FIGHTERS[`${h}-duerme`] = FIGHTERS[`${h}-ok`].replace(/<g class="ojos">.*?<\/g>/s, '<path d="M-2 -4c2 7 14 7 16 0M20 -4c2 7 12 7 14 0" fill="none" stroke="#10292F" stroke-width="4" stroke-linecap="round"/>')

/* contrincante de un combate: archivo de luchadores/ */
export const fighterOf = (kind, run) => {
  switch (kind) {
    case 'boss': return `boss-${bossOf(run)}`
    case 'mini': return ['minijefe', miniOf(run)].filter(Boolean).join('-')
    default: return 'enemigo'
  }
}
/* cada dibujo está hecho a su tamaño: esto los iguala donde la escena espera a un enemigo o a un boss */
const FIT = { enemigo: [1, 2.6], minijefe: [0.62, 1.6], boss: [0.42, 1] }
const fitted = (name, i) => `<g transform="scale(${FIT[name.split('-')[0]][i]})">${FIGHTERS[name]}</g>`
/* pone a los personajes en las marcas de una escena o de un paisaje */
export const cast = (svg, { hero = 'lete', foe = 'enemigo' } = {}) => svg
  .replace(/<!--(heroe|lete|bruma|yunque) (\w+)-->/g, (_, who, face) => FIGHTERS[`${who === 'heroe' ? hero : who}-${face}`] || FIGHTERS[`${who}-ok`])
  .replace(/<!--corredor (\d)-->/g, (_, n) => FIGHTERS[`corredor-${n}`])
  .replace('<!--enemigo-->', () => fitted(foe, 0)).replace('<!--boss-->', () => fitted(foe, 1))

/* id del juego → archivo de iconos/ */
export const ICON_OF = {
  dash: 'impulso', mist: 'niebla', guard: 'yunque',
  ink: 'tinta', rush: 'embestida', wall: 'bloques', shots: 'disparo', random: 'evento',
  letter: 'letras', skip: 'omitir', shield: 'escudo', ice: 'hielo', turbo: 'turbo',
  pardon: 'paloma', boots: 'botas', purse: 'bolsa', heart: 'corazon', clock: 'reloj', bag: 'mochila', coupon: 'cupon', anchor: 'ancla',
  battle: 'batalla', hard: 'ardua', timed: 'contrarreloj', blocks: 'bloques', mini: 'minijefe', event: 'evento', shop: 'tienda', night: 'noche', boss: 'boss',
  topics: 'atomo', movies: 'claqueta',
  help: 'tecla', settings: 'ajustes', adventure: 'mapa', race: 'bandera', coins: 'moneda',
}
