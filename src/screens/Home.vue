<script setup>
import { computed, ref } from 'vue'
import { version } from '../../package.json'
import { slim } from '../engine/narrow.js'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import { placeName } from '../names.js'
import { upgrade } from '../domain/run.js'
import ChoiceBoard from '../components/ChoiceBoard.vue'
import Landscape from '../components/Landscape.vue'
import Picture from '../components/Picture.vue'

const props = defineProps({ saved: { type: Object, default: null } })
const emit = defineEmits(['go'])
const word = (es, en) => (settings.lang === 'es' ? es : en)
/* partida guardada: dónde quedó y qué llevaba */
const resume = computed(() => {
  const run = upgrade(props.saved)
  if (!run) return []
  const { zone, lives, coins, biomes } = run, place = placeName(run)
  return [{
    id: 'resume', icon: 'volver', title: t('resume'), desc: biomes.length > 1 ? `${place}. ${t('zone', { n: zone + 1, total: biomes.length })}` : place,
    facts: [{ icon: 'vida', text: t(lives === 1 ? 'livesN1' : 'livesN', { n: lives }) }, { icon: 'coins', text: t(coins === 1 ? 'coinsN1' : 'coinsN', { n: coins }) }],
    word: word('volver', 'resume'), look: 'main',
  }]
})
/* Jugar abre un segundo menú con los modos de un jugador; Esc vuelve */
const playing = ref(false)
const options = computed(() => (playing.value ? [
  { id: 'adventure', icon: 'adventure', title: t('adventure'), desc: t('adventureD'), word: word('aventura', 'adventure'), look: 'main' },
  { id: 'topics', icon: 'topics', title: t('topics'), desc: t('topicsD'), word: word('temas', 'topics'), look: 'row' },
  { id: 'movies', icon: 'movies', title: t('movies'), desc: t('moviesD'), word: word('filmes', 'movies'), look: 'row' },
  { id: 'back', icon: 'salir', title: t('goBack'), desc: t('homeD'), word: word('casa', 'back'), look: 'row' },
] : [
  ...resume.value,
  { id: 'play', icon: 'volver', title: t('play'), desc: t(props.saved ? 'adventureNew' : 'playD'), word: word('jugar', 'play'), look: props.saved ? 'row' : 'main' },
  { id: 'race', icon: 'race', title: t('race'), desc: t('raceD'), word: word('grupo', 'team'), look: 'row' },
  { id: 'help', icon: 'help', title: t('help'), desc: t('helpD'), word: word('práctica', 'learn'), look: 'row' },
  { id: 'settings', icon: 'settings', title: t('settings'), desc: t('settingsD'), word: word('opciones', 'options'), look: 'row' },
]))
const choose = (id) => {
  switch (id) {
    case 'play': playing.value = true; break
    case 'back': playing.value = false; break
    default: emit('go', id)
  }
}
useEscape(() => { playing.value = false })
const TILT = [[6, -4], [-2, 2], [3, -2], [-4, 3], [2, -3], [-5, 3], [4, -2]]
</script>

<template>
  <section class="page home">
    <Landscape :cover="!slim"><div class="scrim" /></Landscape>
    <main>
      <div>
        <h1 aria-label="Leterun"><span v-for="(c, i) in 'leterun'" :key="i" aria-hidden="true" :style="{ transform: `translateY(${TILT[i][0]}px) rotate(${TILT[i][1]}deg)` }">{{ c }}</span></h1>
        <p class="version">v{{ version }}</p>
        <p class="tagline">{{ t('tagline') }}</p>
      </div>
      <Picture v-if="slim" class="cast" name="inicio-movil" foe="boss-1" />
      <ChoiceBoard :key="`${settings.lang}-${playing}`" class="menu" stack :options="options" @pick="choose" />
    </main>
  </section>
</template>

<style scoped>
.home { --logo: 70px; justify-content: center; }
.scrim { position: absolute; inset: 0; background: linear-gradient(90deg, rgb(6 18 25 / .86) 0, rgb(6 18 25 / .62) 30%, rgb(6 18 25 / 0) 52%); }
main { display: flex; flex-direction: column; gap: clamp(16px, 3vh, 44px); width: min(500px, 100%); margin-left: clamp(16px, 4vw, 100px); }
h1 { display: flex; gap: 5px; margin: 0; font: 700 calc(var(--logo) * .7)/1 var(--mono); text-align: center; }
h1 span { width: var(--logo); height: calc(var(--logo) * 1.12); border-radius: calc(var(--logo) * .2); background: var(--key-face); color: var(--key-ink); box-shadow: inset 0 3px 0 #fff, 0 calc(var(--logo) * .15) 0 var(--key-side), 0 calc(var(--logo) * .19) 0 var(--key-low), 0 24px 20px rgb(2 9 13 / .55); line-height: calc(var(--logo) * 1.05); }
h1 span:nth-child(5) { background: var(--next-face); box-shadow: inset 0 3px 0 #fff8dc, 0 calc(var(--logo) * .15) 0 var(--next-side), 0 calc(var(--logo) * .19) 0 var(--next-low), 0 0 46px rgb(255 214 90 / .6); }
h1 span:nth-child(6) { background: var(--bad-face); box-shadow: inset 0 3px 0 #ffc9bc, 0 calc(var(--logo) * .15) 0 var(--bad-side), 0 calc(var(--logo) * .19) 0 var(--bad-low), 0 0 40px rgb(255 107 87 / .5); }
.version { margin: 20px 0 0; color: var(--soft); font: 600 var(--text-s)/1.3 var(--mono); text-shadow: var(--lift); }
.tagline { margin: 2px 0 0; font-size: calc(21px * var(--scale)); text-shadow: var(--lift); }
.menu :deep(.hint) { text-align: left; }
@media (max-height: 740px) { .home { --logo: 60px; } main { gap: 18px; } .version { margin-top: 18px; } }
@media (max-width: 900px) {
  .scrim { background: linear-gradient(rgb(6 18 25 / .35), rgb(6 18 25 / .1) 30%, rgb(6 18 25 / .72) 62%); }
  .home { --logo: min(64px, 12.4vw); justify-content: flex-start; }
  main { gap: 14px; margin: 0 auto; }
  h1 { justify-content: center; padding-top: 10px; }
  .version { margin-top: 18px; text-align: center; }
  .tagline { text-align: center; }
  .cast { width: min(100%, 46vh); margin: 0 auto; }
  .menu :deep(.hint) { text-align: center; }
}
</style>
