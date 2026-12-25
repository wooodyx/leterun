<script setup>
import { computed, reactive, ref } from 'vue'
import { ADVENTURE as A, HELPERS, RELICS } from '../domain/balance.js'
import { addHelper, addRelic, battleTokens, canAdd, earn, enemyFor, enter, heal, newRun, nextZone, offerRelics, priceOf, rngFor } from '../domain/run.js'
import { pick } from '../engine/rng.js'
import { saveRun, settings } from '../settings.js'
import { t } from '../i18n.js'
import Battle from '../components/Battle.vue'
import ChoiceBoard from '../components/ChoiceBoard.vue'
import RunMap from '../components/RunMap.vue'
import Timed from '../components/Timed.vue'

const props = defineProps({ saved: { type: Object, default: null } })
const emit = defineEmits(['exit'])

const create = () => newRun({ seed: String(Date.now()), lang: settings.lang, level: settings.level })
const run = ref(props.saved || create())
/* stage.kind: map · battle · timed · shop · night · event · relic · note · end */
const stage = reactive({ kind: 'map', n: 0, data: null })
const show = (kind, data = null) => { Object.assign(stage, { kind, data, n: stage.n + 1 }) }

/* la partida se guarda solo en el mapa: al cerrar en mitad de un nodo se retoma antes de él */
const toMap = () => { saveRun(run.value); show('map') }
const note = (title, desc, after, icon = '➜') => show('note', { title, desc, after, icon })
const end = (won) => {
  saveRun(null)
  const r = run.value
  show('end', { title: t(won ? 'win' : 'over'), desc: t(won ? 'winD' : 'overD', { zone: r.zone + 1, words: r.words, errors: r.errors }) })
}
const relicOffer = (after) => {
  const ids = offerRelics(run.value, 3, rngFor(run.value, 'relic'))
  if (ids.length) show('relic', { ids, after })
  else after()
}
const fight = (kind, extra = {}) => show('battle', {
  kind, tokens: battleTokens(run.value, kind, rngFor(run.value, `fight-${stage.n}`)), enemy: enemyFor(run.value, kind),
  strict: kind === 'mini' || kind === 'boss', ...extra,
})
const open = (node) => {
  enter(run.value, node)
  switch (node.kind) {
    case 'timed': case 'shop': case 'night': return show(node.kind)
    case 'event': return show('event', makeEvent())
    default: return fight(node.kind)
  }
}

const afterZone = () => (nextZone(run.value) ? toMap() : end(true))
const battleDone = ({ won, errors }) => {
  const r = run.value, { kind, duel } = stage.data
  if (!won) {
    if (duel) return note(t('lost'), t('lostSafe'), toMap)
    r.lives--
    if (r.lives <= 0) return end(false)
    const text = t('lostD', { n: r.lives })
    return kind === 'boss' ? note(t('lost'), `${text} ${t('bossRetry')}`, () => fight('boss')) : note(t('lost'), text, toMap)
  }
  const n = earn(r, A.coins[kind] + (errors ? 0 : A.coins.perfect))
  const desc = t(errors ? 'wonD' : 'perfectD', { n })
  if (kind === 'boss') {
    heal(r)
    return note(t('zoneClear'), desc, () => (r.zone + 1 < A.zones ? relicOffer(afterZone) : afterZone()))
  }
  note(t('won'), desc, kind === 'mini' || duel ? () => relicOffer(toMap) : toMap)
}
const timedDone = ({ words, letters }) => {
  const n = earn(run.value, Math.floor(letters / A.lettersPerCoin))
  note(t('timeUp'), t('timedD', { words, n }), toMap)
}

const helperOption = (id, tag) => ({ icon: HELPERS[id].icon, title: t(`h_${id}`), desc: t(`h_${id}_d`), tag })
const makeEvent = () => {
  const r = run.value, rng = rngFor(r, 'event')
  const kinds = ['chest', 'gift', 'duel', ...(r.lives > 1 ? ['pact'] : [])]
  return { kind: pick(kinds, rng), helper: pick(Object.keys(HELPERS).filter(id => canAdd(r, id)), rng) }
}
const no = () => ({ id: 'no', title: t('e_no'), desc: t('e_noD') })
/* cada opción lleva su acción en `run` */
const board = computed(() => {
  const r = run.value, d = stage.data
  switch (stage.kind) {
    case 'note': return { title: d.title, desc: d.desc, options: [{ id: 'next', icon: d.icon, title: t('next'), desc: '', run: d.after }] }
    case 'end': return { title: d.title, desc: d.desc, options: [
      { id: 'again', icon: '↻', title: t('again'), desc: '', run: () => { run.value = create(); toMap() } },
      { id: 'home', icon: '⌂', title: t('home'), desc: '', len: 'm', run: () => emit('exit') }] }
    case 'relic': return { title: t('chooseRelic'), options: d.ids.map(id => ({ id, icon: RELICS[id].icon, title: t(`r_${id}`), desc: t(`r_${id}_d`), len: 'm', run: () => { addRelic(r, id); d.after() } })) }
    case 'shop': {
      const relic = offerRelics(r, 1, rngFor(r, 'shop'))[0]
      const relicPrice = priceOf(r, A.relicPrice)
      return { title: t('n_shop'), options: [
        ...Object.keys(HELPERS).map((id) => {
          const price = priceOf(r, HELPERS[id].price)
          return { id, ...helperOption(id, `${price} ●`), len: 'm', disabled: r.coins < price || !canAdd(r, id), run: () => { r.coins -= price; addHelper(r, id) } }
        }),
        ...(relic && !d?.sold ? [{ id: 'relic', icon: RELICS[relic].icon, title: t(`r_${relic}`), desc: t(`r_${relic}_d`), tag: `${relicPrice} ●`, len: 'l', disabled: r.coins < relicPrice, run: () => { r.coins -= relicPrice; addRelic(r, relic); stage.data = { sold: true } } }] : []),
        { id: 'leave', icon: '➜', title: t('shopLeave'), desc: t('shopLeaveD'), run: toMap }] }
    }
    case 'night': return { title: t('n_night'), options: [
      { id: 'heal', icon: '❤', title: t('nightHeal'), desc: t('nightHealD'), len: 'm', disabled: r.lives >= r.maxLives, run: () => { heal(r); toMap() } },
      ...r.helpers.map(h => ({ id: h.id, icon: HELPERS[h.id].icon, title: t('nightUp', { name: t(`h_${h.id}`) }), desc: h.id === 'letter' ? t('nightUpD', { n: 3 }) : `+${t('use1')}`, len: 'm', run: () => { h.uses += h.id === 'letter' ? 3 : 1; toMap() } })),
      { id: 'leave', icon: '➜', title: t('nightLeave'), desc: t('nightLeaveD'), run: toMap }] }
    case 'event': switch (d.kind) {
      case 'chest': return { title: t('e_chest'), options: [{ id: 'yes', icon: '🎁', title: t('e_chest_a'), desc: t('e_chest_d', { n: A.coins.chest }), len: 'm', run: () => { earn(r, A.coins.chest); toMap() } }] }
      case 'gift': return { title: t('e_gift'), options: [
        { id: 'yes', ...helperOption(d.helper), title: `${t('e_gift_a')}: ${t(`h_${d.helper}`)}`, len: 'm', run: () => { addHelper(r, d.helper); toMap() } },
        { id: 'coins', icon: '●', title: t('e_gift_b'), desc: `+${A.coins.gift}`, run: () => { earn(r, A.coins.gift); toMap() } }] }
      case 'pact': return { title: t('e_pact'), options: [
        { id: 'yes', icon: '🩸', title: t('e_pact_a'), desc: t('e_pact_d'), len: 'l', run: () => { r.lives--; relicOffer(toMap) } }, { ...no(), run: toMap }] }
      default: return { title: t('e_duel'), options: [
        { id: 'yes', icon: '⚔', title: t('e_duel_a'), desc: t('e_duel_d'), len: 'l', run: () => fight('hard', { duel: true }) }, { ...no(), run: toMap }] }
    }
    // fallthrough
    default: return null
  }
})
const choose = id => board.value.options.find(o => o.id === id)?.run()
const icons = computed(() => run.value.relics.map(id => ({ id, icon: RELICS[id].icon, title: `${t(`r_${id}`)}: ${t(`r_${id}_d`)}` })))
</script>

<template>
  <section class="screen">
    <header class="hud">
      <button type="button" class="quiet" @click="emit('exit')">{{ t('back') }}</button>
      <span class="hud-title">{{ t('zones')[run.zone] }} <small>{{ t('zone', { n: run.zone + 1 }) }}</small></span>
      <span v-if="icons.length" class="relics" :aria-label="t('relics')"><span v-for="i in icons" :key="i.id" :title="i.title">{{ i.icon }}</span></span>
      <span class="stat" :aria-label="`${t('lives')}: ${run.lives}`"><i v-for="n in run.maxLives" :key="n" class="life" :class="{ gone: n > run.lives }" /></span>
      <span class="stat coins" :aria-label="t('coins')">{{ run.coins }} ●</span>
    </header>
    <RunMap v-if="stage.kind === 'map'" :run="run" @enter="open" />
    <Battle v-else-if="stage.kind === 'battle'" :key="stage.n" :run="run" :tokens="stage.data.tokens" :enemy="stage.data.enemy" :strict="stage.data.strict" :boss="stage.data.kind === 'boss'" @done="battleDone" />
    <Timed v-else-if="stage.kind === 'timed'" :key="stage.n" :run="run" @done="timedDone" />
    <div v-else-if="board" :key="stage.n" class="panel">
      <h2>{{ board.title }}</h2>
      <p v-if="board.desc" class="lead">{{ board.desc }}</p>
      <ChoiceBoard :options="board.options" @pick="choose" />
    </div>
  </section>
</template>
