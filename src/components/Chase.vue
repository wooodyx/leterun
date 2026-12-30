<script setup>
/* Todo combate se ve como una carrera: el contrincante por el carril de atrás y el héroe por el de delante; gana quien llega primero a la meta.
   mine · theirs: avance de cada uno (0..1) · marks: puntos donde el boss lanza un poder
   casting: avisa o acaba de lanzar un poder, y crece con un aura (.sender, en style.css)
   hits · errors · combos: contadores; al cambiar cada uno repite su animación (dos nombres iguales que se alternan).
   El minijefe no tiene poderes: su aura sale al avanzar por un error y al ganar */
import { computed } from 'vue'
import { t } from '../i18n.js'
import Fighter from './Fighter.vue'
import Lane from './Lane.vue'

const props = defineProps({
  hero: { type: String, required: true }, foe: { type: String, required: true }, name: { type: String, required: true },
  mine: { type: Number, required: true }, theirs: { type: Number, required: true }, marks: { type: Array, default: () => [] },
  hits: { type: Number, default: 0 }, errors: { type: Number, default: 0 }, combos: { type: Number, default: 0 },
  shield: Boolean, frozen: Boolean, running: Boolean, rush: Boolean, casting: Boolean, end: { type: String, default: '' }, // end: '' · won · lost
})
const alt = (n, name) => (n ? `${name}${n % 2}` : '')
const big = computed(() => props.foe.split('-')[0]) // enemigo · minijefe · boss: cada uno con su tamaño
const aura = computed(() => {
  if (big.value !== 'minijefe') return props.casting && !props.end ? 'on' : ''
  return props.end === 'lost' ? 'on' : alt(props.errors, 'send')
})
const FACES = { won: 'feliz', lost: 'mal' }
/* el aviso sale en el lado donde no está el contrincante */
const side = computed(() => (props.theirs < 0.5 ? 'right' : 'left'))
</script>

<template>
  <section class="track">
    <Lane class="foe" :class="big" :name="name" :p="theirs" :color="1">
      <div :class="alt(combos, 'back')"><div :class="alt(errors, 'dash')">
        <div class="sender" :class="aura"><i class="aura" /><div class="body" :class="{ beaten: end === 'won', gallop: running && !frozen && !end, fast: rush }"><Fighter :name="foe" :still="frozen" /></div></div>
        <svg v-if="rush && !frozen && !end" class="wind" aria-hidden="true" viewBox="-310 -225 620 500"><path d="M-300 -60h-150M-280 40h-210M-300 140h-130" /></svg>
        <svg v-if="frozen && !end" class="ice" aria-hidden="true" viewBox="-100 -100 200 200" preserveAspectRatio="none"><path class="block" d="M-96 -80l24-18H72l24 18V84L72 98H-72l-24-14z" /><path class="shine" d="M-76 -40l40-44M-76 0l76-84" /></svg>
      </div></div>
    </Lane>
    <Lane class="me" :name="t('you')" :p="mine" :marks="marks">
      <div :class="alt(hits, 'step')">
        <div class="body" :class="end"><Fighter :name="`${hero}-${FACES[end] || 'ok'}`" /></div>
        <svg v-if="shield && !end" class="bubble" aria-hidden="true" viewBox="-90 -100 180 170"><circle r="74" cy="-4" /><path d="M-54 -30A62 62 0 0 1 -12 -64" /></svg>
      </div>
    </Lane>
    <div class="say" :class="side"><slot /></div>
  </section>
</template>

<style scoped>
/* las medidas salen del alto de la escena, que es lo que se encoge en pantallas bajas o con el teclado abierto */
.track { --rail: clamp(20px, 17cqh, 46px); --boss: clamp(70px, 72cqh, 330px); --hero: clamp(40px, 46cqh, 150px); container-type: size; position: relative; flex: 1; min-height: 140px; }
.way { position: absolute; left: 0; right: 0; padding: 0 max(12px, 6%) 0 max(12px, 8%); }
/* los personajes ya dicen de quién es cada carril */
.way :deep(:is(.name, .note)) { display: none; }
.foe { bottom: calc(var(--rail) * 1.15); }
.me { bottom: 0; }
.enemigo { --boss: clamp(48px, 56cqh, 200px); }
.minijefe { --boss: clamp(60px, 68cqh, 290px); }
.foe :deep(.runner) { height: var(--boss); }
.me :deep(.runner) { height: var(--hero); }
.foe :deep(.runner > div), .foe :deep(.runner > div > div), .me :deep(.runner > div), .body { position: relative; height: 100%; }
.body { transform-origin: 50% 90%; }
.bubble, .wind { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.bubble circle { fill: var(--ice); fill-opacity: .18; stroke: #fff; stroke-width: 5; }
.bubble path { fill: none; stroke: #fff; stroke-width: 9; stroke-linecap: round; }
.wind path { fill: none; stroke: #fff; stroke-opacity: .7; stroke-width: 16; stroke-linecap: round; }
.ice { position: absolute; inset: -2% 4%; width: 92%; height: 104%; }
.block { fill: var(--ice); fill-opacity: .5; stroke: #f2fbff; stroke-width: 3; }
.shine { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-opacity: .8; }
.say { position: absolute; top: 0; bottom: 0; width: 50%; pointer-events: none; }
.say.left { left: 0; }
.say.right { right: 0; }

.gallop { animation: gallop .5s ease-in-out infinite; }
.gallop.fast { animation-duration: .25s; }
.won { animation: dance .55s ease-in-out infinite; }
.lost { transform: rotate(-24deg); }
.beaten { transform: rotate(-8deg); filter: grayscale(.75) brightness(.55); }
.step0 { animation: step0 .17s ease-out; }
.step1 { animation: step1 .17s ease-out; }
.dash0 { animation: dash0 .34s ease-out; }
.dash1 { animation: dash1 .34s ease-out; }
.back0 { animation: back0 .5s ease-out; }
.back1 { animation: back1 .5s ease-out; }
@keyframes gallop { 0%, 100% { transform: rotate(2deg); } 50% { transform: translateY(-4%) rotate(5deg); } }
@keyframes dance { 50% { transform: translateY(-24%) rotate(8deg); } }
@keyframes step0 { 35% { transform: translate(6px, -10px) rotate(7deg); } }
@keyframes step1 { 35% { transform: translate(6px, -10px) rotate(7deg); } }
@keyframes dash0 { 40% { transform: translateX(24px) scale(1.06); } }
@keyframes dash1 { 40% { transform: translateX(24px) scale(1.06); } }
@keyframes back0 { 30% { transform: translateX(-34px) rotate(-9deg); opacity: .7; } }
@keyframes back1 { 30% { transform: translateX(-34px) rotate(-9deg); opacity: .7; } }
@media (max-width: 600px) {
  .track { --boss: clamp(44px, 74cqh, 170px); --hero: clamp(30px, 48cqh, 92px); --rail: clamp(12px, 17cqh, 32px); min-height: 40px; }
  .enemigo { --boss: clamp(34px, 58cqh, 112px); }
  .minijefe { --boss: clamp(42px, 72cqh, 150px); }
  .way { padding: 0 4px 0 40px; }
  .say { width: 56%; }
}
</style>
