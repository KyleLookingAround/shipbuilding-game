/* Keeping the yard safe: the save itself, copies in files, and the yard you had before. Reading a copy needs no page, so test/check.mjs tries it. */
import * as G from './core.js'; import { found, here, rejoin, settle } from './rivers.js';
export const KEY = 'slipway-6', BEFORE = KEY + '-before', LOST = KEY + '-lost';
export const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
/* a yard from its text: { s } if it opens, { why } if it doesn't */
export function read(text) { const no = { why: 'That file isn’t a Slipway yard.' }; let s; try { s = JSON.parse(text); } catch { return no; }
  if (!s || typeof s != 'object' || !(s.v > 0) || !Array.isArray(s.built) || !s.st || typeof s.st != 'object') return no;
  delete s.kept; if (s.v > G.VERSION) return { why: 'That yard is from a newer version of the game. Close the game, open it again, then try once more.' };
  try { s = G.upgrade(s); } catch (e) { console.error(e); s = null; } return s ? { s } : { why: 'That yard is too old to open, or it’s damaged.' }; }
/* the yards you aren't at, each under a name of its own */
const spot = k => KEY + '-at-' + k, away = () => Object.fromEntries(Object.keys(G.RIVERS).map(k => [k, get(spot(k))]).filter(e => e[1])), clear = () => { for (const k in G.RIVERS) put(spot(k), null); }; export const forget = clear;
/* a yard and all your others in one piece of text, and taking it apart again */
export const whole = text => { const K = away(); return Object.keys(K).length && text ? text.replace(/}\s*$/, ',"kept":' + JSON.stringify(K) + '}') : text; };
const apart = text => { let s; try { s = JSON.parse(text); } catch { return { text, K: {} }; } const K = s.kept || {}; delete s.kept; return { text: JSON.stringify(s), K }; };
const lay = K => { clear(); return Object.entries(K).every(([k, t]) => !(k in G.RIVERS) || typeof t != 'string' || put(spot(k), t)); };
/* swap the saved yards for others and keep the old ones, so it can be undone. The page is loaded again afterwards */
export function swap(text) { const now = get(KEY), was = away(), { text: t, K } = apart(text); if (now != null && !put(BEFORE, whole(now))) return false; if (lay(K) && put(KEY, t)) return true; lay(was); if (now != null) put(KEY, now); return false; }
/* go to the yard on another river, or start one there. The one you're leaving is written down first, and if there's no room for both nothing changes */
export function travel(k) { const from = here(), old = get(spot(k)); if (k == from || !(k in G.RIVERS)) return ''; let s = null; if (old) { s = read(old).s; if (!s) return 'That yard won’t open. It’s still there, and nothing has changed.'; }
  const next = old ? rejoin(s) : found(k), got = G.S.got; next.at = Date.now(); settle(); G.S.at = Date.now(); if (put(spot(from), JSON.stringify(G.S)) && put(KEY, JSON.stringify(next))) { put(spot(k), null); return null; } put(spot(from), null); G.S.got = got; put(KEY, JSON.stringify(G.S)); return 'There’s no room in this browser for another yard. Nothing has changed.'; }
export const name = (d = new Date()) => `slipway ${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' }).toLowerCase()} ${d.getFullYear()} ${String(d.getHours()).padStart(2, 0)}${String(d.getMinutes()).padStart(2, 0)}.txt`;
const file = text => new File([text], name(), { type: 'text/plain' });
export const canSend = () => { try { return !!navigator.canShare?.({ files: [file('x')] }); } catch { return false; } };
export const send = text => navigator.share({ files: [file(text)], title: 'My Slipway yard' }).then(() => true, () => false);
export function download(text) { const a = document.createElement('a'); a.href = URL.createObjectURL(file(text)); a.download = name(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
export const choose = () => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.onchange = () => i.files[0] ? i.files[0].text().then(ok, () => ok('')) : ok(null); i.oncancel = () => ok(null); i.click(); });
