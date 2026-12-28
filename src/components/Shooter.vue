<script setup>
/* Modo disparos del boss: bajan palabras y cada letra bien escrita es un disparo. Tiene su propio motor de escritura, así que
   la palabra de la carrera queda como estaba. Battle decide qué cuesta cada golpe. Coordenadas en % del área de caída */
import { computed, reactive, ref, watch } from 'vue'
import { ADVENTURE } from '../domain/balance.js'
import { biomeOf, fallFor } from '../domain/run.js'
import { draw } from '../domain/words.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import Ball from './Ball.vue'
import ColorBlock from './ColorBlock.vue'
import Combo from './Combo.vue'
import KeyCatcher from './KeyCatcher.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({ run: { type: Object, required: true }, char: { type: String, required: true }, mine: { type: Number, required: true }, foe: { type: Number, required: true }, shield: Boolean, combo: { type: Number, default: 0 }, hits: { type: Number, default: 0 }, comboHit: Boolean, paused: Boolean })
const emit = defineEmits(['hit', 'down', 'miss', 'done'])
const S = ADVENTURE.shots, LANES = [0, 1, 2]
const { fallMs, gapMs } = fallFor(props.run, 'shots')
const xOf = lane => (lane + 0.5) * 100 / LANES.length
const st = reactive({ out: 0, down: 0, gone: 0, wait: 0, end: 0, lane: 1, face: 0, note: '', noteMs: 0 })
const bad = ref(false)
const fx = ref([]) // rayos y palabras derribadas: { id, x1, y1, x2, y2, ms, boom: texto }
let id = 0
const ray = (x1, y1, x2, y2, boom = '') => fx.value.push({ id: id++, x1, y1, x2, y2, boom, ms: boom ? 320 : 130 })

const typer = createTyper({
  onWord: (w) => {
    st.down++
    ray(xOf(w.lane), w.y * 100, xOf(st.lane), -8, w.text)
    typer.setWords(typer.st.words.filter(x => x.id !== w.id))
    emit('down')
  },
  onError: () => emit('miss'),
})
const drop = () => {
  const on = typer.st.words, free = LANES.filter(l => !on.some(w => w.lane === l))
  st.lane = free[Math.floor(Math.random() * free.length)]
  typer.setWords([...on, { id: st.out++, lane: st.lane, y: 0, born: typer.st.shake, text: draw(props.run.lang, ['s', 'm', 'm'], on.map(w => w.text)) }])
}
const onChar = (c) => {
  const before = typer.st.shake, list = typer.st.words, pos = typer.st.pos
  typer.type(c)
  bad.value = typer.st.shake !== before
  if (bad.value) return
  const w = typer.active() || list.find(x => !typer.st.words.includes(x))
  if (w && (typer.st.pos !== pos || !typer.active())) ray(50, 100, xOf(w.lane), w.y * 100)
}
const release = () => { bad.value = false; typer.release() }
const say = (note) => { st.note = note; st.noteMs = 1400 }
watch(() => props.hits, () => say('combo'))
useFrame((now, dt) => {
  if (props.paused) return
  if (fx.value.length) fx.value = fx.value.filter(f => (f.ms -= dt) > 0)
  if (st.noteMs > 0 && (st.noteMs -= dt) <= 0) st.note = ''
  if (st.end) {
    if ((st.end -= dt) <= 0) emit('done')
    return
  }
  st.wait -= dt
  for (const w of typer.st.words) w.y += dt / fallMs
  const left = typer.st.words.filter(w => w.y < 1), hits = typer.st.words.length - left.length
  if (hits) {
    st.gone += hits
    typer.setWords(left)
    for (let i = 0; i < hits; i++) { say(props.shield ? 'shotsShield' : 'shotsHit'); emit('hit') }
  }
  /* sale otra cuando toca, o enseguida si no queda ninguna */
  if (st.out < S.count && left.length < S.max && (st.wait <= 0 || !left.length)) { drop(); st.wait = gapMs }
  if (st.out < S.count || typer.st.words.length) return
  st.end = S.endMs
  typer.st.blocked = true
})
const tip = computed(() => {
  if (st.end) return t('shotsEnd', { n: st.down, total: S.count })
  return st.note === 'combo' ? `${t('comboA')} ${t('comboB', { n: ADVENTURE.combo.back })}` : t(st.note || 'shotsTip')
})
const face = computed(() => { if (st.note === 'shotsHit') return 'mal'; return st.end ? 'feliz' : 'ok' })
</script>

<template>
  <div class="shooter">
    <KeyCatcher tab @char="onChar" @release="release" />
    <section class="air" :class="{ hurt: st.note === 'shotsHit' }">
      <ZoneScene :zone="biomeOf(run) + 1" dim />
      <div class="fall">
        <div class="boss" :style="{ left: `${xOf(st.lane)}%` }"><Ball :char="char" :size="1.5" /></div>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><line v-for="f in fx" :key="f.id" :x1="f.x1" :y1="f.y1" :x2="f.x2" :y2="f.y2" :class="{ boom: f.boom }" /></svg>
        <div v-for="f in fx.filter(x => x.boom)" :key="f.id" class="spot" aria-hidden="true" :style="{ left: `${f.x1}%`, top: `${f.y1}%`, transform: `translate(-50%, ${-f.y1}%)` }"><div class="sent"><ColorBlock :text="f.boom" bg="var(--ok)" ink="var(--key-ink)" /></div></div>
        <div v-for="w in typer.st.words" :key="w.id" class="spot" :style="{ left: `${xOf(w.lane)}%`, top: `${w.y * 100}%`, transform: `translate(-50%, ${-w.y * 100}%)` }">
          <ColorBlock :text="w.text" bg="var(--c1)" ink="var(--key-ink)" :pos="w.id === typer.st.activeId ? typer.st.pos : -1" :bad="bad" :shake="w.id === typer.st.activeId ? typer.st.shake - w.born : 0" />
        </div>
      </div>
      <Combo class="chain" :n="combo" :hit="comboHit" />
      <div class="me"><Ball :hero="run.hero" :face="face" :shield="shield" /></div>
    </section>
    <footer>
      <div class="tally" role="img" :aria-label="t('shotsTally', { n: st.down, total: S.count })"><i v-for="n in S.count" :key="n" :class="{ hit: n <= st.down, lost: n > S.count - st.gone }" /></div>
      <p role="status" :class="{ bad: st.note === 'shotsHit', ok: st.note === 'combo' && !st.end }">{{ tip }}</p>
      <div class="track" aria-hidden="true"><b>A</b><span><i class="foe" :style="{ left: `${foe * 100}%` }" /><i class="you" :style="{ left: `${mine * 100}%` }" /></span><b>B</b></div>
    </footer>
  </div>
</template>

<style scoped>
.shooter { flex: 1; display: flex; flex-direction: column; }
.air { position: relative; flex: 1; min-height: 340px; overflow: hidden; border-bottom: 10px solid var(--accent); }
.hurt { border-color: var(--c1); }
.fall { position: absolute; inset: 122px 32px 74px; font-size: clamp(22px, 2.6vw, 34px); }
.boss { position: absolute; top: -12px; transition: left .3s ease-out; }
svg { overflow: visible; }
.fall > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
line { stroke: var(--accent); stroke-width: 4; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.boom { stroke: var(--ok); stroke-width: 7; }
.sent { animation: sent .32s ease-in both; }
@keyframes sent { 40% { opacity: 1; } to { transform: scale(1.12); opacity: 0; } }
.chain { position: absolute; left: 32px; bottom: 16px; }
.spot { position: absolute; }
.me { position: absolute; left: 50%; bottom: 6px; }
footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 28px; padding: 20px 32px 24px; line-height: 1.4; }
p { flex: 1; margin: 0; font-size: calc(18px * var(--scale)); text-align: center; }
p.bad { color: var(--bad); font-weight: 650; }
p.ok { color: var(--ok); font-weight: 650; }
.tally { display: grid; grid-template-columns: repeat(8, 20px); gap: 6px; }
.tally i { height: 18px; border-radius: 5px; background: var(--line); }
.tally .hit { background: var(--accent); box-shadow: 0 3px 0 var(--accent-edge); }
.tally .lost { background: none; box-shadow: inset 0 0 0 2px var(--c1); }
.track { display: flex; align-items: center; gap: 14px; width: 210px; color: var(--dim); font: 700 15px/1 var(--mono); }
.track span { position: relative; flex: 1; height: 4px; border-radius: 2px; background: var(--line); }
.track i { position: absolute; top: 50%; width: 18px; height: 18px; margin: -9px; border: 2px solid var(--bg); border-radius: 50%; transition: left .2s; }
.foe { background: var(--c1); }
.you { background: var(--accent); }
@media (max-width: 600px) {
  .fall { inset: 98px 4px 62px; font-size: 17px; }
  .chain { left: 8px; bottom: 10px; }
  footer { gap: 10px; padding: 12px 16px 16px; }
  p { order: 3; flex: 1 0 100%; min-height: 2.8em; font-size: var(--text-m); }
  .tally { grid-template-columns: repeat(8, 14px); gap: 4px; }
  .tally i { height: 14px; }
  .track { width: 140px; gap: 10px; }
  html[data-keys] .air { flex: none; min-height: 190px; height: calc(var(--seen) - 210px); }
}
</style>
