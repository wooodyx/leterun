<script setup>
import { computed } from 'vue'
import { ICONS, ICON_OF } from '../icons.js'

const props = defineProps({ name: { type: String, required: true }, size: { type: Number, default: 24 }, onKey: Boolean })
const file = computed(() => ICON_OF[props.name] || props.name)
const body = computed(() => (props.onKey && ICONS[`${file.value}-sobre-tecla`]) || ICONS[file.value])
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -- SVG propio, incluido en el proyecto -->
  <svg class="icon" aria-hidden="true" :width="size" :height="size" viewBox="0 0 24 24" v-html="body" />
</template>

<style scoped>
.icon { display: block; flex: none; }
</style>
