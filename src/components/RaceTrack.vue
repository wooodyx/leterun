<script setup>
/* El avance propio se calcula aquí al instante y se manda al anfitrión, que lo valida;
   si lo rechaza llega un `fix` con la posición real. */
import { computed, reactive, ref, watch } from 'vue'
import { RACE } from '../domain/balance.js'
import { POWERS, atFork, capOf } from '../domain/race.js'
import { draw } from '../domain/words.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { act, room } from '../net/room.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import KeyCatcher from './KeyCatcher.vue'
import Lanes from './Lanes.vue'
import WordCard from './WordCard.vue'

const me = reactive({ d: 0, fork: 0 })
const now = ref(performance.now())
const mine = computed(() => room.racers.find(r => r.id === room.me) || {})
const forking = computed(() => atFork(me))
const finished = computed(() => me.d >= RACE.total)
const ICONS = { ...POWERS }

/* palabras del próximo cruce: se sacan al empezar el tramo para poder verlas antes de llegar */
const ahead = ref([])
const drawFork = () => {
  const list = []
  for (const o of room.forks[me.fork] || []) list.push({ id: o.id, power: o.power, strict: o.id === 'boss', text: draw(settings.lang, o.bucket, list.map(w => w.text)) })
  ahead.value = list
}
let id = 0
const fresh = list => ({ id: id++, text: draw(settings.lang, ['s', 'm', 'm', 'l'], list.map(w => w.text)) })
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
  const list = typer.st.words.filter(x => x.id !== w.id)
  list.push(fresh(list))
  typer.setWords(list)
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

const countdown = computed(() => Math.ceil((room.startAt - now.value) / 1000))
const nameOf = pid => room.players.find(p => p.id === pid)?.name || ''
const racers = computed(() => room.racers.map((r) => {
  const p = room.players.find(x => x.id === r.id), self = r.id === room.me
  return {
    id: r.id, name: p?.name, color: p?.color ?? 0, me: self, left: r.left, power: ICONS[r.power], p: (self ? me.d : r.d) / RACE.total,
    shield: r.shield > now.value, turbo: r.turbo > now.value, frozen: r.frozen > now.value,
  }
}))
const marks = Array.from({ length: RACE.forks }, (_, i) => (i + 1) * RACE.segLen / RACE.total)
const toast = computed(() => {
  const e = room.event
  if (!e || now.value - e.at > 2500) return ''
  return t(e.blocked ? 'ev_block' : `ev_${e.power}`, { a: nameOf(e.from), b: nameOf(e.to) })
})
const status = computed(() => {
  if (countdown.value > 0) return String(Math.min(3, countdown.value))
  if (mine.value.frozen > now.value) return `❄ ${t('frozen')}`
  if (finished.value) return t('finished')
  return forking.value ? t('choosePath') : ''
})
const closing = computed(() => (room.endAt == null ? '' : t('endsIn', { n: Math.max(0, Math.ceil((room.endAt - now.value) / 1000)) })))
</script>

<template>
  <div>
    <KeyCatcher tab @char="typer.type" @power="usePower" @release="typer.release" />
    <Lanes :racers="racers" :marks="marks" />
    <p class="status" role="status">{{ status }}</p>
    <div :key="typer.st.shake" class="board" :class="{ shake: typer.st.shake, off: typer.st.blocked, forking }">
      <template v-if="forking">
        <div v-for="w in typer.st.words" :key="w.id" class="choice" :class="{ on: w.id === typer.st.activeId }">
          <span class="choice-head"><span v-if="w.power" class="icon">{{ ICONS[w.power] }}</span><strong>{{ t(`p_${w.id}`) }}</strong><em>{{ w.power ? t(`w_${w.power}`) : t('noPower') }}</em></span>
          <span class="choice-desc">{{ w.strict ? t('bossNote') : '' }}</span>
          <WordCard :text="w.text" :active="w.id === typer.st.activeId" :pos="typer.st.pos" :strict="w.strict" />
        </div>
      </template>
      <WordCard v-for="w in typer.st.words" v-else :key="w.id" class="big" :text="w.text" :active="w.id === typer.st.activeId" :pos="typer.st.pos" />
    </div>
    <p v-if="!forking && ahead.length && !finished" class="ahead">{{ t('ahead') }} <span v-for="w in ahead" :key="w.id">{{ w.text }} <b>{{ w.power ? `${ICONS[w.power]} ${t(`w_${w.power}`)}` : t('noPower') }}</b></span></p>
    <div class="slots">
      <span class="slot" :class="mine.power ? 'on' : 'empty'">{{ mine.power ? `${ICONS[mine.power]} ${t(`w_${mine.power}`)}` : t('emptySlot') }}</span>
    </div>
    <p class="hint">{{ toast || closing || t('keys') }}</p>
  </div>
</template>
