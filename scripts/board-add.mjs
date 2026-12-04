// Add donated lists to the board by hand.
//   npm run board:add -- <long code or link> [more...]
//   npm run board:remove -- <long code or link>
// Only long codes are accepted (they carry the whole list). Nothing but the code is stored.
import fs from 'node:fs'
import { decode, encode } from '../src/twincode.js'

const FILE = new URL('../public/board.json', import.meta.url)
const DETAIL_BYTES = 20 // 52 snacks x 3 bits
const [mode, ...inputs] = process.argv.slice(2)
if (!['add', 'remove'].includes(mode) || !inputs.length) {
  console.error('usage: board-add.mjs add|remove <long code or link> ...'); process.exit(1)
}
const board = JSON.parse(fs.readFileSync(FILE, 'utf8'))
const detailKey = code => Buffer.from(decode(code).detail).toString('hex')
const have = new Set(board.codes.map(detailKey))
let changed = 0
for (const input of inputs) {
  let text = input.trim()
  const hash = text.indexOf('#')
  if (hash >= 0) {
    const m = /(?:^|&)(?:c|me)=([^&]+)/.exec(text.slice(hash + 1))
    text = m ? decodeURIComponent(m[1]) : text.slice(hash + 1)
  }
  let r
  try { r = decode(text) } catch (e) { console.error(`skipped (${e.message}): ${input}`); continue }
  if (r.page !== 'sn2') { console.error(`skipped (not a Snack Tiers code): ${input}`); continue }
  if (r.detail.length !== DETAIL_BYTES) { console.error(`skipped (short code; the board needs the long code or the link): ${input}`); continue }
  const key = Buffer.from(r.detail).toString('hex')
  if (mode === 'add') {
    if (have.has(key)) { console.log(`already on the board: ${r.short}`); continue }
    board.codes.push(encode(r.page, r.traits, r.detail)); have.add(key); changed++
    console.log(`added: ${r.short}`)
  } else {
    const before = board.codes.length
    board.codes = board.codes.filter(c => detailKey(c) !== key)
    if (board.codes.length < before) { changed++; console.log(`removed: ${r.short}`) } else console.log(`not on the board: ${r.short}`)
  }
}
if (changed) fs.writeFileSync(FILE, JSON.stringify(board, null, 2) + '\n')
console.log(`${board.codes.length} list(s) on the board.` + (changed ? ' Commit and push to publish.' : ''))
