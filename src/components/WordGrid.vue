<script setup>
/* De 1 a 4 palabras para escribir la que se quiera (Carrera y Contrarreloj). typer: motor de engine/typing.js
   words: { id, text, born } · born: errores que había al salir la palabra, para que no nazca temblando */
import { ref, watch } from 'vue'
import KeyWord from './KeyWord.vue'

const props = defineProps({ typer: { type: Object, required: true }, frozen: Boolean, cells: { type: Number, default: 0 } })
const st = props.typer.st
const bad = ref(false)
watch(() => st.shake, () => { bad.value = true })
watch(() => [st.activeId, st.pos], () => { bad.value = false })
</script>

<template>
  <div class="words" :class="`n${cells || st.words.length}`">
    <KeyWord
      v-for="w in st.words" :key="w.id" :text="w.text" :idle="w.id !== st.activeId" :pos="w.id === st.activeId ? st.pos : 0"
      :bad="bad" :frozen="frozen" :shake="st.shake - w.born"
    />
    <slot />
  </div>
</template>

<style scoped>
.words { flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-content: center; align-items: center; gap: 24px; width: 100%; --key-max: 52px; }
.n1 { grid-template-columns: minmax(0, 1fr); --key-max: 72px; }
.n2 { --key-max: 64px; }
.n3 > :last-child { grid-column: 1 / -1; }
@media (max-height: 740px) { .words { gap: 10px 24px; } .n1 { --key-max: 60px; } }
@media (max-width: 600px) { .words { grid-template-columns: minmax(0, 1fr); align-content: start; gap: 6px; } }
</style>
