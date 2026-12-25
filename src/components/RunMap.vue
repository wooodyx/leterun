<script setup>
import { computed, ref } from 'vue'
import { NODES } from '../domain/map.js'
import { reachable } from '../domain/run.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'

const props = defineProps({ run: { type: Object, required: true } })
const emit = defineEmits(['enter'])
const W = 900, H = 250
const hover = ref(null)

const at = (row, col) => {
  const n = props.run.map.rows[row].length
  return { x: 90 + row * (W - 140) / 5, y: H / 2 + (col - (n - 1) / 2) * 82 }
}
const next = computed(() => reachable(props.run))
const isNext = (row, col) => next.value.some(n => n.row === row && n.col === col)
const been = (row, col) => props.run.path[row] === col
const nodes = computed(() => props.run.map.rows.flatMap((kinds, row) => kinds.map((kind, col) => ({ kind, row, col, ...at(row, col) }))))
const lines = computed(() => [
  ...props.run.map.rows[0].map((_, col) => ({ a: { x: 20, y: H / 2 }, b: at(0, col), on: been(0, col), open: props.run.row < 0 })),
  ...props.run.map.edges.flatMap((edges, row) => edges.map(([i, j]) => ({
    a: at(row, i), b: at(row + 1, j), on: been(row, i) && been(row + 1, j), open: props.run.row === row && props.run.col === i,
  }))),
])
const options = computed(() => next.value.map(n => ({
  id: n.col, icon: NODES[n.kind].icon, title: t(`n_${n.kind}`), desc: t(`n_${n.kind}_d`), len: NODES[n.kind].wordLen,
})))
const go = col => emit('enter', next.value.find(n => n.col === col))
</script>

<template>
  <div>
    <svg class="map" :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="t('zones')[run.zone]">
      <line v-for="(l, i) in lines" :key="i" :x1="l.a.x" :y1="l.a.y" :x2="l.b.x" :y2="l.b.y" :class="{ on: l.on, open: l.open }" />
      <circle class="start" cx="20" :cy="H / 2" r="9" />
      <g v-for="n in nodes" :key="`${n.row}-${n.col}`" :class="['node', { been: been(n.row, n.col), open: isNext(n.row, n.col), hover: isNext(n.row, n.col) && hover === n.col }]">
        <circle :cx="n.x" :cy="n.y" :r="n.kind === 'boss' ? 34 : 25" />
        <text :x="n.x" :y="n.y" :font-size="n.kind === 'boss' ? 30 : 22">{{ NODES[n.kind].icon }}</text>
      </g>
    </svg>
    <ChoiceBoard :key="`${run.zone}-${run.row}`" :options="options" @pick="go" @hover="hover = $event" />
  </div>
</template>
