<script setup>
/* Poder o ayuda en móvil: se lanza al tocarlo. selected: el que sale con doble espacio · active: sigue haciendo efecto · small: con cuatro o más en la fila.
   Gastado lleva aria-disabled y no disabled: un botón apagado se traga el toque y el teclado se cerraría */
import { t } from '../i18n.js'
import Icon from './Icon.vue'

defineProps({ id: { type: String, required: true }, uses: { type: Number, default: 0 }, desc: { type: String, default: '' }, selected: Boolean, active: Boolean, small: Boolean })
defineEmits(['fire'])
</script>

<template>
  <button type="button" class="power" :class="{ selected, active, small, spent: !uses && !active }" :aria-label="`${t(`h_${id}`)} ×${uses}. ${active ? t('activeNow') : desc}`" :aria-disabled="!uses" @mousedown.prevent @click="$emit('fire')">
    <Icon :name="id" :on-key="selected" :size="small ? 19 : 21" /><span>{{ t(`hb_${id}`) }}</span><b>×{{ uses }}</b>
  </button>
</template>

<style scoped>
.power { display: flex; flex: 1 1 0; align-items: center; justify-content: center; gap: 4px; min-width: 0; min-height: 46px; padding: 0 4px 3px; border: 0; background: var(--dark-face); box-shadow: inset 0 2px 0 #5c95a0, 0 5px 0 #0a1d24; font-size: 14px; font-weight: 650; line-height: 1.15; white-space: nowrap; touch-action: manipulation; }
b { font-weight: 700; }
.selected { background: var(--button-face); box-shadow: inset 0 2px 0 #fff6cf, 0 5px 0 #a8701a; color: var(--key-ink); }
.active { outline: 2px solid var(--ice); outline-offset: -2px; }
.spent { opacity: .4; }
.small { display: grid; grid-template-columns: auto auto; gap: 1px 4px; font-size: 13px; }
.small span { grid-row: 2; grid-column: 1 / -1; }
</style>
