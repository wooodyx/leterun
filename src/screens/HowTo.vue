<script setup>
/* Cuatro pasos para practicar los controles con el mismo motor del juego */
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { DOUBLE_MS } from '../domain/balance.js'
import { createTyper } from '../engine/typing.js'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import Ball from '../components/Ball.vue'
import ChoiceBoard from '../components/ChoiceBoard.vue'
import KeyCatcher from '../components/KeyCatcher.vue'
import KeyWord from '../components/KeyWord.vue'
import WordGrid from '../components/WordGrid.vue'
import { CHARS } from '../icons.js'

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

const steps = computed(() => [1, 2, 3, 4].map(n => ({ n, title: t(`how${n}`), desc: t(`how${n}D`), state: n - 1 < step.value ? 'done' : n - 1 === step.value ? 'now' : 'later' })))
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
const face = computed(() => { if (bad.value) return 'susto'; return step.value > 3 ? 'feliz' : 'ok' })
/* con una partida guardada solo se ofrece volver, para no reemplazarla sin querer */
const options = computed(() => [
  ...(props.saved ? [] : [{ id: 'adventure', icon: 'adventure', title: t('adventure'), desc: t('howPlay'), word: es ? 'aventura' : 'adventure', look: 'row' }]),
  { id: 'home', icon: 'volver', title: t('home'), desc: t('homeD'), word: es ? 'inicio' : 'home', look: 'row' },
])
const choose = id => (id === 'home' ? emit('exit') : emit('go', id))
watch(step, () => { bad.value = null })
</script>

<template>
  <section class="how">
    <KeyCatcher v-if="step < 4" tab @char="onChar" @space="onSpace" @power="onPower" @release="onRelease" />
    <header><button type="button" @click="emit('exit')">{{ t(step < 4 ? 'skip' : 'goBack') }} <kbd>Esc</kbd></button><h1>{{ t('help') }}</h1></header>
    <main>
      <ol>
        <li v-for="s in steps" :key="s.n" :class="s.state" :aria-current="s.state === 'now' ? 'step' : undefined">
          <span class="num">{{ s.state === 'done' ? '✓' : s.n }}</span><span class="txt"><b>{{ s.title }}</b>{{ s.desc }}</span>
        </li>
      </ol>
      <div class="stage">
        <div class="cast">
          <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
          <svg v-if="face === 'susto'" class="fright" aria-hidden="true" viewBox="-26 -26 52 54" v-html="CHARS['jugador-susto']" />
          <span v-else class="spot"><Ball :face="face" :shield="fired && step === 2" :size="2" /></span>
          <span v-if="step === 2" class="spot"><Ball char="enemigo-zona-1" :size="1.6" /></span>
        </div>
        <KeyWord v-if="step < 2 && word" :key="word.id" class="big" :text="word.text" :pos="typer.st.activeId == null ? 0 : typer.st.pos" :bad="!!bad" :shake="typer.st.shake - word.born" />
        <div v-else-if="step === 2" class="spaces" aria-hidden="true">
          <span :class="{ down: typed1 }">{{ t('spaceKey') }}</span><span :class="{ down: fired, wait: !typed1 }">{{ t('spaceKey') }}</span>
        </div>
        <div v-else-if="step === 3" class="pair"><WordGrid :typer="typer" /></div>
        <div role="status"><p class="a">{{ text.a }}</p><p class="b">{{ text.b }}</p></div>
        <ChoiceBoard v-if="step > 3" class="end" :options="options" @pick="choose" />
      </div>
    </main>
  </section>
</template>

<style scoped>
.how { display: flex; flex-direction: column; min-height: 100vh; line-height: 1.4; }
header { display: flex; align-items: center; gap: 20px; padding: 14px 32px; }
header button { min-height: 44px; }
h1 { margin: 0; font-size: 24px; }
main { display: flex; flex: 1; }
ol { flex: 0 1 370px; display: flex; flex-direction: column; justify-content: center; gap: 38px; margin: 0; padding: 32px; list-style: none; }
li { display: flex; align-items: center; gap: 16px; }
.txt { color: var(--dim); font-size: calc(16px * var(--scale)); }
.txt b { display: block; font-size: calc(18px * var(--scale)); font-weight: 650; }
.now b, .done b { color: var(--ink); }
.num { flex: none; width: 44px; height: 48px; border-radius: 7px; background: var(--key); color: var(--key-ink); box-shadow: 0 4px 0 var(--key-edge); font: 700 calc(24px * var(--scale))/46px var(--mono); text-align: center; }
.done .num { background: var(--accent); box-shadow: 0 4px 0 var(--accent-edge); }
.later .num { background: var(--panel); color: var(--ink); box-shadow: 0 4px 0 var(--line); }
.stage { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 30px; padding: 32px; border-radius: 28px 0 0; background: var(--panel); text-align: center; }
/* las teclas oscuras usan el color del panel: aquí el fondo ya es ese */
.stage :deep(.idle), .stage :deep(.first), .stage :deep(.done) { background: var(--bg); }
.big { --key-max: 92px; }
.pair { width: 100%; }
.cast { display: flex; justify-content: center; gap: 70px; height: 112px; }
.fright { width: 108px; }
.spot { width: 96px; padding: 100px 0 0 46px; }
.spaces { display: flex; justify-content: center; gap: 18px; width: 100%; }
.spaces span { display: grid; place-items: center; flex: 0 1 260px; height: 64px; border-radius: 12px; background: var(--accent); color: var(--key-ink); box-shadow: 0 7px 0 var(--accent-edge); font: 600 calc(18px * var(--scale)) var(--mono); }
.spaces .wait { background: var(--key); box-shadow: 0 7px 0 var(--key-edge); }
.spaces .down { background: var(--bg); color: var(--dim); box-shadow: inset 0 0 0 2px var(--line); transform: translateY(7px); }
.a { margin: 0; font-size: 28px; font-weight: 650; }
.b { max-width: 540px; margin: 8px auto 0; color: var(--dim); font-size: calc(19px * var(--scale)); }
.end { max-width: 640px; }
@media (max-height: 740px) { .stage { gap: 18px; padding: 16px 32px; } .big { --key-max: 72px; } }
@media (max-width: 860px) {
  header { padding: 10px 16px; }
  main { flex-direction: column; }
  ol { flex: none; flex-direction: row; gap: 12px; padding: 10px 16px 18px; }
  .txt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .stage { padding: 24px 16px; border-radius: 28px 28px 0 0; }
  .big { --key-max: 60px; }
  .a { font-size: 24px; }
  .b { font-size: calc(17px * var(--scale)); }
}
</style>
