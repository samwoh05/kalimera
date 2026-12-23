'use strict';
/* Colours, wallpaper patterns and lettering. Add a preset to LOOKS or a tile to PATTERNS and it appears in Settings. */
const CATC = { work: '#3f7fe0', family: '#ee6a4d', sport: '#2fa36b', goal: '#eab021', me: '#9a6fd8', home: '#1fa0a8' };
const lk = (acc, head, wall, pat, pc, size = 48, str = 18) => ({
  acc,
  head,
  wall,
  pat,
  pc,
  size,
  str,
  font: 'figtree',
  cats: { ...CATC },
});
const LOOKS = [
  ['sky', 'Sky', lk('#d23f1f', '#8fd0f7', '#ffffff', 'none', '#3f7fe0')],
  ['rose', 'Rose', lk('#b02a5b', '#f7b5c4', '#fdeff2', 'petals', '#d9698c', 64, 22)],
  ['moss', 'Moss', lk('#a8480f', '#a9d8a0', '#eef6e8', 'leaves', '#4c9a5b', 60, 24)],
  ['orchid', 'Orchid', lk('#7a2d9c', '#d9b8f0', '#f6eefb', 'petals', '#a259c4', 84, 20)],
  ['shophouse', 'Shophouse', lk('#b3361e', '#8fd6cd', '#eef8f3', 'tiles', '#138a86', 76, 28)],
  ['lagoon', 'Lagoon', lk('#0b6e8f', '#8adfe0', '#e6f7f8', 'waves', '#1c9db3', 60, 24)],
  ['lemon', 'Lemon', lk('#1f5fbf', '#ffdf70', '#fffbe6', 'dots', '#e0a800', 36, 30)],
  ['slate', 'Slate', lk('#c2410c', '#c3cdd8', '#eef1f4', 'grid', '#5b6b7d', 40, 16)],
];
/* name, tile width, tile height, shapes (black is painted in the pattern colour) */
const PATTERNS = {
  none: ['Plain'],
  dots: ['Dots', 24, 24, '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/>'],
  grid: ['Grid', 24, 24, '<path d="M0 0h24v1.4H1.4V24H0z"/>'],
  stripes: ['Stripes', 24, 24, '<path d="M0 24L24 0h-9L0 15zM24 24v-9l-9 9z"/>'],
  waves: ['Waves', 40, 20, '<path d="M0 10q10-12 20 0t20 0" fill="none" stroke="#000" stroke-width="2.6"/>'],
  stars: [
    'Stars',
    48,
    48,
    '<path d="M12 3l2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4z"/><path d="M36 29l1.7 4.3L42 35l-4.3 1.7L36 41l-1.7-4.3L30 35l4.3-1.7z"/>',
  ],
  petals: [
    'Petals',
    48,
    48,
    '<g id="p"><ellipse cx="14" cy="7.5" rx="3.6" ry="5.5"/><ellipse cx="14" cy="7.5" rx="3.6" ry="5.5" transform="rotate(72 14 14)"/><ellipse cx="14" cy="7.5" rx="3.6" ry="5.5" transform="rotate(144 14 14)"/><ellipse cx="14" cy="7.5" rx="3.6" ry="5.5" transform="rotate(216 14 14)"/><ellipse cx="14" cy="7.5" rx="3.6" ry="5.5" transform="rotate(288 14 14)"/></g><use href="#p" x="23" y="23"/>',
  ],
  leaves: ['Leaves', 48, 48, '<path d="M6 20Q6 6 20 6 20 20 6 20z"/><path d="M42 42Q28 42 28 28 42 28 42 42z"/>'],
  clouds: [
    'Clouds',
    60,
    44,
    '<path d="M9 18a5 5 0 0 1 1-9.800 8 8 0 0 1 15-1 6 6 0 0 1 2 10.800z"/><path d="M39 39a5 5 0 0 1 1-9.800 8 8 0 0 1 13-1 5.500 5.500 0 0 1 1 10.800z"/>',
  ],
  tiles: [
    'Tiles',
    48,
    48,
    '<path d="M24 24Q14 18 24 5 34 18 24 24zM24 24Q34 30 24 43 14 30 24 24zM24 24Q18 34 5 24 18 14 24 24zM24 24Q30 14 43 24 30 34 24 24z"/><path d="M0 0h13L0 13zM48 0v13L35 0zM48 48H35l13-13zM0 48V35l13 13z"/><path d="M11 8l3 3-3 3-3-3zM37 8l3 3-3 3-3-3zM11 34l3 3-3 3-3-3zM37 34l3 3-3 3-3-3z"/><path d="M0 0h48v48H0zM1 1v46h46V1z" fill-rule="evenodd"/>',
  ],
  confetti: [
    'Confetti',
    56,
    56,
    '<rect x="6" y="8" width="9" height="3.500" rx="1.700" transform="rotate(28 10 10)"/><circle cx="33" cy="9" r="2.800"/><rect x="42" y="22" width="9" height="3.500" rx="1.700" transform="rotate(-50 46 24)"/><circle cx="16" cy="33" r="2.800"/><rect x="27" y="40" width="9" height="3.500" rx="1.700" transform="rotate(80 31 42)"/><circle cx="48" cy="46" r="2.200"/>',
  ],
};
const FONTS = {
  figtree: ['Clean', 'Figtree,-apple-system,system-ui,sans-serif'],
  round: [
    'Rounded',
    'ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN",Nunito,Quicksand,"Arial Rounded MT Bold",Figtree,sans-serif',
  ],
  serif: ['Bookish', '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif'],
};

const tile = (p) => {
  const [, w, h, x] = PATTERNS[p] || [];
  return x
    ? `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${x}</svg>`)}")`
    : '';
};
const patCss = (p, l) =>
  p === 'none'
    ? ''
    : `background:${l.pc};opacity:${l.str / 100};-webkit-mask:${tile(p)} 0 0/${l.size * 0.6}px;mask:${tile(p)} 0 0/${l.size * 0.6}px`;
/* colour maths: keeps text at a contrast of 4.5 to 1 or better */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
  hex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, k) => {
  const x = rgb(a),
    y = rgb(b);
  return hex(x.map((v, i) => v * k + y[i] * (1 - k)));
};
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const legible = (c, against, toward, min = 4.6) => {
  for (let k = 1; k >= 0; k -= 0.04) {
    const m = mix(c, toward, Math.max(0, k));
    if (against.every((a) => contrast(m, a) >= min)) return m;
  }
  return toward;
};
function applyLook() {
  const l = S.look,
    r = document.documentElement,
    set = (k, v) => r.style.setProperty('--' + k, v),
    ld = (k, a, b) => set(k, `light-dark(${a},${b})`);
  S.mode === 'auto' ? delete r.dataset.mode : (r.dataset.mode = S.mode);
  const night = mix(l.head, '#0d1422', 0.07),
    cL = legible(mix(l.head, '#ffffff', 0.16), ['#4c6079'], '#ffffff'),
    cD = mix(l.head, '#131c2e', 0.1);
  const h1 = legible(l.head, ['#29435f'], '#ffffff'),
    d1 = legible(mix(l.head, '#0d1a30', 0.32), ['#cfdcec'], '#0d1a30'),
    d2 = legible(mix(l.head, '#1a2a44', 0.42), ['#cfdcec'], '#0d1a30');
  ld('bg', '#ffffff', night);
  ld('card', cL, cD);
  ld('line', mix(l.head, '#ffffff', 0.42), mix(l.head, '#1c2840', 0.22));
  ld('h1', h1, d1);
  ld('h2', mix(h1, '#ffffff', 0.42), d2);
  ld('acc', legible(l.acc, ['#ffffff', cL], '#000000'), legible(l.acc, [night, cD], '#ffffff'));
  ld('onacc', '#ffffff', '#14141c');
  ld('wall', l.wall, mix(l.wall, '#0b111d', 0.09));
  set('pc', l.pc);
  set('po', l.pat === 'none' ? 0 : l.str / 100);
  set('ps', l.size + 'px');
  set('pat', tile(l.pat) || 'linear-gradient(transparent,transparent)');
  set('font', (FONTS[l.font] || FONTS.figtree)[1]);
  for (const k in CATC) set(k, l.cats[k] || CATC[k]);
  r.toggleAttribute('data-wall', l.pat !== 'none' || l.wall.toLowerCase() !== '#ffffff');
  document.querySelectorAll('meta[name=theme-color]').forEach((m, i) => (m.content = i ? d1 : h1));
}
/* Called while a colour or slider is being dragged, so it changes the look without redrawing the page. */
function setLook(k, el) {
  if (k.startsWith('cat-')) S.look.cats[k.slice(4)] = el.value;
  else S.look[k] = el.type === 'range' ? +el.value : el.value;
  applyLook();
}
