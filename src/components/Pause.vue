<script setup>
import { computed } from 'vue'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import { biomeOf } from '../domain/run.js'
import Backpack from './Backpack.vue'
import ChoiceBoard from './ChoiceBoard.vue'
import KeyTitle from './KeyTitle.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({ run: { type: Object, required: true }, onMap: Boolean })
const emit = defineEmits(['resume', 'settings', 'exit'])
useEscape(() => emit('resume'))
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [
  { id: 'resume', icon: 'volver', title: t('resume'), desc: t('pauseBack'), word: word('seguir', 'resume'), look: 'row' },
  { id: 'settings', icon: 'settings', title: t('settings'), desc: t('settingsD'), word: word('opciones', 'options'), look: 'row' },
  { id: 'exit', icon: 'salir', title: t('back'), desc: t(props.onMap ? 'exitMap' : 'exitNode'), word: word('inicio', 'home'), look: 'row' },
])
</script>

<template>
  <section class="pause" role="dialog" aria-modal="true" :aria-label="t('pause')">
    <div class="back"><ZoneScene :zone="biomeOf(run) + 1" dim /></div>
    <main>
      <KeyTitle :text="t('pause')" :max="64" />
      <Backpack :run="run" />
      <ChoiceBoard :options="options" :hint="false" @pick="emit($event)" />
    </main>
  </section>
</template>

<style scoped>
.pause { display: flex; min-height: 100vh; background: var(--bg); line-height: 1.4; }
.back { position: absolute; inset: 0 0 auto; height: 392px; }
main { position: relative; display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 32px; max-width: 1080px; margin: 0 auto; padding: 32px; }
@media (max-height: 740px) { main { gap: 20px; padding-block: 14px; } }
@media (max-width: 600px) { main { gap: 20px; padding: 24px 16px; } }
</style>
