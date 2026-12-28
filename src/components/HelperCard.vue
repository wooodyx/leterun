<script setup>
/* Bolsillo del cinturón: poder del héroe o ayuda. Sin id es un hueco libre
   active: se lanzó y sigue haciendo efecto · hero: poder del héroe · spent: poder ya usado en este combate */
import { t } from '../i18n.js'
import ItemTile from './ItemTile.vue'

defineProps({ id: { type: String, default: '' }, uses: { type: Number, default: 0 }, desc: { type: String, default: '' }, selected: Boolean, active: Boolean, hero: Boolean })
</script>

<template>
  <div class="helper" :class="{ picked: selected, free: !id, spent: id && !uses && !active }">
    <ItemTile :id="id" :uses="uses" :on="selected" :off="!uses && !active" :round="hero" />
    <div v-if="id" class="body">
      <div class="name">{{ t(`h_${id}`) }}</div>
      <div class="desc">{{ desc }}</div>
      <div v-if="active || selected || hero || uses" class="tip" :class="{ active }">{{ t(active ? 'activeNow' : selected ? 'fireTip' : uses ? 'pickTip' : 'spent') }}</div>
    </div>
    <div v-else class="body desc">{{ t('freeSlot') }}</div>
  </div>
</template>

<style scoped>
.helper { display: flex; align-items: center; gap: 18px; flex: 1 1 0; min-width: 0; padding: 12px 16px; border-radius: 14px; font-size: var(--text-s); line-height: 1.35; }
.picked { background: color-mix(in srgb, var(--accent) 14%, transparent); box-shadow: inset 0 0 0 2px var(--accent); }
.body { flex: 1; min-width: 0; }
.name { font-size: calc(17px * var(--scale)); font-weight: 650; }
.spent .name, .desc { color: var(--dim); }
.tip { margin-top: 3px; color: var(--dim); }
.picked .tip { color: var(--accent); font-weight: 650; }
.tip.active { color: var(--ink); font-weight: 650; }
@media (max-width: 960px) {
  .helper { flex-direction: column; justify-content: flex-start; gap: 10px; padding: 12px 4px 8px; text-align: center; }
  .helper .tile { --size: 52px; }
  .name { font-size: calc(14px * var(--scale)); line-height: 1.2; }
  .body { flex: none; width: 100%; }
  .desc, .tip:not(.active) { display: none; }
}
</style>
