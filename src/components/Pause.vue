<script setup>
import { computed } from 'vue'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import Icon from './Icon.vue'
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
const lists = computed(() => [
  { title: t('relics'), empty: t('noRelics'), items: props.run.relics.map(id => ({ id, name: t(`r_${id}`), desc: t(`r_${id}_d`) })) },
  { title: t('helpers'), empty: t('noHelpers'), items: props.run.helpers.map(h => ({ id: h.id, name: `${t(`h_${h.id}`)} ×${h.uses}`, desc: t(`h_${h.id}_d`) })) },
])
</script>

<template>
  <section class="pause" role="dialog" aria-modal="true" :aria-label="t('pause')">
    <div class="back"><ZoneScene :zone="run.zone + 1" dim /></div>
    <main>
      <KeyTitle :text="t('pause')" :max="80" />
      <div class="bag">
        <div v-for="l in lists" :key="l.title">
          <h2>{{ l.title }}</h2>
          <ul v-if="l.items.length"><li v-for="i in l.items" :key="i.id"><Icon :name="i.id" :size="34" /><span><b>{{ i.name }}</b>{{ i.desc }}</span></li></ul>
          <p v-else>{{ l.empty }}</p>
        </div>
      </div>
      <ChoiceBoard :options="options" :hint="false" @pick="emit($event)" />
    </main>
  </section>
</template>

<style scoped>
.pause { display: flex; min-height: 100vh; background: var(--bg); line-height: 1.4; }
.back { position: absolute; inset: 0 0 auto; height: 392px; }
main { position: relative; display: flex; flex: 1; flex-direction: column; justify-content: center; gap: 32px; max-width: 1080px; margin: 0 auto; padding: 32px; }
.bag { display: flex; flex-wrap: wrap; gap: 24px 32px; padding: 26px 32px; border: 2px solid var(--line); border-radius: 18px; background: var(--panel); }
.bag > div { flex: 1 1 300px; }
h2 { margin: 0 0 14px; font-size: calc(20px * var(--scale)); }
ul { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
li { display: flex; align-items: center; gap: 14px; }
li span, p { color: var(--dim); font-size: calc(16px * var(--scale)); }
p { margin: 0; }
b { display: block; color: var(--ink); font-size: calc(17px * var(--scale)); font-weight: 650; }
@media (max-width: 600px) { main { gap: 20px; padding: 24px 16px; } .bag { padding: 18px 16px; } }
</style>
