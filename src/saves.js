/* Keeping the yard safe: the save itself, copies in files, and the yard you had before. Reading a copy needs no page, so test/check.mjs tries it. */
import * as G from './core.js';
export const KEY = 'slipway-6', BEFORE = KEY + '-before', LOST = KEY + '-lost';
export const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
/* a yard from its text: { s } if it opens, { why } if it doesn't */
export function read(text) { const no = { why: 'That file isn’t a Slipway yard.' }; let s; try { s = JSON.parse(text); } catch { return no; }
  if (!s || typeof s != 'object' || !(s.v > 0) || !Array.isArray(s.built) || !s.st || typeof s.st != 'object') return no;
  if (s.v > G.VERSION) return { why: 'That yard is from a newer version of the game. Close the game, open it again, then try once more.' };
  try { s = G.upgrade(s); } catch (e) { console.error(e); s = null; } return s ? { s } : { why: 'That yard is too old to open, or it’s damaged.' }; }
/* swap the saved yard for another and keep the old one, so it can be undone. The page is loaded again afterwards */
export function swap(text) { const now = get(KEY); return (now == null || put(BEFORE, now)) && put(KEY, text); }
export const name = (d = new Date()) => `slipway ${d.getDate()} ${d.toLocaleString('en-GB', { month: 'short' }).toLowerCase()} ${d.getFullYear()} ${String(d.getHours()).padStart(2, 0)}${String(d.getMinutes()).padStart(2, 0)}.txt`;
const file = text => new File([text], name(), { type: 'text/plain' });
export const canSend = () => { try { return !!navigator.canShare?.({ files: [file('x')] }); } catch { return false; } };
export const send = text => navigator.share({ files: [file(text)], title: 'My Slipway yard' }).then(() => true, () => false);
export function download(text) { const a = document.createElement('a'); a.href = URL.createObjectURL(file(text)); a.download = name(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
export const choose = () => new Promise(ok => { const i = document.createElement('input'); i.type = 'file'; i.onchange = () => i.files[0] ? i.files[0].text().then(ok, () => ok('')) : ok(null); i.oncancel = () => ok(null); i.click(); });
