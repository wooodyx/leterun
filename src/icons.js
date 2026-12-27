/* SVG del diseño como texto, para dibujarlos dentro de la página sin pedir archivos sueltos. */
const load = files => Object.fromEntries(Object.entries(files).map(([path, raw]) => [path.split('/').pop().replace('.svg', ''), raw]))
const inner = raw => raw.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '')

export const ICONS = load(import.meta.glob('./assets/svg/iconos/*.svg', { eager: true, query: '?raw', import: 'default' }))
export const CHARS = load(import.meta.glob('./assets/svg/personajes/*.svg', { eager: true, query: '?raw', import: 'default' }))
export const ZONES = load(import.meta.glob('./assets/svg/zonas/*.svg', { eager: true, query: '?raw', import: 'default' }))
export const SCENES = load(import.meta.glob('./assets/svg/escenas/*.svg', { eager: true, query: '?raw', import: 'default' }))
for (const set of [ICONS, CHARS, ZONES, SCENES]) for (const k in set) set[k] = inner(set[k])

/* id del juego → archivo de iconos/ */
export const ICON_OF = {
  letter: 'letras', skip: 'omitir', shield: 'escudo', ice: 'hielo', turbo: 'turbo',
  pardon: 'paloma', boots: 'botas', purse: 'bolsa', heart: 'corazon', clock: 'reloj', bag: 'mochila', coupon: 'cupon', anchor: 'ancla',
  battle: 'batalla', hard: 'ardua', timed: 'contrarreloj', mini: 'minijefe', event: 'evento', shop: 'tienda', night: 'noche', boss: 'boss',
  help: 'tecla', settings: 'ajustes', adventure: 'mapa', race: 'bandera', coins: 'moneda',
}
