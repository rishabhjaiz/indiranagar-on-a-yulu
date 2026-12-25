// Builds the streets ahead of the rider in small helpings, so no single picture is held up, and drops what is far behind.
import {TS} from './ground.js';
export class Tiles {
  /** makers: {name: {R: metres, make(i, j) -> generator returning meshes}} */
  constructor(scene, makers) { this.scene = scene; this.M = makers; this.t = {}; for (const k in makers) this.t[k] = new Map(); this.job = null; this.n = 0; }
  want(x, z) { let best = null, bd = 1e9; for (const k in this.M) { const {R} = this.M[k], r = Math.ceil(R / TS), ci = Math.floor(x / TS), cj = Math.floor(z / TS); for (let i = ci - r; i <= ci + r; i++) for (let j = cj - r; j <= cj + r; j++) { const d = Math.hypot(Math.max(0, Math.abs((i + .5) * TS - x) - TS / 2), Math.max(0, Math.abs((j + .5) * TS - z) - TS / 2)); if (d > R || this.t[k].has(i + ',' + j)) continue; const p = d / R; if (p < bd) { bd = p; best = [k, i, j]; } } } return best; }
  /** works for at most ms milliseconds; true while something is still missing */
  work(x, z, ms) { const t0 = performance.now(); for (;;) { if (!this.job) { const w = this.want(x, z); if (!w) return false; const [k, i, j] = w, slot = {o:[], k, i, j}; this.t[k].set(i + ',' + j, slot); this.job = {g:this.M[k].make(i, j), slot}; }
      const r = this.job.g.next(); if (r.done) { const s = this.job.slot; for (const o of r.value || []) { o.matrixAutoUpdate = false; o.updateMatrixWorld(true); this.scene.add(o); s.o.push(o); } s.done = true; this.job = null; this.n++; } if (performance.now() - t0 > ms) return true; } }
  /** hides squares that are too far, throws away those well behind */
  tidy(x, z) { for (const k in this.M) { const {R} = this.M[k]; for (const [q, s] of this.t[k]) { if (!s.done) continue; const d = Math.hypot(Math.max(0, Math.abs((s.i + .5) * TS - x) - TS / 2), Math.max(0, Math.abs((s.j + .5) * TS - z) - TS / 2)); if (d > R + TS * 1.2) { for (const o of s.o) { o.removeFromParent(); o.geometry.dispose(); o.userData.gone?.(); } this.M[k].drop?.(s.i, s.j); this.t[k].delete(q); } else for (const o of s.o) o.visible = d < (o.userData.reach || R); } } }
}
