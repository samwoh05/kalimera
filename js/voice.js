'use strict';
/* Spoken voice. Accents come from the voices installed in the browser or device. */
const ACCENTS = {
  us: ['American', 'en-US', 'Hi, I’m your planner. Shall we plan the day?'],
  gb: ['British', 'en-GB', 'Hello, I’m your planner. Shall we plan the day?'],
  sg: ['Singaporean', 'en-SG', 'Hello, I’m your planner. Shall we plan the day?'],
};
const VOICE0 = { accent: 'us', name: '', rate: 1, read: false, workout: true };
const NOVELTY =
  /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|deranged|hysterical|pipe organ|grandma|grandpa|rocko|shelley|sandy|flo|eddy|reed)\b/i;
const voices = () => {
    try {
      return speechSynthesis.getVoices();
    } catch {
      return [];
    }
  },
  tagOf = (v) => v.lang.replace('_', '-').toLowerCase();
const better = (v) =>
  (/natural|premium|enhanced|neural/i.test(v.name) ? 2 : 0) +
  (/siri|google|microsoft/i.test(v.name) ? 1 : 0) -
  (NOVELTY.test(v.name) ? 5 : 0);
const forLang = (l) =>
  voices()
    .filter((v) => tagOf(v).startsWith(l.toLowerCase()) && !NOVELTY.test(v.name))
    .sort((a, b) => better(b) - better(a));
/* The chosen voice, the best one for the accent, or a stand-in when the device has none. */
function pickVoice() {
  const l = ACCENTS[S.voice.accent][1],
    L = forLang(l),
    v = L.find((v) => v.name === S.voice.name) || L[0];
  if (v) return { v, exact: true, list: L };
  return { v: (S.voice.accent === 'sg' && forLang('en-GB')[0]) || forLang('en')[0] || null, exact: false, list: [] };
}
function voiceBox() {
  const p = pickVoice(),
    n = ACCENTS[S.voice.accent][0];
  if (p.exact)
    return `<label class="f">${n} voice<select data-c="voice.name" id="vn">${p.list.map((v) => `<option ${v === p.v ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)}</option>`).join('')}</select></label>`;
  return `<div class="card" role="status"><b>No ${n} voice on this device.</b> ${p.v ? `You will hear ${esc(p.v.name)} (${esc(p.v.lang)}) for now.` : 'This browser has no English voices.'} ${S.voice.accent === 'sg' ? 'Microsoft Edge on a computer usually has Singapore voices, Luna and Wayne.' : 'You can add one in your device’s speech settings.'}</div>`;
}
const speechOff = () => {
  try {
    speechSynthesis.cancel();
  } catch {}
};
function speakText(t) {
  const { v } = pickVoice();
  if (!window.speechSynthesis || !voices().length) return false;
  speechOff();
  const u = new SpeechSynthesisUtterance(t);
  if (v) {
    u.voice = v;
    u.lang = v.lang.replace('_', '-');
  } else u.lang = ACCENTS[S.voice.accent][1];
  u.rate = S.voice.rate;
  speechSynthesis.speak(u);
  return true;
}
/* Browsers load their voices late. */
window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
  const b = document.querySelector('#vbox');
  if (b) b.innerHTML = voiceBox();
});
