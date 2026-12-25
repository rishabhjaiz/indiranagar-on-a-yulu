// What every surface shares: noise, sunlight with shadows, warm haze and the film curve. All of it happens while a thing is drawn, so nothing has to run over the finished picture.
import * as THREE from 'three';
const V3 = THREE.Vector3, C = THREE.ShaderChunk;
function noisePicture() { const n = 1024, F = new Float32Array(n * n), D = new Uint8Array(n * n * 2); let q = 90017; const rnd = () => (q = (q * 1664525 + 1013904223) >>> 0) / 4294967296;
  const add = (k, amp) => { const a = Float32Array.from({length:k * k}, rnd), c = n / k, X0 = new Uint16Array(n), X1 = new Uint16Array(n), W = new Float32Array(n); for (let x = 0; x < n; x++) { const u = (x + .5) / c, i = Math.floor(u), f = u - i; X0[x] = i % k; X1[x] = (i + 1) % k; W[x] = f * f * (3 - 2 * f); } for (let y = 0, o = 0; y < n; y++) { const r0 = X0[y] * k, r1 = X1[y] * k, v = W[y]; for (let x = 0; x < n; x++, o++) { const u = W[x], b = X0[x], d = X1[x], t = a[r0 + b] + (a[r0 + d] - a[r0 + b]) * u, m = a[r1 + b] + (a[r1 + d] - a[r1 + b]) * u; F[o] += amp * (t + (m - t) * v); } } };
  add(128, 1); for (let o = 0; o < F.length; o++) { D[o * 2 + 1] = F[o] * 255 + .5; F[o] = 0; } add(32, .5); add(64, .25); add(128, .125); add(256, .0625); for (let o = 0; o < F.length; o++) D[o * 2] = F[o] * 255 + .5;
  const t = new THREE.DataTexture(D, n, n, THREE.RGFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
const v = value => ({value});
export const U = {uNz:v(noisePicture()), uT:v(0), uLamp:v(.03), uLit:v(.14), uDay:v(1), uGD:v(null), uGN:v(null), uWD:v(null), uWN:v(null), uMap:v(null), uMapB:v(new THREE.Vector4()),
  uFogC:v(new THREE.Color()), uFogS:v(new THREE.Color()), uFogD:v(.0023), uSunD:v(new V3(0, 1, 0)), uSkyC:v(new THREE.Color()), uPx:v(new THREE.Vector2(1, 1)),
  uS0:v(new THREE.Matrix4()), uS1:v(new THREE.Matrix4()), uS2:v(new THREE.Matrix4()), uD0:v(null), uD1:v(null), uD2:v(null)};
export const NOISE = `
float h21(vec2 p){p=mod(p,4093.);vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform sampler2D uNz; // prepared picture: g = soft random blobs, one per unit; r = four finer and finer layers of them
float vn(vec2 p){return texture2D(uNz,p*.0078125).g;}
float fbm(vec2 p){return texture2D(uNz,p*.03125).r;}`;
// ---- the sun: a sharp shadow picture round the rider, a wide one for the street, and a small one for things that move
C.shadowmap_pars_vertex = '#define SUNNY\nvarying vec3 vSun;'; C.shadowmap_vertex = '';
C.worldpos_vertex = `#if defined( SUNNY ) || defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
vec4 worldPosition=vec4(transformed,1.);
#ifdef USE_BATCHING
worldPosition=batchingMatrix*worldPosition;
#endif
#ifdef USE_INSTANCING
worldPosition=instanceMatrix*worldPosition;
#endif
worldPosition=modelMatrix*worldPosition;
#ifdef SUNNY
vSun=worldPosition.xyz;
#endif
#endif`;
C.shadowmap_pars_fragment = `varying vec3 vSun;uniform mat4 uS0,uS1,uS2;uniform highp sampler2DShadow uD0,uD1,uD2;uniform vec3 uSunD;
#ifdef SUNQUICK
#define s5(m,p,t) texture(m,p)
#define s4(m,p,t) texture(m,p)
#else
float s5(sampler2DShadow m,vec3 p,float t){return texture(m,p)*.28+(texture(m,p+vec3(t,t*.4,0.))+texture(m,p+vec3(-t*.4,t,0.))+texture(m,p+vec3(-t,-t*.4,0.))+texture(m,p+vec3(t*.4,-t,0.)))*.18;}
float s4(sampler2DShadow m,vec3 p,float t){return (texture(m,p+vec3(t,t*.4,0.))+texture(m,p+vec3(-t*.4,t,0.))+texture(m,p+vec3(-t,-t*.4,0.))+texture(m,p+vec3(t*.4,-t,0.)))*.25;}
#endif
float sunAt(vec3 n){vec3 w=vSun+n*.035+uSunD*.045,a=(uS0*vec4(w,1.)).xyz;float s,e=max(abs(a.x-.5),abs(a.y-.5));if(e<.47)s=s5(uD0,a,.00062);else s=1.;
if(e>.43){vec3 b=(uS1*vec4(vSun+n*.16+uSunD*.22,1.)).xyz;float f=max(abs(b.x-.5),abs(b.y-.5)),t=f<.497?mix(s4(uD1,b,.0005),.62,smoothstep(.40,.497,f)):.62;s=mix(s,t,smoothstep(.43,.47,e));}
vec3 c=(uS2*vec4(w,1.)).xyz;if(max(abs(c.x-.5),abs(c.y-.5))<.49)s=min(s,s4(uD2,c,.0011));return s;}`;
C.lights_fragment_begin = C.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color*=dot(directLight.direction,geometryNormal)>0.?sunAt(inverseTransformDirection(geometryNormal,viewMatrix)):SUNBACK;');
C.lights_pars_begin = '#ifndef SUNBACK\n#define SUNBACK 0.\n#endif\n' + C.lights_pars_begin; // leaves let light through from behind, so they set SUNBACK to the shadow too
C.lights_fragment_maps = C.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/, ''); // soft light from the sky comes from the light probe for everything; pictures of the sky are for reflections only
// ---- haze: thicker with distance, glowing towards the sun; added before the film curve
C.fog_pars_vertex = 'varying vec2 vHz;uniform vec3 uSunD;'; C.fog_vertex = '{vec3 hz=mvPosition.xyz;float l=length(hz);vHz=vec2(l,pow(max(dot(hz/max(l,.01),(viewMatrix*vec4(uSunD,0.)).xyz),0.),5.));}';
C.fog_pars_fragment = 'varying vec2 vHz;uniform vec3 uFogC,uFogS;uniform float uFogD;'; C.fog_fragment = '';
C.tonemapping_fragment = `{float hz=vHz.x*uFogD;gl_FragColor.rgb=mix(uFogC+uFogS*vHz.y,gl_FragColor.rgb,exp(-hz*hz));}\n` + C.tonemapping_fragment;
// film curve: AgX with a touch more contrast and colour, and a soft dark edge to the picture
export const FILM = `vec3 film(vec3 c){const mat3 A=mat3(vec3(.856627153315983,.137318972929847,.11189821299995),vec3(.0951212405381588,.761241990602591,.0767994186031903),vec3(.0482516061458583,.101439036467562,.811302368396859))*mat3(vec3(.6274,.0691,.0164),vec3(.3293,.9195,.0880),vec3(.0433,.0113,.8956));const mat3 B=mat3(vec3(1.1271005818144368,-.1413297634984383,-.14132976349843826),vec3(-.11060664309660323,1.157823702216272,-.11060664309660294),vec3(-.016493938717834573,-.016493938717834257,1.2519364065950405));const mat3 D=mat3(vec3(1.6605,-.1246,-.0182),vec3(-.5876,1.1329,-.1006),vec3(-.0728,-.0083,1.1187));
c=clamp((log2(max(A*c,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;
c=pow(max(c,0.),vec3(1.24));float l=dot(c,vec3(.2126,.7152,.0722));c=B*max(l+(c-l)*1.26,0.);return clamp(D*pow(max(c,0.),vec3(2.2)),0.,1.);}`;
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `uniform vec2 uPx;${FILM}\nvec3 CustomToneMapping(vec3 color){vec2 e=gl_FragCoord.xy*uPx-.5;return film(color*toneMappingExposure*(1.-.62*dot(e,e)));}`);
THREE.Material.prototype.onBeforeCompile = function (s) { Object.assign(s.uniforms, U); };
/** plain lit material that knows about the shared sun and haze */
export const std = (o = {}) => new THREE.MeshStandardMaterial(o);

// ---- photo surfaces
export const GROUND = ['asphalt_04', 'asphalt_02', 'asphalt_pit_lane', 'concrete_pavers_02'], WALL = ['beige_wall_001', 'blue_plaster_weathered', 'damaged_plaster', 'concrete_wall_008', 'concrete_tile_facade', 'exterior_wall_cladding', 'brick'];
export async function pixels(url, size) { const b = await createImageBitmap(await (await fetch(url)).blob(), {colorSpaceConversion:'none', premultiplyAlpha:'none'}), c = document.createElement('canvas'); c.width = size || b.width; c.height = size || b.height; const g = c.getContext('2d', {willReadFrequently:true}); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, c.width, c.height); b.close?.(); return {w:c.width, h:c.height, d:g.getImageData(0, 0, c.width, c.height).data}; }
export async function stack(urls, srgb, step, o = {}) { let out, w, h; await Promise.all(urls.map(async (u, i) => { const p = await pixels(u, o.size); if (!out) { w = p.w; h = p.h; out = new Uint8Array(w * h * 4 * urls.length); } out.set(p.d, w * h * 4 * i); step?.(); })); const t = new THREE.DataArrayTexture(out, w, h, urls.length); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = o.aniso ?? 8; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; }
export async function loadSurfaces(step) { const f = (L, s) => L.map(n => `assets/tex/${n}_${s}.webp`); [U.uGD.value, U.uGN.value, U.uWD.value, U.uWN.value] = await Promise.all([stack(f(GROUND, 'd'), true, step), stack(f(GROUND, 'n'), false, step), stack(f(WALL, 'd'), true, step), stack(f(WALL, 'n'), false, step)]); }
export const SURFACE_STEPS = (GROUND.length + WALL.length) * 2;

/** concrete and plaster laid at true scale on anything */
export function scanMat(layer, size = 3, tint = '#fff', opt = {}) {
  const m = new THREE.MeshStandardMaterial({color:tint, ...opt.mat}); m.customProgramCacheKey = () => 'scan' + layer + size + (opt.streak ?? 1) + (opt.key || '');
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vN2;${opt.v || ''}`).replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\n{vec3 nq=normal;
#ifdef USE_INSTANCING
nq=mat3(instanceMatrix)*nq;
#endif
vN2=mat3(modelMatrix)*nq;${opt.vb || ''}}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vN2;uniform highp sampler2DArray uWD,uWN;${opt.f || ''}${NOISE}\nvec3 gNm;float gRo;`)
      .replace('#include <color_fragment>', `{vec3 vW=vSun;vec3 N=normalize(vN2);if(!gl_FrontFacing)N=-N;vec3 T=abs(N.x)>abs(N.z)?vec3(0.,0.,sign(N.x)):vec3(-sign(N.z),0.,0.);bool f=abs(N.y)>.7;vec2 uv=(f?vW.xz:vec2(dot(vW,T),-vW.y))/${size.toFixed(2)};vec3 c=texture(uWD,vec3(uv,${layer}.)).rgb;vec4 q=texture(uWN,vec3(uv,${layer}.));vec2 n=q.xy*2.-1.;
 float st=f?0.:smoothstep(.22,.55,vn(vec2(uv.x*6.,vW.y*.12))*vn(vec2(uv.x*17.,vW.y*.04))+.12*fbm(uv*2.));c*=1.-${((opt.streak ?? 1) * .55).toFixed(2)}*st;c*=.75+.5*fbm(vW.xz*.12+vW.y*.1);${opt.fb || ''}diffuseColor.rgb*=c*1.7;gNm=f?normalize(vec3(n.x,sign(N.y),-n.y)):normalize(T*n.x+vec3(0.,n.y,0.)+N);gRo=q.b;}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=gRo;`).replace('#include <normal_fragment_maps>', `normal=normalize((viewMatrix*vec4(gNm,0.)).xyz);`); };
  return m;
}
