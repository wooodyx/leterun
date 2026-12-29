<script setup>
/* Elegir reliquia. "Ver el mapa" oculta el tablero sin desmontarlo: al volver, las palabras son las mismas */
import { computed, ref } from 'vue'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import { biomeOf } from '../domain/run.js'
import ChoiceBoard from './ChoiceBoard.vue'
import Landscape from './Landscape.vue'
import RunMap from './RunMap.vue'

const props = defineProps({ board: { type: Object, required: true }, run: { type: Object, required: true } })
const emit = defineEmits(['pick', 'pause'])
const peek = ref(false)
useEscape(() => { if (peek.value) peek.value = false; else emit('pause') })
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [...props.board.options, { id: 'map', icon: 'adventure', title: t('seeMap'), desc: t('seeMapD'), word: word('mapa', 'map'), look: 'row' }])
const back = computed(() => [{ id: 'back', icon: 'volver', title: t('seeRelics'), word: word('reliquias', 'relics'), look: 'next' }])
const pick = (id) => { if (id === 'map') peek.value = true; else emit('pick', id) }
</script>

<template>
  <div v-show="!peek" class="act">
    <Landscape :zone="biomeOf(run) + 1" :dim=".5" />
    <div class="heading"><h1>{{ board.title }}</h1><p>{{ board.desc }}</p></div>
    <ChoiceBoard class="relics" :options="options" @pick="pick" />
  </div>
  <template v-if="peek">
    <RunMap :run="run" still />
    <div class="back"><ChoiceBoard :options="back" :hint="false" @pick="peek = false" /></div>
  </template>
</template>

<style scoped>
.act { justify-content: space-evenly; }
.relics :deep(.choices:first-child) { gap: 30px; }
.back { position: fixed; inset: auto 0 0; z-index: 5; padding: 14px 16px calc(24px + env(safe-area-inset-bottom)); background: linear-gradient(rgb(6 18 25 / 0), rgb(6 18 25 / .9) 40%); }
@media (max-width: 600px) {
  .act { justify-content: flex-start; }
  .relics :deep(.choices:first-child) { gap: 14px; }
  /* con el teclado abierto, dentro del alto que queda libre */
  html[data-keys] .back { top: calc(var(--seen) - 100px); bottom: auto; }
}
</style>
