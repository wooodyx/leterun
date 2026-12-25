<script setup>
/* Opciones que se eligen escribiendo su palabra (o con clic).
   option: { id, icon, title, desc, tag, len: 's'|'m'|'l'|'b', word?, disabled? } */
import { computed, watch } from 'vue'
import { createTyper } from '../engine/typing.js'
import { draw } from '../domain/words.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import WordCard from './WordCard.vue'

const props = defineProps({ options: { type: Array, required: true } })
const emit = defineEmits(['pick', 'hover'])

const words = {}
const assign = () => {
  for (const o of props.options) if (o.word) words[o.id] = o.word
  for (const o of props.options) words[o.id] ??= draw(settings.lang, o.len || 's', Object.values(words))
}
assign()
const list = computed(() => props.options.map(o => ({ ...o, word: words[o.id] })))
const enabled = () => list.value.filter(o => !o.disabled).map(o => ({ id: o.id, text: o.word }))
const typer = createTyper({ words: enabled(), onWord: w => emit('pick', w.id) })
watch(() => props.options, () => { assign(); typer.setWords(enabled()) })
watch(() => typer.st.activeId, id => emit('hover', id))
</script>

<template>
  <div>
    <KeyCatcher @char="typer.type" @release="typer.release" />
    <div :key="typer.st.shake" class="choices" :class="{ shake: typer.st.shake }">
      <button v-for="o in list" :key="o.id" type="button" class="choice" :class="{ on: typer.st.activeId === o.id }" :disabled="o.disabled" @click="emit('pick', o.id)" @mouseenter="emit('hover', o.id)" @mouseleave="emit('hover', typer.st.activeId)">
        <span class="choice-head"><span v-if="o.icon" class="icon">{{ o.icon }}</span><strong>{{ o.title }}</strong><em v-if="o.tag">{{ o.tag }}</em></span>
        <span class="choice-desc">{{ o.desc }}</span>
        <WordCard :text="o.word" :active="typer.st.activeId === o.id" :pos="typer.st.pos" />
      </button>
    </div>
    <p class="hint">{{ t('typeToChoose') }}</p>
  </div>
</template>
