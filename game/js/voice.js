// Speech from the computer or phone the game runs on, in the voices it already has.
const S = window.speechSynthesis;
const HER = /female|woman|veena|heera|neerja|isha|tara|kalpana|swara|lekha|sapna|soumya|samantha|karen|moira|tessa|fiona|victoria|allison|\bava\b|susan|zira|hazel|catherine|aria|jenny|sonia|libby|michelle|google (हिन्दी|us english)/i;
const HIM = /\bmale|rishi|ravi|prabhat|aman|hemant|madhur|gagan|daniel|oliver|arthur|aaron|alex\b|david|mark|george|james|guy|ryan|thomas|brian|christopher|\beric\b/i;
const EN = [['en-in', 80], ['hi', 60], ['en-gb', 40], ['en', 20]], KN = [['kn', 100], ['hi', 20]], tongue = v => v.lang.replace('_', '-').toLowerCase(), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/** 1 a man's voice, -1 a woman's, 0 unknown */
const sex = v => HER.test(v.name) ? -1 : HIM.test(v.name) ? 1 : 0;

/** The voices for a language, best first. want: 1 a man, -1 a woman */
export function rank(L, order, want) {
  return L.map(v => { const l = order.find(([k]) => tongue(v).startsWith(k)); return [v, l ? l[1] + sex(v) * want * 30 + (/natural|enhanced|premium/i.test(v.name) ? 4 : 0) + (v.localService ? 2 : 0) : NaN]; }).filter(q => q[1] === q[1]).sort((a, b) => b[1] - a[1]); }

/** Who gets which voice, and how high it speaks. k: autowala, a and r: two men, t: a woman */
export function cast(L) {
  const k = rank(L, KN, 1)[0]?.[0], men = rank(L, EN, 1), t = rank(L, EN, -1)[0]?.[0], r = men[0]?.[0], a = men[1] && men[1][1] > men[0][1] - 12 ? men[1][0] : r;
  return {k:k && {v:k, pitch:sex(k) > 0 ? .85 : .55, hindi:!tongue(k).startsWith('kn')}, r:r && {v:r, pitch:sex(r) < 0 ? .6 : .92}, a:a && {v:a, pitch:(sex(a) < 0 ? .75 : 1) * (a === r ? 1.25 : 1)}, t:t && {v:t, pitch:sex(t) < 0 ? .88 : 1.5}}; }

/** Kannada in Devanagari letters, so that a Hindi voice can read it where there is no Kannada one */
export const nagari = s => s.normalize('NFC').replace(/[\u0C80-\u0CFF]/g, c => ({ಎ:'ए', ಒ:'ओ', 'ೆ':'े', 'ೊ':'ो'})[c] || String.fromCharCode(c.charCodeAt(0) - 0x380)).replace(/([\u0915-\u0939])(?![\u0900-\u097F])/g, '$1ा');

let parts = null, now = null; const bad = new Set(), load = () => { const L = (S.getVoices() || []).filter(v => !bad.has(v.voiceURI)); parts = L.length ? cast(L) : null; };
S?.addEventListener?.('voiceschanged', load);

export const Voice = {
  /** Phones allow speech only once a tap has spoken, so the first tap says nothing, silently. */
  wake() { if (!S || this.up) return; this.up = true; load(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; S.speak(u); },
  /** Says a line and returns true, or false if this device has no voice for it. over(why) comes once: 'end', 'cut' when something else took over, 'fail' when nothing was heard. */
  say(who, words, loud, pace, over) {
    if (!S) return false; if (!parts) load(); const p = parts?.[who]; if (!p) return false; this.hush();
    const u = new SpeechSynthesisUtterance(p.hindi ? nagari(words) : words.replace(/’/g, "'")), me = now = {u, end(why) { if (now === me) now = null; clearTimeout(me.t); if (me.end) { me.end = null; over(why); } }}; let heard = false;
    u.voice = p.v; u.lang = p.v.lang; u.volume = clamp(loud, 0, 1); u.rate = pace; u.pitch = clamp(p.pitch * (1 + (pace - 1) * 2), .5, 2);
    const fail = e => { if (!/interrupted|canceled|not-allowed/.test(e?.error)) { bad.add(p.v.voiceURI); parts = null; } S.cancel(); me.end?.('fail'); };
    u.onstart = () => { heard = true; clearTimeout(me.t); me.t = setTimeout(() => { S.cancel(); me.end?.('end'); }, 4000 + words.length * 160); }; u.onend = () => me.end?.('end'); u.onerror = e => me.end && (heard ? me.end('end') : fail(e));
    me.t = setTimeout(() => { if (now === me) S.speak(u); me.t = setTimeout(() => fail(), 3500); }, 50); return true; },
  hush() { const q = now; now = null; if (S && (q || S.speaking || S.pending)) S.cancel(); q?.end?.('cut'); }
};
addEventListener('pagehide', () => Voice.hush());
