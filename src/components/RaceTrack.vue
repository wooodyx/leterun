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
import { CHARS } from '../icons.js'
import Ball from './Ball.vue'
import Icon from './Icon.vue'
import KeyCatcher from './KeyCatcher.vue'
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
  id: w.id, icon: w.power || 'seguro', title: t(`p_${w.id}`), sub: w.power ? t('gain', { p: t(`w_${w.power}`) }) : t('noPower'),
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
  <section class="race">
    <KeyCatcher tab @char="typer.type" @power="usePower" @release="typer.release" />
    <header class="bar">
      <button type="button" @click="$emit('exit')">{{ t('back') }}</button>
      <div class="title"><span class="mode">{{ t('race') }}</span> <small>{{ leg }}</small></div>
      <strong v-if="closing" class="closing">{{ closing }}</strong>
      <template v-else-if="!finished">
        <span class="side tip">{{ t('dropTip') }}</span>
        <span v-if="!forking" class="side short">{{ t(lastLeg ? 'goalShort' : 'forkShort', { n: toGo }) }}</span>
      </template>
    </header>

    <div class="lanes-box">
      <Lane v-for="r in racers" :key="r.id" :name="r.name" :p="r.p" :color="r.color" :me="r.me" :you="r.me" :left="r.left" :marks="marks" :note="r.note" :tone="r.tone">
        <Ball :color="r.color" :letter="r.name[0]?.toUpperCase()" :size="r.me ? 0.91 : 0.77" v-bind="r.on" />
      </Lane>
    </div>

    <main class="stage">
      <p v-if="isFrozen" class="ice-note" role="status"><Icon name="ice" on-key :size="24" />{{ t('frozenBy', { a: frozenBy, n: iceLeft }) }}</p>

      <div v-if="finished" class="arrived" role="status">
        <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
        <svg class="happy" aria-hidden="true" viewBox="-26 -26 52 54" v-html="CHARS['jugador-feliz']" />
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

      <footer class="foot">
        <div v-if="mine.power && !finished" class="power">
          <Icon :name="mine.power" :size="40" />
          <div><b>{{ t(`w_${mine.power}`) }}</b><span>{{ t(`pw_${mine.power}`) }}</span><em>{{ t('fireTip') }}</em></div>
        </div>
        <div v-else-if="!finished" class="power none">{{ t('emptySlot') }}</div>
        <div class="info">
          <template v-if="forking">{{ mine.power ? t('replaces', { p: t(`w_${mine.power}`) }) : '' }}</template>
          <template v-else-if="!finished">
            <b>{{ t(lastLeg ? 'goalIn' : 'forkIn', { n: toGo }) }}</b>
            <ul v-if="ahead.length"><li v-for="w in ahead" :key="w.id">{{ t(`p_${w.id}`) }} <span>{{ w.text }}</span><Icon v-if="w.power" :name="w.power" :size="20" /><i v-if="w.power" class="sr">{{ t(`w_${w.power}`) }}</i></li></ul>
          </template>
        </div>
        <ul class="log" role="log"><li v-for="l in log" :key="l.id"><b v-if="l.who">{{ l.who }}</b> {{ l.text }}</li></ul>
      </footer>
    </main>
  </section>
</template>

<style scoped>
.race { display: flex; flex-direction: column; min-height: 100vh; overflow-x: clip; line-height: 1.4; }
p, ul { margin: 0; padding: 0; list-style: none; }
.bar { display: flex; align-items: center; gap: 20px; padding: 14px 32px; }
.bar button { min-height: 44px; padding: 0 16px; }
.title { flex: 1; font-size: 18px; font-weight: 650; }
.title small { margin-left: 6px; color: var(--dim); font-size: var(--text-s); font-weight: 400; }
.side { color: var(--dim); font-size: var(--text-s); }
.short { display: none; }
.closing { color: var(--accent); font-size: var(--text-m); }

.lanes-box { --rail: 50px; display: grid; gap: 4px; padding: 14px 32px 16px; background: var(--panel); }

.stage { position: relative; flex: 1; display: flex; flex-direction: column; gap: 16px; padding: 22px 32px 26px; }
.ready { display: flex; align-items: center; justify-content: center; gap: 30px; margin: 0 0 14px; }
.count { width: 118px; height: 134px; border-radius: 20px; background: var(--accent); color: var(--key-ink); box-shadow: 0 14px 0 var(--accent-edge); font: 700 100px/126px var(--mono); text-align: center; }
.ready-title { font-size: 28px; font-weight: 650; }
.time { color: var(--dim); font-size: 18px; }
.ice-note { position: absolute; left: 50%; top: 10px; z-index: 1; display: flex; align-items: center; gap: 10px; padding: 8px 18px; border-radius: 10px; background: var(--ice); color: var(--key-ink); font-size: 18px; font-weight: 650; font-variant-numeric: tabular-nums; white-space: nowrap; transform: translateX(-50%); }

.fork { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 18px; }
.fork-title { font-size: 22px; font-weight: 650; text-align: center; }
.paths { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.paths :deep(.chip) { font-size: 26px; }

.arrived { flex: 1; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 24px 48px; }
.happy { width: 150px; }
.place { font: 700 60px/1.3 var(--mono); }
.close { max-width: 130px; color: var(--dim); text-align: center; }
.close b { display: block; color: var(--accent); font: 700 76px/1.1 var(--mono); }

.foot { display: flex; align-items: center; gap: 32px; min-height: 92px; font-size: var(--text-s); }
.power { display: flex; align-items: center; gap: 14px; flex: 0 1 330px; min-height: 92px; padding: 10px 16px; border: 2px solid var(--accent); border-radius: 12px; background: var(--panel); }
.power b, .power span, .power em { display: block; }
.power b { font-size: 17px; font-weight: 650; }
.power span { color: var(--dim); }
.power em { color: var(--accent); font-style: normal; font-weight: 650; }
.none { justify-content: center; border: 2px dashed var(--line); background: none; color: var(--dim); }
.info { flex: 1; display: grid; gap: 8px; color: var(--dim); font-size: 16px; }
.info b { color: var(--ink); font-weight: 650; }
.info ul { display: flex; flex-wrap: wrap; gap: 6px 22px; font-size: var(--text-s); }
.info li { display: flex; align-items: center; gap: 8px; }
.info li span { color: var(--ink); font: 600 16px var(--mono); }
.log { flex: 0 1 270px; display: grid; gap: 4px; color: var(--dim); }
.log b { color: var(--ink); }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

@media (max-height: 740px) {
  .bar { padding-block: 8px; }
  .lanes-box { --rail: 42px; gap: 0; padding-block: 6px 12px; }
  .stage { gap: 10px; padding-block: 12px 14px; }
  .count { width: 84px; height: 92px; box-shadow: 0 9px 0 var(--accent-edge); font-size: 66px; line-height: 86px; }
}
@media (max-width: 900px) { .foot { gap: 16px 20px; flex-wrap: wrap; } .power { flex: 1 1 240px; } .info { flex: 1 1 280px; } .log { flex: 1 1 100%; grid-auto-flow: column; justify-content: start; gap: 18px; } }
@media (max-width: 600px) {
  .bar { gap: 12px; padding: 10px 16px; }
  .mode, .tip, .log { display: none; }
  .title small { margin: 0; color: var(--ink); font-size: 16px; font-weight: 650; }
  .short { display: inline; }
  .closing { font-size: var(--text-s); }
  .lanes-box { --rail: 38px; padding: 10px 16px 16px; }
  .lanes-box :deep(.from) { display: none; }
  .stage { gap: 12px; padding: 16px; }
  /* sobre la barra, para no tapar las palabras */
  .ice-note { position: fixed; left: auto; right: 16px; top: 10px; min-height: 44px; padding: 8px 12px; font-size: 16px; transform: none; }
  .fork { gap: 12px; }
  .paths { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .paths :deep(.chip) { font-size: 18px; }
  .ready { gap: 20px; }
  .count { width: 84px; height: 92px; box-shadow: 0 9px 0 var(--accent-edge); font-size: 66px; line-height: 86px; }
  .foot { flex-direction: column-reverse; align-items: stretch; }
  .power, .info { flex: none; }
  .place { font-size: 40px; }
  .happy { width: 110px; }
}
</style>
