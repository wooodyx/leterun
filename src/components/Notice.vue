<script setup>
/* Resultado de un nodo: título en teclas sobre su dibujo y una palabra para seguir.
   data: { art, look, title, text, coins?, life?, foe?, biome? } · biome: presenta ese bioma con su boss, sin dibujo encima · foe: 'enemy' | 'mini' | 'boss' */
import { computed } from 'vue'
import { biomeOf } from '../domain/run.js'
import { CHARS } from '../icons.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import Icon from './Icon.vue'
import KeyTitle from './KeyTitle.vue'
import Lives from './Lives.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({ data: { type: Object, required: true }, run: { type: Object, required: true } })
const emit = defineEmits(['next'])
const zone = (props.data.biome ?? biomeOf(props.run)) + 1 // fijo: al seguir puede cambiar la zona
const foe = computed(() => {
  if (props.data.art === 'zona') return CHARS[`boss-${zone}`]
  switch (props.data.foe) {
    case 'mini': return `<g transform="scale(.54)">${CHARS.minijefe}</g>`
    case 'boss': return `<g transform="scale(.8)">${CHARS[`boss-${zone}-circulo`]}</g>`
    default: return CHARS[`enemigo-zona-${zone}`]
  }
})
const FOCUS = { victoria: 585, derrota: 590, tiempo: 620, zona: 520, cofre: 590 }
const options = computed(() => [{ id: 'next', title: t('next'), look: 'bare' }])
</script>

<template>
  <div class="notice">
    <section class="view"><ZoneScene :zone="zone" :art="data.art" :boss="data.biome != null" :foe="foe" :focus="FOCUS[data.art]" /></section>
    <main>
      <KeyTitle :text="data.title" :look="data.look" :max="data.title.length > 10 ? 80 : 92" />
      <p class="detail">
        <span v-if="data.text">{{ data.text }}</span>
        <Lives v-if="data.life" :lives="run.lives" :max="run.maxLives" />
        <span v-if="data.coins != null" class="coins"><Icon name="coins" :size="27" />+{{ data.coins }}</span>
      </p>
      <ChoiceBoard :options="options" :hint="false" @pick="emit('next')" />
    </main>
  </div>
</template>

<style scoped>
.notice { flex: 1; display: flex; flex-direction: column; line-height: 1.4; }
.view { position: relative; height: clamp(230px, 100vh - 330px, 640px); }
main { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-between; gap: 18px; max-height: 360px; margin-top: -84px; padding: 0 32px 28px; }
.detail { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px 28px; max-width: 760px; margin: 0; font-size: calc(20px * var(--scale)); text-align: center; }
.coins { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); font: 700 calc(24px * var(--scale))/1.2 var(--mono); }
@media (max-width: 600px) { .view { height: 330px; } main { margin-top: -40px; padding: 0 16px 24px; } }
</style>
