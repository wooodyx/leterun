<script setup>
/* Mochila de la partida, en una ventana encima del juego detenido (Alt): poder, ayudas y reliquias en bolsillos, con el detalle de lo que se mira.
   Se recorre con las flechas, el ratón o el foco; KeyCatcher está para que lo que se teclee no llegue al juego. */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { HEROES, RELICS } from '../domain/balance.js'
import { slotsOf } from '../domain/run.js'
import { useEscape } from '../engine/useEscape.js'
import { t } from '../i18n.js'
import Icon from './Icon.vue'
import ItemTile from './ItemTile.vue'
import KeyCatcher from './KeyCatcher.vue'

const props = defineProps({ run: { type: Object, required: true } })
const emit = defineEmits(['close'])
useEscape(() => emit('close'))
const { power, uses } = HEROES[props.run.hero]
const times = (uses === 1 ? t('perFight1') : t('perFight', { n: uses })).toLowerCase()
const fill = (list, n, blank) => [...list, ...Array.from({ length: Math.max(0, n - list.length) }, () => blank)]
const pockets = computed(() => {
  const { helpers, relics } = props.run
  const groups = [
    [{ id: power, power: true, uses, name: t(`h_${power}`), desc: t(`h_${power}_d`), tag: `${t('itemHero')}, ${times}` }],
    fill(helpers.map(h => ({ id: h.id, uses: h.uses, name: t(`h_${h.id}`), desc: t(`h_${h.id}_d`), tag: `${t('itemHelper')}, ${h.uses === 1 ? t('use1') : t('uses', { n: h.uses })}` })), slotsOf(props.run), { name: t('emptyHelper'), desc: t('noHelpers'), tag: t('itemHelper') }),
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
            <button v-for="p in g" :key="p.at" type="button" class="pocket" :class="{ seen: p.at === seen }" :aria-label="`${p.name}. ${p.desc}`" :aria-pressed="p.at === seen" @click="seen = p.at" @mouseenter="seen = p.at" @focus="seen = p.at">
              <ItemTile :id="p.id" :uses="p.uses" :power="p.power" />
            </button>
          </div>
        </section>
      </div>
      <div class="detail" aria-live="polite">
        <span class="big"><Icon v-if="item.id" :name="item.id" on-key /></span>
        <div><small>{{ item.tag }}</small><b>{{ item.name }}</b><p>{{ item.desc }}</p></div>
      </div>
    </div>
    <div class="foot"><p class="tip">{{ t('bagTip') }}</p><button type="button" class="close" @click="emit('close')">{{ t('bagClose') }} <kbd>Alt</kbd></button></div>
  </div>
  </div>
</template>

<style scoped>
.veil { position: fixed; inset: 0; z-index: 10; display: flex; padding: 20px; overflow-y: auto; background: rgb(6 18 25 / .78); line-height: 1.4; }
.pack { width: min(1080px, 100%); margin: auto; padding: 0 26px 16px; border-radius: 44px 44px 34px 34px; background: linear-gradient(#a85a3c, #6b3324); box-shadow: inset 0 4px 0 #e09a6a, 0 14px 0 #3a1814, 0 40px 44px rgb(2 9 13 / .65); animation: rise .16s ease-out; }
.flap { position: relative; margin: 0 30px; padding: 14px 0 26px; border-radius: 0 0 40px 40px; background: linear-gradient(#c9744c, #93492f); box-shadow: inset 0 -5px 0 #6b3324, 0 8px 0 #4a2018; font: 700 34px/1.2 var(--mono); text-align: center; text-shadow: 0 3px 0 #4a2018; }
.buckle { position: absolute; left: 50%; bottom: -20px; width: 58px; height: 38px; margin-left: -29px; border-radius: 12px; background: linear-gradient(#ffeda6, #d9952a); box-shadow: inset 0 0 0 9px rgb(107 67 12 / .75), 0 5px 0 #6b430c; }
.inside { display: flex; flex-wrap: wrap; gap: 26px; margin-top: 26px; padding: 30px; border-radius: 26px; background: linear-gradient(#0e262e, #143842); box-shadow: inset 0 8px 18px #02090d; }
.shelves { display: flex; flex: 3 1 480px; flex-wrap: wrap; align-content: flex-start; gap: 22px 44px; }
.g2 { flex: 1 0 100%; }
.g2 .row { max-width: 352px; }
h2 { margin: 0 0 12px; font-size: calc(18px * var(--scale)); }
.row { display: flex; flex-wrap: wrap; gap: 14px; }
.pocket { display: grid; place-items: center; width: 74px; height: 74px; padding: 0; border: 0; border-radius: 18px; background: #0a1a20; box-shadow: inset 0 5px 10px #02090d, inset 0 0 0 2px #1b3a44; }
.pocket.seen { box-shadow: 0 0 0 4px var(--accent), 0 0 30px rgb(255 214 90 / .5); }
.detail { display: flex; flex: 1 1 260px; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 24px; border-radius: 24px; background: var(--panel-face); box-shadow: var(--panel-shadow); text-align: center; }
.big { display: grid; place-items: center; flex: none; width: 118px; height: 118px; border-radius: 28px; background: var(--key-face); box-shadow: inset 0 3px 0 #fff, 0 10px 0 var(--key-side), 0 20px 18px rgb(2 9 13 / .45); }
.big .icon { width: 62%; height: 62%; }
.detail small, .detail b { display: block; }
.detail small { color: var(--accent); font-size: var(--text-s); }
.detail b { font: 700 calc(24px * var(--scale))/1.2 var(--mono); }
.detail p { min-height: 2.8em; margin: 6px 0 0; color: var(--soft); font-size: calc(17px * var(--scale)); }
@keyframes rise { from { transform: translateY(24px); } }
.foot { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 16px; }
.tip { margin: 0; font-size: var(--text-s); }
.close { min-height: 46px; margin-left: auto; padding: 0 16px; }
@media (max-height: 740px) { .flap { padding: 8px 0 20px; font-size: 28px; } .inside { padding: 20px; } .shelves { gap: 14px 36px; } h2 { margin-bottom: 8px; } .big { width: 88px; height: 88px; } }
@media (max-width: 860px) { .detail { flex-direction: row; justify-content: flex-start; padding: 16px; text-align: left; } .detail > div { flex: 1; } .big { width: 72px; height: 72px; border-radius: 18px; } }
@media (max-width: 600px) { .veil { padding: 10px 8px 24px; } html[data-keys] .veil { bottom: auto; height: var(--seen); } .pack { padding: 0 12px 12px; border-radius: 30px 30px 24px 24px; } .flap { font-size: 24px; } .inside { gap: 16px; padding: 18px 14px; } .shelves { flex-basis: 100%; gap: 14px 22px; } .detail { flex-basis: 100%; } .row { gap: 10px; } .pocket { width: 58px; height: 58px; } .pocket .tile { --size: 46px; } .tip { display: none; } }
</style>
