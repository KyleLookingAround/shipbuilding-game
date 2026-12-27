/* Makes a game repeatable. Import this before anything from src/. SEED=123 plays game 123 again, exactly; without it a new number is picked. Failures print the number */
export const seed = +(process.env.SEED || (Date.now() ^ process.pid * 7919) >>> 0); let a = seed;
Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
