'use strict';
/* ---------- views ---------- */
const TABS = [
  ['today', 'sunrise', 'Today'],
  ['calendar', 'calendar-days', 'Calendar'],
  ['goals', 'target', 'Goals'],
  ['tips', 'lightbulb', 'Tips'],
  ['notes', 'list-checks', 'Notes'],
  ['settings', 'settings', 'Settings'],
];
const sky = (m) =>
  `<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><g fill="light-dark(#fff,#8ba6c9)" opacity="${m > 3 ? 0.35 : 0.62}"><path d="M262 122a18 18 0 0 1 4-35 27 27 0 0 1 51-5 21 21 0 0 1 28 40z"/>${m < 3 ? '<path d="M330 150a15 15 0 0 1 2-30 24 24 0 0 1 45-2 18 18 0 0 1 20 32z"/>' : ''}</g>${m < 2 ? '<g stroke="light-dark(#4f6b8c,#9fc0e8)" stroke-width="3" stroke-linecap="round"><path d="M280 134l-5 13M300 136l-5 13M322 134l-5 13"/></g>' : ''}${m === 0 ? '<path d="M306 118l-12 22h11l-6 20 20-27h-11l8-15z" fill="var(--sun)"/>' : ''}</svg>`;
const ring = (v) =>
  `<svg width="68" height="68" viewBox="0 0 68 68" role="img" aria-label="${v}% of today done"><circle cx="34" cy="34" r="29" fill="var(--sun)" stroke="light-dark(#ffffffb0,#ffffff40)" stroke-width="7"/><circle cx="34" cy="34" r="29" fill="none" stroke="#d23f1f" stroke-width="7" stroke-linecap="${v ? 'round' : 'butt'}" stroke-dasharray="${v * 1.822} 200" transform="rotate(-90 34 34)"/><text x="34" y="40" text-anchor="middle" font-weight="700" font-size="17" fill="#14253d">${v}%</text></svg>`;
const item = (e, d) =>
  `<li><div class="bk">${ic('check')}</div><div class="it ${e.done[d] ? 'done' : ''}" data-sw="${e.id}" style="--c:var(--${e.cat})"><time>${at(e, d) || ''}</time><i class="dot"></i><button class="t" data-a="edit" data-id="${e.id}" data-d="${d}"><span>${esc(e.title)}</span><small>${at(e, d) ? e.dur + ' min · ' : ''}${CATS[e.cat]}${e.fixed ? ' · fixed time' : ''}</small></button>${e.wo && !e.done[d] ? `<button class="ib" data-a="workout" data-id="${e.id}" aria-label="Start ${esc(e.title)}">${ic('play')}</button>` : ''}<button class="ck" data-a="tick" data-id="${e.id}" data-d="${d}" aria-pressed="${!!e.done[d]}" aria-label="Done: ${esc(e.title)}"><i>${ic('check')}</i></button></div></li>`;
const plan = (d) => {
  const L = on(d);
  if (!L.length) return '<p class="mut" style="padding:16px 0">Nothing planned. Say something above, or tap plus.</p>';
  const P = [
    ['Morning', (e) => at(e, d) && at(e, d) < '12'],
    ['Afternoon', (e) => at(e, d) >= '12' && at(e, d) < '17'],
    ['Evening', (e) => at(e, d) >= '17'],
    ['Any time', (e) => !at(e, d)],
  ];
  return P.map(([n, f]) => {
    const x = L.filter(f);
    return x.length
      ? `<h3 class="part">${n}</h3><ul class="plan" role="list">${x.map((e) => item(e, d)).join('')}</ul>`
      : '';
  }).join('');
};
const V = {
  today() {
    const t = today(),
      m = S.mood[t] ?? 3,
      h = new Date().getHours(),
      L = on(t),
      w = S.water[t] || 0,
      gs = goalStep(),
      ph = phase(t),
      ch = S.challenges.filter((c) => Object.keys(c.done).length < c.days);
    const tot = L.length + S.habits.length + S.waterGoal,
      dn = L.filter((e) => e.done[t]).length + S.habits.filter((x) => x.done[t]).length + Math.min(w, S.waterGoal),
      fill = Math.min(1, w / S.waterGoal),
      sl = S.sleep[t];
    return `<header class="top pad m${m}">${sky(m)}<div class="row sp"><div><small>${fmt(t, { weekday: 'long', month: 'long', day: 'numeric' })}</small><h1>Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}${S.name ? ', ' + esc(S.name) : ''}</h1></div><div class="row">${ring(Math.round((dn / tot) * 100))}</div></div>
 <form class="say" data-f="say"><input id="say" aria-label="Tell me your day" placeholder="Tell me your day" value="${esc(ui.say)}" autocomplete="off" enterkeyhint="send"><button type="button" class="ib" data-a="mic" aria-label="Speak">${ic('mic')}</button><button class="ib go" aria-label="Send">${ic('arrow-up')}</button></form>
 <div class="scroll" style="margin-top:8px">${['Took my vitamins, drank 2 glasses, gym at 6', 'Dentist Tue 4pm', 'I’m 30 minutes late', 'Buy milk and eggs', 'Rough day'].map((x) => `<button class="chip" data-a="eg">${x}</button>`).join('')}</div>
 <div class="mood" role="group" aria-label="How do you feel?">${MOODS.map(([i, n], k) => `<button data-a="mood" data-k="${k}" aria-pressed="${S.mood[t] === k}">${ic(i)}${n}</button>`).join('')}</div></header>
 <div class="pad body two2"><div class="col">
 ${S.light[t] ? `<div class="card row"><span class="g"><h3>Lighter day is on</h3><small>Three small things are enough. Your streak is safe.</small></span><button class="btn q" data-a="full">Full day</button></div>` : ''}
 ${ph?.low && !S.light[t] ? `<div class="card row"><span class="g"><h3>Cycle day ${ph.n}</h3><small>Estimated from what you logged: ${ph.name}.</small></span><button class="btn q" data-a="light">Make it lighter</button></div>` : ''}
 <section><div class="row"><h2 class="g">Your day</h2><button class="btn q" data-a="shift">${ic('clock')}Shift</button><button class="ib" data-a="new" data-d="${t}" aria-label="Add to today">${ic('plus')}</button></div>${plan(t)}</section></div>
 <div class="col">${gs ? `<section class="card"><small>Small step for “${esc(gs.g.title)}”</small><div class="row"><h3 class="g">${esc(gs.s.t)}</h3><button class="ck" data-a="step" data-id="${gs.g.id}" data-k="${gs.s.id}" aria-pressed="${!!gs.s.done}" aria-label="Step done"><i>${ic('check')}</i></button></div></section>` : ''}
 <section class="card"><div class="row" style="gap:18px"><svg viewBox="0 0 80 100" width="82" height="102" aria-hidden="true"><clipPath id="gl"><path d="M9 6h62l-7 86a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z"/></clipPath><g clip-path="url(#gl)"><rect width="80" height="100" fill="var(--bg)"/><rect class="wat" y="${96 - 84 * fill}" width="80" height="100" fill="#48b1ec"/><rect class="wat" y="${96 - 84 * fill}" width="80" height="5" fill="#9bd8f8"/></g><path d="M9 6h62l-7 86a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4z" fill="none" stroke="var(--mut)" stroke-width="2.5"/><path d="M19 18l4 56" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg><div class="g"><h2>Water</h2><p><span class="big">${w}</span> of ${S.waterGoal} glasses</p><div class="row wrap" style="margin-top:8px"><button class="btn" data-a="water" data-k="1">+ glass</button><button class="btn q" data-a="water" data-k="2">+ bottle</button></div></div></div><button class="mut" data-a="tips" data-id="food">Tips for drinking more</button></section>
 <section class="card"><div class="row sp"><h2>Sleep</h2><span><span class="big" id="slv">${sl ?? '–'}</span> h</span></div><input type="range" id="sleep" min="3" max="12" step=".5" value="${sl ?? 7.5}" aria-label="Hours slept"><small>${avg(S.sleep) ? `7-day average ${avg(S.sleep)} h` : 'Drag to log last night'}</small> <button class="mut" data-a="tips" data-id="sleep" style="float:right">Tips for better sleep</button></section>
 <section><div class="row"><h2 class="g">Habits</h2><button class="ib" data-a="habit" aria-label="Add a habit">${ic('plus')}</button></div>${S.habits.map((x) => `<div class="row" style="min-height:52px"><span class="g"><b style="font-weight:600">${esc(x.name)}</b><span class="week7" style="margin-top:5px" aria-label="Last 7 days">${[6, 5, 4, 3, 2, 1, 0].map((i) => `<i class="${x.done[add(t, -i)] ? 'on' : ''}"></i>`).join('')}</span></span><button class="ib mut" data-a="delhabit" data-id="${x.id}" aria-label="Remove ${esc(x.name)}">${ic('x')}</button><button class="ck" data-a="hab" data-id="${x.id}" aria-pressed="${!!x.done[t]}" aria-label="Done: ${esc(x.name)}"><i>${ic('check')}</i></button></div>`).join('') || '<p class="mut">No habits yet.</p>'}</section>
 ${ch
   .map((c) => {
     const n = Object.keys(c.done).length;
     return `<section class="card"><div class="row"><span class="g"><h3>${esc(c.name)}</h3><small>Day ${n} of ${c.days}</small></span><button class="ck" data-a="chal" data-id="${c.id}" aria-pressed="${!!c.done[t]}" aria-label="Challenge done today"><i>${ic('check')}</i></button></div><div class="bar" style="margin-top:8px"><i style="width:${(n / c.days) * 100}%"></i></div></section>`;
   })
   .join('')}
 <button class="btn q w" data-a="breathe">${ic('wind')}Breathe for a minute</button></div></div>`;
  },
  calendar() {
    const d = ui.day,
      t = today(),
      y = D(d).getFullYear(),
      head =
        ui.cal === 'year'
          ? y
          : ui.cal === 'month'
            ? fmt(d, { month: 'long', year: 'numeric' })
            : `${fmt(mon(d), { month: 'short', day: 'numeric' })} – ${fmt(add(mon(d), 6), { month: 'short', day: 'numeric' })}`;
    let b = '';
    if (ui.cal === 'week')
      b = `<div class="wk">${[...Array(7)]
        .map((_, i) => {
          const x = add(mon(d), i);
          return `<section class="${x === t ? 'now' : ''}"><button class="d" data-a="new" data-d="${x}" aria-label="Add on ${fmt(x, { weekday: 'long', day: 'numeric', month: 'long' })}"><small>${fmt(x, { weekday: 'short' })}</small>${+x.slice(8)}</button><div class="g">${
            on(x)
              .map(
                (e) =>
                  `<button class="ev ${e.done[x] ? 'x' : ''}" style="--c:var(--${e.cat})" data-a="edit" data-id="${e.id}" data-d="${x}"><span>${esc(e.title)}</span><small>${at(e, x) || 'Any time'}</small></button>`,
              )
              .join('') || '<small>Free</small>'
          }</div></section>`;
        })
        .join('')}</div>`;
    if (ui.cal === 'month') {
      const f = d.slice(0, 8) + '01',
        s = mon(f);
      b = `<div class="cal">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => `<div class="h">${x}</div>`).join('')}${[
        ...Array(42),
      ]
        .map((_, i) => add(s, i))
        .filter((x, i) => i < 35 || add(s, 35).slice(0, 7) === d.slice(0, 7))
        .map((x) => {
          const L = on(x),
            o = L.filter((e) => e.repeat?.f !== 'day'),
            p = phase(x);
          return `<button data-a="pick" data-d="${x}" class="${x.slice(0, 7) !== d.slice(0, 7) ? 'out' : ''} ${x === t ? 'now' : ''} ${x === d ? 'sel' : ''} ${p && p.n <= 5 ? 'cy' : ''}" aria-label="${fmt(x, { weekday: 'long', month: 'long', day: 'numeric' })}, ${plural(L.length, 'item')}">${+x.slice(8)}<span class="ds">${[
            ...new Set(o.map((e) => e.cat)),
          ]
            .slice(0, 4)
            .map((c) => `<i style="--c:var(--${c})"></i>`)
            .join('')}</span>${o
            .slice(0, 2)
            .map((e) => `<em style="--c:var(--${e.cat})">${esc(e.title)}</em>`)
            .join('')}</button>`;
        })
        .join('')}</div><div class="row wrap" style="margin-top:12px;gap:14px">${Object.entries(CATS)
        .map(([k, n]) => `<small class="row" style="gap:6px"><i class="dot" style="--c:var(--${k})"></i>${n}</small>`)
        .join('')}</div>${S.cycle.on ? '<small>Purple underline: estimated period days.</small>' : ''}
 <section style="margin-top:22px"><div class="row"><h2 class="g">${d === t ? 'Today' : fmt(d, { weekday: 'long', month: 'short', day: 'numeric' })}</h2><button class="ib" data-a="new" data-d="${d}" aria-label="Add">${ic('plus')}</button></div>${plan(d)}</section>`;
    }
    if (ui.cal === 'year')
      b = `<div class="year">${[...Array(12)]
        .map((_, m) => {
          const f = `${y}-${p2(m + 1)}-01`,
            n = new Date(y, m + 1, 0).getDate();
          let c = 0;
          const cells = [...Array(n)]
            .map((_, i) => {
              const x = add(f, i),
                k = on(x).filter((e) => !(e.repeat && /day|week/.test(e.repeat.f))).length;
              c += k;
              return `<i class="${x === t ? 'n' : k > 1 ? 'f' : k ? 'e' : ''}"></i>`;
            })
            .join('');
          return `<button data-a="month" data-d="${f}"><h3>${fmt(f, { month: 'long' })}</h3><small>${c ? plural(c, 'plan') : 'Open'}</small><span class="mini">${'<i class="z"></i>'.repeat((dow(f) + 6) % 7)}${cells}</span></button>`;
        })
        .join(
          '',
        )}</div><p class="mut" style="margin-top:12px;font-size:14px">Daily and weekly routines are left out, so the one-off plans stand out.</p>`;
    return `<header class="top pad"><div class="row sp"><h1>${head}</h1><div class="row" style="gap:0"><button class="ib" data-a="nav" data-k="-1" aria-label="Previous">${ic('chevron-left')}</button><button class="ib" data-a="nav" data-k="1" aria-label="Next">${ic('chevron-right')}</button></div></div><div class="scroll" role="tablist" style="margin-top:10px">${['week', 'month', 'year'].map((k) => `<button role="tab" class="chip" data-a="cal" data-k="${k}" aria-selected="${ui.cal === k}">${cap(k)}</button>`).join('')}<button class="chip" data-a="now">Today</button><button class="chip" data-a="ics">Import .ics</button></div></header><div class="pad body"><div>${b}</div></div>`;
  },
  goals() {
    const y = planYear(),
      all = S.goals.flatMap((g) => g.steps.map((s) => ({ ...s, cat: g.cat }))),
      tm = today().slice(0, 7);
    return `<header class="top pad"><small>Your ${y}</small><h1>${S.word ? `Word of the year: ${esc(S.word)}` : 'What is this year for?'}</h1><div class="row wrap" style="margin-top:12px"><button class="btn a" data-a="newgoal">${ic('plus')}Add a goal</button><button class="btn q" data-a="word">${S.word ? 'Change the word' : 'Pick a word'}</button></div></header><div class="pad body">
 <section><h2 style="margin-bottom:10px">${y} map</h2><div class="map">${MN.map((m, i) => {
   const k = `${y}-${p2(i + 1)}`;
   return `<div class="${k === tm ? 'n' : ''}">${cap(m)}<span>${all
     .filter((s) => s.m === k)
     .map((s) => `<i class="${s.done ? 'on' : ''}" style="--c:var(--${s.cat})"></i>`)
     .join('')}</span></div>`;
 }).join('')}</div></section>
 <div class="body two2" style="padding:0"><section class="col" style="gap:14px"><h2>Goals</h2>${
   S.goals
     .map((g) => {
       const n = g.steps.filter((s) => s.done).length;
       return `<div class="card" style="--c:var(--${g.cat})"><div class="row"><h3 class="g">${esc(g.title)}</h3><button class="ib mut" data-a="delgoal" data-id="${g.id}" aria-label="Remove ${esc(g.title)}">${ic('x')}</button></div><div class="bar"><i style="width:${(n / g.steps.length) * 100}%"></i></div>${g.steps.map((s) => `<div class="row" style="min-height:46px"><span class="g" style="${s.done ? 'text-decoration:line-through;color:var(--mut)' : ''}">${esc(s.t)} <small>${cap(MN[s.m.slice(5) - 1])}</small></span><button class="ck" data-a="step" data-id="${g.id}" data-k="${s.id}" aria-pressed="${!!s.done}" aria-label="Done: ${esc(s.t)}"><i>${ic('check')}</i></button></div>`).join('')}</div>`;
     })
     .join('') ||
   '<p class="mut">Add a goal and it is split into six steps across the year. One small step then shows up on Today.</p>'
 }</section>
 <section class="col" style="gap:14px"><h2>Challenges</h2>${S.challenges
   .map((c) => {
     const n = Object.keys(c.done).length;
     return `<div class="card"><div class="row"><h3 class="g">${esc(c.name)}</h3><small>${n >= c.days ? 'Finished' : `${n} of ${c.days} days`}</small></div><div class="bar" style="margin-top:10px"><i style="width:${(n / c.days) * 100}%"></i></div></div>`;
   })
   .join('')}<div class="col" style="gap:0">${[
   ['No sugar in coffee', 5],
   ['Phone out of the bedroom', 7],
   ['Ten minutes outside', 14],
   ['Read every night', 21],
   ['Move every day', 31],
 ]
   .filter(([n]) => !S.challenges.some((c) => c.name === n))
   .map(
     ([n, d]) =>
       `<div class="row" style="min-height:52px"><span class="g">${n} <small>${d} days</small></span><button class="btn q" data-a="startch" data-n="${n}" data-k="${d}">Start</button></div>`,
   )
   .join('')}</div>
 <h2>Medals</h2><div class="medals">${(() => {
   const E = earned();
   return MD.map(([n]) => {
     const L = E.filter((x) => x.n === n),
       b = L.filter((x) => x.ok).pop() || { ...L[0] };
     return `<div><span class="${b.ok ? '' : 'off'}">${medal(b.i, b.icon)}</span>${n}<small>${b.ok ? LV[b.i] : 'Not yet'}</small></div>`;
   }).join('');
 })()}</div><button class="btn q" data-a="medals">See all ${MD.length * 5}</button></section></div></div>`;
  },
  tips() {
    return `<header class="top pad"><h1>Tips</h1><p class="mut" style="margin-top:6px">Pick what’s getting in your way.</p><label class="say"><span class="vh">Search tips</span><input id="tipq" type="search" placeholder="Search, for example tired or focus" value="${esc(ui.tipq)}" autocomplete="off"></label></header><div class="pad body tips"><div class="cats" role="group" aria-label="Category">${TIPS.map((c) => `<button data-a="tips" data-id="${c.id}" aria-pressed="${!ui.tipq.trim() && c.id === ui.tipcat}" style="--c:${c.color}"><span class="av">${ic(c.icon)}</span>${c.name}</button>`).join('')}</div><div id="tiplist" class="tiplist" aria-live="polite">${tipResults()}</div><small>General tips, not medical or financial advice.</small></div>`;
  },
  notes() {
    const l = S.lists.find((l) => l.id === ui.list) || S.lists[0];
    return `<header class="top pad"><h1>Notes</h1><div class="scroll" role="tablist" style="margin-top:10px">${S.lists.map((x) => `<button role="tab" class="chip" data-a="list" data-id="${x.id}" aria-selected="${x === l}">${esc(x.name)} ${x.items.filter((i) => !i.done).length || ''}</button>`).join('')}<button class="chip" data-a="newlist" aria-label="New list">+ List</button></div><form class="say" data-f="note"><input id="note" aria-label="Add to ${esc(l.name)}" placeholder="Add to ${esc(l.name)}" autocomplete="off" enterkeyhint="done"><button class="ib go" aria-label="Add">${ic('plus')}</button></form></header><div class="pad body" style="max-width:760px"><div>${
      [...l.items]
        .sort((a, b) => a.done - b.done)
        .map(
          (i) =>
            `<div class="row ${i.done ? 'done' : ''}" style="border-bottom:1px solid var(--line);min-height:56px"><button class="ck" data-a="note" data-id="${i.id}" aria-pressed="${i.done}" aria-label="Done: ${esc(i.t)}"><i>${ic('check')}</i></button><span class="g t">${esc(i.t)}</span><button class="ib mut" data-a="delnote" data-id="${i.id}" aria-label="Remove ${esc(i.t)}">${ic('x')}</button></div>`,
        )
        .join('') || '<p class="mut">This list is empty.</p>'
    }${l.items.some((i) => i.done) ? '<button class="btn q" data-a="clear" style="margin-top:14px">Clear done</button>' : ''}</div></div>`;
  },
};

V.settings = () => {
  const L = S.look,
    vo = S.voice,
    pk = (k, n, v) =>
      `<label class="pick"><input type="color" data-c="look.${k}" id="c-${k}" value="${v}">${n}</label>`,
    tg = (k, n, v) =>
      `<label class="tog"><input type="checkbox" data-c="${k}" id="t-${k.replace('.', '-')}" ${v ? 'checked' : ''}>${n}</label>`,
    rg = (k, n, v, a, b, st) =>
      `<label class="f">${n}<input type="range" data-c="${k}" id="r-${k.replace('.', '-')}" min="${a}" max="${b}" step="${st}" value="${v}" style="border:0;padding:0;appearance:auto;-webkit-appearance:auto"></label>`;
  const chips = (a, o, cur) =>
      `<div class="row wrap">${o.map(([k, n]) => `<button class="chip" data-a="${a}" data-k="${k}" aria-pressed="${k === cur}">${n}</button>`).join('')}</div>`,
    sw = (l, p, top) =>
      `<span class="sw" style="background:${l.wall}"><i style="${esc(patCss(p, l))}"></i><b style="background:${l.acc}"></b>${top ? `<em style="background:${l.head}"></em>` : ''}</span>`;
  return `<header class="top pad"><h1>Settings</h1><p class="mut" style="margin-top:6px">Changes show straight away.</p></header><div class="pad body two2"><div class="col">
 <section class="st"><h2>Profile</h2>${window.profileBox ? profileBox() : ''}</section>
 <section class="st"><h2>Look</h2><div class="looks">${LOOKS.map(([k, n, l]) => `<button data-a="look" data-k="${k}" aria-pressed="${['acc', 'head', 'wall', 'pat', 'pc'].every((x) => l[x] === L[x])}">${sw(l, l.pat, true)}${n}</button>`).join('')}</div>${chips(
   'mode',
   [
     ['auto', 'Match device'],
     ['light', 'Light'],
     ['dark', 'Dark'],
   ],
   S.mode,
 )}</section>
 <section class="st"><h2>Wallpaper pattern</h2><div class="looks">${Object.entries(PATTERNS)
   .map(
     ([k, [n]]) =>
       `<button data-a="pat" data-k="${k}" aria-pressed="${L.pat === k}">${sw({ ...L, str: Math.max(L.str, 30) }, k).replace(/<b.*<\/b>/, '')}${n}</button>`,
   )
   .join(
     '',
   )}</div>${L.pat === 'none' ? '' : `<div class="two">${rg('look.str', 'Strength', L.str, 5, 60, 1)}${rg('look.size', 'Size', L.size, 24, 140, 2)}</div>`}</section>
 <section class="st"><h2>Colours</h2><div class="two">${pk('wall', 'Wallpaper', L.wall)}${pk('pc', 'Pattern', L.pc)}${pk('head', 'Header and cards', L.head)}${pk('acc', 'Buttons', L.acc)}</div><h3>Areas of life</h3><div class="two">${Object.entries(
   CATS,
 )
   .map(([k, n]) => pk('cat-' + k, n, L.cats[k]))
   .join('')}</div><small>Colours are adjusted a little when text on them would be hard to read.</small>
 <h3>Lettering</h3>${chips(
   'font',
   Object.entries(FONTS).map(([k, [n]]) => [k, n]),
   L.font,
 )}<button class="btn q" data-a="lookreset">Go back to the original look</button></section></div>
 <div class="col"><section class="st"><h2>Voice</h2>${chips(
   'accent',
   Object.entries(ACCENTS).map(([k, [n]]) => [k, n]),
   vo.accent,
 )}${chips('sex', Object.entries(SEXES), vo.sex)}<div id="vbox" class="st">${voiceBox()}</div>${rg('voice.rate', 'Speed', vo.rate, 0.7, 1.3, 0.05)}${tg('voice.workout', 'Count out loud in workouts', vo.workout)}<button class="btn a" data-a="tryvoice">${ic('volume-2')}Hear the voice</button><small>The microphone listens for the same accent.</small></section>
 <section class="st"><h2>You</h2><label class="f">Name<input id="nm" data-c="name" value="${esc(S.name)}" autocomplete="given-name"></label><label class="f">Water goal, glasses a day<input id="wg" data-c="waterGoal" type="number" min="1" max="20" value="${S.waterGoal}" inputmode="numeric"></label>${tg('welcome', 'Welcome me back when I return', S.welcome)}<div class="row sp"><span><span class="big">${streak()}</span> day streak</span><button class="btn q" data-a="medals">Medals</button></div></section>
 <section class="st"><h2>Cycle</h2>${tg('cycle', 'Show my cycle in the plan', S.cycle.on)}${S.cycle.on ? `<div class="two"><label class="f">Last period began<input type="date" id="cs" data-c="cstart" value="${S.cycle.start}" max="${today()}"></label><label class="f">Usual length, days<input type="number" id="cl" data-c="clen" min="20" max="45" value="${S.cycle.len}"></label></div><small>An estimate from what you log. Not a medical device and not birth control. Cycle entries stay on this device and are never sent to your profile.</small>` : ''}</section>
 <section class="st"><h2>Data</h2><small>A backup is a copy you keep yourself. Without a profile, clearing the browser’s data erases your plan. Erasing here also erases it from your profile.</small><div class="row wrap"><button class="btn q" data-a="backup">Back up or restore</button><button class="btn q" data-a="sample">Load a sample</button><button class="btn q" data-a="reset">Erase my plan</button></div><a href="sitemap.html" class="mut">Site map</a></section></div></div>`;
};

/* Each section has its own address, such as #calendar or #tips-sleep, so it can be linked and the Back button works. */
const hashOf = () => (ui.tab === 'today' ? '' : ui.tab === 'tips' ? `tips-${ui.tipcat}` : ui.tab);
function readHash() {
  const [tab, cat] = location.hash.slice(1).split('-');
  ui.tab = Object.hasOwn(V, tab) ? tab : 'today';
  if (tab === 'tips' && TIPS.some((c) => c.id === cat)) {
    ui.tipcat = cat;
    ui.tipq = '';
  }
}
function writeHash() {
  const h = hashOf();
  if (location.hash.slice(1) === h) return;
  try {
    history.pushState(null, '', h ? '#' + h : location.pathname + location.search);
  } catch {}
}

function render() {
  writeHash();
  const f = document.activeElement,
    k = f?.dataset?.a && !f.closest('dialog') ? JSON.stringify(f.dataset) : null,
    sc = [...document.querySelectorAll('main .scroll')].map((x) => x.scrollLeft);
  applyLook();
  $('nav').innerHTML =
    '<b>Kaliméra</b>' +
    TABS.map(
      ([i, c, n]) =>
        `<button data-a="tab" data-k="${i}" ${ui.tab === i ? 'aria-current="page"' : ''}>${ic(c)}${n}</button>`,
    ).join('');
  $('main').innerHTML = V[ui.tab]();
  refreshWelcome();
  document.querySelectorAll('main .scroll').forEach((x, i) => (x.scrollLeft = sc[i] || 0));
  if (k)
    for (const b of document.querySelectorAll('[data-a]'))
      if (JSON.stringify(b.dataset) === k) {
        b.focus({ preventScroll: true });
        break;
      }
}
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = `<span class="g">${esc(msg)}</span>${undo ? '<button data-a="undo">Undo</button>' : ''}`;
  t.hidden = false;
  clearTimeout(tmr);
  tmr = setTimeout(() => (t.hidden = true), undo ? 7000 : 3500);
}
function act(fn, msg) {
  const p = JSON.stringify(S),
    m = fn();
  prev = p;
  store.save();
  render();
  const text = typeof m === 'string' ? m : msg;
  if (text) toast(text, true);
  const nw = earned().filter((x) => x.ok && !S.seen[x.k]);
  if (nw.length) {
    nw.forEach((x) => (S.seen[x.k] = 1));
    store.save();
    const x = nw.pop();
    setTimeout(() => {
      if (!$('#dlg').open)
        open(
          `<div class="st" style="justify-items:center;text-align:center"><div style="zoom:2.2">${medal(x.i, x.icon)}</div><h2 id="dt">${x.n}: ${LV[x.i]}</h2><p>${plural(x.g, x.u).replace(/^(\d+) (day|night|habit|step|thing|mood|challenge)( .*)s$/, (_, n, w, r) => `${n} ${w}s${r}`)}</p><button class="btn a w" data-a="close">Lovely</button></div>`,
        );
    }, 700);
  }
}
