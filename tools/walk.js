// The shots of the walkthrough: a calm ride, nobody attacks. set() stands the scene up, cam(t) is where the camera is (nothing: the game's own view), hud names the on-screen parts to show.
{ /** nobody attacks, and nobody on the footpath wears the rider's red jacket */
const calm = (A, n, o = {}) => { const F = A.G.folk, other = p => { if (p && p.t === 1) { p.t = 7; F.set(p, p.mode); } return p; }, one = F.one.bind(F); A.G.st.grudge = false; if (!F.calm) { F.calm = true; F.one = (...a) => other(one(...a)); for (const L of F.tile.values()) L.forEach(other); } return A.start(n, {v:7, n:6, clear:14, ...o}); };
/** the metro train: its front is above x,z after sec seconds */
const train = (A, x, z, sec, dir = 1, v = 13) => { const m = A.G.metro; let b = 0, bd = 1e9; for (let s = 0; s < m.len; s += 2) { const p = m.at(s), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = s; } } Object.assign(m, {wait:0, stand:false, done:true, v, dir, pos:b - dir * v * sec}); };
const shot = (n, back, sec, cam, o = {}, more = {}) => ({sec, seed:3, back, hud:'pole br sign', set:A => calm(A, n, o), cam, ...more});
const follow = (c = {}) => (t, A) => ({p:A.rel(c.f ?? -5, c.r ?? 1, c.h ?? 2.3), a:A.rel(c.af ?? 9, c.ar ?? -1, c.ah ?? 1.5), fov:c.fov ?? 54, lens:[.004, 6]});
const side = (c = {}) => (t, A) => ({p:A.rel((c.f ?? -1.6) + t * (c.vf ?? .4), c.r ?? 4.3, c.h ?? 1.25), a:A.rel(c.af ?? 1.3, 0, c.ah ?? 1.5), fov:c.fov ?? 44, lens:[.007, 4.3]});
window.SHOTS = {
  curve:shot('Glen\'s Bakehouse', 30, 7.2, follow({f:-6.5, r:1.8, h:1.5, af:14, ar:-1.6, ah:5.2, fov:62}), {v:5.2, n:5, clear:34}, {hud:'', after:A => train(A, 330, -661, 1.4)}),
  toit:shot('Glen\'s Bakehouse', 7, 4.8, side(), {v:8, n:4, clear:40}), mtr:shot('MTR 1924', 14, 4.8, side(), {v:8, n:4, clear:40}),
  rame:shot('The Rameshwaram Cafe', 30, 3.6, side({f:-1.9, ah:1.6, af:1.7, fov:40, r:4.7}), {v:7, n:2, clear:80}, {pre:64, after:A => A.unpark(-10, 60)}),
  bus:shot('Sri Udupi Park', 34, 4.8, follow({f:-5.4, r:.6, ar:.2, ah:1.6, fov:56}), {v:6, n:5, clear:40, d0:10}, {hud:'pole bl sign', after:A => A.put('bus', .5, A.keepX + 3.5, 10.4)}),
  magn:shot('Magnolia Bakery', 24, 4.8, follow({ar:-2, r:1.2, ah:1.7}), {X:1.3}),
  corner:shot('Corner House', 17, 3.6, side(), {n:4, clear:40}, {hud:'pole br'}),
  burma:shot('Burma Burma', 23, 3.6, side(), {}, {set(A) { const h = A.G.hud; h.P = h.P.filter(p => p.n !== 'The Pizza Bakery' && p.n !== 'Naturals'); return calm(A, 'Burma Burma', {n:2, clear:80}); }, after(A) { A.unpark(-10, 60); A.clear(-20, 60); }}),
  champ:shot('Champaca Bookstore', 27, 3.6, follow({ar:-2.2, r:1.3, ah:1.7}), {}, {hud:'pole br'}),
  bars:{...shot('Meghana Biryani', 37, 4.8, null), hud:'pole bl sign', async set(A) { await calm(A, 'Meghana Biryani', {v:7.5, n:7, clear:20}); const e = A.G.eye; for (let k = 0; k < 3 && e.name !== 'bars'; k++) dispatchEvent(new KeyboardEvent('keydown', {code:'KeyC', key:'c', bubbles:true})); }, step(t, dt, A) { const e = A.G.eye; e.idle = 0; e.ly = .03; e.lx = .02; }},
  station:{sec:4.8, seed:4, hud:'sign', async set(A) { const h = A.G.metro.halls[0], n = A.G.S.nearest(h.x - h.tx * 62 + 7, h.z - h.tz * 62 + 7, 30, w => w.len < 14); A.e = [h.x - h.tx * 62, h.z - h.tz * 62]; await calm(A, {x:n.x, z:n.z, yaw:Math.atan2(-h.tx, -h.tz)}, {v:7, n:7, clear:26, d0:-33}); }, cam:(t, A) => ({p:A.at(-38 + t * 2.2, .4, .9 + t * .12), a:[A.e[0], 5.4, A.e[1]], fov:46})},
  temple:shot('Sri Venkateshwara Temple', 23, 4.8, follow({f:-5.6, ar:-1.8, r:.7, h:1.9, ah:3.2, fov:58}), {v:4.6}, {hud:'pole bl'}),
  last:{sec:7.2, seed:4, back:9, set:A => calm(A, 'Starbucks', {v:6.5, n:5, clear:40}), after(A) { const T = A.G.traffic; T.n = 0; T.list = T.list.filter(m => m.k !== 'auto'); }, cam:(t, A) => { const k = A.ease(t / 7.2); return {p:A.rel(-4.6 - k * 2.6, .9 + k * 1.5, 1.7 + k * 4.2), a:A.rel(9, .4 + k * 1.1, 1.3 + k * .5), fov:46}; }}};
// a little more at both ends, for one take to melt into the next
for (const k in window.SHOTS) window.SHOTS[k].sec += k === 'curve' || k === 'last' ? .2 : .4; }
