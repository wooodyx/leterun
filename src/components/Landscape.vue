<script setup>
/* Fondo de pantalla completa. Los dibujos (biomas/) van en capas separadas por su marca <!--capa-->: lo que se mueve es una capa entera,
   y el navegador no repinta el paisaje mientras se escribe. cover: la portada, con el dragón y los tres héroes
   near: encuadre de cerca para la batalla en móvil; deja el suelo a la altura de los pies */
import { computed, useId } from 'vue'
import { cast, LANDS, uniq } from '../icons.js'

const props = defineProps({ zone: { type: Number, default: 1 }, cover: Boolean, near: Boolean, dim: { type: Number, default: 0 }, errors: { type: Number, default: 0 } }) // dim: velo (0..1) · errors: al cambiar, el fondo se sacude y destella
const NAMES = { cielo: 'land', rayos: 'rays', nubes: 'clouds', tierra: 'land', boss: 'alive', frente: 'alive' }
const LEFT = [810, 810, 650, 750, 870, 850, 810, 810, 810, 810] // borde izquierdo de ese encuadre en cada bioma
const box = computed(() => (props.near ? `${LEFT[props.zone - 1]} 40 500 651` : '0 0 1600 900'))
const id = useId()
const layers = computed(() => {
  const [defs, ...parts] = uniq(cast(LANDS[props.cover ? 'inicio' : props.zone], { foe: 'boss-1' }), id).split(/<!--capa (\w+)-->/)
  return parts.flatMap((name, i) => (i % 2 ? [] : [{ name, svg: (i ? '' : defs) + parts[i + 1] }]))
})
/* brasas, nieve, esporas: posición, tamaño, color y ritmo fijos */
const EMBERS = [[31, 87, 5, 0], [75, 20, 4, 0], [92, 72, 9, 0], [82, 31, 8, 1], [21, 87, 4, 0], [35, 72, 9, 1], [94, 85, 8, 2], [18, 75, 5, 0], [69, 86, 9, 1], [4, 47, 5, 1], [74, 46, 7, 2], [38, 66, 8, 2], [6, 60, 7, 1], [62, 23, 6, 2]]
const COLORS = [
  ['#ff8a4a', '#ff6b57', '#ffd65a'], ['#f2c95a', '#ffffff', '#ffe39a'], ['#c79bff', '#ff9ab0', '#ffd65a'], ['#eaf8ff', '#ffffff', '#bfe6ff'],
  ['#9ff0e8', '#eafffb', '#bfe6ff'], ['#8fe8d8', '#c5e66b', '#ffd65a'], ['#ff8a4a', '#ffc46a', '#ffd65a'], ['#ffffff', '#bfe6ff', '#ffd65a'],
  ['#7de0c8', '#8fd0ff', '#ff9cc6'], ['#ffe8c0', '#ffb45a', '#ffffff'],
]
const falls = computed(() => [2, 4].includes(props.zone)) // arena y nieve caen; lo demás sube
const embers = computed(() => EMBERS.map(([x, y, w, c], i) => {
  const color = COLORS[props.zone - 1][c]
  return { left: `${x}%`, top: `${y}%`, width: `${w}px`, height: `${w}px`, background: color, boxShadow: `0 0 ${w * 2}px ${color}`, animationDuration: `${6 + (i * 7) % 6}s`, animationDelay: `${-(i * 13) % 9}s` }
}))
</script>

<template>
  <div class="landscape" aria-hidden="true">
    <div class="ground" :class="errors ? `jolt${errors % 2}` : ''">
      <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
      <svg v-for="(l, i) in layers" :key="i" :class="NAMES[l.name]" :viewBox="box" preserveAspectRatio="xMidYMax slice" v-html="l.svg" />
      <i v-for="(e, i) in embers" :key="`e${i}`" class="ember" :class="{ falls }" :style="e" />
    </div>
    <div v-if="dim" class="veil" :style="{ opacity: dim }" />
    <div class="shade" />
    <div class="flash" :class="errors ? `flash${errors % 2}` : ''" />
    <slot />
  </div>
</template>

<style scoped>
.landscape, svg, .shade, .veil, .flash { position: absolute; inset: 0; width: 100%; height: 100%; }
/* sobra por los lados para que la sacudida no enseñe el borde */
.ground { position: absolute; inset: 0 -10px; }
.veil { background: #061219; }
.flash { opacity: 0; background: radial-gradient(ellipse at 50% 50%, rgb(255 60 40 / 0) 35%, rgb(255 60 40 / .5)); }
.jolt0 { animation: jolt0 .28s; }
.jolt1 { animation: jolt1 .28s; }
.flash0 { animation: flash0 .4s ease-out; }
.flash1 { animation: flash1 .4s ease-out; }
@keyframes jolt0 { 20% { transform: translateX(-9px); } 45% { transform: translateX(8px); } 70% { transform: translateX(-5px); } }
@keyframes jolt1 { 20% { transform: translateX(-9px); } 45% { transform: translateX(8px); } 70% { transform: translateX(-5px); } }
@keyframes flash0 { from { opacity: 1; } }
@keyframes flash1 { from { opacity: 1; } }
.landscape { overflow: hidden; background: var(--bg); }
.shade { background: radial-gradient(ellipse at 50% 42%, rgb(4 12 18 / 0) 52%, rgb(4 12 18 / .72) 100%); }
.rays { will-change: opacity; animation: glow 6s ease-in-out infinite; }
.clouds { will-change: transform; animation: drift 26s ease-in-out infinite; }
.land { will-change: transform; }
.ember { position: absolute; border-radius: 50%; animation: rise 8s linear infinite; }
.falls { animation-name: fall; }
@keyframes glow { 0%, 100% { opacity: .6; } }
@keyframes drift { 0%, 100% { transform: translateX(-14px); } 50% { transform: translateX(22px); } }
@keyframes fall { 0% { transform: translate(-20px, -160px); opacity: 0; } 15% { opacity: .9; } 85% { opacity: .8; } 100% { transform: translate(60px, 220px); opacity: 0; } }
@keyframes rise { 0% { transform: translate(0, 60px); opacity: 0; } 15% { opacity: 1; } 80% { opacity: .9; } 100% { transform: translate(50px, -220px); opacity: 0; } }
:global(.motion-less .ember) { display: none; }
</style>
