<script setup>
/* Ayuda o poder. Sin id es un hueco libre · active: se lanzó y sigue haciendo efecto */
import { t } from '../i18n.js'
import Icon from './Icon.vue'

defineProps({ id: { type: String, default: '' }, uses: { type: Number, default: 0 }, desc: { type: String, default: '' }, selected: Boolean, active: Boolean })
</script>

<template>
  <div v-if="id" class="helper" :class="{ on: selected }">
    <Icon :name="id" :size="40" />
    <div class="body">
      <div class="top"><span>{{ t(`h_${id}`) }}</span><b>×{{ uses }}</b></div>
      <div class="desc">{{ desc }}</div>
      <div class="tip" :class="{ active }">{{ active ? t('activeNow') : selected ? t('fireTip') : t('tabTip') }}</div>
    </div>
  </div>
  <div v-else class="helper free">{{ t('freeSlot') }}</div>
</template>

<style scoped>
.helper { display: flex; align-items: center; gap: 14px; flex: 1 1 0; min-width: 0; max-width: 350px; min-height: 100px; padding: 12px 16px; border: 2px solid var(--line); border-radius: 12px; font-size: var(--text-s); line-height: 1.4; }
.on { border-color: var(--accent); background: var(--panel); }
.free { justify-content: center; border-style: dashed; color: var(--dim); }
.body { flex: 1; min-width: 0; }
.top { display: flex; justify-content: space-between; gap: 8px; font-size: calc(17px * var(--scale)); font-weight: 650; }
.top b { font-family: var(--mono); }
.on .top b { color: var(--accent); }
.desc, .tip { color: var(--dim); }
.tip { margin-top: 4px; }
.on .tip { color: var(--accent); font-weight: 650; }
.tip.active { color: var(--ink); font-weight: 650; }
@media (max-width: 760px) {
  .helper { flex-direction: column; justify-content: center; gap: 4px; padding: 12px 6px; text-align: center; }
  .helper .icon { width: 32px; height: 32px; }
  .top { flex-direction: column; gap: 4px; font-size: var(--text-s); line-height: 1.25; }
  .desc, .tip:not(.active) { display: none; }
}
</style>
