// People you can hear: founders talking shop on every street, autowalas waiting for a passenger, and the one who has just run into you.
import {H, rng} from './map.js';
import {TS} from './ground.js';
import {AUTO, TALKS, ALONE, EAR} from './lines.js';
const PI = Math.PI, mix = (L, r = Math.random) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
/** every talk with its number, whose voices it needs and about how many seconds it takes */
const TALK = TALKS.map((L, i) => ({L, i, who:[...new Set(L.map(q => q[0]))].join(''), sec:L.reduce((s, q) => s + 1.1 + q[1].length * .055, 0)}));
/** single lines out of those talks, for when you are past in two seconds */
export const SNAP = TALK.flatMap(k => k.L.length < 2 ? [] : k.L.flatMap((q, j) => ALONE.has(q[1]) ? [{L:[q], i:k.i, j0:j, who:q[0], sec:.8 + q[1].length * .055, of:k}] : []));

/** Where they are: {x, z, who: their voices, at: [{x, z, yaw, t: which person}]}. Two rings of three and one on the phone by each of the two VC offices; then two, three or one on the phone outside the well-known places and all along the streets; then the drivers of parked autos */
export function gather(S, D, pl, solid, things) {
  const out = [], q = {}, o = {}, r = rng(560038), B = D.bounds, CAST = [[[3, 7, 12], [13, 5, 4]], [[9, 13, 2], [7, 3, 12]]], ok = (x, z, R, own) => S.at(x, z, q).k > .5 && !pl.solid.hit(x, z, R, own) && !solid(x, z, R), near = (x, z, d) => out.some(g => H(g.x - x, g.z - z) < d);
  D.places.filter(p => p.s === 'vc').forEach((p, n) => { const c = S.nearest(p.x, p.z, 40, w => w.len < 16); if (!c) return; const fx = (c.x - p.x) / c.d, fz = (c.z - p.z) / c.d;
    [[.3, 0], [7.4, .2], [-2.4, 4.2]].forEach(([u0, v0], j) => { const call = j === 2, R = call ? .5 : 1.12, C = []; for (let du = -6; du <= 6; du += .6) for (let dv = -.8; dv <= 2.4; dv += .4) C.push([Math.abs(du) + Math.abs(dv) * 1.3, du, dv]); C.sort((a, b) => a[0] - b[0]); for (const [, du, dv] of C) { const u = u0 + du, v = v0 + dv, x = p.x + c.dx * u - fx * v, z = p.z + c.dz * u - fz * v; if (!ok(x, z, R, p) || q.k < .6 || near(x, z, 4.5)) continue;
      const g = {x, z, who:call ? 'ra'[n % 2] : 'art', men:[], at:[]}, a0 = Math.atan2(fx, fz) + .6; if (call) g.at.push({x, z, yaw:Math.atan2(-fx, -fz) + .5, t:n ? 15 : 9}); else for (let i = 0; i < 3; i++) { const a = a0 + i * 2 * PI / 3; g.at.push({x:x + Math.sin(a) * .62, z:z + Math.cos(a) * .62, yaw:a, t:CAST[n % 2][j][i]}); } pl.solid.add(x, z, call ? .35 : .95); out.push(g); break; } }); });
  // everybody else. Nobody wears the red jacket of the first rider, and the same face does not come back soon
  const deck = {}, face = (k, L) => { if (!deck[k]?.length) deck[k] = mix(L.slice(), r); return deck[k].pop(); }, any = L => L[Math.floor(r() * L.length)];
  /** a group on the footpath of street w, on its right (e 1) or left (-1), as close to s metres along it as there is room */
  const put = (w, s, e, who, gap) => { const n = who.length, R = [0, .45, .7, 1.05][n];
    for (const u of [0, 1.5, -1.5, 3, -3, 4.5, -4.5, 6, -6, 8, -8]) { const s1 = s + u; if (s1 < 7 || s1 > w.len - 7) continue; S.on(w, s1, 0, o); const wide = o.q - o.h; if (wide < (n > 2 ? 2.2 : 1.1)) return; S.on(w, s1, e * (o.h + Math.min(wide * .5, 1.3)), o); const {x, z} = o, t = v => Math.floor(v / TS); if (x < B[0] + 14 || z < B[1] + 14 || x > B[2] - 14 || z > B[3] - 14 || t(x - 1) !== t(x + 1) || t(z - 1) !== t(z + 1) || near(x, z, gap) || !ok(x, z, R)) continue;
      const g = {x, z, who, men:[], at:[]}, rx = e * o.dz, rz = -e * o.dx, a0 = Math.atan2(o.dx, o.dz) + (r() - .5) * .3 + (n === 2 ? /* slantwise, as far as there is room: you see both of them as you come up the street */ (r() < .5 ? -1 : 1) * Math.asin(Math.min(.87, (Math.min(wide * .5, 1.3) - .28) / .4)) : 0); for (let i = 0; i < n; i++) { const a = a0 + (n > 2 ? e * .5 : 0) + i * 2 * PI / n, d = n > 2 ? .6 : n > 1 ? .4 : 0, tilt = n > 2 ? 0 : n > 1 ? .4 : 9, fx = -Math.sin(a) + rx * tilt + (n > 1 ? 0 : (r() - .5) * 14 * o.dx), fz = -Math.cos(a) + rz * tilt + (n > 1 ? 0 : (r() - .5) * 14 * o.dz); g.at.push({x:x + Math.sin(a) * d, z:z + Math.cos(a) * d, yaw:Math.atan2(-fx, -fz), t:who[i] === 't' ? face('t', [0, 2, 4, 6, 8, 10, 12, 14]) : face('m', [3, 5, 7, 9, 11, 13, 15])}); }
      pl.solid.add(x, z, R - .15); out.push(g); return; } }, two = () => any(['ar', 'at', 'rt']), who = () => { const k = r(); return k < .24 ? any(['a', 'r', 't']) : k < .84 ? two() : 'art'; };
  // just past each well-known place, coming from the side where it is on your left
  for (const p of [...D.arches, ...D.places.filter(p => p.f && p.s !== 'vc')]) { const x = p.x2 ?? p.x, z = p.z2 ?? p.z, c = S.nearest(x, z, 40, w => w.len < 20); if (!c) continue; const e = (x - c.x) * -c.dz + (z - c.z) * c.dx > 0 ? 1 : -1, w = S.ways[c.way]; put(w, c.s - (w.o ? -1 : e) * ((p.v || 4) / 2 + 3), e, two(), 40); }
  for (const w of S.ways) for (let s = 12 + r() * 50; s < w.len - 8; s += [90, 90, 90, 120][w.c] * (.75 + r() * .5)) put(w, s, w.o || r() < .5 ? -1 : 1, who(), 55);
  for (let i = 0; i < things.nc; i++) if (things.man[i]) out.push({x:things.x[i], z:things.z[i], who:'k', men:[1], at:[]});
  return out; }

export class Chat {
  /** say(id, pace, words, who, spoken) starts a line, show(kannada, english) puts the words on the screen */
  constructor(groups, {folk, say, show}) { Object.assign(this, {groups, folk, say, show, talks:TALK}); this.cur = null; this.h = null; this.wait = 0; this.foul = this.due = null; this.hush = 10; this.kt = -20; this.deck = {}; this.prev = {}; this.t = 0; }
  line(k) { let d = this.deck[k]; if (!d?.length) { d = this.deck[k] = mix(AUTO[k].map((_, i) => i)); if (d.length > 1 && d.at(-1) === this.prev[k]) d.unshift(d.pop()); } return this.prev[k] = d.pop(); }
  /** An autowala calls out. After a knock he always does; on the way he does so now and then, and never into somebody else's talk; if he is still far away, not before he is close. at() tells where the voice comes from while it lasts */
  shout(k, at, seed = 0) { if (k !== 'hit') { if (this.hush <= 0) this.due = {k, at, seed, t:k === 'go' ? 7 : 1.5}; return; } this.call(k, at, seed); }
  call(k, at, seed) { this.due = null; this.foul?.h.stop(); const i = this.line(k), [kn, en] = AUTO[k][i], h = this.say(k + i, .94 + (seed % 7) * .022, kn, 'k'); this.foul = {h, at}; this.hush = 25; this.show(kn, en); }
  /** is there somebody to listen to? A driver says one thing, and then all of them leave you alone for a while */
  here(g) { return g.who !== 'k' ? !!g.men[0] : this.t - this.kt > 45 && this.t - (g.t ?? -999) > 180; }
  /** what a group talks about next: something its voices can say that you have not heard for the longest time. On the way past, it must be over within the T seconds you are near, if need be a single line, and nothing you have just heard: saying nothing is better than half a talk */
  pick(g, T) { let b = null, m = 1e9; for (const k of T > 60 ? TALK : [...TALK, ...SNAP]) { if (k.of ? g.who.length < 2 || !g.who.includes(k.who) : g.who.length < 2 || k.who.length < 2 ? k.who !== g.who : [...k.who].some(v => !g.who.includes(v))) continue; const s = k.t ??= -300 - Math.random() * 99; if (s < m && (T > 60 || (k.sec < T && this.t - s > 240))) { m = s; b = k; } } if (b) { b.t = this.t; if (b.of) b.of.t = this.t; else for (const k of SNAP) if (k.of === b) k.t = this.t; } return b; }
  update(dt, you, yaw) {
    // a voice carries ten metres, a little further ahead of you when you are quick, so that there is time for a whole sentence
    this.t += dt; this.hush -= dt; const reach = EAR.near + Math.min(4, you.v * .36), where = (x, z) => [H(x - you.x, z - you.z), Math.sin(Math.atan2(x - you.x, z - you.z) - yaw)], ahead = g => (g.x - you.x) * you.fx + (g.z - you.z) * you.fz, c = this.cur, W = this.due; if (W) { if (this.h || c?.k || (W.t -= dt) < 0) this.due = null; else if (where(...W.at())[0] < EAR.near) this.call(W.k, W.at, W.seed); } const F = this.foul;
    if (F) { const [d, pan] = where(...F.at()); F.h.place(d * .75, pan, 1.25); if (!F.h.on) { this.foul = null; if (this.h?.on && this.seen) this.show(...this.now); else this.show(); } }
    // the nearest people that you have not passed yet, but whoever is talking may finish
    let g = null, gd = reach + 1; if (c && (this.h || c.j) && this.here(c) && where(c.x, c.z)[0] < EAR.gone) g = c; else for (const q of this.groups) { const d = H(q.x - you.x, q.z - you.z) - (q === c ? 1.5 : 0); if (d < gd && this.here(q) && !(you.v > 2 && ahead(q) < -4)) { gd = d; g = q; } }
    if (g !== c) { this.h?.stop(); this.h = null; if (c) { c.j = 0; c.k = null; this.rest(c); if (!this.foul) this.show(); } this.cur = g; this.wait = .15; } if (!g) return; const [d, pan] = where(g.x, g.z);
    if (this.h) { this.h.place(d, pan, this.foul ? .4 : 1.05); const near = d < EAR.gone - .5; if (near !== this.seen && !this.foul) { this.seen = near; near ? this.show(...this.now) : this.show(); } if (!this.h.on && this.h.cut) { this.h = null; this.wait = .6; } else if (!this.h.on) { this.h = null; g.j++; this.wait = .28; if (g.j >= g.k.L.length) { g.j = 0; g.k = null; g.t = this.t; if (g.who === 'k') this.kt = this.t; this.wait = 1.7; if (!this.foul) this.show(); this.rest(g); } } }
    else if (this.seen && d > EAR.near + 1 && !F) { this.seen = false; this.show(); } else if (!F && d < (you.v > 2 && ahead(g) > 0 ? reach : EAR.near) && (this.wait -= dt) < 0) { const f = ahead(g); g.k ||= this.pick(g, you.v < 2 ? 99 : (f + EAR.gone) / you.v); if (!g.k) { this.wait = .5; return; } const j = g.j ||= 0, [v, w, x] = g.k.L[j], k = v === 'k'; this.h = this.say('t' + g.k.i + '_' + ((g.k.j0 | 0) + j), 1, w, v, k ? w : x);
      this.h.place(you.v > 2 && f > 4 ? d * .4 : d, pan, this.foul ? .4 : 1.05); /* a device's own voice stays as loud as it starts, and you are about to come closer */ this.now = k ? [w, x] : ['', `“${w}”`]; this.seen = true; if (!this.foul && this.seen) this.show(...this.now); if (g.who.length > 1) g.men.forEach((p, i) => p && this.pose(p, g.who[i] === v ? 'talk' : 'idle')); } }
  pose(p, m) { if (p.mode !== m) this.folk.set(p, m); }
  /** nobody listens: one of them goes on talking, without a sound */
  rest(g) { if (g.who.length > 1) g.men.forEach((p, i) => p && this.pose(p, i ? 'idle' : 'talk')); }
  quiet() { this.due = null; this.h?.stop(); this.foul?.h.stop(); if (this.cur) { this.cur.j = 0; this.cur.k = null; } this.h = this.foul = this.cur = null; this.show(); }
}
