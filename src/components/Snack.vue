<script setup>
import { computed } from 'vue'
import { drawSnack } from '../stickers.js'
const cache = new Map()
const props = defineProps({ draw: { type: String, required: true } })
const svg = computed(() => {
  if (!cache.has(props.draw)) cache.set(props.draw, drawSnack(props.draw))
  return cache.get(props.draw)
})
</script>

<template>
  <svg class="snack-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false" v-html="svg"></svg>
</template>
