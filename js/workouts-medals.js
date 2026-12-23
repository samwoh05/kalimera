'use strict';
/* ---------- workouts: joints for two poses, drawn as a figure ---------- */
const MV = {
  squat: [
    'Squats',
    { h: [50, 18], n: [50, 28], p: [50, 52], k: [52, 70], f: [50, 90], e: [58, 38], a: [66, 32] },
    { h: [56, 36], n: [53, 45], p: [38, 66], k: [58, 70], f: [50, 90], e: [64, 50], a: [76, 48] },
  ],
  lunge: [
    'Lunges',
    {
      h: [50, 18],
      n: [50, 28],
      p: [50, 53],
      k: [52, 71],
      f: [52, 90],
      k2: [48, 71],
      f2: [48, 90],
      e: [54, 40],
      a: [50, 50],
    },
    {
      h: [50, 30],
      n: [50, 40],
      p: [50, 64],
      k: [68, 68],
      f: [68, 90],
      k2: [42, 84],
      f2: [24, 88],
      e: [54, 52],
      a: [50, 60],
    },
  ],
  push: [
    'Push-ups',
    { h: [84, 52], n: [76, 56], p: [48, 68], k: [32, 77], f: [14, 86], e: [77, 71], a: [76, 88] },
    { h: [84, 72], n: [76, 75], p: [48, 79], k: [32, 83], f: [14, 87], e: [62, 74], a: [76, 88] },
  ],
  plank: [
    'Plank',
    { h: [84, 62], n: [76, 66], p: [48, 71], k: [32, 78], f: [14, 86], e: [75, 87], a: [88, 87] },
    { h: [84, 61], n: [76, 65], p: [48, 69], k: [32, 77], f: [14, 86], e: [75, 87], a: [88, 87] },
  ],
  bridge: [
    'Bridge',
    { h: [16, 82], n: [25, 84], p: [52, 86], k: [66, 64], f: [74, 88], e: [36, 88], a: [47, 89] },
    { h: [16, 82], n: [25, 83], p: [51, 64], k: [69, 60], f: [74, 88], e: [36, 88], a: [47, 89] },
  ],
  reach: [
    'Side reach',
    {
      h: [50, 20],
      n: [50, 30],
      p: [50, 56],
      k: [47, 73],
      f: [44, 90],
      k2: [53, 73],
      f2: [56, 90],
      e: [58, 42],
      a: [60, 54],
    },
    {
      h: [41, 23],
      n: [44, 32],
      p: [50, 56],
      k: [47, 73],
      f: [44, 90],
      k2: [53, 73],
      f2: [56, 90],
      e: [41, 17],
      a: [28, 9],
    },
  ],
};
const WO = {
  core: ['Core', ['bridge', 'plank', 'reach', 'bridge', 'plank']],
  full: ['Full body', ['squat', 'push', 'lunge', 'plank', 'reach']],
};

/* ---------- medals ---------- */
const LV = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic'],
  LC = ['#7fa9c4', '#3f7fe0', '#9a6fd8', '#eab021', '#ee6a4d'];
const run = (t) => {
    let b = 0,
      c = 0,
      p = '';
    for (const d of t.sort()) {
      c = p && diff(d, p) === 1 ? c + 1 : 1;
      b = Math.max(b, c);
      p = d;
    }
    return b;
  },
  cnt = (f) => S.events.reduce((n, e) => (f(e) ? n + Object.keys(e.done).length : n), 0);
const MD = [
  [
    'Water',
    'droplet',
    () => Object.values(S.water).filter((n) => n >= S.waterGoal).length,
    [1, 3, 14, 60, 200],
    'day at goal',
  ],
  ['Sleep', 'moon', () => Object.keys(S.sleep).length, [1, 7, 30, 100, 300], 'night logged'],
  ['Movement', 'dumbbell', () => cnt((e) => e.cat === 'sport'), [1, 5, 20, 75, 200], 'session'],
  [
    'Showing up',
    'flame',
    () => Math.max(streak(), run([...new Set(S.events.flatMap((e) => Object.keys(e.done)))])),
    [2, 7, 30, 100, 300],
    'day in a row',
  ],
  [
    'Habits',
    'repeat',
    () => S.habits.reduce((n, h) => n + Object.keys(h.done).length, 0),
    [1, 20, 100, 400, 1000],
    'habit ticked',
  ],
  [
    'Goals',
    'target',
    () => S.goals.reduce((n, g) => n + g.steps.filter((s) => s.done).length, 0),
    [1, 3, 8, 15, 30],
    'step done',
  ],
  ['Getting it done', 'check', () => cnt(() => 1), [1, 25, 150, 500, 1500], 'thing done'],
  ['Knowing yourself', 'cloud-sun', () => Object.keys(S.mood).length, [1, 7, 30, 100, 300], 'mood logged'],
  ['Being kind', 'heart', () => Object.keys(S.light).length, [1, 3, 7, 15, 30], 'lighter day'],
  [
    'Challenges',
    'trophy',
    () => S.challenges.filter((c) => Object.keys(c.done).length >= c.days).length,
    [1, 2, 4, 8, 15],
    'challenge finished',
  ],
];
const medal = (i, icon) =>
  `<svg class="medal" viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4h24l-7 22H27z" fill="${LC[i]}" opacity=".55"/><circle cx="32" cy="38" r="22" fill="${LC[i]}"/><circle cx="32" cy="38" r="17" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/><path d="M14 32a19 19 0 0 1 24-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><use href="#i-${icon}" x="21" y="27" width="22" height="22" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const earned = () =>
  MD.flatMap(([n, icon, f, L, u]) => {
    const v = f();
    return L.map((g, i) => ({ k: n + i, n, icon, i, g, u, ok: v >= g }));
  });
