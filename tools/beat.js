// The tune of the ten-second film about the update, on the strings and skins of tune.js. 144 beats a minute, so that a beat is 25 pictures: the wheel falls into the hole on beat 4, and every cut is on a beat.
// The run of notes at the start falls with the camera. The one before beat 16 climbs with the fist, and where it lands the band stops dead. Only the last chord brings it back.
import {SR, pluck, low, put, pad, HIT, rnd, sow} from './tune.js';
export const BEAT = 60 / 144, DESK = {lead:[-18.5, .20, .28], arp:[-25, .06, .24], bass:[-24.5, 0, .03], pad:[-31, 0, .30], drum:[-22.5, .03, .14], fall:[-24, .02, .16]};
const TAU = 6.283185307, NOTE = {s:62, r:64, g:66, p:69, d:71, S:74, R:76, G:78, P:81, D:83, T:86}, near = v => (rnd() - .5) * v;
// ---- [beat, note, how hard, beats it rings, semitones it is pulled in from]
const LEAD = [[0, 'S', .72, .5], [.5, 'S', .46, .25], [.75, 'R', .5, .25], [1, 'G', .7, .5], [1.5, 'P', .74, .5],
  [2, 'D', .60, .25], [2.25, 'P', .52, .25], [2.5, 'G', .56, .25], [2.75, 'R', .54, .25], [3, 'S', .62, .25], [3.25, 'd', .58, .25], [3.5, 'p', .64, .25], [3.75, 'g', .66, .22],
  [5.5, 'p', .44, .5], [6, 'S', .74, .75, -2], [6.75, 'd', .46, .25], [7, 'S', .60, .25], [7.25, 'd', .44, .25], [7.5, 'S', .56, .25], [7.75, 'R', .62, .25],
  [8, 'G', .82, .75], [8.75, 'R', .50, .25], [9, 'S', .66, .5], [9.5, 'R', .58, .5], [10, 'G', .76, .5], [10.5, 'P', .68, .5], [11, 'G', .64, .25], [11.25, 'R', .52, .25], [11.5, 'S', .62, .5],
  // he talks: short notes, all of them questions
  [12, 'd', .56, .22], [12.75, 'S', .44, .22], [13, 'd', .50, .22], [13.5, 'p', .46, .22], [14, 'd', .52, .22], [14.5, 'S', .48, .22],
  // the fist
  [14.75, 'g', .46, .24], [15, 'p', .54, .24], [15.25, 'd', .62, .24], [15.5, 'S', .70, .24], [15.75, 'R', .80, .24]];
/** after the silence: so… that's a no? */
const LATE = [[18.5, 'p', .40, .22], [19, 'g', .38, .22], [19.5, 'r', .40, .22], [20, 'g', .46, .3, -2], [22.5, 'S', .50, .25], [22.75, 'T', .56, 1.2]], STOP = 16, AGAIN = 18.3, LAST = 20.5;
const BASS = [[4, 38, .95, 1.9], [6, 35, .74, .9], [7, 45, .50, .45], [7.5, 45, .46, .45], [8, 35, .90, .9], [9, 47, .56, .45], [9.5, 35, .60, .45], [10, 43, .86, .9], [11, 45, .62, .45], [11.5, 45, .55, .45],
  [12, 38, .72, .4], [13, 45, .58, .4], [14, 43, .62, .4], [15, 45, .74, .8], [LAST, 38, 1, 3.1]];
const ARP = [47, 54, 59, 62, 43, 50, 57, 59].map((m, i) => [8 + i / 2, m, i % 4 ? .40 : .56]), TIPTOE = [[12.5, 57, 62], [13.5, 57, 62], [14.5, 55, 59], [18.5, 57, 62], [19, 54, 57], [19.5, 52, 59], [20, 57, 61]];
const DRUM = {sh:[...Array.from({length:8}, (_, i) => [i / 4, i % 2 ? .34 : .24]), ...Array.from({length:24}, (_, i) => [6 + i / 4, i % 2 ? .50 : .30]), ...Array.from({length:3}, (_, i) => [12.5 + i, .34])],
  ta:[...Array.from({length:7}, (_, i) => [2 + i / 4, .10 + .055 * i]), [7, .58], [7.25, .30], [7.75, .50], [9, .66], [9.75, .34], [10.75, .30], [11, .66], [11.5, .42], [11.75, .56], [13, .30], ...Array.from({length:4}, (_, i) => [15 + i / 4, .26 + .10 * i]), [LAST, .50]],
  dum:[[0, .42], [4, 1], [6, .74], [7.5, .55], [8, .95], [9.5, .55], [10, .90], [11.5, .5], [12, .80], [14, .46], [LAST, 1]], ti:[[1, .5], [1.5, .4], [6.5, .4], [8.5, .4], [9.75, .34], [10.5, .4], [12.5, .34], [13.5, .34], [14.5, .34], [22.5, .5], [22.75, .6]]};
/** air rushing past: a band of noise that moves from f0 to f1 hertz; loud(u) and pan(u) for u 0..1 */
const rush = ([L, R], t, len, f0, f1, loud, pan, v) => { let lo = 0, ba = 0, lo2 = 0, ba2 = 0; const n = Math.round(len * SR), o = Math.round(t * SR); for (let i = 0; i < n && o + i < L.length; i++) { const u = i / n, f = 2 * Math.sin(Math.PI * f0 * (f1 / f0) ** u / SR), x = rnd() * 2 - 1; lo += f * ba; ba += f * (x - lo - .9 * ba); lo2 += f * ba2; ba2 += f * (ba - lo2 - .9 * ba2); if (o + i < 0) continue; const s = ba2 * loud(u) * v, a = (pan(u) + 1) * Math.PI / 4; L[o + i] += s * Math.cos(a); R[o + i] += s * Math.sin(a); } };
/** the thud of a wheel in a hole, felt more than heard */
const thud = (f, len) => { const n = Math.ceil(SR * len * 4), o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * f * (1 + 1.7 * Math.exp(-t / .032)) / SR; o[i] = Math.tanh(1.7 * Math.sin(ph) * Math.exp(-t / len) * Math.min(1, t / .002)) * Math.min(1, (n - i) / 400); } return o; };
/** the parts, each left and right */
export function parts(D) { const N = Math.ceil(D * SR), stem = () => [new Float32Array(N), new Float32Array(N)], S = {lead:stem(), arp:stem(), bass:stem(), pad:stem(), drum:stem(), fall:stem()}, at = b => b * BEAT; sow(23);
  const set = {}; for (const k in HIT) set[k] = Array.from({length:6}, HIT[k]);
  const lead = L => { for (const [b, n, v, len, slide = 0] of L) put(S.lead, pluck(NOTE[n], v, len * BEAT + .10, {ring:3.4, slide, shake:len > .8 ? .11 : 0}), at(b) + (b % 1 ? near(.006) : 0), v, .10); }; lead(LEAD);
  const all = L => { for (const [b, C, v, gap, len] of L) C.forEach((m, i) => put(S.lead, pluck(m, v * .72, Math.min(len * BEAT + .1, D - at(b)), {ring:4.6}), at(b) + i * gap, v * (.62 - i * .03), -.34 + i * .11)); }, tip = L => { for (const [b, ...C] of L) C.forEach((m, i) => put(S.arp, pluck(m, .5, .15, {ring:.5, pick:.31}), at(b) + i * .006, .9, i ? .34 : -.34)); },
    bass = L => { for (const [b, m, v, len] of L) put(S.bass, low(m, len * BEAT + .06), at(b), v, 0); }, pads = L => { for (const [b, len, C] of L) for (const m of C) pad(S.pad, m, at(b) - .10, len * BEAT + .5); }, skins = (from, to) => { for (const k in DRUM) for (const [b, v] of DRUM[k]) if (b >= from && b < to) put(S.drum, set[k][Math.floor(rnd() * 6)], at(b) + (b % 1 ? near(.005) : 0), v * {dum:1, ta:.46, ti:.17, sh:.22}[k], {dum:0, ta:-.18, ti:.36, sh:.42}[k]); }, early = q => q[0] < STOP, late = q => q[0] >= STOP;
  // all strings at once: the wheel
  all([[4, [38, 50, 57, 62, 66, 69, 74], .86, .011, 2.4]]); for (const [b, m, v] of ARP) put(S.arp, pluck(m, v, 1.1, {ring:2.4, pick:.27}), at(b) + near(.008), v, b % 1 ? -.42 : -.16); tip(TIPTOE.filter(early)); bass(BASS.filter(early)); pads([[4, 2.2, [50, 57, 62, 66]], [6, 2, [47, 54, 59, 62]], [8, 2, [47, 54, 59, 62]], [10, 2, [43, 55, 59, 62]]]); skins(0, STOP);
  // where the fist lands a hand is laid on every string
  { const n = Math.round(at(STOP) * SR), m = Math.round(at(AGAIN) * SR); for (const k in S) for (const c of S[k]) for (let i = n; i < c.length; i++) c[i] *= i < m ? Math.exp((n - i) / (.010 * SR)) : 0; }
  lead(LATE); tip(TIPTOE.filter(late)); bass(BASS.filter(late)); skins(STOP, 99); pads([[LAST, 3.5, [50, 57, 62, 66]]]); all([[LAST, [38, 50, 57, 62, 66, 69, 74], .84, .021, 3.5]]);
  // down with the camera, silent a moment before the wheel lands; then you ride past, and past again at the end
  rush(S.fall, at(1.7), at(2.24), 2600, 260, u => u ** 2 * Math.min(1, (1 - u) / .03), () => 0, 2.4); rush(S.fall, at(6.2), at(1.9), 620, 980, u => u ** 2 * Math.min(1, (1 - u) / .12), () => -.35, .55); rush(S.fall, at(LAST) - .35, 1.1, 900, 520, u => Math.exp(-(((u - .52) / .17) ** 2)), u => Math.max(-.85, Math.min(.85, (u - .52) * 4)), .8);
  put(S.fall, thud(43, .19), at(4), .95, 0); put(S.fall, thud(47, .13), at(6), .5, 0); put(S.fall, thud(52, .15), at(STOP), .85, 0); put(S.fall, thud(40, .12), at(17.72), .55, .2); return S; }
