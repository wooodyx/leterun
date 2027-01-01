<script setup>
/* Resultado de un nodo: su escena, el título en teclas y una palabra para seguir.
   data: { art, look, title, text, coins?, life?, foe?, biome? } · art: escena de cuadros/ · foe: tipo de combate, para dibujar al contrincante · biome: anuncia ese bioma nuevo */
import { landOf } from '../domain/run.js'
import { levelInfo } from '../domain/progress.js'
import { fighterOf } from '../icons.js'
import { progress } from '../settings.js'
import { t } from '../i18n.js'
import BiomeView from './BiomeView.vue'
import ChoiceBoard from './ChoiceBoard.vue'
import Icon from './Icon.vue'
import KeyTitle from './KeyTitle.vue'
import Landscape from './Landscape.vue'
import Lives from './Lives.vue'
import Picture from './Picture.vue'

const props = defineProps({ data: { type: Object, required: true }, run: { type: Object, required: true } })
const emit = defineEmits(['next'])
const zone = landOf(props.run) // fijo: al seguir puede cambiar la zona
const foe = fighterOf(props.data.foe, props.run)
const fresh = props.data.biome != null, info = levelInfo(progress.xp)
const options = [{ id: 'next', title: t('next'), look: 'next' }]
</script>

<template>
  <div class="act" :class="{ fresh }">
    <Landscape :zone="zone" :dim="fresh ? .55 : data.look === 'fall' ? .45 : .2" />
    <article v-if="fresh" class="card">
      <BiomeView class="land" :biome="data.biome + 1" />
      <span class="tag">{{ data.title }}</span>
      <h1>{{ t('zones')[data.biome] }}</h1>
      <p>{{ data.text }}</p>
      <div class="level"><p><b>{{ t('level', { n: info.level }) }}</b><span>{{ info.need ? t('xpOf', info) : t('xpMax') }}</span></p><div v-if="info.need" class="meter"><i :style="{ width: `${info.have / info.need * 100}%` }" /></div></div>
    </article>
    <template v-else>
      <section class="scene"><Picture :name="data.art" :foe="foe" preserveAspectRatio="xMidYMax meet" /></section>
      <KeyTitle :text="data.title" :look="data.look" :max="84" />
      <p class="detail">
        <span v-if="data.text">{{ data.text }}</span>
        <Lives v-if="data.life" :lives="run.lives" :max="run.maxLives" />
        <span v-if="data.coins != null" class="coins"><Icon name="coins" :size="27" />+{{ data.coins }}</span>
      </p>
    </template>
    <ChoiceBoard :options="options" :hint="false" @pick="emit('next')" />
  </div>
</template>

<style scoped>
p { margin: 0; }
.detail { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 30px; margin-top: 8px; font-size: calc(21px * var(--scale)); text-align: center; text-shadow: var(--lift); }
.coins { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); font: 700 calc(26px * var(--scale))/1.2 var(--mono); }
.fresh { justify-content: space-evenly; }
.card { align-self: center; display: flex; flex-direction: column; align-items: center; gap: 14px; width: min(720px, 100%); padding-bottom: 32px; border-radius: 24px; background: var(--on-face); box-shadow: var(--on-shadow); font-size: calc(19px * var(--scale)); text-align: center; }
.land { width: 100%; height: clamp(170px, 36vh, 340px); margin-bottom: 8px; border-radius: 22px 22px 0 0; }
.tag { padding: 5px 16px 7px; border-radius: 10px; background: var(--accent); color: var(--key-ink); font-size: calc(17px * var(--scale)); font-weight: 700; }
h1 { margin: 0; padding: 0 16px; font: 700 40px/1.15 var(--mono); }
.level { width: min(420px, 88%); font-size: calc(16px * var(--scale)); }
.level p { display: flex; justify-content: space-between; margin-bottom: 8px; }
@media (max-height: 740px) { .card { gap: 9px; padding-bottom: 20px; } .land { height: 170px; margin-bottom: 4px; } h1 { font-size: 30px; } }
@media (max-width: 600px) { h1 { font-size: 28px; } .detail { font-size: calc(18px * var(--scale)); } .card { font-size: var(--text-m); } }
</style>
