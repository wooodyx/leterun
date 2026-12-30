<script setup>
/* El avance propio se calcula aquí al instante y se manda al anfitrión, que lo valida;
   si lo rechaza llega un `fix` con la posición real. */
import { computed, reactive, ref, watch } from 'vue'
import { RACE } from '../domain/balance.js'
import { atFork, capOf } from '../domain/race.js'
import { draw } from '../domain/words.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { act, room } from '../net/room.js'
import { settings } from '../settings.js'
import { clock, t } from '../i18n.js'
import Fighter from './Fighter.vue'
import Icon from './Icon.vue'
import KeyCatcher from './KeyCatcher.vue'
import Landscape from './Landscape.vue'
import Lane from './Lane.vue'
import OptionCard from './OptionCard.vue'
import WordGrid from './WordGrid.vue'

defineEmits(['exit'])
const me = reactive({ d: 0, fork: 0 })
const now = ref(performance.now())
const mine = computed(() => room.racers.find(r => r.id === room.me) || {})
const forking = computed(() => atFork(me))
const finished = computed(() => me.d >= RACE.total)

/* palabras del próximo cruce: se sacan al empezar el tramo para poder verlas antes de llegar */
const ahead = ref([])
const drawFork = () => {
  const list = []
  for (const o of room.forks[me.fork] || []) list.push({ id: o.id, power: o.power, strict: o.id === 'boss', text: draw(settings.lang, o.bucket, list.map(w => w.text)) })
  ahead.value = list
}
let id = 0
const fresh = list => ({ id: id++, born: typer.st.shake, text: draw(settings.lang, ['s', 'm', 'm', 'l'], list.map(w => w.text)) })
const build = () => {
  const list = []
  if (finished.value) return typer.setWords(list)
  if (forking.value) {
    list.push(...ahead.value)
  } else {
    while (list.length < RACE.boards[me.fork]) list.push(fresh(list))
  }
  typer.setWords(list)
}
const onWord = (w) => {
  if (forking.value) {
    act({ t: 'f', i: me.fork++, pick: w.id })
    drawFork()
    return build()
  }
  const mult = mine.value.turbo > performance.now() ? 2 : 1
  me.d = Math.min(capOf(me), me.d + w.text.length * mult)
  act({ t: 'w', d: me.d, len: w.text.length })
  if (finished.value || forking.value) return build()
  /* la nueva ocupa el sitio de la escrita: las demás no se mueven */
  const next = fresh(typer.st.words.filter(x => x.id !== w.id))
  typer.setWords(typer.st.words.map(x => (x.id === w.id ? next : x)))
}
const typer = createTyper({ onWord })
typer.st.blocked = true
drawFork()
build()

watch(() => room.fix, (f) => {
  if (!f) return
  if (me.fork !== f.fork) { me.fork = f.fork; drawFork() }
  me.d = f.d
  build()
})
useFrame((time) => {
  now.value = time
  typer.st.blocked = time < room.startAt || mine.value.frozen > time || finished.value
})
const usePower = () => { if (mine.value.power && !typer.st.blocked) act({ t: 'u' }) }

/* ---------- registro de lo que pasa y orden de llegada ---------- */
const nameOf = pid => room.players.find(p => p.id === pid)?.name || ''
const log = ref([{ id: 0, who: '', text: t('l_count', { n: room.players.length }) }])
const say = (who, text) => { log.value = [...log.value, { id: log.value.at(-1).id + 1, who: who && nameOf(who), text }].slice(-3) }
const arrivals = ref([])
const frozenBy = ref('')
watch(() => room.event, (e) => {
  if (!e) return
  if (e.blocked) return say(e.to, t('l_block', { a: nameOf(e.from) }))
  if (e.power !== 'ice') return say(e.from, t(`l_${e.power}`))
  if (e.to !== room.me) return say(e.from, t('l_ice', { b: nameOf(e.to) }))
  frozenBy.value = nameOf(e.from)
  say(e.from, t('l_iceMe'))
  say(null, t('l_immune'))
})
watch(() => room.racers, (list, old) => {
  for (const r of list) {
    const was = old.find(o => o.id === r.id)
    if (r.done && !arrivals.value.includes(r.id)) {
      arrivals.value.push(r.id)
      say(r.id, t('l_done', { n: t('ords')[arrivals.value.length - 1] }))
    }
    if (!was || r.id === room.me) continue
    if (r.left && !was.left) say(r.id, t('l_left'))
    if (r.fork > was.fork) say(r.id, r.power && r.power !== was.power ? t('l_got', { p: t(`w_${r.power}`) }) : t('l_fork'))
  }
})

/* ---------- lo que se dibuja ---------- */
const secs = until => Math.max(0, Math.ceil((until - now.value) / 1000))
const countdown = computed(() => Math.min(3, secs(room.startAt)))
const racers = computed(() => room.racers.map((r) => {
  const p = room.players.find(x => x.id === r.id), self = r.id === room.me, place = arrivals.value.indexOf(r.id)
  const on = { shield: r.shield > now.value, turbo: r.turbo > now.value, frozen: r.frozen > now.value }
  const effect = ['frozen', 'turbo', 'shield'].find(k => on[k])
  const notes = { frozen: t('frozen'), turbo: t('w_turbo'), shield: t('w_shield') }
  return {
    id: r.id, name: p?.name || '', color: p?.color ?? 0, me: self, left: r.left, p: (self ? me.d : r.d) / RACE.total, on, tone: effect || '',
    note: r.left ? t('left') : place >= 0 ? t('ords')[place] : notes[effect] || '',
  }
}).sort((a, b) => b.me - a.me))
const marks = Array.from({ length: RACE.forks }, (_, i) => (i + 1) * RACE.segLen / RACE.total)
const toGo = computed(() => capOf(me) - me.d)
const lastLeg = computed(() => me.fork >= RACE.forks)
const leg = computed(() => (forking.value ? t('forkOf', { n: me.fork + 1, total: RACE.forks }) : t('legOf', { n: me.fork + 1, total: RACE.boards.length })))
const isFrozen = computed(() => mine.value.frozen > now.value)
const iceLeft = computed(() => ((mine.value.frozen - now.value) / 1000).toLocaleString(settings.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }))
const closing = computed(() => (room.endAt == null || finished.value ? '' : t('endsIn', { n: secs(room.endAt) })))
const paths = computed(() => ahead.value.map(w => ({
  id: w.id, icon: w.power || 'seguro', look: 'tall', title: t(`p_${w.id}`), sub: w.power ? t('gain', { p: t(`w_${w.power}`) }) : t('noPower'),
  desc: t({ safe: 'forkSafe', mid: 'forkMid', boss: 'forkBoss' }[w.id], { n: w.text.length }), warn: w.strict, strict: w.strict, word: w.text,
})))
const time = ref('')
watch(finished, () => {
  time.value = clock(performance.now() - room.startAt)
})
const place = computed(() => {
  const i = arrivals.value.indexOf(room.me)
  return t('place', { n: t('ords')[i < 0 ? arrivals.value.length : i] })
})
</script>

<template>
  <section class="page race">
    <KeyCatcher v-if="!finished" tab @char="typer.type" @power="usePower" @release="typer.release" />
    <Landscape :zone="3" :dim=".35" />
    <header class="bar">
      <button type="button" class="hud" @click="$emit('exit')">{{ t('back') }}</button>
      <div class="title"><span class="mode">{{ t('race') }}</span> <small>{{ leg }}</small></div>
      <strong v-if="closing" class="closing">{{ closing }}</strong>
      <template v-else-if="!finished">
        <span class="side tip">{{ t('dropTip') }}</span>
        <span v-if="!forking" class="side short">{{ t(lastLeg ? 'goalShort' : 'forkShort', { n: toGo }) }}</span>
      </template>
    </header>

    <div class="lanes-box">
      <Lane v-for="r in racers" :key="r.id" :name="r.name" :p="r.p" :color="r.color" :me="r.me" :left="r.left" :marks="marks" :note="r.note" :tone="r.tone">
        <Fighter :name="`corredor-${r.color}`" :run="!r.left && !r.on.frozen && !!room.startAt && now > room.startAt && r.p < 1" :still="r.on.frozen" />
        <svg v-if="r.on.turbo || r.on.shield || r.on.frozen" class="fx" aria-hidden="true" viewBox="-60 -66 120 126">
          <path v-if="r.on.turbo" class="wind" d="M-66 -14h-44M-62 6h-60M-66 26h-38" />
          <circle v-if="r.on.shield" r="56" class="bubble" />
          <g v-if="r.on.frozen"><path class="ice" d="M-46 -52l12-12h68l12 12V46l-10 10h-72l-10-10z" /><path class="shine" d="M-32 -30l22-22M-32 -6l44-44" /></g>
        </svg>
      </Lane>
    </div>

    <main class="stage" :class="{ tray: !finished && !forking }">
      <p v-if="isFrozen" class="ice-note" role="status"><Icon name="ice" on-key :size="24" />{{ t('frozenBy', { a: frozenBy, n: iceLeft }) }}</p>

      <div v-if="finished" class="arrived" role="status">
        <div class="happy"><Fighter :name="`corredor-${racers[0].color}`" /></div>
        <div><p class="place">{{ place }}</p><p class="time">{{ t('arrived', { time }) }}</p></div>
        <div v-if="room.endAt != null" class="close"><b>{{ secs(room.endAt) }}</b>{{ t('closeD') }}</div>
      </div>
      <div v-else-if="forking" class="fork">
        <p class="fork-title">{{ t('choosePath') }}</p>
        <div :key="typer.st.shake" class="paths" :class="{ shake: typer.st.shake }">
          <OptionCard v-for="o in paths" :key="o.id" :option="o" still :active="o.id === typer.st.activeId" :pos="typer.st.pos" />
        </div>
      </div>
      <template v-else>
        <div v-if="countdown > 0" class="ready">
          <span class="count" role="status">{{ countdown }}</span>
          <div><p class="ready-title">{{ t('ready') }}</p><p class="time">{{ t('readyD') }}</p></div>
        </div>
        <WordGrid :typer="typer" :frozen="isFrozen" />
      </template>
    </main>
    <footer v-if="!finished" class="hud foot">
      <div v-if="mine.power" class="power">
        <span class="orb"><Icon :name="mine.power" on-key :size="36" /></span>
        <div><b>{{ t(`w_${mine.power}`) }}</b><span>{{ t(`pw_${mine.power}`) }}</span><em>{{ t('fireTip') }}</em></div>
      </div>
      <div v-else class="power none">{{ t('emptySlot') }}</div>
      <div class="info">
        <template v-if="forking">{{ mine.power ? t('replaces', { p: t(`w_${mine.power}`) }) : '' }}</template>
        <template v-else>
          <b>{{ t(lastLeg ? 'goalIn' : 'forkIn', { n: toGo }) }}</b>
          <ul v-if="ahead.length"><li v-for="w in ahead" :key="w.id">{{ t(`p_${w.id}`) }} <span>{{ w.text }}</span><Icon v-if="w.power" :name="w.power" :size="20" /><i v-if="w.power" class="sr">{{ t(`w_${w.power}`) }}</i></li></ul>
        </template>
      </div>
      <ul class="log" role="log"><li v-for="l in log" :key="l.id"><b v-if="l.who">{{ l.who }}</b> {{ l.text }}</li></ul>
    </footer>
  </section>
</template>

<style scoped>
p, ul { margin: 0; padding: 0; list-style: none; }
.bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 20px; }
.bar button { justify-self: start; }
.side, .closing { justify-self: end; text-align: right; }
.bar button { min-height: 48px; }
.title { font: 700 22px/1.2 var(--mono); text-align: center; text-shadow: var(--lift); }
.title small { margin-left: 8px; font: 400 calc(16px * var(--scale)) var(--ui); }
.side { font-size: calc(16px * var(--scale)); text-shadow: var(--lift); }
.short { display: none; }
.closing { color: var(--accent); font-size: var(--text-m); text-shadow: var(--lift); }

.lanes-box { --rail: clamp(34px, 5.4vh, 56px); display: grid; gap: clamp(6px, 1.2vh, 12px); padding-top: 14px; }
.fx { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.wind { fill: none; stroke: #fff; stroke-opacity: .6; stroke-width: 9; stroke-linecap: round; }
.bubble { fill: var(--ice); fill-opacity: .18; stroke: #fff; stroke-width: 5; }
.ice { fill: var(--ice); fill-opacity: .55; stroke: #f2fbff; stroke-width: 4; }
.shine { fill: none; stroke: #fff; stroke-width: 6; stroke-linecap: round; }

.stage { position: relative; flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
.tray { flex: 0 1 auto; min-height: 224px; padding: 20px 24px 30px; border-radius: 30px; background: var(--tray-face); box-shadow: var(--tray-shadow); }
.ready { display: flex; align-items: center; justify-content: center; gap: 30px; margin: 0 0 14px; }
.count { width: 100px; height: 106px; border-radius: 20px; background: var(--next-face); color: var(--key-ink); box-shadow: inset 0 3px 0 #fff8dc, 0 12px 0 var(--next-side), 0 15px 0 var(--next-low); font: 700 76px/98px var(--mono); text-align: center; }
.ready-title { font: 700 28px/1.2 var(--mono); }
.time { color: var(--soft); font-size: calc(18px * var(--scale)); }
.ice-note { position: absolute; left: 50%; top: -20px; z-index: 1; display: flex; align-items: center; gap: 10px; padding: 8px 18px 10px; border-radius: 14px; background: linear-gradient(#e6f6ff, var(--ice)); color: var(--key-ink); box-shadow: 0 5px 0 var(--ice-edge); font-size: calc(18px * var(--scale)); font-weight: 650; font-variant-numeric: tabular-nums; white-space: nowrap; transform: translateX(-50%); }

.fork { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
.fork-title { font: 700 28px/1.15 var(--mono); text-align: center; text-shadow: var(--lift-title); }
.paths { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.paths :deep(.option) { gap: 8px; max-width: none; padding: 10px 18px 16px; }
.paths :deep(.tile) { width: 48px; height: 48px; border-radius: 15px; }

.arrived { flex: 1; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 24px 48px; }
.happy { height: 170px; animation: glad .6s ease-in-out infinite; }
@keyframes glad { 50% { transform: translateY(-20px) rotate(4deg); } }
.arrived { text-shadow: var(--lift); }
.place { font: 700 60px/1.3 var(--mono); }
.close { max-width: 130px; color: var(--soft); text-align: center; }
.close b { display: block; color: var(--accent); font: 700 76px/1.1 var(--mono); }

.foot { display: flex; align-items: center; gap: 12px 28px; min-height: 92px; padding: 10px 22px 12px 10px; font-size: var(--text-s); }
.power { display: flex; align-items: center; gap: 14px; flex: 0 1 330px; min-height: 84px; padding: 8px 14px; border: 3px solid var(--accent); border-radius: 16px; background: rgb(255 214 90 / .14); }
.orb { display: grid; place-items: center; flex: none; width: 60px; height: 60px; border-radius: 50%; background: radial-gradient(circle at 36% 28%, #fff6c9, #ffd65a 45%, #e39a2b); box-shadow: inset 0 0 0 3px #a8701a, 0 4px 0 #6b430c; }
.power b, .power span, .power em { display: block; }
.power .orb { display: grid; }
.power b { font-size: calc(18px * var(--scale)); }
.power div span { color: var(--soft); }
.power em { color: var(--accent); font-style: normal; font-weight: 650; }
.none { justify-content: center; border: 3px dashed #4f7a84; background: none; color: var(--soft); }
.info { flex: 1; display: grid; gap: 8px; color: var(--soft); font-size: 16px; }
.info b { color: var(--ink); font-weight: 650; }
.info ul { display: flex; flex-wrap: wrap; gap: 6px 22px; font-size: var(--text-s); }
.info li { display: flex; align-items: center; gap: 8px; }
.info li span { color: var(--ink); font: 600 16px var(--mono); }
.log { flex: 0 1 270px; display: grid; gap: 4px; color: var(--soft); }
.log b { color: var(--ink); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* con poco alto o texto muy grande, el icono del cruce va a un lado */
html.text-huge .paths :deep(.tile) { position: absolute; left: 16px; top: 14px; }
@media (max-height: 740px) {
  .paths :deep(.tile) { position: absolute; left: 16px; top: 14px; }
  .page { gap: 10px; }
  .lanes-box { gap: 8px; padding-top: 6px; }
  .tray { min-height: 190px; padding: 12px 24px 20px; }
  .count { width: 70px; height: 74px; font-size: 52px; line-height: 68px; }
}
@media (max-width: 900px) { .foot { flex-wrap: wrap; padding: 10px; } .power { flex: 1 1 240px; } .info { flex: 1 1 280px; } .log { flex: 1 1 100%; grid-auto-flow: column; justify-content: start; gap: 18px; } }
@media (max-width: 600px) {
  .bar { gap: 12px; }
  .mode, .tip, .log { display: none; }
  .title small { margin: 0; font-size: 16px; font-weight: 650; }
  .short { display: inline; }
  .closing { font-size: var(--text-s); }
  .lanes-box { --rail: 38px; gap: 8px; }
  .tray { min-height: 290px; padding: 14px 10px 22px; border-radius: 24px; }
  /* sobre la barra, para no tapar las palabras */
  .ice-note { position: fixed; left: auto; right: 14px; top: 12px; min-height: 44px; padding: 8px 12px; font-size: 16px; transform: none; }
  .fork { gap: 12px; }
  .paths { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .paths :deep(.option) { padding: 6px 12px 12px; }
  .ready { gap: 20px; }
  .count { width: 70px; height: 74px; font-size: 52px; line-height: 68px; }
  .foot { flex-direction: column-reverse; align-items: stretch; }
  .power, .info { flex: none; }
  .place { font-size: 40px; }
  .happy { display: flex; justify-content: center; height: 120px; }
  html .paths :deep(.tile) { position: static; }
  .arrived { align-content: center; }
  .arrived > div { flex: 0 0 100%; text-align: center; }
  .foot { padding: 8px 10px 10px; }
  .foot .power { min-height: 0; }
}
</style>
