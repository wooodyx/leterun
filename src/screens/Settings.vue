<script setup>
import { computed, ref } from 'vue'
import { useEscape } from '../engine/useEscape.js'
import { CHOICES, settings } from '../settings.js'
import { t } from '../i18n.js'
import AccentModal from '../components/AccentModal.vue'
import KeyCatcher from '../components/KeyCatcher.vue'
import KeyWord from '../components/KeyWord.vue'

defineProps({ inRun: Boolean })
const emit = defineEmits(['exit'])
useEscape(() => emit('exit'))
const practice = ref(false)
/* en inglés no hay tildes */
const rows = computed(() => Object.entries(CHOICES).filter(([k]) => k !== 'omit' || settings.lang === 'es'))
const NAMES = { es: 'Español', en: 'English' }
const nameOf = (k, v) => (k === 'lang' ? NAMES[v] : t(k === 'level' ? v : `${k}_${v}`))
</script>

<template>
  <section class="settings">
    <!-- sin escuchar nada: evita que las teclas lleguen a la partida en pausa -->
    <KeyCatcher />
    <header><button type="button" @click="emit('exit')">{{ t('goBack') }} <kbd>Esc</kbd></button><h1>{{ t('settings') }}</h1></header>
    <main>
      <div class="rows">
        <div v-for="[k, values] in rows" :key="k" class="line">
          <div class="what"><h2 :id="`set-${k}`">{{ t(`set_${k}`) }}</h2><p>{{ t(inRun && (k === 'lang' || k === 'level') ? `set_${k}_run` : `set_${k}_d`) }}</p></div>
          <div class="picks" role="group" :aria-labelledby="`set-${k}`">
            <button v-for="v in values" :key="v" type="button" class="pick" :aria-pressed="settings[k] === v" @click="settings[k] = v">{{ settings[k] === v ? '✓ ' : '' }}{{ nameOf(k, v) }}</button>
            <button v-if="k === 'omit'" type="button" @click="practice = true">{{ t('acTry') }}</button>
          </div>
        </div>
      </div>
      <div class="sample"><p>{{ t('sample') }}</p><KeyWord :text="t('sampleWord')" :pos="3" /></div>
    </main>
    <AccentModal v-if="practice" start="try" @done="practice = false" @close="practice = false" />
  </section>
</template>

<style scoped>
.settings { display: flex; flex-direction: column; min-height: 100vh; background: var(--bg); line-height: 1.4; }
header { display: flex; align-items: center; gap: 20px; padding: 14px 32px; }
header button { min-height: 44px; }
h1 { margin: 0; font-size: 24px; }
main { display: flex; flex: 1; flex-direction: column; justify-content: space-between; width: 100%; max-width: 960px; margin: 0 auto; padding: 12px 32px 32px; }
.line { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 24px; padding: 20px 0; border-bottom: 1px solid var(--line); }
.what { flex: 1 1 260px; }
h2 { margin: 0; font-size: 19px; }
p { margin: 2px 0 0; color: var(--dim); font-size: 16px; }
.picks { display: flex; flex-wrap: wrap; gap: 10px; }
.sample { display: grid; gap: 14px; padding-top: 24px; text-align: center; }
@media (max-height: 740px) { .line { padding: 11px 0; } .sample { gap: 6px; padding-top: 12px; --key-max: 56px; } main { padding-bottom: 16px; } }
@media (max-width: 600px) { header { padding: 10px 16px; } main { padding: 4px 16px 20px; } .line { padding: 14px 0; } .picks { gap: 8px; } }
</style>
