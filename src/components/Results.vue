<script setup>
/* Podio con los tres primeros que siguen en la sala; debajo, el resto */
import { computed } from 'vue'
import { RACE } from '../domain/balance.js'
import { backToLobby, room } from '../net/room.js'
import { clock, t } from '../i18n.js'
import Fighter from './Fighter.vue'
import Landscape from './Landscape.vue'

defineEmits(['exit'])
const list = computed(() => {
  let place = 0
  return room.ranking.map((r) => {
    const p = room.players.find(x => x.id === r.id), name = p?.name || ''
    const got = t('reached', { n: r.d, total: RACE.total })
    return { ...r, color: p?.color ?? 0, name: r.id === room.me ? t('youTag', { name }) : name, place: r.left ? null : ++place, result: r.ms != null ? clock(r.ms, true) : r.left ? t('left') : got }
  })
})
const podium = computed(() => list.value.filter(r => r.place && r.place <= 3))
const rest = computed(() => list.value.filter(r => !r.place || r.place > 3))
const title = computed(() => {
  const first = podium.value[0]
  if (first?.ms == null) return t('raceEnd')
  return first.id === room.me ? t('youWin') : t('winner', { name: first.name })
})
const host = computed(() => room.players.find(p => p.id === 1)?.name)
</script>

<template>
  <section class="page">
    <Landscape :zone="3" :dim=".4" />
    <header class="page-bar"><button type="button" class="hud" @click="$emit('exit')">{{ t('back') }}</button><div class="heading"><h1>{{ title }}</h1></div></header>
    <ol class="podium">
      <li v-for="r in podium" :key="r.id" :class="`p${r.place}`">
        <b>{{ r.name }}</b><span class="time" :class="{ text: r.ms == null }">{{ r.result }}</span>
        <span class="spot" :class="{ glad: r.place === 1 && r.ms != null }"><Fighter :name="`corredor-${r.color}`" /></span>
        <div class="step">{{ r.place }}</div>
      </li>
    </ol>
    <ul v-if="rest.length">
      <li v-for="r in rest" :key="r.id">
        <span class="n">{{ r.place || '–' }}</span><span class="mini"><Fighter :name="`corredor-${r.color}`" still /></span><b>{{ r.name }}</b><span class="got">{{ r.result }}</span>
      </li>
    </ul>
    <button v-if="room.isHost" type="button" class="go" @click="backToLobby">{{ t('toLobby') }}</button>
    <p v-else>{{ t('waitHost', { name: host }) }}</p>
  </section>
</template>

<style scoped>
.heading h1 { font-size: 48px; }
ol, ul { margin: 0; padding: 0; list-style: none; }
.podium { display: flex; flex: 1; align-items: flex-end; justify-content: center; gap: 20px; }
.podium li { display: flex; flex: 0 1 210px; flex-direction: column; align-items: center; min-width: 0; text-align: center; text-shadow: var(--lift); }
.p1 { order: 2; }
.p2 { order: 1; }
.p3 { order: 3; }
b { max-width: 100%; overflow: hidden; font-size: calc(22px * var(--scale)); text-overflow: ellipsis; }
.time { color: var(--accent); font: 700 20px/1.4 var(--mono); }
.time.text { color: var(--soft); font: 16px/1.4 var(--ui); }
.spot { height: clamp(90px, 15vh, 136px); margin: 6px 0 -12px; }
.p1 .spot { height: clamp(110px, 19vh, 172px); }
.glad { animation: glad .6s ease-in-out infinite; }
@keyframes glad { 50% { transform: translateY(-22px) rotate(4deg); } }
.step { width: 100%; height: 120px; margin-bottom: 24px; border-radius: 24px; background: var(--key-face); color: var(--key-ink); box-shadow: inset 0 3px 0 #fff, 0 18px 0 var(--key-side), 0 24px 0 var(--key-low), 0 40px 30px rgb(2 9 13 / .5); font: 700 66px/112px var(--mono); text-shadow: none; }
.p1 .step { height: 170px; background: var(--next-face); box-shadow: inset 0 3px 0 #fff8dc, 0 18px 0 var(--next-side), 0 24px 0 var(--next-low), 0 0 60px rgb(255 214 90 / .45); line-height: 160px; }
.p3 .step { height: 86px; line-height: 78px; }
ul { display: grid; align-self: center; gap: 16px; width: min(760px, 100%); }
ul li { display: flex; align-items: center; gap: 16px; padding: 7px 22px 9px; border-radius: 18px; background: var(--panel-face); box-shadow: inset 0 3px 0 #5c95a0, 0 7px 0 #071920; font-size: calc(18px * var(--scale)); }
ul b { flex: 1; font-size: calc(18px * var(--scale)); }
.n { width: 26px; font: 700 24px var(--mono); }
.mini { flex: none; width: 46px; height: 46px; }
.got { color: var(--soft); }
.go { align-self: center; }
p { margin: 0; font-size: calc(18px * var(--scale)); text-align: center; text-shadow: var(--lift); }
@media (max-height: 740px) { .page { gap: 12px; } .heading h1 { font-size: 34px; } .step { height: 72px; line-height: 66px; } .p1 .step { height: 104px; line-height: 96px; } .p3 .step { height: 56px; font-size: 46px; line-height: 50px; } ul { gap: 12px; } ul li { padding-block: 3px 5px; } }
@media (max-width: 600px) { .heading h1 { font-size: 30px; } .podium { gap: 10px; } .podium b { font-size: 16px; } .time { font-size: 16px; } .step { border-radius: 18px; font-size: 48px; } ul li { gap: 10px; padding-inline: 14px; font-size: 16px; } .go { width: 100%; padding: 0 12px; } }
</style>
