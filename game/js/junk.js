// Rubbish, where photographs of these streets show it: bags against compound walls and round the feet of trees and poles, heaps spilling over the kerb, sand and rubble left from building, and a thin litter of leaves, paper, wrappers and dust in between.
import {KERB, H, rng} from './map.js';
import {b64} from './pack.js';
const PI = Math.PI, i16 = s => new Int16Array(b64(s).buffer), PAPER = ['paper1', 'paper2', 'paper3', 'paper4', 'paper5'], CHIPS = ['chips1', 'chips2', 'chips3'];
export const JUNK = ['bags', 'heap', 'white', 'clear', 'card', 'rubble', 'stones', 'leaves', 'sand', 'brick', 'sack', 'wbag', 'blue', 'black', ...PAPER, ...CHIPS, 'bottle'];
/** too small to stop anyone, and not drawn from far away */
export const TINY = new Set([...PAPER, ...CHIPS, 'bottle'].map(k => 'j_' + k));
export class Junk {
  /** solid: what already stands on the street; pots: the flat layer of the ground; box(k): [low corner, high corner] of a shape; taken(x, z, r): is something else there? */
  constructor(S, D, solid, pots, box, taken) {
    Object.assign(this, {S, D, solid, pots, box, taken}); this.r = rng(9091); this.tile = new Map(); this.grid = new Map(); this.all = []; this.o = {}; this.q = {}; const W = this.W = i16(D.segs), M = this.walls = new Map();
    for (let i = 0; i < W.length; i += 7) if (W[i + 5] !== 1) { const k = W[i] * 2 + (W[i + 1] > 0 ? 1 : 0); (M.get(k) || M.set(k, []).get(k)).push(W[i + 2] / 10, W[i + 3] / 10); }
    this.kerbs(); this.byWalls(); this.byTrees(); this.strew();
  }
  /** is there a compound wall behind the footpath here? In front of shops people keep it clear */
  walled(way, x, s) { const L = this.walls.get(way * 2 + (x > 0 ? 1 : 0)); if (L) for (let i = 0; i < L.length; i += 2) if (s >= L[i] && s <= L[i + 1]) return true; return false; }
  note(x, z, r) { const k = Math.floor(x / 8) * 4096 + Math.floor(z / 8); (this.grid.get(k) || this.grid.set(k, []).get(k)).push([x, z, r]); }
  hit(x, z, r) { const R = r + 1.6; for (let a = Math.floor((x - R) / 8); a <= Math.floor((x + R) / 8); a++) for (let b = Math.floor((z - R) / 8); b <= Math.floor((z + R) / 8); b++) for (const q of this.grid.get(a * 4096 + b) || []) if (H(q[0] - x, q[1] - z) < r + q[2]) return true; return false; }
  /** one heap. L: [shape, along, out towards the street (null: with its back against the wall), turn, size, height of the ground]; what does not fit is left out */
  heap(x0, z0, yaw, L, {own, least = 1, first = true, what = 'skirt'} = {}) {
    const S = this.S, q = this.q, c = Math.cos(yaw), e = Math.sin(yaw), out = [], C = []; let lo = 9, hi = -9, far = 0;
    for (const [k, u, v0, t = 0, m = 1, y = KERB] of L) { const [a, b] = this.box('j_' + k), v = v0 ?? .03 - a[2] * m, big = t % PI === 0 || Math.abs(t) < .4, w = big ? (b[0] - a[0]) / 2 * m : H(b[0] - a[0], b[2] - a[2]) / 2.5 * m, l = big ? (b[2] - a[2]) / 2 * m : w, cu = u + (a[0] + b[0]) / 2 * m * (t === PI ? -1 : 1), cv = v + (big ? (a[2] + b[2]) / 2 * m * (t === PI ? -1 : 1) : 0), n = Math.max(1, Math.round(w / Math.max(.25, l * .8))), R = Math.min(l, w), cs = []; let ok = true;
      for (let i = 0; i < n && ok; i++) { const uu = cu + (n > 1 ? (i / (n - 1) * 2 - 1) * (w - R) : 0), x = x0 + uu * c + cv * e, z = z0 - uu * e + cv * c; S.at(x, z, q); if (y ? q.k < R * .94 + .04 || q.p > .1 : k !== 'bags' && q.k > -R) ok = false; else if (this.solid.hit(x, z, Math.max(.1, R - .12), own) || this.taken?.(x, z, R)) ok = false; cs.push([x, z, R]); }
      if (!ok) { if (first && !out.length) return null; continue; } out.push({k:'j_' + k, x:x0 + u * c + v * e, z:z0 - u * e + v * c, y, yaw:yaw + t, s:m}); C.push(...cs); lo = Math.min(lo, cu - w); hi = Math.max(hi, cu + w); far = Math.max(far, cv + l); }
    if (out.length < least) return null; const mid = (lo + hi) / 2, p = {x:x0 + mid * c, z:z0 - mid * e, yaw, hw:(hi - lo) / 2, far, L:out}; for (const q of C) { this.solid.add(...q); this.note(...q); } this.all.push(p); const k = Math.floor(p.x / 64) + ',' + Math.floor(p.z / 64); (this.tile.get(k) || this.tile.set(k, []).get(k)).push(p);
    // the dirty ground round it, on the footpath and over the kerb on the road
    const r = this.r, s = Math.max(.62, Math.min(1.45, (p.hw * 2 + 1.5) / 3.4)), d = far * .55, X = p.x + e * d, Z = p.z + c * d, tw = yaw + (r() - .5) * .3 + (r() < .5 ? PI : 0), f = r() < .5 ? 1 : -1; this.both(what, X, Z, tw, s, f); return p; }
  /** a flat piece that may lie partly on the footpath and partly on the road below it */
  both(n, x, z, yaw, s, f) { const q = this.S.at(x, z, this.q), R = 2 * s; if (q.med) return; if (q.k > -R) this.pots.flat(n, x, z, yaw, s, f, KERB, 1, 1); if (q.k < R && this.pots.free(x, z, R * .7)) this.pots.flat(n, x, z, yaw, s, f, 0, 0, 2); }
  toStreet(o, g) { return Math.atan2(g * o.dz, -g * o.dx); }
  any() { return .5 + this.r() * 5.2; } sd() { return this.r() < .5 ? -1 : 1; } j(a) { return (this.r() - .5) * a; } one(a) { return a[Math.floor(this.r() * a.length)]; }
  bag(u, v) { const r = this.r; return [this.one(['black', 'black', 'black', 'wbag', 'wbag', 'blue', 'sack']), u, v, this.any(), .92 + r() * .24]; }
  byWalls() {
    const {S, W, o} = this, r = this.r, D1 = [95, 90, 78, 66];
    for (let i = 0; i < W.length; i += 7) { if (W[i + 5] === 1) continue; const w = S.ways[W[i]], g = W[i + 1], s0 = W[i + 2] / 10 + .3, s1 = W[i + 3] / 10 - .3, gate = W[i + 5] === 2 || W[i + 4] < 0 ? -99 : W[i + 4] / 10; if (r() > (s1 - s0) / D1[w.c]) continue;
      for (let t = 0; t < 5; t++) { const s = s0 + r() * (s1 - s0); S.on(w, s, 0, o); const fw = o.q - o.h; if (fw < .62) break; const e = this.sd(), c = r(), {j} = this, T = [];
        if (fw >= 1.24) T.push([2.6, 'heap']); if (fw >= .74) T.push([2.0, 'white']); if (fw >= 1.02) T.push([1.7, 'clear']); T.push([1.5, 'loose'], [.8, 'sacks']); if (fw >= 1.0) T.push([1.5, 'built']); let p = r() * T.reduce((a, b) => a + b[0], 0), k = 'loose'; for (const [a, b] of T) if ((p -= a) < 0) { k = b; break; }
        let L, hw = 1.7, what; const J = a => this.j(a), v1 = Math.min(fw - .34, .95);
        if (k === 'heap') { const m = Math.min(1.08, .92 + r() * .16, (fw - .05) / 1.17); L = [['heap', .155 * m, null, 0, m], this.bag(e * (1.85 * m), .32)]; if (r() < .6) L.push(this.bag(-e * (1.83 * m), .33)); if (fw > 1.95 && r() < .7) L.push(this.bag(J(1.6), 1.17 * m + .36)); hw = 2.2; }
        else if (k === 'white') { L = [['white', 0, null, J(.14), .95 + r() * .2], ['card', e * .92, null, J(.4), .9 + r() * .3], this.bag(-e * .90, .31)]; if (r() < .6) L.push(this.bag(e * 1.46, .31)); if (r() < .5) L.push(this.bag(-e * 1.42, .30)); if (fw > 1.5) L.push(this.bag(J(1.2), v1)); }
        else if (k === 'clear') { L = [['clear', 0, null, J(.16), 1], ['white', e * 1.16, null, J(.1), .9 + r() * .15], this.bag(-e * .84, .31)]; if (r() < .55) L.push(this.bag(-e * 1.36, .33)); if (fw > 1.6) L.push(this.bag(J(1.2), v1)); }
        else if (k === 'loose') { L = [['black', 0, .30, this.any(), 1.05 + r() * .2], ['black', .52, .33, this.any()], ['black', -.51, .29, this.any(), .9 + r() * .2]]; if (r() < .7) L.push(this.bag(e * 1.03, .33)); if (r() < .4) L.push(this.bag(-e * 1.02, .32)); if (fw > 1.15) L.push(this.bag(J(.6), Math.min(v1, .80))); }
        else if (k === 'sacks') { L = [['sack', -.58, .27, J(.5)], ['sack', .02, .29, PI + J(.6)], ['sack', .62, .26, J(.5), .9 + r() * .15]]; if (r() < .5) L.push(['card', 1.12 * e, null, J(.3)]); hw = 1.4; }
        else { const n = this.one(['sand', 'rubble', 'stones', 'brick']), b = this.box('j_' + n), l = b[1][2] - b[0][2], m = Math.min(.8 + r() * .3, (fw - .08) / l), a = (b[1][0] - b[0][0]) / 2 * m; if (m < .62) continue; const m2 = m * (.66 + r() * .2), a2 = a * m2 / m, two = r() < .75; L = [[n, 0, null, 0, m]]; if (two) L.push([n, -e * a * 1.12, .03 + l / 2 * m2, PI, m2]); if (r() < .5) L.push(['sack', e * (a + .34), .28, J(.6)]); if (r() < .3) L.push(['sack', e * (a + .93), .27, PI + J(.6)]); hw = a + (two ? a2 * 1.1 : .4); what = 'spill'; }
        if (s - hw < s0 || s + hw > s1 || Math.abs(s - gate) < 2.1 + hw) continue; const X = g * (o.q + .10), x = o.x - o.dz * X, z = o.z + o.dx * X; if (this.hit(x, z, 11)) break; if (this.heap(x, z, this.toStreet(o, g), L, {what})) break; } } }
  /** at the foot of trees and poles: tied bags dropped round the trunk, or the leaves swept up beside it */
  byTrees() {
    const {S, D, o, q} = this, r = this.r, T = i16(D.trees), P = i16(D.poles), at = []; for (let i = 0; i < T.length; i += 5) at.push([T[i + 1] / 10, T[i + 2] / 10, .085, 1]); for (let i = 0; i < P.length; i += 6) at.push([P[i] / 10, P[i + 1] / 10, .10, 0]);
    for (const [x, z, p, tree] of at) { const l = r(); if (l > .4) continue; S.at(x, z, q); if (q.way < 0 || q.med || q.k < .3 || q.k > 3 || q.p > -.25) continue; const w = S.ways[q.way], c = w.c; if (l > p * [4, 3.6, 1.6, 1.15][c]) continue; const g = q.x > 0 ? 1 : -1, k = q.k, fw = q.k - q.p; if (!this.walled(w.id, q.x, q.s) && r() < [.35, .35, .55, .65][c] || this.hit(x, z, [20, 20, 14, 11][c])) continue; S.on(w, q.s, 0, o); const yaw = this.toStreet(o, g), e = this.sd(), J = a => this.j(a);
      if (tree && fw > 1.36 && r() < .42) { const m = Math.min(1, .72 + r() * .3, (fw - .1) / 1.32); this.heap(x, z, yaw, [['leaves', e * (.35 + .8 * m), k - fw / 2, J(.3), m], this.bag(-e * .5, 0)], {own:{x, z}, what:'fallen'}); continue; }
      this.heap(x, z, yaw, [this.bag(e * .52, J(.2)), this.bag(-e * .54, J(.24)), this.bag(e * 1.02, J(.3)), ...(r() < .6 ? [this.bag(-e * 1.05, J(.3))] : []), ...(r() < .5 ? [this.bag(J(.3), -.52)] : []), ...(r() < .4 ? [this.bag(e * 1.5, J(.3))] : [])], {own:{x, z}, least:2, first:false}); } }
  /** heaps that lie half on the road */
  kerbs() {
    const {S, D, o, q} = this, r = this.r, B = D.bounds; for (const w of S.ways) { if (w.c < 1 || w.len < 40) continue; for (const g of [-1, 1]) { if (g > 0 && S.gaps[w.id] > 0) continue; let s = 8 + r() * 190; for (; s < w.len - 9; s += 120 + r() * 170) for (let t = 0; t < 4; t++) { const a = s + t * 3.1; if (a > w.len - 9) break; S.on(w, a, 0, o); const h = o.h, fw = o.q - h, X = g * h, x = o.x - o.dz * X, z = o.z + o.dx * X; if (h < 2.55 || fw < 1.22 || x < B[0] + 20 || x > B[2] - 20 || z < B[1] + 20 || z > B[3] - 20 || !this.walled(w.id, g, a) && r() > (w.c < 3 ? .4 : .1)) continue;
      let ok = true; for (const u of [-6, 6]) { S.on(w, a + u, X, o); if (Math.abs(S.at(o.x, o.z, q).k) > .12) ok = false; } S.on(w, a, 0, o); if (!ok || !this.pots.clear(x, z, 1.7) || !this.pots.free(x, z, 1.3) || this.hit(x, z, 16)) continue; const e = this.sd(), J = a => this.j(a), yaw = this.toStreet(o, g);
      // the scan was made over a step: its back stands on the footpath, its front on the road
      if (this.heap(x, z, yaw, [['bags', 0, .27, 0, 1, 0], ['white', e * .30, -.93, PI, .98], this.bag(-e * .62, -.80), this.bag(-e * 1.22, -.42), this.bag(e * 1.30, -.45)], {least:3})) break; } } } }
  /** flat litter over the whole neighbourhood */
  strew() {
    const {S, o, q, pots} = this, r = this.r, T = i16(this.D.trees), A = [36, 30, 21, 17], B = [40, 36, 30, 27];
    for (const w of S.ways) { if (w.len < 10) continue; for (const g of [-1, 1]) { const med = g > 0 && S.gaps[w.id] > 0; let s = r() * A[w.c];
      while (s < w.len - 1.5) { const m = .72 + r() * .62; S.on(w, s, 0, o); const X = g * (o.h - .40 * m), x = o.x - o.dz * X, z = o.z + o.dx * X; if (S.at(x, z, q).k < -.05 && q.k > -1 && pots.clear(x, z, .5) && pots.free(x, z, 1.3 * m)) pots.flat('gutter', x, z, this.toStreet(o, g), m, r() < .5 ? 1 : -1, 0, 0, 2); s += A[w.c] * (.35 + r() * 1.3); }
      if (med) continue; s = r() * B[w.c]; while (s < w.len - 2) { S.on(w, s, 0, o); const fw = o.q - o.h, t = r(), m = .62 + r() * .5, X = g * (o.h + (t < .3 ? -.35 : Math.max(.3, fw) * r())), x = o.x - o.dz * X, z = o.z + o.dx * X; if (!this.hit(x, z, 1)) this.both(r() < .5 ? 'litter1' : 'litter2', x, z, r() * 6.28, m, r() < .5 ? 1 : -1); s += B[w.c] * (.35 + r() * 1.3); } } }
    for (let i = 0; i < T.length; i += 5) { if (r() > .42) continue; const x = T[i + 1] / 10 + this.j(1.2), z = T[i + 2] / 10 + this.j(1.2); if (!this.hit(x, z, .8)) this.both('fallen', x, z, r() * 6.28, .7 + r() * .55, r() < .5 ? 1 : -1); } }
  /** everything of one square that has a shape of its own: the heaps, and loose paper, packets and bottles */
  fill(I, J, TS, out) {
    const S = this.S, o = {}, q = {}, r = rng(I * 8191 + J * 131 + 3), x0 = I * TS, z0 = J * TS, inside = (x, z) => x >= x0 && z >= z0 && x < x0 + TS && z < z0 + TS, tiny = () => { const t = r(); return 'j_' + (t < .50 ? PAPER[Math.floor(r() * 5)] : t < .80 ? CHIPS[Math.floor(r() * 3)] : 'bottle'); };
    const drop = (x, z) => { S.at(x, z, q); if (q.med || q.p > -.06 || Math.abs(q.k) < .13 || this.hit(x, z, .02) || this.solid.hit(x, z, -.2)) return; const y = q.k > 0 ? KERB : 0; if (!y && this.pots.at(x, z) < -.008) return; out.push({k:tiny(), x, z, y:y + .002, yaw:r() * 6.28, s:.92 + r() * .3}); };
    for (const p of this.tile.get(I + ',' + J) || []) { out.push(...p.L); const c = Math.cos(p.yaw), e = Math.sin(p.yaw); for (let i = 0, n = 4 + Math.floor(r() * 5); i < n; i++) { const u = (r() * 2 - 1) * (p.hw + 1.1), v = (r() < .7 ? p.far : 0) + r() * 1.5 - .1; drop(p.x + u * c + v * e, p.z - u * e + v * c); } }
    const seen = new Set(); for (let a = 12; a < TS; a += 24) for (let b = 12; b < TS; b += 24) for (const n of S.cell(x0 + a, z0 + b).seg) { const w = S.ways[S.wy[n]]; if (seen.has(w.id)) continue; seen.add(w.id); for (let s = 1 + r() * 9; s < w.len - 1; s += 5 + r() * 13) { const g = r() < .5 ? -1 : 1; S.on(w, s, 0, o); if (!inside(o.x, o.z)) continue; const X = g * (r() < .55 ? o.h - .16 - r() * r() * 1.1 : o.h + .2 + r() * Math.max(0, o.q - o.h - .3)); for (let i = 0, m = r() < .3 ? 2 : 1; i < m; i++) { const X2 = X + (r() - .5) * .5 * i, u = (r() - .5) * i; drop(o.x - o.dz * X2 + o.dx * u, o.z + o.dx * X2 + o.dz * u); } } }
  }
}
