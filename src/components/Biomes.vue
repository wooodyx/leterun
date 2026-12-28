<script setup>
/* Elegir la ruta de una partida nueva: un bioma por zona, en orden. Esc lo atiende Adventure con `back()` */
import { computed, ref } from 'vue'
import { ADVENTURE } from '../domain/balance.js'
import { levelFor, levelInfo, openBiomes } from '../domain/progress.js'
import { progress } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'

const emit = defineEmits(['pick', 'exit'])
const info = levelInfo(progress.xp), open = openBiomes(progress.xp)
const total = ADVENTURE.zones
const route = ref([])
/* deshace la última zona; sin ninguna, vuelve a los héroes */
const back = () => (route.value.length ? route.value.pop() : emit('exit'))
defineExpose({ back })
const options = computed(() => [
  ...t('zones').map((title, i) => {
    const at = route.value.indexOf(i)
    return { id: `b${i}`, biome: i + 1, title, desc: t('bossIs', { name: t('bosses')[i] }), len: 'm', disabled: at >= 0 || i >= open, picked: at + 1, why: i >= open ? t('opensAt', { n: levelFor(i) }) : '' }
  }),
  { id: 'random', icon: 'random', title: t('randomBiome'), desc: t('randomBiomeD'), len: 's' },
])
const choose = (id) => {
  if (id === 'random') return emit('pick', route.value)
  route.value.push(Number(id.slice(1)))
  if (route.value.length === total) emit('pick', route.value)
}
</script>

<template>
  <section class="biomes">
    <header><button type="button" @click="back">{{ t(route.length ? 'undo' : 'goBack') }} <kbd>Esc</kbd></button>
      <div class="level">
        <b>{{ t('level', { n: info.level }) }}</b><span>{{ info.need ? t('xpOf', info) : t('xpMax') }}</span>
        <i v-if="info.need" :title="t('xpNext')"><i :style="{ width: `${info.have / info.need * 100}%` }" /></i>
      </div>
    </header>
    <main>
      <div class="head"><h1>{{ t('chooseBiomes') }}</h1><p role="status">{{ t('chooseBiomesD', { n: Math.min(total, route.length + 1), total }) }}</p></div>
      <ChoiceBoard :options="options" @pick="choose" />
    </main>
  </section>
</template>

<style scoped>
.biomes { display: flex; flex-direction: column; min-height: 100vh; line-height: 1.4; }
header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 32px 0; }
.level { display: grid; grid-template-columns: auto auto; gap: 4px 14px; align-items: baseline; font-size: var(--text-s); }
.level b { font-size: calc(18px * var(--scale)); font-weight: 650; }
.level span { color: var(--dim); text-align: right; }
.level > i { grid-column: 1 / -1; height: 8px; overflow: hidden; border-radius: 4px; background: var(--line); }
.level > i i { display: block; height: 100%; background: var(--accent); }
header button { flex: none; min-height: 44px; }
main { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 22px; width: 100%; max-width: 1240px; margin: 0 auto; padding: 0 32px 24px; }
.head { text-align: center; }
h1 { margin: 0; font-size: 32px; line-height: 1.2; }
p { margin: 4px 0 0; font-size: calc(17px * var(--scale)); }
@media (min-width: 1000px) { main :deep(.choices) { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-height: 740px) { main { gap: 12px; padding-bottom: 10px; } h1 { font-size: 26px; } main :deep(.option) { gap: 4px; padding: 10px 14px 14px; } main :deep(.view) { height: 84px; margin: -10px -14px 4px; } main :deep(.head) { min-height: 30px; } main :deep(.hint) { margin: 8px 0 0; } }
@media (max-width: 600px) { header { padding: 10px 16px 0; } main { justify-content: flex-start; gap: 12px; padding: 0 16px 12px; } h1 { font-size: 28px; } }
</style>
