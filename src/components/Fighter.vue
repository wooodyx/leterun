<script setup>
/* Personaje de cuerpo entero. name: archivo de luchadores/ · run: corredor en marcha.
   Los pies quedan siempre en el mismo sitio, y el alto lo pone quien lo usa */
import { computed, useId } from 'vue'
import { FIGHTERS, uniq } from '../icons.js'

const props = defineProps({ name: { type: String, required: true }, still: Boolean, run: Boolean })
const id = useId()
const BOXES = { enemigo: '-110 -150 220 230', minijefe: '-170 -190 340 330', boss: '-310 -225 620 500', corredor: '-60 -66 120 126', hero: '-90 -100 180 170' }
const kind = computed(() => props.name.split('-')[0])
const box = computed(() => BOXES[kind.value] || BOXES.hero)
const body = computed(() => {
  const svg = uniq(FIGHTERS[props.name], id)
  switch (kind.value) {
    case 'enemigo': return `<ellipse cy="66" rx="76" ry="15" class="floor"/><g transform="scale(1.15)">${svg}</g>`
    case 'boss': case 'minijefe': return svg
    default: return `<ellipse cy="54" rx="50" ry="10" class="floor"/>${svg}`
  }
})
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
  <svg class="fighter alive" :class="{ still, run }" aria-hidden="true" :viewBox="box" v-html="body" />
</template>

<style scoped>
.fighter { display: block; height: 100%; overflow: visible; }
.fighter :deep(.floor) { fill: #02090d; fill-opacity: .55; }
</style>
