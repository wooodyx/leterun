<script setup>
import { computed, ref } from 'vue'
import { useEscape } from '../engine/useEscape.js'
import { CHOICES, settings } from '../settings.js'
import { t } from '../i18n.js'
import AccentModal from '../components/AccentModal.vue'
import KeyCatcher from '../components/KeyCatcher.vue'
import KeyWord from '../components/KeyWord.vue'
import Landscape from '../components/Landscape.vue'
import PickButton from '../components/PickButton.vue'

defineProps({ inRun: Boolean })
const emit = defineEmits(['exit'])
useEscape(() => emit('exit'))
const practice = ref(false)
/* en inglés no hay tildes · "Activado" va siempre primero, como en Sonido */
const rows = computed(() => Object.entries({ ...CHOICES, omit: ['on', 'off'] }).filter(([k]) => k !== 'omit' || settings.lang === 'es'))
const NAMES = { es: 'Español', en: 'English' }
const nameOf = (k, v) => (k === 'lang' ? NAMES[v] : t(k === 'level' ? v : `${k}_${v}`))
</script>

<template>
  <section class="page">
    <!-- sin escuchar nada: evita que las teclas lleguen a la partida en pausa -->
    <KeyCatcher />
    <Landscape :zone="7" :dim=".55" />
    <header class="page-bar"><button type="button" class="hud" @click="emit('exit')">{{ t('goBack') }} <kbd>Esc</kbd></button><div class="heading"><h1>{{ t('settings') }}</h1></div></header>
    <main>
      <div v-for="[k, values] in rows" :key="k" class="line">
        <div class="what"><h2 :id="`set-${k}`">{{ t(`set_${k}`) }}</h2><p>{{ t(inRun && (k === 'lang' || k === 'level') ? `set_${k}_run` : `set_${k}_d`) }}</p><button v-if="k === 'omit'" type="button" class="try" @click="practice = true">{{ t('acTry') }}</button></div>
        <div class="picks" role="group" :aria-labelledby="`set-${k}`">
          <PickButton v-for="v in values" :key="v" :on="settings[k] === v" @click="settings[k] = v">{{ nameOf(k, v) }}</PickButton>
        </div>
      </div>
    </main>
    <div class="sample"><p>{{ t('sample') }}</p><KeyWord :text="t('sampleWord')" :pos="3" /></div>
    <AccentModal v-if="practice" start="try" @done="practice = false" @close="practice = false" />
  </section>
</template>

<style scoped>
main { align-self: center; width: min(1000px, 100%); padding: 8px 34px 14px; border-radius: 30px; background: var(--tray-face); box-shadow: var(--tray-shadow); }
.line { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; padding: 13px 0; }
.line + .line { border-top: 2px solid rgb(92 149 160 / .3); }
.what { flex: 1 1 260px; }
h2 { margin: 0; font-size: calc(19px * var(--scale)); }
p { margin: 2px 0 0; color: var(--soft); font-size: calc(16px * var(--scale)); }
.try { min-height: 40px; margin-top: 8px; }
.picks { display: flex; flex-wrap: wrap; gap: 12px; }
.sample { --key-max: 62px; display: grid; gap: 4px; text-align: center; text-shadow: var(--lift); }
.sample :deep(.key) { text-shadow: none; }
@media (max-height: 740px) { .line { padding: 6px 0; } .try { min-height: 34px; margin-top: 4px; } .picks :deep(.pick) { min-height: 42px; } .sample { --key-max: 40px; gap: 0; } }
@media (max-width: 600px) { main { padding: 4px 16px 10px; border-radius: 22px; } .picks { gap: 10px; } }
</style>
