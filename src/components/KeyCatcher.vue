<script>
const stack = [] // inputs montados, común a todos
</script>

<script setup>
/* Captura el teclado en un input oculto. Las letras se leen del input y no de keydown: así llegan bien las tildes
   (tecla muerta en Windows, composición en macOS). Espacio y retroceso sí salen de keydown, porque macOS e iOS
   convierten el doble espacio en un punto.
   Si hay varios montados (pausa encima del combate), solo escucha el último. */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createDouble } from '../engine/typing.js'
import { DOUBLE_MS } from '../domain/balance.js'

const props = defineProps({ tab: Boolean })
const emit = defineEmits(['char', 'power', 'release', 'cycle', 'space'])
const el = ref(null)
const space = createDouble(DOUBLE_MS), erase = createDouble(DOUBLE_MS)
const onSpace = () => { emit('space'); if (space()) emit('power') }

const flush = () => {
  const text = el.value.value.normalize('NFC')
  el.value.value = ''
  for (const c of text) {
    if (/\s/.test(c)) onSpace()
    else if (!/[´`¨^~]/.test(c)) emit('char', c === '’' ? "'" : c) // tecla de tilde suelta: no es un error
  }
}
const onInput = (e) => { if (!e.isComposing) flush() }

const onKey = (e) => {
  if (stack.at(-1) !== el.value) return
  const at = document.activeElement
  if (e.isComposing || (at !== el.value && at?.matches('input, select, textarea'))) return
  const onButton = !!at?.matches('button, a')
  switch (e.key) {
    case ' ':
      if (onButton && !props.tab) return
      e.preventDefault()
      if (!e.repeat) onSpace()
      break
    case 'Backspace':
      e.preventDefault()
      if (!e.repeat && erase()) emit('release')
      break
    case 'Tab':
      if (!props.tab) return
      e.preventDefault()
      if (!e.repeat) emit('cycle')
      break
    case 'Enter': return
    default:
      if (e.repeat && e.key.length === 1) return e.preventDefault()
      if (e.ctrlKey !== e.altKey || e.metaKey) return
  }
  el.value.focus({ preventScroll: true })
}
let input = null
onMounted(() => {
  input = el.value
  stack.push(input)
  window.addEventListener('keydown', onKey)
  el.value.focus({ preventScroll: true })
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  stack.splice(stack.indexOf(input), 1)
  stack.at(-1)?.focus({ preventScroll: true })
})
</script>

<template>
  <input ref="el" class="catcher" type="text" tabindex="-1" aria-hidden="true" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" @input="onInput" @compositionend="flush">
</template>
