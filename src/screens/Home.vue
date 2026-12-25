<script setup>
import { computed } from 'vue'
import { ADVENTURE } from '../domain/balance.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from '../components/ChoiceBoard.vue'

const props = defineProps({ saved: { type: Object, default: null } })
const emit = defineEmits(['go'])
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [
  ...(props.saved ? [{ id: 'resume', icon: '▶', title: t('resume'), desc: t('resumeD', { zone: props.saved.zone + 1, lives: props.saved.lives, coins: props.saved.coins }), word: word('volver', 'resume') }] : []),
  { id: 'adventure', icon: '🗺', title: t('adventure'), desc: t('adventureD'), word: word('aventura', 'adventure') },
  { id: 'race', icon: '🏁', title: t('race'), desc: t('raceD'), word: word('carrera', 'compete') },
])
</script>

<template>
  <section class="screen home">
    <h1 aria-label="Leterun"><span v-for="(c, i) in 'leterun'" :key="i" aria-hidden="true">{{ c }}</span></h1>
    <p class="lead">{{ t('tagline') }}</p>
    <ChoiceBoard :key="settings.lang" :options="options" @pick="emit('go', $event)" />
    <div class="prefs">
      <div class="langs">
        <button v-for="l in ['es', 'en']" :key="l" type="button" :aria-pressed="settings.lang === l" @click="settings.lang = l">{{ l === 'es' ? 'Español' : 'English' }}</button>
      </div>
      <div class="langs">{{ t('level') }}
        <button v-for="(_, l) in ADVENTURE.levels" :key="l" type="button" :aria-pressed="settings.level === l" @click="settings.level = l">{{ t(l) }}</button>
      </div>
    </div>
    <p class="hint">{{ t('keys') }}<template v-if="saved"><br>{{ t('newRunWarn') }}</template></p>
  </section>
</template>
