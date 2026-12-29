<script setup>
/* Palabra grande en teclas. La fila mide siempre lo mismo: si la palabra no cabe, se achica --key-w (tope: --key-max).
   fx: la que sigue late, la escrita suelta chispas y la palabra cae al salir (duelo) · inked: tapa lo que hay después de la letra que sigue · idle: palabra sin elegir · frozen: no se puede escribir · shake: contador de errores; al cambiar, la fila tiembla */
import { computed } from 'vue'
import { t } from '../i18n.js'
import Key from './Key.vue'

const props = defineProps({ text: { type: String, required: true }, pos: { type: Number, default: 0 }, bad: Boolean, fx: Boolean, inked: Boolean, idle: Boolean, frozen: Boolean, strict: Boolean, shake: { type: Number, default: 0 } })
const chars = computed(() => [...props.text])
const stateOf = (i) => {
  if (props.idle) return i ? 'idle' : 'first'
  if (i < props.pos) return 'done'
  if (props.frozen) return 'frozen'
  if (i > props.pos) return 'normal'
  return props.bad ? 'error' : 'next'
}
/* ancho de la fila medido en teclas, con sus separaciones de 0,11 */
const fit = computed(() => chars.value.length + (chars.value.length - 1) * 0.11)
const label = computed(() => (props.pos < chars.value.length ? t('wordState', { word: props.text, n: props.pos, next: chars.value[props.pos] }) : props.text))
</script>

<template>
  <div class="fit">
    <div class="keys" :class="[shake ? `shake${shake % 2}` : '', { fx }]" :style="{ '--fit': fit }" role="img" :aria-label="label">
      <Key v-for="(c, i) in chars" :key="i" aria-hidden="true" :char="inked && i > pos ? '' : c" :class="{ blot: inked && i > pos }" :state="stateOf(i)" :strict="strict" />
    </div>
  </div>
</template>

<style scoped>
.fit { --key-top: calc(var(--key-max, 72px) * var(--scale)); container-type: inline-size; display: flex; align-items: center; justify-content: center; width: 100%; height: calc(var(--key-top) * 1.4); }
.keys {
  --key-w: min(var(--key-top), calc(100cqw / var(--fit)));
  --key-h: calc(var(--key-w) * 1.16); --key-text: calc(var(--key-w) * .72); --key-gap: calc(var(--key-w) * .11); --key-depth: calc(var(--key-w) * .15);
  display: flex; gap: var(--key-gap); padding-bottom: var(--key-depth); font: 700 var(--key-text)/1 var(--mono); text-align: center;
}
.keys .blot { background: radial-gradient(circle at 40% 40%, #4a2f6a, #150a24); box-shadow: inset 0 3px 0 #7a5aa0, 0 var(--key-depth) 0 #0e0618, 0 calc(var(--key-depth) * 1.25) 0 #07030e; }
.fx { animation: drop .18s ease-out; }
.fx :deep(.next) { animation: beat 1s ease-in-out infinite; }
.fx :deep(.done)::after { content: ''; position: absolute; left: 50%; top: 40%; width: 3px; height: 3px; margin: -1px; border-radius: 50%; opacity: 0; box-shadow: 0 -17px #ffd65a, 15px -8px #ffd65a, 15px 9px #ff8a4a, 0 17px #ffd65a, -15px 9px #ff8a4a, -15px -8px #fff6c9; animation: spark .42s ease-out; }
@keyframes drop { from { transform: translateY(-18px); } }
@keyframes beat { 0%, 100% { transform: translateY(-3px); } 50% { transform: translateY(1px); } }
@keyframes spark { from { transform: scale(.6); opacity: 1; } to { transform: scale(2.8); opacity: 0; } }
.shake0 { animation: shake0 var(--t-shake); }
.shake1 { animation: shake1 var(--t-shake); }
/* dos nombres para que la animación se repita con cada error */
@keyframes shake0 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@keyframes shake1 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@media (max-width: 600px) { .fit { --key-max: 46px; } }
</style>
