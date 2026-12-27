<script setup>
/* Carril de A a B. p: 0..1 · marks: cruces (0..1) · el círculo va en el slot
   note: estado al final del carril (undefined = sin columna) · tone: turbo · frozen */
import { computed } from 'vue'
import { t } from '../i18n.js'

const props = defineProps({ name: { type: String, required: true }, p: { type: Number, required: true }, color: { type: Number, default: 0 }, me: Boolean, you: Boolean, left: Boolean, note: { type: String, default: undefined }, tone: { type: String, default: '' }, marks: { type: Array, default: () => [] } })
const pct = computed(() => `${props.p * 100}%`)
</script>

<template>
  <div class="way" :class="{ me, left }">
    <span class="name">{{ name }}<small v-if="you"> ({{ t('you').toLowerCase() }})</small></span>
    <span class="tile from" aria-hidden="true">A</span>
    <div class="rail">
      <div class="track" />
      <i v-for="m in marks" :key="m" class="mark" :style="{ left: `${m * 100}%` }" />
      <div class="done-part" :style="{ width: pct, background: `var(--c${color})` }" />
      <div class="runner" role="img" :aria-label="t('progress', { name, n: Math.round(p * 100) })" :style="{ left: pct }"><slot /></div>
    </div>
    <span class="tile" aria-hidden="true">B</span>
    <span v-if="note != null" class="note" :class="tone">{{ note }}</span>
  </div>
</template>

<style scoped>
.way { display: flex; align-items: center; gap: 20px; }
.name { flex: none; width: 80px; overflow: hidden; font-size: var(--text-s); text-overflow: ellipsis; white-space: nowrap; }
.me .name { font-size: 16px; font-weight: 650; }
.name small { color: var(--dim); font-size: inherit; font-weight: 400; }
.left { opacity: .5; }
.note { flex: none; width: 92px; font-size: var(--text-s); font-weight: 650; }
.note.turbo { color: var(--accent); }
.note.frozen { color: var(--ice); }
.tile { flex: none; padding: 3px 9px 5px; border-radius: 6px; background: var(--line); color: var(--ink); font: 700 15px/1.2 var(--mono); }
.me .tile { background: var(--key); color: var(--key-ink); box-shadow: 0 3px 0 var(--key-edge); }
.rail { position: relative; flex: 1; height: var(--rail, 46px); margin: 0 14px; }
.track, .done-part { position: absolute; inset: calc(var(--rail, 46px) - 10px) 0 auto; height: 4px; border-radius: 2px; background: var(--line); }
.done-part { right: auto; transition: width var(--t-move) linear; }
.mark { position: absolute; top: calc(var(--rail, 46px) - 18px); width: 4px; height: 20px; margin-left: -2px; border-radius: 2px; background: var(--dim); }
.runner { position: absolute; top: calc(var(--rail, 46px) - 10px); transition: left var(--t-move) linear; }
@media (max-width: 600px) { .way { gap: 8px; } .name { width: 62px; } .me .name { font-size: var(--text-s); } .rail { height: var(--rail, 44px); margin: 0 8px; } .note, .name small { display: none; } }
</style>
