<script setup>
/* Palabra grande en teclas. La fila mide siempre lo mismo: si la palabra no cabe, se achica --key-w (tope: --key-max).
   inked: tapa lo que hay después de la letra que sigue · idle: palabra sin elegir · frozen: no se puede escribir · shake: contador de errores; al cambiar, la fila tiembla */
import { computed } from 'vue'
import { t } from '../i18n.js'
import Key from './Key.vue'

const props = defineProps({ text: { type: String, required: true }, pos: { type: Number, default: 0 }, bad: Boolean, inked: Boolean, idle: Boolean, frozen: Boolean, strict: Boolean, shake: { type: Number, default: 0 } })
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
    <div class="keys" :class="shake ? `shake${shake % 2}` : ''" :style="{ '--fit': fit }" role="img" :aria-label="label">
      <Key v-for="(c, i) in chars" :key="i" aria-hidden="true" :char="inked && i > pos ? '' : c" :class="{ blot: inked && i > pos }" :state="stateOf(i)" :strict="strict" />
    </div>
  </div>
</template>

<style scoped>
.fit { --key-top: calc(var(--key-max, 72px) * var(--scale)); container-type: inline-size; display: flex; align-items: center; justify-content: center; width: 100%; height: calc(var(--key-top) * 1.333); animation: enter .22s ease-out; }
.keys {
  --key-w: min(var(--key-top), calc(100cqw / var(--fit)));
  --key-h: calc(var(--key-w) * 1.22); --key-text: calc(var(--key-w) * .72); --key-gap: calc(var(--key-w) * .11); --key-depth: calc(var(--key-w) * .11);
  display: flex; gap: var(--key-gap); padding-bottom: var(--key-depth); font: 700 var(--key-text)/1 var(--mono); text-align: center;
}
.keys .blot { background: #0b1418; box-shadow: 0 var(--key-depth) 0 #000, inset 0 0 0 2px #3b2f58; }
.shake0 { animation: shake0 var(--t-shake); }
.shake1 { animation: shake1 var(--t-shake); }
@keyframes enter { from { transform: translateY(-16px); } }
/* dos nombres para que la animación se repita con cada error */
@keyframes shake0 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@keyframes shake1 { 25% { transform: translateX(-7px); } 75% { transform: translateX(7px); } }
@media (max-width: 600px) { .fit { --key-max: 46px; } }
</style>
