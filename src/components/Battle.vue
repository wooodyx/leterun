<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ADVENTURE, HELPERS } from '../domain/balance.js'
import { has, spendHelper } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import Ball from './Ball.vue'
import HelperCard from './HelperCard.vue'
import KeyCatcher from './KeyCatcher.vue'
import KeyWord from './KeyWord.vue'
import Lane from './Lane.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({
  run: { type: Object, required: true }, tokens: { type: Array, required: true }, enemy: { type: Object, required: true },
  kind: { type: String, required: true }, strict: Boolean, paused: Boolean,
})
const emit = defineEmits(['done', 'badge'])
const boss = props.kind === 'boss', mini = props.kind === 'mini'

const total = props.tokens.reduce((n, w) => n + w.length, 0)
const st = reactive({ index: 0, typed: 0, foe: 0, started: false, wait: props.enemy.delay, ice: 0, shield: 0, over: false, won: false })
const bad = ref(null) // último error, mientras siga pendiente la letra: { typed, need, by }
let pardon = has(props.run, 'pardon')
const word = i => (i < props.tokens.length ? [{ id: i, text: props.tokens[i], strict: props.strict }] : [])

const finish = (won) => {
  if (st.over) return
  st.over = true
  st.won = won
  bad.value = null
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
    if (pardon) { pardon = false; bad.value.by = 'missPardon'; return true }
    if (st.shield) { st.shield--; bad.value.by = 'missShield'; return true }
    props.run.errors++
    if (st.started) st.foe += ADVENTURE.errorPush
    return false
  },
})
const onChar = (c) => {
  if (st.over) return
  st.started = true
  const before = typer.st.shake
  bad.value = { typed: c, need: props.tokens[st.index][typer.st.pos], by: '' }
  typer.type(c)
  if (typer.st.shake === before) bad.value = null
}

const sel = ref(0)
const helper = computed(() => props.run.helpers[sel.value % (props.run.helpers.length || 1)])
const useHelper = () => {
  const h = helper.value
  if (!h || st.over) return
  st.started = true
  bad.value = null
  const id = h.id
  spendHelper(props.run, id)
  switch (id) {
    case 'letter': typer.fill(HELPERS.letter.fill); break
    case 'skip': {
      const rest = typer.st.words[0].text.length - typer.st.pos
      typer.fill(boss ? Math.ceil(rest / 2) : rest)
      break
    }
    case 'shield': st.shield++; break
    case 'ice': st.ice += HELPERS.ice.ms; break
  }
}
useFrame((now, dt) => {
  if (!st.started || st.over || props.paused) return
  if (st.wait > 0) st.wait -= dt
  else if (st.ice > 0) st.ice -= dt
  else st.foe += props.enemy.cps * dt / 1000
  if (st.foe >= total) finish(false)
})

/* --- presentación --- */
const count = props.tokens.length
const current = computed(() => {
  const i = Math.min(st.index, count - 1), text = props.tokens[i]
  return { i, text, pos: st.index < count ? typer.st.pos : text.length }
})
const mine = computed(() => Math.min(1, (st.typed + typer.st.pos) / total))
const foe = computed(() => Math.min(1, st.foe / total))
const face = computed(() => { if (!st.over) return 'ok'; return st.won ? 'feliz' : 'mal' })
const zone = props.run.zone + 1
const foeChar = boss ? `boss-${zone}-circulo` : mini ? 'minijefe' : `enemigo-zona-${zone}`
const foeName = computed(() => t(boss ? 'n_boss' : mini ? 'n_mini' : 'enemy'))

/* la ardua junta dos frases: se muestra solo la que se está escribiendo */
const starts = [0, ...props.tokens.flatMap((w, i) => (props.kind === 'hard' && w.endsWith('.') && i < count - 1 ? [i + 1] : []))]
const sep = mini ? '\u00a0· ' : ' '
const phrase = computed(() => {
  const n = starts.findLastIndex(s => s <= current.value.i)
  const join = list => list.join(sep), at = current.value.i
  return { n, before: join(props.tokens.slice(starts[n], at)), now: current.value.text, after: join(props.tokens.slice(at + 1, starts[n + 1])) }
})
watch(() => {
  switch (props.kind) {
    case 'hard': return { text: t('phraseOf', { n: phrase.value.n + 1, total: starts.length }) }
    case 'mini': return { text: t('n_mini'), at: st.index, total: count }
    case 'boss': return { text: t('n_boss'), boss: true }
    default: return null
  }
}, b => emit('badge', b), { immediate: true })

/* el escudo lanzado sale de las ayudas; se sigue mostrando mientras protege */
let shieldSlot = 0
watch(() => props.run.helpers.findIndex(h => h.id === 'shield'), (i) => { if (i >= 0) shieldSlot = i }, { immediate: true, flush: 'sync' })
const slots = computed(() => {
  const list = props.run.helpers.map(h => ({ ...h, selected: h === helper.value, active: h.id === 'shield' && st.shield > 0 && h !== helper.value }))
  if (st.shield > 0 && !list.some(h => h.id === 'shield')) list.splice(shieldSlot, 0, { id: 'shield', uses: 0, active: true })
  if (list.length) while (list.length < ADVENTURE.slots) list.push({ id: '' })
  return list
})
const shortDesc = id => t(`hs_${id === 'skip' && boss ? 'skipBoss' : id}`)

const release = () => { bad.value = null; typer.release() }
const secs = ms => Math.max(0, ms / 1000).toFixed(1).replace('.', settings.lang === 'es' ? ',' : '.')
const quote = c => (/[\p{L}\p{N}]/u.test(c) ? c : `"${c}"`)
/* aviso bajo la palabra: { a: en negrita, b, tone } */
const status = computed(() => {
  if (st.over) return { a: t(st.won ? 'won' : 'lost'), tone: st.won ? 'good' : 'bad' }
  if (bad.value) {
    const { typed, need, by } = bad.value
    if (props.strict && !by) return { a: t('strictMiss'), tone: 'bad' }
    return { a: t('missA', { bad: quote(typed), c: quote(need) }), b: t(by || 'missB'), tone: 'bad' }
  }
  if (!st.started) return { a: t('startA', { c: quote(current.value.text[0]) }), b: t('startB') }
  if (st.ice > 0 && st.wait <= 0) return { a: t('iceA', { n: secs(st.ice) }), b: st.shield ? t('iceB') : '', tone: 'cold', live: true }
  if (st.shield) return { b: t('shieldOn') }
  if (st.wait > 0) return { b: t('waitA', { n: secs(st.wait) }), live: true }
  return props.strict ? { a: t('strictA'), b: t('strictB'), tone: 'bad' } : {}
})
</script>

<template>
  <div class="battle">
    <KeyCatcher tab @char="onChar" @power="useHelper" @release="release" @cycle="sel = (sel + 1) % (run.helpers.length || 1)" />
    <section class="stage">
      <ZoneScene :zone="zone" :boss="boss" />
      <div class="ways">
        <Lane :name="foeName" :p="foe" :color="1"><Ball :char="foeChar" :frozen="st.ice > 0 && st.wait <= 0" /></Lane>
        <Lane :name="t('you')" :p="mine" me><Ball :face="face" :shield="st.shield > 0" /></Lane>
      </div>
    </section>
    <div class="desk">
      <KeyWord :key="current.i" :text="current.text" :pos="current.pos" :bad="!!bad" :strict="strict" :shake="typer.st.shake" />
      <!-- los segundos que corren no se anuncian: cambian diez veces por segundo -->
      <p class="note" :role="status.live ? undefined : 'status'"><b v-if="status.a" :class="status.tone">{{ status.a }}</b> {{ status.b }}</p>
      <p class="text" :class="{ small: strict }"><span class="past">{{ phrase.before }}</span>{{ phrase.before && sep }}<span class="now">{{ phrase.now }}</span>{{ phrase.after && sep }}{{ phrase.after }}</p>
      <div v-if="slots.length" class="helpers">
        <HelperCard v-for="(h, i) in slots" :id="h.id" :key="h.id || i" :uses="h.uses" :desc="h.id && shortDesc(h.id)" :selected="h.selected" :active="h.active" />
        <p v-if="helper" class="fire"><b>{{ t('fireKey') }}:</b> {{ shortDesc(helper.id) }}</p>
      </div>
      <p v-else class="none">{{ t('noHelpers') }}</p>
    </div>
  </div>
</template>

<style scoped>
.battle { display: flex; flex: 1; flex-direction: column; }
/* el paisaje cede o gana alto según la ventana, para que las ayudas queden a la vista */
.stage { position: relative; flex: none; height: clamp(180px, 100vh - 480px, 440px); }
.ways { position: absolute; right: 32px; bottom: 14px; left: 32px; display: grid; gap: 14px; }
.desk { display: flex; flex: 1; flex-direction: column; align-items: center; justify-content: space-between; gap: 12px; max-height: 480px; padding: 36px 32px 30px; line-height: 1.4; }
.note { min-height: 26px; margin: 0; color: var(--dim); font-size: var(--text-m); text-align: center; }
.note b { color: var(--ink); font-weight: 650; }
.note .bad { color: var(--bad); }
.note .cold { color: var(--ice); }
.note .good { color: var(--accent); }
.text { max-width: 1000px; margin: 0; font-size: var(--text-phrase); line-height: 1.6; text-align: center; text-wrap: balance; }
.text.small { font-size: var(--text-l); }
.past { color: var(--done); }
.now { color: var(--accent); font-weight: 650; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 7px; }
.helpers { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; width: 100%; }
.none { margin: 0; color: var(--dim); text-align: center; }
.fire { display: none; }
/* portátiles bajos: se aprieta el tablero para que el paisaje y el boss sigan a la vista */
@media (min-width: 601px) and (max-height: 740px) {
  .stage { height: clamp(180px, 100vh - 412px, 320px); }
  .desk { --key-max: 60px; gap: 6px; padding: 18px 32px 14px; }
}
@media (max-width: 760px) {
  .helpers { gap: 10px; }
  .fire { display: block; flex: 1 0 100%; margin: 2px 0 0; color: var(--dim); font-size: var(--text-s); text-align: center; }
  .fire b { color: var(--accent); }
}
@media (max-width: 600px) {
  .stage { height: clamp(150px, 100vh - 540px, 306px); }
  .ways { right: 16px; bottom: 10px; left: 16px; gap: 8px; }
  .desk { max-height: none; padding: 34px 16px 24px; }
  .text { font-size: var(--text-l); }
}
</style>
