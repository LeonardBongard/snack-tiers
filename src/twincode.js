// Twin code: the one fingerprint format every round 2 page reads and writes.
// Reference implementation. Copy this file into your page unchanged.
//
//   short code   sn2-8F3K2QA-7M          page + 8 traits            (typable)
//   long code    sn2-8F3K2QA9D0…-R4      page + 8 traits + detail   (copy / link / QR)
//
// page    two lowercase letters + format digit, from shared/pages.json
// traits  8 values, each 0..15 (0 = strongly away, 15 = strongly toward, 7/8 = neutral)
//         = 32 bits, deliberately under the 33 bits that would single out one living person
// detail  optional page-specific bytes (e.g. every tier placement); only the same page reads it
// check   2 characters, catches typos
//
// Alphabet is Crockford base32: no I, L, O, U. Decoding ignores case and spaces and
// reads I/L as 1 and O as 0, so codes survive being read aloud or typed on a phone.

const ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

function b32encode(bytes) {
  let bits = 0, n = 0, out = '';
  for (const b of bytes) {
    bits = (bits << 8) | b; n += 8;
    while (n >= 5) { out += ALPHA[(bits >> (n - 5)) & 31]; n -= 5; }
    bits &= (1 << n) - 1;
  }
  if (n > 0) out += ALPHA[(bits << (5 - n)) & 31];
  return out;
}

function b32decode(str) {
  let bits = 0, n = 0; const out = [];
  for (const ch of str) {
    const v = ALPHA.indexOf(ch);
    if (v < 0) throw new Error('bad character in code');
    bits = (bits << 5) | v; n += 5;
    if (n >= 8) { out.push((bits >> (n - 8)) & 255); n -= 8; }
    bits &= (1 << n) - 1;
  }
  return Uint8Array.from(out);
}

function check(page, bytes) {
  let h = 5381;
  for (const c of page) h = (h * 33 + c.charCodeAt(0)) % 1024;
  for (const b of bytes) h = (h * 33 + b) % 1024;
  return ALPHA[h >> 5] + ALPHA[h & 31];
}

/** page: e.g. "sn2". traits: 8 integers 0..15. detail: optional Uint8Array. */
export function encode(page, traits, detail) {
  if (!/^[a-z]{2}[0-9]$/.test(page)) throw new Error('page must look like "sn2"');
  if (traits.length !== 8) throw new Error('exactly 8 traits');
  const t = traits.map(v => Math.max(0, Math.min(15, Math.round(v))));
  const bytes = new Uint8Array(4 + (detail ? detail.length : 0));
  for (let i = 0; i < 4; i++) bytes[i] = (t[2 * i] << 4) | t[2 * i + 1];
  if (detail) bytes.set(detail, 4);
  return `${page}-${b32encode(bytes)}-${check(page, bytes)}`;
}

/** Returns { page, traits, detail, short } or throws with a message fit to show a visitor. */
export function decode(code) {
  const clean = String(code).trim().replace(/\s+/g, '');
  const m = /^([A-Za-z]{2}[0-9])-([0-9A-Za-z]+)-([0-9A-Za-z]{2})$/.exec(clean);
  if (!m) throw new Error('That does not look like a twin code.');
  const page = m[1].toLowerCase();
  const norm = s => s.toUpperCase().replace(/[IL]/g, '1').replace(/O/g, '0');
  const bytes = b32decode(norm(m[2]));
  if (bytes.length < 4) throw new Error('That code is too short.');
  if (check(page, bytes) !== norm(m[3])) throw new Error('That code has a typo somewhere.');
  const traits = [];
  for (let i = 0; i < 4; i++) traits.push(bytes[i] >> 4, bytes[i] & 15);
  return { page, traits, detail: bytes.slice(4), short: encode(page, traits) };
}

/** 0 (opposite) .. 1 (identical) over the 8 traits. */
export function closeness(a, b) {
  let d = 0;
  for (let i = 0; i < 8; i++) d += (a[i] - b[i]) ** 2;
  return 1 - Math.sqrt(d) / Math.sqrt(8 * 15 * 15);
}
