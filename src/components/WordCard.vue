<script setup>
defineProps({ text: { type: String, required: true }, active: Boolean, pos: { type: Number, default: 0 }, strict: Boolean })
</script>

<template>
  <span class="word" :class="{ active, strict }" :aria-label="text">
    <span v-for="(c, i) in text" :key="i" aria-hidden="true" :class="{ done: active && i < pos, next: active && i === pos }">{{ c }}</span>
  </span>
</template>
