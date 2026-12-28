<script setup>
/* Paisaje de un bioma (1 a 7), pegado al suelo. El boss va detrás de la loma: el SVG trae la marca <!--boss-->
   art: dibujo de escenas/ delante del paisaje · foe: personaje que ocupa su marca <!--enemigo--> o <!--boss-->
   near: encuadre cerrado (tienda, noche, eventos) · focus: x que queda en el centro en móvil y tableta */
import { computed, inject, ref } from 'vue'
import { slim } from '../engine/narrow.js'
import { asHero, CHARS, SCENES, ZONES } from '../icons.js'

const props = defineProps({ zone: { type: Number, required: true }, boss: Boolean, dim: Boolean, art: { type: String, default: '' }, foe: { type: String, default: '' }, near: Boolean, focus: { type: Number, default: 640 } })
const BOSS = { 1: { x: 850, y: 176, k: 0.68 }, 2: { x: 620, y: 170, k: 0.66 }, 3: { x: 1050, y: 186, k: 0.62 }, 4: { x: 850, y: 170, k: 0.66 }, 5: { x: 850, y: 172, k: 0.66 }, 6: { x: 850, y: 176, k: 0.66 }, 7: { x: 850, y: 176, k: 0.66 } }
const FOCUS = { 1: 895, 2: 1000, 3: 740, 4: 640, 5: 560, 6: 400, 7: 560 } // qué parte se ve en pantallas estrechas
const hero = inject('hero', ref('lete')) // el de la partida en curso
const body = computed(() => {
  const b = BOSS[props.zone]
  const land = ZONES[`zona-${props.zone}`].replace('<!--boss-->', props.boss ? `<g transform="translate(${b.x} ${b.y}) scale(${b.k})">${CHARS[`boss-${props.zone}`]}</g>` : '')
  const veil = props.dim && props.art ? '<rect y="-500" width="1280" height="900" fill="#10292F" fill-opacity=".5"/>' : ''
  return land + veil + asHero(SCENES[props.art] || '', hero.value).replace(/<!--(enemigo|boss)-->/, props.foe)
})
const center = computed(() => (props.boss ? BOSS[props.zone].x : FOCUS[props.zone]))
const box = computed(() => {
  const x = slim.value ? props.focus - 640 : 0
  return props.near ? `${x} 92 1280 300` : `${x} 0 1280 392`
})
</script>

<template>
  <div class="scene" :class="`z${zone}`" :style="{ '--focus': `${center}px` }" aria-hidden="true">
    <!-- eslint-disable vue/no-v-html -- SVG propio, incluido en el proyecto -->
    <svg v-if="art" class="framed" :viewBox="box" preserveAspectRatio="xMidYMax slice" v-html="body" />
    <svg v-else class="land" viewBox="0 0 1280 392" v-html="body" />
    <!-- eslint-enable vue/no-v-html -->
    <div v-if="dim && !art" class="veil" />
    <slot />
  </div>
</template>

<style scoped>
.scene { position: absolute; inset: 0; overflow: hidden; }
.framed { position: absolute; inset: 0; width: 100%; height: 100%; }
.land { position: absolute; bottom: 0; left: 50%; width: max(100%, 1280px); overflow: visible; transform: translateX(-50%); }
.veil { position: absolute; inset: 0; background: var(--bg); opacity: .5; }
.z1 { background: var(--z1-sky); }
.z2 { background: var(--z2-sky); }
.z3 { background: var(--z3-sky); }
.z4 { background: var(--z4-sky); }
.z5 { background: var(--z5-sky); }
.z6 { background: var(--z6-sky); }
.z7 { background: var(--z7-sky); }
@media (max-width: 600px) { .land { left: clamp(100% - 1280px, 50% - var(--focus), 0px); width: 1280px; transform: none; } }
</style>
