/* Draws the workshops as works.js has them: walls and a roof for each look, whatever's been added, the trade's sign, and the scaffold while the masons are there. The models start k_ and are in tools/works.py. */
import { COATS } from './content.js'; import { DEEP, FRONT, SHOPS, going, look, shop } from './works.js'; import { snowy } from './seasons.js';
/* three kinds of roof for each look, dealt out so that no two neighbours match */
const KIND = { build: 1, paint: 2, draw: 0, cut: 0, fit: 1, wire: 2, check: 0, trial: 1 },
/* where the big sign stands on each kind of roof: along from the middle, and up */
  SIGN = { '2a': [-6.7, 6.8], '2b': [-8.6, 8.4], '2c': [-10.6, 4.6], '3a': [-10.4, 8.7], '3b': [-10, 7], '3c': [0, 10.1], '4a': [-9.6, 7.9], '4b': [0, 6], '4c': [9.6, 10.2] };
export function sheds({ THREE, G, scene, put, geo, mat }) {
  const SOOT = new THREE.Color('#57504a'), tint = new THREE.Color(), SH = {};
  for (const k of SHOPS) {
    const r = G.room(k), own = { coat: mat.coat.clone(), roofing: snowy(mat.roofing.clone()) }, body = new THREE.Group(), top = new THREE.Group();
    for (const g of [body, top]) { g.position.set(r.x, .02, r.z); g.rotation.y = r.r; scene.add(g); } SH[k] = { k, own, body, top, key: '' };
  }
  /* models are drawn with the street on the left. On the other side of the road they're turned round */
  const build = (h, l, s) => {
    const { k, own } = h, r = G.room(k), turn = r.s > 0 ? 0 : Math.PI; h.body.clear(); h.top.clear();
    const add = (n, p, x = 0, y = 0, z = 0, a = 0) => { const g = put(n, x, y, z, p, own); g.rotation.y = a; return g; }, B = new THREE.Group(), T = new THREE.Group(); B.rotation.y = T.rotation.y = turn; h.body.add(B); h.top.add(T);
    const v = 'abc'[(KIND[k] + l) % 3], kind = l + v, a = s.a;
    if (l == 1) { add('wall_' + k, h.body); add('roof_' + k, h.top); } else { add('k_wall' + l, B); add(l ? 'k_roof' + kind : 'k_roof0', T); }
    if (a.bay && l) for (const g of [add('k_bay' + l, B), add('k_bayr' + l, T)]) { const d = DEEP[k] || 1; g.scale.x = d; g.position.x = 11 * (1 - d); } else if (l) add('k_shut', B);
    if (a.doors && l) add('k_doors', B); if (a.gallery && l > 1) add('k_gal', h.body);
    if (a.front) { const [x, z, back] = FRONT[k]; add('k_front', h.body, x, 0, z, back ? Math.PI : 0); }
    if (l) { const p = add('k_post', B, -12.4, 0, -7.1), m = add('k_m_' + k, B, -13.3, 3.2, -7.1); m.scale.setScalar(.7); p.sign = m; }
    if (SIGN[kind]) { const [x, y] = SIGN[kind], m = add('k_m_' + k, T, x, y, 0, Math.PI / 2); m.scale.setScalar(1.7); }
    if (s.k) add('k_plaque', B, -12.5, 0, 6.9, -Math.PI / 2);
    h.scaf = add('k_scaf', B); h.scaf.visible = false; h.lift0 = .02;
  };
  return {
    SH, top: k => SH[k]?.top,
    tick() {
      for (const k of SHOPS) {
        const h = SH[k], s = shop(k); h.body.visible = !!s; if (!s) continue;
        /* a grander building may not have been fetched yet, so it's drawn as the old one until it has */ let l = look(k); if (!geo['k_wall' + l] && l != 1) l = 1;
        const key = l + JSON.stringify(s.a) + s.k + !!geo.k_gal; if (key != h.key) { h.key = key; build(h, l, s); }
        const o = going(k); h.scaf.visible = o?.to != null && o.t > 3;
        /* the painter's new colour comes on as they go round */ tint.set(COATS[s.c].c).lerp(SOOT, s.d * .62); if (s.on > 0) tint.lerp(new THREE.Color(COATS[s.w ?? s.c].c), s.on);
        h.own.coat.color.copy(tint); h.own.roofing.color.copy(tint).multiplyScalar(1.12);
      }
    } };
}
