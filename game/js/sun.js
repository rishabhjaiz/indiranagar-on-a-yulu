// Sky, sun and shadows. The still city's shadows are drawn once and kept until you have ridden some metres; only moving things are drawn every frame.
import * as THREE from 'three';
import {U, pixels} from './core.js';
const V3 = THREE.Vector3, PI = Math.PI;
export const LOOK = {
  day:   {photo:'highway_bridge_sunset', clouds:'urban_street_04', dir:[-.70, .60, .52], sun:'#ffc68a', sunI:9.5, amb:1.08, skyI:.55, sat:1.18, cloud:.8, crot:.10, fogC:[.98, .90, .80], fogS:[1.3, .80, .38], fogD:.0019, glow:[1, .66, .38], glowI:.17, lamp:.02, lit:.10, day:1.1, exp:1.25, cut:.138},
};
const CLEAR = {highway_bridge_sunset:[.60, .925, .138], urban_street_04:[-1, 0, .30]};
const skies = {};
/** photographed sky as light values, with the soft light it gives from every side */
async function sky(k) { return skies[k] ||= (async () => { const p = await pixels(`assets/sky/${k}.webp`), W = p.w, HH = p.h / 2, o = new Uint16Array(W * HH * 4), H = THREE.DataUtils.toHalfFloat, d = p.d, one = H(1), E = new Float32Array(256); for (let i = 0; i < 256; i++) E[i] = i ? 2 ** (i - 136) : 0; const sh = Array.from({length:9}, () => new V3()); let ws = 0;
  for (let y = 0; y < HH; y++) { const th = (y + .5) / HH * PI, sy = Math.cos(th), sr = Math.sin(th); for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, e = E[d[i + W * HH * 4]], q = ((HH - 1 - y) * W + x) * 4, r = Math.min(d[i] * e, 60), g = Math.min(d[i + 1] * e, 60), b = Math.min(d[i + 2] * e, 60); o[q] = H(r); o[q + 1] = H(g); o[q + 2] = H(b); o[q + 3] = one;
      if (!(x & 3) && !(y & 3)) { const ph = ((x + .5) / W - .5) * 2 * PI, X = Math.cos(ph) * sr, Z = Math.sin(ph) * sr, Y = sy, m = Math.min(1, 4 / Math.max(r, g, b, 1e-6)), a = sr; ws += a; const B = [.282095, .488603 * Y, .488603 * Z, .488603 * X, 1.092548 * X * Y, 1.092548 * Y * Z, .315392 * (3 * Z * Z - 1), 1.092548 * X * Z, .546274 * (X * X - Y * Y)]; for (let j = 0; j < 9; j++) { sh[j].x += r * m * B[j] * a; sh[j].y += g * m * B[j] * a; sh[j].z += b * m * B[j] * a; } } } }
  const t = new THREE.DataTexture(o, W, HH, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; for (const v of sh) v.multiplyScalar(4 * PI / ws); return {tex:t, sh}; })(); }
export const loadSky = L => Promise.all([sky(L.photo), sky(L.clouds)]);

export class Sun {
  constructor(R, scene, L) {
    this.R = R; this.scene = scene; this.L = L; const d = this.dir = new V3(...L.dir).normalize(); U.uSunD.value.copy(d); U.uFogC.value.setRGB(...L.fogC).multiplyScalar(.62); U.uFogS.value.setRGB(...L.fogS).multiplyScalar(.9); U.uFogD.value = L.fogD; U.uLamp.value = L.lamp; U.uLit.value = L.lit; U.uDay.value = L.day; R.toneMappingExposure = L.exp;
    this.light = new THREE.DirectionalLight(L.sun, L.sunI); this.light.position.copy(d).multiplyScalar(100); scene.add(this.light, this.light.target); this.probe = new THREE.LightProbe(); scene.add(this.probe);
    this.rx = new V3(-d.z, 0, d.x).normalize(); this.ry = new V3().crossVectors(d, this.rx).normalize(); if (this.ry.y < 0) { this.ry.negate(); this.rx.negate(); }
    this.m = [[36, 2048], [150, 2048], [26, 1024]].map(([r, n], i) => { const rt = new THREE.WebGLRenderTarget(n, n, {format:THREE.RedFormat, type:THREE.UnsignedByteType, minFilter:THREE.NearestFilter, magFilter:THREE.NearestFilter, generateMipmaps:false}), dt = rt.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); dt.format = THREE.DepthFormat; dt.compareFunction = THREE.LessEqualCompare; dt.minFilter = dt.magFilter = THREE.LinearFilter; const cam = new THREE.OrthographicCamera(-r, r, r, -r, 1, 900); cam.up.copy(this.ry); cam.layers.set(5 + i); cam.matrixAutoUpdate = true; U['uD' + i].value = dt; return {r, n, rt, cam, x:1e9, z:1e9, M:U['uS' + i].value}; });
    this.live = []; this.depth = new THREE.MeshDepthMaterial({side:2}); this.B = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); this.scene2 = new THREE.Scene(); this.dome();
  }
  dome() {
    const L = this.L, S = skies[L.photo], C = skies[L.clouds]; Promise.all([S, C]).then(([a, b]) => { const we = new THREE.Vector2(this.dir.x, this.dir.z).normalize(), cl = CLEAR[L.photo];
      const m = new THREE.ShaderMaterial({side:THREE.BackSide, depthWrite:false, uniforms:{t:{value:a.tex}, t2:{value:b.tex}, f:U.uFogC, fs:U.uFogS, uPx:U.uPx, d:{value:this.dir}, s:{value:new THREE.Color(L.sun)}, hg:{value:new V3(...L.glow).multiplyScalar(L.glowI)}, we:{value:we}, k:{value:new THREE.Vector4(L.skyI, cl[2], 0, L.sat)}, k2:{value:new THREE.Vector2(L.cloud, L.crot)}, si:{value:L.sunI}, cu:{value:new V3(cl[0], cl[1], Math.atan2(we.y, we.x))}},
        vertexShader:`varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
        fragmentShader:`varying vec3 v;uniform sampler2D t,t2;uniform vec3 f,fs,d,s,hg,cu;uniform vec2 we,k2;uniform vec4 k;uniform float si;
void main(){vec3 r=normalize(v);float e=asin(clamp(r.y,-1.,1.))/3.14159265,e2=k.y+max(e,0.)*(.5-k.y)/.5,a0=atan(r.z,r.x),da=mod(a0-cu.z+3.14159265,6.2831853)-3.14159265;vec2 q=cu.x<0.?vec2(a0/6.2831853+.5,.5+e2):vec2(mix(cu.x,cu.y,abs(da)/3.14159265),min(.5+e2+.028*(1.+sin(da))*(1.-e*2.),.998));vec3 c=textureLod(t,q,0.).rgb;float l=dot(c,vec3(.3,.6,.1));c=max(mix(vec3(l),c,k.w),0.)*k.x;
 float sd=max(dot(r,d),0.),w=max(dot(normalize(r.xz+1e-5),we),0.);
 if(k2.x>0.){vec3 b=textureLod(t2,vec2(a0/6.2831853+.5+k2.y,.80+max(e,0.)*.40),0.).rgb;float m=smoothstep(.37,.50,b.r/max(b.b,1e-3)),bl=smoothstep(.125,.25,dot(b,vec3(.33)));vec3 cc=mix(c*vec3(.62,.60,.64)+hg*.10,s*si*(.034+.12*pow(sd,2.5))+c*.62,bl);c=mix(c,cc,m*k2.x);}
 c+=s*si*(pow(sd,14.)*.04+pow(sd,220.)*.30+smoothstep(.99965,.9998,sd)*12.);vec3 h=hg*(.25+.75*w*w);c+=h*exp(-max(r.y,0.)*5.5);c=mix(f+fs*pow(sd,5.),c,smoothstep(-.01,.12,r.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=toneMapping(gl_FragColor.rgb);')});
      const o = this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 20), m); o.renderOrder = 9; o.frustumCulled = false; o.matrixAutoUpdate = false; this.scene.add(o);
      const sh = this.probe.sh.coefficients; for (let i = 0; i < 9; i++) sh[i].copy(a.sh[i]).multiplyScalar(L.amb); { const q = a.sh, c = U.uSkyC.value; c.setRGB(q[0].x * .2821 + q[1].x * .30, q[0].y * .2821 + q[1].y * .30, q[0].z * .2821 + q[1].z * .30).multiplyScalar(L.amb); } const pm = new THREE.PMREMGenerator(this.R); this.env = pm.fromEquirectangular(a.tex).texture; pm.dispose(); for (const f of this.onEnv || []) f(this.env); this.ready = true; });
  }
  /** reflections of the photographed sky, for paint, glass and metal only */
  mirror(m, k = 1) { const f = e => { m.envMap = e; m.envMapIntensity = k; m.needsUpdate = true; }; if (this.env) f(this.env); else (this.onEnv ||= []).push(f); return m; }
  aim(i, x, z) { const m = this.m[i], t = 2 * m.r / m.n, u = Math.round((x * this.rx.x + z * this.rx.z) / t) * t, v = Math.round((x * this.ry.x + z * this.ry.z) / t) * t, c = m.cam; c.position.copy(this.rx).multiplyScalar(u).addScaledVector(this.ry, v).addScaledVector(this.dir, 420); c.up.copy(this.ry); c.lookAt(c.position.x - this.dir.x, c.position.y - this.dir.y, c.position.z - this.dir.z); c.updateMatrixWorld(); m.x = x; m.z = z; m.u = u; m.v = v; m.next = new THREE.Matrix4().multiplyMatrices(this.B, c.projectionMatrix).multiply(c.matrixWorldInverse); }
  /** does something of size r standing at x,z throw its shadow into picture i? */
  casts(i, x, z, h, r) { const m = this.m[i], u = x * this.rx.x + z * this.rx.z - m.u, v = x * this.ry.x + z * this.ry.z + h * .5 * this.ry.y - m.v; return Math.abs(u) < m.r + r && Math.abs(v) < m.r + r + h * .5 * this.ry.y; }
  draw(i) { const m = this.m[i], R = this.R, L = this.live, au = this.scene.matrixWorldAutoUpdate; this.scene.matrixWorldAutoUpdate = false; if (i === 2) for (const o of L) { o.userData.look = o.material; o.material = o.userData.depth || this.depth; } R.setRenderTarget(m.rt); R.clear(true, true, false); this.scene.overrideMaterial = null; R.render(this.scene, m.cam); R.setRenderTarget(null); if (i === 2) for (const o of L) o.material = o.userData.look; this.scene.matrixWorldAutoUpdate = au; m.M.copy(m.next); }
  /** a thing that moves: seen in the small shadow picture every frame */
  moves(o, depth) { o.layers.enable(7); if (depth) o.userData.depth = depth; this.live.push(o); return o; }
}
/** a copy that exists only in a shadow picture (0 near, 1 wide) */
export const shade = (o, i) => { o.layers.set(5 + i); o.frustumCulled = false; return o; };
