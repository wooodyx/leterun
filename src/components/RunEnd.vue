<script setup>
/* Fin de la partida. data: { won, zone, zones, words, errors, run } */
import { computed } from 'vue'
import { levelInfo } from '../domain/progress.js'
import { progress, settings } from '../settings.js'
import { t } from '../i18n.js'
import { fighterOf } from '../icons.js'
import { landOf } from '../domain/run.js'
import { placeName } from '../names.js'
import ChoiceBoard from './ChoiceBoard.vue'
import KeyTitle from './KeyTitle.vue'
import Landscape from './Landscape.vue'
import Picture from './Picture.vue'

const props = defineProps({ data: { type: Object, required: true } })
const emit = defineEmits(['again', 'home'])
const place = computed(() => placeName(props.data.run))
const info = levelInfo(progress.xp)
const stats = computed(() => [
  props.data.won ? { n: props.data.words, name: t('wordsTyped') } : { n: props.data.zones > 1 ? t('zoneN', { n: props.data.zone + 1 }) : t('oneRound'), name: place.value },
  props.data.won ? { n: props.data.errors, name: t('mistakes') } : { n: props.data.words, name: t('wordsTyped') },
  { n: t('level', { n: info.level }), name: info.need ? t('xpOf', info) : t('xpMax') },
])
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [
  { id: 'again', icon: 'adventure', title: t('again'), desc: t('againD'), word: word('otra', 'again') },
  { id: 'home', icon: 'volver', title: t('home'), desc: t('homeD'), word: word('casa', 'home') },
])
</script>

<template>
  <section class="page">
    <Landscape :zone="landOf(data.run)" :dim="data.won ? .2 : .5" />
    <div class="scene"><Picture :name="data.won ? 'final' : 'sin-vidas'" :foe="fighterOf('boss', data.run)" preserveAspectRatio="xMidYMax meet" /></div>
    <KeyTitle :text="t(data.won ? 'win' : 'over')" :look="data.won ? 'win' : 'fall'" :max="84" />
    <p>{{ t(!data.won ? 'overD' : data.zones > 1 ? 'winD' : 'winOne', { zone: place, n: data.zones }) }}</p>
    <dl><div v-for="s in stats" :key="s.name"><dd>{{ s.n }}</dd><dt>{{ s.name }}</dt></div></dl>
    <ChoiceBoard class="ways" :options="options" :hint="false" @pick="emit($event)" />
  </section>
</template>

<style scoped>
p { margin: 8px 0 0; font-size: calc(21px * var(--scale)); text-align: center; text-shadow: var(--lift); }
dl { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; margin: 0; text-align: center; }
dl div { display: flex; flex-direction: column; min-width: 180px; padding: 12px 22px 16px; border-radius: 20px; background: var(--panel-face); box-shadow: var(--panel-shadow); }
dd { margin: 0; font: 700 42px/1.1 var(--mono); }
dt { color: var(--soft); font-size: calc(17px * var(--scale)); }
.ways { margin-top: 8px; }
.ways :deep(.option) { max-width: 480px; }
@media (max-height: 740px) { dd { font-size: 30px; } dl div { padding: 8px 20px 12px; } }
@media (max-width: 600px) { dl { gap: 14px; } dl div { flex: 1 1 40%; min-width: 0; padding: 10px 12px 12px; } dd { font-size: 28px; } dt { font-size: var(--text-s); } }
</style>
