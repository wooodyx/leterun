<script setup>
/* Tarjeta de opción. option: { icon, title, sub?, desc, price?, why?, word, disabled?, warn?, main?, look? }
   look: card · row (compacta, sin fondo) · relic (icono grande en una tecla) · bare (solo el nombre y la palabra). En móvil, card y relic van en fila.
   why: motivo del bloqueo, solo se muestra con disabled · warn: resalta desc · main: borde claro · still: solo se elige escribiendo */
import { computed } from 'vue'
import { narrow } from '../engine/narrow.js'
import Icon from './Icon.vue'
import WordChip from './WordChip.vue'

const props = defineProps({ option: { type: Object, required: true }, active: Boolean, still: Boolean, pos: { type: Number, default: 0 } })
const look = computed(() => props.option.look || 'card')
const line = computed(() => look.value === 'row' || (narrow.value && look.value !== 'bare'))
const relic = computed(() => look.value === 'relic' && !line.value)
</script>

<template>
  <component :is="still ? 'div' : 'button'" :type="still ? null : 'button'" class="option" :class="[look, { line, on: active, priced: option.price != null, strong: option.main, big: relic }]" :disabled="still ? null : option.disabled">
    <span class="head">
      <span v-if="relic" class="tile"><Icon :name="option.icon" on-key :size="96" /></span>
      <Icon v-else-if="option.icon && look !== 'bare'" :name="option.icon" :size="44" />
      <strong>{{ option.title }}<small v-if="option.sub">{{ option.sub }}</small></strong>
      <span v-if="option.price != null" class="price"><Icon name="coins" :size="21" />{{ option.price }}</span>
    </span>
    <span v-if="look !== 'bare'" class="desc" :class="{ warn: option.warn }">{{ option.desc }}</span>
    <span v-if="option.disabled && option.why" class="why">{{ option.why }}</span>
    <WordChip :text="option.word" :active="active" :pos="pos" :strict="option.strict" :locked="option.disabled" />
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

.bare, .bare.on, button.bare:hover:not(:disabled), button.bare.on:hover:not(:disabled) { flex-direction: row; align-items: center; gap: 14px; padding: 6px 12px 10px; border-color: transparent; background: none; box-shadow: none; }
.bare strong { font-size: calc(18px * var(--scale)); font-weight: 400; }
.bare .chip { align-self: center; font-size: 24px; }

@media (max-height: 740px) { .big { padding: 16px 20px; gap: 8px; } .big .head { gap: 12px; } .tile { width: 104px; height: 104px; } .tile .icon { width: 68px; height: 68px; } }
</style>
