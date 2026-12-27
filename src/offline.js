/* Playing without a signal. sw.js keeps every file of one version; tools/offline.mjs writes its list. A newer version loads by itself on the title screen, and waits to be asked once you're playing. */
export const net = { ready: false, newer: null, install: null };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); net.install = e; }); addEventListener('appinstalled', () => net.install = null);
const local = /^(localhost|127\.|\[::1)/.test(location.hostname) && !location.search.includes('offline'), box = local || !isSecureContext ? null : navigator.serviceWorker;
let going = false; const go = w => { going = true; w.postMessage('go'); };
export const update = () => net.newer && go(net.newer);
/* a browser that has played before asks straight away; a new one waits until the game has loaded, so nothing is fetched twice */
export const known = () => !!box?.controller;
export async function keep(playing, told) { if (!box) return; try { box.addEventListener('controllerchange', () => { if (going) location.reload(); });
    const had = known(), reg = await box.register('sw.js', { updateViaCache: 'none' }), found = w => { if (!had) return; if (playing()) { net.newer = w; told(); } else go(w); };
    if (reg.waiting) found(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state == 'installed') found(w); }); });
    /* the browser looks for a new version when it feels like it, so ask now, and then every hour */
    const look = () => reg.update().catch(() => {}); if (had) look(); setInterval(look, 36e5); await box.ready; net.ready = true; } catch (e) { console.warn('No offline copy:', e); } }
