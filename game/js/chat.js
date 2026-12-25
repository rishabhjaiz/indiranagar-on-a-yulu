// People you can hear: founders outside the two VC offices, and autowalas who have something to say when you come too close.
import {H} from './map.js';
import {CUSS, TALKS, CALLS} from './lines.js';
const PI = Math.PI, SEAT = {a:0, r:1, t:2}, mix = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
/** Where they stand: two rings of three and one on the phone by each office. at: {x, z, yaw, t: which person} */
export function gather(S, D, pl, solid) {
  const out = [], q = {}, CAST = [[[3, 7, 12], [13, 5, 4]], [[9, 13, 2], [7, 3, 12]]]; let k = 0;
  D.places.filter(p => p.s === 'vc').forEach((p, n) => { const r = S.nearest(p.x, p.z, 40, w => w.len < 16); if (!r) return; const fx = (r.x - p.x) / r.d, fz = (r.z - p.z) / r.d, ok = (x, z, R) => S.at(x, z, q).k > .6 && !pl.solid.hit(x, z, R, p) && !solid(x, z, R);
    [[.3, 0], [7.4, .2], [-2.4, 4.2]].forEach(([u0, v0], j) => { const call = j === 2, R = call ? .5 : 1.12, C = []; for (let du = -6; du <= 6; du += .6) for (let dv = -.8; dv <= 2.4; dv += .4) C.push([Math.abs(du) + Math.abs(dv) * 1.3, du, dv]); C.sort((a, b) => a[0] - b[0]); for (const [, du, dv] of C) { const u = u0 + du, v = v0 + dv, x = p.x + r.dx * u - fx * v, z = p.z + r.dz * u - fz * v; if (!ok(x, z, R) || out.some(g => H(g.x - x, g.z - z) < 4.5)) continue;
      const g = {x, z, call, men:[], i:k, L:mix((call ? CALLS : TALKS).map((_, i) => i)), at:[]}, a0 = Math.atan2(fx, fz) + .6; if (call) g.at.push({x, z, yaw:Math.atan2(-fx, -fz) + .5, t:n ? 15 : 9}); else for (let i = 0; i < 3; i++) { const a = a0 + i * 2 * PI / 3, X = x + Math.sin(a) * .62, Z = z + Math.cos(a) * .62; g.at.push({x:X, z:Z, yaw:a, t:CAST[n % 2][j][i]}); } pl.solid.add(x, z, call ? .35 : .95); out.push(g); k++; break; } }); });
  return out; }

export class Chat {
  /** say(id, rate, words, who, spoken) starts a line, show(kannada, english) puts the words on the screen */
  constructor(groups, {folk, traffic, things, say, show}) { Object.assign(this, {groups, folk, traffic, things, say, show}); this.cur = null; this.h = null; this.wait = 0; this.foul = null; this.hush = 1; this.deck = {}; this.prev = {}; this.t = 0; this.parked = new Map(); }
  line(k) { let d = this.deck[k]; if (!d?.length) { d = this.deck[k] = mix(CUSS[k].map((_, i) => i)); if (d.length > 1 && d.at(-1) === this.prev[k]) d.unshift(d.pop()); } return this.prev[k] = d.pop(); }
  /** an autowala shouts. at() tells where the voice comes from while it lasts */
  cuss(k, at, seed = 0) { this.foul?.h.stop(); const i = this.line(k), [kn, en, sp] = CUSS[k][i], h = this.say(k + i, .94 + (seed % 7) * .022, kn, 'k', sp); this.foul = {h, at}; this.hush = 3.4; this.show(kn, en); }
  /** how far, in metres, from the side of a vehicle of the size of an auto */
  gap(x, z, dx, dz, you) { const rx = you.x - x, rz = you.z - z; return H(Math.max(0, Math.abs(rx * dx + rz * dz) - 1.36), Math.max(0, Math.abs(rx * dz - rz * dx) - .76)); }
  update(dt, you, yaw) {
    this.t += dt; const where = (x, z) => [H(x - you.x, z - you.z), Math.sin(Math.atan2(x - you.x, z - you.z) - yaw)], F = this.foul;
    if (F) { F.h.place(...where(...F.at()), 1.25); if (!F.h.on) { this.foul = null; if (!this.h?.on) this.show(); } }
    else if ((this.hush -= dt) < 0) { let best = 2.3, go = null; for (const m of this.traffic.list) if (m.k === 'auto' && this.t - (m.sworn ?? -99) > 13 && (you.v > .8 || m.held)) { const d = this.gap(m.x, m.z, m.dx, m.dz, you); if (d < best) { best = d; go = () => { m.sworn = this.t; this.cuss('near', () => [m.x, m.z], m.sd); }; } }
      const T = this.things; T.around(you.x, you.z, 5, i => { if (i >= T.nc || !T.man[i] || this.t - (this.parked.get(i) ?? -99) < 13) return; const a = T.yaw[i], d = this.gap(T.x[i], T.z[i], -Math.sin(a), -Math.cos(a), you); if (d < best) { best = d; go = () => { this.parked.set(i, this.t); this.cuss('near', () => [T.x[i], T.z[i]], i); }; } }); go?.(); }
    // the nearest people talking shop
    let g = null, gd = 30; for (const q of this.groups) if (q.men[0]) { const d = H(q.x - you.x, q.z - you.z) - (q === this.cur ? 3 : 0); if (d < gd) { gd = d; g = q; } }
    if (g !== this.cur) { this.h?.stop(); this.h = null; if (this.cur) { this.rest(this.cur); if (!this.foul) this.show(); } this.cur = g; this.wait = .15; } if (!g) return; const [d, pan] = where(g.x, g.z);
    if (this.h) { this.h.place(d, pan, this.foul ? .4 : 1.05); const near = d < 19; if (near !== this.seen && !this.foul) { this.seen = near; near ? this.show('', this.now) : this.show(); } if (!this.h.on && this.h.cut) { this.h = null; this.wait = .6; } else if (!this.h.on) { this.h = null; const T = (g.call ? CALLS : TALKS)[g.L[0]]; g.j = (g.j || 0) + 1; this.wait = .28; if (g.j >= T.length) { g.j = 0; g.L.push(g.L.shift()); this.wait = 1.7; if (!this.foul) this.show(); this.rest(g); } } }
    else if (this.seen && d > 19 && !F) { this.seen = false; this.show(); } else if (!F && d < 21 && (this.wait -= dt) < 0) { const i = g.L[0], j = g.j || 0, [v, en, sp] = (g.call ? CALLS : TALKS)[i][j]; this.h = this.say((g.call ? 'c' : 't') + i + '_' + j, 1, en, v, sp); this.h.place(d, pan, this.foul ? .4 : 1.05); this.now = `“${en}”`; this.seen = d < 19; if (!this.foul && this.seen) this.show('', this.now); if (!g.call) g.men.forEach((p, k) => p && this.pose(p, k === SEAT[v] ? 'talk' : 'idle')); } }
  pose(p, m) { if (p.mode !== m) this.folk.set(p, m); }
  rest(g) { if (!g.call) for (const p of g.men) if (p) this.pose(p, 'idle'); }
  quiet() { this.h?.stop(); this.foul?.h.stop(); this.h = this.foul = this.cur = null; this.show(); }
}
