<script setup>
/* Barra superior de Aventura. relics: [{ id, name, desc }] · el slot es la etiqueta de la batalla */
import { t } from '../i18n.js'
import Icon from './Icon.vue'
import Lives from './Lives.vue'

defineProps({ title: { type: String, required: true }, sub: { type: String, default: '' }, relics: { type: Array, default: () => [] }, lives: { type: Number, required: true }, maxLives: { type: Number, required: true }, coins: { type: Number, required: true } })
defineEmits(['pause', 'bag'])
</script>

<template>
  <header class="bar">
    <button type="button" class="exit" @click="$emit('pause')">{{ t('pause') }} <kbd>Esc</kbd></button>
    <div class="title">{{ title }} <small>{{ sub }}</small></div>
    <slot />
    <ul v-if="relics.length" class="relics" :class="{ tight: relics.length > 3 }" :aria-label="t('relics')">
      <li v-for="r in relics" :key="r.id" :title="`${r.name}: ${r.desc}`"><Icon :name="r.id" :size="22" /><span>{{ r.name }}</span></li>
    </ul>
    <button type="button" class="exit bag" :aria-label="t('bagTitle')" @click="$emit('bag')"><Icon name="bag" :size="24" /><span>{{ t('bagTitle') }}</span> <kbd>Alt</kbd></button>
    <Lives :lives="lives" :max="maxLives" />
    <span class="coins" role="img" :aria-label="`${t('coins')}: ${coins}`"><Icon name="coins" :size="21" />{{ coins }}</span>
  </header>
</template>

<style scoped>
.bar { position: relative; z-index: 1; display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; padding: 14px 32px; background: var(--bg); line-height: 1.4; }
.exit { min-height: 44px; padding: 0 16px; }
.bag { display: inline-flex; align-items: center; gap: 8px; }
.title { flex: 1 1 200px; font-size: 18px; font-weight: 650; }
.title small { margin-left: 6px; color: var(--dim); font-size: var(--text-s); font-weight: 400; }
.relics { display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; list-style: none; }
.relics li { display: flex; align-items: center; gap: 8px; min-height: 36px; padding: 0 12px; border: 1px solid var(--line); border-radius: 8px; font-size: var(--text-s); cursor: help; }
.tight li { padding: 0 8px; }
.tight span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.coins { display: inline-flex; align-items: center; gap: 6px; color: var(--accent); font: 700 18px/1.2 var(--mono); }
@media (max-width: 600px) {
  .bar { gap: 10px 12px; padding: 10px 16px; }
  .exit { padding: 0 14px; }
  .bag { padding: 0 10px; }
  .bag span, .bag kbd { display: none; }
  .title { flex: 1 1 90px; font-size: 16px; line-height: 1.2; }
  .title small { display: none; }
  .relics { order: 1; }
  .relics li { min-height: 30px; padding: 0 6px; }
  .relics span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .coins { font-size: 16px; }
}
</style>
