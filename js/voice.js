'use strict';
/* Spoken voice. Accents come from the voices installed in the browser or device. */
const ACCENTS = {
  us: ['American', 'en-US', 'Hi, I’m your planner. Shall we plan the day?'],
  gb: ['British', 'en-GB', 'Hello, I’m your planner. Shall we plan the day?'],
  sg: ['Singaporean', 'en-SG', 'Hello, I’m your planner. Shall we plan the day?'],
};
const VOICE0 = { accent: 'us', sex: 'f', name: '', rate: 1, workout: true };
const SEXES = { f: 'Female', m: 'Male' };
/* Browsers do not say whether a voice is female or male, so it is worked out from the name. */
const FEMALE =
  /\b(female|samantha|ava|allison|susan|zoe|joelle|nicky|noelle|victoria|aria|jenny|michelle|ana|emma|zira|kate|serena|martha|stephanie|fiona|hazel|libby|maisie|sonia|luna|jasmine|flo|sandy|shelley|google us english)\b/i;
const MALE =
  /\b(male|alex|tom|evan|nathan|aaron|guy|andrew|brian|christopher|eric|roger|steffan|david|mark|daniel|oliver|arthur|jamie|george|ryan|thomas|wayne|eddy|reed|rocko)\b/i;
const sexOf = (v) => (FEMALE.test(v.name) ? 'f' : MALE.test(v.name) ? 'm' : '');
const NOVELTY =
  /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|deranged|hysterical|pipe organ|grandma|grandpa)\b/i;
const ROBOTIC = /^(eddy|reed|rocko|flo|sandy|shelley)\b/i; // clear but mechanical: a last choice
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
  (ROBOTIC.test(v.name) ? 5 : 0);
const forLang = (l) =>
  voices()
    .filter((v) => tagOf(v).startsWith(l.toLowerCase()) && !NOVELTY.test(v.name))
    .sort((a, b) => better(b) - better(a));
/* Finds a voice with the chosen accent and sex. When the device has none:
   Singaporean borrows a British voice, and a missing female or male voice is another one with its pitch moved. */
function pickVoice() {
  const { accent, sex, name } = S.voice,
    find = (l) => {
      const all = forLang(l),
        list = all.filter((v) => sexOf(v) === sex);
      return { list, v: list.find((v) => v.name === name) || list[0], other: all[0] };
    },
    own = find(ACCENTS[accent][1]);
  if (own.v) return { v: own.v, list: own.list, pitch: 1, accentOk: true, sexOk: true };
  const shift = (v) => (sexOf(v) === sex ? 1 : sex === 'm' ? 0.7 : 1.3);
  if (own.other) return { v: own.other, list: [], pitch: shift(own.other), accentOk: true, sexOk: false };
  const gb = find('en-GB'),
    en = find('en'),
    v = (accent === 'sg' && gb.v) || en.v || gb.other || en.other || null;
  return { v, list: [], pitch: v ? shift(v) : 1, accentOk: false, sexOk: !!v && sexOf(v) === sex };
}
function voiceBox() {
  const p = pickVoice(),
    n = ACCENTS[S.voice.accent][0],
    s = SEXES[S.voice.sex].toLowerCase();
  if (p.accentOk && p.sexOk)
    return `<label class="f">${n} ${s} voice<select data-c="voice.name" id="vn">${p.list.map((v) => `<option ${v === p.v ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)}</option>`).join('')}</select></label>`;
  if (!p.v) return '<div class="card" role="status">This browser has no English voices.</div>';
  return `<div class="card" role="status"><b>No ${n} ${s} voice in this browser.</b> You will hear ${esc(p.v.name)} (${esc(p.v.lang)})${p.sexOk ? '' : `, with the pitch ${S.voice.sex === 'm' ? 'lowered' : 'raised'}`}. ${S.voice.accent === 'sg' ? 'Microsoft Edge on a computer usually has both: Luna (female) and Wayne (male).' : 'You can add more voices in your device’s speech settings.'}</div>`;
}
const speechOff = () => {
  try {
    speechSynthesis.cancel();
  } catch {}
};
function speakText(t) {
  const { v, pitch } = pickVoice();
  if (!window.speechSynthesis || !voices().length) return false;
  speechOff();
  const u = new SpeechSynthesisUtterance(t);
  if (v) {
    u.voice = v;
    u.lang = v.lang.replace('_', '-');
  } else u.lang = ACCENTS[S.voice.accent][1];
  u.rate = S.voice.rate;
  u.pitch = pitch;
  speechSynthesis.speak(u);
  return true;
}
/* Browsers load their voices late. */
window.speechSynthesis?.addEventListener?.('voiceschanged', () => {
  const b = document.querySelector('#vbox');
  if (b) b.innerHTML = voiceBox();
});
