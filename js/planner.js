'use strict';
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s),
  esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const ic = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const p2 = (n) => String(n).padStart(2, '0'),
  ds = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`,
  D = (s) => {
    const [a, b, c] = s.split('-');
    return new Date(+a, b - 1, +c);
  };
const add = (s, n) => {
    const d = D(s);
    d.setDate(d.getDate() + n);
    return ds(d);
  },
  today = () => ds(new Date()),
  dayNo = (s) => {
    const [a, b, c] = s.split('-');
    return Date.UTC(a, b - 1, c) / 864e5;
  },
  diff = (a, b) => dayNo(a) - dayNo(b);
const dow = (s) => D(s).getDay(),
  mon = (s) => add(s, -((dow(s) + 6) % 7)),
  fmt = (s, o) => D(s).toLocaleDateString('en-US', o);
const mins = (t) => +t.slice(0, 2) * 60 + +t.slice(3),
  hhmm = (m) => p2(Math.floor(m / 60)) + ':' + p2(m % 60);
const uid = () => Math.random().toString(36).slice(2, 9),
  cap = (s) => s.charAt(0).toUpperCase() + s.slice(1),
  plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const planYear = () => {
  const d = new Date();
  return d.getFullYear() + (d.getMonth() >= 10 ? 1 : 0);
};
const CATS = { work: 'Work', family: 'Family', sport: 'Sport', goal: 'Goals', me: 'Me', home: 'Home' };
const MOODS = [
  ['cloud-lightning', 'Stormy'],
  ['cloud-rain', 'Rainy'],
  ['cloud', 'Cloudy'],
  ['cloud-sun', 'Fair'],
  ['sun', 'Sunny'],
];

/* ---------- state ---------- */
const blank = () => ({
  v: 1,
  name: '',
  mode: 'auto',
  look: { ...LOOKS[0][2] },
  voice: { ...VOICE0 },
  ready: false,
  welcome: true,
  events: [],
  habits: [],
  water: {},
  waterGoal: 8,
  sleep: {},
  mood: {},
  light: {},
  goals: [],
  word: '',
  lists: [
    { id: 'gro', name: 'Groceries', items: [] },
    { id: 'hom', name: 'Home', items: [] },
    { id: 'ide', name: 'Ideas', items: [] },
  ],
  cycle: { on: false, start: '', len: 28 },
  seen: {},
  challenges: [],
});
const ev = (title, date, time, dur, cat, x = {}) => ({
  id: uid(),
  title,
  date,
  time: time || null,
  dur: dur || 30,
  cat: cat || 'me',
  fixed: false,
  repeat: null,
  done: {},
  skip: {},
  over: {},
  ...x,
});
function stepsFor(t) {
  const s = /run|10k|marathon|5k/i.test(t)
    ? [
        'Walk and jog for 15 minutes',
        'Run 2 km without stopping',
        'Run three times in one week',
        'Run 5 km',
        'Run 8 km',
        'Race day',
      ]
    : /save|money|debt|budget/i.test(t)
      ? [
          'Write down last month’s spending',
          'Pick one thing to cut',
          'Set up an automatic transfer',
          'Reach the first quarter of the amount',
          'Reach half',
          'Reach the full amount',
        ]
      : /learn|language|spanish|french|speak/i.test(t)
        ? [
            'Choose one course or book',
            'Learn 20 words',
            'Study four days in one week',
            'Hold a 5 minute conversation',
            'Finish a short book or show',
            'Hold a 30 minute conversation',
          ]
        : [
            'Write down what done looks like',
            'Spend 20 minutes on the first piece',
            'Block one hour a week for it',
            'Finish the first quarter',
            'Reach the halfway point',
            'Finish it',
          ];
  const y = planYear();
  return s.map((t, i) => ({ id: uid(), t, m: `${y}-${p2(Math.min(12, 1 + i * 2))}`, done: '' }));
}
const goal = (title, cat = 'goal') => ({ id: uid(), title, cat, steps: stepsFor(title) });
function demo() {
  const s = blank(),
    t = today(),
    m = mon(t);
  Object.assign(s, { name: 'Sam', ready: true, word: 'Steady', waterGoal: 8 });
  const w = (...d) => ({ f: 'week', n: 1, days: d }),
    st = add(t, -28);
  s.events = [
    ev('Breakfast and vitamins', st, '08:00', 20, 'me', { repeat: { f: 'day', n: 1 } }),
    ev('Deep work', st, '09:30', 90, 'work', { repeat: w(1, 2, 3, 4, 5) }),
    ev('Team call', st, '11:30', 30, 'work', { fixed: true, repeat: w(1, 3) }),
    ev('Pilates', st, '18:00', 50, 'sport', { repeat: w(1, 3) }),
    ev('Short core workout', st, '17:30', 12, 'sport', { wo: 'core', repeat: w(2, 4, 6) }),
    ev('Lunch with Kate', t, '13:00', 60, 'family', { fixed: true }),
    ev('Reply to the school email', t, null, 10, 'family'),
    ev('Wind down, phone away', st, '22:00', 30, 'me', { repeat: { f: 'day', n: 1 } }),
    ev('Dentist', add(m, 8), '16:00', 45, 'me', { fixed: true }),
    ev('Mum’s birthday', add(t, 9), null, 30, 'family', { repeat: { f: 'year', n: 1 } }),
    ev('Rent', st.slice(0, 8) + '01', null, 5, 'home', { repeat: { f: 'month', n: 1 } }),
    ev('Plan the week', st, '10:00', 20, 'goal', { repeat: w(0) }),
    ev('Laundry', st, '11:00', 40, 'home', { repeat: w(6) }),
  ];
  const y = planYear();
  s.events.push(
    ev('Weekend in Lisbon', y + '-03-12', null, 30, 'family'),
    ev('Race day', y + '-10-10', '09:00', 90, 'goal', { fixed: true }),
    ev('Passport renewal', y + '-05-04', '10:00', 30, 'home'),
  );
  s.events[0].done[t] = 1;
  s.habits = ['Vitamins', 'Read 10 pages', 'Walk outside'].map((n, k) => {
    const d = {};
    for (let i = 1; i < 15; i++) if ((i + k) % (k + 3)) d[add(t, -i)] = 1;
    return { id: uid(), name: n, done: d };
  });
  s.habits[0].done[t] = 1;
  for (let i = 1; i < 15; i++) {
    s.water[add(t, -i)] = i % 5 ? 8 : 5;
    s.sleep[add(t, -i)] = [7.5, 6.5, 8, 7, 6][i % 5];
    s.mood[add(t, -i)] = 2 + (i % 3);
    for (const e of s.events) if (e.repeat && i % 4 && occurs(e, add(t, -i))) e.done[add(t, -i)] = 1;
  }
  s.water[t] = 3;
  s.sleep[t] = 7;
  s.mood[t] = 3;
  s.goals = [goal('Run my first 10k', 'sport'), goal('Learn Spanish', 'goal'), goal('Save for the kitchen', 'home')];
  s.goals[0].steps[0].done = add(t, -3);
  s.lists[0].items = ['Milk', 'Lemons', 'Oats'].map((t, i) => ({ id: uid(), t, done: i === 2 }));
  s.lists[1].items = [{ id: uid(), t: 'Fix the hall light', done: false }];
  s.lists[2].items = [{ id: uid(), t: 'Picnic for Leo’s birthday', done: false }];
  const cd = {};
  for (let i = 1; i < 5; i++) cd[add(t, -i)] = 1;
  s.challenges = [{ id: uid(), name: 'Phone out of the bedroom', days: 7, start: add(t, -4), done: cd }];
  return s;
}
let S,
  ui = { tab: 'today', day: today(), cal: 'month', say: '', list: 'gro', goalTab: 'goals', tipcat: 'day', tipq: '' },
  prev = null,
  tmr;
const store = {
  load() {
    try {
      return JSON.parse(localStorage.getItem('kalimera') || localStorage.getItem('daylark'));
    } catch {
      return null;
    }
  },
  /* fromProfile: the plan just arrived from the profile, so there is nothing to send. */
  save(fromProfile) {
    if (!fromProfile) window.planSaved?.();
    try {
      localStorage.setItem('kalimera', JSON.stringify(S));
      return true;
    } catch {
      return false;
    }
  },
};
/* Fills in anything a saved plan from an older version is missing. */
const upgrade = (o) => {
  const s = { ...blank(), ...o };
  s.look = { ...LOOKS[0][2], ...(o?.look || LOOKS.find((l) => l[0] === o?.hue)?.[2]) };
  s.look.cats = { ...CATC, ...s.look.cats };
  s.voice = { ...VOICE0, ...o?.voice };
  if (!ACCENTS[s.voice.accent]) Object.assign(s.voice, { accent: 'gb', name: '' });
  delete s.chats;
  delete s.voice.read;
  delete s.hue;
  delete s.remind;
  return s;
};

/* ---------- calendar engine ---------- */
function occurs(e, d) {
  if (e.skip[d] || d < e.date) return false;
  const r = e.repeat;
  if (!r) return e.date === d;
  if (r.until && d > r.until) return false;
  const n = r.n || 1;
  if (r.f === 'day') return diff(d, e.date) % n === 0;
  if (r.f === 'week')
    return (r.days?.length ? r.days : [dow(e.date)]).includes(dow(d)) && (diff(mon(d), mon(e.date)) / 7) % n === 0;
  if (r.f === 'month')
    return (
      d.slice(8) === e.date.slice(8) &&
      ((D(d).getFullYear() - D(e.date).getFullYear()) * 12 + D(d).getMonth() - D(e.date).getMonth()) % n === 0
    );
  return d.slice(5) === e.date.slice(5) && (D(d).getFullYear() - D(e.date).getFullYear()) % n === 0;
}
const at = (e, d) => e.over[d] || e.time,
  on = (d) => S.events.filter((e) => occurs(e, d)).sort((a, b) => (at(a, d) || '99').localeCompare(at(b, d) || '99'));
function moveTo(e, d, to) {
  if (!e.repeat) {
    const over = e.over[d];
    e.date = to;
    if (over) {
      e.time = over;
      delete e.over[d];
    }
    return { id: e.id, back: d };
  }
  e.skip[d] = 1;
  const c = ev(e.title, to, at(e, d), e.dur, e.cat, { fixed: e.fixed, wo: e.wo });
  S.events.push(c);
  return { id: e.id, skip: d, copy: c.id };
}
function slot(d, dur, want) {
  const busy = on(d)
    .filter((e) => at(e, d))
    .map((e) => [mins(at(e, d)), mins(at(e, d)) + e.dur]);
  let t = mins(want);
  for (let i = 0; i < 40 && t + dur < 1430; i++) {
    const b = busy.find(([a, z]) => t < z && t + dur > a);
    if (!b) return hhmm(t);
    t = Math.ceil(b[1] / 5) * 5;
  }
  return want;
}
function shift(m) {
  const t = today();
  let n = 0;
  for (const e of on(t)) {
    const h = at(e, t);
    if (!h || e.fixed || e.done[t]) continue;
    const z = mins(h) + m;
    if (z > 1425) moveTo(e, t, add(t, 1));
    else e.over[t] = hhmm(Math.max(0, z));
    n++;
  }
  return n;
}
function lighten() {
  const t = today();
  if (S.light[t]) return 0;
  const open = on(t).filter((e) => !e.done[t] && !e.fixed),
    keep = [...open].sort((a, b) => a.dur - b.dur).slice(0, 3),
    mv = open
      .filter((e) => !keep.includes(e))
      .map((e) =>
        e.repeat
          ? ((e.skip[t] = 1),
            e.repeat.f === 'day' ? { id: e.id, skip: t } : (delete e.skip[t], moveTo(e, t, add(t, 1))))
          : moveTo(e, t, add(t, 1)),
      );
  S.light[t] = mv.length ? mv : [0];
  return mv.length;
}
function fullDay() {
  const t = today();
  for (const r of S.light[t] || []) {
    if (!r) continue;
    const e = S.events.find((e) => e.id === r.id);
    if (e) {
      if (r.skip) delete e.skip[r.skip];
      else e.date = r.back;
    }
    if (r.copy) S.events = S.events.filter((e) => e.id !== r.copy);
  }
  delete S.light[t];
}
const goalStep = () => {
  const t = today(),
    just = S.goals.flatMap((g) => g.steps.filter((s) => s.done === t).map((s) => ({ g, s })))[0];
  if (just) return just;
  const o = S.goals.filter((g) => g.steps.some((s) => !s.done));
  if (!o.length) return null;
  const g = o[dayNo(t) % o.length];
  return { g, s: g.steps.find((s) => !s.done) };
};
const dayCounts = (d) => S.events.some((e) => e.done[d]) || S.habits.some((h) => h.done[d]) || !!S.light[d];
const streak = () => {
  let d = today(),
    n = 0;
  if (!dayCounts(d)) d = add(d, -1);
  while (dayCounts(d)) {
    n++;
    d = add(d, -1);
  }
  return n;
};
const phase = (d) => {
  const c = S.cycle;
  if (!c.on || !c.start || d < c.start) return null;
  const n = (diff(d, c.start) % c.len) + 1;
  return {
    n,
    name:
      n <= 5
        ? 'period'
        : n <= c.len / 2 - 2
          ? 'rising energy'
          : n <= c.len / 2 + 1
            ? 'around ovulation'
            : 'winding down',
    low: n <= 3 || n > c.len - 4,
  };
};

/* ---------- .ics import ---------- */
function ics(txt) {
  const L = txt.replace(/\r?\n[ \t]/g, '').split(/\r?\n/);
  let c = null,
    n = 0;
  for (const l of L) {
    if (l === 'BEGIN:VEVENT') {
      c = {};
      continue;
    }
    if (l === 'END:VEVENT') {
      if (c?.DTSTART) {
        const p = (v) => {
            const m = v.match(/(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z)?)?/);
            if (!m) return null;
            const d = m[6]
              ? new Date(Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5]))
              : new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
            return { d, date: ds(d), time: m[4] ? p2(d.getHours()) + ':' + p2(d.getMinutes()) : null };
          },
          a = p(c.DTSTART),
          z = c.DTEND && p(c.DTEND);
        if (a) {
          const title = (c.SUMMARY || 'Untitled').replace(/\\([,;\\])/g, '$1').replace(/\\n/gi, ' ');
          let rep = null;
          if (c.RRULE) {
            const r = Object.fromEntries(c.RRULE.split(';').map((x) => x.split('='))),
              f = { DAILY: 'day', WEEKLY: 'week', MONTHLY: 'month', YEARLY: 'year' }[r.FREQ];
            if (f) {
              rep = { f, n: +r.INTERVAL || 1 };
              if (r.BYDAY && f === 'week')
                rep.days = r.BYDAY.split(',').map((d) =>
                  ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].indexOf(d.slice(-2)),
                );
              if (r.UNTIL) rep.until = p(r.UNTIL)?.date;
            }
            if (rep && r.COUNT) {
              const q = ev('', a.date, null, 0, 'me', { repeat: rep });
              let d = a.date,
                k = 0,
                last = d;
              for (let i = 0; i < 4000 && k < +r.COUNT; i++, d = add(d, 1))
                if (occurs(q, d)) {
                  k++;
                  last = d;
                }
              rep.until = last;
            }
          }
          S.events.push(
            ev(
              title,
              a.date,
              a.time,
              a.time && z ? Math.max(5, Math.min(1440, Math.round((z.d - a.d) / 6e4))) : 30,
              cat(title),
              { fixed: !!a.time, repeat: rep },
            ),
          );
          n++;
        }
      }
      c = null;
      continue;
    }
    if (c) {
      const i = l.indexOf(':');
      if (i > 0) c[l.slice(0, i).split(';')[0]] = l.slice(i + 1);
    }
  }
  return n;
}
