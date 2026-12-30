<script setup>
/* Barra superior de Aventura: héroe y vidas · lugar · monedas y botones. relics: [{ id, name, desc }]
   El slot ocupa el centro en vez del lugar: la batalla pone ahí el panel del enemigo.
   brief: en móvil, solo el título y en la misma fila, para dejar más alto al reto */
import { t } from '../i18n.js'
import Fighter from './Fighter.vue'
import Icon from './Icon.vue'
import Lives from './Lives.vue'

defineProps({ hero: { type: String, required: true }, title: { type: String, required: true }, sub: { type: String, default: '' }, relics: { type: Array, default: () => [] }, lives: { type: Number, required: true }, maxLives: { type: Number, required: true }, coins: { type: Number, required: true }, brief: Boolean })
defineEmits(['pause', 'bag'])
</script>

<template>
  <header class="bar" :class="{ brief }">
    <div class="who">
      <div class="hud hero">
        <span class="face"><Fighter :name="`${hero}-ok`" still /></span>
        <div><div class="name">{{ t(`hero_${hero}`) }}</div><Lives :lives="lives" :max="maxLives" /></div>
      </div>
      <ul v-if="relics.length" class="hud relics" :aria-label="t('relics')">
        <li v-for="r in relics" :key="r.id" :title="`${r.name}: ${r.desc}`"><Icon :name="r.id" :size="24" /><span>{{ r.name }}</span></li>
      </ul>
    </div>
    <div class="mid"><slot><div class="title" :class="{ long: /\S{9}/.test(title) }">{{ title }}<small>{{ sub }}</small></div></slot></div>
    <div class="side">
      <span class="hud coins" role="img" :aria-label="`${t('coins')}: ${coins}`"><Icon name="coins" :size="21" />{{ coins }}</span>
      <button type="button" class="hud bag" :aria-label="t('bagTitle')" @click="$emit('bag')"><Icon name="bag" :size="24" /><span>{{ t('bagTitle') }}</span> <kbd>Alt</kbd></button>
      <button type="button" class="hud pause" :aria-label="t('pause')" @click="$emit('pause')"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M5 3h5v18H5zM14 3h5v18h-5z" fill="currentColor" /></svg><span>{{ t('pause') }}</span> <kbd>Esc</kbd></button>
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
.pause svg { display: none; }
.coins { color: var(--accent); font: 700 19px/1.2 var(--mono); }
@media (max-width: 1000px) {
  .bar { grid-template-columns: 1fr auto; gap: 10px 8px; }
  .mid { grid-row: 2; grid-column: 1 / -1; justify-self: center; }
}
@media (max-width: 600px) {
  .bar { gap: 9px 7px; padding: 8px 12px 9px; }
  .mid { justify-self: stretch; }
  .hero { gap: 8px; height: 42px; padding: 0 11px 0 5px; border-radius: 14px; }
  .face { width: 34px; height: 34px; border-width: 2px; }
  .face .fighter { height: 48px; margin: -12px 0 0 -10px; }
  .hero .lives { display: flex; gap: 4px; }
  .hero .lives :deep(svg) { width: 19px; height: 19px; }
  .name, .relics, .side button span, .side kbd { display: none; }
  .pause svg { display: block; }
  .side { gap: 7px; }
  .side > * { justify-content: center; min-width: 44px; min-height: 42px; padding: 0 9px; border-radius: 13px; }
  .coins { gap: 6px; font-size: 15px; }
  .title { font-size: 18px; }
  .title small { display: inline; margin-left: 8px; }
  .brief { grid-template-columns: auto 1fr auto; align-items: center; }
  .brief .mid { container-type: inline-size; grid-row: 1; grid-column: 2; }
  .brief .title { font: 700 14px/1.15 var(--ui); }
  .brief small { display: none; }
}
/* sin sitio entre las vidas y las monedas, el nombre queda solo para lectores de pantalla */
@container (max-width: 56px) { .title { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
@container (max-width: 88px) { .title.long { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); } }
</style>
