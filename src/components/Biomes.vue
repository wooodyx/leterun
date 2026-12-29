<script setup>
/* Elegir el bioma de una partida nueva. Esc lo atiende Adventure */
import { ADVENTURE } from '../domain/balance.js'
import { stepsOf } from '../domain/map.js'
import { levelFor, levelInfo, openBiomes } from '../domain/progress.js'
import { progress } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import Landscape from './Landscape.vue'

const emit = defineEmits(['pick', 'exit'])
const info = levelInfo(progress.xp), open = openBiomes(progress.xp)
const options = [
  ...t('zones').map((title, i) => ({
    id: `b${i}`, biome: i + 1, title, look: 'biome', sub: `${t('bosses')[i]} · ${t(ADVENTURE.rounds[i] > 1 ? 'roundsOf' : 'roundOf', { r: ADVENTURE.rounds[i], n: stepsOf(i) })}`,
    len: 'm', disabled: i >= open, why: i >= open ? t('opensAt', { n: levelFor(i) }) : '',
  })),
  { id: 'random', icon: 'random', look: 'biome', title: t('randomBiome'), sub: t('randomBiomeD'), len: 's' },
]
/* sin bioma, newRun lo saca al azar entre los abiertos */
const choose = id => emit('pick', id === 'random' ? undefined : Number(id.slice(1)))
</script>

<template>
  <section class="page">
    <Landscape :dim=".62" />
    <header class="page-bar">
      <button type="button" class="hud" @click="emit('exit')">{{ t('goBack') }} <kbd>Esc</kbd></button>
      <div class="heading"><h1>{{ t('chooseBiomes') }}</h1><p>{{ t('chooseBiomesD') }}</p></div>
      <div class="hud level">
        <p><b>{{ t('level', { n: info.level }) }}</b><span>{{ info.need ? t('xpOf', info) : t('xpMax') }}</span></p>
        <div v-if="info.need" class="meter" :title="t('xpNext')"><i :style="{ width: `${info.have / info.need * 100}%` }" /></div>
      </div>
    </header>
    <ChoiceBoard class="maps" :options="options" @pick="choose" />
  </section>
</template>

<style scoped>
.level { justify-self: end; width: 300px; padding: 10px 18px 14px; font-size: var(--text-s); }
.level p { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin: 0; }
.level b { font-size: calc(18px * var(--scale)); }
.meter { margin-top: 7px; }
.maps { max-width: 1500px; margin: auto; }
@media (min-width: 1000px) { .maps :deep(.choices) { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 860px) { .level { width: auto; } }
@media (max-width: 600px) { .level { padding: 7px 14px 10px; } .maps { margin-top: 0; } }
</style>
