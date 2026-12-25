<script setup>
import { computed, reactive, ref } from 'vue'
import { ADVENTURE, HELPERS } from '../domain/balance.js'
import { has, spendHelper } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import Lanes from './Lanes.vue'
import WordCard from './WordCard.vue'

const props = defineProps({
  run: { type: Object, required: true }, tokens: { type: Array, required: true }, enemy: { type: Object, required: true },
  strict: Boolean, boss: Boolean,
})
const emit = defineEmits(['done'])

const total = props.tokens.reduce((n, w) => n + w.length, 0)
const st = reactive({ index: 0, typed: 0, foe: 0, started: false, wait: props.enemy.delay, ice: 0, shield: 0, over: false })
let pardon = has(props.run, 'pardon')
const word = i => (i < props.tokens.length ? [{ id: i, text: props.tokens[i], strict: props.strict }] : [])

const finish = (won) => {
  if (st.over) return
  st.over = true
  typer.st.blocked = true
  setTimeout(() => emit('done', { won, errors: typer.st.errors }), 650)
}
const typer = createTyper({
  words: word(0),
  onWord: (w) => {
    props.run.words++
    st.typed += w.text.length
    st.index++
    typer.setWords(word(st.index))
    if (st.index >= props.tokens.length) finish(true)
  },
  onError: () => {
    if (pardon) { pardon = false; return true }
    if (st.shield) { st.shield--; return true }
    props.run.errors++
    if (st.started) st.foe += ADVENTURE.errorPush
    return false
  },
})
const onChar = (c) => { st.started = true; typer.type(c) }

const sel = ref(0)
const helper = computed(() => props.run.helpers[sel.value % (props.run.helpers.length || 1)])
const useHelper = () => {
  const h = helper.value
  if (!h || st.over) return
  st.started = true
  const id = h.id
  spendHelper(props.run, id)
  switch (id) {
    case 'letter': typer.fill(HELPERS.letter.fill); break
    case 'skip': {
      const rest = typer.st.words[0].text.length - typer.st.pos
      typer.fill(props.boss ? Math.ceil(rest / 2) : rest)
      break
    }
    case 'shield': st.shield++; break
    case 'ice': st.ice += HELPERS.ice.ms; break
  }
}
useFrame((now, dt) => {
  if (!st.started || st.over) return
  if (st.wait > 0) st.wait -= dt
  else if (st.ice > 0) st.ice -= dt
  else st.foe += props.enemy.cps * dt / 1000
  if (st.foe >= total) finish(false)
})
const racers = computed(() => [
  { id: 1, name: t('you'), color: 0, me: true, p: Math.min(1, (st.typed + typer.st.pos) / total), shield: st.shield > 0 },
  { id: 2, name: t('enemy'), color: 1, p: Math.min(1, st.foe / total), frozen: st.ice > 0 },
])
</script>

<template>
  <div>
    <KeyCatcher tab @char="onChar" @power="useHelper" @release="typer.release" @cycle="sel = (sel + 1) % (run.helpers.length || 1)" />
    <Lanes :racers="racers" />
    <div :key="typer.st.shake" class="board" :class="{ shake: typer.st.shake }">
      <WordCard v-if="st.index < tokens.length" class="big" :text="tokens[st.index]" active :pos="typer.st.pos" :strict="strict" />
      <span v-else class="word big">✓</span>
    </div>
    <p class="phrase"><span v-for="(w, i) in tokens" :key="i" :class="{ done: i < st.index, now: i === st.index }">{{ w }}{{ ' ' }}</span></p>
    <div class="slots">
      <span v-for="h in run.helpers" :key="h.id" class="slot" :class="{ on: h === helper }">{{ HELPERS[h.id].icon }} {{ t(`h_${h.id}`) }} <b>×{{ h.uses }}</b></span>
      <span v-if="!run.helpers.length" class="slot empty">{{ t('noHelpers') }}</span>
    </div>
    <p class="hint">{{ st.started ? t('errorCost') : t('firstKey') }}<br>{{ t('keys') }}<template v-if="run.helpers.length > 1"> · {{ t('keysTab') }}</template></p>
  </div>
</template>
