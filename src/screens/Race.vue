<script setup>
import { computed, onBeforeUnmount } from 'vue'
import { leave, room } from '../net/room.js'
import Lobby from '../components/Lobby.vue'
import RaceTrack from '../components/RaceTrack.vue'
import Results from '../components/Results.vue'
import WaitRoom from '../components/WaitRoom.vue'

defineProps({ invite: { type: String, default: '' } })
const emit = defineEmits(['exit'])
const VIEWS = { race: RaceTrack, results: Results, lobby: WaitRoom }
const view = computed(() => VIEWS[room.phase])
onBeforeUnmount(leave)
</script>

<template>
  <component :is="view" v-if="view" :key="room.phase === 'race' ? room.seed : room.phase" @exit="emit('exit')" />
  <Lobby v-else :invite="invite" @exit="emit('exit')" />
</template>
