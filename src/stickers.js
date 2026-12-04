// Drawn snack stickers. Each entry returns the inside of an <svg viewBox="0 0 64 64">.
// Thick ink outlines and flat loud fills, to sit on the white-bordered sticker tiles.
// Everything is generated here: no images, no emoji, no fonts.

const K = '#17111f'

// Shapes drawn twice: once fat in ink, once filled on top, so overlapping parts
// read as one outlined blob (gummy bear, puffs, marshmallows).
const blob = (shapes, fill, w = 5) =>
  `<g fill="${K}" stroke="${K}" stroke-width="${w}">${shapes}</g><g fill="${fill}" stroke="none">${shapes}</g>`
// A line drawn as a fat ink stroke with a coloured stroke inside it.
const tube = (d, color, w = 7) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 4}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`
const dots = (pts, fill, r = 1.4) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`).join('')
const shine = (d) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="2.6" opacity=".85"/>`

// a bowl with something on top; contents are drawn first so the rim covers their base
const bowl = (contents, color = '#29d3ff', band = '#fff') => `${contents}
  <path d="M7 34 H57 C57 48 47 57 32 57 C17 57 7 48 7 34Z" fill="${color}"/>
  <path d="M11 42 H53" stroke="${band}" stroke-width="3.5"/>
  <path d="M7 34 H57" />`

const crisp = (fill, extra = '') => `
  <path d="M9 36 C10 20 28 9 44 13 C57 17 59 33 53 43 C46 53 27 57 17 51 C10 47 8 42 9 36Z" fill="${fill}"/>
  <path d="M17 33 C25 26 36 25 47 29" fill="none" stroke-width="2" opacity=".6"/>
  <path d="M19 43 C27 37 38 37 46 40" fill="none" stroke-width="2" opacity=".6"/>
  ${dots([[24, 24], [38, 21], [30, 34], [44, 35], [22, 46], [36, 47]], '#fff', 1.6)}
  ${shine('M15 30 C18 22 24 18 30 17')}${extra}`

const popcorn = (puff) => `
  ${blob('<circle cx="20" cy="24" r="8"/><circle cx="31" cy="18" r="9"/><circle cx="43" cy="23" r="8"/><circle cx="26" cy="27" r="7"/><circle cx="38" cy="27" r="7"/>', puff)}
  <path d="M14 28 H50 L44 59 H20Z" fill="#fff"/>
  <path d="M23 28 L26 59 M32 28 V59 M41 28 L38 59" stroke="#ff2e63" stroke-width="4.5"/>
  <path d="M14 28 H50 L44 59 H20Z" fill="none"/>`

const chocolate = (choc, wrap, label) => `<g transform="rotate(-10 32 32)">
  <rect x="15" y="5" width="34" height="46" rx="4" fill="${choc}"/>
  <path d="M26 5 V30 M38 5 V30 M15 17 H49" stroke="#000" stroke-opacity=".45" stroke-width="2"/>
  <rect x="12" y="30" width="40" height="29" rx="3" fill="${wrap}"/>
  <path d="M12 38 H52" stroke="${label}" stroke-width="5"/>
  <path d="M12 30 L18 34 L24 30 L30 34 L36 30 L42 34 L48 30 L52 33" fill="none" stroke-width="2"/></g>`

const chilli = (body, inner = '') => `
  <path d="M13 21 C20 22 24 31 30 39 C36 47 46 52 55 51 C49 59 33 59 23 50 C13 41 9 30 13 21Z" fill="${body}"/>
  ${inner}
  ${shine('M17 28 C19 36 24 43 31 48')}
  <path d="M10 21 C11 16 18 16 19 21 C16 23 13 23 10 21Z" fill="#40c057"/>
  ${tube('M14 18 C13 13 16 9 22 8', '#2f9e44', 3)}`

const toastShape = 'M13 27 C8 14 22 7 32 12 C42 7 56 14 51 27 V55 H13Z'
const toastInner = 'M18 28 C15 18 25 14 32 18 C39 14 49 18 46 28 V50 H18Z'

export const DRAW = {
  crisp: () => crisp('#ffd23f'),
  crispSV: () => crisp('#d8f06a', `<path d="M47 4 C51 10 53 13 53 16 A5 5 0 0 1 43 16 C43 13 44 10 47 4Z" fill="#29d3ff"/>`),
  popcorn: () => popcorn('#fff4c2'),
  popcornSweet: () => popcorn('#ff9fd0'),
  chocDark: () => chocolate('#4a2618', '#7b4dff', '#ffe14d'),
  chocMilk: () => chocolate('#8a4b2a', '#ff2e63', '#fff'),

  bear: () => `${blob(`<circle cx="22" cy="10" r="5"/><circle cx="42" cy="10" r="5"/><circle cx="32" cy="18" r="11"/>
    <ellipse cx="32" cy="40" rx="14" ry="15"/><circle cx="18" cy="33" r="5"/><circle cx="46" cy="33" r="5"/>
    <circle cx="22" cy="54" r="6"/><circle cx="42" cy="54" r="6"/>`, '#ff3b5c')}
    ${dots([[28, 17], [36, 17]], K, 1.8)}<path d="M29 22 Q32 25 35 22" fill="none" stroke-width="2"/>
    ${shine('M24 34 C24 40 26 45 30 48')}<ellipse cx="32" cy="42" rx="7" ry="8" fill="#fff" stroke="none" opacity=".25"/>`,

  worm: () => `${tube('M8 46 C14 30 24 30 28 42 C32 54 44 52 46 36 C48 24 54 18 58 16', '#ff4d6d', 9)}
    <path d="M8 46 C14 30 24 30 28 42 C32 54 44 52 46 36 C48 24 54 18 58 16" fill="none" stroke="#ffe14d" stroke-width="9" stroke-dasharray="7 7"/>
    ${dots([[14, 38], [22, 33], [33, 50], [44, 44], [50, 24], [40, 50]], '#fff', 1.3)}`,

  liquorice: () => `<rect x="10" y="12" width="24" height="24" rx="3" transform="rotate(45 22 24)" fill="#1d1a22"/>
    <rect x="30" y="28" width="22" height="22" rx="3" transform="rotate(45 41 39)" fill="#2b2633"/>
    ${dots([[22, 18], [17, 25], [26, 27], [22, 31], [41, 33], [37, 40], [45, 41], [41, 46]], '#fff', 1.5)}`,

  pretzel: () => `${tube('M32 52 C14 52 8 40 12 28 C16 16 30 14 34 24 C38 34 26 42 22 34 M32 52 C50 52 56 40 52 28 C48 16 34 14 30 24 C26 34 38 42 42 34', '#c8772e', 7)}
    ${dots([[14, 32], [24, 18], [42, 18], [50, 32], [32, 50], [20, 46], [44, 46]], '#fff', 1.6)}`,

  peanut: () => `<g transform="rotate(-30 32 32)">${blob('<ellipse cx="32" cy="18" rx="12" ry="12"/><ellipse cx="32" cy="44" rx="13" ry="13"/><rect x="24" y="22" width="16" height="20"/>', '#e3b778')}
    <path d="M24 31 Q32 28 40 31" fill="none" stroke-width="2"/>
    ${dots([[27, 14], [36, 17], [30, 22], [27, 42], [36, 46], [32, 52], [38, 39]], '#b07a3a', 1.6)}</g>`,

  peas: () => [[20, 22], [36, 18], [48, 30], [28, 36], [16, 44], [40, 46], [30, 54]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#9be15d"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="#fff" stroke="none" opacity=".8"/>`).join(''),

  chilli: () => chilli('#ff3b30'),
  jalapeno: () => chilli('#3bbf4a', `<ellipse cx="38" cy="47" rx="9" ry="5" transform="rotate(25 38 47)" fill="#fff3c4"/>${dots([[36, 46], [40, 48]], '#ffb703', 1.6)}`),

  noodles: () => `<path d="M40 4 A8 8 0 1 0 50 14 A6 6 0 1 1 40 4Z" fill="#ffe14d"/>
    ${bowl(`${tube('M14 34 C16 24 20 24 22 34 C24 24 28 24 30 34 C32 24 36 24 38 34 C40 24 44 24 46 34', '#ffd36b', 3)}
    <path d="M30 6 L44 32 M38 4 L48 31" stroke="#c8772e" stroke-width="3.5"/>`, '#ff2e63')}`,

  ramen: () => bowl(`<path d="M22 32 C16 24 22 18 24 10 C28 16 30 18 30 24 C32 20 34 18 33 14 C40 20 42 28 38 32Z" fill="#ff9f1c"/>
    <path d="M27 32 C25 27 27 24 28 20 C30 24 32 26 32 32Z" fill="#ffe14d" stroke-width="1.6"/>
    <ellipse cx="32" cy="34" rx="24" ry="4" fill="#e01e37"/>`, '#1d1a22', '#ff2e63'),

  mac: () => bowl(`${[[16, 30], [24, 27], [32, 29], [40, 26], [47, 30], [20, 33], [36, 32], [28, 33], [44, 33]]
      .map(([x, y], i) => `<rect x="${x - 4}" y="${y - 2.5}" width="8" height="5" rx="2.5" transform="rotate(${(i * 47) % 70 - 35} ${x} ${y})" fill="#ffc400" stroke-width="1.8"/>`).join('')}`, '#29d3ff'),

  mash: () => bowl(`<path d="M12 34 C12 24 18 18 26 20 C30 14 40 14 42 20 C50 18 54 26 52 34Z" fill="#fff6d6"/>
    <rect x="27" y="14" width="11" height="8" rx="2" transform="rotate(-12 32 18)" fill="#ffe14d"/>`, '#7b4dff'),

  soup: () => bowl(`${tube('M22 22 C18 16 26 12 22 6', '#fff', 2.5)}${tube('M34 22 C30 16 38 12 34 6', '#fff', 2.5)}
    <ellipse cx="32" cy="34" rx="25" ry="5" fill="#ff3b30"/>${dots([[24, 34], [38, 33]], '#2f9e44', 1.6)}`, '#fff', '#ff3b30'),

  pudding: () => bowl(`<ellipse cx="32" cy="33" rx="25" ry="7" fill="#fffbea"/>${dots([[22, 32], [30, 30], [38, 33], [44, 31], [27, 35]], '#a0521d', 1.4)}`, '#ff9f1c'),

  kimchi: () => bowl(`<path d="M12 34 C14 22 22 22 24 30 C26 18 36 16 38 28 C42 20 52 24 52 34Z" fill="#ff5a36"/>
    <path d="M24 30 C26 26 28 26 30 31 M38 28 C40 25 43 26 44 31" fill="none" stroke="#ffd0b0" stroke-width="2"/>`, '#fff', '#ff5a36'),

  toast: () => `<path d="${toastShape}" fill="#c87a32"/><path d="${toastInner}" fill="#ffd98a" stroke="none"/>
    <rect x="24" y="28" width="16" height="12" rx="2" transform="rotate(-10 32 34)" fill="#ffe14d"/>
    <path d="M27 31 L36 30" stroke="#fff" stroke-width="2"/>`,

  cheeseToast: () => `<path d="${toastShape}" fill="#c87a32"/><path d="${toastInner}" fill="#ffd98a" stroke="none"/>
    <path d="M16 26 C18 18 26 16 32 19 C38 16 46 18 48 26 V36 C46 40 44 36 42 38 C40 46 36 44 36 38 C32 40 28 36 26 42 C24 46 20 44 21 38 C18 38 16 36 16 34Z" fill="#ffb703"/>
    ${dots([[26, 26], [38, 28], [32, 33]], '#e07a00', 1.6)}`,

  sandwich: () => `<path d="M14 18 L14 58 L58 58Z" fill="#c87a32"/>
    <path d="M11 14 L11 52 L54 52 C54 56 51 58 49 55 C47 61 42 60 42 55 C38 57 34 56 32 54 C30 60 25 60 25 55 C21 56 17 56 16 53 L11 53Z M11 14 L54 52 C50 50 48 46 47 42 C44 44 41 40 40 36 C36 36 34 32 33 30Z" fill="#ffb703"/>
    <path d="M7 8 L7 47 L49 47Z" fill="#e5a050"/><path d="M12 19 L12 42 L36 42Z" fill="#ffe2a8" stroke="none"/>`,

  fries: () => `${[[18, 8, -12], [25, 4, -4], [32, 6, 4], [39, 3, 10], [45, 9, 16], [29, 12, 0], [37, 12, 8]]
      .map(([x, y, r]) => `<rect x="${x - 3}" y="${y}" width="6" height="30" rx="1.5" transform="rotate(${r} ${x} ${y + 20})" fill="#ffd23f"/>`).join('')}
    <path d="M12 28 H52 L47 59 H17Z" fill="#ff2e63"/><path d="M12 28 Q32 40 52 28" fill="#e0103d"/>
    <path d="M26 44 L32 50 L38 44" fill="none" stroke="#fff" stroke-width="3"/>`,

  pizza: () => `<path d="M8 12 C24 4 40 4 56 12 L32 59Z" fill="#ffcb47"/>
    <path d="M8 12 C24 4 40 4 56 12 L53 18 C40 11 24 11 11 18Z" fill="#c87a32"/>
    ${[[24, 22], [40, 23], [32, 36], [27, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="#e63946"/>`).join('')}
    <path d="M44 28 C44 34 42 36 42 40" fill="none" stroke="#2f9e44" stroke-width="2.5"/>`,

  tub: () => `<ellipse cx="30" cy="22" rx="18" ry="9" fill="#fff4f8"/>
    ${blob('<circle cx="24" cy="20" r="7"/><circle cx="34" cy="17" r="8"/><circle cx="38" cy="24" r="6"/>', '#ff9fd0', 4.5)}
    <path d="M12 24 L17 56 C22 60 38 60 43 56 L48 24 C42 32 18 32 12 24Z" fill="#7b4dff"/>
    <path d="M15 38 C24 43 36 43 45 38" stroke="#ffe14d" stroke-width="4" fill="none"/>
    ${tube('M40 18 L56 4', '#dfe7ef', 4)}<ellipse cx="40" cy="19" rx="5" ry="3.5" transform="rotate(-40 40 19)" fill="#dfe7ef"/>`,

  dough: () => `${blob('<circle cx="22" cy="38" r="12"/><circle cx="36" cy="32" r="13"/><circle cx="44" cy="44" r="10"/><circle cx="30" cy="46" r="11"/>', '#f4d39b')}
    ${[[22, 36], [34, 28], [42, 40], [30, 46], [38, 50], [27, 40]].map(([x, y]) => `<path d="M${x - 2} ${y + 2} L${x} ${y - 2} L${x + 2} ${y + 2}Z" fill="#3b1f12" stroke="none"/>`).join('')}
    ${tube('M40 22 L54 6', '#dfe7ef', 4)}`,

  cookie: () => `<circle cx="32" cy="32" r="24" fill="#e7a95a"/>
    ${[[22, 22], [36, 18], [44, 32], [28, 34], [20, 42], [36, 46], [46, 44]].map(([x, y]) => `<path d="M${x - 3} ${y + 2} L${x} ${y - 3} L${x + 3} ${y + 2}Z" fill="#3b1f12" stroke="none"/>`).join('')}
    ${shine('M14 30 C14 22 20 14 28 12')}`,

  roll: () => `<circle cx="32" cy="32" r="25" fill="#e3a35c"/>
    <path d="M32 32 C32 28 38 28 38 33 C38 40 26 40 26 32 C26 22 44 22 44 33 C44 46 20 46 20 32 C20 18 50 18 50 34" fill="none" stroke="#8a4b2a" stroke-width="3"/>
    <path d="M14 24 C22 30 28 18 36 24 C42 28 46 20 52 26" fill="none" stroke="#fff" stroke-width="3.5"/>`,

  pancakes: () => `<ellipse cx="32" cy="50" rx="25" ry="7" fill="#e0a050"/><ellipse cx="32" cy="41" rx="24" ry="7" fill="#efb866"/>
    <ellipse cx="32" cy="32" rx="23" ry="7" fill="#f6c97a"/>
    <path d="M12 30 C14 26 50 24 52 30 C50 34 48 42 46 38 C44 34 40 36 40 40 C38 46 34 44 34 38 C30 38 22 40 20 36 C18 40 14 38 12 30Z" fill="#a0521d"/>
    <rect x="26" y="22" width="12" height="8" rx="2" fill="#ffe14d"/>`,

  spoon: () => `${tube('M10 56 L32 32', '#dfe7ef', 6)}<ellipse cx="40" cy="22" rx="16" ry="12" transform="rotate(-45 40 22)" fill="#dfe7ef"/>
    <path d="M28 24 C28 14 38 8 46 12 C54 16 52 26 46 30 C40 36 30 34 28 24Z" fill="#c07b35"/>
    <path d="M34 16 C38 12 44 12 47 16" stroke="#e8a860" stroke-width="2.5" fill="none"/>`,

  apple: () => `<g transform="rotate(-15 32 32)"><path d="M6 30 C6 46 18 56 32 56 C46 56 58 46 58 30Z" fill="#ff3b30"/>
    <path d="M11 30 C12 42 20 51 32 51 C44 51 52 42 53 30Z" fill="#fff6d0" stroke="none"/>
    <path d="M6 30 H58"/>${dots([[28, 38], [36, 38]], '#3b1f12', 2.2)}</g>
    <path d="M10 18 C16 10 26 12 30 18 C24 22 14 22 10 18Z" fill="#40c057"/>`,

  carrot: () => `<path d="M36 14 C44 12 52 20 50 28 L16 58 C12 60 8 56 10 52Z" fill="#ff8c1a"/>
    <path d="M24 38 L30 40 M18 48 L23 49 M33 28 L39 31" stroke-width="2"/>
    <path d="M44 16 C44 8 48 4 52 4 C52 10 50 14 46 18 M46 18 C52 14 58 16 60 20 C54 22 50 22 46 20" fill="#40c057"/>`,

  grapes: () => `${tube('M32 4 C33 8 33 10 32 14', '#2f9e44', 3)}<path d="M33 9 C38 4 46 6 48 10 C42 14 36 13 33 9Z" fill="#40c057"/>
    ${[[22, 20], [34, 18], [46, 21], [16, 32], [28, 31], [40, 31], [52, 33], [22, 43], [34, 43], [46, 44], [28, 54], [40, 54]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#9d4edd"/><circle cx="${x - 2.5}" cy="${y - 2.5}" r="1.8" fill="#fff" stroke="none"/>`).join('')}`,

  olive: () => `${tube('M10 10 L54 54', '#e9c46a', 2.5)}
    <ellipse cx="24" cy="24" rx="12" ry="9" transform="rotate(45 24 24)" fill="#5a8f29"/><circle cx="24" cy="24" r="4" fill="#ff3b30"/>
    <ellipse cx="42" cy="42" rx="12" ry="9" transform="rotate(45 42 42)" fill="#4a7a20"/><circle cx="42" cy="42" r="4" fill="#ff3b30"/>`,

  pickle: () => `<path d="M18 52 C8 44 10 28 22 18 C32 10 46 6 52 12 C58 18 54 32 44 42 C36 50 26 58 18 52Z" fill="#5fae3a"/>
    ${dots([[24, 24], [32, 18], [42, 14], [20, 36], [30, 30], [40, 26], [48, 20], [24, 46], [34, 40], [44, 34]], '#2f6b1e', 1.8)}
    ${shine('M20 44 C16 36 20 26 28 20')}`,

  cubes: () => {
    const cube = (x, y) => `<path d="M${x} ${y} l10 -6 l10 6 l-10 6Z" fill="#ffe38a"/><path d="M${x} ${y} l10 6 v12 l-10 -6Z" fill="#ffc400"/><path d="M${x + 10} ${y + 6} l10 -6 v12 l-10 6Z" fill="#e0a800"/>`
    return cube(10, 34) + cube(34, 34) + cube(22, 16) + dots([[16, 42], [42, 44], [28, 24]], '#fff', 1.2)
  },

  riceCracker: () => `<ellipse cx="32" cy="32" rx="24" ry="20" fill="#f0c27a"/>
    <path d="M24 13 H40 V51 H24Z" fill="#1b3a26"/><path d="M24 13 C28 12 36 12 40 13 M24 51 C28 52 36 52 40 51" fill="none"/>
    ${dots([[15, 28], [17, 38], [47, 26], [49, 37], [14, 33]], '#d49a4a', 1.6)}`,

  onigiri: () => `<path d="M32 6 C38 6 58 42 56 50 C54 58 10 58 8 50 C6 42 26 6 32 6Z" fill="#fff"/>
    <path d="M20 38 H44 V57 C38 58 26 58 20 57Z" fill="#1b3a26"/>
    ${dots([[26, 22], [36, 20], [32, 30]], '#ffb4c2', 1.6)}`,

  dumpling: () => `<path d="M6 44 C6 26 18 16 32 16 C46 16 58 26 58 44 C46 50 18 50 6 44Z" fill="#fff4e0"/>
    <path d="M18 24 C20 28 20 32 18 36 M26 19 C28 24 28 30 26 34 M34 18 C36 24 36 30 34 34 M42 20 C44 26 44 30 42 36 M50 26 C51 30 51 34 50 38" fill="none" stroke-width="2"/>
    <path d="M8 50 H56" stroke="#e8a860" stroke-width="3"/>`,

  mug: () => `${tube('M22 16 C18 10 26 8 22 2', '#fff', 2.5)}${tube('M34 16 C30 10 38 8 34 2', '#fff', 2.5)}
    <path d="M46 28 C58 28 58 46 46 46" fill="none" stroke="${K}" stroke-width="9"/><path d="M46 28 C58 28 58 46 46 46" fill="none" stroke="#ff2e63" stroke-width="4"/>
    <path d="M10 20 H48 V50 C48 56 44 58 38 58 H20 C14 58 10 56 10 50Z" fill="#ff2e63"/>
    <ellipse cx="29" cy="21" rx="18" ry="4" fill="#7a3e1d"/>
    <rect x="16" y="14" width="9" height="8" rx="2" fill="#fff"/><rect x="28" y="13" width="9" height="8" rx="2" fill="#ffd1e8"/>
    ${dots([[20, 34], [30, 38], [40, 33], [24, 46], [36, 48]], '#fff', 2)}`,

  loaf: () => `<path d="M10 22 C10 12 54 12 54 22 V56 H10Z" fill="#8a4b2a"/>
    <path d="M15 24 C15 18 49 18 49 24 V51 H15Z" fill="#e7b46a" stroke="none"/>
    ${dots([[22, 30], [36, 28], [28, 40], [42, 38], [22, 46], [40, 48]], '#5a2e14', 1.7)}
    <path d="M30 6 C38 4 46 8 48 14 C42 12 36 12 30 6Z" fill="#ffe14d"/>`,

  cereal: () => `<path d="M12 10 H44 L52 6 V50 L44 56 H12Z" fill="#ff9f1c"/><path d="M44 10 V56 M44 10 L52 6" fill="none"/>
    <rect x="16" y="16" width="24" height="12" rx="3" fill="#fff"/><path d="M19 22 H37" stroke="#ff2e63" stroke-width="3.5"/>
    <ellipse cx="28" cy="42" rx="10" ry="6" fill="#29d3ff"/>
    ${[[24, 38], [30, 37], [33, 40], [56, 58], [50, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#ffd23f" stroke-width="1.6"/>`).join('')}`,

  marshmallow: () => `${tube('M8 58 L46 20', '#c8772e', 3)}
    <g transform="rotate(-45 40 26)"><rect x="30" y="8" width="20" height="16" rx="5" fill="#fff"/><rect x="30" y="8" width="20" height="7" rx="4" fill="#d9822b"/>
    <rect x="30" y="28" width="20" height="16" rx="5" fill="#fff"/><rect x="30" y="28" width="20" height="5" rx="3" fill="#f2b56b"/></g>
    <path d="M48 4 C54 8 56 12 52 16 C52 12 48 12 48 4Z" fill="#ff9f1c" stroke-width="1.8"/>`,

  nachos: () => `<path d="M6 46 L24 10 L34 46Z" fill="#ffc94a"/><path d="M26 50 L44 12 L58 46Z" fill="#ffb627"/>
    <path d="M14 30 C18 28 24 28 28 30 C28 36 26 40 24 36 C22 42 18 40 18 36 C14 36 14 32 14 30Z" fill="#ff8c1a"/>
    <path d="M36 28 C40 26 46 26 50 28 C50 34 48 36 46 32 C44 38 40 38 40 34 C36 34 36 30 36 28Z" fill="#ff8c1a"/>
    ${dots([[22, 40], [44, 40]], '#2f9e44', 2)}`,

  doughnut: () => `<path fill-rule="evenodd" d="M32 6 A26 26 0 1 1 31.9 6Z M32 23 A9 9 0 1 0 32.1 23Z" fill="#e7a95a"/>
    <path fill-rule="evenodd" d="M32 10 C44 9 54 16 55 28 C56 36 52 34 50 40 C46 50 40 44 34 52 C26 54 16 50 12 42 C8 34 10 30 10 26 C14 14 22 10 32 10Z M32 23 A9 9 0 1 0 32.1 23Z" fill="#ff6fb5"/>
    ${[[20, 18, '#ffe14d', 30], [42, 16, '#29d3ff', -20], [48, 30, '#fff', 60], [18, 34, '#b6ff3b', -40], [30, 44, '#fff', 10], [42, 42, '#ffe14d', 45]]
      .map(([x, y, c, r]) => `<rect x="${x - 3}" y="${y - 1}" width="6" height="2.4" rx="1.2" transform="rotate(${r} ${x} ${y})" fill="${c}" stroke="none"/>`).join('')}`,

  seaweed: () => `<rect x="8" y="16" width="38" height="26" rx="2" transform="rotate(-12 27 29)" fill="#2d6a4f"/>
    <rect x="18" y="26" width="38" height="26" rx="2" transform="rotate(8 37 39)" fill="#1b4332"/>
    <path d="M24 34 L46 37 M23 42 L45 45" stroke="#40916c" stroke-width="2"/>
    ${dots([[28, 30], [36, 40], [44, 34], [30, 46], [20, 22]], '#fff', 1.3)}`,

  jar: () => `<rect x="18" y="6" width="28" height="10" rx="3" fill="#ffe14d"/>
    <path d="M14 18 H50 V52 C50 56 46 58 42 58 H22 C18 58 14 56 14 52Z" fill="#fff8f0"/>
    <path d="M17 30 H47 V51 C47 54 45 55 42 55 H22 C19 55 17 54 17 51Z" fill="#e01e37" stroke="none"/>
    ${dots([[22, 36], [30, 42], [38, 36], [42, 46], [26, 50], [34, 50]], '#ff9f1c', 1.8)}
    <path d="M14 30 H50" />${shine('M19 22 V27')}`,

  cracker: () => `<rect x="8" y="14" width="40" height="40" rx="4" transform="rotate(-8 28 34)" fill="#f2c46d"/>
    ${dots([[16, 24], [28, 22], [40, 20], [18, 36], [42, 32], [20, 48], [32, 46], [44, 44]], '#b0782f', 1.8)}
    <path d="M24 26 L56 22 L52 50 L28 52Z" fill="#ffd23f"/><circle cx="40" cy="34" r="3" fill="#e0a800"/><circle cx="34" cy="44" r="2" fill="#e0a800"/>`,

  sherbet: () => `<path d="M16 32 L4 20 L6 44Z" fill="#ffe14d"/><path d="M48 32 L60 20 L58 44Z" fill="#ffe14d"/>
    <circle cx="32" cy="32" r="17" fill="#fff36b"/>
    <path d="M18 30 C24 24 40 24 46 30" fill="none" stroke="#ff9f1c" stroke-width="3"/>
    ${shine('M22 38 C24 44 30 46 36 46')}${dots([[26, 22], [38, 22]], '#fff', 1.8)}`,

  cheesecake: () => `<path d="M6 30 L58 18 V48 L6 56Z" fill="#fff3c4"/><path d="M6 30 L58 18 L50 14 L6 26Z" fill="#fffaf0"/>
    <path d="M6 50 L58 42 V48 L6 56Z" fill="#c87a32"/>
    ${[[16, 22], [28, 19], [40, 16], [50, 15]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#e0103d"/>`).join('')}
    ${dots([[15, 21], [39, 15]], '#fff', 1.2)}`
}

export function drawSnack(name) {
  const f = DRAW[name]
  const inner = f ? f() : '<circle cx="32" cy="32" r="20" fill="#ccc"/>'
  return `<g fill="none" stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`
}
