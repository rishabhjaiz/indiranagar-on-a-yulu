// On foot: off the Yulu, along the street, and back on. The bike waits on its stand where you left it.
import * as THREE from 'three';
import {H} from './map.js';
import {sample, clips, jog, NB, HEAD, ARM} from './body.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, PI = Math.PI, clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, ease = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const WALK = 1.45, RUN = 3.1, STRIDE = 2.2, OUT = .47, BACK = -.02, NEAR = 2.5; // metres a second, metres in two steps of a run, where you stand beside the bike, how close you must be to get on
/** a pose put aside, to go over into another one */
const pose = () => ({D:Array.from({length:NB}, () => new Q4()), p:Array.from({length:NB}, () => new V3())}), P1 = pose(), P2 = pose(), P3 = pose(), T = new V3(), Q = new Q4();
const save = (B, s) => { for (let b = 0; b < NB; b++) { s.D[b].copy(B.D[b]); s.p[b].copy(B.p[b]); } }, blend = (B, s, k) => { for (let b = 0; b < NB; b++) { B.D[b].copy(Q.copy(s.D[b]).slerp(B.D[b], k)); B.p[b].lerpVectors(s.p[b], B.p[b], k); } };

export class Walker {
  constructor(ground, block, ride, yulu, scene) { Object.assign(this, {ground, block, ride, yulu, scene}); this.reset(); }
  /** in the saddle */
  reset() { Object.assign(this, {on:false, want:0, back:0, t:0, go:0, side:-1, x:0, y:0, z:0, yaw:0, v:0, vx:0, vz:0, ph:0, tm:0, look:0, tread:0, clack:0, ax:0, az:0, jam:0, held:false}); const g = this.yulu.r?.g; if (g) { g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); } }
  /** a spot beside the bike, side -1 left, 1 right */
  spot(side, u = OUT, w = BACK) { const r = this.ride, c = Math.cos(r.yaw), n = Math.sin(r.yaw), x = side * u; return [r.x + x * c + w * n, r.z - x * n + w * c]; }
  get far() { return this.on ? H(this.x - this.ride.x, this.z - this.ride.z) : 0; }
  get near() { return this.on && !this.go && !this.back && this.far < NEAR; }
  /** stopped: off on the left, where the footpath is, or on the right if there is no room. False: no room at all */
  off() { const r = this.ride; this.want = 0; const side = [-1, 1].find(e => [[OUT, BACK], [OUT + .14, BACK]].every(q => !this.block.at(...this.spot(e, ...q), .22, true))); if (!side) return false; this.reset(); Object.assign(this, {on:true, side, go:1, t:.001, x:r.x, z:r.z, y:r.y, yaw:r.yaw}); r.v = 0; return true; }
  /** to the bike and on, from the side you are on */
  mount() { if (!this.near) return false; const r = this.ride, dx = this.x - r.x, dz = this.z - r.z; this.side = dx * Math.cos(r.yaw) - dz * Math.sin(r.yaw) > 0 ? 1 : -1; if (this.block.at(...this.spot(this.side), .16, true)) this.side *= -1; this.back = .001; return true; }
  /** the bike in your way */
  bike(x, z, r) { const b = this.ride, fx = -Math.sin(b.yaw), fz = -Math.cos(b.yaw), dx = x - b.x, dz = z - b.z, u = clamp(dx * fx + dz * fz, -.58, .58), ex = dx - fx * u, ez = dz - fz * u, d = H(ex, ez), R = r + .17; return d < R ? {x:d > .01 ? ex / d : fz, z:d > .01 ? ez / d : -fx, d:R - d} : null; }
  /** i: {mx right, mz ahead, hard: run}, cam: which way is ahead */
  step(dt, i, cam) {
    const r = this.ride, K = k => 1 - Math.exp(-k * dt); this.tread = this.clack = 0; this.tm += dt; if (!dt) return;
    if (this.go) { const was = this.t; this.t = clamp(this.t + this.go * dt / (this.go > 0 ? 1.25 : 1.05), 0, 1); if ((was - .6) * (this.t - .6) <= 0 && was !== this.t) this.clack = 1; const k = ease(.08, .62, this.t), [x, z] = this.spot(this.side); this.x = lerp(r.x, x, k); this.z = lerp(r.z, z, k); this.y = lerp(r.y, this.ground.height(this.x, this.z), k); this.yaw = r.yaw; this.v = 0; this.ax = this.x; this.az = this.z; if (this.t === 1) this.go = 0; if (this.t === 0) { r.stop = 1; this.reset(); } return; }
    let wx = 0, wz = 0, v = 0; if (this.back) { // to the side of the bike by yourself
      this.back += dt; const [x, z] = this.spot(this.side), dx = x - this.x, dz = z - this.z, d = H(dx, dz); if (d < .07 || this.back > 3) { this.vx = this.vz = this.v = 0; this.x += dx * K(14); this.z += dz * K(14); const a = wrap(r.yaw - this.yaw); this.yaw += clamp(a, -7 * dt, 7 * dt); if (Math.abs(a) < .08) { this.back = 0; this.go = -1; } return; } v = Math.min(WALK, .35 + d * 2.4); wx = dx / d; wz = dz / d; if (H(i.mx, i.mz) > .5) this.back = 0; }
    else { const l = H(i.mx, i.mz); if (l > .08) { const k = Math.min(1, l) / l, c = Math.cos(cam), n = Math.sin(cam); wx = (i.mx * c - i.mz * n) * k; wz = (-i.mx * n - i.mz * c) * k; v = i.hard ? RUN : WALK; } }
    this.vx += (wx * v - this.vx) * K(v > 2 ? 6 : 9); this.vz += (wz * v - this.vz) * K(v > 2 ? 6 : 9); if (v) { const a = wrap(Math.atan2(-wx, -wz) - this.yaw); this.yaw += a * K(9); }
    const n = Math.max(1, Math.ceil(H(this.vx, this.vz) * dt / .06)); this.jam = Math.max(0, this.jam - dt * 3); for (let q = 0; q < n; q++) { const px = this.x, pz = this.z, ax = this.vx * dt / n, az = this.vz * dt / n, deep = (x, z) => { const o = this.block.at(x, z, .23, true); return o && o.d > .16 && !o.m; }; this.x += ax; this.z += az; /* the end wall of a shop front starts all at once: along it, not out through it */ if (deep(this.x, this.z) && !deep(px, pz)) { if (!deep(px + ax, pz)) { this.z = pz; this.vz = 0; } else if (!deep(px, pz + az)) { this.x = px; this.vx = 0; } else { this.x = px; this.z = pz; this.vx = this.vz = 0; } } for (let j = 0; j < 3; j++) { const o = this.block.at(this.x, this.z, .23, true); if (!o) break; this.jam = 1; if (o.d > .06) o.d = Math.max(.06, Math.min(o.d, o.m ? .3 : .06)); this.x += o.x * o.d; this.z += o.z * o.d; const s = this.vx * o.x + this.vz * o.z; if (s < 0) { this.vx -= o.x * s; this.vz -= o.z * s; } } }
    /* where something is in the way, your legs go by how far you really get */ const k = K(12), v1 = H(this.vx, this.vz), v0 = Math.min(v1, H(this.x - this.ax, this.z - this.az) * k / dt); this.ax += (this.x - this.ax) * k; this.az += (this.z - this.az) * k; this.v = lerp(v1, v0, Math.min(1, this.jam * 1.5)); if (this.v < .03) this.v = 0; const h = this.ground.height(this.x, this.z); this.y += (h - this.y) * K(h > this.y ? 17 : 12);
    const c = clips()['walk' + this.yulu.r.sex], j = ease(1.8, 2.5, this.v), was = this.ph; this.ph += this.v * dt / lerp(c.go, STRIDE, j); if (this.v > .5 && Math.floor(this.ph * 2) !== Math.floor(was * 2)) this.tread = 1 + j; this.ph %= 1; }
  /** which part of a step the walk clip starts with: 0 is the left foot coming down in front */
  first(B, k) { const o = this.beat ||= {}; if (o[k] === undefined) { const n = clips()[k].n; let m = -9; for (let f = 0; f < n; f++) { sample(B, k, f); const z = B.p[1].z - B.p[17].z; if (z > m) { m = z; o[k] = f / n; } } } return o[k]; }
  /** standing, walking or running */
  pose(B) { const x = this.yulu.r.sex, C = clips(), I = C['idle' + x], W = C['walk' + x], m = ease(.05, .75, this.v), j = ease(1.8, 2.5, this.v), w0 = m > 0 && j < 1 ? this.first(B, 'walk' + x) : 0; sample(B, 'idle' + x, (this.tm / I.dur * I.n) % I.n); if (m <= 0) return; save(B, P1); if (j < 1) sample(B, 'walk' + x, ((this.ph + w0) % 1) * W.n); if (j > 0) { if (j < 1) save(B, P2); jog(B, this.ph); if (j < 1) blend(B, P2, j); } if (m < 1) blend(B, P1, m); }
  /** halfway between bike and road: the hands let go one after the other, the rest goes over into standing */
  mix(B) { const t = this.t, e = this.side, k = ease(.74, 1, t); save(B, P2); this.pose(B); for (const p of B.p) { p.x += e * OUT; p.z += BACK; p.y += this.y - this.ride.y; } save(B, P3); blend(B, P2, k);
    for (const i of [-1, 1]) { const A = ARM[i], q = i === e ? ease(.36, .76, t) : ease(.40, .84, t); for (const b of A) B.D[b].copy(P2.D[b]).slerp(P3.D[b], q); for (let j = 1; j < 4; j++) B.p[A[j]].copy(T.copy(B.d[A[j]]).applyQuaternion(B.D[A[j - 1]])).add(B.p[A[j - 1]]); } }
  /** after the bike has been drawn */
  show(dt, see) { if (!this.on || this.t < 1) return; const r = this.yulu.r, g = r.g, B = r.B; if (g.parent !== this.scene) this.scene.add(g); g.position.set(this.x, this.y, this.z); g.rotation.set(0, this.yaw, 0); this.pose(B);
    // your head turns to whoever is talking
    let a = 0; if (see && this.v < 2) { a = wrap(Math.atan2(this.x - see[0], this.z - see[1]) - this.yaw); a = Math.abs(a) < 2 ? clamp(a, -1, 1) : 0; } this.look += (a - this.look) * Math.min(1, dt * 4); if (Math.abs(this.look) > .01) B.D[HEAD].premultiply(Q.setFromAxisAngle(UP, this.look)); r.flush(); }
  /** for the bike: {off: how far you have got off, from: on which side, away: it stands there alone, park: on its stand} */
  get how() { return this.on ? {off:this.t, from:this.side, away:this.t >= 1, park:ease(.52, .66, this.t), mix:B => this.mix(B), up:this.t < 1 ? this.ground.height(...this.spot(this.side)) - this.ride.y : 0} : NONE; }
}
const NONE = {}, UP = new V3(0, 1, 0);
