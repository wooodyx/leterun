<script setup>
/* Opciones que se eligen escribiendo su palabra (o con clic). Con tapOnly (móvil) solo se tocan: ni palabra ni aviso.
   option: { id, icon, title, desc, price?, why?, len: 's'|'m'|'l'|'b', word?, disabled?, look? }
   Las de look 'row' van en su propia fila, debajo · stack: todas en una columna */
import { computed, watch } from 'vue'
import { tapOnly } from '../engine/keyboard.js'
import { createTyper } from '../engine/typing.js'
import { draw } from '../domain/words.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import OptionCard from './OptionCard.vue'

const props = defineProps({ options: { type: Array, required: true }, hint: { type: Boolean, default: true }, stack: Boolean })
const emit = defineEmits(['pick', 'hover'])

const words = {}
const assign = () => {
  for (const o of props.options) if (o.word) words[o.id] = o.word
  for (const o of props.options) words[o.id] ??= draw(settings.lang, o.len || 's', Object.values(words))
}
assign()
const list = computed(() => props.options.map(o => ({ ...o, word: words[o.id] })))
const groups = computed(() => props.stack ? [list.value] : [false, true].map(row => list.value.filter(o => (o.look === 'row') === row)).filter(g => g.length))
const enabled = () => list.value.filter(o => !o.disabled).map(o => ({ id: o.id, text: o.word }))
const typer = createTyper({ words: enabled(), onWord: w => emit('pick', w.id) })
watch(() => props.options, () => { assign(); typer.setWords(enabled()) })
const onChar = (c) => { if (!tapOnly.value) typer.type(c) }
watch(tapOnly, () => typer.release())
watch(() => typer.st.activeId, id => emit('hover', id))
</script>

<template>
  <div class="options">
    <KeyCatcher @char="onChar" @release="typer.release" />
    <div :key="typer.st.shake" class="groups" :class="{ shake: typer.st.shake }">
      <div v-for="g in groups" :key="g[0].id" class="choices" :class="{ stack, rows: g[0].look === 'row', few: g[0].look === 'tall' }">
        <OptionCard v-for="o in g" :key="o.id" :option="tapOnly ? { ...o, word: '' } : o" :active="typer.st.activeId === o.id" :pos="typer.st.pos" @click="emit('pick', o.id)" @mouseenter="emit('hover', o.id)" @mouseleave="emit('hover', typer.st.activeId)" />
      </div>
    </div>
    <p v-if="hint && !tapOnly" class="hint">{{ t('typeToChoose') }}</p>
  </div>
</template>

<style scoped>
.options { display: grid; gap: 22px; width: 100%; }
.groups { display: grid; gap: 26px; }
.choices { display: flex; flex-wrap: wrap; justify-content: center; gap: 22px 20px; }
.few { gap: 22px 14px; }
.stack { display: grid; gap: 20px; }
.rows :deep(.option) { flex: 1 1 300px; max-width: 480px; }
/* una sola tarjeta no se estira a todo el ancho */
.choices > :only-child { max-width: 560px; }
@media (max-height: 740px) { .options { gap: 14px; } .groups { gap: 18px; } .stack { gap: 16px; } }
@media (max-width: 600px) { .options, .groups, .choices { gap: 14px; } .rows :deep(.option) { flex-basis: 100%; max-width: none; } }
</style>
