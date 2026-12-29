<script setup>
/* Opción de un ajuste. La marca de elegida siempre ocupa su sitio: al cambiar, los botones no se mueven */
import Icon from './Icon.vue'

defineProps({ on: Boolean })
</script>

<template>
  <button type="button" class="pick" :aria-pressed="on"><Icon name="ok" on-key :size="16" /><slot /></button>
</template>

<style scoped>
.pick { display: inline-flex; align-items: center; gap: 6px; min-height: 48px; padding: 0 26px 0 14px; border: 0; background: var(--dark-face); box-shadow: inset 0 2px 0 #5c95a0, 0 6px 0 #0a1d24; font-size: calc(17px * var(--scale)); font-weight: 500; }
.pick .icon { opacity: 0; }
.pick[aria-pressed='true'] { background: var(--button-face); box-shadow: inset 0 2px 0 #fff6cf, 0 6px 0 #a8701a; color: var(--key-ink); font-weight: 700; }
.pick[aria-pressed='true'] .icon { opacity: 1; }
@media (max-width: 600px) { .pick { padding: 0 16px 0 8px; } }
</style>
