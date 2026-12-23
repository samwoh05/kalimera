'use strict';
/* ---------- dialogs ---------- */
const dlg = $('#dlg');
if (!('closedBy' in HTMLDialogElement.prototype))
  dlg.addEventListener('click', (e) => {
    if (e.target !== dlg || dlg.dataset.lock) return;
    const r = dlg.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) dlg.close();
  });
let stop = null;
dlg.addEventListener('close', () => {
  stop?.();
  stop = null;
  speechOff();
  delete dlg.dataset.lock;
  dlg.setAttribute('closedby', 'any');
});
dlg.addEventListener('cancel', (e) => {
  if (dlg.dataset.lock) e.preventDefault();
});
function open(h) {
  stop?.();
  stop = null;
  dlg.innerHTML = h;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
const hd = (t) =>
  `<div class="row"><h2 class="g" id="dt">${t}</h2><button type="button" class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div>`;
function ask(t, label, f, btn = 'Save') {
  open(
    `<form data-f="${f}">${hd(t)}<label class="f">${label}<input name="v" required autocomplete="off"></label><button class="btn a">${btn}</button></form>`,
  );
  $('input', dlg).focus();
}
function edit(e, d, isNew) {
  const r = e.repeat,
    o = (v, n, c) => `<option value="${v}" ${c ? 'selected' : ''}>${n}</option>`,
    wd = r?.f === 'week' && r.days?.length ? r.days : null;
  open(
    `<form data-f="event" data-id="${isNew ? '' : e.id}" data-d="${d}">${hd(isNew ? 'Add to your plan' : 'Edit')}<label class="f">What<input name="title" required value="${esc(e.title)}" autocomplete="off"></label><div class="two"><label class="f">Date<input type="date" name="date" required value="${d}"></label><label class="f">Time<input type="time" name="time" value="${at(e, d) || ''}"></label><label class="f">Minutes<input type="number" name="dur" min="5" max="1440" value="${e.dur}" inputmode="numeric"></label><label class="f">Area<select name="cat">${Object.entries(
      CATS,
    )
      .map(([k, n]) => o(k, n, e.cat === k))
      .join(
        '',
      )}</select></label></div><label class="f">Repeats<select name="rep">${o('', 'Never', !r)}${o('day', 'Every day', r?.f === 'day')}${o('wd', 'Weekdays', wd?.length === 5)}${wd && wd.length !== 5 ? o('keep', 'On ' + wd.map((x) => cap(DN[x])).join(', '), 1) : ''}${o('week', 'Every week', r?.f === 'week' && !wd)}${o('month', 'Every month', r?.f === 'month')}${o('year', 'Every year', r?.f === 'year')}</select></label><label class="row" style="min-height:44px"><input type="checkbox" name="fixed" ${e.fixed ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--acc)">Fixed time, never shift it</label><button class="btn a">Save</button>${isNew ? '' : `<div class="row wrap"><button type="button" class="btn q g" data-a="tomorrow" data-id="${e.id}" data-d="${d}">Move to next day</button><button type="button" class="btn q g" data-a="del" data-id="${e.id}" data-d="${d}">${r ? 'Remove this one' : 'Remove'}</button>${r ? `<button type="button" class="btn q g" data-a="delall" data-id="${e.id}">Remove all</button>` : ''}</div>`}</form>`,
  );
}
function coach(id) {
  const c = C.find((c) => c.id === id),
    h = S.chats[id] || [];
  open(
    `<div class="st"><div class="row"><span class="av" style="--c:${COL[id]};margin:0">${ic(c.icon)}</span><div class="g"><h2 id="dt">${c.name}</h2><small>Built-in replies, not a live AI</small></div><button class="ib" data-a="close" aria-label="Close">${ic('x')}</button></div><div class="msg">Hi${S.name ? ' ' + esc(S.name) : ''}. What would help today?</div>${h.map((m, i) => `<div class="msg ${m.u ? 'u' : ''}">${esc(m.t)}</div>${!m.u && i === h.length - 1 ? `<button class="mut row" data-a="hear" data-t="${esc(m.t)}">${ic('volume-2')}Hear it</button>` : ''}${m.q != null && !m.ok && i === h.length - 1 ? `<div class="row"><button class="btn a" data-a="yes" data-id="${id}">Yes, do it</button><button class="btn q" data-a="no" data-id="${id}">Not now</button></div>` : ''}`).join('')}<div class="scroll">${c.q.map((q, i) => `<button class="chip" data-a="askc" data-id="${id}" data-k="${i}">${q[0]}</button>`).join('')}</div><form class="say" data-f="chat" data-id="${id}" style="margin:0;box-shadow:inset 0 0 0 1.5px var(--line)"><input id="chat" aria-label="Message" placeholder="Write a message" autocomplete="off"><button class="ib go" aria-label="Send">${ic('arrow-up')}</button></form></div>`,
  );
  dlg.scrollTop = dlg.scrollHeight;
}
function chat(id, text, i) {
  const c = C.find((c) => c.id === id);
  if (i == null) i = c.q.findIndex((q) => new RegExp(q[1], 'i').test(text));
  const h = (S.chats[id] = (S.chats[id] || []).slice(-20));
  h.push({ u: 1, t: text });
  h.push(
    i >= 0
      ? { t: c.q[i][2](), q: i }
      : { t: `I can help with these: ${c.q.map((q) => q[0].toLowerCase()).join(', ')}. Tap one below.` },
  );
  store.save();
  coach(id);
  if (S.voice.read) speakText(h[h.length - 1].t);
}
function accept(id) {
  const c = C.find((c) => c.id === id),
    h = S.chats[id],
    m = h[h.length - 1],
    q = c.q[m.q],
    A = q[3];
  if (A === 'breathe') {
    m.ok = 1;
    return breathe();
  }
  act(() => {
    m.ok = 1;
    if (A === 'light') {
      S.mood[today()] = 0;
      const n = lighten();
      h.push({ t: 'Done. Today is lighter.' });
      return n ? `${n} set aside` : 'Lighter day is on';
    }
    if (A === 'plan') {
      const s = mon(add(today(), 7));
      for (let w = 0; w < 4; w++)
        for (const k of [0, 2, 4]) {
          const d = add(s, w * 7 + k);
          S.events.push(
            ev(`Workout, week ${w + 1}`, d, slot(d, 15 + w * 3, '17:30'), 12 + w * 3, 'sport', {
              wo: k === 2 ? 'core' : 'full',
              lv: w,
            }),
          );
        }
      h.push({ t: 'Twelve workouts are in your calendar, starting next Monday.' });
      return '12 workouts added';
    }
    const L = A.map(([t, o, tm, dur, k, x]) => {
      const d = add(today(), o),
        e = ev(t, d, slot(d, dur, tm), dur, k, JSON.parse(JSON.stringify(x || {})));
      S.events.push(e);
      return e;
    });
    (q[4] || []).forEach((t) => S.lists[0].items.unshift({ id: uid(), t, done: false }));
    h.push({
      t:
        'Added: ' +
        L.map((e) => `${e.title}, ${e.date === today() ? 'today' : fmt(e.date, { weekday: 'short' })} ${e.time}`).join(
          '; ',
        ) +
        (q[4] ? '. Ingredients are on Groceries.' : '.'),
    });
    return `${plural(L.length, 'thing')} added`;
  });
  coach(id);
}
function workout(e) {
  const [n, mv] = WO[e.wo] || WO.full,
    sec = 25 + (e.lv || 0) * 10,
    rest = 6;
  let i = 0,
    ph = -1,
    left = 5,
    on1 = true,
    last = performance.now(),
    raf;
  const RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
  open(
    `<div class="st" style="text-align:center">${hd(esc(n) + ' workout')}<svg class="fig" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="var(--card)" stroke="var(--line)" stroke-width="5"/><circle id="wr" cx="60" cy="60" r="56" fill="none" stroke="var(--acc)" stroke-width="5" stroke-linecap="round" transform="rotate(-90 60 60)"/><g transform="translate(18 14) scale(.84)"><path d="M4 92h92" stroke="var(--mut)" stroke-width="2" stroke-linecap="round"/><g id="fg" fill="none" stroke="var(--ink)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"></g></g></svg><h2 id="wn" aria-live="polite"></h2><p class="big" id="wt"></p><small id="wx"></small><div class="row"><button class="btn q g" id="wp">Pause</button><button class="btn a g" id="wd">Finish</button></div></div>`,
  );
  const cur = () => MV[mv[i]],
    lab = () => {
      $('#wn').textContent = ph < 0 ? 'Next: ' + cur()[0] : cur()[0];
      $('#wx').textContent = `Move ${i + 1} of ${mv.length}`;
      S.voice.workout && speakText(ph < 0 ? 'Get ready. ' + cur()[0] : 'Go');
    };
  let sc = 99;
  const fin = () => {
    act(() => {
      e.done[today()] = 1;
    }, `${e.title} done`);
    dlg.close();
  };
  const tick = (now) => {
    const dt = (now - last) / 1000;
    last = now;
    if (on1) left -= dt;
    if (left <= 0) {
      if (ph < 0) {
        ph = 1;
        left = sec;
        lab();
      } else if (++i >= mv.length) {
        S.voice.workout && speakText('Well done');
        return fin();
      } else {
        ph = -1;
        left = rest;
        lab();
      }
      sc = 99;
    }
    const s = Math.ceil(left);
    if (s !== sc) {
      if (s <= 3 && s > 0 && on1 && S.voice.workout) speakText(String(s));
      sc = s;
      $('#wt').textContent = s;
    }
    const tot = ph < 0 ? (i ? rest : 5) : sec;
    $('#wr').setAttribute('stroke-dasharray', `${Math.max(0, left / tot) * 352} 352`);
    const [, a, b] = cur(),
      k = ph < 0 || RM || !on1 ? 0 : (1 - Math.cos(now / 520)) / 2,
      q = (j) =>
        a[j] && [a[j][0] + (b[j][0] - a[j][0]) * k, a[j][1] + (b[j][1] - a[j][1]) * k].map((v) => v.toFixed(1)),
      l = (...z) => (z.every((j) => a[j]) ? `<path d="M${z.map((j) => q(j)).join('L')}"/>` : '');
    $('#fg').innerHTML =
      `${l('p', 'k2', 'f2') ? `<g opacity=".5">${l('p', 'k2', 'f2')}</g>` : ''}${l('n', 'p', 'k', 'f')}<g stroke="var(--acc)">${l('n', 'e', 'a')}</g><circle cx="${q('h')[0]}" cy="${q('h')[1]}" r="7.5" fill="var(--ink)" stroke="none"/>`;
    raf = requestAnimationFrame(tick);
  };
  $('#wp').onclick = () => {
    on1 = !on1;
    $('#wp').textContent = on1 ? 'Pause' : 'Resume';
  };
  $('#wd').onclick = fin;
  lab();
  raf = requestAnimationFrame(tick);
  stop = () => {
    cancelAnimationFrame(raf);
    try {
      speechSynthesis.cancel();
    } catch {}
  };
}
function breathe() {
  open(
    `<div class="st" style="text-align:center">${hd('Breathe')}<svg class="fig" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="var(--s2)"/><circle id="br" cx="60" cy="60" r="24" fill="var(--s1)"/></svg><h2 id="bt" aria-live="polite">Breathe in</h2><small id="bl">60 seconds left</small></div>`,
  );
  const t0 = performance.now();
  let raf,
    was = '';
  const f = (n) => {
    const s = (n - t0) / 1000,
      c = s % 14,
      k = c < 4 ? c / 4 : c < 8 ? 1 : 1 - (c - 8) / 6,
      w = c < 4 ? 'Breathe in' : c < 8 ? 'Hold' : 'Breathe out';
    $('#br').setAttribute('r', 24 + 28 * k);
    if (w !== was) $('#bt').textContent = was = w;
    const l = `${Math.max(0, Math.ceil(60 - s))} seconds left`;
    if ($('#bl').textContent !== l) $('#bl').textContent = l;
    if (s > 60) return dlg.close();
    raf = requestAnimationFrame(f);
  };
  raf = requestAnimationFrame(f);
  stop = () => cancelAnimationFrame(raf);
}
function quiz() {
  open(
    `<form data-f="quiz"><h1 id="dt">Set up your ${planYear()}</h1><label class="f">What should I call you?<input name="name" autocomplete="given-name"></label><fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:15px;padding:0 0 6px">What do you want more of?</legend><div class="row wrap">${[
      ['move', 'Movement'],
      ['sleep', 'Sleep'],
      ['calm', 'Calm'],
      ['read', 'Reading'],
      ['home', 'An easier home'],
      ['learn', 'Learning'],
    ]
      .map(
        ([k, n]) =>
          `<label class="chip row" style="min-height:44px"><input type="checkbox" name="w" value="${k}" style="width:20px;height:20px;accent-color:var(--acc)">${n}</label>`,
      )
      .join(
        '',
      )}</div></fieldset><div class="two"><label class="f">I wake up at<input type="time" name="wake" value="07:30" required></label><label class="f">Bed by<input type="time" name="bed" value="22:30" required></label></div><label class="f">One goal for ${planYear()}<input name="goal" placeholder="Run my first 10k" autocomplete="off"></label><button class="btn a">Make my planner</button><button type="button" class="btn q" data-a="sample">Look around with sample data</button></form>`,
  );
  dlg.dataset.lock = 1;
  dlg.setAttribute('closedby', 'none');
}
