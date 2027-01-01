<script setup>
/* Opción de un tablero. option: { icon, title, sub?, desc, price?, why?, word, disabled?, warn?, look? }
   look: card (en fila, icono en una tecla) · tall (vertical) · relic (vertical y grande) · hero · biome · row (compacta) · main (la principal, amarilla) · next (solo nombre y palabra).
   En móvil, las verticales se vuelven card. why: motivo del bloqueo, solo se muestra con disabled · warn: resalta desc · still: solo se elige escribiendo
   hero: el héroe sobre su tecla · dots: [{ text, n, max, tone }] · power: { icon, name, desc } · biome: número (boss: su dibujo, si no es el suyo) · facts: [{ icon, text }] */
import { computed } from 'vue'
import { narrow } from '../engine/narrow.js'
import BiomeView from './BiomeView.vue'
import Fighter from './Fighter.vue'
import Icon from './Icon.vue'
import Picture from './Picture.vue'
import WordChip from './WordChip.vue'

const props = defineProps({ option: { type: Object, required: true }, active: Boolean, still: Boolean, pos: { type: Number, default: 0 } })
const TALL = ['tall', 'relic', 'hero', 'biome']
const look = computed(() => {
  const own = props.option.look || 'card'
  return narrow.value && TALL.includes(own) ? 'card' : own
})
const shut = computed(() => !!props.option.biome && props.option.disabled) // bioma sin abrir
</script>

<template>
  <component :is="still ? 'div' : 'button'" :type="still ? null : 'button'" class="option" :class="[look, { on: active }]" :disabled="still ? null : option.disabled">
    <BiomeView v-if="option.biome" class="view" :biome="option.biome" :boss="option.boss" :shut="shut" />
    <Picture v-else-if="look === 'hero'" class="figure" :name="active ? 'tecla-amarilla' : 'tecla'" :hero="option.hero" />
    <span v-else-if="option.hero" class="face"><Fighter :name="`${option.hero}-ok`" /></span>
    <span v-else-if="option.icon" class="tile" :class="{ gold: look === 'biome' }"><Icon :name="option.icon" :on-key="look !== 'row' && !option.disabled" /></span>
    <span class="text">
      <strong>{{ option.title }}</strong>
      <span v-if="option.sub" class="sub">{{ option.sub }}</span>
      <span v-if="option.dots" class="dots"><template v-for="d in option.dots" :key="d.text"><span>{{ d.text }}</span><span class="row-of" role="img" :aria-label="String(d.n)"><i v-for="k in d.max" :key="k" :class="k <= d.n ? d.tone : ''" /></span></template></span>
      <span v-if="option.facts" class="facts"><span v-for="f in option.facts" :key="f.icon"><Icon :name="f.icon" :size="20" />{{ f.text }}</span></span>
      <span v-if="option.power" class="power"><span class="orb"><Icon :name="option.power.icon" on-key :size="36" /></span><span><b>{{ option.power.name }}</b>{{ option.power.desc }}</span></span>
      <span v-if="option.desc && !shut" class="desc" :class="{ warn: option.warn }">{{ option.desc }}</span>
      <span v-if="option.disabled && option.why" class="why">{{ option.why }}</span>
    </span>
    <span v-if="!shut" class="end">
      <span v-if="option.price != null" class="price"><Icon name="coins" :size="21" />{{ option.price }}</span>
      <WordChip v-if="option.word" :text="option.word" :active="active" :pos="pos" :strict="option.strict" :locked="option.disabled" />
    </span>
  </component>
</template>

<style scoped>
.option { position: relative; display: flex; flex: 1 1 360px; align-items: center; gap: 18px; min-width: 0; padding: 16px 20px 18px 18px; border: 0; border-radius: 22px; background: var(--panel-face); box-shadow: var(--panel-shadow); color: var(--ink); font-size: calc(16px * var(--scale)); font-weight: 400; line-height: 1.35; text-align: left; }
button.option:hover:not(:disabled) { filter: brightness(1.12); }
.option.on { background: var(--on-face); box-shadow: var(--on-shadow); }
.option:disabled { background: linear-gradient(#12303a, #0b2027); box-shadow: inset 0 0 0 2px #1f434d, 0 8px 0 #071920; opacity: 1; }

.tile { display: grid; place-items: center; flex: none; width: 64px; height: 64px; border-radius: 17px; background: var(--key-face); box-shadow: inset 0 3px 0 rgb(255 255 255 / .7), 0 6px 0 var(--key-side), 0 13px 16px rgb(2 9 13 / .45); }
.tile .icon { width: 62%; height: 62%; }
.on .tile, .tile.gold { background: var(--next-face); box-shadow: inset 0 3px 0 rgb(255 255 255 / .7), 0 6px 0 var(--next-side), 0 13px 16px rgb(2 9 13 / .45); }
.option:disabled .tile { background: #21424c; box-shadow: 0 6px 0 #0a1d24; }
.option:disabled .tile .icon { opacity: .55; filter: grayscale(1); }

.text { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; }
strong { font-size: calc(21px * var(--scale)); font-weight: 700; line-height: 1.2; }
.option:disabled strong { color: var(--dim); }
.sub, .desc { color: var(--soft); }
.warn { color: #ffa898; font-weight: 650; }
.why { font-size: var(--text-s); font-weight: 650; }
.facts { display: flex; flex-wrap: wrap; gap: 4px 16px; }
.facts > span { display: inline-flex; align-items: center; gap: 6px; }
.end { display: flex; flex: none; flex-direction: column; align-items: flex-end; gap: 10px; }
.end:empty { display: none; }
.price { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); font: 700 calc(20px * var(--scale))/1.2 var(--mono); white-space: nowrap; }

/* verticales */
.tall, .relic, .hero, .biome { flex-direction: column; text-align: center; }
:is(.tall, .relic) .text { flex: 1; align-items: center; margin-top: 8px; }
:is(.tall, .relic) .end { align-items: center; }
.tall { flex: 1 1 170px; gap: 12px; max-width: 300px; padding: 18px 12px 20px; border-radius: 24px; }
.tall .tile { width: 84px; height: 84px; border-radius: 22px; }
.relic { flex: 1 1 250px; gap: 18px; max-width: 330px; padding: 34px 24px 28px; border-radius: 28px; }
.relic .tile { width: 136px; height: 136px; border-radius: 32px; }
.relic .text { gap: 8px; }
.relic strong { font: 700 calc(26px * var(--scale))/1.15 var(--mono); }
.relic .desc { font-size: calc(18px * var(--scale)); }

.hero { flex: 1 1 270px; gap: 14px; max-width: 350px; margin-top: 150px; padding: 128px 22px 24px; border-radius: 28px; }
.figure { position: absolute; left: 50%; top: -168px; width: 260px; height: 270px; margin-left: -130px; }
.hero .text { align-items: center; gap: 14px; width: 100%; }
.hero strong { font: 700 30px/1.1 var(--mono); }
.dots { display: grid; grid-template-columns: auto auto; gap: 7px 14px; align-items: center; text-align: left; }
.row-of { display: flex; gap: 7px; }
.row-of i { width: 16px; height: 16px; border-radius: 50%; background: #0a1d24; box-shadow: 0 0 0 2px #0a1d24, inset 0 2px 0 rgb(255 255 255 / .2); }
.row-of .life { background: var(--c1); }
.row-of .help { background: var(--c2); }
.power { display: flex; flex: 1; align-items: center; gap: 14px; width: 100%; padding: 12px 14px; border-radius: 18px; background: rgb(6 21 26 / .5); color: var(--soft); font-size: var(--text-s); text-align: left; }
.power b { display: block; color: var(--ink); font-size: calc(18px * var(--scale)); }
.orb { display: grid; place-items: center; flex: none; width: 62px; height: 62px; border-radius: 50%; background: radial-gradient(circle at 36% 28%, #fff6c9, #ffd65a 45%, #e39a2b); box-shadow: inset 0 0 0 3px #a8701a, 0 4px 0 #6b430c; }

.biome { flex: 1 1 260px; gap: 0; padding: 0 0 18px; border-radius: 20px; align-items: stretch; text-align: left; }
.view { flex: none; }
.biome .view { height: clamp(110px, 18vh, 170px); border-radius: 18px 18px 0 0; }
.biome .text { flex: 1; padding: 12px 16px 12px; }
.biome strong { font-size: calc(19px * var(--scale)); }
.biome .sub { font-size: var(--text-s); }
.biome .end { align-self: flex-start; padding-left: 16px; }
.biome > .tile { align-self: center; width: 92px; height: 92px; margin: calc((clamp(110px, 18vh, 170px) - 92px) / 2) 0; border-radius: 24px; }

/* menús */
.row, .main { flex: 1 1 100%; gap: 16px; border-radius: 20px; }
.row { min-height: 66px; padding: 10px 18px 12px 13px; }
.row .tile { width: 42px; height: 42px; border-radius: 12px; background: rgb(6 21 26 / .45); box-shadow: none; }
.row strong { font-size: calc(19px * var(--scale)); }
.row .desc { font-size: var(--text-s); }
.main, .next { background: var(--button-face); box-shadow: var(--button-shadow); color: var(--key-ink); }
.main { min-height: 92px; padding: 12px 18px 12px 13px; }
.main.on, .next.on { background: linear-gradient(#fff0b0, #ffc83a); box-shadow: var(--button-shadow), 0 0 50px rgb(255 214 90 / .5); }
.main .tile, .main.on .tile { width: 66px; height: 66px; border-radius: 14px; background: rgb(16 41 47 / .14); box-shadow: none; }
.main strong { font-size: calc(26px * var(--scale)); }
.main .desc { color: #4a3208; }
.next { flex: none; gap: 20px; min-height: 68px; padding: 8px 18px 12px 28px; border-radius: 20px; }
.next strong { font-size: calc(24px * var(--scale)); }

@media (max-height: 740px) {
  .hero { margin-top: 112px; padding: 96px 20px 14px; }
  .figure { top: -128px; height: 212px; }
  .hero .text { gap: 8px; }
  .relic { gap: 10px; padding: 20px 20px 18px; }
  .relic .tile { width: 96px; height: 96px; border-radius: 24px; }
  .tall { gap: 6px; padding: 12px 12px 14px; }
  .tall .tile { width: 64px; height: 64px; border-radius: 17px; }
  .main { min-height: 76px; }
  .row { min-height: 58px; padding-block: 7px 9px; }
}
@media (max-width: 600px) {
  .option { flex-basis: 100%; gap: 12px; padding: 11px 14px 13px 12px; border-radius: 18px; font-size: var(--text-s); }
  .card .tile, .main .tile, .main.on .tile { width: 48px; height: 48px; border-radius: 13px; }
  strong, .row strong { font-size: calc(17px * var(--scale)); }
  .main strong { font-size: calc(21px * var(--scale)); }
  .face { flex: none; width: 62px; height: 62px; }
  .face .fighter { width: 100%; }
  .card .view { width: 72px; height: 56px; border-radius: 12px; }
  .card .lock { scale: .7; }
  .dots { gap: 3px 10px; }
  .row-of i { width: 12px; height: 12px; }
  .power { padding: 0; background: none; }
  .power b { display: inline; margin-right: 6px; font-size: inherit; }
  .orb { display: none; }
  .next { flex: 1 1 100%; justify-content: center; }
  .next .text { flex: 0 1 auto; }
  .next .tile { display: none; }
}
</style>
