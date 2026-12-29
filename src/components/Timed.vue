<script setup>
import { computed, reactive } from 'vue'
import { ADVENTURE, RELICS } from '../domain/balance.js'
import { draw } from '../domain/words.js'
import { biomeOf, has } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import Landscape from './Landscape.vue'
import WordGrid from './WordGrid.vue'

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
const R = 72, ring = computed(() => `${2 * Math.PI * R * st.left / total} 999`)
</script>

<template>
  <div class="act">
    <KeyCatcher tab @char="onChar" @release="typer.release" />
    <Landscape :zone="biomeOf(run) + 1" :dim=".25" />
    <section class="top">
      <div class="score"><b>{{ st.words }}</b>{{ t('wordsUnit') }}</div>
      <div class="clock" role="timer" :aria-label="`${seconds} s`">
        <svg aria-hidden="true" viewBox="-105 -105 210 210"><rect x="-16" y="-106" width="32" height="12" rx="4" class="stud" /><circle cy="8" r="98" class="low" /><circle r="98" class="rim" /><circle r="80" class="face" /><circle :r="R" class="track" /><circle :r="R" class="left" :stroke-dasharray="ring" transform="rotate(-90)" /></svg><span>{{ seconds }}</span>
      </div>
      <div class="score gold"><b>+{{ Math.floor(st.letters / ADVENTURE.lettersPerCoin) }}</b>{{ t('coinsUnit') }}</div>
    </section>
    <main>
      <WordGrid :typer="typer" :cells="count < MAX && count > 1 ? 4 : count">
        <p v-if="count < MAX" class="more">{{ t('moreAt', { n: count * EVERY }) }}</p>
      </WordGrid>
    </main>
    <p class="hint">{{ t(st.started ? 'timedTip' : 'firstKey') }}</p>
  </div>
</template>

<style scoped>
.top { display: flex; flex: 1; align-items: center; justify-content: center; gap: 50px; }
.score { min-width: 170px; font-size: calc(18px * var(--scale)); text-align: center; text-shadow: 0 3px 8px #061219; }
.score b { display: block; font: 700 56px/1.1 var(--mono); }
.gold b { color: var(--accent); }
.clock { position: relative; display: grid; place-items: center; width: min(214px, 27vh); aspect-ratio: 1; }
.clock svg { position: absolute; inset: 0; overflow: visible; }
.clock span { position: relative; color: var(--accent); font: 700 clamp(44px, 9vh, 72px)/1 var(--mono); }
.stud { fill: #e23f2c; }
.low { fill: var(--key-low); }
.rim { fill: #f3efe2; }
.face { fill: #0a2027; }
.track, .left { fill: none; stroke: #2c545d; stroke-width: 13; }
.left { stroke: var(--accent); stroke-linecap: round; }
/* alto fijo: al salir más palabras, las de arriba no se mueven */
main { display: flex; align-self: center; width: min(1080px, 100%); min-height: 270px; padding: 30px 40px 38px; border-radius: 30px; background: var(--tray-face); box-shadow: var(--tray-shadow); }
.more { justify-self: center; width: min(100%, 474px); margin: 0; padding: 20px 12px; border: 3px dashed #4f7a84; border-radius: 16px; color: var(--soft); font-size: calc(17px * var(--scale)); text-align: center; }
@media (max-height: 740px) { main { min-height: 220px; padding: 18px 40px 26px; } }
@media (max-width: 600px) { .top { gap: 8px; } .score { min-width: 84px; font-size: var(--text-s); } .score b { font-size: 32px; } .clock { width: 140px; } .clock span { font-size: 48px; } main { min-height: 340px; padding: 18px 12px 24px; } html[data-keys] .top { flex: none; height: 96px; } html[data-keys] .clock { width: 90px; } html[data-keys] .clock span { font-size: 32px; } html[data-keys] main { min-height: 0; padding-block: 10px 14px; } .more { padding: 14px; } }
</style>
