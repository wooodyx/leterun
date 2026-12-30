<script setup>
/* Batallas que no son del boss: los dos luchadores y sus golpes. attack: carga del ataque enemigo (0..1), que hace crecer el orbe.
   hits · words · errors: contadores; al cambiar cada uno repite su animación (dos nombres iguales que se alternan) */
import Fighter from './Fighter.vue'

defineProps({
  hero: { type: String, required: true }, foe: { type: String, required: true }, attack: { type: Number, required: true },
  hits: { type: Number, default: 0 }, words: { type: Number, default: 0 }, damage: { type: Number, default: 0 }, errors: { type: Number, default: 0 },
  shield: Boolean, frozen: Boolean, end: { type: String, default: '' }, // end: '' · won · lost
})
/* el minijefe crece con un aura al cargar por un error y al lanzar su ataque final */
const alt = (n, name) => (n ? `${name}${n % 2}` : '')
const FACES = { won: 'feliz', lost: 'mal' }
</script>

<template>
  <section class="duel">
    <div class="spot me">
      <div :class="alt(hits, 'hop')">
        <div class="body" :class="end"><Fighter :name="`${hero}-${FACES[end] || 'ok'}`" /></div>
        <svg v-if="shield && !end" class="bubble" aria-hidden="true" viewBox="-90 -100 180 170"><circle r="74" cy="-4" /><path d="M-54 -30A62 62 0 0 1 -12 -64" /></svg>
      </div>
    </div>
    <div class="spot foe" :class="{ mini: foe === 'minijefe' }">
      <div :class="end === 'lost' ? 'lunge0' : alt(errors, 'lunge')"><div :class="alt(words, 'pain')">
        <div class="sender" :class="foe === 'minijefe' && (end === 'lost' ? 'on' : alt(errors, 'send'))"><i class="aura" /><div class="body" :class="{ beaten: end === 'won' }"><Fighter :name="foe" :still="frozen" /></div></div>
        <svg v-if="frozen && !end" class="ice" aria-hidden="true" viewBox="-100 -100 200 200" preserveAspectRatio="none"><path class="block" d="M-96 -80l24-18H72l24 18V84L72 98H-72l-24-14z" /><path class="shine" d="M-76 -40l40-44M-76 0l76-84" /></svg>
      </div></div>
    </div>
    <i class="orb" :style="{ transform: `scale(${end === 'won' ? 0 : 0.15 + attack * 1.15})` }" />
    <i class="shot" :class="alt(hits, 'fly')" />
    <b v-if="words" class="damage" :class="alt(words, 'pop')" aria-hidden="true">-{{ damage }}</b>
  </section>
</template>

<style scoped>
.duel { --me: clamp(112px, 25vh, 290px); --foe: clamp(136px, 30vh, 360px); container-type: inline-size; position: relative; flex: 1; min-height: 140px; }
.spot { position: absolute; bottom: 0; }
.spot > div { position: relative; }
.me { left: 22%; height: var(--me); transform: translateX(-50%); }
.foe { left: 73%; height: var(--foe); transform: translateX(-50%); }
.mini { height: calc(var(--foe) * 1.17); }
.spot > div, .foe > div > div, .body { height: 100%; }
.bubble { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.bubble circle { fill: var(--ice); fill-opacity: .18; stroke: #fff; stroke-width: 5; }
.bubble path { fill: none; stroke: #fff; stroke-width: 9; stroke-linecap: round; }
.ice { position: absolute; inset: -2% 4%; width: 92%; height: 104%; }
.block { fill: var(--ice); fill-opacity: .5; stroke: #f2fbff; stroke-width: 3; }
.shine { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-opacity: .8; }
.orb { position: absolute; left: 48%; bottom: 34%; width: 120px; height: 120px; border-radius: 50%; background: radial-gradient(#fff, #ffe88a 21%, #ff6b57 44%, rgb(255 107 87 / 0) 70%); }
.shot { position: absolute; bottom: calc(var(--me) * .46); left: 27%; width: 34px; height: 34px; border-radius: 50%; opacity: 0; background: radial-gradient(#fff, #ffd65a 55%, rgb(255 138 74 / 0)); box-shadow: -18px 0 18px #ffd65a, -40px 0 22px rgb(255 138 74 / .7); }
.damage { position: absolute; left: 54%; top: 24%; opacity: 0; color: #fff; font: 700 58px/1 var(--mono); text-shadow: 0 4px 0 #c43a2c, 0 8px 0 #6b1a1c, 0 12px 18px #061219; }
.won { animation: dance .55s ease-in-out infinite; }
.lost { transform: rotate(-24deg); }
.beaten { transform: rotate(16deg) translateY(12%); filter: grayscale(.75) brightness(.55); }

.hop0 { animation: hop0 .17s ease-out; }
.hop1 { animation: hop1 .17s ease-out; }
.fly0 { animation: fly0 .24s ease-in; }
.fly1 { animation: fly1 .24s ease-in; }
.pain0 { animation: pain0 .22s .12s; }
.pain1 { animation: pain1 .22s .12s; }
.lunge0 { animation: lunge0 .34s ease-in-out; }
.lunge1 { animation: lunge1 .34s ease-in-out; }
.pop0 { animation: pop0 .95s ease-out; }
.pop1 { animation: pop1 .95s ease-out; }
@keyframes hop0 { 35% { transform: translate(26px, -10px) rotate(7deg); } }
@keyframes hop1 { 35% { transform: translate(26px, -10px) rotate(7deg); } }
@keyframes fly0 { 0% { transform: scale(.7); opacity: 1; } 85% { opacity: 1; } 100% { transform: translateX(42cqw) scale(1.5); opacity: 0; } }
@keyframes fly1 { 0% { transform: scale(.7); opacity: 1; } 85% { opacity: 1; } 100% { transform: translateX(42cqw) scale(1.5); opacity: 0; } }
@keyframes pain0 { 30% { transform: translateX(12px) scale(.98); opacity: .75; } }
@keyframes pain1 { 30% { transform: translateX(12px) scale(.98); opacity: .75; } }
@keyframes lunge0 { 40% { transform: translate(-90px, 14px) scale(1.08); } }
@keyframes lunge1 { 40% { transform: translate(-90px, 14px) scale(1.08); } }
@keyframes pop0 { 0% { transform: translateY(20px) scale(.4); opacity: 0; } 20% { transform: scale(1.25); opacity: 1; } 65% { opacity: 1; } 100% { transform: translateY(-70px); opacity: 0; } }
@keyframes pop1 { 0% { transform: translateY(20px) scale(.4); opacity: 0; } 20% { transform: scale(1.25); opacity: 1; } 65% { opacity: 1; } 100% { transform: translateY(-70px); opacity: 0; } }
@keyframes dance { 50% { transform: translateY(-46px) rotate(8deg); } }
/* móvil: los tamaños salen del alto de la escena, que es lo que se encoge cuando el teclado deja poco sitio */
@media (max-width: 600px) {
  .duel { --me: min(78%, 150px); --foe: min(92%, 176px); min-height: 40px; }
  .me { left: 21%; }
  .foe { left: 76%; }
  .mini { height: min(101%, 194px); }
  .orb { left: 37%; bottom: 40%; width: 62px; height: 62px; }
  .shot { width: 22px; height: 22px; box-shadow: -10px 0 12px #ffd65a, -22px 0 14px rgb(255 138 74 / .7); }
  .damage { left: 44%; top: 6%; font-size: 36px; }
}
</style>
