<script setup>
/* Bloque con una palabra de otro color. pos: letras escritas (-1 = sin elegir) · shake: errores; al cambiar, tiembla */
import { t } from '../i18n.js'

defineProps({ text: { type: String, required: true }, bg: { type: String, required: true }, ink: { type: String, required: true }, pos: { type: Number, default: -1 }, bad: Boolean, shake: { type: Number, default: 0 } })
</script>

<template>
  <div class="block" :class="[shake ? `shake${shake % 2}` : '', { on: pos >= 0, bad }]" :style="{ '--fill': bg, '--ink-of': ink }" role="img" :aria-label="pos > 0 ? t('wordState', { word: text, n: pos, next: text[pos] || '' }) : text">
    <span aria-hidden="true"><i v-for="(c, i) in text" :key="i" :class="{ past: i < pos, next: i === pos }">{{ c }}</i></span>
  </div>
</template>

<style scoped>
.block { --edge: color-mix(in srgb, var(--fill) 62%, #000); position: relative; display: inline-grid; place-items: center; padding: .42em .8em .5em; border-radius: .34em; background: linear-gradient(color-mix(in srgb, var(--fill) 86%, #fff) 0 .16em, var(--fill) .16em); color: var(--ink-of); box-shadow: 0 .24em 0 var(--edge), 0 .42em .5em rgb(0 0 0 / .35); font: 700 1em/1.15 var(--mono); white-space: nowrap; outline: 3px solid transparent; outline-offset: 4px; }
.on { outline-color: var(--ink); }
.on.bad { outline-color: var(--bad); }
i { display: inline-block; margin: 0 .03em; border-bottom: .1em solid transparent; font-style: normal; }
.past { opacity: .38; }
.next { border-color: currentcolor; }
.shake0 { animation: shake0 var(--t-shake); }
.shake1 { animation: shake1 var(--t-shake); }
@keyframes shake0 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@keyframes shake1 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
</style>
