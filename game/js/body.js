// Real scanned people: their skeletons, how they sit, reach, walk, and how skin and cloth take the light.
import * as THREE from 'three';
import {pack, b64, unzip, base} from './pack.js';
import {U} from './core.js';
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, M4 = THREE.Matrix4, clamp = THREE.MathUtils.clamp;
export const NB = 23, PEL = 1, HEAD = 6, ARM = {[-1]:[7, 8, 9, 10], 1:[11, 12, 13, 14]}; const PAR = [-1, 0, 1, 2, 3, 4, 5, 5, 7, 8, 9, 5, 11, 12, 13, 2, 15, 16, 17, 2, 19, 20, 21];
export const S0 = 2, S1 = 3, S2 = 4, NECK = 5, LEG = {[-1]:[15, 16, 17, 18], 1:[19, 20, 21, 22]}; // -1 is the left side
/** Skin, hair and cloth. aM: roughness, kind (<.25 cloth, .25-.75 skin), open sky, - */
export const SKIN = {frag:s => s.replace('#include <aomap_fragment>', 'float va=vM.b;reflectedLight.indirectDiffuse*=va*.8+.2*va*va;reflectedLight.indirectSpecular*=va*va;reflectedLight.directDiffuse*=mix(.6,1.,smoothstep(0.,.5,va));\nfloat vn1=saturate(dot(geometryNormal,geometryViewDir)),skn=step(.25,vM.g)*step(vM.g,.75);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.035,.02)*skn*(1.-vn1);reflectedLight.indirectDiffuse*=1.+(1.-skn)*.35*pow(1.-vn1,3.);')};
export function personMat(tex) {
  const m = new THREE.MeshStandardMaterial({map:tex.c, normalMap:tex.n || null, alphaTest:.42, side:2, roughness:1, metalness:0}); if (tex.n) m.normalScale.set(1.1, 1.1); const u = m.userData.u = {uCloth:{value:new THREE.Color(1, 1, 1)}};
  m.customProgramCacheKey = () => 'person3' + !!tex.n; m.onBeforeCompile = s => { Object.assign(s.uniforms, U, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;varying vec4 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;');
    s.fragmentShader = SKIN.frag(s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vM;uniform vec3 uCloth;').replace('#include <color_fragment>', 'diffuseColor.rgb*=mix(vec3(1.),uCloth,step(vM.g,.25));').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vM.r;')); }; return m; }
// ---------- skeletons ----------
export class Bones {
  constructor(p) { this.q0 = p.info.rest.map(r => new Q4(r[0], r[1], r[2], r[3])); this.p0 = p.info.rest.map(r => new V3(r[4], r[5], r[6])); this.d = this.p0.map((v, i) => PAR[i] < 0 ? v.clone() : v.clone().sub(this.p0[PAR[i]])); this.D = this.p0.map(() => new Q4()); this.p = this.p0.map(v => v.clone()); this.height = this.p0[PEL].y; }
  /** places joints from the pelvis outward, using each bone's turn D away from standing */
  chain(from = 2) { const t = Bones.t; for (let b = from; b < NB; b++) { const a = PAR[b]; this.p[b].copy(t.copy(this.d[b]).applyQuaternion(this.D[a])).add(this.p[a]); } }
  write(m) { const v = Bones.t, M = Bones.m; for (let b = 0; b < NB; b++) { M.makeRotationFromQuaternion(this.D[b]); v.copy(this.p0[b]).applyQuaternion(this.D[b]); M.setPosition(this.p[b].x - v.x, this.p[b].y - v.y, this.p[b].z - v.z); M.toArray(m, b * 16); } }
}
Bones.t = new V3(); Bones.m = new M4();
let ANIM = null; export const clips = () => ANIM.clips;
export async function loadAnims() { if (ANIM) return ANIM; const j = await (await fetch(base.url + 'anims.json')).json(), u = await unzip(b64(j.bin)); return ANIM = {clips:j.clips, d:new Int16Array(u.buffer, u.byteOffset, u.byteLength >> 1)}; }
/** sets bones to one frame of a clip (f may fall between two frames) */
export function sample(B, clip, f) { const c = ANIM.clips[clip], a = Math.floor(f), k = f - a, o = c.at / 2 + (a % c.n) * 95, o2 = c.at / 2 + ((a + 1) % c.n) * 95, d = ANIM.d, q = sample.q, r = sample.r; for (let b = 0; b < NB; b++) { q.set(d[o + b * 4], d[o + b * 4 + 1], d[o + b * 4 + 2], d[o + b * 4 + 3]).normalize(); if (k > 0) q.slerp(r.set(d[o2 + b * 4], d[o2 + b * 4 + 1], d[o2 + b * 4 + 2], d[o2 + b * 4 + 3]).normalize(), k); B.D[b].copy(q).multiply(sample.i.copy(B.q0[b]).invert()); } const m = j => d[o + j] + (d[o2 + j] - d[o + j]) * k; B.p[0].set(m(92) / 8000, m(93) / 16000 * B.height, m(94) / 8000); B.p[1].copy(B.p[0]); B.chain(); }
sample.q = new Q4(); sample.r = new Q4(); sample.i = new Q4();
// ---------- reaching: shoulder-elbow-hand and hip-knee-foot ----------
const X = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => new V3()), QA = new Q4(), QB = new Q4(), MA = new M4(), MB = new M4();
const frame = (m, d, h) => { const a = X[7].copy(d).normalize(), c = X[8].copy(h).addScaledVector(a, -h.dot(a)).normalize(), b = X[9].crossVectors(c, a); return m.makeBasis(a, b, c); };
/** turn that carries rest direction d0 with hinge h0 onto direction d with hinge h */
const turn = (q, d0, h0, d, h) => { frame(MA, d0, h0); MA.transpose(); frame(MB, d, h); return q.setFromRotationMatrix(MB.multiply(MA)); };
export const REST = {arm:{[-1]:new V3(0, -1, 0), 1:new V3(0, 1, 0)}, leg:new V3(-1, 0, 0)};
export function limb(B, ids, target, pole, h0, stretch = .995) { const [a, b, c] = ids, A = B.p[a], L1 = B.d[b].length(), L2 = B.d[c].length(), to = X[0].subVectors(target, A); let L = to.length(); const mx = (L1 + L2) * stretch; if (L > mx) { to.multiplyScalar(mx / L); L = mx; } const u = X[1].copy(to).divideScalar(L), k = clamp((L1 * L1 + L * L - L2 * L2) / (2 * L1 * L), -1, 1), s = Math.sqrt(1 - k * k), pp = X[2].copy(pole).addScaledVector(u, -pole.dot(u)).normalize(); const d1 = X[3].copy(u).multiplyScalar(k).addScaledVector(pp, s), el = X[4].copy(A).addScaledVector(d1, L1), d2 = X[5].copy(A).add(to).sub(el).normalize(); const hinge = X[6].crossVectors(d1, d2); if (hinge.lengthSq() < 1e-6) hinge.crossVectors(d1, X[2].clone().negate()); hinge.normalize(); limb.h.copy(hinge); turn(B.D[a], B.d[b], h0, d1, hinge); B.p[b].copy(el); limb.d2.copy(d2); turn(B.D[b], B.d[c], h0, d2, hinge); B.p[c].copy(el).addScaledVector(d2, L2); }
limb.h = new V3(); limb.d2 = new V3();
const rx = (q, a) => q.setFromAxisAngle(rx.v, a), ry = (q, a) => q.setFromAxisAngle(ry.v, a), rz = (q, a) => q.setFromAxisAngle(rz.v, a); rx.v = new V3(1, 0, 0); ry.v = new V3(0, 1, 0); rz.v = new V3(0, 0, 1);
const euler = (q, p, y, r) => ry(q, y).multiply(rz(QA, r)).multiply(rx(QB, p));
const T1 = new V3(), T2 = new V3(), T3 = new V3(), PL = new V3(), HD = new V3(), PN = new V3(), HP = new V3();
/** Seats a body. s: hip [x,y,z], lean, hunch, hands {side:[x,y,z]}, feet {side:[x,y,z]} (ankles), look, twist, side, level, nod */
export function sit(B, s) {
  const a = s.lean, tw = s.twist || 0, sd = s.side || 0, hu = s.hunch || 0; B.p[0].set(...s.hip); B.p[1].copy(B.p[0]);
  euler(B.D[PEL], -a * .55 + .10, tw * .25, sd * .5 + (s.rock || 0)); B.D[0].copy(B.D[PEL]); euler(B.D[S0], -a * .78, tw * .45, sd * .7); euler(B.D[S1], -a * .98 - hu * .10, tw * .7, sd * .9); euler(B.D[S2], -a * 1.10 - hu * .22, tw, sd); euler(B.D[NECK], -a * .62 - hu * .1, tw * .6 + (s.look || 0) * .4, sd * .4 - (s.level || 0) * .5); euler(B.D[HEAD], -a * (s.headUp ?? .16) + (s.nod || 0), tw * .2 + (s.look || 0), -(s.level || 0));
  // spine first, then hips and shoulders follow the pelvis and the chest rather than the thin joints between
  for (const b of [S0, S1, S2, NECK, HEAD]) { const p = PAR[b]; B.p[b].copy(T1.copy(B.d[b]).applyQuaternion(B.D[p])).add(B.p[p]); }
  for (const e of [-1, 1]) { const [cl, up, fo, ha] = ARM[e], [th, kn, ft, to] = LEG[e];
    B.p[cl].copy(T1.copy(B.d[cl]).applyQuaternion(B.D[S2])).add(B.p[NECK]); const W0 = s.swing?.[e], H = W0 ? null : s.hands?.[e], reach = s.shrug?.[e] ?? .22; B.D[cl].copy(B.D[S2]).multiply(ry(QA, -e * -reach)).multiply(rz(QB, e * -.10)); B.p[up].copy(T1.copy(B.d[up]).applyQuaternion(B.D[cl])).add(B.p[cl]);
    if (H) { const W = s.wrist?.[e]; HD.set(e * (W?.[0] ?? -.10), W?.[1] ?? -.34, W?.[2] ?? -.93).normalize(); PN.set(e * (W?.[3] ?? -.12), W?.[4] ?? -.92, W?.[5] ?? .36); PN.addScaledVector(HD, -PN.dot(HD)).normalize(); T2.set(...H).addScaledVector(HD, -.088).addScaledVector(PN, -.030); PL.set(e * (s.elbow?.[0] ?? .62), s.elbow?.[1] ?? -.62, s.elbow?.[2] ?? .25); limb(B, [up, fo, ha], T2, PL, REST.arm[e]); PN.multiplyScalar(e < 0 ? 1 : -1); HP.copy(limb.h).addScaledVector(PN, .9); turn(B.D[fo], B.d[ha], REST.arm[e], limb.d2, HP); turn(B.D[ha], B.d[ha], REST.arm[e], HD, PN); }
    if (W0) { const [a, b] = W0, l1 = B.d[fo].length(), l2 = B.d[ha].length(); HD.set(e * -.30, -Math.cos(a + b), -Math.sin(a + b)).normalize(); T2.set(e * .20, -Math.cos(a), -Math.sin(a)).normalize().multiplyScalar(l1).addScaledVector(HD, l2).add(B.p[up]); PL.set(e * .45, -.35, 1); PN.set(-e, 0, 0); PN.addScaledVector(HD, -PN.dot(HD)).normalize(); limb(B, [up, fo, ha], T2, PL, REST.arm[e]); PN.multiplyScalar(e < 0 ? 1 : -1); HP.copy(limb.h).addScaledVector(PN, .9); turn(B.D[fo], B.d[ha], REST.arm[e], limb.d2, HP); turn(B.D[ha], B.d[ha], REST.arm[e], HD, PN); }
    B.p[th].copy(T1.copy(T3.copy(B.d[th]).add(B.d[S0])).applyQuaternion(B.D[PEL])).add(B.p[PEL]); const Ff = s.feet?.[e]; if (Ff) { T2.set(...Ff); PL.set(e * (s.knee?.[0] ?? .22), s.knee?.[1] ?? .35, s.knee?.[2] ?? -1); limb(B, [th, kn, ft], T2, PL, REST.leg, .998); euler(B.D[ft], s.toe?.[e]?.[0] ?? -.12, -e * (s.toe?.[e]?.[1] ?? .10), 0); B.D[to].copy(B.D[ft]).multiply(rx(QA, .12)); B.p[to].copy(T1.copy(B.d[to]).applyQuaternion(B.D[ft])).add(B.p[ft]); } }
}
// ---------- running ----------
/** the way of one ankle, measured from the hip: [part of the step, ahead, above the ground, how far the toes point up]. The foot lands at 0 and leaves the ground at .34 */
const STEP = [[0, .30, .095, .10], [.10, .085, .088, 0], [.20, -.13, .090, -.03], [.28, -.31, .125, -.32], [.34, -.43, .185, -.72], [.43, -.52, .33, -1.22], [.53, -.44, .475, -1.42], [.62, -.21, .50, -1.10], [.71, .07, .42, -.62], [.80, .30, .28, -.18], [.88, .405, .165, .14], [.95, .37, .110, .18]];
const at = (x, j) => { const n = STEP.length; let i = n - 1; while (i > 0 && STEP[i][0] > x) i--; const q = k => STEP[(k + n) % n], X = k => q(k)[0] + Math.floor(k / n), a = X(i), b = X(i + 1), t = (x - a) / (b - a), p0 = q(i - 1)[j], p1 = q(i)[j], p2 = q(i + 1)[j], p3 = q(i + 2)[j], m1 = (p2 - p0) / (b - X(i - 1)) * (b - a), m2 = (p3 - p1) / (X(i + 2) - a) * (b - a), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p1 + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2 + (t3 - t2) * m2; };
const RUN = {hip:[0, 0, 0], lean:.19, hunch:.10, headUp:.35, knee:[.05, .10, -1], feet:{[-1]:[0, 0, 0], 1:[0, 0, 0]}, toe:{[-1]:[0, .08], 1:[0, .08]}, swing:{[-1]:[0, 0], 1:[0, 0]}, shrug:{[-1]:.1, 1:.1}};
/** an easy run: ph 0..1 is two steps, 0 the left foot landing */
export function jog(B, ph) { const w = 2 * Math.PI, s = RUN, c = Math.cos(w * (ph - .95)); s.hip[1] = B.height - .062 + .026 * Math.cos(2 * w * (ph - .43)); s.hip[0] = -.012 * Math.sin(w * (ph - .02)); s.twist = .17 * c; s.look = -.17 * c * .45; s.side = .02 * Math.sin(w * (ph - .17));
  for (const e of [-1, 1]) { const u = ((ph + (e > 0 ? .5 : 0)) % 1 + 1) % 1, f = s.feet[e], a = s.swing[e]; f[0] = e * .062; f[1] = at(u, 2); f[2] = -at(u, 1); s.toe[e][0] = at(u, 3); const k = Math.cos(w * (u - .95)); a[0] = -.20 - .50 * k; a[1] = 1.55 - .16 * k; } sit(B, s); }
// ---------- a pose put aside, to go over into another one ----------
export const still = () => ({D:Array.from({length:NB}, () => new Q4()), p:Array.from({length:NB}, () => new V3())}), save = (B, s) => { for (let b = 0; b < NB; b++) { s.D[b].copy(B.D[b]); s.p[b].copy(B.p[b]); } return s; };
/** k 0: the pose put aside, 1: the one B is in */
export const blend = (B, s, k) => { for (let b = 0; b < NB; b++) { B.D[b].copy(QA.copy(s.D[b]).slerp(B.D[b], k)); B.p[b].lerpVectors(s.p[b], B.p[b], k); } };
// ---------- fists ----------
/** The riders' fingers are bent round a handlebar. For a fist they roll in the rest of the way: every point beyond the knuckles is bent along with its finger. Gives the points of one hand (e -1 left, 1 right) and where they and their normals are, open (a) and closed (b) */
function grip(g, B, e) {
  const pos = g.attributes.position.array, nor = g.attributes.normal.array, J = g.attributes.skinIndex, W = g.attributes.skinWeight, hb = ARM[e][3], o = B.p0[hb], at = []; let big = 0; for (let i = 0; i < J.count; i++) { let w = 0; for (let k = 0; k < 4; k++) if (J.getComponent(i, k) === hb) w += W.getComponent(i, k); if (w > .5) { at.push(i); big = Math.max(big, Math.hypot(pos[i * 3] - o.x, pos[i * 3 + 1] - o.y, pos[i * 3 + 2] - o.z)); } }
  const sc = big / .155, a = new V3(.68, -.70, -.2).normalize(), c = new V3(0, 0, 1).addScaledVector(a, -a.z).normalize(), n = new V3().crossVectors(a, c), S = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, F = {at, a:new Float32Array(at.length * 6), b:new Float32Array(at.length * 6), k:0}, v = new V3(), m = new V3();
  at.forEach((i, q) => { for (let j = 0; j < 3; j++) { F.a[q * 6 + j] = F.b[q * 6 + j] = pos[i * 3 + j]; F.a[q * 6 + 3 + j] = F.b[q * 6 + 3 + j] = nor[i * 4 + j]; } v.set((pos[i * 3] - o.x) * e, pos[i * 3 + 1] - o.y, pos[i * 3 + 2] - o.z).multiplyScalar(1000 / sc); m.set(nor[i * 4] * e, nor[i * 4 + 1], nor[i * 4 + 2]);
    // along the hand, towards the palm, across from the forefinger (-33) to the little one (18), in millimetres
    const u = v.dot(a), w = v.dot(n), x = clamp(v.dot(c), -40, 24), u0 = 78 - .235 * x, th0 = (57 + .25 * x) * Math.PI / 180, L = 77 - .35 * (x + 33), du = u - u0, dw = w - 8, s = du * Math.cos(th0) + dw * Math.sin(th0), off = du * Math.sin(th0) - dw * Math.cos(th0); if (s < -5 || off < -20) return;
    const bend = s => .60 * S(-5, 9, s) + 1.72 * S(L * .36, L * .60, s) + 1.0 * S(L * .68, L * .86, s); let U = u0 - 5 * Math.cos(th0), Y = 8 - 5 * Math.sin(th0); for (let r = -5; r < s; r += .5) { const h = Math.min(.5, s - r), t = th0 + bend(r + h / 2); U += Math.cos(t) * h; Y += Math.sin(t) * h; } const f = bend(s), t = th0 + f; U += Math.sin(t) * off; Y -= Math.cos(t) * off;
    const z = v.dot(c), mu = m.dot(a), mw = m.dot(n), mz = m.dot(c), nu = mu * Math.cos(f) - mw * Math.sin(f), nw = mu * Math.sin(f) + mw * Math.cos(f); v.copy(a).multiplyScalar(U).addScaledVector(n, Y).addScaledVector(c, z).multiplyScalar(sc / 1000); m.copy(a).multiplyScalar(nu).addScaledVector(n, nw).addScaledVector(c, mz); F.b.set([v.x * e + o.x, v.y + o.y, v.z + o.z, m.x * e, m.y, m.z], q * 6); }); return F; }
// ---------- the person you ride as ----------
export const RIDERS = {arjun:'r_male10', imran:'r_male07', kiran:'r_male17', ravi:'r_male12', divya:'r_female12'};
const got = {}; export const loadRider = async who => { await loadAnims(); return got[who] ||= await pack(RIDERS[who]); };
export class Rider {
  constructor(who) { const p = got[who]; this.sex = /female/.test(RIDERS[who]) ? 'F' : 'M'; this.B = new Bones(p); this.g = new THREE.Group(); const bones = Array.from({length:NB}, () => new THREE.Bone()), sk = this.sk = new THREE.Skeleton(bones, bones.map(() => new M4())); sk.update = () => {}; sk.computeBoneTexture(); this.mat = personMat(p.tex);
    const mk = k => { const o = new THREE.SkinnedMesh(p.geo[k], this.mat); o.bindMode = 'detached'; o.bind(sk, new M4()); o.frustumCulled = false; o.boundingSphere = new THREE.Sphere(new V3(0, 1, 0), 3); o.updateMatrixWorld = function (f) { THREE.Mesh.prototype.updateMatrixWorld.call(this, f); }; return o; }; this.body = mk('0b'); this.head = mk('0h'); this.g.add(this.body, this.head); }
  /** how far a hand is closed, 0 round a handlebar .. 1 a fist */
  fist(e, k) { const g = this.body.geometry, F = (g.userData.hand ||= {})[e] ||= grip(g, this.B, e); if (F.k === k) return; F.k = k; const {position:P, normal:N} = g.attributes; F.at.forEach((i, q) => { for (let j = 0; j < 3; j++) { P.array[i * 3 + j] = F.a[q * 6 + j] + (F.b[q * 6 + j] - F.a[q * 6 + j]) * k; N.array[i * 4 + j] = F.a[q * 6 + 3 + j] + (F.b[q * 6 + 3 + j] - F.a[q * 6 + 3 + j]) * k; } }); P.needsUpdate = N.needsUpdate = true; }
  flush() { this.B.write(this.sk.boneMatrices); this.sk.boneTexture.needsUpdate = true; }
  dispose() { this.fist(-1, 0); this.fist(1, 0); this.g.removeFromParent(); this.sk.dispose(); this.mat.dispose(); }
}
