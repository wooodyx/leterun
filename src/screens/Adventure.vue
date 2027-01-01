<script setup>
import { computed, provide, reactive, ref, watch } from 'vue'
import { ADVENTURE as A, HELPERS } from '../domain/balance.js'
import { levelOf, openBiomes } from '../domain/progress.js'
import { addBlocks, addHelper, addRelic, atExit, battleTokens, bossPowers, canAdd, earn, enemyFor, enter, has, heal, isSolo, landOf, newRun, nextZone, offerRelics, priceOf, rngFor, slotsOf, upgrade, xpOf } from '../domain/run.js'
import { pick } from '../engine/rng.js'
import { play } from '../engine/sound.js'
import { useAlt } from '../engine/useAlt.js'
import { useEscape } from '../engine/useEscape.js'
import { progress, saveRun, settings } from '../settings.js'
import { topicOf } from '../domain/topics.js'
import { t } from '../i18n.js'
import { placeName } from '../names.js'
import Backpack from '../components/Backpack.vue'
import Battle from '../components/Battle.vue'
import Biomes from '../components/Biomes.vue'
import Heroes from '../components/Heroes.vue'
import Notice from '../components/Notice.vue'
import Pause from '../components/Pause.vue'
import Place from '../components/Place.vue'
import RelicModal from '../components/RelicModal.vue'
import RunEnd from '../components/RunEnd.vue'
import RunMap from '../components/RunMap.vue'
import Timed from '../components/Timed.vue'
import Topics from '../components/Topics.vue'
import TopBar from '../components/TopBar.vue'
import Wall from '../components/Wall.vue'
import Settings from './Settings.vue'

const props = defineProps({ saved: { type: Object, default: null }, group: { type: String, default: '' } }) // group: sección de temas de una partida nueva
const emit = defineEmits(['exit'])

const create = (hero, to) => newRun({ seed: String(Date.now()), lang: settings.lang, level: settings.level, hero, ...to, open: openBiomes(progress.xp) })
const run = ref(upgrade(props.saved) || create())
/* sección de la que se juega: al repetir se vuelve a ella */
const group = props.saved ? topicOf(run.value.topic)?.group : props.group
provide('hero', computed(() => run.value.hero))
/* stage.kind: hero · route (biomas o temas) · map · battle · timed · blocks · shop · night · event · relic · note · end */
const stage = reactive({ kind: props.saved ? 'map' : 'hero', n: 0, data: null })
const show = (kind, data = null) => Object.assign(stage, { kind, data, n: stage.n + 1 })

/* la partida se guarda solo en el mapa: al cerrar en mitad de un nodo se retoma antes de él */
const toMap = () => { saveRun(run.value); show('map') }
/* la partida anterior se reemplaza aquí, no antes: volver sin elegir la conserva */
/* to: { biome } o { topic } */
const begin = (to) => { run.value = create(stage.data.hero, to); toMap() }
const note = (data, after) => show('note', { ...data, after })
const end = (won) => {
  saveRun(null)
  const { zone, words, errors } = run.value
  show('end', { won, zone, run: run.value, zones: run.value.biomes.length, words, errors })
}
const relicOffer = (after) => {
  const ids = offerRelics(run.value, 3, rngFor(run.value, 'relic'))
  if (ids.length) show('relic', { ids, after })
  else after()
}
const fight = (kind, extra = {}) => {
  const rng = rngFor(run.value, `fight-${stage.n}`)
  show('battle', {
    kind, ...addBlocks(run.value, kind, battleTokens(run.value, kind, rng), rng), enemy: enemyFor(run.value, kind),
    strict: kind === 'mini' || kind === 'boss', powers: kind === 'boss' ? bossPowers(rng) : [], ...extra,
  })
}
const open = (node) => {
  enter(run.value, node)
  switch (node.kind) {
    case 'timed': case 'blocks': case 'shop': case 'night': return show(node.kind)
    case 'event': return show('event', makeEvent())
    default: return fight(node.kind)
  }
}

/* la experiencia se suma a la vez que se guarda el avance: recargar no la repite */
const zoneWon = (xp, more) => {
  const before = levelOf(progress.xp)
  progress.xp += xp
  const level = levelOf(progress.xp), next = more ? toMap : () => end(true)
  saveRun(more ? run.value : null)
  if (level === before) return next()
  const biome = openBiomes(progress.xp) - 1
  note({ biome, look: 'win', title: t('newBiome'), text: t('newBiomeD', { n: level, name: t('zones')[biome] }) }, next)
}
/* se avanza antes de ofrecer la reliquia, para que detrás se vea el mapa que viene; todavía sin guardar */
const afterBoss = () => {
  const xp = xpOf(run.value)
  if (nextZone(run.value)) relicOffer(() => zoneWon(xp, true))
  else zoneWon(xp, false)
}
/* después de una batalla que no es del boss. Si era la salida de un mapa intermedio, se pasa al siguiente */
const onward = (relic) => {
  const go = relic ? relicOffer : fn => fn()
  if (!atExit(run.value)) return go(toMap)
  const xp = xpOf(run.value), text = `${t('roundDone', { n: run.value.zone + 1, total: run.value.biomes.length })} ${t('xpUp', { n: xp })}`
  play('completo')
  note({ art: 'ronda', look: 'win', foe: relic ? 'mini' : 'battle', title: t('roundClear'), text }, () => { nextZone(run.value); go(() => zoneWon(xp, true)) })
}
/* gana monedas y suena: todo lo que da dinero salvo el boss, que ya tiene el sonido de mapa completado */
const gain = (coins) => {
  const got = earn(run.value, coins)
  if (got) play('oro')
  return got
}
const battleDone = ({ won, errors }) => {
  const r = run.value, { kind, duel } = stage.data
  if (!won) {
    play('perdiste')
    const lost = { art: 'derrota', look: 'fall', title: t('lost'), life: true, foe: kind }
    if (duel) return note({ ...lost, text: t('lostSafe') }, toMap)
    r.lives--
    if (r.lives <= 0) return end(false)
    return kind === 'boss' ? note({ ...lost, text: t('lostBoss') }, () => fight('boss')) : note({ ...lost, text: t('lostD') }, () => onward(false))
  }
  const prize = A.coins[kind] + (errors ? 0 : A.coins.perfect), coins = kind === 'boss' ? earn(r, prize) : gain(prize)
  const perfect = errors ? '' : t('perfect')
  if (kind === 'boss') {
    const before = r.lives
    heal(r)
    play('completo')
    const text = [t('zoneDone', { zone: placeName(r) }), r.lives > before ? t('lifeUp') : '', t('xpUp', { n: xpOf(r) }), perfect].filter(Boolean).join(' ')
    return note({ art: 'ronda', look: 'win', foe: kind, title: t('zoneClear'), text, life: true, coins }, afterBoss)
  }
  note({ art: 'victoria', look: 'win', title: t('won'), text: perfect, coins, foe: kind }, () => onward(kind === 'mini' || duel))
}
const timedDone = ({ words, letters }) => {
  const coins = gain(Math.floor(letters / A.lettersPerCoin))
  note({ art: 'practica-4', look: 'mix', title: t('timeUp'), text: t('timedD', { n: words }), coins }, toMap)
}

const wallDone = ({ broken }) => {
  const { count, coin, perfect } = A.wall, all = broken === count
  const coins = gain(broken * coin + (all ? perfect : 0))
  note({ art: 'cofre', look: 'mix', title: t(broken * 2 >= count ? 'wallEnd' : 'n_blocks'), text: [t('wallD', { n: broken, total: count }), all ? t('perfect') : ''].filter(Boolean).join(' '), coins }, toMap)
}

const usesText = n => (n === 1 ? t('use1') : t('uses', { n }))
const shopLine = r => `${t('shopD')} ${r.helpers.length ? t('shopHave', { n: r.helpers.length, max: slotsOf(r), list: r.helpers.map(h => `${t(`h_${h.id}`)} ×${h.uses}`).join(', ') }) : t('shopNone')}`
const helperOption = id => ({ icon: id, title: t(`h_${id}`), desc: t(`h_${id}_d`) })
/* precio y motivo por el que no se puede comprar */
const offer = (price, full = false) => {
  const lack = price - run.value.coins
  return { price, disabled: full || lack > 0, why: full ? t('whySlots', { n: slotsOf(run.value) }) : t(lack === 1 ? 'whyCoin' : 'whyCoins', { n: lack }) }
}
const makeEvent = () => {
  const r = run.value, rng = rngFor(r, 'event')
  const kinds = ['chest', 'gift', 'duel', ...(r.lives > 1 ? ['pact'] : [])]
  return { kind: pick(kinds, rng), helper: pick(Object.keys(HELPERS).filter(id => canAdd(r, id)), rng) }
}
const no = () => ({ id: 'no', icon: 'salir', title: t('e_no'), desc: t('e_noD') })
/* cada opción lleva su acción en `run` */
const board = computed(() => {
  const r = run.value, d = stage.data
  switch (stage.kind) {
    case 'relic': return { title: t('chooseRelic'), desc: t('chooseRelicD'), options: d.ids.map(id => ({ id, icon: id, title: t(`r_${id}`), desc: t(`r_${id}_d`), len: 'm', look: 'relic', run: () => { addRelic(r, id); d.after() } })) }
    case 'shop': {
      const relic = offerRelics(r, 1, rngFor(r, 'shop'))[0]
      const relicPrice = priceOf(r, A.relicPrice)
      return { title: t('n_shop'), desc: shopLine(r), options: [
        ...Object.keys(HELPERS).map((id) => {
          const price = priceOf(r, HELPERS[id].price)
          return { id, ...helperOption(id), desc: `${t(`h_${id}_d`)} ${usesText(HELPERS[id].uses + (has(r, 'bag') ? 1 : 0))}`, ...offer(price, !canAdd(r, id)), len: 'm', run: () => { r.coins -= price; addHelper(r, id) } }
        }),
        ...(relic && !d?.sold ? [{ id: 'relic', icon: relic, title: t(`r_${relic}`), desc: t(`r_${relic}_d`), ...offer(relicPrice), len: 'l', run: () => { r.coins -= relicPrice; addRelic(r, relic); stage.data = { sold: true } } }] : []),
        { id: 'leave', icon: 'salir', title: t('shopLeave'), desc: t('shopLeaveD'), run: toMap }] }
    }
    case 'night': return { title: t('n_night'), desc: t('nightD'), options: [
      { id: 'heal', icon: 'heart', title: t('nightHeal'), desc: t('nightHealD'), why: t('whyLives'), len: 'm', disabled: r.lives >= r.maxLives, run: () => { heal(r); toMap() } },
      ...r.helpers.map(h => ({ id: h.id, icon: h.id, title: t('nightUp', { name: t(`h_${h.id}`) }), desc: t('nightUpD', { a: h.uses, b: h.uses + (h.id === 'letter' ? 3 : 1) }), len: 'm', run: () => { h.uses += h.id === 'letter' ? 3 : 1; toMap() } })),
      { id: 'leave', icon: 'salir', title: t('nightLeave'), desc: t('nightLeaveD'), run: toMap }] }
    case 'event': switch (d.kind) {
      case 'chest': return { title: t('e_chest'), options: [{ id: 'yes', icon: 'coins', title: t('e_chest_a'), desc: t('e_chest_d'), price: `+${A.coins.chest}`, len: 'm', run: () => { gain(A.coins.chest); toMap() } }] }
      case 'gift': return { title: t('e_gift'), options: [
        { id: 'yes', ...helperOption(d.helper), title: `${t('e_gift_a')}: ${t(`h_${d.helper}`)}`, len: 'm', run: () => { addHelper(r, d.helper); toMap() } },
        { id: 'coins', icon: 'coins', title: t('e_gift_b'), desc: t('e_gift_bD'), price: `+${A.coins.gift}`, run: () => { gain(A.coins.gift); toMap() } }] }
      case 'pact': return { title: t('e_pact'), options: [
        { id: 'yes', icon: 'event', title: t('e_pact_a'), desc: t('e_pact_d'), len: 'l', run: () => { r.lives--; relicOffer(toMap) } }, { ...no(), run: toMap }] }
      default: return { title: t('e_duel'), options: [
        { id: 'yes', icon: 'battle', title: t('e_duel_a'), desc: t('e_duel_d'), len: 'l', run: () => fight('hard', { duel: true }) }, { ...no(), run: toMap }] }
    }
    // fallthrough
    default: return null
  }
})
const choose = id => board.value.options.find(o => o.id === id)?.run()
/* centro de la barra: los retos llevan ahí su nombre */
const place = computed(() => {
  const title = placeName(run.value), sub = isSolo(run.value) ? t('oneRound') : t('zone', { n: run.value.zone + 1, total: run.value.biomes.length })
  return ['timed', 'blocks'].includes(stage.kind) ? { title: t(`n_${stage.kind}`), sub: title } : { title, sub }
})
/* pantallas donde se escribe contra el tiempo */
const playing = computed(() => ['battle', 'timed', 'blocks'].includes(stage.kind))
const relics = computed(() => run.value.relics.map(id => ({ id, name: t(`r_${id}`), desc: t(`r_${id}_d`) })))
const ART = { shop: 'tienda', night: 'noche', chest: 'cofre', gift: 'viajero', pact: 'sombra', duel: 'duelista' }
const art = computed(() => ART[stage.kind === 'event' ? stage.data.kind : stage.kind])

/* ---------- encima del nodo: '' · bag (mochila) · pause · settings. El nodo sigue montado debajo, con el tiempo detenido ---------- */
const over = ref('')
let late = null // combate que terminó justo al pausar
const whenBack = fn => (...args) => { if (over.value) late = () => fn(...args); else fn(...args) }
const onBattle = whenBack(battleDone), onWall = whenBack(wallDone)
const pause = () => {
  if (stage.kind === 'hero') return emit('exit')
  if (stage.kind === 'route') return show('hero')
  if (stage.kind !== 'end') over.value = 'pause'
}
const resume = () => {
  over.value = ''
  late?.()
  late = null
}
useEscape(pause)
/* Alt abre y cierra la mochila mientras hay partida */
const bag = () => {
  if (['hero', 'route', 'end'].includes(stage.kind)) return
  if (over.value === 'bag') resume()
  else if (!over.value) over.value = 'bag'
}
useAlt(bag)
/* lo que se cambia en ajustes vale desde el próximo nodo */
watch(() => [settings.lang, settings.level], ([lang, level]) => {
  Object.assign(run.value, { lang, level })
  if (stage.kind === 'map') saveRun(run.value)
})
</script>

<template>
  <RunEnd v-if="stage.kind === 'end'" :data="stage.data" @again="show('hero')" @home="emit('exit')" />
  <Heroes v-else-if="stage.kind === 'hero'" @pick="show('route', { hero: $event })" @exit="emit('exit')" />
  <Topics v-else-if="stage.kind === 'route' && group" :group="group" @pick="begin({ topic: $event })" @exit="show('hero')" />
  <Biomes v-else-if="stage.kind === 'route'" @pick="begin({ biome: $event })" @exit="show('hero')" />
  <template v-else>
    <section class="adventure" :class="{ fight: playing }" :inert="!!over">
      <TopBar :hero="run.hero" :title="place.title" :sub="place.sub" :relics="relics" :lives="run.lives" :max-lives="run.maxLives" :coins="run.coins" :brief="playing && stage.kind !== 'battle'" @pause="pause" @bag="bag">
        <template v-if="stage.kind === 'battle'" #default><div id="foe-panel" /></template>
      </TopBar>
      <Battle v-if="stage.kind === 'battle'" :key="stage.n" :run="run" :kind="stage.data.kind" :tokens="stage.data.tokens" :blocks="stage.data.blocks" :powers="stage.data.powers" :enemy="stage.data.enemy" :strict="stage.data.strict" :paused="!!over" @done="onBattle" />
      <RunMap v-else-if="stage.kind === 'map'" :run="run" @enter="open" />
      <RelicModal v-else-if="stage.kind === 'relic'" :key="stage.n" :board="board" :run="run" @pick="choose" @pause="pause" />
      <Timed v-else-if="stage.kind === 'timed'" :key="stage.n" :run="run" :paused="!!over" @done="timedDone" />
      <Wall v-else-if="stage.kind === 'blocks'" :key="stage.n" :run="run" :paused="!!over" @done="onWall" />
      <Notice v-else-if="stage.kind === 'note'" :key="stage.n" :data="stage.data" :run="run" @next="stage.data.after()" />
      <Place v-else-if="board" :key="stage.n" :board="board" :zone="landOf(run)" :art="art" @pick="choose" />
    </section>
    <Backpack v-if="over === 'bag'" :run="run" @close="resume" />
    <div v-else-if="over" class="over">
      <Settings v-if="over === 'settings'" in-run @exit="over = 'pause'" />
      <Pause v-else :run="run" :on-map="stage.kind === 'map'" @resume="resume" @settings="over = 'settings'" @exit="emit('exit')" />
    </div>
  </template>
</template>

<style scoped>
.adventure { position: relative; overflow-x: clip; display: flex; flex-direction: column; min-height: 100vh; }
/* combate y retos en móvil: justo el alto que deja libre el teclado */
@media (max-width: 600px) {
  html[data-keys] .fight { position: fixed; inset: var(--off) 0 auto; height: var(--seen); min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
  .fight > :deep(.act) { gap: 9px; min-height: 0; padding: 0 12px 14px; }
}
/* teclado cerrado: sitio para el botón que lo abre */
@media (max-width: 600px) and (pointer: coarse) { html:not([data-keys]) .fight { padding-bottom: 78px; } }
.over { position: fixed; inset: 0; z-index: 10; overflow-y: auto; background: var(--bg); }
</style>
