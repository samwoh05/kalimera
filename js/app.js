'use strict';
/* ---------- actions ---------- */
const E = (b) => S.events.find((e) => e.id === b.dataset.id),
  go = (o) => {
    Object.assign(ui, o);
    render();
  };
const setCal = (k) => {
  const y = planYear();
  if (k === 'year' && ui.day === today() && D(ui.day).getFullYear() < y) ui.day = y + '-01-01';
  else if (k !== 'year' && ui.cal === 'year' && ui.day === planYear() + '-01-01') ui.day = today();
  go({ cal: k });
  if (k === 'week' && innerWidth < 1000) {
    const n = $('.wk .now');
    if (n) scrollTo(0, n.offsetTop - 150);
  }
};
const A = {
  tab: (b) => {
    go({ tab: b.dataset.k });
    scrollTo(0, 0);
  },
  close: () => dlg.close(),
  undo: () => {
    if (prev) {
      S = JSON.parse(prev);
      prev = null;
      store.save();
      render();
      toast('Undone');
    }
  },
  eg: (b) => speak(b.textContent),
  mic: () => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition,
      no = () => toast('Voice is not available here. Type it instead.');
    if (!R) return no();
    try {
      const r = new R();
      r.lang = ACCENTS[S.voice.accent][1];
      r.onresult = (e) => speak(e.results[0][0].transcript);
      r.onerror = no;
      r.start();
      toast('Listening');
    } catch {
      no();
    }
  },
  mood: (b) => {
    const k = +b.dataset.k;
    act(() => {
      S.mood[today()] = k;
      if (k === 0) {
        const n = lighten();
        return n ? `Stormy. ${n} set aside, small things stay.` : 'Stormy. Be gentle with yourself.';
      }
      return MOODS[k][1];
    });
  },
  light: () =>
    act(() => {
      lighten();
    }, 'Lighter day is on'),
  full: () => act(fullDay, 'Full day is back'),
  tick: (b) => tick(b.dataset.id, b.dataset.d),
  shift: () =>
    open(
      `<div class="st">${hd('Running late?')}<p class="mut">Everything flexible moves. Fixed times stay.</p><div class="two">${[15, 30, 60, 120].map((m) => `<button class="btn q" data-a="shiftby" data-k="${m}">${m < 60 ? m + ' min' : m / 60 + ' h'}</button>`).join('')}</div></div>`,
    ),
  shiftby: (b) => {
    dlg.close();
    act(() => `${plural(shift(+b.dataset.k), 'thing')} moved later`);
  },
  new: (b) => edit(ev('', b.dataset.d, '', 30, 'me'), b.dataset.d, true),
  edit: (b) => edit(E(b), b.dataset.d),
  tomorrow: (b) => {
    dlg.close();
    act(() => {
      moveTo(E(b), b.dataset.d, add(b.dataset.d, 1));
    }, 'Moved to the next day');
  },
  del: (b) => {
    dlg.close();
    act(() => {
      const e = E(b);
      if (e.repeat) e.skip[b.dataset.d] = 1;
      else S.events = S.events.filter((x) => x !== e);
    }, 'Removed');
  },
  delall: (b) => {
    dlg.close();
    act(() => {
      S.events = S.events.filter((x) => x.id !== b.dataset.id);
    }, 'All removed');
  },
  water: (b) =>
    act(() => {
      S.water[today()] = Math.min(30, (S.water[today()] || 0) + +b.dataset.k);
    }, `Water +${b.dataset.k}`),
  step: (b) =>
    act(() => {
      const s = S.goals.find((g) => g.id === b.dataset.id).steps.find((s) => s.id === b.dataset.k);
      s.done = s.done ? '' : today();
    }, 'Step updated'),
  habit: () => ask('New habit', 'What will you do?', 'habit', 'Add'),
  hab: (b) =>
    act(() => {
      const d = S.habits.find((h) => h.id === b.dataset.id).done,
        t = today();
      d[t] ? delete d[t] : (d[t] = 1);
    }, 'Habit updated'),
  delhabit: (b) =>
    act(() => {
      S.habits = S.habits.filter((h) => h.id !== b.dataset.id);
    }, 'Habit removed'),
  chal: (b) =>
    act(() => {
      const d = S.challenges.find((c) => c.id === b.dataset.id).done,
        t = today();
      d[t] ? delete d[t] : (d[t] = 1);
    }, 'Challenge updated'),
  startch: (b) =>
    act(() => {
      S.challenges.unshift({ id: uid(), name: b.dataset.n, days: +b.dataset.k, start: today(), done: {} });
    }, 'Challenge started. Tick it on Today.'),
  breathe,
  workout: (b) => workout(E(b)),
  cal: (b) => setCal(b.dataset.k),
  pick: (b) => go({ day: b.dataset.d }),
  month: (b) => go({ cal: 'month', day: b.dataset.d }),
  now: () => go({ day: today() }),
  nav: (b) => {
    const d = D(ui.day),
      k = +b.dataset.k;
    if (ui.cal === 'week') d.setDate(d.getDate() + 7 * k);
    else {
      const n = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + (ui.cal === 'year' ? 12 : 1) * k);
      d.setDate(Math.min(n, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    }
    go({ day: ds(d) });
  },
  ics: () => {
    const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.ics,text/calendar' });
    i.onchange = async () => {
      const x = await i.files[0].text();
      act(() => `${plural(ics(x), 'event')} imported`);
    };
    i.click();
  },
  newgoal: () => ask(`A goal for ${planYear()}`, 'What do you want to have done?', 'goal', 'Break it into steps'),
  word: () => ask('Word of the year', 'One word that says what the year is for', 'word'),
  delgoal: (b) =>
    act(() => {
      S.goals = S.goals.filter((g) => g.id !== b.dataset.id);
    }, 'Goal removed'),
  medals: () => {
    const L = earned();
    open(
      `<div class="st">${hd(`${L.filter((x) => x.ok).length} of ${L.length} medals`)}${MD.map(
        ([n, , f, , u]) =>
          `<h3>${n} <small>${f()} so far</small></h3><div class="medals" style="grid-template-columns:repeat(5,minmax(0,1fr))">${L.filter(
            (x) => x.n === n,
          )
            .map(
              (x) =>
                `<div class="${x.ok ? '' : 'off'}">${medal(x.i, x.icon).replace('class="medal"', 'class="medal" style="width:100%;max-width:62px"')}${x.g}</div>`,
            )
            .join('')}</div>`,
      ).join('')}</div>`,
    );
  },
  tips: (b) => {
    go({ tab: 'tips', tipcat: b.dataset.id, tipq: '' });
    scrollTo(0, 0);
  },
  tip: (b) => useTip(b.dataset.id, +b.dataset.i, +b.dataset.k),
  list: (b) => go({ list: b.dataset.id }),
  newlist: () => ask('New list', 'Name', 'list', 'Add'),
  note: (b) =>
    act(() => {
      const i = S.lists.flatMap((l) => l.items).find((i) => i.id === b.dataset.id);
      i.done = !i.done;
    }),
  delnote: (b) =>
    act(() => {
      for (const l of S.lists) l.items = l.items.filter((i) => i.id !== b.dataset.id);
    }, 'Removed'),
  clear: () =>
    act(() => {
      const l = S.lists.find((l) => l.id === ui.list) || S.lists[0];
      l.items = l.items.filter((i) => !i.done);
    }, 'Cleared'),
  mode: (b) =>
    act(() => {
      S.mode = b.dataset.k;
    }),
  look: (b) =>
    act(() => {
      const l = LOOKS.find((l) => l[0] === b.dataset.k);
      S.look = { ...l[2], cats: S.look.cats, font: S.look.font };
      return `${l[1]} is on`;
    }),
  pat: (b) =>
    act(() => {
      S.look.pat = b.dataset.k;
    }),
  font: (b) =>
    act(() => {
      S.look.font = b.dataset.k;
    }),
  lookreset: () =>
    act(() => {
      S.look = { ...LOOKS[0][2], cats: { ...CATC } };
    }, 'Back to the original look'),
  accent: (b) => {
    act(() => {
      S.voice.accent = b.dataset.k;
      S.voice.name = '';
    });
    speakText(ACCENTS[b.dataset.k][2]);
  },
  sex: (b) => {
    act(() => {
      S.voice.sex = b.dataset.k;
      S.voice.name = '';
    });
    speakText(ACCENTS[S.voice.accent][2]);
  },
  tryvoice: () => {
    if (!speakText(ACCENTS[S.voice.accent][2])) toast('This browser has no voices to play');
  },
  hear: (b) => speakText(b.dataset.t),
  savefile: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' }));
    a.download = `kalimera-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
  },
  backup: () => {
    open(
      `<form data-f="restore">${hd('Back up or restore')}<p class="mut">Copy this text somewhere safe. To restore, paste a backup over it.</p><textarea name="v" id="bk" rows="8" aria-label="Backup text"></textarea><div class="two"><button type="button" class="btn q" data-a="copy">Copy</button><button type="button" class="btn q" data-a="savefile">Download</button></div><button class="btn a">Restore</button></form>`,
    );
    $('#bk').value = JSON.stringify(S);
  },
  copy: () => {
    const t = $('#bk');
    t.select();
    (navigator.clipboard?.writeText(t.value) || Promise.reject()).catch(() => document.execCommand('copy'));
    toast('Copied');
    $('[data-a=copy]', dlg).textContent = 'Copied';
  },
  totoday: () => {
    dlg.close();
    go({ tab: 'today' });
    scrollTo(0, 0);
  },
  nowelcome: () => {
    dlg.close();
    act(() => {
      S.welcome = false;
    }, 'Off. You can turn it back on in Settings');
  },
  sample: () => {
    delete dlg.dataset.lock;
    dlg.close();
    act(() => {
      const k = S;
      S = demo();
      S.welcome = k.welcome;
      S.look = k.look;
      S.voice = k.voice;
      S.mode = k.mode;
      earned().forEach((x) => {
        if (x.ok) S.seen[x.k] = 1;
      });
    }, 'Sample loaded');
  },
  reset: () => {
    dlg.close();
    act(() => {
      const k = S;
      S = blank();
      S.ready = true;
      S.welcome = k.welcome;
      S.look = k.look;
      S.voice = k.voice;
      S.mode = k.mode;
    }, 'Everything erased');
  },
};
const tick = (id, d) =>
  act(() => {
    const e = S.events.find((e) => e.id === id);
    e.done[d] ? delete e.done[d] : (e.done[d] = 1);
    return e.done[d] ? `${e.title} done` : 'Back on the list';
  });
function speak(x) {
  speechOff();
  ui.say = '';
  const p = ui.tab;
  if (p !== 'today') ui.tab = 'today';
  act(() => say(x).join(' · ') || 'I did not catch that');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (b) A[b.dataset.a]?.(b);
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target,
    v = Object.fromEntries(new FormData(f)),
    x = (v.v || '').trim();
  const F = {
    say() {
      const t = $('#say').value.trim();
      if (t) speak(t);
    },
    note() {
      const t = $('#note').value.trim(),
        l = S.lists.find((l) => l.id === ui.list) || S.lists[0];
      if (t) {
        act(() => {
          l.items.unshift({ id: uid(), t, done: false });
        });
        $('#note').focus();
      }
    },
    habit() {
      dlg.close();
      if (x)
        act(() => {
          S.habits.push({ id: uid(), name: x, done: {} });
        }, 'Habit added');
    },
    goal() {
      dlg.close();
      if (x)
        act(() => {
          S.goals.push(goal(x, cat(x) === 'me' ? 'goal' : cat(x)));
        }, 'Goal added with six steps');
    },
    word() {
      dlg.close();
      act(() => {
        S.word = x;
      }, 'Saved');
    },
    list() {
      dlg.close();
      if (x)
        act(() => {
          const id = uid();
          S.lists.push({ id, name: x, items: [] });
          ui.list = id;
        }, 'List added');
    },
    restore() {
      try {
        const o = JSON.parse(v.v);
        if (!Array.isArray(o.events) || !Array.isArray(o.lists)) throw 0;
        dlg.close();
        act(() => {
          S = upgrade(o);
        }, 'Backup restored');
      } catch {
        $('p', f).textContent = 'That text is not a Kaliméra backup. Nothing was changed.';
      }
    },
    event() {
      dlg.close();
      const d0 = f.dataset.d;
      act(() => {
        let o = S.events.find((o) => o.id === f.dataset.id);
        const rep = {
            '': null,
            day: { f: 'day', n: 1 },
            wd: { f: 'week', n: 1, days: [1, 2, 3, 4, 5] },
            week: { f: 'week', n: 1 },
            month: { f: 'month', n: 1 },
            year: { f: 'year', n: 1 },
          },
          nw = !o;
        if (nw) {
          o = ev(v.title, v.date);
          S.events.push(o);
        }
        const was = o.repeat;
        Object.assign(o, { title: v.title.trim(), dur: Math.max(5, +v.dur || 30), cat: v.cat, fixed: !!v.fixed });
        if (
          v.rep !== 'keep' &&
          !(was && rep[v.rep] && was.f === rep[v.rep].f && (v.rep !== 'week' || !was.days) && v.rep !== 'wd')
        )
          o.repeat = rep[v.rep];
        if (was && o.repeat && !nw) {
          if (v.date !== d0) {
            const r = moveTo(o, d0, v.date);
            S.events.find((q) => q.id === r.copy).time = v.time || null;
          } else {
            o.time = v.time || null;
            delete o.over[d0];
          }
        } else {
          o.date = v.date;
          o.time = v.time || null;
          delete o.over[v.date];
          delete o.over[d0];
        }
        return nw ? `${o.title} added` : 'Saved';
      });
    },
    quiz() {
      const w = new FormData(f).getAll('w'),
        t = today(),
        dy = { f: 'day', n: 1 };
      delete dlg.dataset.lock;
      dlg.close();
      S.ready = true;
      S.name = v.name.trim();
      const P = (n, m, d, c, x) => S.events.push(ev(n, t, hhmm((mins(m) + 1440) % 1440), d, c, { repeat: dy, ...x }));
      P('Breakfast and a glass of water', hhmm(mins(v.wake) + 20), 20, 'me');
      if (w.includes('move'))
        P('Short workout', '17:30', 12, 'sport', { wo: 'full', repeat: { f: 'week', n: 1, days: [1, 3, 5] } });
      if (w.includes('calm')) P('Ten quiet minutes', '13:00', 10, 'me');
      if (w.includes('home')) P('10 minute home reset', '19:00', 10, 'home');
      if (w.includes('learn')) P('Learn for 15 minutes', '18:30', 15, 'goal');
      P('Wind down, phone away', hhmm((mins(v.bed) + 1410) % 1440), 30, 'me');
      S.habits = [
        ['Water with breakfast', 1],
        ['Lights out on time', w.includes('sleep')],
        ['Read 10 pages', w.includes('read')],
        ['Walk outside', w.includes('move')],
      ]
        .filter((h) => h[1])
        .map(([name]) => ({ id: uid(), name, done: {} }));
      if (v.goal.trim()) S.goals = [goal(v.goal.trim())];
      store.save();
      render();
      toast('Your planner is ready');
    },
  };
  F[f.dataset.f]?.();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'sleep') $('#slv').textContent = e.target.value;
  if (e.target.id === 'say') ui.say = e.target.value;
  if (e.target.id === 'tipq') {
    ui.tipq = e.target.value;
    $('#tiplist').innerHTML = tipResults();
  }
  const k = e.target.dataset.c;
  if (k?.startsWith('look.')) setLook(k.slice(5), e.target);
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'sleep')
    return act(() => {
      S.sleep[today()] = +t.value;
      return `Sleep ${t.value} h`;
    });
  const k = t.dataset.c;
  if (!k) return;
  if (k.startsWith('look.')) {
    setLook(k.slice(5), t);
    return store.save();
  }
  act(() => {
    if (k === 'name') S.name = t.value.trim();
    if (k === 'waterGoal') S.waterGoal = Math.min(20, Math.max(1, +t.value || 8));
    if (k === 'cycle') {
      S.cycle.on = t.checked;
      S.cycle.start ||= today();
    }
    if (k === 'cstart') S.cycle.start = t.value;
    if (k === 'clen') S.cycle.len = Math.min(45, Math.max(20, +t.value || 28));
    if (k === 'voice.name') S.voice.name = t.value;
    if (k === 'voice.rate') S.voice.rate = +t.value;
    if (k === 'welcome') S.welcome = t.checked;
    if (k === 'voice.workout') S.voice.workout = t.checked;
  });
  if (k.startsWith('voice.') && k !== 'voice.workout') speakText(ACCENTS[S.voice.accent][2]);
});
/* swipe right on a row to tick it */
let sw = null;
document.addEventListener('pointerdown', (e) => {
  const r = e.target.closest('[data-sw]');
  if (r && e.pointerType !== 'mouse') sw = { r, x: e.clientX, dx: 0 };
});
document.addEventListener('pointermove', (e) => {
  if (!sw) return;
  sw.dx = Math.max(0, e.clientX - sw.x);
  if (sw.dx > 8) {
    sw.r.classList.add('drag');
    sw.r.style.transform = `translateX(${sw.dx}px)`;
    sw.r.previousElementSibling.style.opacity = 1;
  }
});
const endSw = (ok) => {
  if (!sw) return;
  const { r, dx } = sw;
  sw = null;
  r.classList.remove('drag');
  r.style.transform = '';
  r.previousElementSibling.style.opacity = '';
  if (ok && dx > 90) {
    document.addEventListener('click', (e) => e.stopPropagation(), { capture: true, once: true });
    setTimeout(() => {
      tick(r.dataset.sw, r.querySelector('.ck').dataset.d);
    }, 20);
  }
};
document.addEventListener('pointerup', () => endSw(true));
document.addEventListener('pointercancel', () => endSw(false));
let seenDay = today(),
  hidAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hidAt = Date.now();
    visit.save();
    return;
  }
  if (!document.hidden && seenDay !== today()) {
    seenDay = ui.day = today();
    render();
  }
  maybeWelcome(hidAt && Date.now() - hidAt >= AWAY * 60000);
});
addEventListener('pagehide', () => visit.save());

/* ---------- start ---------- */
S = upgrade(store.load() || {});
readHash();
addEventListener('popstate', () => {
  readHash();
  render();
  scrollTo(0, 0);
});
render();
if (!S.ready) quiz();
maybeWelcome(visit.isNew());
if ('serviceWorker' in navigator && location.protocol.startsWith('http'))
  navigator.serviceWorker.register('sw.js').catch(() => {});
