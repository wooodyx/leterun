<script setup>
/* Muro de colores: caen bloques y se rompen escribiendo su palabra. Los que tocan el suelo se pierden, sin más castigo. */
import { computed, reactive, ref } from 'vue'
import { ADVENTURE } from '../domain/balance.js'
import { drawBlock } from '../domain/blocks.js'
import { biomeOf, fallFor } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import ColorBlock from './ColorBlock.vue'
import KeyCatcher from './KeyCatcher.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({ run: { type: Object, required: true }, paused: Boolean })
const emit = defineEmits(['done'])
const W = ADVENTURE.wall, LANES = [0, 1, 2]
const { fallMs, gapMs } = fallFor(props.run, 'wall')
const st = reactive({ started: false, out: 0, broken: 0, gone: 0, wait: gapMs, over: false })
const bad = ref(false)
const typer = createTyper({
  onWord: (w) => {
    props.run.words++
    st.broken++
    typer.setWords(typer.st.words.filter(x => x.id !== w.id))
  },
  onError: () => { props.run.errors++ },
})
const drop = () => {
  const on = typer.st.words, free = LANES.filter(l => !on.some(w => w.lane === l))
  const lane = free[Math.floor(Math.random() * free.length)]
  typer.setWords([...on, { id: st.out++, lane, y: 0, born: typer.st.shake, ...drawBlock(props.run.lang, on.map(w => w.text)) }])
}
drop()
const onChar = (c) => {
  if (st.over) return
  st.started = true
  const before = typer.st.shake
  typer.type(c)
  bad.value = typer.st.shake !== before
}
const release = () => { bad.value = false; typer.release() }
useFrame((now, dt) => {
  if (!st.started || st.over || props.paused) return
  st.wait -= dt
  for (const w of typer.st.words) w.y += dt / fallMs
  const left = typer.st.words.filter(w => w.y < 1)
  if (left.length < typer.st.words.length) {
    st.gone += typer.st.words.length - left.length
    typer.setWords(left)
  }
  /* sale otro cuando toca, o enseguida si no queda ninguno */
  if (st.out < W.count && left.length < W.max && (st.wait <= 0 || !left.length)) { drop(); st.wait = gapMs }
  if (st.out < W.count || typer.st.words.length) return
  st.over = true
  typer.st.blocked = true
  setTimeout(() => emit('done', { broken: st.broken }), 500)
})
const coins = computed(() => st.broken * W.coin)
</script>

<template>
  <div class="wall">
    <KeyCatcher tab @char="onChar" @release="release" />
    <section class="air">
      <ZoneScene :zone="biomeOf(run) + 1" dim />
      <div class="fall">
        <div v-for="w in typer.st.words" :key="w.id" class="spot" :style="{ left: `${(w.lane + 0.5) * 100 / LANES.length}%`, top: `${w.y * 100}%`, transform: `translate(-50%, ${-w.y * 100}%)` }">
          <ColorBlock :text="w.text" :bg="w.bg" :ink="w.ink" :pos="w.id === typer.st.activeId ? typer.st.pos : -1" :bad="bad" :shake="w.id === typer.st.activeId ? typer.st.shake - w.born : 0" />
        </div>
      </div>
    </section>
    <footer>
      <div class="tally" role="img" :aria-label="`${st.broken} ${t('wallHit')}, ${W.count - st.out} ${t('wallLeft')}`">
        <i v-for="n in W.count" :key="n" :class="{ hit: n <= st.broken, lost: n > W.count - st.gone }" />
      </div>
      <p>{{ t(st.started ? 'wallTip' : 'wallStart') }}</p>
      <b class="gold">+{{ coins }} <small>{{ t('coinsUnit') }}</small></b>
    </footer>
  </div>
</template>

<style scoped>
.wall { flex: 1; display: flex; flex-direction: column; }
.air { position: relative; flex: 1; min-height: 340px; border-bottom: 10px solid var(--c1); }
.fall { position: absolute; inset: 14px 32px 12px; font-size: clamp(24px, 3vw, 40px); }
.spot { position: absolute; }
footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 28px; padding: 20px 32px 24px; line-height: 1.4; }
p { flex: 1; margin: 0; font-size: calc(18px * var(--scale)); text-align: center; }
.tally { display: grid; grid-template-columns: repeat(6, 24px); gap: 6px; }
.tally i { height: 18px; border-radius: 5px; background: var(--line); }
.tally .hit { background: var(--accent); box-shadow: 0 3px 0 var(--accent-edge); }
.tally .lost { background: none; box-shadow: inset 0 0 0 2px var(--c1); }
.gold { min-width: 150px; color: var(--accent); font: 700 32px/1.1 var(--mono); text-align: right; }
.gold small { color: var(--ink); font: 400 var(--text-s) var(--ui); }
@media (max-width: 600px) { .fall { inset: 10px 4px; font-size: 18px; } footer { padding: 14px 16px 18px; } p { order: 3; flex: 1 0 100%; font-size: var(--text-m); } .tally { grid-template-columns: repeat(6, 18px); } .tally i { height: 14px; } .gold { min-width: 0; font-size: 26px; } html[data-keys] .air { flex: none; min-height: 140px; height: calc(var(--seen) - 190px); } }
</style>
