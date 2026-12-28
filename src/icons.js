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
  dash: 'impulso', mist: 'niebla', guard: 'yunque',
  ink: 'tinta', rush: 'embestida', wall: 'bloques', shots: 'disparo', random: 'evento',
  letter: 'letras', skip: 'omitir', shield: 'escudo', ice: 'hielo', turbo: 'turbo',
  pardon: 'paloma', boots: 'botas', purse: 'bolsa', heart: 'corazon', clock: 'reloj', bag: 'mochila', coupon: 'cupon', anchor: 'ancla',
  battle: 'batalla', hard: 'ardua', timed: 'contrarreloj', blocks: 'bloques', mini: 'minijefe', event: 'evento', shop: 'tienda', night: 'noche', boss: 'boss',
  help: 'tecla', settings: 'ajustes', adventure: 'mapa', race: 'bandera', coins: 'moneda',
}

/* color de la ficha de cada objeto en el inventario: variable de tokens.css (con su -edge) */
export const TONE_OF = {
  dash: 'accent', mist: 'c3', guard: 'c2', letter: 'key', skip: 'c4', shield: 'c2', ice: 'ice',
  pardon: 'c4', boots: 'c3', purse: 'key', heart: 'key', clock: 'c2', bag: 'c4', coupon: 'accent', anchor: 'ice',
}

/* color (el de --c0 a --c4) y adorno de cada héroe; el dibujo base es el jugador amarillo */
export const HERO_LOOK = {
  lete: { color: 0, fill: '#FFD65A', edge: '#C29A24', extra: '' },
  bruma: { color: 3, fill: '#C79BFF', edge: '#8A62BF', extra: '<path d="M-25 0C-27 -32 -4 -30 12 -42C10 -32 26 -26 25 0C16 -15 -16 -15 -25 0z" fill="#5E4791"/><path d="M12 -42C10 -32 26 -26 25 0C22 -6 18 -9 12 -11C14 -22 8 -30 12 -42z" fill="#4A3F74"/>' },
  yunque: { color: 2, fill: '#6FD3C1', edge: '#3F9A8A', extra: '<path d="M-24 -8a24 22 0 0 1 48 0z" fill="#B9B39D"/><path d="M-24 -8a24 22 0 0 1 24-22v22z" fill="#F3EFE2"/><path d="M-27 -11h54v6h-54z" fill="#5B7F85"/><path d="M-3 -34h6v23h-6z" fill="#FF6B57"/>' },
}
/* cambia al jugador amarillo de un dibujo por el héroe elegido */
export const asHero = (svg, hero) => {
  const { fill, edge, extra } = HERO_LOOK[hero]
  return svg.replace('r="22" fill="#C29A24"/><circle r="22" fill="#FFD65A"/>', `r="22" fill="${edge}"/><circle r="22" fill="${fill}"/>${extra}`)
}
