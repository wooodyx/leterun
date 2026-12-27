<script setup>
import { computed, ref } from 'vue'
import { RACE } from '../domain/balance.js'
import { room, setLang, startRace } from '../net/room.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'
import Ball from './Ball.vue'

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
  <section class="room">
    <header><button type="button" @click="$emit('exit')">{{ t('back') }}</button><h1>{{ t('waitRoom') }}</h1></header>
    <main>
      <div class="share">
        <div class="keys" role="img" :aria-label="t('codeOf', { code: [...room.code].join(' ') })"><span v-for="(c, i) in room.code" :key="i" aria-hidden="true">{{ c }}</span></div>
        <div class="link"><span role="status">{{ copied || t(free ? 'share' : 'roomFull') }}</span><button type="button" @click="copy">{{ t('copy') }}</button></div>
      </div>
      <ul class="players">
        <li v-for="p in room.players" :key="p.id" :class="{ me: p.id === room.me }">
          <span class="spot"><Ball :color="p.color" :letter="p.name[0]?.toUpperCase()" :size="1.82" /></span>
          <span class="who"><b>{{ p.id === room.me ? t('youTag', { name: p.name }) : p.name }}</b><span class="lang">{{ LANGS[p.lang] }}</span><span class="tag">{{ p.id === 1 ? t('hostTag') : '' }}</span></span>
        </li>
        <li v-for="n in free" :key="`e${n}`" class="empty"><i />{{ t('freeSpot') }}</li>
      </ul>
      <div class="foot">
        <div class="langs" role="group" :aria-label="t('writeIn')"><span>{{ t('writeIn') }}</span>
          <button v-for="(name, l) in LANGS" :key="l" type="button" class="pick" :aria-pressed="settings.lang === l" @click="changeLang(l)">{{ settings.lang === l ? '✓ ' : '' }}{{ name }}</button>
        </div>
        <div v-if="room.isHost" class="start"><span v-if="!ready">{{ t('need2') }}</span><button type="button" class="go" :disabled="!ready" @click="startRace">{{ t('startRace') }}</button></div>
        <span v-else role="status">{{ t('waitStart', { name: host }) }}</span>
      </div>
    </main>
  </section>
</template>

<style scoped>
.room { display: flex; flex-direction: column; min-height: 100vh; line-height: 1.4; }
header { display: flex; align-items: center; gap: 20px; padding: 14px 32px; }
header button { min-height: 44px; }
h1 { margin: 0; font-size: 22px; }
main { flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 28px; width: 100%; max-width: 1400px; margin: 0 auto; padding: 24px 32px 36px; }
.share { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 20px 40px; }
.keys { --w: min(84px, 16vw); display: flex; gap: calc(var(--w) * .1); padding-bottom: 8px; font: 700 calc(var(--w) * .71)/1 var(--mono); text-align: center; }
.keys span { width: var(--w); height: calc(var(--w) * 1.19); border-radius: 14px; background: var(--key); color: var(--key-ink); box-shadow: 0 8px 0 var(--key-edge); line-height: calc(var(--w) * 1.12); }
.link { display: grid; gap: 10px; width: 260px; font-size: 18px; }
.link button { min-height: 52px; font-size: 17px; }
.players { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 14px; margin: 0; padding: 0; list-style: none; }
.players li { display: flex; flex-direction: column; align-items: center; gap: 8px; min-height: 226px; padding: 26px 8px 18px; border: 2px solid var(--line); border-radius: 16px; background: var(--panel); text-align: center; }
.players .me { border-color: var(--ink); }
.players .empty { justify-content: center; padding: 8px; border-style: dashed; background: none; color: var(--dim); font-size: 17px; }
.empty i { width: 76px; height: 76px; border: 4px dashed var(--line); border-radius: 50%; }
.spot { width: 2px; height: 80px; padding-top: 80px; }
.who { display: grid; gap: 4px; max-width: 100%; margin-top: 8px; }
b { overflow: hidden; font-size: 20px; font-weight: 650; text-overflow: ellipsis; }
.lang { color: var(--dim); }
.tag { min-height: 22px; color: var(--accent); font-size: 15px; }
.foot { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; font-size: 17px; }
.langs, .start { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.start { gap: 20px; }
@media (max-width: 860px) {
  header { padding: 10px 16px; }
  main { gap: 16px; padding: 8px 16px 20px; }
  .link { width: 100%; max-width: 420px; text-align: center; }
  .players { grid-template-columns: minmax(0, 1fr); gap: 8px; }
  .players li { flex-direction: row; gap: 14px; min-height: 64px; padding: 6px 16px; text-align: left; }
  .players .empty { justify-content: flex-start; padding: 6px 16px; }
  .empty i { width: 40px; height: 40px; border-width: 3px; }
  .spot { width: 40px; height: 40px; padding: 38px 0 0 20px; }
  .spot :deep(.orb) { transform: scale(.87); }
  .who { grid-template-columns: 1fr auto; flex: 1; gap: 0 12px; margin: 0; }
  .tag { grid-column: 1 / -1; min-height: 0; }
  .start, .start .go { width: 100%; }
}
</style>
