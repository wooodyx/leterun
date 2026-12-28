<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { ADVENTURE, HELPERS, HEROES } from '../domain/balance.js'
import { drawBlock } from '../domain/blocks.js'
import { biomeOf, has, slotsOf, spendHelper } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { useFrame } from '../engine/useFrame.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import Ball from './Ball.vue'
import BossWarning from './BossWarning.vue'
import ColorBlock from './ColorBlock.vue'
import HelperCard from './HelperCard.vue'
import KeyCatcher from './KeyCatcher.vue'
import KeyWord from './KeyWord.vue'
import Lane from './Lane.vue'
import ZoneScene from './ZoneScene.vue'

const props = defineProps({
  run: { type: Object, required: true }, tokens: { type: Array, required: true }, enemy: { type: Object, required: true },
  blocks: { type: Object, default: () => ({}) }, // posición → colores del bloque
  powers: { type: Array, default: () => [] }, // los del boss, en orden
  kind: { type: String, required: true }, strict: Boolean, paused: Boolean,
})
const emit = defineEmits(['done', 'badge'])
const boss = props.kind === 'boss', mini = props.kind === 'mini'

const hero = HEROES[props.run.hero]
/* copia propia: el muro del boss mete una palabra más, que no suma recorrido */
const tokens = reactive([...props.tokens]), blocks = reactive({ ...props.blocks })
const total = props.tokens.reduce((n, w) => n + w.length, 0)
const st = reactive({ index: 0, typed: 0, foe: 0, started: false, wait: props.enemy.delay, ice: 0, shield: 0, guard: 0, charges: hero.uses, cast: 0, warn: 0, ink: 0, rush: 0, over: false, won: false })
const bad = ref(null) // último error, mientras siga pendiente la letra: { typed, need, by }
let pardon = has(props.run, 'pardon')
const walled = i => !!blocks[i]?.wall
const word = i => (i < tokens.length ? [{ id: i, text: tokens[i], strict: props.strict && !walled(i) }] : [])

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
    if (!walled(st.index)) st.typed += w.text.length
    st.index++
    typer.setWords(word(st.index))
    if (st.index >= tokens.length) finish(true)
  },
  onError: () => {
    if (st.guard > 0) { bad.value.by = 'missGuard'; return true }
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
  idle.value = false
  const before = typer.st.shake
  bad.value = { typed: c, need: tokens[st.index][typer.st.pos], by: '' }
  typer.type(c)
  if (typer.st.shake === before) bad.value = null
}

/* el cinturón: primero el poder del héroe, que se recarga en cada combate, y luego las ayudas */
const sel = ref('')
const ready = computed(() => [...(st.charges ? [{ id: hero.power, uses: st.charges }] : []), ...props.run.helpers])
const helper = computed(() => ready.value.find(h => h.id === sel.value) || ready.value[0])
const cycle = () => { sel.value = ready.value[(ready.value.indexOf(helper.value) + 1) % ready.value.length]?.id }
const idle = ref(false) // se quiso usar la niebla con el enemigo todavía en A
const useHelper = () => {
  const h = helper.value
  if (!h || st.over) return
  const id = h.id
  idle.value = id === 'mist' && st.foe < 1
  if (idle.value) return
  st.started = true
  bad.value = null
  if (id === hero.power) st.charges--
  else spendHelper(props.run, id)
  switch (id) {
    case 'dash': typer.fill(hero.fill); break
    case 'mist': st.foe = Math.max(0, st.foe - hero.back); break
    case 'guard': st.guard = hero.ms; break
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
/* ---------- poderes del boss: avisa y lanza ---------- */
const B = ADVENTURE.boss
const result = ref(null) // { id, blocked }: lo último que pasó, mientras se muestra
let shown = 0
const cast = () => {
  const id = props.powers[st.cast++]
  const blocked = st.shield > 0 || st.guard > 0 || st.ice > 0
  result.value = { id, blocked }
  shown = 1600
  if (blocked) {
    if (st.guard <= 0 && st.ice <= 0) st.shield--
    return
  }
  switch (id) {
    case 'ink': st.ink = B.inkMs; break
    case 'rush': st.rush = B.rushMs; break
    case 'wall': {
      /* después de la palabra actual, para no cortarla */
      const at = st.index + 1, block = { ...drawBlock(props.run.lang), wall: true }
      tokens.splice(at, 0, block.text)
      blocks[at] = block
    }
  }
}
const bossTurn = (dt) => {
  if (shown > 0 && (shown -= dt) <= 0) result.value = null
  if (st.warn > 0) {
    st.warn -= dt
    if (st.warn <= 0) cast()
  } else if (st.cast < props.powers.length && mine.value >= B.at[st.cast]) st.warn = B.warnMs
}
const warning = computed(() => {
  if (st.over) return null
  if (st.warn > 0) return { id: props.powers[st.cast], left: st.warn / B.warnMs, secs: secs(st.warn) }
  return result.value
})
useFrame((now, dt) => {
  if (!st.started || st.over || props.paused) return
  for (const k of ['guard', 'ink', 'rush']) if (st[k] > 0) st[k] -= dt
  bossTurn(dt)
  if (st.wait > 0) st.wait -= dt
  else if (st.ice > 0) st.ice -= dt
  else st.foe += props.enemy.cps * (st.rush > 0 ? B.rushMult : 1) * dt / 1000
  if (st.foe >= total) finish(false)
})

/* --- presentación --- */
const count = computed(() => tokens.length)
const current = computed(() => {
  const i = Math.min(st.index, count.value - 1), text = tokens[i]
  return { i, text, pos: st.index < count.value ? typer.st.pos : text.length }
})
const mine = computed(() => Math.min(1, (st.typed + (walled(st.index) ? 0 : typer.st.pos)) / total))
const foe = computed(() => Math.min(1, st.foe / total))
const face = computed(() => { if (!st.over) return 'ok'; return st.won ? 'feliz' : 'mal' })
const zone = biomeOf(props.run) + 1
const foeChar = boss ? `boss-${zone}-circulo` : mini ? 'minijefe' : `enemigo-zona-${zone}`
const foeName = computed(() => t(boss ? 'n_boss' : mini ? 'n_mini' : 'enemy'))

/* la ardua junta dos frases: se muestra solo la que se está escribiendo */
const starts = [0, ...props.tokens.flatMap((w, i) => (props.kind === 'hard' && w.endsWith('.') && i < props.tokens.length - 1 ? [i + 1] : []))]
const sep = mini ? '\u00a0· ' : ' '
const phrase = computed(() => {
  const n = starts.findLastIndex(s => s <= current.value.i)
  const at = current.value.i
  const join = (from, to = count.value) => tokens.slice(from, to).filter((_, i) => !blocks[from + i]).join(sep) // los bloques no son parte de la frase
  return { n, before: join(starts[n], at), now: blocks[at] ? '' : st.ink > 0 ? current.value.text.replace(/./gu, (c, i) => (i > current.value.pos ? '•' : c)) : current.value.text, after: join(at + 1, starts[n + 1]) }
})
watch(() => {
  switch (props.kind) {
    case 'hard': return { text: t('phraseOf', { n: phrase.value.n + 1, total: starts.length }) }
    case 'mini': return { text: t('n_mini'), at: st.index, total: count.value }
    case 'boss': return { text: t('n_boss'), boss: true }
    default: return null
  }
}, b => emit('badge', b), { immediate: true })

/* el escudo lanzado sale de las ayudas; se sigue mostrando mientras protege */
let shieldSlot = 0
watch(() => props.run.helpers.findIndex(h => h.id === 'shield'), (i) => { if (i >= 0) shieldSlot = i }, { immediate: true, flush: 'sync' })
const pocket = computed(() => ({ id: hero.power, uses: st.charges, selected: helper.value?.id === hero.power, active: st.guard > 0 }))
const slots = computed(() => {
  const list = props.run.helpers.map(h => ({ ...h, selected: h === helper.value, active: h.id === 'shield' && st.shield > 0 && h !== helper.value }))
  if (st.shield > 0 && !list.some(h => h.id === 'shield')) list.splice(shieldSlot, 0, { id: 'shield', uses: 0, active: true })
  while (list.length < slotsOf(props.run)) list.push({ id: '' })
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
    if (props.strict && !by && !walled(st.index)) return { a: t('strictMiss'), tone: 'bad' }
    return { a: t('missA', { bad: quote(typed), c: quote(need) }), b: t(by || 'missB'), tone: 'bad' }
  }
  if (idle.value) return { b: t('mistNo') }
  if (st.guard > 0) return { a: t('guardA', { n: secs(st.guard) }), b: t('guardB'), tone: 'good', live: true }
  if (blocks[current.value.i]) return { a: t('blockA'), b: t(walled(current.value.i) ? 'wallNote' : 'blockB'), tone: 'good' }
  if (st.ink > 0) return { a: t('inkA', { n: secs(st.ink) }), b: t('inkB'), tone: 'bad', live: true }
  if (st.rush > 0) return { a: t('rushA', { n: secs(st.rush) }), b: t('rushB'), tone: 'bad', live: true }
  if (!st.started) return { a: t('startA', { c: quote(current.value.text[0]) }), b: t('startB') }
  if (st.ice > 0 && st.wait <= 0) return { a: t('iceA', { n: secs(st.ice) }), b: st.shield ? t('iceB') : '', tone: 'cold', live: true }
  if (st.shield) return { b: t('shieldOn') }
  if (st.wait > 0) return { b: t('waitA', { n: secs(st.wait) }), live: true }
  return props.strict ? { a: t('strictA'), b: t('strictB'), tone: 'bad' } : {}
})
</script>

<template>
  <div class="battle">
    <KeyCatcher tab @char="onChar" @power="useHelper" @release="release" @cycle="cycle" />
    <section class="stage">
      <ZoneScene :zone="zone" :boss="boss" />
      <BossWarning v-if="warning" v-bind="warning" />
      <div class="ways">
        <Lane :name="foeName" :p="foe" :color="1"><Ball :char="foeChar" :frozen="st.ice > 0 && st.wait <= 0" /></Lane>
        <Lane :name="t('you')" :p="mine" me><Ball :face="face" :hero="run.hero" :shield="st.shield > 0 || st.guard > 0" /></Lane>
      </div>
    </section>
    <div class="desk">
      <div v-if="blocks[current.i]" :key="current.i" class="wall"><ColorBlock :text="blocks[current.i].text" :bg="blocks[current.i].bg" :ink="blocks[current.i].ink" :pos="current.pos" :bad="!!bad" :shake="typer.st.shake" /></div>
      <KeyWord v-else :key="current.i" :text="current.text" :pos="current.pos" :bad="!!bad" :inked="st.ink > 0" :strict="strict" :shake="typer.st.shake" />
      <!-- los segundos que corren no se anuncian: cambian diez veces por segundo -->
      <p class="note" :role="status.live ? undefined : 'status'"><b v-if="status.a" :class="status.tone">{{ status.a }}</b> {{ status.b }}</p>
      <p class="text" :class="{ small: strict }"><span class="past">{{ phrase.before }}</span>{{ phrase.before && sep }}<span class="now">{{ phrase.now }}</span>{{ phrase.after && sep }}{{ phrase.after }}</p>
      <div class="helpers">
        <HelperCard v-bind="pocket" :desc="shortDesc(pocket.id)" hero />
        <HelperCard v-for="(h, i) in slots" :id="h.id" :key="h.id || i" :uses="h.uses" :desc="h.id && shortDesc(h.id)" :selected="h.selected" :active="h.active" />
        <p v-if="helper" class="fire"><b>{{ t('fireKey') }}:</b> {{ shortDesc(helper.id) }}</p>
      </div>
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
/* cinturón: una correa cosida con un bolsillo por objeto */
.helpers { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; width: 100%; max-width: 1180px; padding: 8px; border-radius: 20px; background: var(--panel); box-shadow: inset 0 2px 0 var(--line), 0 7px 0 var(--panel-edge), 0 14px 18px rgb(0 0 0 / .3); }
.wall { display: grid; place-items: center; height: calc(var(--key-max, 72px) * var(--scale) * 1.333); font-size: calc(var(--key-max, 72px) * .66 * var(--scale)); animation: drop .26s ease-in; }
@keyframes drop { from { transform: translateY(-46px); } }
.fire { display: none; }
/* portátiles bajos: se aprieta el tablero para que el paisaje y el boss sigan a la vista */
@media (min-width: 601px) and (max-height: 740px) {
  .stage { height: clamp(180px, 100vh - 412px, 320px); }
  .desk { --key-max: 60px; gap: 6px; padding: 18px 32px 14px; }
}
@media (max-width: 960px) {
  .helpers { gap: 2px; padding: 6px; }
  .fire { display: block; flex: 1 0 100%; margin: 2px 0 0; color: var(--dim); font-size: var(--text-s); text-align: center; }
  .fire b { color: var(--accent); }
}
@media (max-width: 600px) {
  .stage { height: clamp(150px, 100vh - 540px, 306px); }
  .ways { right: 16px; bottom: 10px; left: 16px; gap: 8px; }
  .desk { max-height: none; padding: 34px 16px 24px; }
  .text { font-size: var(--text-l); }
  .wall { --key-max: 52px; }
  html[data-keys] .stage { height: clamp(94px, var(--seen) - 290px, 134px); }
  html[data-keys] .desk { justify-content: flex-start; padding-top: clamp(4px, var(--seen) - 330px, 18px); }
}
</style>
