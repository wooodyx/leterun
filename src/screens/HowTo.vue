<script setup>
/* Cuatro pasos para practicar los controles con el mismo motor del juego */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { DOUBLE_MS } from '../domain/balance.js'
import { createTyper } from '../engine/typing.js'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from '../components/ChoiceBoard.vue'
import Icon from '../components/Icon.vue'
import KeyCatcher from '../components/KeyCatcher.vue'
import KeyWord from '../components/KeyWord.vue'
import Landscape from '../components/Landscape.vue'
import Picture from '../components/Picture.vue'
import WordGrid from '../components/WordGrid.vue'

const emit = defineEmits(['exit', 'go'])
const props = defineProps({ saved: { type: Object, default: null } })
useEscape(() => emit('exit'))

const es = settings.lang === 'es'
const WORDS = es ? [['camino'], ['jardín'], [], ['luna', 'río']] : [['travel'], ['garden'], [], ['moon', 'river']]
const step = ref(0) // 0 a 3; 4 es el final
const bad = ref(null) // { typed, need }
const typed1 = ref(false) // primer espacio
const fired = ref(false)
const dropped = ref(false) // ya soltó una palabra en el paso 4
const missed = ref(false)
const typer = createTyper({
  onWord: () => {
    bad.value = null
    /* sin haber fallado ninguna letra, el paso 2 se repite; sin haber soltado una palabra, el 4 también */
    if ((step.value === 1 && !missed.value) || (step.value === 3 && !dropped.value)) return load()
    next()
  },
})
const load = () => typer.setWords(WORDS[step.value].map((text, i) => ({ id: `${step.value}-${i}-${performance.now()}`, text, born: typer.st.shake })))
let timer = 0
const next = () => {
  typer.st.blocked = true
  clearTimeout(timer)
  timer = setTimeout(() => { step.value++; typer.st.blocked = false; if (WORDS[step.value]) load() }, 500)
}
load()
const onChar = (c) => {
  if (typer.st.blocked || step.value === 2) return
  const w = typer.active() || typer.st.words[0], before = typer.st.shake
  const need = w.text[typer.st.pos]
  typer.type(c)
  const failed = typer.st.shake !== before
  if (failed) missed.value = true
  bad.value = failed ? { typed: c, need } : null
}
let wait = 0
const onSpace = () => {
  if (step.value !== 2 || fired.value) return
  typed1.value = true
  clearTimeout(wait)
  wait = setTimeout(() => { typed1.value = false }, DOUBLE_MS)
}
const onPower = () => {
  if (step.value !== 2 || fired.value) return
  clearTimeout(wait)
  fired.value = typed1.value = true
  next()
}
const onRelease = () => {
  if (step.value === 3 && typer.st.activeId != null) dropped.value = true
  bad.value = null
  typer.release()
}
onBeforeUnmount(() => { clearTimeout(timer); clearTimeout(wait) })

const steps = computed(() => [1, 2, 3, 4].map(n => ({ n, title: t(`how${n}`), state: n - 1 < step.value ? 'done' : n - 1 === step.value ? 'now' : 'later' })))
const word = computed(() => typer.st.words[0])
const text = computed(() => {
  switch (step.value) {
    case 0: return bad.value ? { a: t('missA', { bad: bad.value.typed, c: bad.value.need }), b: t(settings.omit === 'on' ? 'how2TipOff' : 'how2Tip') } : { a: t('how1A'), b: t('how1B') }
    case 1: return bad.value ? { a: t('missA', { bad: bad.value.typed, c: bad.value.need }), b: t(settings.omit === 'on' ? 'how2TipOff' : 'how2Tip') } : { a: t(missed.value ? 'how2C' : 'how2A'), b: t('how2B') }
    case 2: return { a: t(fired.value ? 'how3C' : typed1.value ? 'how3B' : 'how3A'), b: t('how3Tip') }
    case 3: return { a: t(dropped.value ? 'how4C' : typer.st.activeId == null ? 'how4A' : 'how4B'), b: t('how4Tip') }
    default: return { a: t('howEnd'), b: t('howEndD') }
  }
})
/* 1: diana · 2: enemigo y golpe · 3: con escudo · 4: contento */
const art = computed(() => { if (bad.value) return 'practica-2'; if (step.value === 2) return fired.value ? 'practica-3' : 'practica-1'; return step.value > 2 ? 'practica-4' : 'practica-1' })
/* con una partida guardada solo se ofrece volver, para no reemplazarla sin querer */
const options = computed(() => [
  ...(props.saved ? [] : [{ id: 'adventure', icon: 'adventure', title: t('adventure'), desc: t('howPlay'), word: es ? 'aventura' : 'adventure' }]),
  { id: 'home', icon: 'volver', title: t('home'), desc: t('homeD'), word: es ? 'inicio' : 'home' },
])
const choose = id => (id === 'home' ? emit('exit') : emit('go', id))
watch(step, () => { bad.value = null })
</script>

<template>
  <section class="page">
    <KeyCatcher v-if="step < 4" tab @char="onChar" @space="onSpace" @power="onPower" @release="onRelease" />
    <Landscape :zone="6" :dim=".45" />
    <header class="page-bar"><button type="button" class="hud" @click="emit('exit')">{{ t(step < 4 ? 'skip' : 'goBack') }} <kbd>Esc</kbd></button><div class="heading"><h1>{{ t('help') }}</h1></div></header>
    <ol>
      <li v-for="s in steps" :key="s.n" :class="s.state" :aria-current="s.state === 'now' ? 'step' : undefined">
        <span class="num"><Icon v-if="s.state === 'done'" name="ok" on-key :size="24" /><template v-else>{{ s.n }}</template></span><b>{{ s.title }}</b>
      </li>
    </ol>
    <div class="scene"><Picture :name="art" hero="lete" preserveAspectRatio="xMidYMax meet" /></div>
    <main v-if="step < 4">
      <KeyWord v-if="step < 2 && word" :key="word.id" class="big" :text="word.text" :pos="typer.st.activeId == null ? 0 : typer.st.pos" :bad="!!bad" :shake="typer.st.shake - word.born" />
      <div v-else-if="step === 2" class="spaces" aria-hidden="true">
        <span :class="{ down: typed1 }">{{ t('spaceKey') }}</span><span :class="{ down: fired, wait: !typed1 }">{{ t('spaceKey') }}</span>
      </div>
      <div v-else class="pair"><WordGrid :typer="typer" /></div>
    </main>
    <div class="say" role="status"><p class="a">{{ text.a }}</p><p>{{ text.b }}</p></div>
    <ChoiceBoard v-if="step > 3" :options="options" @pick="choose" />
  </section>
</template>

<style scoped>
ol { display: flex; flex-wrap: wrap; gap: 18px; margin: 0; padding: 0; list-style: none; }
li { display: flex; flex: 1 1 200px; align-items: center; gap: 14px; padding: 12px 16px 14px; border-radius: 18px; background: var(--panel-face); box-shadow: var(--panel-shadow); font-size: calc(17px * var(--scale)); line-height: 1.25; }
.now { background: var(--on-face); box-shadow: var(--on-shadow); }
.num { display: grid; place-items: center; flex: none; width: 42px; height: 44px; border-radius: 11px; background: var(--key-face); color: var(--key-ink); box-shadow: inset 0 2px 0 #fff, 0 5px 0 var(--key-side), 0 8px 0 var(--key-low); font: 700 24px/1 var(--mono); }
:is(.now, .done) .num { background: var(--next-face); box-shadow: inset 0 2px 0 #fff8dc, 0 5px 0 var(--next-side), 0 8px 0 var(--next-low); }
main { display: grid; place-items: center; align-self: center; width: min(860px, 100%); min-height: 156px; padding: 20px 28px 30px; border-radius: 30px; background: var(--tray-face); box-shadow: var(--tray-shadow); }
.big { --key-max: 78px; }
.pair { width: 100%; }
.spaces { display: flex; justify-content: center; gap: 18px; width: 100%; }
.spaces span { display: grid; place-items: center; flex: 0 1 260px; height: 64px; border-radius: 14px; background: var(--next-face); color: var(--key-ink); box-shadow: inset 0 3px 0 #fff8dc, 0 9px 0 var(--next-side), 0 12px 0 var(--next-low); font: 600 calc(18px * var(--scale)) var(--mono); }
.spaces .wait { background: var(--key-face); box-shadow: inset 0 3px 0 #fff, 0 9px 0 var(--key-side), 0 12px 0 var(--key-low); }
.spaces .down { background: var(--down-face); color: #7fa3a8; box-shadow: inset 0 5px 9px rgb(2 9 13 / .7), inset 0 0 0 2px #0a1d24, 0 2px 0 #3a6873; transform: translateY(10px); }
.say { min-height: 6.4em; margin-top: 6px; text-align: center; text-shadow: var(--lift); }
.say p { max-width: 640px; margin: 8px auto 0; font-size: calc(18px * var(--scale)); }
.say .a { margin-top: 0; font: 700 calc(30px * var(--scale))/1.2 var(--mono); }
@media (max-height: 740px) { .page { gap: 12px; } .scene { min-height: 130px; } main { min-height: 124px; padding: 10px 28px 20px; } .big { --key-max: 60px; } .say .a { font-size: 24px; } }
@media (max-width: 860px) {
  ol { flex-wrap: nowrap; justify-content: center; gap: 12px; }
  li { flex: 0 1 auto; padding: 8px 12px 12px; }
  li b { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
}
@media (max-width: 600px) { main { padding: 14px 12px 24px; } .say .a { font-size: calc(23px * var(--scale)); } .say p { font-size: var(--text-m); } }
</style>
