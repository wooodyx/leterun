<script setup>
/* Título en teclas. look: win (todas amarillas) · mix (alguna amarilla) · lost (oscuras y torcidas) · fall (claras y torcidas) · plain
   La fila mide el ancho disponible como mucho; en móvil cada palabra va en su línea */
import { computed } from 'vue'

const props = defineProps({ text: { type: String, required: true }, look: { type: String, default: 'mix' }, max: { type: Number, default: 92 }, level: { type: Number, default: 1 } })
const LOST = [-14, 6, -9, 12, -4, 15, -17, 5, 10, -7, 16, -12]
const TILT = { fall: LOST, win: [-3, 2, -1, 2, -2, 1, -2, 3], lost: LOST, mix: [-2, 1, 0, 1, -1, 2] }
const words = computed(() => {
  let i = 0
  return props.text.toLowerCase().split(' ').map(w => [...w].map((c) => {
    const n = i++, tilt = TILT[props.look]?.[n % TILT[props.look].length] || 0
    return { c, yellow: props.look === 'win' || (props.look === 'mix' && n % 4 === 2), light: props.look === 'lost' && n % 6 === 5, tilt }
  }))
})
/* anchos en teclas: toda la fila, y la palabra más larga */
const size = n => n + (n - 1) * 0.09
const row = computed(() => size([...props.text].length) - (words.value.length - 1) * 0.7)
const long = computed(() => size(Math.max(...words.value.map(w => w.length))))
</script>

<template>
  <div class="box">
    <component :is="`h${level}`" class="title" :aria-label="text" :style="{ '--row': row, '--long': long, '--max': `${max}px` }">
      <span v-for="(w, i) in words" :key="i" class="word" aria-hidden="true">
        <span v-for="(k, j) in w" :key="j" class="k" :class="{ yellow: k.yellow, dark: look === 'lost' && !k.light }" :style="{ rotate: `${k.tilt}deg` }">{{ k.c }}</span>
      </span>
    </component>
  </div>
</template>

<style scoped>
.box { container-type: inline-size; width: 100%; }
.title { --w: min(var(--max), calc(98cqw / var(--row))); display: flex; flex-wrap: wrap; justify-content: center; gap: calc(var(--w) * .16) calc(var(--w) * .39); margin: 0; padding-bottom: calc(var(--w) * .1); font: 700 calc(var(--w) * .7)/1 var(--mono); text-align: center; }
.word { display: flex; gap: calc(var(--w) * .09); }
.k { width: var(--w); height: calc(var(--w) * 1.18); border-radius: calc(var(--w) * .17); background: var(--key-face); color: var(--key-ink); box-shadow: inset 0 2px 0 #fff, 0 calc(var(--w) * .1) 0 var(--key-side), 0 calc(calc(var(--w) * .1) + 3px) 0 var(--key-low); line-height: calc(var(--w) * 1.1); }
.yellow { background: var(--next-face); box-shadow: inset 0 2px 0 #fff8dc, 0 calc(var(--w) * .1) 0 var(--next-side), 0 calc(calc(var(--w) * .1) + 3px) 0 var(--next-low); }
.dark { background: var(--panel); color: var(--ink); box-shadow: 0 calc(var(--w) * .1) 0 var(--line); }
@media (max-height: 740px) { .title { --w: min(var(--max), 64px, calc(98cqw / var(--row))); } }
@media (max-width: 600px) { .title { --w: min(var(--max), 52px, calc(98cqw / var(--long))); } }
</style>
