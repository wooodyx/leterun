<script setup>
/* Opciones que se eligen escribiendo su palabra (o con clic).
   option: { id, icon, title, desc, price?, why?, len: 's'|'m'|'l'|'b', word?, disabled?, look? }
   Las de look 'row' van en su propia fila, debajo */
import { computed, watch } from 'vue'
import { createTyper } from '../engine/typing.js'
import { draw } from '../domain/words.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import OptionCard from './OptionCard.vue'

const props = defineProps({ options: { type: Array, required: true }, hint: { type: Boolean, default: true } })
const emit = defineEmits(['pick', 'hover'])

const words = {}
const assign = () => {
  for (const o of props.options) if (o.word) words[o.id] = o.word
  for (const o of props.options) words[o.id] ??= draw(settings.lang, o.len || 's', Object.values(words))
}
assign()
const list = computed(() => props.options.map(o => ({ ...o, word: words[o.id] })))
const groups = computed(() => [false, true].map(row => list.value.filter(o => (o.look === 'row') === row)).filter(g => g.length))
const enabled = () => list.value.filter(o => !o.disabled).map(o => ({ id: o.id, text: o.word }))
const typer = createTyper({ words: enabled(), onWord: w => emit('pick', w.id) })
watch(() => props.options, () => { assign(); typer.setWords(enabled()) })
watch(() => typer.st.activeId, id => emit('hover', id))
</script>

<template>
  <div class="options">
    <KeyCatcher @char="typer.type" @release="typer.release" />
    <div :key="typer.st.shake" class="groups" :class="{ shake: typer.st.shake }">
      <div v-for="g in groups" :key="g[0].id" class="choices" :class="g[0].look || 'card'">
        <OptionCard v-for="o in g" :key="o.id" :option="o" :active="typer.st.activeId === o.id" :pos="typer.st.pos" @click="emit('pick', o.id)" @mouseenter="emit('hover', o.id)" @mouseleave="emit('hover', typer.st.activeId)" />
      </div>
    </div>
    <p v-if="hint" class="hint">{{ t('typeToChoose') }}</p>
  </div>
</template>

<style scoped>
.options { width: 100%; }
.groups { display: grid; gap: 18px; }
.choices { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); gap: 14px; }
.choices.row { grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); }
.choices.relic { gap: 24px; }
.choices.bare { display: flex; flex-wrap: wrap; justify-content: center; }
/* una sola tarjeta no se estira a todo el ancho */
.card > :only-child { max-width: 480px; width: 100%; }
@media (max-width: 600px) { .groups, .choices.relic { gap: 10px; } .choices { gap: 10px; } .card > :only-child { max-width: none; } }
</style>
