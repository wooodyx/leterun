<script setup>
import { computed, ref } from 'vue'
import { tapOnly } from '../engine/keyboard.js'
import { narrow } from '../engine/narrow.js'
import { NODES } from '../domain/map.js'
import { biomeOf, hasExit, reachable } from '../domain/run.js'
import { FIGHTERS, ICONS, ICON_OF, uniq } from '../icons.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import Landscape from './Landscape.vue'
import OptionCard from './OptionCard.vue'

/* still: solo para mirar, sin elegir (debajo de la ventana de reliquias) */
const props = defineProps({ run: { type: Object, required: true }, still: Boolean })
const emit = defineEmits(['enter'])
const hover = ref(null)

/* dos dibujos del mismo mapa: a lo ancho, o de abajo arriba en móvil, con todo más pequeño (k). from y to: por dónde avanza · last: hasta dónde llegan los nodos si al final está el boss, que ocupa más · mid y gap: el otro eje */
const WIDE = { box: '0 0 1200 400', from: 90, to: 1050, last: 850, mid: 200, gap: 136, k: 1, boss: 0.56 }
const TALL = { box: '0 0 400 530', up: true, from: 490, to: 86, last: 205, mid: 200, gap: 134, k: 0.6, boss: 0.3 }
/* con muchos pasos, en móvil los nodos van más pequeños para no pisarse */
const LONG = { ...TALL, from: 506, last: 190, k: 0.44 }
const size = computed(() => (!narrow.value ? WIDE : props.run.map.rows.length > 5 ? LONG : TALL))

const last = computed(() => props.run.map.rows.length - 1)
const exit = computed(() => hasExit(props.run))
/* row -1 es la salida */
const at = (row, col) => {
  const s = size.value, n = props.run.map.rows[row]?.length ?? 1
  const wave = n > 1 ? ((row * 3 + col * 2) % 5 - 2) * 8 * s.k : 0 // desnivel fijo, para que no parezca una tabla
  const rows = exit.value ? last.value + 1 : last.value, end = exit.value ? s.to : s.last // sin salida, la última fila es el boss
  const along = row >= rows ? s.to : s.from + (row + 1) * (end - s.from) / rows, side = s.mid + (col - (n - 1) / 2) * s.gap * (n === 2 ? 1.35 : 1)
  return s.up ? { x: side, y: along + wave } : { x: along, y: side + wave }
}
const curve = (a, b) => (size.value.up ? `M${a.x} ${a.y}C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}` : `M${a.x} ${a.y}C${(a.x + b.x) / 2} ${a.y} ${(a.x + b.x) / 2} ${b.y} ${b.x} ${b.y}`)

const next = computed(() => reachable(props.run))
const isNext = (row, col) => next.value.some(n => n.row === row && n.col === col)
const been = (row, col) => props.run.path[row] === col
const stateOf = (row, col) => {
  if (been(row, col)) return 'been'
  if (!isNext(row, col)) return 'far'
  return hover.value === col ? 'open hover' : 'open'
}
/* los iconos usan tres colores: en los nodos lejanos se apagan */
const TINT = { '#F3EFE2': '#9FBCC1', '#FF6B57': '#6F8F95', '#10292F': '#35525A' }
const drawing = (kind, state) => {
  const name = ICON_OF[kind]
  return state === 'far' ? ICONS[name].replace(/#[0-9A-F]{6}/g, c => TINT[c] || c) : ICONS[`${name}-sobre-tecla`]
}
/* lado de la tecla según lo que importa ahora */
const SIDE = { far: 68, been: 78, open: 84, 'open hover': 96 }
const nodes = computed(() => props.run.map.rows.slice(0, exit.value ? undefined : -1).flatMap((kinds, row) => kinds.map((kind, col) => {
  const state = stateOf(row, col)
  return { key: `${row}-${col}`, state, here: props.run.row === row && props.run.col === col, w: SIDE[state], svg: drawing(kind, state), ...at(row, col) }
})))
const boss = computed(() => ({ ...at(last.value, 0), state: stateOf(last.value, 0) }))
const here = computed(() => at(props.run.row, Math.max(0, props.run.col ?? 0)))
const heroArt = uniq(FIGHTERS[`${props.run.hero}-ok`], 'mh'), bossArt = computed(() => uniq(FIGHTERS[`boss-${biomeOf(props.run) + 1}`], 'mb'))
const lines = computed(() => {
  const list = props.run.map.rows[0].map((_, col) => ({ a: [-1, 0], b: [0, col], on: been(0, col), open: props.run.row < 0 }))
  props.run.map.edges.forEach((edges, row) => edges.forEach(([i, j]) => list.push({
    a: [row, i], b: [row + 1, j], on: been(row, i) && been(row + 1, j), open: props.run.row === row && props.run.col === i,
  })))
  /* las que importan van encima */
  return list.map(l => ({ d: curve(at(...l.a), at(...l.b)), on: l.on, open: l.open, hover: l.open && hover.value === l.b[1] })).sort((a, b) => (a.on + a.open) - (b.on + b.open))
})
const intro = computed(() => {
  if (props.still) return t('mapNext')
  const { row } = props.run, n = next.value.length
  if (row < 0 && n > 1) return t(tapOnly.value ? 'mapStartTap' : 'mapStart')
  if (row === last.value - 1) return t(exit.value ? 'mapExit' : 'mapBoss')
  if (row === last.value - 2 && !exit.value) return t('mapLast')
  return n === 1 ? t('mapOne') : t('mapMany', { n })
})
/* en la salida, la batalla sencilla es el camino normal */
const nameOf = ({ row, kind }) => (kind === 'battle' && exit.value && row === last.value ? 'pathNormal' : `n_${kind}`)
const options = computed(() => next.value.map(n => ({
  id: n.col, icon: n.kind, strict: n.kind === 'mini' || n.kind === 'boss', title: t(nameOf(n)), desc: t(`${nameOf(n)}_d`), len: NODES[n.kind].wordLen,
})))
const go = col => emit('enter', next.value.find(n => n.col === col))
</script>

<!-- eslint-disable vue/no-v-html -- SVG propios, incluidos en el proyecto -->
<template>
  <div class="act">
    <Landscape :zone="biomeOf(run) + 1" :dim=".3" />
    <section class="land">
      <svg class="map alive" :viewBox="size.box" role="img" :aria-label="t('mapOf', { n: run.zone + 1 })">
        <defs>
          <linearGradient id="map-key" x2="0" y2="1"><stop stop-color="#fffdf6" /><stop offset="1" stop-color="#e6dec6" /></linearGradient>
          <linearGradient id="map-gold" x2="0" y2="1"><stop stop-color="#ffeda6" /><stop offset="1" stop-color="#ffc83a" /></linearGradient>
          <radialGradient id="map-glow"><stop stop-color="#ffe88a" stop-opacity=".65" /><stop offset="1" stop-color="#ffe88a" stop-opacity="0" /></radialGradient>
        </defs>
        <g v-for="(l, i) in lines" :key="i" class="road" :class="{ on: l.on, open: l.open, hover: l.hover }" :style="{ '--k': size.k }"><path class="bed" :d="l.d" /><path class="dots" :d="l.d" /></g>
        <g :transform="`translate(${at(-1, 0).x} ${at(-1, 0).y}) scale(${size.k})`"><ellipse cy="14" rx="54" ry="20" class="shadow" /><ellipse rx="46" ry="17" fill="#c0861c" /><ellipse cy="-6" rx="46" ry="17" fill="url(#map-gold)" /></g>
        <g v-for="n in nodes" :key="n.key" class="node" :class="n.state" :transform="`translate(${n.x} ${n.y}) scale(${size.k * n.w / 84})`">
          <circle v-if="n.state === 'open hover'" r="92" fill="url(#map-glow)" />
          <ellipse cy="58" rx="48" ry="12.500" class="shadow" />
          <rect x="-42" y="-26" width="84" height="84" rx="15" class="low" /><rect x="-42" y="-31" width="84" height="84" rx="15" class="side" /><rect x="-42" y="-42" width="84" height="84" rx="15" class="top" />
          <g transform="translate(-26.900 -26.900) scale(2.242)" v-html="n.svg" />
          <g v-if="n.state === 'been' && !n.here"><circle cx="38" cy="-38" r="15" class="tick" /><path d="M31 -38l5 6 9-11" class="check" /></g>
        </g>
        <g v-if="!exit" :class="boss.state" :transform="`translate(${boss.x} ${boss.y})`">
          <circle :r="170 * size.k" fill="url(#map-glow)" :opacity="boss.state === 'open hover' ? 1 : .35" />
          <g :transform="`scale(${size.boss})`" v-html="bossArt" />
          <g :transform="`translate(0 ${236 * size.boss}) scale(${size.k < 1 ? .8 : 1})`"><rect x="-46" y="-17" width="92" height="34" rx="10" class="tag" /><text y="7" class="tag-text">{{ t('n_boss') }}</text></g>
        </g>
        <g :transform="`translate(${here.x} ${here.y - (run.row < 0 ? 46 : 82) * size.k}) scale(${0.86 * size.k})`" v-html="heroArt" />
      </svg>
    </section>
    <p class="intro">{{ intro }}</p>
    <div v-if="still" class="soon"><OptionCard v-for="o in options" :key="o.id" :option="o" still /></div>
    <ChoiceBoard v-else :key="`${run.zone}-${run.row}`" class="ways" :options="options" @pick="go" @hover="hover = $event" />
  </div>
</template>

<style scoped>
/* el mapa ocupa el alto que dejan las opciones */
.land { flex: 1; min-height: 230px; }
.map { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.intro { margin: 0; font-size: calc(18px * var(--scale)); text-align: center; text-shadow: var(--lift); }
.soon { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; padding-bottom: 90px; }
.shadow { fill: #02090d; fill-opacity: .55; }
.road path { fill: none; stroke-linecap: round; }
.bed { stroke: #02090d; stroke-opacity: .5; stroke-width: calc(18px * var(--k)); transform: translateY(calc(7px * var(--k))); }
.dots { stroke: #7d8f93; stroke-opacity: .55; stroke-width: calc(11px * var(--k)); stroke-dasharray: calc(1px * var(--k)) calc(24px * var(--k)); }
.open .dots { stroke: var(--ink); stroke-opacity: 1; }
.on .dots { stroke: var(--accent); stroke-opacity: 1; stroke-dasharray: none; }
.hover .dots { stroke: var(--accent); }
.top { fill: url(#map-key); }
.side { fill: var(--key-side); }
.low { fill: var(--key-low); }
.far .top { fill: #35525a; }
.far .side { fill: #16303a; }
.far .low { fill: #0b1d24; }
:is(.been, .hover) .top { fill: url(#map-gold); }
:is(.been, .hover) .side { fill: var(--next-side); }
:is(.been, .hover) .low { fill: var(--next-low); }
.tick { fill: var(--bg); stroke: var(--accent); stroke-width: 3; }
.check { fill: none; stroke: var(--accent); stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
.tag { fill: #c43a2c; }
.tag-text { fill: #fff; font: 700 20px var(--ui); text-anchor: middle; }
@media (max-width: 600px) { .land { min-height: clamp(340px, 52vh, 480px); } .intro { font-size: var(--text-m); } .soon { gap: 14px; } }
</style>
