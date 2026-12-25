<script setup>
import { onBeforeUnmount } from 'vue'
import { leave, room } from '../net/room.js'
import { t } from '../i18n.js'
import Lobby from '../components/Lobby.vue'
import RaceTrack from '../components/RaceTrack.vue'

defineProps({ invite: { type: String, default: '' } })
const emit = defineEmits(['exit'])
onBeforeUnmount(leave)
</script>

<template>
  <section class="screen">
    <header class="hud">
      <button type="button" class="quiet" @click="emit('exit')">{{ t('back') }}</button>
      <span class="hud-title">{{ t('race') }} <small>{{ room.code }}</small></span>
    </header>
    <RaceTrack v-if="room.phase === 'race'" :key="room.seed" />
    <Lobby v-else :invite="invite" />
  </section>
</template>
