<script setup>
import { computed } from 'vue'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import { biomeOf } from '../domain/run.js'
import ChoiceBoard from './ChoiceBoard.vue'
import KeyTitle from './KeyTitle.vue'
import Landscape from './Landscape.vue'
import Picture from './Picture.vue'

const props = defineProps({ run: { type: Object, required: true }, onMap: Boolean })
const emit = defineEmits(['resume', 'settings', 'exit'])
useEscape(() => emit('resume'))
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [
  { id: 'resume', icon: 'volver', title: t('resume'), desc: t('pauseBack'), word: word('seguir', 'resume'), look: 'main' },
  { id: 'settings', icon: 'settings', title: t('settings'), desc: t('settingsD'), word: word('opciones', 'options'), look: 'row' },
  { id: 'exit', icon: 'salir', title: t('back'), desc: t(props.onMap ? 'exitMap' : 'exitNode'), word: word('inicio', 'home'), look: 'row' },
])
</script>

<template>
  <section class="page" role="dialog" aria-modal="true" :aria-label="t('pause')">
    <Landscape :zone="biomeOf(run) + 1" :dim=".6" />
    <div class="scene"><Picture name="pausa" preserveAspectRatio="xMidYMax meet" /></div>
    <KeyTitle :text="t('pause')" look="plain" :max="84" />
    <ChoiceBoard class="menu" stack :options="options" :hint="false" @pick="emit($event)" />
  </section>
</template>

<style scoped>
.page { justify-content: center; }
.scene { flex: 0 1 300px; margin-bottom: -14px; }
.menu { width: min(560px, 100%); margin: 18px auto 0; }
@media (max-height: 740px) { .scene { flex-basis: 190px; } .menu { margin-top: 8px; } }
@media (max-width: 600px) { .scene { flex-basis: 200px; } }
</style>
