// Many different shapes in a single draw. Every thing has a place with its own matrix and a few numbers; each picture only lists which places to show, and in which shape.
import * as THREE from 'three';
export class Heap extends THREE.BatchedMesh {
  /** geos: shapes; cap: number of places; k: extra groups of four numbers per place; like: another heap to share shapes with; same: another heap to share places with */
  constructor(geos, mat, cap, k = 1, {like, same} = {}) {
    super(cap, like ? 3 : geos.reduce((s, g) => s + g.attributes.position.count, 0), like ? 3 : geos.reduce((s, g) => s + g.index.count, 0), mat); this.perObjectFrustumCulled = this.sortObjects = this.frustumCulled = this.matrixAutoUpdate = false;
    if (like) { this.geometry = like.geometry; this.g = like.g; } else this.g = geos.map(g => { const r = this._geometryInfo[this.addGeometry(g)]; return [r.start, r.count]; });
    this.by = this.geometry.index.array.BYTES_PER_ELEMENT; this.k = k; if (same) { this._matricesTexture = same._matricesTexture; this._colorsTexture = same._colorsTexture; } else { const w = Math.ceil(Math.sqrt(cap * k)); this._colorsTexture = new THREE.DataTexture(new Float32Array(w * w * 4), w, w, THREE.RGBAFormat, THREE.FloatType); }
    this.M = this._matricesTexture.image.data; this.E = this._colorsTexture.image.data; this.ind = this._indirectTexture.image.data; this.n = 0; this.visible = false; this.cap = cap; this.sum = 0; this.was = -1;
  }
  onBeforeRender() {}
  begin() { this.n = 0; this.sum = 7; }
  draw(g, place) { const n = this.n++, r = this.g[g]; this._multiDrawStarts[n] = r[0] * this.by; this._multiDrawCounts[n] = r[1]; this.ind[n] = place; this.sum = (this.sum * 31 + place * 97 + g) | 0; }
  end() { this._multiDrawCount = this.n; this.visible = this.n > 0; if (this.sum !== this.was) { this.was = this.sum; this._indirectTexture.needsUpdate = true; } }
  /** where a thing stands: yaw about the vertical, then pitch (nose up) and roll */
  put(i, x, y, z, yaw, pitch = 0, roll = 0, s = 1) { const M = this.M, o = i * 16, c = Math.cos(yaw), n = Math.sin(yaw), a = Math.cos(pitch), b = Math.sin(pitch), e = Math.cos(roll), f = Math.sin(roll); // Ry * Rx * Rz
    M[o] = (c * e + n * b * f) * s; M[o + 1] = a * f * s; M[o + 2] = (-n * e + c * b * f) * s; M[o + 3] = 0; M[o + 4] = (-c * f + n * b * e) * s; M[o + 5] = a * e * s; M[o + 6] = (n * f + c * b * e) * s; M[o + 7] = 0; M[o + 8] = n * a * s; M[o + 9] = -b * s; M[o + 10] = c * a * s; M[o + 11] = 0; M[o + 12] = x; M[o + 13] = y; M[o + 14] = z; M[o + 15] = 1; }
  set(i, k, a, b, c, d) { const o = (i * this.k + k) * 4, E = this.E; E[o] = a; E[o + 1] = b; E[o + 2] = c; E[o + 3] = d; }
  moved() { this._matricesTexture.needsUpdate = true; } told() { this._colorsTexture.needsUpdate = true; }
}
/** how a shader finds the numbers of the thing it is drawing */
export const EXTRA = k => `vec4 extra(int q){int i=int(getIndirectIndex(gl_DrawID))*${k}+q,s=textureSize(batchingColorTexture,0).x;return texelFetch(batchingColorTexture,ivec2(i%s,i/s),0);}`;
