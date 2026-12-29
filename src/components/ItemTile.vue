<script setup>
/* Objeto de la mochila, en su orbe. Sin id es un hueco vacío · power: poder del héroe */
import Icon from './Icon.vue'

defineProps({ id: { type: String, default: '' }, uses: { type: Number, default: undefined }, power: Boolean })
</script>

<template>
  <span v-if="id" class="tile" :class="{ power }"><Icon :name="id" :on-key="power" /><b v-if="uses">{{ uses }}</b></span>
</template>

<style scoped>
.tile { --size: 60px; position: relative; display: grid; place-items: center; width: var(--size); height: var(--size); border-radius: 50%; background: radial-gradient(circle at 36% 28%, #5c95a0, #1d4650 60%, #0c2229); box-shadow: inset 0 0 0 3px #0a1d24, 0 4px 0 #071920; }
.power { background: radial-gradient(circle at 36% 28%, #fff6c9, #ffd65a 45%, #e39a2b); box-shadow: inset 0 0 0 3px #a8701a, 0 4px 0 #6b430c; }
.tile .icon { width: 58%; height: 58%; }
b { position: absolute; right: -6px; bottom: -6px; min-width: 26px; height: 26px; padding: 0 5px; border-radius: 13px; background: var(--ink); color: var(--key-ink); box-shadow: 0 0 0 3px #0a1d24; font: 700 15px/26px var(--mono); text-align: center; }
</style>
