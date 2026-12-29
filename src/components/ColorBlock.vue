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
.block { position: relative; display: inline-grid; place-items: center; padding: .46em .9em .62em; border-radius: .5em; background: var(--fill); color: var(--ink-of); box-shadow: inset 0 .12em 0 rgb(255 255 255 / .45), inset 0 -.26em 0 rgb(0 0 0 / .3), 0 0 0 .1em rgb(2 9 13 / .55), 0 .47em .53em rgb(2 9 13 / .5); font: 700 1em/1.15 var(--mono); white-space: nowrap; }
.on { box-shadow: inset 0 .12em 0 rgb(255 255 255 / .45), inset 0 -.26em 0 rgb(0 0 0 / .3), 0 0 0 .15em var(--accent), 0 0 1em rgb(255 214 90 / .55); }
.on.bad { box-shadow: inset 0 .12em 0 rgb(255 255 255 / .45), inset 0 -.26em 0 rgb(0 0 0 / .3), 0 0 0 .15em var(--bad-side), 0 0 1em rgb(255 107 87 / .7); }
i { display: inline-block; margin: 0 .03em; border-bottom: .1em solid transparent; font-style: normal; }
.past { opacity: .38; }
.next { border-color: currentcolor; }
.shake0 { animation: shake0 var(--t-shake); }
.shake1 { animation: shake1 var(--t-shake); }
@keyframes shake0 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@keyframes shake1 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
</style>
