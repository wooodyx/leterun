<script setup>
/* Modo disparos del boss: bajan palabras y cada letra bien escrita es un disparo. Tiene su propio motor de escritura, así que
   la palabra de la carrera queda como estaba. Battle decide qué cuesta cada golpe. Coordenadas en % del área de caída */
import { computed, reactive, ref, watch } from 'vue'
import { ADVENTURE } from '../domain/balance.js'
import { fallFor } from '../domain/run.js'
import { draw } from '../domain/words.js'
import { createTyper } from '../engine/typing.js'
import { narrow } from '../engine/narrow.js'
import { useFrame } from '../engine/useFrame.js'
import { t } from '../i18n.js'
import ColorBlock from './ColorBlock.vue'
import Fighter from './Fighter.vue'
import KeyCatcher from './KeyCatcher.vue'

const props = defineProps({ run: { type: Object, required: true }, foe: { type: String, required: true }, shield: Boolean, hits: { type: Number, default: 0 }, paused: Boolean })
const emit = defineEmits(['hit', 'down', 'miss', 'done'])
const S = ADVENTURE.shots, LANES = [0, 1, 2]
const { fallMs, gapMs } = fallFor(props.run, 'shots')
const xOf = lane => (lane + 0.5) * 100 / LANES.length
const st = reactive({ out: 0, down: 0, gone: 0, wait: 0, end: 0, lane: 1, hero: 50, note: '', noteMs: 0 })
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
  if (w && (typer.st.pos !== pos || !typer.active())) { st.hero = xOf(w.lane); ray(st.hero, 108, st.hero, w.y * 100) }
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
  return st.note === 'combo' ? `${t('comboA')} ${t('comboB', { n: ADVENTURE.combo.back })}` : t(st.note || (narrow.value ? 'shotsShort' : 'shotsTip'))
})
const face = computed(() => { if (st.note === 'shotsHit') return 'mal'; return st.end ? 'feliz' : 'ok' })
</script>

<template>
  <div class="shooter">
    <KeyCatcher tab @char="onChar" @release="release" />
    <section class="air">
      <div class="boss" :style="{ left: `${xOf(st.lane)}%` }"><div class="sender" :class="st.out && `send${st.out % 2}`"><i class="aura" /><Fighter :name="foe" /></div></div>
      <div class="me" :class="{ hurt: st.note === 'shotsHit' }" :style="{ left: `${st.hero}%` }"><Fighter :name="`${run.hero}-${face}`" /><svg v-if="shield" class="bubble" aria-hidden="true" viewBox="-90 -100 180 170"><circle r="74" cy="-4" /></svg></div>
      <div class="fall">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><line v-for="f in fx" :key="f.id" :x1="f.x1" :y1="f.y1" :x2="f.x2" :y2="f.y2" :class="{ boom: f.boom }" /></svg>
        <div v-for="f in fx.filter(x => x.boom)" :key="f.id" class="spot" aria-hidden="true" :style="{ left: `${f.x1}%`, top: `${f.y1}%`, transform: `translate(-50%, ${-f.y1}%)` }"><div class="sent"><ColorBlock :text="f.boom" bg="var(--ok)" ink="var(--key-ink)" /></div></div>
        <div v-for="w in typer.st.words" :key="w.id" class="spot" :style="{ left: `${xOf(w.lane)}%`, top: `${w.y * 100}%`, transform: `translate(-50%, ${-w.y * 100}%)` }">
          <ColorBlock :text="w.text" bg="var(--bad)" ink="#2a0a10" :pos="w.id === typer.st.activeId ? typer.st.pos : -1" :bad="bad" :shake="w.id === typer.st.activeId ? typer.st.shake - w.born : 0" />
        </div>
      </div>
    </section>
    <footer class="hud score">
      <div class="tally" role="img" :aria-label="t('shotsTally', { n: st.down, total: S.count })"><i v-for="n in S.count" :key="n" :class="{ hit: n <= st.down, lost: n > S.count - st.gone }" /></div>
      <p role="status" :class="{ bad: st.note === 'shotsHit', ok: st.note === 'combo' && !st.end }">{{ tip }}</p>
      <b aria-hidden="true">{{ st.down }}/{{ S.count }}</b>
    </footer>
  </div>
</template>

<style scoped>
.shooter { --boss: clamp(150px, 27vh, 230px); --me: clamp(90px, 17vh, 140px); position: relative; display: flex; flex: 1; flex-direction: column; gap: 14px; }
.air { position: relative; flex: 1; min-height: 340px; }
.fall { position: absolute; inset: calc(var(--boss) * .72) 0 calc(var(--me) * .9); font-size: clamp(22px, 2.6vw, 34px); }
.boss { position: absolute; top: -20px; height: var(--boss); transform: translateX(-50%); transition: left .3s ease-out; }
.me { position: absolute; bottom: 0; height: var(--me); transform: translateX(-50%); transition: left .12s; }
.hurt { filter: brightness(1.5) saturate(.4); }
.bubble { position: absolute; inset: 0; width: 100%; height: 100%; }
.bubble circle { fill: var(--ice); fill-opacity: .18; stroke: #fff; stroke-width: 5; }
svg { overflow: visible; }
.fall > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
line { stroke: var(--accent); stroke-width: 4; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.boom { stroke: var(--ok); stroke-width: 7; }
.sent { animation: sent .32s ease-in both; }
@keyframes sent { 40% { opacity: 1; } to { transform: scale(1.12); opacity: 0; } }
.spot { position: absolute; }
p.bad { color: #ffa898; font-weight: 650; }
p.ok { color: var(--ok); font-weight: 650; }
.tally { grid-template-columns: repeat(4, 22px); }
/* % del área de caída, que se encoge con el teclado */
@media (max-width: 600px) {
  .shooter { --boss: min(46%, 150px); --me: min(34%, 100px); gap: 9px; min-height: 0; }
  .air { min-height: 120px; }
  .boss { top: -10px; }
  .fall { font-size: 18px; }
  .tally { grid-template-columns: repeat(4, 13px); }
}
</style>
