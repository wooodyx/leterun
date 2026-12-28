<script setup>
/* Elegir héroe antes de una partida nueva; después se elige la ruta. Esc lo atiende Adventure, que se monta después que esta pantalla */
import { HEROES } from '../domain/balance.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import ZoneScene from './ZoneScene.vue'

const emit = defineEmits(['pick', 'exit'])
const options = Object.entries(HEROES).map(([id, h]) => ({
  id, hero: id, icon: h.power, title: t(`hero_${id}`), sub: t('heroStats', { lives: h.lives, slots: h.slots }),
  desc: `${t(`h_${h.power}`)}: ${t(`h_${h.power}_d`)} ${h.uses === 1 ? t('perFight1') : t('perFight', { n: h.uses })}.`, len: 'm', look: 'relic',
}))
</script>

<template>
  <section class="heroes">
    <div class="back"><ZoneScene :zone="1" dim /></div>
    <header><button type="button" @click="emit('exit')">{{ t('goBack') }} <kbd>Esc</kbd></button></header>
    <main>
      <div class="head"><h1>{{ t('chooseHero') }}</h1><p>{{ t('chooseHeroD') }}</p></div>
      <ChoiceBoard :options="options" @pick="emit('pick', $event)" />
    </main>
  </section>
</template>

<style scoped>
.heroes { position: relative; display: flex; flex-direction: column; min-height: 100vh; line-height: 1.4; }
.back { position: absolute; inset: 0 0 auto; height: 392px; }
header { position: relative; padding: 14px 32px; }
header button { min-height: 44px; }
main { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 30px; width: 100%; max-width: 1200px; margin: 0 auto; padding: 0 32px 40px; }
.head { text-align: center; }
h1 { margin: 0; font-size: 32px; line-height: 1.2; }
p { margin: 4px 0 0; font-size: calc(17px * var(--scale)); }
@media (max-height: 740px) { main { gap: 16px; padding-bottom: 14px; } }
@media (max-width: 600px) { header { padding: 10px 16px; } main { justify-content: flex-start; gap: 20px; padding: 24px 16px 20px; } h1 { font-size: 28px; } }
</style>
