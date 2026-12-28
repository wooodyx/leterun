<script setup>
import { ref } from 'vue'
import { leave } from './net/room.js'
import { loadRun } from './settings.js'
import KeyboardButton from './components/KeyboardButton.vue'
import Adventure from './screens/Adventure.vue'
import Home from './screens/Home.vue'
import HowTo from './screens/HowTo.vue'
import Race from './screens/Race.vue'
import Settings from './screens/Settings.vue'

const invite = ref(new URLSearchParams(location.search).get('sala') || '')
const screen = ref(invite.value ? 'race' : 'home')
const saved = ref(loadRun())

const go = (id) => {
  if (id === 'adventure') saved.value = null // la guardada se reemplaza al elegir héroe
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
  <HowTo v-else-if="screen === 'help'" :saved="saved" @exit="home" @go="go" />
  <Settings v-else-if="screen === 'settings'" @exit="home" />
  <Home v-else :saved="saved" @go="go" />
  <KeyboardButton />
</template>
