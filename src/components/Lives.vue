<script setup>
import { t } from '../i18n.js'

defineProps({ lives: { type: Number, required: true }, max: { type: Number, required: true } })
</script>

<template>
  <span class="lives" role="img" :aria-label="t('livesOf', { n: lives, max })">
    <svg v-for="n in max" :key="n" width="26" height="26" viewBox="0 0 24 24">
      <template v-if="n <= lives"><circle cx="12" cy="12" r="10" class="life" /><path d="M4 15a10 10 0 0 0 16 0a11 11 0 0 1-16 0z" class="low" /><ellipse cx="9" cy="5.500" rx="4" ry="2" class="gloss" transform="rotate(-25 9 5.500)" /><path d="M9 9.500v4M15 9.500v4" class="eyes" /></template>
      <template v-else><circle cx="12" cy="12" r="9" class="lost" stroke-dasharray="3.5 3" /><path d="M8.5 8.500l7 7M15.500 8.500l-7 7" class="lost" /></template>
    </svg>
  </span>
</template>

<style scoped>
.lives { display: inline-flex; gap: 5px; }
.life { fill: var(--c1); }
.low { fill: #a8301f; }
.gloss { fill: #fff; fill-opacity: .6; }
.eyes { fill: none; stroke: var(--key-ink); stroke-width: 2.4; stroke-linecap: round; }
.lost { fill: none; stroke: var(--dim); stroke-width: 2; }
@media (max-width: 600px) { .lives { gap: 3px; } svg { width: 22px; height: 22px; } }
</style>
