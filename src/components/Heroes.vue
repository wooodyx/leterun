<script setup>
/* Elegir héroe antes de una partida nueva; después se elige la ruta. Esc lo atiende Adventure, que se monta después que esta pantalla */
import { HEROES } from '../domain/balance.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import Landscape from './Landscape.vue'

const emit = defineEmits(['pick', 'exit'])
/* de pie sobre las teclas q, w y e, como en la portada */
const KEYS = { bruma: 'q', lete: 'w', yunque: 'e' }
const all = Object.values(HEROES), top = key => Math.max(...all.map(h => h[key]))
const options = Object.keys(KEYS).map((id) => {
  const h = HEROES[id]
  return {
    id, hero: id, letter: KEYS[id], title: t(`hero_${id}`), len: 'm', look: 'hero',
    dots: [{ text: t('lives'), n: h.lives, max: top('lives'), tone: 'life' }, { text: t('helpers'), n: h.slots, max: top('slots'), tone: 'help' }],
    power: { icon: h.power, name: t(`h_${h.power}`), desc: `${t(`h_${h.power}_d`)} ${h.uses === 1 ? t('perFight1') : t('perFight', { n: h.uses })}.` },
  }
})
</script>

<template>
  <section class="page">
    <Landscape :dim=".38" />
    <header class="page-bar">
      <button type="button" class="hud" @click="emit('exit')">{{ t('goBack') }} <kbd>Esc</kbd></button>
      <div class="heading"><h1>{{ t('chooseHero') }}</h1><p>{{ t('chooseHeroD') }}</p></div>
    </header>
    <ChoiceBoard class="heroes" :options="options" @pick="emit('pick', $event)" />
  </section>
</template>

<style scoped>
.heroes { margin: auto 0; }
.heroes :deep(.choices) { gap: 34px; }
@media (max-width: 600px) { .heroes { margin: 0 0 auto; } .heroes :deep(.choices) { gap: 14px; } }
</style>
