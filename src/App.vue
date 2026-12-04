<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import {
  TIERS, tierByValue, SNACKS, TRAITS, N, PAGE_ID, traitsOf, packBytes, shortCode, longCode, readCode,
  coarse, visitorPayload, bitName, MIN_SHARED, makeCrowd, findTwin, CROWD_SIZE, DETAIL_BYTES
} from './data.js'
import Snack from './components/Snack.vue'
import Radar from './components/Radar.vue'
import TierBoards from './components/TierBoards.vue'

const MIN_TO_REVEAL = 12
const LS_KEY = 'sn2-snack-tiers-remembered-code'
const crowdData = makeCrowd()
const CROWD_TXT = CROWD_SIZE.toLocaleString('en-GB')

// ---------- state (in memory; the fragment holds the code) ----------
const screen = ref('intro') // intro | tier | reveal | compare
const order = ref([])
const pos = ref(0)
const ratings = ref(new Array(N).fill(0))
const history = ref([]) // {id, kind:'place'|'skip'}
const skipped = ref(0)
const t0 = ref(0)
const t1 = ref(0)
const restored = ref(false)
const remember = ref(false)
const showPrivacy = ref(false)
const copied = ref('')
const lastPlaced = ref(null)

function shuffle(a) {
  const r = a.slice()
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[r[i], r[j]] = [r[j], r[i]] }
  return r
}

// ---------- fragment ----------
function readFragment() {
  const p = new URLSearchParams(location.hash.slice(1))
  return { me: p.get('me'), a: p.get('a'), c: p.get('c') || p.get('t') }
}
function writeFragment() {
  const p = new URLSearchParams()
  if (placedCount.value) p.set('me', myLong.value)
  if (screen.value === 'compare' && cmp.value) {
    if (!cmp.value.mine) p.set('a', cmp.value.A.long || cmp.value.A.short)
    p.set('c', cmp.value.B.long || cmp.value.B.short)
  } else if (pendingFriend.value) {
    // keep a friend's waiting code in the address, so a reload does not lose it
    try { const w = readCode(inputB.value); p.set('c', w.long || w.short) } catch (e) { /* not a code yet */ }
  }
  const h = p.toString().replace(/%2D/gi, '-')
  try { window.history.replaceState(null, '', h ? '#' + h : location.pathname + location.search) } catch (e) { /* ignore */ }
}

onMounted(() => {
  const f = readFragment()
  let me = null
  try { if (f.me) me = readCode(f.me) } catch (e) { me = null }
  try {
    const saved = localStorage.getItem(LS_KEY)
    if (saved) { remember.value = true; if (!me) { try { me = readCode(saved) } catch (e) { me = null } } }
  } catch (e) { /* storage blocked: fine */ }
  if (me && me.ratings) {
    ratings.value = me.ratings
    restored.value = true
    screen.value = 'reveal'
  }
  if (f.a && f.c) openPair(f.a, f.c)
  else if (f.c) {
    // a friend's link: with a list of your own, go straight to the comparison;
    // without one, stay on the intro, which says what to do
    inputB.value = f.c
    if (me) openCompare(true)
  } else if (me) writeFragment()
  window.addEventListener('keydown', onKey)
  window.addEventListener('hashchange', onHash)
})
onBeforeUnmount(() => { window.removeEventListener('keydown', onKey); window.removeEventListener('hashchange', onHash) })
// a link pasted into this same tab only changes the fragment, so pick it up here
function onHash() {
  const f = readFragment()
  if (f.a && f.c) { if (!cmp.value || cmp.value.mine) openPair(f.a, f.c) }
  else if (f.c && f.c !== (cmp.value && (cmp.value.B.long || cmp.value.B.short))) { inputB.value = f.c; openCompare(true) }
}

// ---------- tiering ----------
const placedCount = computed(() => ratings.value.filter(Boolean).length)
const current = computed(() => (screen.value === 'tier' && pos.value < order.value.length ? SNACKS[order.value[pos.value]] : null))
const rowItems = computed(() => {
  const rows = {}
  TIERS.forEach(t => (rows[t.value] = []))
  history.value.forEach(h => { if (h.kind === 'place') rows[ratings.value[h.id]]?.push(SNACKS[h.id]) })
  return rows
})

function start() {
  order.value = shuffle(SNACKS.map(s => s.id))
  pos.value = 0
  ratings.value = new Array(N).fill(0)
  history.value = []
  skipped.value = 0
  restored.value = false
  t0.value = performance.now()
  t1.value = 0
  screen.value = 'tier'
  nextTick(() => window.scrollTo(0, 0))
}
function place(value) {
  const s = current.value
  if (!s) return
  ratings.value[s.id] = value
  history.value.push({ id: s.id, kind: 'place' })
  lastPlaced.value = s.id
  advance()
}
function skip() {
  const s = current.value
  if (!s) return
  skipped.value++
  history.value.push({ id: s.id, kind: 'skip' })
  advance()
}
function undo() {
  const h = history.value.pop()
  if (!h) return
  if (h.kind === 'place') ratings.value[h.id] = 0
  else skipped.value--
  pos.value = Math.max(0, pos.value - 1)
}
function advance() {
  drag.x = drag.y = 0
  pos.value++
  if (pos.value >= order.value.length) reveal()
}
function reveal() {
  if (placedCount.value < 1) return
  t1.value = performance.now()
  screen.value = 'reveal'
  writeFragment()
  if (remember.value) saveRemember()
  if (pendingFriend.value) { openCompare(true); return }
  nextTick(() => window.scrollTo(0, 0))
}

// ---------- drag ----------
const rowEls = ref([])
const drag = reactive({ active: false, x: 0, y: 0, sx: 0, sy: 0, hover: null, id: null })
function rowAt(x, y) {
  for (let i = 0; i < rowEls.value.length; i++) {
    const r = rowEls.value[i]?.getBoundingClientRect()
    if (r && y >= r.top && y <= r.bottom && x >= r.left - 30 && x <= r.right + 30) return TIERS[i].value
  }
  return null
}
function onDown(e) {
  if (!current.value) return
  drag.active = true
  drag.sx = e.clientX; drag.sy = e.clientY
  drag.x = drag.y = 0
  drag.hover = null
  drag.id = e.pointerId
  e.currentTarget.setPointerCapture?.(e.pointerId)
}
function onMove(e) {
  if (!drag.active || e.pointerId !== drag.id) return
  drag.x = e.clientX - drag.sx
  drag.y = e.clientY - drag.sy
  drag.hover = rowAt(e.clientX, e.clientY)
}
function onUp(e) {
  if (!drag.active || e.pointerId !== drag.id) return
  drag.active = false
  const target = drag.hover
  drag.hover = null
  if (target) place(target)
  else { drag.x = 0; drag.y = 0 }
}

function onKey(e) {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return
  if (e.key === 'Escape' && showPrivacy.value) { showPrivacy.value = false; return }
  if (screen.value === 'intro' && e.key === 'Enter' && e.target === document.body) { start(); return }
  if (screen.value !== 'tier') return
  const k = e.key.toLowerCase()
  const map = { s: 5, a: 4, b: 3, c: 2, n: 1, 1: 5, 2: 4, 3: 3, 4: 2, 5: 1 }
  if (map[k]) { e.preventDefault(); place(map[k]) }
  else if (k === 'x' || k === ' ' || k === 'arrowright') { e.preventDefault(); skip() }
  else if (k === 'z' || k === 'backspace') { e.preventDefault(); undo() }
  else if (k === 'enter' && placedCount.value >= MIN_TO_REVEAL) reveal()
}

// ---------- my codes ----------
const myTraits = computed(() => traitsOf(ratings.value))
const myShort = computed(() => shortCode(myTraits.value))
const myLong = computed(() => longCode(myTraits.value, ratings.value))
const longLink = computed(() => location.origin + location.pathname + '#c=' + myLong.value)
const shortPretty = computed(() => myShort.value.split('-'))
const pageUrl = () => location.origin + location.pathname
const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'
async function shareLink(url, which, text) {
  if (canShare) {
    try { await navigator.share({ title: 'Snack Tiers', text, url }); return } catch (e) {
      if (e && e.name === 'AbortError') return
    }
  }
  copy(url, which)
}

// ---------- words shared by reveal and compare ----------
const tierWord = v => (v === 1 ? '“never”' : tierByValue(v).label)
const lean = v => (v >= 11 ? 'lean toward it' : v <= 4 ? 'lean away from it' : 'sit near the middle')

// a, b: trait arrays. who: { a: 'you', b: 'them' }
function traitSentences(a, b, who) {
  const diffs = TRAITS.map((name, i) => ({ name, i, d: Math.abs(a[i] - b[i]), x: Math.abs((a[i] + b[i]) / 2 - 7.5) }))
  const close = diffs.slice().sort((p, q) => p.d - q.d || q.x - p.x)[0]
  const far = diffs.slice().sort((p, q) => q.d - p.d || q.x - p.x)[0]
  const both = lean(a[close.i]) === lean(b[close.i]) ? `you both ${lean(a[close.i])}` : 'nearly level'
  const closeTxt = close.d >= 4
    ? `No trait lines up closely; the nearest is ${close.name}: ${a[close.i]} for ${who.a}, ${b[close.i]} for ${who.b}, out of 15.`
    : who.pair
    ? `Closest on ${close.name}: ${a[close.i]} for ${who.a}, ${b[close.i]} for ${who.b}, out of 15.`
    : `You’re closest on ${close.name}: ${both} (${a[close.i]} and ${b[close.i]} out of 15).`
  let farTxt
  if (far.d <= 2) farTxt = `No trait is more than ${far.d} apart. The widest is ${far.name}: ${a[far.i]} for ${who.a}, ${b[far.i]} for ${who.b}.`
  else farTxt = `${who.pair ? 'Furthest apart' : 'You differ most'} on ${far.name}: ${a[far.i]} for ${who.a}, ${b[far.i]} for ${who.b}.`
  return { closeTxt, farTxt }
}

function itemCompare(a, b) {
  const shared = SNACKS.filter(s => a[s.id] && b[s.id])
  const agreed = shared.filter(s => a[s.id] === b[s.id])
  const near = shared.filter(s => Math.abs(a[s.id] - b[s.id]) === 1)
  let split = null
  shared.forEach(s => {
    const d = Math.abs(a[s.id] - b[s.id]), loud = Math.max(a[s.id], b[s.id])
    if (!split || d > split.d || (d === split.d && loud > split.loud)) split = { s, d, loud, a: a[s.id], b: b[s.id] }
  })
  return { shared, agreed, near, split }
}

// ---------- reveal (simulated twin) ----------
const twin = computed(() => (screen.value === 'reveal' && placedCount.value ? findTwin(myTraits.value, crowdData) : null))
const twinRatings = computed(() => twin.value?.profile.ratings || [])
const twinItems = computed(() => itemCompare(ratings.value, twinRatings.value))
const twinWords = computed(() => (twin.value ? traitSentences(myTraits.value, twin.value.profile.traits, { a: 'you', b: 'your twin' }) : null))
const pct = (s, v) => Math.round(crowdData.freq[s.id][v] * 100)
const rareAgreements = computed(() =>
  twinItems.value.agreed
    .map(s => ({ s, v: ratings.value[s.id], p: pct(s, ratings.value[s.id]) }))
    .sort((x, y) => x.p - y.p || y.v - x.v)
    .slice(0, 3))

const perTrait = computed(() => (twin.value ? twin.value.d / Math.sqrt(8) : 0))
const closenessText = computed(() => {
  const t = twin.value
  if (!t) return ''
  const per = perTrait.value
  if (per > 2.6)
    return `Nobody here is very near you. The closest of ${CROWD_TXT} is still about ${per.toFixed(1)} points apart per trait, on a 0–15 scale. Your mix is unusual in this crowd, so this twin is the nearest neighbour rather than a mirror.`
  const how = per <= 0.8 ? 'Very close' : per <= 1.6 ? 'Close' : 'Fairly close'
  const others = t.nearly === 0 ? 'Nobody else came that close.' :
    t.nearly === 1 ? 'One other list came nearly as close.' : `${t.nearly} others came nearly as close.`
  return `${how}: the nearest of ${CROWD_TXT} people here, on average ${per.toFixed(1)} points apart per trait on a 0–15 scale. ${others}`
})

const splitText = computed(() => {
  const b = twinItems.value.split
  if (!b) return ''
  const name = b.s.name.toLowerCase()
  if (b.d <= 1) return `There isn’t really a split. The widest gap is one row, on ${name}. That’s rare.`
  if (b.a > b.b)
    return `The one real difference is ${name}: ${tierWord(b.a)} for you, ${tierWord(b.b)} for them. Nobody has to be talked round. At a shared table it just means more ${name} for you.`
  return `The one real difference is ${name}: ${tierWord(b.b)} for them, ${tierWord(b.a)} for you. That’s allowed. Everything else lines up well enough that this is the exception, not the rule.`
})
const leadText = computed(() => {
  const { agreed, near, shared } = twinItems.value
  if (!shared.length) return 'You haven’t placed any of the same snacks, so there is nothing to line up item by item.'
  return `Of the ${shared.length} snacks you both placed, ${agreed.length} landed in exactly the same row` +
    (near.length ? ` and ${near.length} more ${near.length === 1 ? 'was' : 'were'} just one row apart.` : '.')
})

const stats = computed(() => {
  const secs = t1.value && t0.value ? (t1.value - t0.value) / 1000 : 0
  const placed = history.value.filter(h => h.kind === 'place').length
  return { decisions: placed, skipped: skipped.value, secs, perMin: secs ? placed / (secs / 60) : 0 }
})
function fmtTime(s) {
  const m = Math.floor(s / 60), r = Math.round(s % 60)
  return m ? `${m} min ${r} s` : `${r} s`
}

// ---------- compare two real codes ----------
const inputA = ref('')
const inputB = ref('')
const useMine = ref(true)
const errA = ref('')
const errB = ref('')
const cmp = ref(null)
const hasMine = computed(() => placedCount.value > 0)
const cameFrom = ref('intro')

function openCompare(auto = false) {
  cameFrom.value = screen.value === 'compare' ? cameFrom.value : screen.value
  useMine.value = hasMine.value
  errA.value = errB.value = ''
  cmp.value = null
  screen.value = 'compare'
  if (auto && inputB.value && hasMine.value) { runCompare(); if (cmp.value) return }
  else writeFragment()
  nextTick(() => window.scrollTo(0, 0))
}
function runCompare() {
  errA.value = errB.value = ''
  let A = null, B = null
  if (useMine.value && hasMine.value) A = { traits: myTraits.value, ratings: ratings.value, short: myShort.value, long: myLong.value }
  else {
    try { A = readCode(inputA.value) } catch (e) { errA.value = e.message }
  }
  try { B = readCode(inputB.value) } catch (e) { errB.value = e.message }
  if (!A || !B) { cmp.value = null; writeFragment(); return }
  const mine = useMine.value && hasMine.value
  cmp.value = {
    A, B, mine,
    labelA: mine ? 'You' : 'First',
    labelB: mine ? 'Them' : 'Second',
    words: traitSentences(A.traits, B.traits, mine ? { a: 'you', b: 'them' } : { a: 'the first', b: 'the second', pair: true }),
    items: A.ratings && B.ratings ? itemCompare(A.ratings, B.ratings) : null,
    same: A.short === B.short
  }
  writeFragment()
  nextTick(() => document.getElementById('cmp-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
// a link that carries both codes: open the comparison with neither side being "you"
function openPair(a, c) {
  inputA.value = a
  inputB.value = c
  openCompare(false)
  useMine.value = false
  runCompare()
}
const cmpLink = computed(() => (cmp.value
  ? pageUrl() + '#a=' + (cmp.value.A.long || cmp.value.A.short) + '&c=' + (cmp.value.B.long || cmp.value.B.short)
  : ''))
function clearCompare() {
  cmp.value = null
  inputB.value = ''
  writeFragment()
}
function leaveCompare() {
  cmp.value = null
  screen.value = hasMine.value ? 'reveal' : 'intro'
  writeFragment()
  nextTick(() => window.scrollTo(0, 0))
}
const cmpSplitText = computed(() => {
  const it = cmp.value?.items
  if (!it || !it.split) return ''
  const b = it.split, name = b.s.name.toLowerCase()
  const [wa, wb] = cmp.value.mine ? ['you', 'them'] : ['the first', 'the second']
  if (b.d <= 1) return `No snack is more than one row apart. The widest gap is ${name}.`
  return `The widest gap is ${name}: ${tierWord(b.a)} for ${wa}, ${tierWord(b.b)} for ${wb}.`
})
const cmpLead = computed(() => {
  const it = cmp.value?.items
  if (!it) return ''
  if (!it.shared.length) return 'These two lists have no snack in common, so there is nothing to line up item by item.'
  return `Of the ${it.shared.length} snacks both lists placed, ${it.agreed.length} ${it.agreed.length === 1 ? 'sits' : 'sit'} in exactly the same row` +
    (it.near.length ? ` and ${it.near.length} more ${it.near.length === 1 ? 'is' : 'are'} one row apart.` : '.')
})
const pendingFriend = computed(() => !!inputB.value.trim() && !cmp.value)

// ---------- copy ----------
async function copy(text, which) {
  try { await navigator.clipboard.writeText(text) } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select()
    try { document.execCommand('copy') } catch (e2) { /* ignore */ }
    ta.remove()
  }
  copied.value = which
  setTimeout(() => { if (copied.value === which) copied.value = '' }, 1600)
}

// ---------- remember / forget ----------
function saveRemember() { try { localStorage.setItem(LS_KEY, myLong.value) } catch (e) { /* ignore */ } }
function toggleRemember() {
  remember.value = !remember.value
  if (remember.value) saveRemember()
  else try { localStorage.removeItem(LS_KEY) } catch (e) { /* ignore */ }
}
function forget() {
  try { localStorage.removeItem(LS_KEY) } catch (e) { /* ignore */ }
  try { sessionStorage.clear() } catch (e) { /* ignore */ }
  remember.value = false
  ratings.value = new Array(N).fill(0)
  history.value = []
  skipped.value = 0
  restored.value = false
  showPrivacy.value = false
  cmp.value = null
  inputA.value = inputB.value = ''
  try { window.history.replaceState(null, '', location.pathname + location.search) } catch (e) { /* ignore */ }
  screen.value = 'intro'
}

// ---------- privacy panel ----------
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join(' ')
const panel = computed(() => {
  if (!showPrivacy.value) return null
  const pay = visitorPayload(myTraits.value, crowdData)
  const lv = coarse(myTraits.value)
  const nearest = findTwin(myTraits.value, crowdData).profile
  const res = performance.getEntriesByType('resource').map(r => r.name)
  let ls = null
  try { ls = localStorage.getItem(LS_KEY) } catch (e) { ls = null }
  let ss = 0
  try { ss = sessionStorage.length } catch (e) { ss = 0 }
  return {
    pay,
    payloadHex: pay.bytes.length ? hex(pay.bytes) : '(nothing)',
    sentBits: pay.sent.length ? pay.sent.join('').replace(/(.{8})(?=.)/, '$1 ') : '(no bits)',
    bitRows: pay.all.map((v, i) => ({ i, name: bitName(i), v, sent: i < pay.k })),
    levels: lv,
    twinInSet: pay.candidates.includes(nearest),
    shortHex: hex(Uint8Array.from(myTraits.value.reduce((acc, v, i) => (i % 2 ? (acc[acc.length - 1] |= v, acc) : (acc.push(v << 4), acc)), []))),
    detailHex: hex(packBytes(ratings.value)),
    requestLine: `GET ${location.pathname}${location.search} HTTP/1.1\nHost: ${location.host}`,
    fragment: location.hash || '(empty)',
    resources: [location.href.split('#')[0], ...res].map(u => ({ u, own: new URL(u).origin === location.origin })),
    cookies: document.cookie || 'none',
    ls, ss,
    rows: SNACKS.filter(s => ratings.value[s.id]).map(s => ({ s, t: tierWord(ratings.value[s.id]) }))
  }
})

function rot(id) { return ((id * 37) % 11) - 5 }
function bg(s) { return `hsl(${s.hue} 95% 82%)` }
const rowLimit = typeof window !== 'undefined' && window.innerWidth > 700 ? 15 : 9
const decoSnacks = [0, 6, 9, 42, 20, 23, 11, 37, 31, 34, 19, 45, 25, 50].map(i => SNACKS[i])
</script>

<template>
  <main class="page" :class="'on-' + screen">
    <!-- INTRO -->
    <section v-if="screen === 'intro'" class="intro">
      <div class="sheet">
        <h1 class="title-sticker"><span>SNACK</span><span>TIERS</span></h1>
        <p class="big">Drag snacks into rows, from S down to “never”. Then send your list to a friend and see the two side by side.</p>
        <ul class="facts">
          <li><b>About two minutes.</b> {{ N }} snacks. Place at least {{ MIN_TO_REVEAL }}; more makes the match sharper.</li>
          <li><b>No account, no name.</b> Your list becomes a short code you can keep. Nothing is sent anywhere.</li>
          <li><b>Keyboard:</b> S A B C N (or 1–5) to place, X to skip, Z to undo.</li>
        </ul>
        <p v-if="pendingFriend" class="friend-note">Someone sent you their snack list. Make your own, and the two will be shown side by side.</p>
        <div class="intro-actions">
          <button class="btn go" @click="start">Start tiering →</button>
          <button class="btn" @click="openCompare()">Compare with someone</button>
        </div>
      </div>
      <div class="deco" aria-hidden="true">
        <span v-for="s in decoSnacks" :key="s.id" class="sticker tiny" :style="{ background: bg(s), '--r': rot(s.id) + 'deg' }"><Snack :draw="s.draw" /></span>
      </div>
    </section>

    <!-- TIERING -->
    <section v-else-if="screen === 'tier'" class="tiering">
      <header class="bar">
        <span class="count">{{ placedCount }} placed · {{ order.length - pos }} left</span>
        <button class="btn small" :disabled="!history.length" @click="undo">Undo</button>
        <button class="btn small hot" :disabled="placedCount < MIN_TO_REVEAL" @click="reveal">
          {{ placedCount < MIN_TO_REVEAL ? `Twin after ${MIN_TO_REVEAL - placedCount} more` : 'Show my twin →' }}
        </button>
      </header>

      <div class="card-zone">
        <div v-if="current" :key="current.id" class="card sticker"
             :class="{ dragging: drag.active }"
             :style="{ background: bg(current), transform: `translate(${drag.x}px, ${drag.y}px) rotate(${rot(current.id) + drag.x / 25}deg)` }"
             @pointerdown="onDown" @pointermove="onMove" @pointerup="onUp" @pointercancel="onUp"
             role="img" :aria-label="current.name">
          <span class="art"><Snack :draw="current.draw" /></span>
          <span class="name">{{ current.name }}</span>
        </div>
        <button class="btn small skip" @click="skip">Don’t know it · skip</button>
      </div>

      <div class="rows" aria-label="Tier rows: tap a row to place the card there">
        <button v-for="(t, i) in TIERS" :key="t.key" :ref="el => (rowEls[i] = el)"
                class="row" :class="{ hover: drag.hover === t.value }"
                @click="place(t.value)" :aria-label="`Place in ${t.label}: ${t.hint}`">
          <span class="label" :style="{ background: t.color }">{{ t.label }}</span>
          <span class="placed">
            <span v-for="s in rowItems[t.value].slice(-rowLimit)" :key="s.id" class="mini" :class="{ pop: s.id === lastPlaced }"
                  :style="{ background: bg(s) }" :title="s.name"><Snack :draw="s.draw" /></span>
            <span v-if="rowItems[t.value].length > rowLimit" class="more">+{{ rowItems[t.value].length - rowLimit }}</span>
            <span v-if="!rowItems[t.value].length" class="hint">{{ t.hint }}</span>
          </span>
        </button>
      </div>
      <p class="help">Drag the sticker onto a row, or tap a row.</p>
    </section>

    <!-- REVEAL -->
    <section v-else-if="screen === 'reveal'" class="reveal">
      <div class="sheet head">
        <p class="sim-flag">This twin is simulated. It is one of {{ CROWD_TXT }} made-up tier lists generated in your browser, not a real person. For a real one, send your list to a friend below.</p>
        <p v-if="pendingFriend" class="friend-note">A code someone gave you is waiting.
          <button class="btn small" @click="openCompare(true)">Compare with it →</button></p>
        <h1 class="title-sticker small"><span>YOUR SNACK</span><span>TWIN</span></h1>
        <p class="sub"><span class="mono">{{ twin?.profile.label }}</span></p>
        <p class="big">{{ closenessText }}</p>
        <ol class="funnel" aria-label="How the twin was found">
          <li v-for="(st, i) in twin?.steps" :key="i"><b>{{ st.n.toLocaleString('en-GB') }}</b><span>{{ st.label }}</span></li>
        </ol>
      </div>

      <div class="sheet chart-sheet">
        <h2>Your shape and theirs</h2>
        <Radar :a="myTraits" :b="twin.profile.traits" label-a="You" label-b="Twin (simulated)" title="You and your simulated twin" />
        <p class="chart-words">{{ twinWords.closeTxt }} {{ twinWords.farTxt }}</p>
      </div>

      <div v-if="rareAgreements.length" class="sheet agreements">
        <h2>Where you match, specifically</h2>
        <p class="lead">{{ leadText }}</p>
        <ul>
          <li v-for="r in rareAgreements" :key="r.s.id">
            <span class="sticker mid" :style="{ background: bg(r.s), '--r': rot(r.s.id) + 'deg' }"><Snack :draw="r.s.draw" /></span>
            <span>You both put <b>{{ r.s.name }}</b> in <b>{{ tierWord(r.v) }}</b>.
              <template v-if="r.p < 30"> Only {{ r.p }}% of the crowd did.</template>
              <template v-else> So did {{ r.p }}% of the crowd, so you’re in good company.</template></span>
          </li>
        </ul>
      </div>
      <p v-else class="sheet lead">{{ leadText }}</p>

      <TierBoards :a="ratings" :b="twinRatings" label-a="You" label-b="Twin" only-placed-by-a
                  :split-id="twinItems.split && twinItems.split.d >= 2 ? twinItems.split.s.id : -1" />

      <div v-if="twinItems.split" class="sheet split-box">
        <h2>The one big difference</h2>
        <p><span class="sticker mid" :style="{ background: bg(twinItems.split.s), '--r': '-4deg' }"><Snack :draw="twinItems.split.s.draw" /></span>{{ splitText }}</p>
      </div>

      <p class="closing">That’s the whole thing. Nothing to answer, nobody to message. It’s just good to know a list like yours isn’t strange.</p>

      <div class="sheet compare-cta">
        <h2>Compare with a friend</h2>
        <p>Send your list. They make their own, and you both see the two side by side: two shapes on one chart, and every snack row by row.</p>
        <div class="code-row">
          <button class="btn go" @click="shareLink(longLink, 'send', 'My snack tier list. Make yours and see the two side by side.')">
            {{ copied === 'send' ? 'Link copied ✓' : canShare ? 'Send my list →' : 'Copy my link' }}</button>
          <button class="btn small" @click="openCompare()">I have their code</button>
        </div>
      </div>

      <div class="sheet code-box">
        <h2>Your code</h2>
        <p>Your taste in eight numbers. Short enough to read out. We keep nothing; it’s yours.</p>
        <div class="short-code" aria-label="Your short code">
          <span class="sc-page">{{ shortPretty[0] }}</span><span class="sc-dash">-</span><span class="sc-body">{{ shortPretty[1] }}</span><span class="sc-dash">-</span><span class="sc-check">{{ shortPretty[2] }}</span>
        </div>
        <div class="code-row">
          <button class="btn hot" @click="copy(myShort, 'short')">{{ copied === 'short' ? 'Copied ✓' : 'Copy code' }}</button>
          <button class="btn small" @click="copy(longLink, 'long')">{{ copied === 'long' ? 'Link copied ✓' : 'Copy long link' }}</button>
        </div>
        <p class="note">The long link also carries every snack you placed, so the other person can see both tier lists item by item. The code sits after the <code>#</code>, which browsers never send to a server.</p>
        <details class="long-detail"><summary>Show the long code</summary><code class="code">{{ myLong }}</code></details>
      </div>

      <div class="sheet stats">
        <h2>Your session (stays on this device)</h2>
        <p v-if="restored">Restored from your code, so there are no timing stats for this visit.</p>
        <dl v-else>
          <div><dt>Decisions</dt><dd>{{ stats.decisions }}</dd></div>
          <div><dt>Total time</dt><dd>{{ fmtTime(stats.secs) }}</dd></div>
          <div><dt>Per minute</dt><dd>{{ stats.perMin.toFixed(1) }}</dd></div>
          <div><dt>Skipped</dt><dd>{{ stats.skipped }}</dd></div>
        </dl>
      </div>

      <div class="sheet actions">
        <button class="btn hot" @click="showPrivacy = true">What would leave your device?</button>
        <label class="toggle"><input type="checkbox" :checked="remember" @change="toggleRemember" /> Remember me on this device</label>
        <button class="btn small" @click="forget">Forget me</button>
        <button class="btn small" @click="start">Tier again</button>
      </div>
    </section>

    <!-- COMPARE -->
    <section v-else class="compare">
      <div class="sheet">
        <h1 class="title-sticker small"><span>COMPARE</span><span>CODES</span></h1>
        <p class="big">Two real people, one chart. Type or paste the other person’s code, or open the link they sent.</p>

        <div class="field">
          <span class="field-label">First</span>
          <div v-if="hasMine && useMine" class="mine-chip">
            <span>You: <code>{{ myShort }}</code></span>
            <button class="linkish" @click="useMine = false">use a different code</button>
          </div>
          <template v-else>
            <input v-model="inputA" placeholder="sn2-XXXXXXX-XX" spellcheck="false" autocomplete="off" autocapitalize="characters"
                   aria-label="First code" @keydown.enter="runCompare" />
            <button v-if="hasMine" class="linkish" @click="useMine = true">use mine</button>
          </template>
          <p v-if="errA" class="err" role="alert">{{ errA }}</p>
        </div>

        <div class="field">
          <span class="field-label">{{ hasMine && useMine ? 'Theirs' : 'Second' }}</span>
          <input v-model="inputB" placeholder="sn2-XXXXXXX-XX or a link" spellcheck="false" autocomplete="off" autocapitalize="characters"
                 aria-label="Other person’s code" @keydown.enter="runCompare" />
          <p v-if="errB" class="err" role="alert">{{ errB }}</p>
        </div>

        <div class="code-row">
          <button class="btn go" @click="runCompare">Compare</button>
          <button class="btn small" @click="leaveCompare">{{ hasMine ? '← Back to my twin' : '← Back' }}</button>
          <button v-if="!hasMine" class="btn small" @click="start">Make my own list first</button>
        </div>
        <p class="note">Codes ignore capitals and spaces, and read O as 0 and I or L as 1. A typo is caught by the last two characters.</p>
      </div>

      <div v-if="cmp" id="cmp-result" class="cmp-result">
        <div class="sheet chart-sheet">
          <p class="sim-flag real">Two codes, compared in this tab. Nothing was sent anywhere, and nothing here is made up: it is only what the two codes say.</p>
          <h2>{{ cmp.mine ? 'You and them' : 'The two codes' }}</h2>
          <Radar :a="cmp.A.traits" :b="cmp.B.traits" :label-a="cmp.labelA" :label-b="cmp.labelB" :title="cmp.mine ? 'You and them' : 'First and second code'" />
          <p v-if="cmp.same" class="chart-words">These two codes are identical: the same eight numbers.</p>
          <p v-else class="chart-words">{{ cmp.words.closeTxt }} {{ cmp.words.farTxt }}</p>
          <p v-if="!cmp.items" class="note">
            {{ cmp.A.ratings || cmp.B.ratings ? 'Only one of the codes is a long one,' : 'These are short codes,' }}
            so this is the trait view only. With long links from both sides you also get the two tier lists, snack by snack.
            <template v-if="cmp.A.detailUnreadable || cmp.B.detailUnreadable"> (One long code’s snack part could not be read, so only its eight numbers were used.)</template>
          </p>
        </div>
        <template v-if="cmp.items">
          <p class="sheet lead">{{ cmpLead }}</p>
          <TierBoards :a="cmp.A.ratings" :b="cmp.B.ratings" :label-a="cmp.labelA" :label-b="cmp.labelB"
                      :split-id="cmp.items.split && cmp.items.split.d >= 2 ? cmp.items.split.s.id : -1" />
          <p v-if="cmpSplitText" class="sheet lead">{{ cmpSplitText }}</p>
        </template>
        <div class="sheet actions">
          <button class="btn go" @click="shareLink(cmpLink, 'cmp', 'Our snack tier lists, side by side.')">
            {{ copied === 'cmp' ? 'Link copied ✓' : canShare ? 'Share this comparison →' : 'Copy link to this comparison' }}</button>
          <button class="btn small" @click="clearCompare">Compare a different code</button>
          <button v-if="hasMine" class="btn hot" @click="showPrivacy = true">What would leave your device?</button>
        </div>
      </div>
    </section>

    <!-- PRIVACY PANEL -->
    <div v-if="showPrivacy && panel" class="overlay" @click.self="showPrivacy = false">
      <div class="sheet privacy" role="dialog" aria-modal="true" aria-label="What would leave your device">
        <button class="btn small close" @click="showPrivacy = false">Close ✕</button>
        <h2>What would leave your device</h2>
        <p class="zero">This page: nothing. <b>0 bytes.</b></p>
        <p>The page is plain files, and its security policy (<code>connect-src 'none'</code>) stops it from sending anything after it loads. The twin was found against a simulated crowd generated in this tab.</p>

        <h3>If this were a real service: {{ panel.pay.k }} bits</h3>
        <p>To find real people near you, a real service would need to receive something. Each trait is cut to 2 bits (16 bits in all, ordered high bits first). The service publishes a <b>bit budget</b>, the same for everyone, and your browser sends only that many bits from the front, fewer if that would leave you in a group of under {{ MIN_SHARED }}.</p>
        <dl class="budget">
          <div><dt>Budget</dt><dd>{{ panel.pay.budget }} of 16 bits</dd></div>
          <div><dt>Sent for you</dt><dd>{{ panel.pay.k }} bits</dd></div>
          <div><dt>Shared by</dt><dd>{{ panel.pay.candidates.length }} of {{ CROWD_TXT }}</dd></div>
        </dl>
        <pre>bits sent: {{ panel.sentBits }}
as bytes:  {{ panel.payloadHex }}{{ panel.pay.k % 8 ? '\n(last byte padded with zeros)' : '' }}</pre>
        <p v-if="panel.pay.k < panel.pay.budget">Your full {{ panel.pay.budget }}-bit prefix would be shared by fewer than {{ MIN_SHARED }} people here, so your browser sends only {{ panel.pay.k }}.</p>
        <details><summary>Which bit is which</summary>
          <table class="payload">
            <tr><th>#</th><th>bit</th><th>value</th><th></th></tr>
            <tr v-for="r in panel.bitRows" :key="r.i" :class="{ unsent: !r.sent }"><td>{{ r.i + 1 }}</td><td>{{ r.name }}</td><td>{{ r.v }}</td><td>{{ r.sent ? 'sent' : 'kept' }}</td></tr>
          </table>
        </details>
        <p>The mock server would hand back the {{ panel.pay.candidates.length }} people who share those bits; the narrowing to your twin then happens here in your browser.
          <template v-if="!panel.twinInSet"> Your nearest match here happens to sit just outside that group, so this prototype still shows the nearest of everyone; a real service would need a second, wider ask for that.</template></p>
        <p><b>The budget grows as more people join:</b> with a bigger crowd, every prefix is shared by more people, so more bits can be sent without singling anyone out.</p>
        <p class="mock-note">Server half: mocked in your browser (labelled mock, no network involved).</p>

        <h3>Your codes (they leave only if you give them away)</h3>
        <p>Short code <code>{{ myShort }}</code>: your 8 trait values, 4 bits each.</p>
        <pre>{{ panel.shortHex }}</pre>
        <p>The long code adds {{ DETAIL_BYTES }} bytes: 3 bits for each of the {{ N }} snacks (0 = not placed, 1 = never … 5 = S).</p>
        <pre>{{ panel.detailHex }}</pre>
        <details><summary>What those bytes say ({{ panel.rows.length }} snacks)</summary>
          <ul class="decoded"><li v-for="r in panel.rows" :key="r.s.id">{{ r.s.name }} → {{ r.t }}</li></ul>
        </details>

        <h3>The only request your browser made for this page</h3>
        <pre>{{ panel.requestLine }}
(+ your browser’s standard headers. Cookies: {{ panel.cookies }})</pre>
        <p>The address after <code>#</code> stays on your device; browsers never put it in a request:</p>
        <pre class="frag">{{ panel.fragment }}</pre>

        <h3>Everything this page has loaded</h3>
        <ul class="res">
          <li v-for="r in panel.resources" :key="r.u" :class="{ bad: !r.own }">{{ r.own ? '✓ own origin' : '✗ OTHER HOST' }} · {{ r.u }}</li>
        </ul>

        <h3>Kept on this device</h3>
        <ul>
          <li>Address bar fragment: your long code{{ cmp ? ' and the code you compared' : '' }}.</li>
          <li>sessionStorage: {{ panel.ss ? panel.ss + ' item(s)' : 'nothing' }}.</li>
          <li>localStorage: {{ panel.ls ? 'your long code (because “Remember me” is on)' : 'nothing' }}.</li>
          <li>Cookies: none.</li>
        </ul>

        <h3>Measured, and where it goes</h3>
        <ul>
          <li>Number of placements, skips and total time: shown to you on the result screen. In memory only, not in any code, never sent.</li>
          <li>Not measured at all: time per card, drag speed or path, hesitation.</li>
        </ul>

        <h3>How the twin is found</h3>
        <p>Each snack carries some of the eight traits. Your top rows decide most: a trait scores high when your S and A snacks carry more of it than the deck does on average (S counts most), and a little lower when your C and never rows are full of it. That gives eight numbers from 0 to 15. The twin is whoever in the simulated crowd is nearest in those eight numbers: first the people who share your sent bits (when your twin is among them), then a shrinking radius until ten or fewer remain, then the closest. Individual snacks are only used afterwards, to show what you share.</p>
        <button class="btn small" @click="forget">Forget me (clears code, storage and fragment)</button>
      </div>
    </div>
  </main>
</template>
