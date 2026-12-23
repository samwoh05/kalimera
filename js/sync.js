'use strict';
/* Links the plan to a Google profile and keeps it the same on every signed-in device.
   The browser copy stays the working copy, so the planner still works offline. */
(() => {
  const LIB = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
  const BASE = 'kalimera-base'; // the last plan this device and the profile agreed on

  /* ---------- merging ---------- */
  const canon = (v) =>
    v === undefined
      ? ''
      : JSON.stringify(v, (_, x) =>
          x && typeof x === 'object' && !Array.isArray(x)
            ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1)))
            : x,
        );
  const same = (a, b) => canon(a) === canon(b);
  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const byId = (v) => Array.isArray(v) && v.every((x) => isObj(x) && x.id);
  /* b: last agreed version, l: this device, r: the profile. Edits from both sides are kept.
   If both changed the same single value, this device wins, unless preferRemote is set. */
  function merge(b, l, r, preferRemote) {
    if (same(l, r) || same(r, b)) return l;
    if (same(l, b)) return r;
    if (l === undefined) return r;
    if (r === undefined) return l;
    if (isObj(l) && isObj(r)) {
      const out = {};
      for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) {
        const v = merge(isObj(b) ? b[k] : undefined, l[k], r[k], preferRemote);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }
    if (byId(l) && byId(r)) {
      const find = (list, id) => (byId(list) ? list.find((x) => x.id === id) : undefined);
      const ids = new Set([...l, ...r].map((x) => x.id));
      return [...ids]
        .map((id) => merge(find(b, id), find(l, id), find(r, id), preferRemote))
        .filter((x) => x !== undefined);
    }
    return preferRemote ? r : l;
  }

  /* ---------- state ---------- */
  let fb = null, // loaded Firebase functions
    user = null,
    base = null,
    rev = 0, // version number of base; copies older than this are ignored
    linked = false, // true once this device has agreed a first version with the profile
    unlisten = null,
    timer = 0,
    busy = false,
    again = false, // something changed here or there while a save was under way
    waiting = null, // a newer plan held back while you are typing
    note = '';

  /* Cycle entries are health data, so they never leave the device. */
  const outgoing = () => {
    const { cycle, ...plan } = JSON.parse(JSON.stringify(S));
    return plan;
  };
  const hasPlan = () => S.ready && (S.events.length || S.goals.length || S.habits.length);
  const readBase = (uid) => {
    try {
      const o = JSON.parse(localStorage.getItem(BASE));
      if (o?.uid !== uid) return null;
      rev = o.rev || 0;
      return o.plan;
    } catch {
      return null;
    }
  };
  const setBase = (plan, version) => {
    base = plan;
    rev = version;
    linked = true;
    try {
      localStorage.setItem(BASE, JSON.stringify({ uid: user.uid, plan, rev }));
    } catch {}
  };
  const say = (text) => {
    note = text;
    const el = document.querySelector('#syncnote');
    if (el) el.textContent = text;
  };
  const redraw = () => {
    if (ui.tab === 'settings' && !typing()) render();
  };
  const typing = () => {
    const e = document.activeElement;
    return !!e?.closest('main') && /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) && e.type !== 'checkbox';
  };
  const ref = () => fb.doc(fb.db, 'plans', user.uid);
  const revOf = (snap) => (snap.exists() && snap.data().rev) || 0;
  const parse = (snap) => (snap.exists() ? JSON.parse(snap.data().plan) : null);

  /* Puts a plan on screen and in this browser, without sending it back. */
  function show(plan) {
    if (same(plan, outgoing())) return;
    // A fresh copy: sharing objects with base would make later edits look already saved.
    S = upgrade({ ...JSON.parse(JSON.stringify(plan)), cycle: S.cycle });
    prev = null; // an older Undo would wipe out what just arrived
    document.querySelector('#toast [data-a=undo]')?.remove();
    store.save(true);
    if (typing()) waiting = true;
    else render();
  }
  document.addEventListener('focusout', () =>
    setTimeout(() => {
      if (waiting && !typing()) {
        waiting = null;
        render();
      }
    }, 50),
  );

  /* ---------- sending and receiving ---------- */
  function receive(snap) {
    if (snap.metadata.hasPendingWrites || snap.metadata.fromCache) return;
    if (busy) return void (again = true);
    const remote = parse(snap);
    if (!linked) return firstLink(remote, revOf(snap));
    if (!remote) return push();
    if (revOf(snap) < rev) return;
    const merged = merge(base, outgoing(), remote);
    setBase(remote, revOf(snap));
    show(merged);
    if (!same(merged, remote)) later();
    else say(`Up to date, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
  }
  async function push() {
    clearTimeout(timer);
    if (busy) again = true;
    if (!user || !linked || busy) return false;
    busy = true;
    say('Saving to your profile');
    let ok = false;
    try {
      const [plan, version] = await fb.runTransaction(fb.db, async (t) => {
        const snap = await t.get(ref()),
          remote = parse(snap),
          next = remote ? merge(base, outgoing(), remote) : outgoing();
        if (same(next, remote)) return [next, revOf(snap)];
        const v = Math.max(rev, revOf(snap)) + 1;
        t.set(ref(), { plan: JSON.stringify(next), rev: v, updated: fb.serverTimestamp() });
        return [next, v];
      });
      // Keep anything ticked or typed while that was on its way.
      const mine = merge(base, outgoing(), plan);
      setBase(plan, version);
      show(mine);
      ok = same(mine, plan);
      if (!ok) later();
      say(`Up to date, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
    } catch (e) {
      const denied = e.code === 'permission-denied';
      say(
        denied
          ? 'Your profile refused the plan. Check the Firestore rules in SYNC-SETUP.md.'
          : 'Offline. Your changes are safe here and will sync later.',
      );
      if (!denied) later(20000);
    } finally {
      busy = false;
      if (again) later(300);
      again = false;
    }
    return ok;
  }
  function later(ms = 1200) {
    clearTimeout(timer);
    if (user && linked) timer = setTimeout(push, ms);
  }

  /* First time this device meets this profile. */
  function firstLink(remote, version) {
    const start = (plan) => {
      setBase(remote || {}, version);
      if (dlg.open) dlg.close();
      show(plan);
      later(0);
      if (!S.ready) quiz();
      else toast('This device is linked to your profile');
    };
    if (!remote) {
      if (S.ready) return start(outgoing());
      setBase({}, version);
      return redraw();
    }
    if (!hasPlan()) {
      delete dlg.dataset.lock;
      return start(remote);
    }
    if (same(remote, outgoing())) return start(remote);
    open(
      `<div class="st">${hd('Two plans found')}<p>Your profile already has a plan, and so does this device.</p><button class="btn a" id="useprofile">Use the plan from my profile</button><button class="btn q" id="useboth">Combine both plans</button><small>Using the profile’s plan replaces the one on this device.</small></div>`,
    );
    $('#useprofile').onclick = () => start(remote);
    $('#useboth').onclick = () => start(merge(undefined, outgoing(), remote, true));
  }

  /* ---------- signing in and out ---------- */
  const ready = () => !!FIREBASE.apiKey;
  async function load() {
    if (fb || !ready()) return;
    try {
      const [app, auth, store_] = await Promise.all(['app', 'auth', 'firestore'].map((n) => import(`${LIB}${n}.js`)));
      const a = app.initializeApp(FIREBASE);
      fb = { ...auth, ...store_, auth: auth.getAuth(a), db: store_.getFirestore(a) };
    } catch {
      say('Offline. Your changes are safe here and will sync later.');
      return;
    }
    fb.onAuthStateChanged(fb.auth, (u) => {
      unlisten?.();
      unlisten = null;
      user = u;
      linked = false;
      rev = 0;
      if (u) {
        base = readBase(u.uid);
        linked = !!base;
        say('Checking your profile');
        unlisten = fb.onSnapshot(ref(), receive, (e) =>
          say(
            e.code === 'permission-denied'
              ? 'Your profile refused the plan. Check the Firestore rules in SYNC-SETUP.md.'
              : 'Could not reach your profile.',
          ),
        );
      }
      redraw();
    });
  }
  async function signIn() {
    if (!fb) {
      await load();
      if (!fb) return toast('Connect to the internet to sign in');
    }
    try {
      const p = new fb.GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      await fb.signInWithPopup(fb.auth, p);
    } catch (e) {
      if (/popup-closed|cancelled-popup/.test(e.code)) return;
      toast(
        e.code === 'auth/popup-blocked'
          ? 'Allow pop-ups for this site, then try again'
          : e.code === 'auth/unauthorized-domain'
            ? 'Add this web address to Authorized domains in Firebase'
            : 'Sign-in did not work. Try again.',
      );
    }
  }
  /* Signing out clears this device, so the next person does not see the plan. */
  async function signOut() {
    if (linked && !same(outgoing(), base) && !(await push()))
      return toast('Not signed out: some changes have not synced yet');
    await fb.signOut(fb.auth);
    localStorage.removeItem(BASE);
    localStorage.removeItem('daylark');
    clearTimeout(timer);
    const cycle = S.cycle;
    S = upgrade({});
    S.cycle = cycle.on ? cycle : S.cycle;
    prev = null;
    store.save(true);
    ui.tab = 'today';
    render();
    quiz();
  }
  Object.assign(A, { signin: signIn, signout: () => signOut() });

  /* The Profile box in Settings. */
  window.profileBox = () => {
    if (!ready()) return '<p class="mut">Sign-in is not set up yet, so this plan stays on this device.</p>';
    if (!user)
      return `<p class="mut">Sign in once on each device and the same plan opens on all of them.</p><button class="btn a" data-a="signin">Sign in with Google</button>`;
    return `<div><h3>${esc(user.displayName || 'Signed in')}</h3><small>${esc(user.email || '')}</small></div><p id="syncnote" role="status" class="mut">${esc(note)}</p><button class="btn q" data-a="signout">Sign out and clear this device</button>`;
  };
  window.planSaved = () => later();
  addEventListener('online', () => (fb ? later(0) : load()));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && user && linked && !same(outgoing(), base)) push();
  });
  redraw();
  load();
})();
