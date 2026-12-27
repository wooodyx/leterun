<script setup>
/* Podio con los tres primeros que siguen en la sala; debajo, el resto */
import { computed } from 'vue'
import { RACE } from '../domain/balance.js'
import { backToLobby, room } from '../net/room.js'
import { clock, t } from '../i18n.js'
import Ball from './Ball.vue'

defineEmits(['exit'])
const list = computed(() => {
  let place = 0
  return room.ranking.map((r) => {
    const p = room.players.find(x => x.id === r.id), name = p?.name || ''
    const got = t('reached', { n: r.d, total: RACE.total })
    return { ...r, color: p?.color ?? 0, name: r.id === room.me ? t('youTag', { name }) : name, letter: name[0]?.toUpperCase() || '', place: r.left ? null : ++place, result: r.ms != null ? clock(r.ms, true) : r.left ? t('left') : got }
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
  <section class="results">
    <header><button type="button" @click="$emit('exit')">{{ t('back') }}</button></header>
    <main>
      <h1>{{ title }}</h1>
      <ol class="podium">
        <li v-for="r in podium" :key="r.id" :class="`p${r.place}`">
          <span class="spot"><Ball :color="r.color" :face="r.place === 1 && r.ms != null ? 'feliz' : 'ok'" :size="r.place === 1 ? 2.18 : 1.82" /></span>
          <b>{{ r.name }}</b><span class="time" :class="{ text: r.ms == null }">{{ r.result }}</span>
          <div class="step">{{ r.place }}</div>
        </li>
      </ol>
      <ul>
        <li v-for="r in rest" :key="r.id">
          <span class="n">{{ r.place || '–' }}</span><span class="mini"><Ball :color="r.color" :letter="r.letter" :size=".8" /></span><b>{{ r.name }}</b><span class="got">{{ r.result }}</span>
        </li>
      </ul>
      <button v-if="room.isHost" type="button" class="go" @click="backToLobby">{{ t('toLobby') }}</button>
      <p v-else>{{ t('waitHost', { name: host }) }}</p>
    </main>
  </section>
</template>

<style scoped>
.results { display: flex; flex-direction: column; min-height: 100vh; line-height: 1.4; }
header { padding: 14px 32px 0; }
header button { min-height: 44px; }
main { flex: 1; display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 860px; margin: 0 auto; padding: 0 32px 32px; }
h1 { margin: 0 0 6px; font-size: 38px; line-height: 1.2; text-align: center; }
ol, ul { width: 100%; margin: 0; padding: 0; list-style: none; }
.podium { flex: 1; display: flex; align-items: flex-end; justify-content: center; gap: 16px; padding-top: 34px; }
.podium li { flex: 0 1 230px; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; text-align: center; }
.p1 { order: 2; }
.p2 { order: 1; }
.p3 { order: 3; }
.spot { width: 2px; height: 100px; padding-top: 88px; }
b { max-width: 100%; overflow: hidden; font-size: 20px; font-weight: 650; text-overflow: ellipsis; }
.time { font: 700 20px var(--mono); }
.time.text { color: var(--dim); font: 16px var(--ui); }
.step { width: 100%; height: 120px; margin-top: 6px; padding-bottom: 14px; border-radius: 18px 18px 0 0; background: var(--key); color: var(--key-ink); box-shadow: inset 0 -14px 0 var(--key-edge); font: 700 64px/100px var(--mono); }
.p1 .step { height: 170px; background: var(--accent); box-shadow: inset 0 -14px 0 var(--accent-edge); line-height: 150px; }
.p3 .step { height: 84px; line-height: 64px; }
ul { margin-bottom: 26px; border-top: 1px solid var(--line); }
ul li { display: flex; align-items: center; gap: 18px; min-height: 56px; font-size: 18px; }
ul li + li { border-top: 1px solid var(--line); }
ul b { flex: 1; font-size: 18px; }
.n { width: 34px; font: 700 22px var(--mono); }
.mini { width: 38px; padding: 34px 0 0 19px; height: 38px; }
.got { color: var(--dim); }
p { margin: 0; font-size: 18px; text-align: center; }
@media (max-height: 740px) { header { padding-top: 8px; } .podium { padding-top: 0; } ul { margin-bottom: 14px; } main { padding-bottom: 20px; } .p1 .step { height: 120px; line-height: 100px; } .step { height: 90px; line-height: 72px; } .p3 .step { height: 70px; line-height: 54px; } }
@media (max-width: 600px) { header { padding: 10px 16px 0; } main { padding: 0 16px 24px; } .podium { gap: 8px; } b { font-size: 17px; } .time { font-size: 17px; } ul li { gap: 12px; font-size: 16px; } .go { width: 100%; padding: 0 12px; } }
</style>
