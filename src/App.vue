<script setup>
import { ref } from 'vue'
import { leave } from './net/room.js'
import { loadRun, saveRun } from './settings.js'
import Adventure from './screens/Adventure.vue'
import Home from './screens/Home.vue'
import Race from './screens/Race.vue'

const invite = ref(new URLSearchParams(location.search).get('sala') || '')
const screen = ref(invite.value ? 'race' : 'home')
const saved = ref(loadRun())

const go = (id) => {
  if (id === 'adventure') { saveRun(null); saved.value = null }
  screen.value = id === 'resume' ? 'adventure' : id
}
const home = () => {
  if (invite.value) { history.replaceState(null, '', location.pathname); invite.value = '' }
  saved.value = loadRun()
  screen.value = 'home'
}
window.addEventListener('pagehide', leave)
</script>

<template>
  <Adventure v-if="screen === 'adventure'" :saved="saved" @exit="home" />
  <Race v-else-if="screen === 'race'" :invite="invite" @exit="home" />
  <Home v-else :saved="saved" @go="go" />
</template>
