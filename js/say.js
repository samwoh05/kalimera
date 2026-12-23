'use strict';
/* ---------- say it ---------- */
const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 },
  DN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  MN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DW = '(?:mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:rs?|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)s?';
const cat = (t) =>
  /gym|pilates|yoga|run|workout|swim|walk|bike|leg day|training|stretch/i.test(t)
    ? 'sport'
    : /call|meeting|deadline|report|client|work|email|invoice/i.test(t)
      ? 'work'
      : /kate|mum|mom|dad|kid|school|birthday|family|dinner with|lunch with/i.test(t)
        ? 'family'
        : /clean|laundry|rent|repair|fix|plumber|dishes/i.test(t)
          ? 'home'
          : /study|goal|learn|practice/i.test(t)
            ? 'goal'
            : 'me';
function when(c) {
  let x = ' ' + c + ' ',
    date = null,
    time = null,
    dur = null,
    repeat = null,
    m;
  const take = (r) => {
    const m = x.match(r);
    if (m) x = x.replace(m[0], ' ');
    return m;
  };
  if ((m = take(/\b(?:for\s+)?(\d+(?:\.\d+)?)\s*(min(?:ute)?s?|h(?:ou)?rs?)\b/i)))
    dur = Math.round(m[1] * (/^h/i.test(m[2]) ? 60 : 1));
  if (take(/\b(every day|daily)\b/i)) repeat = { f: 'day', n: 1 };
  else if (take(/\b(every weekday|weekdays)\b/i)) repeat = { f: 'week', n: 1, days: [1, 2, 3, 4, 5] };
  else if ((m = take(new RegExp(`\\bevery\\s+(${DW}(?:\\s*(?:&|and|,)\\s*${DW})*)\\b`, 'i'))))
    repeat = {
      f: 'week',
      n: 1,
      days: m[1]
        .toLowerCase()
        .split(/\s*(?:&|and|,)\s*/)
        .map((d) => DN.indexOf(d.slice(0, 3))),
    };
  else if (take(/\b(every week|weekly)\b/i)) repeat = { f: 'week', n: 1 };
  else if (take(/\b(every month|monthly)\b/i)) repeat = { f: 'month', n: 1 };
  else if (take(/\b(every year|yearly)\b/i)) repeat = { f: 'year', n: 1 };
  if (take(/\btonight\b/i)) {
    date = today();
    time = '20:00';
  } else if (take(/\btoday\b/i)) date = today();
  else if (take(/\btomorrow\b/i)) date = add(today(), 1);
  else if ((m = take(/\bin (\d+) (day|week)s?\b/i))) date = add(today(), m[1] * (/w/i.test(m[2]) ? 7 : 1));
  else if ((m = take(/\b(\d{4}-\d\d-\d\d)\b/))) date = m[1];
  else if (
    (m = take(new RegExp(`\\b(?:on\\s+)?(${MN.join('|')})[a-z]*\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!:)`, 'i'))) ||
    (m = take(new RegExp(`\\b(?:on\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MN.join('|')})[a-z]*\\b`, 'i')))
  ) {
    const a = /\d/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]],
      y = new Date().getFullYear(),
      z = `-${p2(MN.indexOf(a[0].toLowerCase().slice(0, 3)) + 1)}-${p2(a[1])}`;
    date = y + z < today() ? y + 1 + z : y + z;
  } else if ((m = take(new RegExp(`\\b(?:on\\s+|next\\s+|this\\s+)?(${DW})\\b`, 'i')))) {
    const k = DN.indexOf(m[1].toLowerCase().slice(0, 3));
    date = add(today(), (k - dow(today()) + 7) % 7 || 7);
  }
  if (take(/\b(?:at\s+|to\s+)?noon\b/i)) time = '12:00';
  else if (
    (m = take(/\b(?:at\s+|to\s+)?(\d{1,2})(?::(\d\d))?\s*([ap])\.?m\b\.?/i)) ||
    (m = take(/\b(?:at\s+|to\s+)?(\d{1,2}):(\d\d)\b/)) ||
    (m = take(/\b(?:at|to)\s+(\d{1,2})\b(?!\s*[a-z]*\s*glass)/i))
  ) {
    let h = +m[1];
    const ap = m[3]?.toLowerCase();
    if (ap) h = (h % 12) + (ap === 'p' ? 12 : 0);
    else if (h < 8 && !/^0/.test(m[1])) h += 12;
    if (h < 24 && +(m[2] || 0) < 60) time = p2(h) + ':' + (m[2] || '00');
  }
  if (repeat && !date) {
    date = today();
    if (repeat.days) while (!repeat.days.includes(dow(date))) date = add(date, 1);
  }
  return {
    date,
    time,
    dur,
    repeat,
    title: cap(
      x
        .replace(
          /\b(i'm|i am|i|please|add|remind me to|have|got|is|was|my|the|been|has|moved?|on|at|to|just)\b/gi,
          (w, _, o, str) =>
            /^(on|at|to|the|my|is|was)$/i.test(w) && o > 2 && str.slice(o + w.length).trim() ? w : ' ',
        )
        .replace(/\s+/g, ' ')
        .trim(),
    ),
  };
}
const STOP = new Set(
    'the and with for from have had took did done went moved move some been that this into'.split(' '),
  ),
  words = (t) =>
    t
      .toLowerCase()
      .split(/[^a-z0-9’']+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
      .map((w) => w.replace(/s$/, '').replace(/^(trained|training)$/, 'workout'));
const match = (list, name, t) => {
  let w = words(t);
  if (w.length > 1) w = w.filter((x) => x !== 'call');
  let best = null,
    b = 0;
  for (const x of list) {
    const n = words(name(x)).filter((k) => w.includes(k)).length;
    if (n > b) {
      b = n;
      best = x;
    }
  }
  return best;
};
function say(text) {
  const t = today(),
    out = [];
  let buy = false,
    was = false;
  const src = text.replace(/[’]/g, "'").replace(new RegExp(`(${DW})\\s*(?:,|and)\\s*(?=${DW}\\b)`, 'gi'), '$1 & ');
  const cl = src
    .split(
      /[;,\n]|\.(?!\d)|\band\b(?=\s+(?:i\s+)?(?:drank|took|had|did|slept|went|call|called|buy|move|finished|walked|ran|read|gym|\d+ glass))/i,
    )
    .map((s) => s.trim())
    .filter(Boolean);
  for (const c of cl) {
    let m;
    if (
      (m =
        c.match(/^(?:also\s+)?(?:buy|get|pick up)\s+(.+)/i) ||
        (buy && c.split(' ').length < 4 && !/\d|gym|call|slept|late/i.test(c) && [0, c]))
    ) {
      buy = true;
      for (const x of m[1].split(/\s+and\s+/)) {
        S.lists[0].items.unshift({ id: uid(), t: cap(x.trim()), done: false });
        out.push(`${cap(x.trim())} is on ${S.lists[0].name}`);
      }
      continue;
    }
    buy = false;
    if ((m = c.match(/^(?:note|idea|remember)[: ]\s*(.+)/i))) {
      (S.lists.find((l) => l.id === 'ide') || S.lists[0]).items.unshift({ id: uid(), t: cap(m[1]), done: false });
      out.push('Saved to notes');
      continue;
    }
    if (/water|glass|drank|bottle/i.test(c) && !/buy/i.test(c)) {
      m = c.match(/(\d+|\ban?\b|one|two|three|four|five|six)\s*(?:more\s+)?(glass|cup|bottle)?/i);
      const n = (m ? +m[1] || NUM[m[1].toLowerCase()] || 1 : 1) * (/bottle/i.test(c) ? 2 : 1);
      S.water[t] = Math.min(30, (S.water[t] || 0) + n);
      out.push(`Water +${n}`);
      continue;
    }
    if ((m = c.match(/slept?\s+(?:for\s+)?(?:about\s+)?(\d+(?:\.\d+)?)/i))) {
      S.sleep[t] = Math.min(14, +m[1]);
      out.push(`Sleep ${S.sleep[t]} h`);
      continue;
    }
    if (/\blate\b/i.test(c) && !/late (dinner|lunch|night)/i.test(c)) {
      m = c.match(/(\d+)\s*(h|m)?/i);
      const k = m ? m[1] * (/h/i.test(m[2] || '') ? 60 : 1) : 30,
        n = shift(k);
      out.push(`${plural(n, 'thing')} moved ${k} min later`);
      continue;
    }
    if (/rough|bad day|exhausted|overwhelm|so tired|i'?m tired|stress/i.test(c)) {
      S.mood[t] = 0;
      const n = lighten();
      out.push(n ? `Lighter day, ${n} set aside` : 'Lighter day');
      continue;
    }
    if (/(great|good|amazing) (day|mood)|feel(ing)? (great|good)/i.test(c)) {
      S.mood[t] = 4;
      out.push('Mood is sunny');
      continue;
    }
    const w = when(c),
      past =
        /\b(took|did|done|finished|had|called|went|trained|completed|walked|ran|read|cleaned|paid)\b/i.test(c) ||
        (was && !w.time && !w.date && !w.repeat && w.dur);
    was = past;
    if (!w.title) continue;
    if (/birthday/i.test(c) && w.date) {
      S.events.push(ev(w.title, w.date, null, 30, 'family', { repeat: { f: 'year', n: 1 } }));
      out.push(`${w.title}, every ${fmt(w.date, { month: 'long', day: 'numeric' })}`);
      continue;
    }
    if (past && !w.time) {
      const h = match(S.habits, (h) => h.name, c),
        open = on(t).filter((e) => !e.done[t]),
        e = match(open, (e) => e.title, c.replace(/\bcalled\b/i, 'call'));
      if (h) h.done[t] = 1;
      if (e) e.done[t] = 1;
      if (!h && !e)
        S.events.push(
          ev(
            (w.title = cap(
              w.title
                .replace(/^called\b/i, 'Call')
                .replace(/^(took|did|finished|had|completed|on the|on) (my |the )?/i, ''),
            )),
            t,
            null,
            w.dur || 15,
            cat(c),
            { done: { [t]: 1 } },
          ),
        );
      out.push(`${h?.name || e?.title || w.title} done`);
      continue;
    }
    if (!w.repeat && (w.time || w.date)) {
      const d0 = /\bmove/i.test(c) ? null : t,
        pool = on(t).filter((e) => !e.done[t]),
        e = d0 === t && w.date && w.date !== t ? null : match(pool, (e) => e.title, w.title);
      if (e) {
        if (w.date && w.date !== t) {
          const r = moveTo(e, t, w.date),
            k = S.events.find((x) => x.id === (r.copy || r.id));
          if (w.time) k.time = w.time;
        } else if (e.repeat) e.over[t] = w.time;
        else {
          e.time = w.time;
          delete e.over[t];
        }
        out.push(`${e.title} moved to ${w.time || fmt(w.date, { weekday: 'long' })}`);
        continue;
      }
    }
    const k = cat(c);
    S.events.push(
      ev(w.title, w.date || t, w.time, w.dur || (k === 'sport' ? 45 : 30), k, {
        repeat: w.repeat,
        fixed: !!w.time && (k === 'work' || k === 'family' || /dentist|doctor|appointment/i.test(c)),
      }),
    );
    out.push(
      `${w.title}: ${w.repeat ? 'repeats' : w.date && w.date !== t ? fmt(w.date, { weekday: 'short', month: 'short', day: 'numeric' }) : 'today'}${w.time ? ' at ' + w.time : ''}`,
    );
  }
  return out;
}
