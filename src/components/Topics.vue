<script setup>
/* Elegir el tema de una partida. group: topics (materias) · movies (películas). Esc lo atiende Adventure */
import { stepsOf } from '../domain/map.js'
import { TOPICS } from '../domain/topics.js'
import { t } from '../i18n.js'
import { topicText } from '../names.js'
import ChoiceBoard from './ChoiceBoard.vue'
import Landscape from './Landscape.vue'

const props = defineProps({ group: { type: String, required: true } })
const emit = defineEmits(['pick', 'exit'])
const list = TOPICS.filter(x => x.group === props.group)
const options = list.map(({ id, biome, land }) => ({
  id, biome: land, boss: `boss-${id}`, title: topicText(id, 'name'), look: 'biome', sub: `${topicText(id, 'boss')} · ${t('roundOf', { n: stepsOf(biome) })}`, len: 'm',
}))
</script>

<template>
  <section class="page">
    <Landscape :zone="list[0].land" :dim=".62" />
    <header class="page-bar">
      <button type="button" class="hud" @click="emit('exit')">{{ t('goBack') }} <kbd>Esc</kbd></button>
      <div class="heading"><h1>{{ t(group) }}</h1><p>{{ t(`${group}Pick`) }}</p></div>
    </header>
    <ChoiceBoard class="list" :options="options" @pick="emit('pick', $event)" />
  </section>
</template>

<style scoped>
.list { max-width: 1500px; margin: auto; }
/* de tres en tres, todas del mismo ancho */
@media (min-width: 601px) { .list :deep(.option) { flex: 0 1 calc((100% - 40px) / 3); } }
@media (max-width: 600px) { .list { margin-top: 0; } }
</style>
