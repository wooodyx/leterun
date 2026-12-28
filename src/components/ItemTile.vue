<script setup>
/* Ficha con volumen de un objeto. Sin id es un hueco hundido · uses: muescas (o ×n si son muchas) · off: gastado */
import { TONE_OF } from '../icons.js'
import Icon from './Icon.vue'

defineProps({ id: { type: String, default: '' }, uses: { type: Number, default: undefined }, on: Boolean, off: Boolean, round: Boolean })
</script>

<template>
  <span class="tile" :class="{ empty: !id, on, off, round }" :style="id && !off ? { '--top': `var(--${TONE_OF[id]})`, '--side': `var(--${TONE_OF[id]}-edge)` } : null">
    <Icon v-if="id" :name="id" on-key />
    <b v-if="uses" class="uses">{{ uses }}</b>
  </span>
</template>

<style scoped>
.tile { --size: 60px; --top: var(--line); --side: var(--panel-edge); position: relative; display: grid; place-items: center; flex: none; width: var(--size); height: var(--size); margin-bottom: calc(var(--size) * .12); border-radius: calc(var(--size) * .24); background: radial-gradient(circle at 32% 18%, color-mix(in srgb, var(--top) 62%, #fff), var(--top) 62%); box-shadow: inset 0 0 0 2px rgb(255 255 255 / .22), 0 calc(var(--size) * .1) 0 var(--side), 0 calc(var(--size) * .16) calc(var(--size) * .14) rgb(0 0 0 / .4); transition: transform var(--t-key); }
.round { border-radius: 50%; }
.tile :deep(.icon) { width: 62%; height: 62%; }
.on { transform: translateY(-5px); }
.off :deep(.icon) { opacity: .45; }
.empty { background: var(--panel-edge); box-shadow: inset 0 5px 8px rgb(0 0 0 / .45), inset 0 0 0 2px var(--line); }
.uses { position: absolute; right: -8px; bottom: -8px; min-width: 26px; height: 26px; padding: 0 6px; border: 2px solid var(--bg); border-radius: 13px; background: var(--ink); color: var(--key-ink); font: 700 15px/22px var(--mono); text-align: center; }
</style>
