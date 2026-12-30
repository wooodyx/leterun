<script setup>
/* Panel del enemigo, en el centro de la barra superior: su vida baja con lo que escribes y su ataque se carga solo */
import { t } from '../i18n.js'

defineProps({ name: { type: String, required: true }, life: { type: Number, required: true }, attack: { type: Number, required: true } })
</script>

<template>
  <div class="hud panel">
    <div class="top"><b>{{ name }}</b><slot /></div>
    <span>{{ t('foeLife') }}</span><div class="bar life" role="img" :aria-label="`${t('foeLife')}: ${Math.round(life * 100)} %`"><i :style="{ transform: `translateX(${(life - 1) * 100}%)` }" /></div>
    <span>{{ t('foeAttack') }}</span><div class="bar attack" role="img" :aria-label="`${t('foeAttack')}: ${Math.round(attack * 100)} %`"><i :style="{ transform: `translateX(${(attack - 1) * 100}%)` }" /></div>
  </div>
</template>

<style scoped>
.panel { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 6px 14px; width: clamp(300px, 31vw, 480px); padding: 9px 18px 13px; font-size: 15px; line-height: 1.4; }
.top { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 26px; color: var(--soft); }
b { color: var(--ink); font: 700 21px/1.1 var(--mono); }
.bar { position: relative; height: 18px; overflow: hidden; border-radius: 9px; background: var(--bar-empty); box-shadow: inset 0 0 0 2px #04100f, 0 1px 0 #4f8590; }
.bar i { position: absolute; inset: 0; border-radius: 9px; }
.life i { background: var(--bar-life); transition: transform .18s linear; }
.attack i { background: var(--bar-attack); }
@media (max-width: 600px) {
  .panel { grid-template: auto auto / fit-content(42%) 1fr 1fr; grid-auto-flow: column; gap: 3px 12px; width: 100%; padding: 6px 13px 9px; border-radius: 14px; font-size: 14px; line-height: 1.2; }
  .top { grid-row: span 2; grid-column: auto; flex-direction: column; align-items: flex-start; justify-content: center; gap: 3px; min-width: 0; min-height: 0; }
  .top :slotted(span) { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  b { font-size: 16px; }
  .bar { height: 12px; }
}
</style>
