<script setup>
/* Elegir reliquia, encima del mapa. "Ver el mapa" oculta la ventana sin desmontarla: al volver, las palabras son las mismas */
import { computed, ref } from 'vue'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'

const props = defineProps({ board: { type: Object, required: true } })
const emit = defineEmits(['pick', 'pause'])
const peek = ref(false)
useEscape(() => { if (peek.value) peek.value = false; else emit('pause') })
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [...props.board.options, { id: 'map', icon: 'adventure', title: t('seeMap'), desc: t('seeMapD'), word: word('mapa', 'map'), look: 'row' }])
const back = computed(() => [{ id: 'back', icon: 'volver', title: t('seeRelics'), word: word('reliquias', 'relics'), look: 'bare' }])
const pick = (id) => { if (id === 'map') peek.value = true; else emit('pick', id) }
</script>

<template>
  <div v-show="!peek" class="veil">
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="relic-title">
      <div class="head"><h1 id="relic-title">{{ board.title }}</h1><p>{{ board.desc }}</p></div>
      <ChoiceBoard :options="options" :hint="false" @pick="pick" />
    </section>
  </div>
  <div v-if="peek" class="back"><ChoiceBoard :options="back" :hint="false" @pick="peek = false" /></div>
</template>

<style scoped>
.veil { position: fixed; inset: 0; z-index: 5; display: flex; padding: 16px; overflow-y: auto; background: rgb(6 18 22 / .72); }
.modal { width: 100%; max-width: 900px; margin: auto; padding: 26px 28px 28px; border: 2px solid var(--line); border-radius: 24px; background: var(--bg); box-shadow: 0 10px 0 var(--panel-edge), 0 26px 50px rgb(0 0 0 / .5); line-height: 1.4; animation: rise .2s ease-out; }
@keyframes rise { from { transform: translateY(24px); } }
.head { margin-bottom: 20px; text-align: center; }
h1 { margin: 0; font-size: 28px; line-height: 1.2; }
p { margin: 4px 0 0; color: var(--dim); font-size: calc(17px * var(--scale)); }
.modal :deep(.choices.relic) { gap: 16px; }
.modal :deep(.big) { gap: 10px; padding: 20px 16px 22px; }
.modal :deep(.tile) { width: 104px; height: 104px; margin-bottom: 4px; border-radius: 22px; }
.modal :deep(.tile .icon) { width: 68px; height: 68px; }
.modal :deep(.big .head) { gap: 12px; }
.modal :deep(.big strong) { font-size: calc(21px * var(--scale)); }
.back { position: fixed; inset: auto 0 0; z-index: 5; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); border-top: 2px solid var(--line); background: var(--bg); }
@media (max-width: 600px) {
  .veil { padding: 8px; }
  .modal { padding: 16px 12px 18px; border-radius: 18px; }
  .head { margin-bottom: 12px; }
  h1 { font-size: 23px; }
  /* con el teclado abierto, dentro del alto que queda libre */
  html[data-keys] .veil { bottom: auto; height: var(--seen); }
  html[data-keys] .back { top: calc(var(--seen) - 76px); bottom: auto; }
}
</style>
