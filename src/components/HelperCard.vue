<script setup>
/* Bolsillo del cinturón: poder del héroe o ayuda. Sin id es un hueco libre
   active: se lanzó y sigue haciendo efecto · hero: poder del héroe; sin usos queda gastado hasta el próximo combate */
import { t } from '../i18n.js'
import Icon from './Icon.vue'

defineProps({ id: { type: String, default: '' }, uses: { type: Number, default: 0 }, desc: { type: String, default: '' }, selected: Boolean, active: Boolean, hero: Boolean })
</script>

<template>
  <div class="helper" :class="{ picked: selected, free: !id, spent: id && !uses && !active }">
    <span class="orb" :class="{ hero }"><Icon v-if="id" :name="id" :on-key="hero" :size="36" /><b v-if="uses">{{ uses }}</b></span>
    <div class="body">
      <div v-if="id" class="name" :class="{ active }">{{ t(`h_${id}`) }}</div>
      <div class="desc" :class="{ active }">{{ !id ? t('freeSlot') : active ? t('activeNow') : uses ? desc : t('spent') }}</div>
    </div>
  </div>
</template>

<style scoped>
.helper { display: flex; align-items: center; gap: 14px; flex: 1 1 0; min-width: 0; padding: 10px 14px 12px; border: 3px solid transparent; border-radius: 16px; line-height: 1.3; }
.picked { border-color: var(--accent); background: rgb(255 214 90 / .14); }
.orb { position: relative; display: grid; place-items: center; flex: none; width: 64px; height: 64px; border-radius: 50%; background: radial-gradient(circle at 36% 28%, #5c95a0, #1d4650 60%, #0c2229); box-shadow: inset 0 0 0 3px #0a1d24, 0 4px 0 #071920; }
.orb.hero { background: radial-gradient(circle at 36% 28%, #fff6c9, #ffd65a 45%, #e39a2b); box-shadow: inset 0 0 0 3px #a8701a, 0 4px 0 #6b430c; }
.free .orb { background: var(--bar-empty); box-shadow: inset 0 4px 8px rgb(0 0 0 / .5), inset 0 0 0 2px var(--line); }
b { position: absolute; right: -6px; bottom: -6px; min-width: 26px; height: 26px; padding: 0 5px; border-radius: 13px; background: var(--ink); color: var(--key-ink); box-shadow: 0 0 0 3px #0c2229; font: 700 15px/26px var(--mono); text-align: center; }
.spent .orb { opacity: .4; }
.name { font-size: calc(18px * var(--scale)); font-weight: 700; }
.desc { color: var(--soft); font-size: var(--text-s); }
.spent .name { color: var(--soft); }
.active { color: var(--accent); font-weight: 650; }
@media (max-width: 960px) {
  .helper { align-self: flex-start; flex-direction: column; justify-content: flex-start; gap: 9px; padding: 8px 4px; text-align: center; }
  .orb { width: 54px; height: 54px; }
  .name { font-size: calc(15px * var(--scale)); line-height: 1.2; }
  .body { width: 100%; }
  .helper:not(.free) .desc { display: none; }
}
</style>
