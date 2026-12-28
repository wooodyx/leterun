<script setup>
import { computed, reactive } from 'vue'
import { ADVENTURE, RELICS } from '../domain/balance.js'
import { draw } from '../domain/words.js'
import { biomeOf, has } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import WordGrid from './WordGrid.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({ run: { type: Object, required: true }, paused: Boolean })
const emit = defineEmits(['done'])
const total = ADVENTURE.timedMs + (has(props.run, 'clock') ? RELICS.clock.ms : 0)
const st = reactive({ left: total, started: false, words: 0, letters: 0, over: false })
let id = 0
const fresh = list => ({ id: id++, born: typer.st.shake, text: draw(props.run.lang, ['s', 'm', 'm', 'l'], list.map(w => w.text)) })

const MAX = 4, EVERY = 4 // de 1 a 4 palabras en pantalla: una más cada 4 completadas
const typer = createTyper({
  onWord: (w) => {
    props.run.words++
    st.words++
    st.letters += w.text.length
    /* la nueva ocupa el sitio de la escrita: las demás no se mueven */
    const next = fresh(typer.st.words.filter(x => x.id !== w.id))
    const list = typer.st.words.map(x => (x.id === w.id ? next : x))
    while (list.length < Math.min(MAX, 1 + Math.floor(st.words / EVERY))) list.push(fresh(list))
    typer.setWords(list)
  },
  onError: () => { props.run.errors++ },
})
typer.setWords([fresh([])])
const onChar = (c) => { st.started = true; typer.type(c) }
useFrame((now, dt) => {
  if (!st.started || st.over || props.paused) return
  st.left = Math.max(0, st.left - dt)
  if (st.left) return
  st.over = true
  typer.st.blocked = true
  emit('done', { words: st.words, letters: st.letters })
})
const seconds = computed(() => Math.ceil(st.left / 1000))
const count = computed(() => typer.st.words.length)
const R = 86, ring = computed(() => `${2 * Math.PI * R * st.left / total} 999`)
</script>

<template>
  <div class="timed">
    <KeyCatcher tab @char="onChar" @release="typer.release" />
    <section class="top">
      <ZoneScene :zone="biomeOf(run) + 1" dim />
      <div class="score"><b>{{ st.words }}</b>{{ t('wordsUnit') }}</div>
      <div class="clock" role="timer" :aria-label="`${seconds} s`">
        <svg aria-hidden="true" viewBox="-95 -95 190 190"><circle :r="R" class="face" /><circle :r="R" class="left" :stroke-dasharray="ring" transform="rotate(-90)" /></svg><span>{{ seconds }}</span>
      </div>
      <div class="score gold"><b>+{{ Math.floor(st.letters / ADVENTURE.lettersPerCoin) }}</b>{{ t('coinsUnit') }}</div>
    </section>
    <main>
      <WordGrid :typer="typer" :cells="count < MAX && count > 1 ? 4 : count">
        <p v-if="count < MAX" class="more">{{ t('moreAt', { n: count * EVERY }) }}</p>
      </WordGrid>
      <p class="tip">{{ t(st.started ? 'timedTip' : 'firstKey') }}</p>
    </main>
  </div>
</template>

<style scoped>
.timed { flex: 1; display: flex; flex-direction: column; line-height: 1.4; }
.top { position: relative; display: flex; align-items: center; justify-content: center; gap: 56px; height: clamp(180px, 34vh, 340px); }
.score { position: relative; min-width: 150px; font-size: calc(17px * var(--scale)); text-align: center; }
.score b { display: block; font: 700 44px/1.1 var(--mono); }
.gold b { color: var(--accent); }
.clock { position: relative; display: grid; place-items: center; width: min(190px, 28vh); aspect-ratio: 1; }
.clock svg { position: absolute; inset: 0; }
.clock span { position: relative; color: var(--accent); font: 700 clamp(48px, 10vh, 76px)/1 var(--mono); }
.face { fill: var(--bg); stroke: var(--line); stroke-width: 12; }
.left { fill: none; stroke: var(--accent); stroke-width: 12; stroke-linecap: round; }
main { flex: 1; display: flex; flex-direction: column; gap: 20px; padding: 20px 32px 28px; }
.more { justify-self: center; width: min(100%, 460px); margin: 0; padding: 24px 12px; border: 2px dashed var(--line); border-radius: 14px; color: var(--dim); font-size: calc(16px * var(--scale)); text-align: center; }
.tip { margin: 0; color: var(--dim); font-size: calc(16px * var(--scale)); text-align: center; }
@media (max-width: 600px) { .top { gap: 10px; height: 210px; } .score { min-width: 90px; } .score b { font-size: 32px; } .clock { width: 140px; } .clock span { font-size: 54px; } main { padding: 24px 16px; } html[data-keys] .top { height: 100px; } html[data-keys] .clock { width: 84px; } html[data-keys] .clock span { font-size: 32px; } html[data-keys] main { padding-top: 12px; } .more { padding: 14px; } }
</style>
