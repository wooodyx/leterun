<script setup>
import { computed, reactive } from 'vue'
import { ADVENTURE, RELICS } from '../domain/balance.js'
import { draw } from '../domain/words.js'
import { has } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import WordCard from './WordCard.vue'

const props = defineProps({ run: { type: Object, required: true } })
const emit = defineEmits(['done'])
const st = reactive({ left: ADVENTURE.timedMs + (has(props.run, 'clock') ? RELICS.clock.ms : 0), started: false, words: 0, letters: 0, over: false })
let id = 0
const fresh = list => ({ id: id++, text: draw(props.run.lang, ['s', 'm', 'm', 'l'], list.map(w => w.text)) })

const typer = createTyper({
  words: [fresh([])],
  onWord: (w) => {
    props.run.words++
    st.words++
    st.letters += w.text.length
    const list = typer.st.words.filter(x => x.id !== w.id)
    /* de 1 a 4 palabras en pantalla: una más cada 4 completadas */
    while (list.length < Math.min(4, 1 + Math.floor(st.words / 4))) list.push(fresh(list))
    typer.setWords(list)
  },
  onError: () => { props.run.errors++ },
})
const onChar = (c) => { st.started = true; typer.type(c) }
useFrame((now, dt) => {
  if (!st.started || st.over) return
  st.left = Math.max(0, st.left - dt)
  if (st.left) return
  st.over = true
  typer.st.blocked = true
  emit('done', { words: st.words, letters: st.letters })
})
const seconds = computed(() => Math.ceil(st.left / 1000))
</script>

<template>
  <div>
    <KeyCatcher tab @char="onChar" @release="typer.release" />
    <p class="clock">{{ seconds }}</p>
    <div :key="typer.st.shake" class="board" :class="{ shake: typer.st.shake }">
      <WordCard v-for="w in typer.st.words" :key="w.id" class="big" :text="w.text" :active="w.id === typer.st.activeId" :pos="typer.st.pos" />
    </div>
    <p class="hint">{{ st.started ? t('timedD', { words: st.words, n: Math.floor(st.letters / ADVENTURE.lettersPerCoin) }) : t('firstKey') }}</p>
  </div>
</template>
