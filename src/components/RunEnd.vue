<script setup>
/* Fin de la partida. data: { won, zone, biome, zones, words, errors } */
import { computed } from 'vue'
import { levelInfo } from '../domain/progress.js'
import { progress, settings } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import KeyTitle from './KeyTitle.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({ data: { type: Object, required: true } })
const emit = defineEmits(['again', 'home'])
const place = computed(() => t('zones')[props.data.biome])
const info = levelInfo(progress.xp)
const stats = computed(() => [
  props.data.won ? { n: props.data.words, name: t('wordsTyped') } : { n: props.data.zones > 1 ? t('zoneN', { n: props.data.zone + 1 }) : t('oneRound'), name: place.value },
  props.data.won ? { n: props.data.errors, name: t('mistakes') } : { n: props.data.words, name: t('wordsTyped') },
  { n: t('level', { n: info.level }), name: info.need ? t('xpOf', info) : t('xpMax') },
])
const word = (es, en) => (settings.lang === 'es' ? es : en)
const options = computed(() => [
  { id: 'again', icon: 'adventure', title: t('again'), desc: t('againD'), word: word('otra', 'again'), look: 'row' },
  { id: 'home', icon: 'volver', title: t('home'), desc: t('homeD'), word: word('casa', 'home'), look: 'row' },
])
</script>

<template>
  <section class="end">
    <div class="view"><ZoneScene :zone="data.biome + 1" :art="data.won ? 'fin-victoria' : 'fin-derrota'" :dim="!data.won" :focus="data.won ? 740 : 640" /></div>
    <main>
      <KeyTitle :text="t(data.won ? 'win' : 'over')" :look="data.won ? 'mix' : 'lost'" :max="88" />
      <p>{{ t(!data.won ? 'overD' : data.zones > 1 ? 'winD' : 'winOne', { zone: place, n: data.zones }) }}</p>
      <dl><div v-for="s in stats" :key="s.name"><dd>{{ s.n }}</dd><dt>{{ s.name }}</dt></div></dl>
      <ChoiceBoard :options="options" :hint="false" @pick="emit($event)" />
    </main>
  </section>
</template>

<style scoped>
.end { display: flex; flex-direction: column; min-height: 100vh; line-height: 1.4; }
.view { position: relative; height: clamp(230px, 100vh - 340px, 700px); }
main { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 16px; width: 100%; max-width: 1080px; max-height: 410px; margin: -70px auto 0; padding: 0 32px 28px; }
p { margin: 0; font-size: calc(20px * var(--scale)); text-align: center; }
dl { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 48px; margin: 0; text-align: center; }
dl div { display: flex; flex-direction: column; min-width: 180px; }
dd { margin: 0; font: 700 48px/1.1 var(--mono); }
dt { color: var(--dim); font-size: calc(17px * var(--scale)); }
@media (max-height: 740px) { dd { font-size: 34px; } main { gap: 10px; padding-bottom: 16px; } }
@media (max-width: 600px) { .view { height: 300px; } main { max-height: none; margin-top: -30px; padding: 0 16px 24px; } dl div { min-width: 130px; } dd { font-size: 36px; } }
</style>
