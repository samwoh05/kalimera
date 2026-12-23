'use strict';
/* ---------- welcome back ---------- */
/* Shows on each new visit, and when you return to an open tab after AWAY minutes. A reload is not a new visit.
   The time of the last visit stays in this browser and is not part of the plan. */
const AWAY = 30;
const visit = {
  last() {
    try {
      return +localStorage.getItem('kalimera-visit') || 0;
    } catch {
      return 0;
    }
  },
  save() {
    try {
      localStorage.setItem('kalimera-visit', Date.now());
      sessionStorage.setItem('kalimera-open', 1);
    } catch {}
  },
  isNew() {
    try {
      return !sessionStorage.getItem('kalimera-open');
    } catch {
      return true;
    }
  },
};
let lastVisit = 0;
function lastSeen() {
  if (!lastVisit) return '';
  const n = diff(today(), ds(new Date(lastVisit)));
  return n < 1
    ? 'You were here earlier today.'
    : n === 1
      ? 'You were last here yesterday.'
      : `You were last here ${n} days ago.`;
}
function welcomeBody() {
  const t = today(),
    d = new Date(),
    now = `${p2(d.getHours())}:${p2(d.getMinutes())}`,
    all = on(t),
    left = all.filter((e) => !e.done[t]),
    next = left.filter((e) => !at(e, t) || at(e, t) >= now),
    list = next.length ? next : left,
    more = list.length - 3,
    s = streak();
  return `<div><h1 id="dt">Welcome back${S.name ? ', ' + esc(S.name) : ''}</h1><p class="mut">${[lastSeen(), s > 1 ? `Your streak is ${s} days.` : ''].filter(Boolean).join(' ')}</p></div>${
    list.length
      ? `<div><h2>${next.length ? 'Next today' : 'Still open today'}</h2><ul>${list
          .slice(0, 3)
          .map(
            (e) =>
              `<li style="--c:var(--${e.cat})"><time>${at(e, t) || 'Any time'}</time><i class="dot"></i><span>${esc(e.title)}</span></li>`,
          )
          .join('')}</ul>${more > 0 ? `<small>And ${more} more.</small>` : ''}</div>`
      : `<p>${all.length ? 'Everything on today’s plan is done.' : 'Nothing is planned for today yet.'}</p>`
  }`;
}
function welcome() {
  open(
    `<div class="st wb"><svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="rise" cx="200" cy="92" r="48" fill="var(--sun)"/><path d="M0 92q100-26 200 0t200 0v40H0z" fill="var(--bg)"/></svg><div id="wb" class="st">${welcomeBody()}</div><button class="btn a w" data-a="totoday" autofocus>Open today</button><button class="btn q w" data-a="nowelcome">Don’t show this again</button></div>`,
  );
}
/* Keeps an open welcome right when newer changes arrive from the profile. */
function refreshWelcome() {
  const b = $('#wb');
  if (b && dlg.open) b.innerHTML = welcomeBody();
}
function maybeWelcome(isBack) {
  lastVisit = visit.last();
  visit.save();
  if (isBack && S.ready && S.welcome && !dlg.open) welcome();
}
