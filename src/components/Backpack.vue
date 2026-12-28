<script setup>
/* Mochila de la partida, en una ventana encima del juego detenido (Alt): poder, ayudas y reliquias en bolsillos, con el detalle de lo que se mira.
   Se recorre con las flechas, el ratón o el foco; KeyCatcher está para que lo que se teclee no llegue al juego. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { HEROES, RELICS } from '../domain/balance.js'
import { slotsOf } from '../domain/run.js'
import { useEscape } from '../engine/useEscape.js'
import { t } from '../i18n.js'
import Ball from './Ball.vue'
import ItemTile from './ItemTile.vue'
import KeyCatcher from './KeyCatcher.vue'

const props = defineProps({ run: { type: Object, required: true } })
const emit = defineEmits(['close'])
useEscape(() => emit('close'))
const { power, uses } = HEROES[props.run.hero]
const times = uses === 1 ? t('perFight1') : t('perFight', { n: uses })
const fill = (list, n, blank) => [...list, ...Array.from({ length: Math.max(0, n - list.length) }, () => blank)]
const pockets = computed(() => {
  const { helpers, relics } = props.run
  const groups = [
    [{ id: power, round: true, name: t(`h_${power}`), desc: t(`h_${power}_d`), tag: `${t('itemHero')} · ${times}` }],
    fill(helpers.map(h => ({ id: h.id, uses: h.uses, name: t(`h_${h.id}`), desc: t(`h_${h.id}_d`), tag: `${t('itemHelper')} · ${h.uses === 1 ? t('use1') : t('uses', { n: h.uses })}` })), slotsOf(props.run), { name: t('emptyHelper'), desc: t('noHelpers'), tag: t('itemHelper') }),
    fill(relics.map(id => ({ id, name: t(`r_${id}`), desc: t(`r_${id}_d`), tag: t('itemRelic') })), Object.keys(RELICS).length, { name: t('emptyRelic'), desc: t('emptyRelicD'), tag: t('itemRelic') }),
  ]
  let at = 0
  return groups.map(g => g.map(p => ({ ...p, at: at++ })))
})
const flat = computed(() => pockets.value.flat())
const seen = ref(0)
const item = computed(() => flat.value[seen.value])
const STEP = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }
const onKey = (e) => {
  if (!STEP[e.key]) return
  e.preventDefault()
  seen.value = Math.min(flat.value.length - 1, Math.max(0, seen.value + STEP[e.key]))
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
const titles = [t('heroPower', { name: t(`hero_${props.run.hero}`) }), t('helpers'), t('relics')]
</script>

<template>
  <div class="veil" @click.self="emit('close')">
  <KeyCatcher />
  <div class="pack" role="dialog" aria-modal="true" :aria-label="t('bagTitle')">
    <div class="flap"><span class="buckle" />{{ t('bagTitle') }}</div>
    <div class="inside">
      <div class="shelves">
        <section v-for="(g, i) in pockets" :key="i" :class="`g${i}`">
          <h2>{{ titles[i] }}</h2>
          <div class="row">
            <span v-if="i === 0" class="who"><Ball :hero="run.hero" :size="1.25" /></span>
            <button v-for="p in g" :key="p.at" type="button" class="pocket" :class="{ seen: p.at === seen }" :aria-label="`${p.name}. ${p.desc}`" :aria-pressed="p.at === seen" @click="seen = p.at" @mouseenter="seen = p.at" @focus="seen = p.at">
              <ItemTile :id="p.id" :uses="p.uses" :round="p.round" :on="p.at === seen && !!p.id" />
            </button>
          </div>
        </section>
      </div>
      <div class="detail" aria-live="polite">
        <ItemTile :id="item.id" :round="item.round" class="large" />
        <div><small>{{ item.tag }}</small><b>{{ item.name }}</b><p>{{ item.desc }}</p></div>
      </div>
    </div>
    <div class="foot"><p class="tip">{{ t('bagTip') }}</p><button type="button" class="close" @click="emit('close')">{{ t('bagClose') }} <kbd>Alt</kbd></button></div>
  </div>
  </div>
</template>

<style scoped>
.veil { position: fixed; inset: 0; z-index: 10; display: flex; padding: 20px; overflow-y: auto; background: rgb(6 18 22 / .78); line-height: 1.4; }
.pack { width: 100%; max-width: 1016px; margin: auto; animation: rise .16s ease-out; --cloth: #7a4639; --cloth-dark: #54302a; --cloth-light: #a05a47; padding: 0 18px 12px; border-radius: 26px 26px 34px 34px; background: var(--cloth); box-shadow: inset 0 0 0 3px var(--cloth-light), 0 10px 0 var(--cloth-dark), 0 20px 26px rgb(0 0 0 / .35); }
.flap { position: relative; margin: 0 26px 16px; padding: 10px 0 14px; border-radius: 0 0 24px 24px; background: var(--cloth-light); box-shadow: 0 5px 0 var(--cloth-dark); font-size: calc(20px * var(--scale)); font-weight: 650; text-align: center; }
.buckle { position: absolute; left: 50%; bottom: -13px; width: 40px; height: 22px; margin-left: -20px; border: 5px solid var(--accent); border-radius: 7px; background: var(--cloth-dark); box-shadow: 0 3px 0 var(--accent-edge); }
.inside { display: flex; gap: 18px; padding: 18px; border-radius: 18px; background: var(--bg); box-shadow: inset 0 6px 14px rgb(0 0 0 / .5); }
.shelves { flex: 1 1 0; display: flex; flex-wrap: wrap; gap: 14px 34px; }
.g2 { flex: 1 0 100%; }
h2 { margin: 0 0 8px; color: var(--dim); font-size: var(--text-s); font-weight: 650; }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.who { width: 58px; height: 62px; padding: 56px 0 0 28px; }
.pocket { padding: 8px 8px 4px; border: 2px solid transparent; border-radius: 16px; background: none; }
.pocket .tile { --size: 50px; }
.pocket.seen, button.pocket.seen:hover { border-color: var(--accent); background: var(--panel); }
.detail { flex: 0 0 290px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 18px; border-radius: 16px; background: var(--panel); text-align: center; }
.large { --size: 104px; }
.detail small, .detail b { display: block; }
.detail small { color: var(--accent); font-size: var(--text-s); }
.detail b { font-size: calc(21px * var(--scale)); font-weight: 650; }
.detail p { min-height: 2.8em; margin: 4px 0 0; color: var(--dim); font-size: calc(16px * var(--scale)); }
@keyframes rise { from { transform: translateY(24px); } }
.foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 12px; }
.tip { margin: 0; font-size: var(--text-s); }
.close { min-height: 44px; margin-left: auto; padding: 0 16px; background: var(--bg); }
@media (max-width: 860px) {
  .inside { flex-direction: column; }
  .detail { flex: none; flex-direction: row; text-align: left; }
  .detail > div { flex: 1; }
  .large { --size: 72px; }
}
@media (max-width: 600px) { .veil { padding: 10px 8px 24px; } html[data-keys] .veil { bottom: auto; height: var(--seen); } .pack { padding: 0 10px 10px; } .inside { gap: 12px; padding: 12px; } .shelves { gap: 10px 18px; } .pocket { padding: 6px 6px 3px; } .pocket .tile { --size: 46px; } .who, .tip { display: none; } }
</style>
