/* People: how they stand, walk, carry, talk and work. Reads the agents in core.js and never changes what they do.
   Everyone is drawn as instances of a few jointed parts. A pose is a list of angles: for limbs, positive swings forward. */
import { FAR } from './content.js';
const PS = 1.25, MAX = 150, HIP = .86, THIGH = .42, SHIN = .44, ELBOW = .3;
/* the numbers in a pose */
const LEAN = 0, TWIST = 1, NOD = 2, TURN = 3, HL = 4, KL = 5, HR = 6, KR = 7, SL = 8, EL = 9, SR = 10, ER = 11, OUT = 12, IN = 13, ROLL = 14, N = 15;
const sin = Math.sin, cos = Math.cos, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

/* what each trade's work looks like: P is the pose to fill in, t is seconds, id tells people apart */
const kneel = P => { P[HL] = 1.4; P[KL] = -1.4; P[HR] = -.05; P[KR] = -1.5; }, brace = P => { P[HL] = .32; P[KL] = -.3; P[HR] = -.26; P[KR] = -.1; };
const hammer = (P, t, id) => { const f = (t * 1.5 + id * .37) % 1, up = f < .62 ? ease(f / .62) : 1 - ease((f - .62) / .14); P[LEAN] = .34 - up * .16; P[TWIST] = -up * .25; P[SR] = .75 + up * 1.45; P[ER] = .35 + up * 1.25; P[SL] = .85; P[EL] = .55; P[NOD] = .2; id % 3 ? brace(P) : kneel(P); };
const spanner = (P, t, id) => { const s = sin(t * 3.4 + id), c = cos(t * 3.4 + id); P[LEAN] = .42 + s * .06; P[SR] = .95 + s * .4; P[ER] = .55 + c * .35; P[SL] = .8 + s * .15; P[EL] = .7; P[TWIST] = s * .14; P[NOD] = .15; id % 4 ? brace(P) : kneel(P); };
const WORK = {
  /* sat at the oars: reach forward, then lean back and pull */
  row: (P, t, id) => { const s = sin(t * 2.6), c = cos(t * 2.6); P[HL] = P[HR] = 1.45; P[KL] = P[KR] = -1.1 + s * .15; P[LEAN] = .12 + s * .34; P[SL] = P[SR] = 1.05 + s * .3; P[EL] = P[ER] = .75 - s * .6; P[OUT] = .12; P[NOD] = -.05 - s * .1; P[IN] = .1 + c * .05; },
  draw: (P, t, id) => { P[LEAN] = .34; P[NOD] = .3; P[TURN] = sin(t * .7 + id) * .18; P[SR] = .85 + sin(t * 2.3 + id) * .12; P[ER] = .75 + sin(t * 5 + id) * .1; P[SL] = .75; P[EL] = .8; P[IN] = .25 + sin(t * 1.4 + id) * .2; },
  cut: (P, t, id) => { const s = sin(t * 6.2 + id); P[LEAN] = .42 + s * .07; P[TWIST] = s * .12; P[SR] = .75 + s * .5; P[ER] = .95 - s * .6; P[SL] = .85; P[EL] = .45; P[NOD] = .2; brace(P); },
  /* on one knee, drawing a long curve on the floor */
  chalk: (P, t, id) => { const s = sin(t * 1.6 + id); kneel(P); P[LEAN] = .85 + s * .08; P[NOD] = .1; P[SR] = 1.25 + s * .55; P[ER] = .25; P[TWIST] = s * .3; P[SL] = 1.05; P[EL] = .1; },
  build: hammer, fit: spanner,
  wire: (P, t, id) => { const s = sin(t * 3.6 + id); P[LEAN] = .1 - s * .04; P[SL] = 1.25 + s * .55; P[EL] = .75 - s * .6; P[SR] = 1.25 - s * .55; P[ER] = .75 + s * .6; P[TWIST] = s * .16; P[IN] = .2; brace(P); },
  paint: (P, t, id) => { const s = sin(t * 2.5 + id); P[SR] = 1.55 + s * .75; P[ER] = .35 - s * .2; P[SL] = .1; P[EL] = 1.35; P[NOD] = -.1 - s * .22; P[LEAN] = .06 - s * .05; P[TWIST] = sin(t * .5 + id) * .3; P[ROLL] = sin(t * .5 + id) * .04; },
  check: (P, t, id) => { const look = sin(t * .8 + id) > .1; P[SL] = .5; P[EL] = 1.3; P[IN] = .3; P[SR] = look ? .4 : .7; P[ER] = look ? .5 : 1.25 + sin(t * 9) * .06; P[NOD] = look ? -.35 : .4; P[TURN] = look ? sin(t * .5 + id) * .7 : 0; } };

/* fills in the pose for one person and says which kind it was, so a change of kind can be blended */
function pose(P, a, { t, sp, calm, cheer, ph }) {
  P.fill(0); const id = a.id;
  if (cheer) { const s = sin(t * 9 + id); P[SL] = 2.7 + s * .25; P[SR] = id % 3 ? 2.7 - s * .25 : .2; P[EL] = P[ER] = .3; P[OUT] = .3; P[NOD] = -.25; return 'cheer'; }
  /* guiding the crane: one arm up, the other waving it on */
  if (a.wave) { const s = sin(t * 5 + id); P[SR] = 2.7; P[ER] = .25 + s * .35; P[SL] = 1.5 + s * .35; P[EL] = .3; P[OUT] = .25; P[NOD] = -.35; P[TURN] = sin(t * .9 + id) * .3; return 'wave'; }
  if (a.work) { (WORK[a.t] || spanner)(P, t, id); return 'work' + a.t; }
  const mv = clamp(sp / 2.5, 0, 1), hold = !!a.carry;
  if (mv > .15) { const run = clamp((sp - 5) / 7, 0, 1), A = calm ? 0 : stride(sp) * mv, s = sin(ph), c = cos(ph), k = (.55 + run * .75) * mv * !calm; P[HL] = A * s; P[HR] = -A * s; P[KL] = -.1 - k * Math.max(0, c); P[KR] = -.1 - k * Math.max(0, -c); P[HL] += k * .25 * Math.max(0, c); P[HR] += k * .25 * Math.max(0, -c);
    P[LEAN] = .05 + run * .2; P[TWIST] = s * .12 * mv; P[TURN] = -P[TWIST]; P[ROLL] = c * .025 * mv; P[SL] = -A * s * .85; P[SR] = A * s * .85; P[EL] = P[ER] = .25 + run * 1.1; P[OUT] = .06;
    /* pulling on a rope, or pushing from behind */ if (a.pull) { P[LEAN] = a.pull > 0 ? .4 : .46; P[SL] = P[SR] = a.pull > 0 ? .9 : 1.35; P[EL] = P[ER] = a.pull > 0 ? .55 : .2; P[OUT] = 0; P[TWIST] *= .3; return a.pull > 0 ? 'pull' : 'push'; }
    if (hold) { P[SL] = P[SR] = .72; P[EL] = P[ER] = .88; P[LEAN] = -.05; P[TWIST] *= .4; P[OUT] = 0; } else if (a.cup) { P[SR] = .4; P[ER] = 1.35; } return hold ? 'haul' : 'walk'; }
  /* sat at a table, with something to drink */
  if (a.sit) { const b = sin(t * 1.7 + id), sip = ease(sin(t * .8 + id * 1.7) * 4 - 2.4), talk = a.hold > .4 && a.say; P[HL] = P[HR] = 1.5; P[KL] = P[KR] = -1.5; P[LEAN] = .16 + b * .02; P[TURN] = sin(t * .5 + id * 1.3) * .5; P[SR] = .7 + sip * .35; P[ER] = .8 + sip * 1.3; P[IN] = .2 + sip * .1; P[NOD] = .08 - sip * .3; P[SL] = talk ? .6 + sin(t * 4.5 + id) * .25 : .65; P[EL] = talk ? 1.1 + sin(t * 6 + id) * .35 : .9; return 'sit'; }
  /* standing: breathe, shift weight, look around */
  const b = sin(t * 1.7 + id), w = sin(t * .45 + id * 2.1); P[LEAN] = .015 * b; P[ROLL] = w * .03; P[KL] = -Math.max(0, w) * .22; P[HL] = -P[KL] * .5; P[KR] = -Math.max(0, -w) * .22; P[HR] = -P[KR] * .5; P[TURN] = sin(t * .6 + id * 1.3) * .45; P[OUT] = .07; P[EL] = P[ER] = .15;
  if (hold) { P[SL] = P[SR] = .72; P[EL] = P[ER] = .88; P[OUT] = 0; P[LEAN] -= .05; return 'haul'; }
  if (a.hold > 0 && a.why == 'hunt') { P[LEAN] = .62 + b * .05; P[NOD] = .25; P[TURN] = sin(t * 2.1 + id) * .6; P[TWIST] = sin(t * 1.3 + id) * .3; P[HL] = P[HR] = .45; P[KL] = P[KR] = -.7; P[SL] = .75 + sin(t * 4 + id) * .3; P[SR] = .75 - sin(t * 4 + id) * .3; P[EL] = P[ER] = .5; return 'hunt'; }
  const talk = (a.hold > .4 || a.chat) && a.say; if (a.cup) { const sip = ease(sin(t * .9 + id) * 4 - 2.6); P[SR] = .35 + sip * .55; P[ER] = 1.45 + sip * .75; P[IN] = sip * .3; P[NOD] = -sip * .25; if (talk) { P[SL] = .5 + sin(t * 4.5 + id) * .25; P[EL] = 1.1 + sin(t * 6 + id) * .35; } return 'cup'; }
  if (talk) { P[SL] = .4 + sin(t * 3.7 + id) * .3; P[EL] = 1 + sin(t * 5.3 + id) * .4; P[SR] = .4 + sin(t * 4.3 + id * 2) * .3; P[ER] = 1 + sin(t * 4.9 + id) * .4; P[OUT] = .16; P[NOD] = sin(t * 5 + id) * .09; P[TURN] *= .3; return 'talk'; }
  if (id % 3 == 0) { P[SL] = P[SR] = -.45; P[EL] = P[ER] = 1.15; P[OUT] = .55; P[IN] = .75; } else if (id % 3 == 1) { P[SL] = .45; P[SR] = .5; P[EL] = 1.35; P[ER] = 1.2; P[IN] = 1; }
  return 'stand'; }
/* how far the leg swings at a given speed, and how fast the legs must go so that feet do not slide */
const stride = sp => clamp(.34 + sp * .045, .34, .82), cadence = (sp, big) => Math.min(17, sp * Math.PI / (2 * HIP * PS * big * sin(stride(sp))));

export function people({ THREE, geo, mat, scene, mergeGeometries, calm }) {
  /* cut a limb into upper and lower at the joint, and round the joint off with a ball so it can bend */
  const ball = (g, r, z, c) => { const s = new THREE.IcosahedronGeometry(r, 1), n = s.attributes.position.count, q = new THREE.BufferGeometry(), nm = new Int8Array(n * 3), cl = new Uint8Array(n * 3); for (let i = 0; i < n * 3; i++) { nm[i] = s.attributes.position.array[i] / r * 127; cl[i] = c[i % 3]; } q.setAttribute('position', s.attributes.position.clone().applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, z))); q.setAttribute('uv', s.attributes.uv); q.setAttribute('normal', new THREE.BufferAttribute(nm, 3, true)); q.setAttribute('color', new THREE.BufferAttribute(cl, 3, true)); q.setIndex([...Array(n).keys()]); return mergeGeometries([g, q]); };
  const cutAt = (k, y, r, z) => { const up = [], lo = []; for (const { g, m } of geo[k]) { const p = g.attributes.position, I = g.index.array, A = [], B = []; for (let i = 0; i < I.length; i += 3) (p.getY(I[i]) + p.getY(I[i + 1]) + p.getY(I[i + 2]) > 3 * (y - .001) ? A : B).push(I[i], I[i + 1], I[i + 2]); const half = (J, dy) => { const q = g.clone(); q.setIndex(J); q.translate(0, dy, 0); return q; }; if (A.length) up.push({ g: half(A, 0), m }); if (B.length) { const c = g.attributes.color.array, i = B[0] * 3, q = half(B, -y); lo.push({ g: m == 'hand' ? q : ball(q, r, z, [c[i], c[i + 1], c[i + 2]]), m }); } } return [up, lo]; };
  const [thigh, shin] = cutAt('p_leg', -THIGH, .067, 0), [upper, fore] = cutAt('p_arm', -ELBOW, .046, 0);
  const inst = (A, n, tint) => A.map(({ g, m }) => { const I = new THREE.InstancedMesh(g, mat[m], n); I.name = 'people'; I.tint = tint && ['cloth', 'skin', 'hat', 'hand'].includes(m) ? m : ''; if (I.tint) I.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); I.castShadow = true; I.frustumCulled = false; I.count = 0; scene.add(I); return I; });
  const B = { torso: inst(geo.p_torso, MAX, 1), head: inst(geo.p_head, MAX, 1), hat: inst(geo.p_hat, MAX, 1), thigh: inst(thigh, MAX * 2, 1), shin: inst(shin, MAX * 2, 1), upper: inst(upper, MAX * 2, 1), fore: inst(fore, MAX * 2, 1) }, PAIR = new Set(['thigh', 'shin', 'upper', 'fore']);
  const items = {}; for (const k of ['plan', 'plate', 'plank', 'pipe', 'reel', 'tin', 'clip', 'bad', 'box', 'valve', 'lamp', 'brush', 'bed', 'door', 'mould', 'frame']) items[k] = inst(geo['i_' + k], 50, 0);
  const COATS = ['#8c3b4a', '#3c5c7a', '#b98a3c', '#4d6b4a', '#7a5a86', '#c9c2b0'], CC = { you: '#2aa3ad', man: '#e06a2c', draw: '#7a66a0', cut: '#8a6a48', build: '#c08a2e', fit: '#46699a', wire: '#6a9a44', paint: '#e8ece9', check: '#40525a', trial: '#23467a', owner: '#4a2c38', keeper: '#8a5a34', loft: '#5f7f86', rig: '#c2502c', crew: '#2c4a72', sign: '#d8cdb4', cast: '#7c4630', stage: '#6d7a45', stamp: '#4c4038', tea: '#c98a86', iron: '#8a6b3a', grease: '#7d6a52', hose: '#4f7a86', buyer: '#35506a', merchant: '#6a5a86', stock: '#7a6f3c', smith: '#5a4038' }, CAP = ['#4a4238', '#5b5446', '#38404a', '#6a5238'], CC3 = { you: '#2aa3ad', man: '#ff7a3c', draw: '#b9a6e8', cut: '#e8c9a0', build: '#ffd070', fit: '#9cc2f0', wire: '#b4e08c', paint: '#ffffff', check: '#a8c4cc', trial: '#7fa2e0', owner: '#6a3c50', keeper: '#c98a50', loft: '#9cc8d0', rig: '#ff8a5c', crew: '#5c86c8', sign: '#f0e6cc', cast: '#d98a5c', stage: '#b9cc7c', stamp: '#8a7a6a', tea: '#f0b4ac', iron: '#e0b060', grease: '#c8ac80', hose: '#8cc4d0', buyer: '#7a9cc0', merchant: '#a898d0', stock: '#c8b868', smith: '#b8806c' }, SK = ['#e6b48c', '#b07a4e', '#6e452c', '#d49c70'], made = {}, C = h => made[h] ??= new THREE.Color(h);
  const coat = (a, age) => a.role == 'guest' ? COATS[a.id % 6] : a.bot ? '#e9f2f6' : (age >= FAR ? CC3 : CC)[a.role] || '#8a6a48', skin = a => a.bot ? '#8fd8ea' : SK[a.look % 4], hat = (a, age) => a.role == 'guest' ? COATS[a.id % 5 + 1] : a.bot ? '#dfe9ee' : a.role == 'owner' || a.role == 'stamp' || a.role == 'merchant' ? '#17181a' : a.role == 'buyer' ? '#5a4a34' : a.role == 'tea' ? '#f3ede0' : a.role == 'keeper' ? '#3c4a44' : a.role == 'crew' ? '#f0ece0' : a.role == 'cast' || a.role == 'smith' ? '#4a3a30' : a.role == 'rig' ? '#e8c23c' : age == 0 && a.role != 'you' && a.role != 'man' ? CAP[a.look % 4] : a.role == 'you' || a.role == 'trial' ? '#f6f6f2' : a.role == 'man' ? '#e06a2c' : a.role == 'paint' ? '#c23a22' : '#e0a92c';
  const D = new THREE.Object3D(), V = new THREE.Vector3(), root = new THREE.Matrix4(), body = new THREE.Matrix4(), limb = new THREE.Matrix4(), low = new THREE.Matrix4(), T = new Float32Array(N), ONE = new THREE.Vector3(1, 1, 1);
  const at = (out, par, x, y, z, rx, ry = 0, rz = 0) => { D.position.set(x, y, z); D.rotation.set(rx, ry, rz); D.scale.copy(ONE); D.updateMatrix(); return out.multiplyMatrices(par, D.matrix); }, set = (k, i, m, cl, sk, ht) => { for (const I of B[k]) { I.setMatrixAt(i, m); if (I.tint) I.setColorAt(i, I.tint == 'cloth' ? cl : I.tint == 'hat' ? ht : sk); } };
  /* draw everyone. Gives back the people striking sparks */
  function draw(all, dt, now, { S, dist, job }) {
    const big = 1.12 + clamp((dist - 45) / 190, 0, 1) * .75, use = {}, weld = [], t = calm ? 0 : now / 1000; let n = 0;
    for (const a of all) { if (n >= MAX) break; a.v ??= new THREE.Vector3(a.x, a.h, a.z); a.r ??= 0; const px = a.v.x, pz = a.v.z; a.v.lerp(V.set(a.x, a.h + .03, a.z), a.out ? 1 : Math.min(1, dt * 10)); /* someone aboard a moving ship stands still on her deck */ const dx = a.out ? 0 : a.v.x - px, dz = a.out ? 0 : a.v.z - pz, sp = Math.min(14, Math.hypot(dx, dz) / dt); a.sp = (a.sp ?? sp) + (sp - (a.sp ?? sp)) * Math.min(1, dt * 9);
      let want = a.r; if (sp > .5) want = Math.atan2(-dx, -dz); else if (a.work && !a.out) want = 0; else if (a.sit || a.out) want = a.face; const dr = ((want - a.r + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; a.r += dr * Math.min(1, dt * 9); a.ph = (a.ph ?? a.id) + dt * cadence(a.sp, big);
      const cheer = job?.gone != null && a.st > 0, kind = pose(T, a, { t, sp: a.sp, calm, cheer, ph: a.ph }); if (!a.P) { a.P = Float32Array.from(T); a.kind = kind; a.kt = 1; } if (kind != a.kind) { a.kind = kind; a.kt = 0; } a.kt += dt / .35; const k = a.kt >= 1 ? 1 : 1 - Math.exp(-dt * 9) * (1 - a.kt), P = a.P; for (let i = 0; i < N; i++) P[i] += (T[i] - P[i]) * k;
      /* the lower foot stays on the ground, however the knees are bent */
      const hip = Math.max(THIGH * cos(P[HL]) + SHIN * cos(P[HL] + P[KL]), THIGH * cos(P[HR]) + SHIN * cos(P[HR] + P[KR])), hop = cheer && !calm ? Math.abs(sin(now / 140 + a.id)) * .35 : 0;
      D.position.copy(a.v); D.position.y += hop; D.rotation.set(0, a.r, 0); D.scale.setScalar(PS * big); D.updateMatrix(); root.copy(D.matrix); const cl = C(coat(a, S.age)), sk = C(skin(a)), ht = C(hat(a, S.age));
      at(body, root, 0, hip, 0, -P[LEAN], P[TWIST], P[ROLL]); set('torso', n, body, cl, sk, ht); at(limb, body, 0, .62, 0, P[LEAN] * .5 - P[NOD], P[TURN]); set('head', n, limb, cl, sk, ht); set('hat', n, limb, cl, sk, ht);
      for (const s of [0, 1]) { const x = s ? 1 : -1, i = n * 2 + s; at(limb, root, x * .1, hip, 0, P[HL + s * 2]); set('thigh', i, limb, cl, sk, ht); at(low, limb, 0, -THIGH, 0, P[KL + s * 2]); set('shin', i, low, cl, sk, ht); at(limb, body, x * .25, .52, 0, P[SL + s * 2] + P[LEAN], 0, x * P[OUT]); set('upper', i, limb, cl, sk, ht); at(low, limb, 0, -ELBOW, 0, P[EL + s * 2], 0, -x * P[IN]); set('fore', i, low, cl, sk, ht); }
      if (a.carry && !a.work) { const k = a.carry == 'plate' && (a.j?.ship ?? 0) < 2 ? 'plank' : a.carry, A = items[k], u = use[k] || 0; if (A && u < 50) { at(low, body, 0, .3, -.6, P[LEAN] + (['plan', 'clip', 'bad'].includes(k) ? .5 : 0)); for (const I of A) I.setMatrixAt(u, low); use[k] = u + 1; } }
      if (a.work && ['fit', 'cut', 'build'].includes(a.t) && a.j?.ship > 1) weld.push(a); n++; }
    const done = (I, c) => { I.count = c; I.visible = c > 0; I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true; }; for (const k in B) for (const I of B[k]) done(I, PAIR.has(k) ? n * 2 : n); for (const k in items) for (const I of items[k]) done(I, use[k] || 0); return weld; }
  return { draw };
}
