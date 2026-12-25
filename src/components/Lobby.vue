<script setup>
import { ref } from 'vue'
import { RACE } from '../domain/balance.js'
import { backToLobby, cleanCode, createRoom, joinRoom, leave, room, setLang, startRace } from '../net/room.js'
import { settings } from '../settings.js'
import { t } from '../i18n.js'

const props = defineProps({ invite: { type: String, default: '' } })
const code = ref(cleanCode(props.invite))
const copied = ref('')

const copy = async () => {
  try {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}?sala=${room.code}`)
    copied.value = t('copied')
  } catch {
    copied.value = t('copyFail', { code: room.code })
  }
}
const changeLang = (lang) => { settings.lang = lang; setLang(lang) }
const seconds = ms => `${(ms / 1000).toFixed(1)} s`
const player = id => room.players.find(p => p.id === id)
</script>

<template>
  <div class="panel narrow">
    <template v-if="room.phase === 'idle'">
      <h2>{{ t('race') }}</h2>
      <p v-if="room.error" class="error" role="alert">{{ t(`err_${room.error}`) }}</p>
      <label>{{ t('name') }}<input v-model="settings.name" maxlength="14" autocomplete="off"></label>
      <form class="join" @submit.prevent="joinRoom(code, settings.name, settings.lang)">
        <label>{{ t('code') }}<input :value="code" class="code" maxlength="5" autocomplete="off" @input="code = $event.target.value = cleanCode($event.target.value)"></label>
        <button type="submit" :disabled="code.length !== 5">{{ t('join') }}</button>
      </form>
      <button type="button" class="wide" :class="{ main: !code }" @click="createRoom(settings.name, settings.lang)">{{ t('create') }}</button>
    </template>

    <template v-else-if="room.phase === 'connecting'">
      <h2>{{ t('connecting') }}</h2>
      <button type="button" @click="leave">{{ t('cancel') }}</button>
    </template>

    <template v-else-if="room.phase === 'lobby'">
      <h2>{{ t('room') }} <span class="code">{{ room.code }}</span></h2>
      <p><button type="button" @click="copy">{{ t('copy') }}</button> <span role="status">{{ copied }}</span></p>
      <ul class="players">
        <li v-for="p in room.players" :key="p.id"><i class="dot" :style="{ background: `var(--c${p.color})` }" />{{ p.name }}<small>{{ p.lang.toUpperCase() }}<template v-if="p.id === 1"> · {{ t('hostTag') }}</template></small></li>
        <li v-for="n in RACE.max - room.players.length" :key="`e${n}`" class="empty"><i class="dot" /></li>
      </ul>
      <div class="langs">{{ t('raceLang') }}
        <button v-for="l in ['es', 'en']" :key="l" type="button" :aria-pressed="settings.lang === l" @click="changeLang(l)">{{ l === 'es' ? 'Español' : 'English' }}</button>
      </div>
      <button v-if="room.isHost" type="button" class="wide main" :disabled="room.players.length < RACE.min" @click="startRace">{{ t('startRace') }}</button>
      <p class="hint">{{ !room.isHost ? t('waiting') : room.players.length < RACE.min ? t('need2') : t('keys') }}</p>
    </template>

    <template v-else-if="room.phase === 'results'">
      <h2>{{ t('results') }}</h2>
      <ol class="players">
        <li v-for="(r, i) in room.ranking" :key="r.id" :class="{ me: r.id === room.me }"><b>{{ i + 1 }}</b><i class="dot" :style="{ background: `var(--c${player(r.id)?.color})` }" />{{ player(r.id)?.name }}<small>{{ r.ms != null ? seconds(r.ms) : r.left ? t('left') : t('letters', { n: r.d, total: RACE.total }) }}</small></li>
      </ol>
      <button v-if="room.isHost" type="button" class="wide main" @click="backToLobby">{{ t('toLobby') }}</button>
      <p v-else class="hint">{{ t('waitHost') }}</p>
    </template>
  </div>
</template>
