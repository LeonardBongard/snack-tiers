<script setup>
// Two tier lists side by side. Same-row snacks are lit with a star, the rest dimmed,
// the biggest split gets a dashed red outline. Tap a sticker for its name and both rows.
import { ref, computed, watch } from 'vue'
import { TIERS, SNACKS, tierByValue } from '../data.js'
import Snack from './Snack.vue'

const props = defineProps({
  a: { type: Array, required: true },
  b: { type: Array, required: true },
  labelA: { type: String, default: 'You' },
  labelB: { type: String, default: 'Them' },
  onlyPlacedByA: { type: Boolean, default: false },
  splitId: { type: Number, default: -1 }
})
const selected = ref(null)
watch(() => [props.a, props.b], () => (selected.value = null))

const agreedIds = computed(() => new Set(SNACKS.filter(s => props.a[s.id] && props.a[s.id] === props.b[s.id]).map(s => s.id)))
function boardFor(list) {
  return TIERS.map(t => ({ tier: t, items: SNACKS.filter(s => list[s.id] === t.value && (!props.onlyPlacedByA || props.a[s.id])) }))
}
const boards = computed(() => [boardFor(props.a), boardFor(props.b)])
const word = v => (v ? (v === 1 ? '“never”' : tierByValue(v).label) : 'not placed')
const caption = computed(() => {
  if (selected.value == null) return 'Tap a sticker to see what it is and where each list put it.'
  const s = SNACKS[selected.value]
  return `${s.name}: ${word(props.a[s.id])} for ${props.labelA.toLowerCase() === 'you' ? 'you' : props.labelA}, ${word(props.b[s.id])} for ${props.labelB.toLowerCase() === 'them' ? 'them' : props.labelB}.`
})
</script>

<template>
  <div>
    <div class="boards">
      <div class="board" v-for="(board, bi) in boards" :key="bi">
        <h3>{{ bi === 0 ? labelA : labelB }}</h3>
        <div v-for="row in board" :key="row.tier.key" class="brow">
          <span class="label" :style="{ background: row.tier.color }">{{ row.tier.label }}</span>
          <span class="placed">
            <button v-for="s in row.items" :key="s.id" class="mini"
                    :class="{ lit: agreedIds.has(s.id), dim: !agreedIds.has(s.id), split: splitId === s.id, sel: selected === s.id }"
                    :style="{ background: `hsl(${s.hue} 95% 82%)` }" :title="s.name" :aria-label="s.name"
                    @click="selected = selected === s.id ? null : s.id"><Snack :draw="s.draw" /></button>
          </span>
        </div>
      </div>
    </div>
    <p class="caption" aria-live="polite">{{ caption }}
      <span class="legend"><span class="mini lit legend-star">★</span> same row</span>
      <span v-if="splitId >= 0" class="legend"><span class="mini split legend-split"></span> widest gap</span>
    </p>
  </div>
</template>
