<script setup>
/* Muro de colores: caen bloques y se rompen escribiendo su palabra. Los que tocan el suelo se pierden, sin más castigo. */
import { computed, reactive, ref, watch } from 'vue'
import { ADVENTURE } from '../domain/balance.js'
import { drawBlock } from '../domain/blocks.js'
import { biomeOf, fallFor } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { narrow } from '../engine/narrow.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import ColorBlock from './ColorBlock.vue'
import Fighter from './Fighter.vue'
import Icon from './Icon.vue'
import KeyCatcher from './KeyCatcher.vue'
import Landscape from './Landscape.vue'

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
/* el héroe se pone debajo del bloque que se escribe */
const xOf = lane => (lane + 0.5) * 100 / LANES.length
const heroX = ref(50)
watch(() => typer.active()?.lane, (lane) => { if (lane != null) heroX.value = xOf(lane) })
</script>

<template>
  <div class="act">
    <KeyCatcher tab @char="onChar" @release="release" />
    <Landscape :zone="biomeOf(run) + 1" :dim=".28" :near="narrow" />
    <section class="air">
      <div class="ground" />
      <div class="me" :style="{ left: `${heroX}%` }"><Fighter :name="`${run.hero}-${st.over ? 'feliz' : 'ok'}`" /></div>
      <div class="fall">
        <div v-for="w in typer.st.words" :key="w.id" class="spot" :style="{ left: `${xOf(w.lane)}%`, top: `${w.y * 100}%`, transform: `translate(-50%, ${-w.y * 100}%)` }">
          <ColorBlock :text="w.text" :bg="w.bg" :ink="w.ink" :pos="w.id === typer.st.activeId ? typer.st.pos : -1" :bad="bad" :shake="w.id === typer.st.activeId ? typer.st.shake - w.born : 0" />
        </div>
      </div>
    </section>
    <footer class="hud score">
      <div class="tally" role="img" :aria-label="`${st.broken} ${t('wallHit')}, ${W.count - st.out} ${t('wallLeft')}`">
        <i v-for="n in W.count" :key="n" :class="{ hit: n <= st.broken, lost: n > W.count - st.gone }" />
      </div>
      <p>{{ t(st.started ? 'wallTip' : narrow ? 'wallShort' : 'wallStart') }}</p>
      <b class="gold"><Icon name="coins" :size="24" />+{{ coins }}</b>
    </footer>
  </div>
</template>

<style scoped>
.air { flex: 1; min-height: 340px; }
.ground { position: absolute; inset: auto -24px -6px; height: 14px; background: linear-gradient(#ff9a84, #e23f2c); box-shadow: 0 0 34px var(--c1); }
.me { position: absolute; bottom: 2px; height: clamp(90px, 18vh, 150px); transform: translateX(-50%); transition: left .14s; }
.fall { position: absolute; inset: 0 0 10px; font-size: clamp(24px, 2.8vw, 38px); }
.spot { position: absolute; }
.tally { grid-template-columns: repeat(6, 22px); }
.gold { display: inline-flex; align-items: center; justify-content: flex-end; gap: 6px; }
@media (max-width: 600px) { .air { min-height: 120px; } .ground { inset-inline: -12px; height: 8px; } .me { height: min(34%, 100px); } .fall { font-size: 18px; } .tally { grid-template-columns: repeat(6, 13px); } }
</style>
