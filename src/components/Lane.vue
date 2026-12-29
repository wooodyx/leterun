<script setup>
/* Carril de la Carrera, hecho de teclitas que se encienden con el color de su corredor. p: 0..1 · marks: cruces (0..1) · el corredor va en el slot
   note: estado al final del carril · tone: turbo · frozen */
import { computed } from 'vue'
import { t } from '../i18n.js'

const props = defineProps({ name: { type: String, required: true }, p: { type: Number, required: true }, color: { type: Number, default: 0 }, me: Boolean, left: Boolean, note: { type: String, default: '' }, tone: { type: String, default: '' }, marks: { type: Array, default: () => [] } })
const pct = computed(() => `${props.p * 100}%`)
const KEYS = 40
</script>

<template>
  <div class="way" :class="{ me, left }" :style="{ '--fill': `var(--c${color})`, '--edge': color ? `var(--c${color}-edge)` : 'var(--accent-edge)' }">
    <span class="name">{{ name }}<small v-if="me"> ({{ t('you').toLowerCase() }})</small></span>
    <div class="rail">
      <div class="via"><i v-for="n in KEYS" :key="n" /></div>
      <div class="via lit" :style="{ clipPath: `inset(-4px ${100 - p * 100}% -14px 0)` }"><i v-for="n in KEYS" :key="n" /></div>
      <span v-for="m in marks" :key="m" class="mark" :style="{ left: `${m * 100}%` }" />
      <div class="runner" role="img" :aria-label="t('progress', { name, n: Math.round(p * 100) })" :style="{ left: pct }"><slot /></div>
    </div>
    <span class="goal" aria-hidden="true" />
    <span class="note" :class="tone">{{ note }}</span>
  </div>
</template>

<style scoped>
.way { display: flex; align-items: center; gap: 14px; text-shadow: 0 2px 4px #061219; }
.name { flex: none; width: 100px; overflow: hidden; font-size: calc(16px * var(--scale)); text-overflow: ellipsis; white-space: nowrap; }
.me .name { font-weight: 700; }
.name small { color: var(--soft); font-size: inherit; font-weight: 400; }
.left { opacity: .5; }
.rail { position: relative; flex: 1; height: var(--rail, 52px); }
.via { position: absolute; inset: auto 0 11px; display: flex; gap: 4px; height: calc(var(--rail, 52px) * .32); }
.via i { flex: 1; border-radius: 6px 6px 5px 5px; background: linear-gradient(#456069, #2b4650); box-shadow: inset 0 2px 0 #6e8e96, 0 7px 0 #142a32, 0 10px 0 #0a181e; }
.lit { transition: clip-path var(--t-move) linear; }
.lit i { background: linear-gradient(color-mix(in srgb, var(--fill) 45%, #fff), var(--fill)); box-shadow: inset 0 2px 0 #fff, 0 7px 0 var(--edge), 0 10px 0 color-mix(in srgb, var(--edge) 60%, #000); }
.mark { position: absolute; bottom: 2px; width: 7px; height: calc(var(--rail, 52px) * .7); margin-left: -3px; border-radius: 4px; background: var(--ink); box-shadow: 0 0 12px var(--accent); }
.runner { position: absolute; bottom: calc(var(--rail, 52px) * .38); height: calc(var(--rail, 52px) * 1.32); transform: translateX(-50%); transition: left var(--t-move) linear; }
.goal { flex: none; width: 34px; height: var(--rail, 52px); border-left: 5px solid var(--ink); background: conic-gradient(var(--key-ink) 25%, var(--ink) 0 50%, var(--key-ink) 0 75%, var(--ink) 0) 0 0 / 14px 14px no-repeat, conic-gradient(var(--key-ink) 25%, var(--ink) 0 50%, var(--key-ink) 0 75%, var(--ink) 0) 0 0 / 14px 14px; background-size: 14px 14px; -webkit-mask: linear-gradient(#000 0 0) 0 0 / 100% 28px no-repeat, linear-gradient(#000 0 0) 0 0 / 5px 100% no-repeat; mask: linear-gradient(#000 0 0) 0 0 / 100% 28px no-repeat, linear-gradient(#000 0 0) 0 0 / 5px 100% no-repeat; }
.note { flex: none; width: 88px; font-size: calc(16px * var(--scale)); font-weight: 700; }
.note.turbo { color: var(--accent); }
.note.frozen { color: var(--ice); }
@media (max-width: 600px) { .way { gap: 8px; } .name { width: 62px; font-size: var(--text-s); } .via { gap: 2px; } .via i:nth-child(even) { display: none; } .goal { width: 20px; } .note, .name small { display: none; } }
</style>
