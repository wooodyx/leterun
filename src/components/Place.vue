<script setup>
/* Lugar con opciones: tienda, noche y eventos (paisaje arriba) o elegir reliquia (paisaje de fondo) */
import { computed } from 'vue'
import ChoiceBoard from './ChoiceBoard.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({ board: { type: Object, required: true }, zone: { type: Number, required: true }, art: { type: String, default: '' } })
defineEmits(['pick'])
const focus = computed(() => ({ tienda: 936, cofre: 590, duelista: 640 }[props.art] || 620))
</script>

<template>
  <div class="place" :class="art || 'relic'">
    <section class="view"><ZoneScene :zone="zone" :art="art" near :dim="!art || art === 'noche'" :focus="focus" /></section>
    <main>
      <div class="head"><h1>{{ board.title }}</h1><p v-if="board.desc">{{ board.desc }}</p></div>
      <ChoiceBoard :options="board.options" @pick="$emit('pick', $event)" />
    </main>
  </div>
</template>

<style scoped>
.place { position: relative; flex: 1; display: flex; flex-direction: column; line-height: 1.4; }
.view { position: relative; height: clamp(170px, 100vh - 346px, 600px); }
main { position: relative; display: flex; flex-direction: column; gap: 26px; margin-top: -50px; padding: 0 32px 24px; }
h1 { margin: 0; font-size: 32px; line-height: 1.2; }
p { margin: 4px 0 0; color: var(--dim); font-size: calc(17px * var(--scale)); }
.tienda .view { height: clamp(180px, 100vh - 574px, 420px); }
.tienda main { gap: 20px; margin-top: -64px; }
.tienda .head { max-width: 56%; }
.tienda :deep(.choices) { grid-template-columns: repeat(auto-fit, minmax(min(100%, max(230px, 30%)), 1fr)); }

.relic .view { position: absolute; inset: 0 0 auto; height: 392px; }
.relic main { flex: 1; justify-content: center; gap: 34px; margin: 0; padding: 24px 72px 32px; }
.relic .head { text-align: center; }
.relic p { color: var(--ink); }
@media (max-height: 740px) { main { gap: 14px; } .relic main { gap: 18px; padding-block: 12px; } .tienda main { gap: 12px; padding-bottom: 12px; } .tienda :deep(.option) { gap: 4px; padding: 8px 16px 12px; } .tienda :deep(.head) { min-height: 40px; } .place :deep(.hint) { margin-top: 12px; } }
@media (max-width: 900px) { .view { height: 380px; } }
@media (max-width: 600px) {
  .view { height: 250px; }
  .tienda .view { height: 170px; }
  main, .tienda main { gap: 16px; margin-top: -20px; padding: 0 16px 20px; }
  .relic .view { height: 300px; }
  .relic main { justify-content: flex-start; margin: 0; padding: 80px 16px 20px; }
  .tienda .head { max-width: none; }
  h1 { font-size: 28px; }
}
</style>
