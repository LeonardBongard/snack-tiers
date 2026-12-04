// Deck, tiers, traits, codes and matching.
// The ORDER of SNACKS is part of the long-code detail format. Append only; never reorder.

import { encode as twinEncode, decode as twinDecode } from './twincode.js'
import PAGES from './pages.json'

export const PAGE_ID = 'sn2'
const PAGE = PAGES.pages.find(p => p.id === PAGE_ID)
export const TRAITS = PAGE.traits // salty, sweet, crunchy, soft, spicy, sour, rich, nostalgic
export const PAGE_TITLES = Object.fromEntries(PAGES.pages.map(p => [p.id, p.title]))

export const TIERS = [
  { key: 'S', value: 5, label: 'S', color: '#ff2e63', hint: 'the best' },
  { key: 'A', value: 4, label: 'A', color: '#ff9f1c', hint: 'great' },
  { key: 'B', value: 3, label: 'B', color: '#ffe14d', hint: 'fine' },
  { key: 'C', value: 2, label: 'C', color: '#3ddc97', hint: 'only if it is there' },
  { key: 'N', value: 1, label: 'never', color: '#a594ff', hint: 'no thank you' }
]
export const tierByValue = v => TIERS.find(t => t.value === v)

// Trait tags: how much each snack carries each trait, 1..3.
// sal salty, swe sweet, cru crunchy, sof soft, spi spicy, sou sour, ric rich, nos nostalgic
const TKEYS = ['sal', 'swe', 'cru', 'sof', 'spi', 'sou', 'ric', 'nos']

// [name, drawing, trait tags, sticker hue]
export const SNACKS = [
  ['Ready salted crisps', 'crisp', 'sal3 cru3 nos1', 48],
  ['Salt & vinegar crisps', 'crispSV', 'sal3 cru3 sou3', 90],
  ['Buttered popcorn', 'popcorn', 'sal2 cru2 ric1 nos1', 45],
  ['Sweet popcorn', 'popcornSweet', 'swe2 cru2 nos1', 300],
  ['Dark chocolate', 'chocDark', 'swe1 ric3', 20],
  ['Milk chocolate bar', 'chocMilk', 'swe3 ric2 nos2', 15],
  ['Gummy bears', 'bear', 'swe3 sof2 nos3', 330],
  ['Sour gummy worms', 'worm', 'swe2 sou3 sof2 nos1', 60],
  ['Salty liquorice', 'liquorice', 'sal3 sof1', 190],
  ['Pretzels', 'pretzel', 'sal3 cru3', 35],
  ['Salted peanuts', 'peanut', 'sal3 cru2 ric1', 28],
  ['Wasabi peas', 'peas', 'spi3 cru3 sal1', 110],
  ['Chilli crisps', 'chilli', 'spi3 sal2 cru3', 5],
  ['Instant noodles at midnight', 'noodles', 'sal2 sof2 spi1 nos2', 260],
  ['Mac and cheese', 'mac', 'ric3 sof3 sal1 nos2', 50],
  ['Mashed potatoes', 'mash', 'sof3 ric2 nos2', 170],
  ['Hot buttered toast', 'toast', 'ric1 cru1 nos3', 38],
  ['Cheese on toast', 'cheeseToast', 'sal2 ric2 nos2', 200],
  ['Grilled cheese sandwich', 'sandwich', 'ric3 sal1 cru1 nos2', 46],
  ['Chips / fries', 'fries', 'sal3 sof1 cru1', 210],
  ['Cold pizza, next morning', 'pizza', 'sal1 ric2 sof1', 8],
  ['Ice cream from the tub', 'tub', 'swe3 sof3 ric2', 320],
  ['Raw cookie dough', 'dough', 'swe3 sof3 ric2', 32],
  ['Chocolate chip cookies', 'cookie', 'swe3 cru1 nos3', 180],
  ['Cinnamon roll', 'roll', 'swe3 sof3 ric1', 26],
  ['Pancakes', 'pancakes', 'swe2 sof3 nos3', 36],
  ['Peanut butter off the spoon', 'spoon', 'ric3 sal1 swe1 sof1', 230],
  ['Apple slices', 'apple', 'swe1 cru2 sou1', 0],
  ['Carrots & hummus', 'carrot', 'cru2 sof1', 25],
  ['Frozen grapes', 'grapes', 'swe2 cru1 sou1', 280],
  ['Olives', 'olive', 'sal3 sou2 ric1', 75],
  ['Pickles from the jar', 'pickle', 'sou3 sal2 cru2', 95],
  ['Cheese cubes', 'cubes', 'sal2 ric3', 250],
  ['Rice crackers', 'riceCracker', 'cru3 sal1', 30],
  ['Onigiri', 'onigiri', 'sof2 sal1', 200],
  ['Dumplings', 'dumpling', 'sof3 sal1 ric1', 40],
  ['Tomato soup', 'soup', 'sof2 sou1 nos3', 5],
  ['Hot chocolate', 'mug', 'swe2 ric2 nos3', 25],
  ['Banana bread', 'loaf', 'swe2 sof3 nos1', 50],
  ['Dry cereal from the box', 'cereal', 'cru3 swe1 nos3', 200],
  ['Toasted marshmallows', 'marshmallow', 'swe3 sof3 nos3', 20],
  ['Nachos with melted cheese', 'nachos', 'sal2 cru2 ric2 spi1', 45],
  ['Doughnut', 'doughnut', 'swe3 sof2 ric2', 330],
  ['Seaweed snacks', 'seaweed', 'sal2 cru2', 140],
  ['Rice pudding', 'pudding', 'swe2 sof3 nos3', 40],
  ['Chilli oil on everything', 'jar', 'spi3 ric1', 0],
  ['Crackers & cheese', 'cracker', 'sal2 cru3 ric2', 45],
  ['Spicy ramen challenge', 'ramen', 'spi3 sal1 sof1', 10],
  ['Kimchi', 'kimchi', 'spi2 sou3 cru1', 350],
  ['Lemon sherbets', 'sherbet', 'sou3 swe2 nos2 cru1', 55],
  ['Jalapeño poppers', 'jalapeno', 'spi2 ric2 cru1', 100],
  ['Cheesecake', 'cheesecake', 'swe2 ric3 sof2', 270]
].map(([name, draw, tags, hue], id) => {
  const w = new Array(8).fill(0)
  tags.split(' ').forEach(t => { w[TKEYS.indexOf(t.slice(0, 3))] = +t[3] })
  return { id, name, draw, w, hue }
})
export const N = SNACKS.length

// ---------- traits from a tier list ----------
// A trait is read from what sits in the top and bottom rows, not from an average over
// every snack that carries it: a salty S row means "salty", even if olives are in never.
// For each trait: how much more of it the liked snacks carry than the deck does on
// average (S counts four times an A), minus a smaller share of the same for the
// disliked ones (never counts three times a C). B is neutral. Few placements pull the
// result toward the middle. A list with everything in one row comes out flat.
const BASE = [0, 1, 2, 3, 4, 5, 6, 7].map(t => SNACKS.reduce((a, s) => a + s.w[t], 0) / N)
const UP = [0, 0, 0, 0, 1, 4] // by rating: A, S
const DOWN = [0, 3, 1, 0, 0, 0] // by rating: never, C
const DOWN_SHARE = 0.3
const PRIOR = 2
const GAIN = [5.6, 5, 5.2, 5, 8.5, 9, 6.2, 5.6] // tuned so a varied crowd uses most of 0..15
export function traitsOf(ratings) {
  return BASE.map((base, t) => {
    let up = 0, upSum = 0, down = 0, downSum = 0
    ratings.forEach((r, i) => {
      if (!r) return
      const x = SNACKS[i].w[t] - base
      up += UP[r] * x; upSum += UP[r]
      down += DOWN[r] * x; downSum += DOWN[r]
    })
    const v = 7.5 + GAIN[t] * (up / (upSum + PRIOR) - DOWN_SHARE * down / (downSum + PRIOR))
    return Math.max(0, Math.min(15, Math.round(v)))
  })
}

// ---------- detail bytes: every placement, 3 bits per snack ----------
// 0 = not placed, 1 = never, 2 = C, 3 = B, 4 = A, 5 = S
export const DETAIL_BYTES = Math.ceil((N * 3) / 8)
export function packBytes(ratings) {
  const bytes = new Uint8Array(DETAIL_BYTES)
  for (let i = 0; i < N; i++) {
    const v = ratings[i] || 0
    for (let b = 0; b < 3; b++) {
      if (v & (4 >> b)) { const bit = i * 3 + b; bytes[bit >> 3] |= 128 >> (bit & 7) }
    }
  }
  return bytes
}
export function unpackBytes(bytes) {
  if (!bytes || bytes.length !== DETAIL_BYTES) return null
  const ratings = new Array(N).fill(0)
  for (let i = 0; i < N; i++) {
    let v = 0
    for (let b = 0; b < 3; b++) { const bit = i * 3 + b; v = (v << 1) | ((bytes[bit >> 3] >> (7 - (bit & 7))) & 1) }
    if (v > 5) return null
    ratings[i] = v
  }
  return ratings.some(Boolean) ? ratings : null
}

export const shortCode = traits => twinEncode(PAGE_ID, traits)
export const longCode = (traits, ratings) => twinEncode(PAGE_ID, traits, packBytes(ratings))

// Read anything a person might paste: a short code, a long code, or a whole link.
// Returns { traits, ratings|null, short, long|null } or throws a message for the visitor.
export function readCode(input) {
  let text = String(input || '').trim()
  if (!text) throw new Error('Type or paste a code first.')
  const hash = text.indexOf('#')
  if (hash >= 0) {
    const frag = text.slice(hash + 1)
    const m = /(?:^|&)(?:c|me|t)=([^&]+)/.exec(frag)
    text = m ? decodeURIComponent(m[1]) : frag
  }
  const r = twinDecode(text)
  if (r.page !== PAGE_ID) {
    const title = PAGE_TITLES[r.page]
    throw new Error(title
      ? `That is a ${title} code. This page can only line up Snack Tiers codes (they start with ${PAGE_ID}).`
      : `That code is from a page this one does not know (${r.page}). Snack Tiers codes start with ${PAGE_ID}.`)
  }
  const ratings = r.detail.length ? unpackBytes(r.detail) : null
  // a long code carries the whole list, so its traits are always worked out afresh;
  // links made before the scoring changed then read the same as new ones
  const traits = ratings ? traitsOf(ratings) : r.traits
  return {
    traits,
    ratings,
    short: ratings ? shortCode(traits) : r.short,
    long: ratings ? longCode(traits, ratings) : null,
    detailUnreadable: r.detail.length > 0 && !ratings
  }
}

// ---------- matching: plain distance in the eight traits ----------
export function dist(a, b) {
  let d = 0
  for (let i = 0; i < 8; i++) d += (a[i] - b[i]) ** 2
  return Math.sqrt(d)
}
