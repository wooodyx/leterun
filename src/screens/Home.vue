<script setup>
import { computed } from 'vue'
import { CHARS, ZONES } from '../icons.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from '../components/ChoiceBoard.vue'

const props = defineProps({ saved: { type: Object, default: null } })
const emit = defineEmits(['go'])
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [
  ...(props.saved ? [{ id: 'resume', icon: 'volver', title: t('resume'), desc: t('resumeD', { zone: props.saved.zone + 1, lives: props.saved.lives, coins: props.saved.coins }), word: word('volver', 'resume'), main: true }] : []),
  { id: 'adventure', icon: 'adventure', title: t('adventure'), desc: t(props.saved ? 'adventureNew' : 'adventureD'), word: word('aventura', 'adventure') },
  { id: 'race', icon: 'race', title: t('race'), desc: t('raceD'), word: word('carrera', 'compete') },
  { id: 'help', icon: 'help', title: t('help'), desc: t('helpD'), word: word('práctica', 'learn'), look: 'row' },
  { id: 'settings', icon: 'settings', title: t('settings'), desc: t('settingsD'), word: word('opciones', 'options'), look: 'row' },
])
/* franja de cada zona en el paisaje: recorte y qué parte de su dibujo se ve */
const STRIPS = [
  { zone: 'zona-1', cut: 'M0 -500H572L390 392H0z', x: -470 },
  { zone: 'zona-2', cut: 'M572 -500H952L770 392H390z', x: -400 },
  { zone: 'zona-3', cut: 'M952 -500H1280V392H770z', x: 300 },
]
</script>

<!-- eslint-disable vue/no-v-html -- SVG propios, incluidos en el proyecto -->
<template>
  <section class="home">
    <svg class="view" aria-hidden="true" viewBox="0 0 1280 392" preserveAspectRatio="xMidYMax slice">
      <defs><clipPath v-for="s in STRIPS" :id="s.zone" :key="s.zone"><path :d="s.cut" /></clipPath></defs>
      <g v-for="s in STRIPS" :key="s.zone" :clip-path="`url(#${s.zone})`"><g :transform="`translate(${s.x} 0)`" v-html="ZONES[s.zone]" /></g>
    </svg>
    <main>
      <div class="logo">
        <svg class="runner" aria-hidden="true" viewBox="-150 -44 210 92"><path class="wind" d="M-52 -14h-54M-44 4h-86M-52 22h-46" /><g transform="scale(1.727)" v-html="CHARS['jugador-feliz']" /></svg>
        <h1 aria-label="Leterun"><span v-for="(c, i) in 'leterun'" :key="i" aria-hidden="true">{{ c }}</span></h1>
      </div>
      <p class="tagline">{{ t('tagline') }}</p>
      <ChoiceBoard :key="settings.lang" :options="options" @pick="emit('go', $event)" />
    </main>
  </section>
</template>

<style scoped>
.home { --logo: 112px; --view: clamp(330px, 54vh, 620px); position: relative; display: flex; min-height: 100vh; overflow: hidden; line-height: 1.4; }
.view { position: absolute; left: 0; top: 0; width: 100%; height: var(--view); }
main { position: relative; flex: 1; display: flex; flex-direction: column; gap: 20px; max-width: 1120px; margin: 0 auto; padding: calc(var(--view) - var(--logo) * 1.6) 32px 28px; }
.logo { position: relative; align-self: center; }
.runner { position: absolute; left: 62%; top: calc(var(--logo) * -.77); width: calc(var(--logo) * 1.875); overflow: visible; }
.wind { fill: none; stroke: var(--ink); stroke-width: 6; stroke-linecap: round; }
h1 { display: flex; gap: calc(var(--logo) * .09); margin: 0; padding-bottom: calc(var(--logo) * .11); font: 700 calc(var(--logo) * .7)/1 var(--mono); text-align: center; }
h1 span { width: var(--logo); height: calc(var(--logo) * 1.18); border-radius: calc(var(--logo) * .16); background: var(--key); color: var(--key-ink); box-shadow: 0 calc(var(--logo) * .11) 0 var(--key-edge); line-height: calc(var(--logo) * 1.1); }
h1 span:nth-child(5) { background: var(--accent); box-shadow: 0 calc(var(--logo) * .11) 0 var(--accent-edge); }
h1 span:nth-child(6) { background: var(--c1); box-shadow: 0 calc(var(--logo) * .11) 0 var(--c1-edge); }
.tagline { margin: 6px 0 4px; font-size: calc(22px * var(--scale)); text-align: center; }
@media (max-height: 740px) { .home { --logo: 84px; --view: max(290px, 46vh); } main { gap: 14px; padding-bottom: 18px; } .tagline { margin: 0; } }
@media (max-width: 960px) { .home { --logo: min(84px, 11.8vw); --view: 460px; } }
@media (max-width: 600px) {
  .home { --view: 250px; }
  main { gap: 14px; padding: 196px 16px 16px; }
  .runner { left: 48%; top: calc(var(--logo) * -.86); }
  .tagline { font-size: calc(19px * var(--scale)); }
}
</style>
