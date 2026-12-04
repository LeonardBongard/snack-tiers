<script setup>
// 8-spoke radar. "You" (a) is a filled shape, the other (b) a dashed outline on top.
// Spokes in pages.json order, clockwise from the top. Smooth closed curves.
import { computed } from 'vue'
import { TRAITS } from '../data.js'

const props = defineProps({
  a: { type: Array, required: true },
  b: { type: Array, default: null },
  labelA: { type: String, default: 'You' },
  labelB: { type: String, default: 'Them' },
  title: { type: String, default: '' }
})

const W = 360, H = 330, CX = 180, CY = 165, R = 108
const ang = i => -Math.PI / 2 + (i * 2 * Math.PI) / 8
const rad = v => R * (0.1 + 0.9 * (v / 15))
const pt = (i, v) => [CX + Math.cos(ang(i)) * rad(v), CY + Math.sin(ang(i)) * rad(v)]
const f = n => n.toFixed(1)

// Smooth closed curve: the radius is interpolated around the circle with a periodic
// Catmull-Rom spline (in angle, not in x/y), so peaks become rounded lobes, not spikes.
function smooth(vals) {
  const n = vals.length, STEPS = 12
  const r = vals.map(rad)
  const pts = []
  for (let i = 0; i < n; i++) {
    const r0 = r[(i - 1 + n) % n], r1 = r[i], r2 = r[(i + 1) % n], r3 = r[(i + 2) % n]
    for (let k = 0; k < STEPS; k++) {
      const t = k / STEPS, t2 = t * t, t3 = t2 * t
      let v = 0.5 * (2 * r1 + (-r0 + r2) * t + (2 * r0 - 5 * r1 + 4 * r2 - r3) * t2 + (-r0 + 3 * r1 - 3 * r2 + r3) * t3)
      v = Math.max(R * 0.06, Math.min(R * 1.04, v))
      const a = ang(i + t)
      pts.push([CX + Math.cos(a) * v, CY + Math.sin(a) * v])
    }
  }
  return 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L') + 'Z'
}

const pathA = computed(() => smooth(props.a))
const pathB = computed(() => (props.b ? smooth(props.b) : ''))
const rings = [3.75, 7.5, 11.25, 15].map(v => {
  const pts = TRAITS.map((_, i) => pt(i, v).map(f).join(','))
  return pts.join(' ')
})
const spokes = TRAITS.map((name, i) => {
  const [x, y] = pt(i, 15)
  const lx = CX + Math.cos(ang(i)) * (R + 20), ly = CY + Math.sin(ang(i)) * (R + 22)
  const c = Math.cos(ang(i))
  const anchor = Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end'
  const dy = Math.sin(ang(i)) < -0.9 ? -10 : Math.sin(ang(i)) > 0.9 ? 6 : -2
  return { name, x, y, lx: lx + (anchor === 'start' ? -6 : anchor === 'end' ? 6 : 0), ly: ly + dy, anchor, i }
})
const ptsA = computed(() => props.a.map((v, i) => pt(i, v)))
const ptsB = computed(() => (props.b ? props.b.map((v, i) => pt(i, v)) : []))
const desc = computed(() => TRAITS.map((t, i) => `${t}: ${props.labelA} ${props.a[i]}` + (props.b ? `, ${props.labelB} ${props.b[i]}` : '')).join('; '))
</script>

<template>
  <figure class="radar">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="`${title || 'Trait chart'} (0 to 15). ${desc}`">
      <polygon v-for="(r, k) in rings" :key="k" :points="r" class="ring" :class="{ outer: k === 3 }" />
      <line v-for="s in spokes" :key="'s' + s.i" :x1="CX" :y1="CY" :x2="s.x" :y2="s.y" class="spoke" />
      <path :d="pathA" class="shape-a" />
      <path v-if="b" :d="pathB" class="shape-b-halo" />
      <path v-if="b" :d="pathB" class="shape-b" />
      <circle v-for="(p, i) in ptsA" :key="'a' + i" :cx="p[0]" :cy="p[1]" r="3.6" class="dot-a" />
      <circle v-for="(p, i) in ptsB" :key="'b' + i" :cx="p[0]" :cy="p[1]" r="3.8" class="dot-b" />
      <g v-for="s in spokes" :key="'l' + s.i" class="lab">
        <text :x="s.lx" :y="s.ly" :text-anchor="s.anchor" class="lab-name">{{ s.name }}</text>
        <text :x="s.lx" :y="s.ly + 16" :text-anchor="s.anchor" class="lab-val">{{ a[s.i] }}<template v-if="b"> · {{ b[s.i] }}</template></text>
      </g>
    </svg>
    <figcaption class="radar-legend">
      <span><svg width="30" height="16" aria-hidden="true"><rect x="2" y="2" width="26" height="12" rx="6" class="key-a" /></svg>{{ labelA }}</span>
      <span v-if="b"><svg width="30" height="16" aria-hidden="true"><rect x="2" y="2" width="26" height="12" rx="6" class="key-b" /></svg>{{ labelB }}</span>
      <small v-if="b" class="radar-note">Numbers under each trait: {{ labelA.toLowerCase() }} · {{ labelB.toLowerCase() }}, out of 15.</small>
      <small v-else class="radar-note">Numbers under each trait are out of 15.</small>
    </figcaption>
  </figure>
</template>

<style scoped>
.radar { margin: 0; }
.radar > svg { display: block; width: 100%; max-width: 440px; height: auto; margin: 0 auto; overflow: visible; }
.ring { fill: none; stroke: #17111f; stroke-opacity: .16; stroke-width: 1.2; }
.ring.outer { stroke-opacity: .35; stroke-width: 1.6; }
.spoke { stroke: #17111f; stroke-opacity: .2; stroke-width: 1.2; }
.shape-a { fill: #ffe14d; fill-opacity: .9; stroke: #17111f; stroke-width: 2.6; stroke-linejoin: round; }
.shape-b-halo { fill: none; stroke: #fff; stroke-width: 6.5; stroke-linejoin: round; opacity: .9; }
.shape-b { fill: none; stroke: #7b1fff; stroke-width: 3.2; stroke-dasharray: 8 6; stroke-linecap: round; stroke-linejoin: round; }
.dot-a { fill: #17111f; }
.dot-b { fill: #fff; stroke: #7b1fff; stroke-width: 2.4; }
.lab-name { font-weight: 900; font-size: 17px; fill: #17111f; }
.lab-val { font-size: 14px; font-weight: 700; fill: #5c5368; font-family: ui-monospace, monospace; }
.radar-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; font-weight: 800; margin-top: 4px; }
.radar-legend span { display: inline-flex; align-items: center; gap: 6px; }
.radar-note { flex-basis: 100%; text-align: center; font-weight: 600; color: #5c5368; }
.key-a { fill: #ffe14d; stroke: #17111f; stroke-width: 2.4; }
.key-b { fill: #fff; stroke: #7b1fff; stroke-width: 2.6; stroke-dasharray: 5 3.5; }
</style>
