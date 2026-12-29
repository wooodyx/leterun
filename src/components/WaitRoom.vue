<script setup>
import { computed, ref } from 'vue'
import { RACE } from '../domain/balance.js'
import { room, setLang, startRace } from '../net/room.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import Fighter from './Fighter.vue'
import Landscape from './Landscape.vue'
import PickButton from './PickButton.vue'

defineEmits(['exit'])
const copied = ref('')
const copy = async () => {
  try {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}?sala=${room.code}`)
    copied.value = t('copied')
  } catch {
    copied.value = t('copyFail', { code: room.code })
  }
}
const LANGS = { es: 'Español', en: 'English' }
const changeLang = (lang) => { settings.lang = lang; setLang(lang) }
const free = computed(() => RACE.max - room.players.length)
const ready = computed(() => room.players.length >= RACE.min)
const host = computed(() => room.players.find(p => p.id === 1)?.name)
</script>

<template>
  <section class="page">
    <Landscape :zone="3" :dim=".45" />
    <header class="page-bar"><button type="button" class="hud" @click="$emit('exit')">{{ t('back') }}</button><div class="heading"><h1>{{ t('waitRoom') }}</h1></div></header>
      <div class="share">
        <div class="keys" role="img" :aria-label="t('codeOf', { code: [...room.code].join(' ') })"><span v-for="(c, i) in room.code" :key="i" aria-hidden="true">{{ c }}</span></div>
        <div class="link"><span role="status">{{ copied || t(free ? 'share' : 'roomFull') }}</span><button type="button" @click="copy">{{ t('copy') }}</button></div>
      </div>
      <ul class="players">
        <li v-for="p in room.players" :key="p.id" :class="{ me: p.id === room.me }">
          <span class="spot"><Fighter :name="`corredor-${p.color}`" /></span>
          <span class="who"><b>{{ p.id === room.me ? t('youTag', { name: p.name }) : p.name }}</b><span class="lang">{{ LANGS[p.lang] }}</span><span class="tag">{{ p.id === 1 ? t('hostTag') : '' }}</span></span>
        </li>
        <li v-for="n in free" :key="`e${n}`" class="empty"><i />{{ t('freeSpot') }}</li>
      </ul>
      <div class="foot">
        <div class="langs" role="group" :aria-label="t('writeIn')"><span>{{ t('writeIn') }}</span>
          <PickButton v-for="(name, l) in LANGS" :key="l" :on="settings.lang === l" @click="changeLang(l)">{{ name }}</PickButton>
        </div>
        <div v-if="room.isHost" class="start"><span v-if="!ready">{{ t('need2') }}</span><button type="button" class="go" :disabled="!ready" @click="startRace">{{ t('startRace') }}</button></div>
        <span v-else role="status">{{ t('waitStart', { name: host }) }}</span>
      </div>
  </section>
</template>

<style scoped>
.share { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 24px 40px; }
.keys { --w: min(84px, 15vw); display: flex; gap: calc(var(--w) * .13); padding-bottom: 14px; font: 700 calc(var(--w) * .7)/1 var(--mono); text-align: center; }
.keys span { width: var(--w); height: calc(var(--w) * 1.12); border-radius: calc(var(--w) * .19); background: var(--key-face); color: var(--key-ink); box-shadow: inset 0 3px 0 #fff, 0 12px 0 var(--key-side), 0 15px 0 var(--key-low), 0 24px 20px rgb(2 9 13 / .55); line-height: calc(var(--w) * 1.05); }
.keys span:nth-child(3) { background: var(--next-face); box-shadow: inset 0 3px 0 #fff8dc, 0 12px 0 var(--next-side), 0 15px 0 var(--next-low), 0 0 46px rgb(255 214 90 / .5); }
.link { display: grid; gap: 12px; width: 270px; font-size: calc(18px * var(--scale)); text-shadow: var(--lift); }
.link button { min-height: 60px; border-radius: 18px; background: var(--dark-face); box-shadow: var(--dark-shadow); font-size: 19px; }
.players { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 18px; margin: 0; padding: 0; list-style: none; }
.players li { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-height: 250px; padding: 16px 12px 20px; border-radius: 26px; background: var(--panel-face); box-shadow: var(--panel-shadow); text-align: center; }
.players .me { background: var(--on-face); box-shadow: var(--on-shadow); }
.players .empty { border: 3px dashed #4f7a84; background: rgb(8 26 32 / .55); box-shadow: none; color: var(--soft); font-size: calc(17px * var(--scale)); }
.empty i { width: 76px; height: 76px; margin-bottom: 8px; border: 4px dashed #4f7a84; border-radius: 50%; }
.spot { display: block; width: 100%; height: 130px; }
.spot .fighter { width: 100%; }
.who { display: grid; gap: 4px; max-width: 100%; }
b { overflow: hidden; font-size: calc(21px * var(--scale)); text-overflow: ellipsis; }
.lang { color: var(--soft); }
.tag { min-height: 22px; color: var(--accent); font-size: 15px; }
.foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; font-size: calc(17px * var(--scale)); text-shadow: var(--lift); }
.langs, .start { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.start { gap: 20px; }
.go { text-shadow: none; }
@media (max-height: 740px) { .players li { min-height: 190px; padding: 10px 10px 14px; } .spot { height: 92px; } .keys { --w: 64px; } }
@media (max-width: 860px) {
  .link { width: 100%; max-width: 420px; text-align: center; }
  .players { grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .players li { flex-direction: row; justify-content: flex-start; gap: 14px; min-height: 68px; padding: 6px 16px; border-radius: 18px; text-align: left; }
  .empty i { width: 44px; height: 44px; margin: 0; border-width: 3px; }
  .spot { flex: none; width: 60px; height: 58px; }
  .who { grid-template-columns: 1fr auto; flex: 1; gap: 0 12px; }
  .tag { grid-column: 1 / -1; min-height: 0; }
  .start, .start .go { width: 100%; }
}
</style>
