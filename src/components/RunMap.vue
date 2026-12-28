<script setup>
import { computed, ref } from 'vue'
import { narrow } from '../engine/narrow.js'
import { NODES } from '../domain/map.js'
import { biomeOf, hasExit, reachable } from '../domain/run.js'
import { asHero, CHARS, ICONS, ICON_OF } from '../icons.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import OptionCard from './OptionCard.vue'
import ZoneScene from './ZoneScene.vue'

/* still: solo para mirar, sin elegir (debajo de la ventana de reliquias) */
const props = defineProps({ run: { type: Object, required: true }, still: Boolean })
const emit = defineEmits(['enter'])
const hover = ref(null)

/* dos dibujos del mismo mapa: en móvil es más estrecho y con todo más pequeño (k) */
const WIDE = { box: '0 0 1216 392', from: 70, to: 1140, mid: 198, gap: 118, k: 1, boss: 1 }
const NARROW = { box: '0 20 374 350', from: 26, to: 338, mid: 195, gap: 104, k: 0.62, boss: 0.5 }
const size = computed(() => (narrow.value ? NARROW : WIDE))

const last = computed(() => props.run.map.rows.length - 1)
const exit = computed(() => hasExit(props.run))
/* row -1 es A, el inicio */
const at = (row, col) => {
  const s = size.value, n = props.run.map.rows[row]?.length ?? 1
  const wave = n > 1 ? ((row * 3 + col * 2) % 5 - 2) * 7 : 0 // desnivel fijo, para que no parezca una tabla
  return { x: s.from + (row + 1) * (s.to - s.from) / (last.value + 1), y: s.mid + (col - (n - 1) / 2) * s.gap + wave }
}
const curve = (a, b) => `M${a.x} ${a.y}C${(a.x + b.x) / 2} ${a.y} ${(a.x + b.x) / 2} ${b.y} ${b.x} ${b.y}`

const next = computed(() => reachable(props.run))
const isNext = (row, col) => next.value.some(n => n.row === row && n.col === col)
const been = (row, col) => props.run.path[row] === col
const stateOf = (row, col) => {
  if (been(row, col)) return 'been'
  if (!isNext(row, col)) return 'far'
  return hover.value === col ? 'open hover' : 'open'
}
/* los iconos usan tres colores: se cambian según el estado del nodo */
const TINT = {
  far: { '#F3EFE2': '#9DBABD', '#FF6B57': '#6E9296', '#10292F': '#173840' },
  been: { '#F3EFE2': '#FFD65A', '#FF6B57': '#C29A24', '#10292F': '#173840' },
}
const drawing = (kind, state) => {
  const name = ICON_OF[kind], tint = TINT[state]
  return tint ? ICONS[name].replace(/#[0-9A-F]{6}/g, c => tint[c] || c) : ICONS[`${name}-sobre-tecla`]
}
const nodes = computed(() => props.run.map.rows.slice(0, exit.value ? undefined : -1).flatMap((kinds, row) => kinds.map((kind, col) => {
  const state = stateOf(row, col)
  return { key: `${row}-${col}`, state, here: props.run.row === row && props.run.col === col, svg: drawing(kind, state), ...at(row, col) }
})))
const boss = computed(() => ({ ...at(last.value, 0), state: stateOf(last.value, 0) }))
const here = computed(() => at(props.run.row, Math.max(0, props.run.col ?? 0)))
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
  if (row < 0 && n > 1) return t('mapStart')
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
  <div class="map-screen">
    <section class="land">
      <ZoneScene :zone="biomeOf(run) + 1" dim />
      <svg class="map" :viewBox="size.box" role="img" :aria-label="t('mapOf', { n: run.zone + 1 })">
        <path v-for="(l, i) in lines" :key="i" class="road" :d="l.d" :class="{ on: l.on, open: l.open, hover: l.hover }" />
        <g :transform="`translate(${at(-1, 0).x} ${at(-1, 0).y}) scale(${size.k})`">
          <rect x="-26" y="-22" width="52" height="52" rx="11" class="key-edge" /><rect x="-26" y="-26" width="52" height="50" rx="11" class="key-top" />
          <text y="9" class="a">A</text>
        </g>
        <g v-for="n in nodes" :key="n.key" class="node" :class="n.state" :transform="`translate(${n.x} ${n.y}) scale(${size.k})`">
          <template v-if="n.state === 'far'"><rect x="-26" y="-26" width="52" height="52" rx="9" class="tile" /><g transform="translate(-16.2 -16.2) scale(1.35)" v-html="n.svg" /></template>
          <template v-else>
            <rect v-if="n.state !== 'been'" x="-30" y="-23" width="60" height="60" rx="11" class="edge" />
            <rect x="-30" y="-30" width="60" height="60" rx="11" class="tile" /><g transform="translate(-18.7 -18.7) scale(1.56)" v-html="n.svg" />
            <g v-if="n.state === 'been' && !n.here" transform="translate(26 -26)"><circle r="11" class="tick" /><path d="M-5 0l3.500 4 6-7.500" class="check" /></g>
          </template>
        </g>
        <g v-if="!exit" :class="boss.state" :transform="`translate(${boss.x} ${boss.y}) scale(${size.boss})`">
          <circle r="62" class="lair" /><g transform="translate(0 8) scale(1.4)" v-html="CHARS[`boss-${biomeOf(run) + 1}-circulo`]" />
          <g transform="translate(0 88)"><rect x="-40" y="-16" width="80" height="30" rx="7" class="tag" /><text y="5" class="tag-text">{{ t('n_boss') }}</text></g>
        </g>
        <g :transform="`translate(${here.x} ${here.y - 46 * size.k}) scale(${0.9 * size.k})`" v-html="asHero(CHARS['jugador-ok'], run.hero)" />
      </svg>
    </section>
    <main class="ways" :class="{ still }">
      <p class="intro">{{ intro }}</p>
      <div v-if="still" class="soon"><OptionCard v-for="o in options" :key="o.id" :option="o" still /></div>
      <ChoiceBoard v-else :key="`${run.zone}-${run.row}`" :options="options" @pick="go" @hover="hover = $event" />
    </main>
  </div>
</template>

<style scoped>
.map-screen { flex: 1; display: flex; flex-direction: column; }
.land { position: relative; padding: 14px 32px 22px; overflow: hidden; }
/* deja sitio a las opciones en pantallas bajas */
.map { position: relative; display: block; width: 100%; height: auto; max-height: max(230px, 100vh - 400px); }
.ways { flex: 1; display: flex; flex-direction: column; gap: 16px; padding: 20px 32px 24px; }
.still { padding-bottom: 100px; }
.soon { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 14px; }
.intro { margin: 0; color: var(--dim); }
.road { fill: none; stroke: var(--dim); stroke-opacity: .45; stroke-width: 4; stroke-linecap: round; }
.road.on { stroke: var(--accent); stroke-opacity: 1; stroke-width: 6; }
.road.open { stroke: var(--ink); stroke-opacity: 1; stroke-width: 5; stroke-dasharray: 4 12; }
.road.hover { stroke: var(--accent); stroke-width: 6; }
.key-edge, .open .edge { fill: var(--key-edge); }
.key-top, .open .tile { fill: var(--key); }
.far .tile { fill: var(--panel); stroke: var(--line); stroke-width: 3; }
.been .tile { fill: var(--panel); stroke: var(--accent); stroke-width: 3; }
.hover .tile { fill: var(--accent); }
.hover .edge { fill: var(--accent-edge); }
.tick { fill: var(--accent); }
.check { fill: none; stroke: var(--bg); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
.lair { fill: var(--bg); stroke: var(--c1); stroke-width: 4; }
.hover .lair { stroke: var(--accent); stroke-width: 6; }
.tag { fill: var(--bg); }
.a { fill: var(--key-ink); font: 700 28px var(--mono); text-anchor: middle; }
.tag-text { fill: var(--ink); font: 650 calc(16px * var(--scale)) var(--ui); text-anchor: middle; }
@media (max-width: 600px) { .land { padding: 0 8px; } .ways { padding: 18px 16px 24px; } .ways.still { padding-bottom: 100px; } .soon { gap: 10px; } .tag-text { font-size: calc(22px * var(--scale)); } .road { stroke-width: 3; } .road.on, .road.hover { stroke-width: 4; } .road.open { stroke-width: 4; stroke-dasharray: 3 8; } }
</style>
