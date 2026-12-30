<script setup>
/* Panel del enemigo, en el centro de la barra superior: su nombre y la ventaja en letras (gap). El slot va a la derecha del nombre */
defineProps({ name: { type: String, required: true }, gap: { type: String, required: true } })
</script>

<template>
  <div class="hud panel">
    <div class="top"><b>{{ name }}</b><slot /></div>
    <p>{{ gap }}</p>
  </div>
</template>

<style scoped>
.panel { display: grid; gap: 6px; width: clamp(300px, 31vw, 480px); padding: 9px 18px 13px; font-size: 15px; line-height: 1.4; }
.top { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 26px; color: var(--soft); }
b { color: var(--ink); font: 700 21px/1.1 var(--mono); }
p { margin: 0; font-size: calc(17px * var(--scale)); font-variant-numeric: tabular-nums; text-align: center; }
@media (max-width: 600px) {
  .panel { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 44px; padding: 6px 13px 9px; border-radius: 14px; font-size: 14px; line-height: 1.2; }
  .top { flex-direction: column; align-items: flex-start; justify-content: center; gap: 3px; min-width: 0; min-height: 0; }
  .top :slotted(span) { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  b { font-size: 16px; }
  p { flex: none; font-size: calc(15px * var(--scale)); text-align: right; }
}
</style>
