<script setup>
/* ¿Sabes hacer tildes? Sale una vez, antes de jugar en español, y desde Ajustes. Emite `done` al elegir si se omiten.
   ask: la pregunta · try: práctica, donde solo se escribe la letra con tilde y el resto de la palabra ya está puesto */
import { computed, onBeforeUnmount, ref } from 'vue'
import { board } from '../engine/keyboard.js'
import { createTyper, fold } from '../engine/typing.js'
import { useEscape } from '../engine/useEscape.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import ChoiceBoard from './ChoiceBoard.vue'
import KeyCatcher from './KeyCatcher.vue'
import KeyWord from './KeyWord.vue'

const props = defineProps({ start: { type: String, default: 'ask' } })
const emit = defineEmits(['done', 'close'])
const EXAMPLES = ['é', 'ü', 'café', 'pingüino', 'árbol', 'cigüeña', 'limón', 'música']
const view = ref(props.start)
const learned = ref(false) // terminó la práctica
const n = ref(0)
const right = ref(false)
const bad = ref('')
const born = ref(0)
useEscape(() => { if (view.value === 'try' && props.start === 'ask') view.value = 'ask'; else emit('close') })

const word = computed(() => EXAMPLES[n.value])
const at = computed(() => [...word.value].findIndex(c => /[áéíóúü]/.test(c)))
const need = computed(() => word.value[at.value])
const base = computed(() => fold(need.value))
let timer = 0
const next = () => {
  right.value = false
  if (n.value + 1 < EXAMPLES.length) { n.value++; load(); return }
  learned.value = true
  view.value = 'ask'
}
const typer = createTyper({
  exact: true,
  onWord: () => {
    right.value = typer.st.blocked = true
    timer = setTimeout(next, 700)
  },
})
const load = () => {
  bad.value = ''
  born.value = typer.st.shake
  typer.st.blocked = false
  typer.setWords([{ id: n.value, text: need.value }])
}
const begin = () => { n.value = 0; right.value = false; view.value = 'try'; load() }
if (view.value === 'try') begin()
const onChar = (c) => {
  if (typer.st.blocked) return
  const before = typer.st.shake
  typer.type(c)
  bad.value = typer.st.shake === before ? '' : c
}
onBeforeUnmount(() => clearTimeout(timer))

const choose = (omit) => {
  clearTimeout(timer)
  Object.assign(settings, { omit, asked: 'yes' })
  emit('done')
}
/* palabras sin tilde, para que cualquiera pueda elegirlas */
const options = computed(() => [
  { id: 'off', icon: 'adventure', title: t(learned.value ? 'acOn' : 'acKnow'), desc: t('acOnD'), word: 'listo' },
  { id: 'try', icon: 'help', title: t(learned.value ? 'acAgain' : 'acTry'), desc: t('acTryD'), word: 'practicar' },
  { id: 'on', icon: 'skip', title: t('acOff'), desc: t('acOffD'), word: 'omitir', look: 'row' },
])
const pick = id => (id === 'try' ? begin() : choose(id))

const touch = computed(() => board.touch && !board.real)
const mac = /Mac/.test(navigator.platform)
const dots = computed(() => need.value === 'ü')
const caps = computed(() => (touch.value ? [] : [dots.value ? [t('acShift'), '´'] : ['´'], [base.value]]))
const how = computed(() => t(touch.value ? 'acTouch' : dots.value ? 'acDots' : 'acMark', { c: base.value, a: need.value }))
const other = computed(() => {
  if (touch.value) return ''
  if (mac) return t('acMac', { k: dots.value ? 'U' : 'E', c: base.value })
  return t('acIntl', { k: dots.value ? '"' : "'", c: base.value })
})
const status = computed(() => {
  if (right.value) return t('acRight')
  if (!bad.value) return t('acOnly', { a: need.value })
  return fold(bad.value) === base.value ? t(dots.value ? 'acNoDots' : 'acNoMark', { bad: bad.value }) : t('missA', { bad: bad.value, c: need.value })
})
</script>

<template>
  <div class="veil">
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="accent-title">
      <template v-if="view === 'ask'">
        <h1 id="accent-title">{{ t(learned ? 'acLearned' : 'acTitle') }}</h1>
        <p>{{ t(learned ? 'acLearnedD' : 'acTitleD') }}</p>
        <ChoiceBoard :key="String(learned)" class="board" :options="options" @pick="pick" />
      </template>
      <template v-else>
        <KeyCatcher @char="onChar" />
        <h1 id="accent-title">{{ t('acTry') }}</h1>
        <p>{{ t('acStep', { n: n + 1, of: EXAMPLES.length }) }}</p>
        <KeyWord :key="n" class="word" :text="word" :pos="right ? word.length : at" :bad="!!bad" :shake="typer.st.shake - born" />
        <p class="status" :class="{ good: right, bad }" role="status">{{ status }}</p>
        <div class="help">
          <div v-if="caps.length" class="caps" aria-hidden="true">
            <template v-for="(group, i) in caps" :key="i">
              <span v-if="i" class="then">→</span>
              <template v-for="(c, j) in group" :key="j"><span v-if="j" class="then">+</span><kbd>{{ c }}</kbd></template>
            </template>
          </div>
          <p class="how">{{ how }}</p>
          <p v-if="other" class="other">{{ other }}</p>
        </div>
        <div class="foot">
          <button type="button" @click="choose('off')">{{ t('acOn') }}</button>
          <button type="button" @click="choose('on')">{{ t('acOff') }}</button>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
.veil { position: fixed; inset: 0; z-index: 5; display: flex; padding: 16px; overflow-y: auto; background: rgb(6 18 22 / .72); }
.modal { width: 100%; max-width: 760px; margin: auto; padding: 26px 28px 28px; border: 2px solid var(--line); border-radius: 24px; background: var(--bg); box-shadow: 0 10px 0 var(--panel-edge), 0 26px 50px rgb(0 0 0 / .5); line-height: 1.4; text-align: center; }
h1 { margin: 0; font-size: 28px; line-height: 1.2; }
p { margin: 4px 0 0; color: var(--dim); font-size: calc(17px * var(--scale)); }
.board { margin-top: 20px; text-align: left; }
.word { margin: 22px 0 12px; }
.status { color: var(--ink); font-size: calc(20px * var(--scale)); font-weight: 650; }
.status.good { color: var(--accent); }
.help { margin-top: 16px; padding: 16px; border-radius: 16px; background: var(--panel); }
.caps { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 10px; }
.caps kbd { min-width: 46px; padding: 6px 12px; font-size: 24px; line-height: 1.3; }
.then { color: var(--dim); font-size: 22px; }
.how { margin: 0; color: var(--ink); }
.other { font-size: calc(15px * var(--scale)); }
.foot { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 20px; }
.foot button { min-height: 48px; }
@media (max-width: 600px) {
  .veil { padding: 8px; }
  .modal { padding: 14px 12px 16px; border-radius: 18px; }
  h1 { font-size: 22px; }
  .board { margin-top: 12px; }
  .word { margin: 10px 0 6px; }
  .help { margin-top: 8px; padding: 10px; }
  .foot { gap: 8px; margin-top: 10px; }
  /* con el teclado abierto, dentro del alto que queda libre */
  html[data-keys] .veil { bottom: auto; height: var(--seen); }
}
</style>
