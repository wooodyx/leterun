<script setup>
/* En táctil, cuando hay que escribir y el teclado no está a la vista. El toque lo abre engine/keyboard.js, como en cualquier otro sitio */
import { computed } from 'vue'
import { board } from '../engine/keyboard.js'
import { t } from '../i18n.js'
import Icon from './Icon.vue'

const show = computed(() => board.touch && !board.open && !board.real && !!board.stack.at(-1)?.keys)
</script>

<template>
  <button v-if="show" type="button" class="opener"><Icon name="help" on-key :size="26" />{{ t('openKeys') }}</button>
</template>

<style scoped>
/* espera un poco, para no asomarse mientras el teclado sube */
.opener { position: fixed; left: 50%; bottom: calc(18px + env(safe-area-inset-bottom)); z-index: 20; display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 0 26px; border: 0; border-radius: 14px; background: var(--accent); color: var(--key-ink); box-shadow: 0 6px 0 var(--accent-edge), 0 12px 20px rgb(0 0 0 / .4); font-size: 18px; font-weight: 650; white-space: nowrap; transform: translateX(-50%); animation: show .2s .6s backwards; }
@keyframes show { from { opacity: 0; } }
</style>
