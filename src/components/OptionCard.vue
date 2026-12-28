<script setup>
/* Tarjeta de opción. option: { icon, title, sub?, desc, price?, why?, word, disabled?, warn?, main?, look? }
   look: card · row (compacta, sin fondo) · relic (icono grande en una tecla) · bare (solo el nombre y la palabra). En móvil, card y relic van en fila.
   why: motivo del bloqueo, solo se muestra con disabled · warn: resalta desc · main: borde claro · still: solo se elige escribiendo · hero: dibuja al héroe en vez del icono
   biome: paisaje y boss de cabecera · picked: puesto en la ruta (1, 2, 3) si ya se eligió */
import { computed } from 'vue'
import { narrow } from '../engine/narrow.js'
import { CHARS, ZONES } from '../icons.js'
import Ball from './Ball.vue'
import Icon from './Icon.vue'
import WordChip from './WordChip.vue'

const props = defineProps({ option: { type: Object, required: true }, active: Boolean, still: Boolean, pos: { type: Number, default: 0 } })
const look = computed(() => props.option.look || 'card')
const line = computed(() => look.value === 'row' || (narrow.value && look.value !== 'bare'))
const relic = computed(() => look.value === 'relic' && !line.value)
const shut = computed(() => !!props.option.biome && props.option.disabled && !props.option.picked) // bioma sin abrir
</script>

<template>
  <component :is="still ? 'div' : 'button'" :type="still ? null : 'button'" class="option" :class="[look, { line, on: active, priced: option.price != null, strong: option.main, big: relic, picked: option.picked }]" :disabled="still ? null : option.disabled">
    <span v-if="option.biome" class="view" aria-hidden="true">
      <!-- eslint-disable vue/no-v-html -- SVG propios, incluidos en el proyecto -->
      <svg viewBox="560 30 560 290" preserveAspectRatio="xMidYMid slice"><g v-html="ZONES[`zona-${option.biome}`]" /><g transform="translate(910 210) scale(2.3)" v-html="CHARS[`boss-${option.biome}-circulo`]" /></svg>
      <!-- eslint-enable vue/no-v-html -->
      <b v-if="option.picked">{{ option.picked }}</b>
      <Icon v-else-if="shut" name="candado" :size="44" />
    </span>
    <span class="head">
      <span v-if="option.hero" class="face" :class="{ large: relic }"><Ball :hero="option.hero" :size="relic ? 2.6 : 0.8" /></span>
      <span v-else-if="relic" class="tile"><Icon :name="option.icon" on-key :size="96" /></span>
      <Icon v-else-if="option.icon && look !== 'bare'" :name="option.icon" :size="44" />
      <strong>{{ option.title }}<small v-if="option.sub">{{ option.sub }}</small></strong>
      <span v-if="option.price != null" class="price"><Icon name="coins" :size="21" />{{ option.price }}</span>
    </span>
    <span v-if="look !== 'bare'" class="desc" :class="{ warn: option.warn }">{{ option.desc }}</span>
    <span v-if="option.disabled && option.why" class="why">{{ option.why }}</span>
    <WordChip v-if="option.word && !option.picked && !shut" :text="option.word" :active="active" :pos="pos" :strict="option.strict" :locked="option.disabled" />
  </component>
</template>

<style scoped>
.option { display: flex; flex-direction: column; gap: 10px; padding: 18px; border: 2px solid var(--line); border-radius: 14px; background: var(--panel); box-shadow: 0 5px 0 var(--panel-edge); text-align: left; }
.strong { border-color: var(--ink); }
button.option:hover:not(:disabled) { border-color: var(--ink); }
.option.on, button.option.on:hover:not(:disabled) { border-color: var(--accent); box-shadow: 0 5px 0 var(--accent-edge); }
.option:disabled { border-style: dashed; background: none; box-shadow: none; opacity: 1; }
.option:disabled .head > .icon { opacity: .6; filter: grayscale(1); }
.option:disabled strong { color: var(--dim); }
.head { display: flex; align-items: center; gap: 14px; min-height: 44px; }
strong { flex: 1; font-size: calc(19px * var(--scale)); font-weight: 650; line-height: 1.25; }
strong small { display: block; color: var(--dim); font-size: calc(16px * var(--scale)); font-weight: 400; }
.price { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); font: 700 calc(18px * var(--scale))/1.2 var(--mono); }
.desc { flex: 1; color: var(--dim); font-size: calc(16px * var(--scale)); line-height: 1.4; }
.warn { color: var(--bad); font-weight: 650; }
.why { font-size: var(--text-s); font-weight: 650; }

.line { display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; align-items: center; gap: 0 12px; padding: 12px 14px; }
.line .head { display: contents; }
.line .head > .icon { grid-row: 1 / span 3; width: 34px; height: 34px; }
.line strong { font-size: calc(17px * var(--scale)); }
.line .desc, .line .why { grid-column: 2; font-size: var(--text-s); line-height: 1.3; }
.line .chip { grid-column: 3; grid-row: 1 / span 3; align-self: center; font-size: calc(18px * var(--scale)); }
.line .price { grid-column: 3; grid-row: 1; justify-self: end; font-size: calc(16px * var(--scale)); }
.line.priced .chip { grid-row: 2 / span 2; justify-self: end; margin-top: 8px; }
.row { background: none; box-shadow: none; }
.row.on, button.row.on:hover:not(:disabled) { box-shadow: none; }

.big { align-items: center; gap: 14px; padding: 30px 24px 26px; text-align: center; }
.big .head { flex-direction: column; gap: 20px; }
.big strong { font-size: 24px; }
.big .chip { align-self: center; font-size: 24px; }
.tile { display: grid; place-items: center; width: 150px; height: 150px; margin-bottom: 10px; border-radius: 26px; background: var(--key); box-shadow: 0 10px 0 var(--key-edge); }

.face { align-self: start; grid-row: 1 / span 3; width: 34px; height: 44px; padding: 42px 0 0 16px; }
.face.large { align-self: center; width: 150px; height: 150px; padding: 134px 0 0 74px; }

.view { position: relative; display: block; height: 122px; margin: -18px -18px 4px; overflow: hidden; border-radius: 12px 12px 0 0; }
.view svg { display: block; width: 100%; height: 100%; }
.view b { position: absolute; left: 12px; top: 12px; width: 44px; height: 46px; border-radius: 9px; background: var(--accent); color: var(--key-ink); box-shadow: 0 5px 0 var(--accent-edge); font: 700 28px/44px var(--mono); text-align: center; }
.option.picked:disabled { border-style: solid; border-color: var(--accent); background: var(--panel); }
.option.picked:disabled strong { color: var(--ink); }
.view .icon { position: absolute; left: 50%; top: 50%; width: auto; height: 46%; transform: translate(-50%, -50%); }
.option:disabled:not(.picked) .view > svg:first-child { filter: grayscale(1) brightness(.5); }
.line .view { grid-row: 1 / span 3; width: 72px; height: 48px; margin: 0; border-radius: 8px; }
.line .view b { left: 4px; top: 4px; width: 26px; height: 28px; border-radius: 6px; box-shadow: 0 3px 0 var(--accent-edge); font-size: 17px; line-height: 27px; }
.line:has(.view) { grid-template-columns: 72px minmax(0, 1fr) auto; padding: 8px 12px; }

.bare, .bare.on, button.bare:hover:not(:disabled), button.bare.on:hover:not(:disabled) { flex-direction: row; align-items: center; gap: 14px; padding: 6px 12px 10px; border-color: transparent; background: none; box-shadow: none; }
.bare strong { font-size: calc(18px * var(--scale)); font-weight: 400; }
.bare .chip { align-self: center; font-size: 24px; }

@media (max-height: 740px) { .big { padding: 16px 20px; gap: 8px; } .big .head { gap: 12px; } .face.large { height: 146px; padding-top: 142px; } .tile { width: 104px; height: 104px; } .tile .icon { width: 68px; height: 68px; } }
</style>
