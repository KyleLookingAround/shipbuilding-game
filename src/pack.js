/* Reads the models that tools/pack.py packs. No drawing here, so it runs in Node too. */
export function unpack(buf) {
  const v = new DataView(buf), n = v.getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), B = new Uint8Array(buf, 4 + n), all = Object.values(H.m).flat(), NV = all.reduce((a, o) => a + o[1], 0), NI = all.reduce((a, o) => a + o[2], 0), out = {}, zz = u => (u >>> 1) ^ -(u & 1);
  const A = 6 * NV, N = A + NV, C = N + 3 * NV, I = C + 3 * NV; let at = 0, ia = 0;
  for (const k in H.m) out[k] = H.m[k].map(([m, nv, ni, ...o]) => {
    const p = new Float32Array(nv * 3), t = new Float32Array(nv * 2), no = new Int8Array(nv * 3), c = new Uint8Array(nv * 3), i = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni);
    for (let j = 0; j < 3; j++) { const lo = 2 * j * NV + at, hi = lo + NV, nn = N + j * NV + at, cc = C + j * NV + at; let q = 0, a = 0, b = 0; for (let e = 0; e < nv; e++) { q = (q + zz(B[lo + e] | B[hi + e] << 8)) & 65535; p[e * 3 + j] = q * o[3 + j] + o[j]; no[e * 3 + j] = a += zz(B[nn + e]); c[e * 3 + j] = b += zz(B[cc + e]); } }
    for (let e = 0; e < nv; e++) { const ax = B[A + at + e]; t[e * 2] = ax ? p[e * 3] : -p[e * 3 + 2]; t[e * 2 + 1] = ax == 2 ? -p[e * 3 + 2] : p[e * 3 + 1]; }
    for (let e = 0, q = 0; e < ni; e++) i[e] = q += zz(B[I + ia + e] | B[I + NI + ia + e] << 8 | B[I + 2 * NI + ia + e] << 16);
    at += nv; ia += ni; return { m, p, t, n: no, c, i }; });
  return { ships: H.ships, geo: out }; }
