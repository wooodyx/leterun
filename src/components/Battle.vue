<script setup>
/* Duelo: lo que se escribe (mine) le baja la vida al enemigo, y su avance (foe) carga su ataque. Quien termina primero gana.
   Contra el boss es la misma cuenta, pero se ve como una carrera (BossRace): mine y foe son lo que ha avanzado cada uno.
   El panel del enemigo se dibuja en la barra superior, en #foe-panel */
import { computed, reactive, ref, watch } from 'vue'
import { ADVENTURE, HELPERS, HEROES } from '../domain/balance.js'
import { drawBlock } from '../domain/blocks.js'
import { biomeOf, has, slotsOf, spendHelper } from '../domain/run.js'
import { createTyper } from '../engine/typing.js'
import { narrow } from '../engine/narrow.js'
import { useFrame } from '../engine/useFrame.js'
import { fighterOf } from '../icons.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import BossRace from './BossRace.vue'
import BossWarning from './BossWarning.vue'
import ColorBlock from './ColorBlock.vue'
import Combo from './Combo.vue'
import Duel from './Duel.vue'
import FoePanel from './FoePanel.vue'
import HelperCard from './HelperCard.vue'
import KeyCatcher from './KeyCatcher.vue'
import KeyWord from './KeyWord.vue'
import KeyTitle from './KeyTitle.vue'
import Landscape from './Landscape.vue'
import PowerButton from './PowerButton.vue'
import Shooter from './Shooter.vue'

const props = defineProps({
  run: { type: Object, required: true }, tokens: { type: Array, required: true }, enemy: { type: Object, required: true },
  blocks: { type: Object, default: () => ({}) }, // posición → colores del bloque
  powers: { type: Array, default: () => [] }, // los del boss, en orden
  kind: { type: String, required: true }, strict: Boolean, paused: Boolean,
})
const emit = defineEmits(['done'])
const boss = props.kind === 'boss', mini = props.kind === 'mini'

const hero = HEROES[props.run.hero]
/* copia propia: el muro del boss mete una palabra más, que no suma recorrido */
const tokens = reactive([...props.tokens]), blocks = reactive({ ...props.blocks })
const total = props.tokens.reduce((n, w) => n + w.length, 0)
const st = reactive({ index: 0, typed: 0, foe: 0, started: false, wait: props.enemy.delay, ice: 0, shield: 0, guard: 0, charges: hero.uses, cast: 0, warn: 0, ink: 0, rush: 0, shots: false, combo: 0, hits: 0, hitMs: 0, over: false, won: false })
const fx = reactive({ hits: 0, words: 0, damage: 0, errors: 0 }) // golpes que se ven en el duelo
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
/* combo contra el boss: palabras seguidas sin error. La que tuvo un error no cuenta */
let dirty = false
const breakCombo = () => { st.combo = 0; dirty = true }
const goodWord = () => {
  if (dirty) { dirty = false; return }
  if (!boss || ++st.combo < ADVENTURE.combo.words) return
  st.combo = 0
  st.hits++
  st.hitMs = 1500
  st.foe = Math.max(0, st.foe - ADVENTURE.combo.back)
}
const born = ref(0) // errores que había al salir la palabra actual: no tiembla por los anteriores
const typer = createTyper({
  words: word(0),
  onWord: (w) => {
    props.run.words++
    goodWord()
    born.value = typer.st.shake
    if (!walled(st.index)) { st.typed += w.text.length; fx.words++; fx.damage = w.text.length }
    st.index++
    typer.setWords(word(st.index))
    if (st.index >= tokens.length) finish(true)
  },
  onError: () => {
    if (st.guard > 0) { bad.value.by = 'missGuard'; return true }
    if (pardon) { pardon = false; bad.value.by = 'missPardon'; return true }
    if (st.shield) { st.shield--; bad.value.by = 'missShield'; return true }
    props.run.errors++
    breakCombo()
    fx.errors++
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
  if (typer.st.shake !== before) return
  bad.value = null
  fx.hits++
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
    case 'dash': typer.fill(hero.fill); fx.hits++; break
    case 'mist': st.foe = Math.max(0, st.foe - hero.back); break
    case 'guard': st.guard = hero.ms; break
    case 'letter': typer.fill(HELPERS.letter.fill); fx.hits++; break
    case 'skip': {
      const rest = typer.st.words[0].text.length - typer.st.pos
      typer.fill(boss ? Math.ceil(rest / 2) : rest)
      fx.hits++
      break
    }
    case 'shield': st.shield++; break
    case 'ice': st.ice += HELPERS.ice.ms; break
  }
}
/* en móvil se lanza al tocarlo: no hay Tab para elegir */
const fire = (id) => {
  if (!ready.value.some(h => h.id === id)) return
  sel.value = id
  useHelper()
}
/* ---------- poderes del boss: avisa y lanza ---------- */
const B = ADVENTURE.boss
const result = ref(null) // { id, blocked }: lo último que pasó, mientras se muestra
let shown = 0
const cast = () => {
  const id = props.powers[st.cast++]
  /* no se anula: el escudo, si hay, para el primer golpe */
  if (id === 'shots') {
    st.shots = true
    bad.value = null
    Object.assign(fx, { hits: 0, words: 0, errors: 0 }) // al volver, el duelo no repite el último golpe
    return
  }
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
/* ---------- modo disparos: la carrera espera mientras dura ---------- */
const S = ADVENTURE.shots
const onHit = () => {
  if (st.shield) { st.shield--; return }
  st.combo = 0
  st.foe += S.push
  if (st.foe < total) return
  st.shots = false
  finish(false)
}
const onDown = () => { props.run.words++; goodWord(); st.foe = Math.max(0, st.foe - S.back) }
const onMiss = () => { props.run.errors++; breakCombo(); typer.st.errors++ }
const shotsDone = () => { st.shots = false; st.wait = Math.max(st.wait, S.backMs) }
const warning = computed(() => {
  if (st.over) return null
  if (st.warn > 0) return { id: props.powers[st.cast], left: st.warn / B.warnMs, secs: secs(st.warn) }
  return result.value
})
useFrame((now, dt) => {
  if (props.paused) return
  if (st.hitMs > 0) st.hitMs -= dt
  if (!st.started || st.over || st.shots) return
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
const end = computed(() => { if (!st.over) return ''; return st.won ? 'won' : 'lost' })
const zone = biomeOf(props.run) + 1
const fighter = fighterOf(props.kind, zone)
const foeName = computed(() => (boss ? t('bosses')[zone - 1] : t(mini ? 'n_mini' : 'enemy')))

/* la ardua junta dos frases: se muestra solo la que se está escribiendo */
const starts = [0, ...props.tokens.flatMap((w, i) => (props.kind === 'hard' && w.endsWith('.') && i < props.tokens.length - 1 ? [i + 1] : []))]
const sep = mini ? '\u00a0· ' : ' '
const phrase = computed(() => {
  const n = starts.findLastIndex(s => s <= current.value.i)
  const at = current.value.i
  const join = (from, to = count.value) => tokens.slice(from, to).filter((_, i) => !blocks[from + i]).join(sep) // los bloques no son parte de la frase
  /* en móvil va en una línea, con una sola palabra antes: así la que se escribe siempre se ve */
  const from = narrow.value ? Math.max(starts[n], at - 1) : starts[n]
  return { n, before: join(from, at), now: blocks[at] ? '' : st.ink > 0 ? current.value.text.replace(/./gu, (c, i) => (i > current.value.pos ? '•' : c)) : current.value.text, after: join(at + 1, starts[n + 1]) }
})
/* a la derecha del nombre del enemigo; el boss lleva ahí el combo */
const label = computed(() => {
  switch (props.kind) {
    case 'hard': return t('phraseOf', { n: phrase.value.n + 1, total: starts.length })
    case 'mini': return t('wordOf', { n: current.value.i + 1, total: count.value })
    default: return t('zones')[zone - 1]
  }
})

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
/* fila de botones en móvil: cada ayuda conserva su sitio aunque se gaste, para no tocar otra por error */
const kit = props.run.helpers.map(h => h.id)
const buttons = computed(() => [pocket.value, ...kit.map(id => ({ id, uses: 0, active: id === 'shield' && st.shield > 0, ...slots.value.find(h => h.id === id) }))])
const shortDesc = id => t(`hs_${boss && ['skip', 'mist'].includes(id) ? `${id}Boss` : id}`)

/* ventaja, en letras: solo se enseña en la carrera contra el boss */
const gap = computed(() => {
  const n = Math.round((mine.value - foe.value) * total), far = Math.abs(n)
  if (!n) return t('gapEven')
  return t(`${n > 0 ? 'gapMe' : 'gapFoe'}${far === 1 ? '1' : ''}`, { n: far })
})
/* contra el boss, los avisos hablan de avanzar y no de cargar un ataque */
const tk = (key, vars) => t(boss ? `${key}Boss` : key, vars)

const release = () => { bad.value = null; typer.release() }
const secs = ms => Math.max(0, ms / 1000).toFixed(1).replace('.', settings.lang === 'es' ? ',' : '.')
const quote = c => (/[\p{L}\p{N}]/u.test(c) ? c : `"${c}"`)
/* aviso bajo la palabra: { a: en negrita, b, tone }. mini: lo que cambia en móvil, donde cabe una línea */
const status = computed(() => {
  if (st.over) return {} // lo dice el título en teclas
  if (bad.value) {
    const { typed, need, by } = bad.value
    if (props.strict && !by && !walled(st.index)) return { a: t('strictMiss'), tone: 'bad' }
    return { a: t('missA', { bad: quote(typed), c: quote(need) }), b: by ? t(by) : tk('missB'), tone: 'bad', mini: by ? { a: '' } : { b: '' } }
  }
  if (st.hitMs > 0) return { a: t('comboA'), b: t('comboB', { n: ADVENTURE.combo.back }), tone: 'ok' }
  if (idle.value) return { b: tk('mistNo') }
  if (st.guard > 0) return { a: t('guardA', { n: secs(st.guard) }), b: t('guardB'), tone: 'good', live: true }
  if (blocks[current.value.i]) return { a: t('blockA'), b: t(walled(current.value.i) ? 'wallNote' : 'blockB'), tone: 'good' }
  if (st.ink > 0) return { a: t('inkA', { n: secs(st.ink) }), b: t('inkB'), tone: 'bad', live: true }
  if (st.rush > 0) return { a: t('rushA', { n: secs(st.rush) }), b: t('rushB'), tone: 'bad', live: true, mini: { b: '' } }
  if (!st.started) return { a: t('startA', { c: quote(current.value.text[0]) }), b: t('startB'), mini: { b: '' } }
  if (st.ice > 0 && st.wait <= 0) return { a: t('iceA', { n: secs(st.ice) }), b: st.shield ? t('iceB') : '', tone: 'cold', live: true, mini: { b: '' } }
  if (st.shield) return { b: t('shieldOn') }
  if (st.wait > 0) return { b: tk(st.foe > 0 ? 'waitB' : 'waitA', { n: secs(st.wait) }), live: true }
  return props.strict ? { a: t('strictA'), b: t('strictB'), tone: 'bad', mini: { a: '', b: t('strictShort') } } : {}
})
const line = computed(() => (narrow.value ? { ...status.value, ...status.value.mini } : status.value))
</script>

<template>
  <div class="battle">
    <KeyCatcher tab @char="onChar" @power="useHelper" @release="release" @cycle="cycle" />
    <Landscape :zone="zone" :errors="fx.errors" :near="narrow" />
    <Teleport defer to="#foe-panel">
      <FoePanel :name="foeName" :life="1 - mine" :attack="foe" :gap="boss ? gap : ''"><Combo v-if="boss" :n="st.combo" :hit="st.hitMs > 0" /><span v-else>{{ label }}</span></FoePanel>
    </Teleport>
    <Shooter v-if="st.shots" :run="run" :foe="fighter" :shield="st.shield > 0" :hits="st.hits" :paused="paused" @hit="onHit" @down="onDown" @miss="onMiss" @done="shotsDone" />
    <BossRace
      v-if="boss" v-show="!st.shots" :hero="run.hero" :foe="fighter" :name="foeName" :mine="mine" :theirs="foe" :marks="B.at" :hits="fx.hits" :errors="fx.errors" :combos="st.hits"
      :shield="st.shield > 0 || st.guard > 0" :frozen="st.ice > 0 && st.wait <= 0" :running="st.started && st.wait <= 0" :rush="st.rush > 0" :casting="!!warning && !warning.blocked" :end="end"
    >
      <BossWarning v-if="warning" v-bind="warning" />
    </BossRace>
    <Duel v-else :hero="run.hero" :foe="fighter" :attack="foe" v-bind="fx" :shield="st.shield > 0 || st.guard > 0" :frozen="st.ice > 0 && st.wait <= 0" :end="end" />
    <div v-show="!st.shots" class="tray">
      <KeyTitle v-if="end" class="result" :text="t(end)" :look="st.won ? 'win' : 'fall'" :max="narrow ? 36 : 68" :level="2" />
      <div v-else-if="blocks[current.i]" :key="current.i" class="wall"><ColorBlock :text="blocks[current.i].text" :bg="blocks[current.i].bg" :ink="blocks[current.i].ink" :pos="current.pos" :bad="!!bad" :shake="typer.st.shake - born" /></div>
      <KeyWord v-else :key="current.i" fx :text="current.text" :pos="current.pos" :bad="!!bad" :inked="st.ink > 0" :strict="strict" :shake="typer.st.shake - born" />
      <p class="text" :class="{ small: strict }"><span class="past">{{ phrase.before }}</span>{{ phrase.before && sep }}<span class="now">{{ phrase.now }}</span>{{ phrase.after && sep }}{{ phrase.after }}</p>
      <!-- los segundos que corren no se anuncian: cambian diez veces por segundo -->
      <p class="note" :role="line.live ? undefined : 'status'"><b v-if="line.a" :class="line.tone">{{ line.a }}</b> {{ line.b }}</p>
    </div>
    <div v-if="narrow" v-show="!st.shots" class="powers">
      <PowerButton v-for="b in buttons" :id="b.id" :key="b.id" :uses="b.uses" :selected="b.selected" :active="b.active" :desc="shortDesc(b.id)" :small="buttons.length > 3" @fire="fire(b.id)" />
    </div>
    <div v-else v-show="!st.shots" class="hud belt">
      <HelperCard v-bind="pocket" :desc="shortDesc(pocket.id)" hero />
      <HelperCard v-for="(h, i) in slots" :id="h.id" :key="h.id || i" :uses="h.uses" :desc="h.id && shortDesc(h.id)" :selected="h.selected" :active="h.active" />
      <p class="tips"><span><b>{{ t('fireKey') }}</b> {{ t('beltFire') }}</span><span><b class="tab">Tab</b> {{ t('beltTab') }}</span></p>
      <p v-if="helper" class="fire"><b>{{ t('fireKey') }}:</b> {{ shortDesc(helper.id) }}</p>
    </div>
  </div>
</template>

<style scoped>
.battle { display: flex; flex: 1; flex-direction: column; align-items: center; gap: 14px; padding: 0 24px 26px; line-height: 1.4; }
.battle > .duel, .battle > .track, .battle > .shooter { width: 100%; }
/* bandeja de la palabra */
.tray { --key-max: 80px; position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; width: min(920px, 100%); padding: 18px 28px 12px; border-radius: 30px; background: var(--tray-face); box-shadow: var(--tray-shadow); }
.wall, .result { display: grid; place-items: center; height: calc(var(--key-max) * var(--scale) * 1.4); }
.wall { font-size: calc(var(--key-max) * .62 * var(--scale)); }
.text { max-width: 940px; margin: 0; font-size: calc(23px * var(--scale)); line-height: 1.5; text-align: center; text-wrap: balance; }
.text.small { font-size: var(--text-l); }
.past { color: #8fb0b4; }
.now { color: var(--accent); font-weight: 700; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 6px; }
.note { min-height: 1.45em; margin: 0; color: var(--soft); font-size: calc(17px * var(--scale)); text-align: center; }
.note b { color: var(--ink); font-weight: 650; }
.note .bad { color: #ffa898; }
.note .cold { color: var(--ice); }
.note .good { color: var(--accent); }
.note .ok { color: var(--ok); }
/* cinturón */
.belt { position: relative; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; width: min(1060px, 100%); margin-top: 8px; padding: 7px; }
.tips { flex: none; display: grid; gap: 2px; margin: 0; padding: 0 18px 0 10px; color: var(--soft); font-size: var(--text-s); }
.tips b, .fire b { color: var(--accent); }
.tips .tab { color: var(--ink); }
.fire { display: none; }
/* portátiles bajos: se aprieta todo para que el duelo siga a la vista */
@media (min-width: 601px) and (max-height: 740px) {
  .battle { gap: 10px; padding-bottom: 18px; }
  .tray { --key-max: 60px; gap: 6px; padding: 12px 28px 10px; }
}
@media (max-width: 960px) {
  .tips { display: none; }
  .fire { display: block; flex: 1 0 100%; margin: 2px 0 4px; color: var(--soft); font-size: var(--text-s); text-align: center; }
}
/* móvil: con el teclado abierto todo cabe en el alto libre (Adventure.vue) y solo la escena se encoge */
@media (max-width: 600px) {
  .battle { gap: 9px; min-height: 0; padding: 0 12px 14px; }
  .tray { flex: none; gap: 5px; padding: 8px 10px 9px; border-radius: 20px; box-shadow: inset 0 2px 0 #5c95a0, 0 6px 0 #06151a; }
  .text, .text.small { width: 100%; padding-bottom: 4px; overflow: hidden; font-size: calc(16px * var(--scale)); line-height: 1.35; text-overflow: ellipsis; white-space: nowrap; }
  /* la tecla no crece con el tamaño del texto: el ancho ya la limita */
  .tray :deep(.fit) { --key-top: 42px; }
  .wall, .result { height: 59px; }
  .wall { font-size: 26px; }
  .now { text-decoration-thickness: 2px; text-underline-offset: 4px; }
  /* alto fijo: si cambiara, movería la palabra */
  .note { height: 1.35em; min-height: 0; font-size: calc(14px * var(--scale)); line-height: 1.35; }
  html:is(.text-big, .text-huge) .note { height: 2.7em; font-size: 16px; }
  .powers { position: relative; display: flex; flex: none; gap: 9px; width: 100%; padding-bottom: 5px; }
}
</style>
