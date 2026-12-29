<script setup>
/* Barra superior de Aventura: héroe y vidas · lugar · monedas y botones. relics: [{ id, name, desc }]
   El slot ocupa el centro en vez del lugar: la batalla pone ahí el panel del enemigo */
import { t } from '../i18n.js'
import Fighter from './Fighter.vue'
import Icon from './Icon.vue'
import Lives from './Lives.vue'

defineProps({ hero: { type: String, required: true }, title: { type: String, required: true }, sub: { type: String, default: '' }, relics: { type: Array, default: () => [] }, lives: { type: Number, required: true }, maxLives: { type: Number, required: true }, coins: { type: Number, required: true } })
defineEmits(['pause', 'bag'])
</script>

<template>
  <header class="bar">
    <div class="who">
      <div class="hud hero">
        <span class="face"><Fighter :name="`${hero}-ok`" still /></span>
        <div><div class="name">{{ t(`hero_${hero}`) }}</div><Lives :lives="lives" :max="maxLives" /></div>
      </div>
      <ul v-if="relics.length" class="hud relics" :aria-label="t('relics')">
        <li v-for="r in relics" :key="r.id" :title="`${r.name}: ${r.desc}`"><Icon :name="r.id" :size="24" /><span>{{ r.name }}</span></li>
      </ul>
    </div>
    <div class="mid"><slot><div class="title">{{ title }}<small>{{ sub }}</small></div></slot></div>
    <div class="side">
      <span class="hud coins" role="img" :aria-label="`${t('coins')}: ${coins}`"><Icon name="coins" :size="21" />{{ coins }}</span>
      <button type="button" class="hud bag" :aria-label="t('bagTitle')" @click="$emit('bag')"><Icon name="bag" :size="24" /><span>{{ t('bagTitle') }}</span> <kbd>Alt</kbd></button>
      <button type="button" class="hud pause" @click="$emit('pause')">{{ t('pause') }} <kbd>Esc</kbd></button>
    </div>
  </header>
</template>

<style scoped>
.bar { position: relative; z-index: 2; display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; gap: 16px; padding: 18px 24px 14px; line-height: 1.4; }
.who { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; min-width: 0; }
.hero { display: flex; align-items: center; gap: 12px; padding: 9px 20px 11px 13px; }
.face { flex: none; width: 62px; height: 62px; overflow: hidden; border: 3px solid var(--accent); border-radius: 50%; background: radial-gradient(#c65a45, #3a2033); }
.face .fighter { height: 86px; margin: -11px 0 0 -18px; }
.name { font-size: 19px; font-weight: 700; line-height: 1.3; }
.mid { min-width: 0; }
.title { font: 700 22px/1.2 var(--mono); text-align: center; text-shadow: 0 2px 6px #061219; }
.title small { display: block; margin-top: 4px; color: var(--soft); font: 400 var(--text-s)/1.4 var(--ui); }
.relics { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 8px 12px; list-style: none; }
.relics li { cursor: help; }
.relics span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.side { display: flex; justify-content: flex-end; gap: 10px; }
.side > * { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 14px; white-space: nowrap; }
.side kbd { margin: 0; }
.coins { color: var(--accent); font: 700 19px/1.2 var(--mono); }
@media (max-width: 1000px) {
  .bar { grid-template-columns: 1fr auto; gap: 10px 8px; }
  .mid { grid-row: 2; grid-column: 1 / -1; justify-self: center; }
}
@media (max-width: 600px) {
  .bar { padding: 12px 14px 10px; }
  .mid { justify-self: stretch; }
  .hero { gap: 8px; padding: 6px 10px 8px 8px; border-radius: 15px; }
  .face { width: 34px; height: 34px; border-width: 2px; }
  .face .fighter { height: 48px; margin: -6px 0 0 -10px; }
  .name, .relics, .bag span, .side kbd { display: none; }
  .side { gap: 8px; }
  .side > * { min-height: 46px; padding: 0 11px; }
  .coins { font-size: 16px; }
  .title { font-size: 18px; }
  .title small { display: inline; margin-left: 8px; }
}
</style>
