# Slipway

An idle shipyard game: vanilla ES modules, three.js 0.170 from a CDN, no build step. Start with `docs/handover.md` for the current state and next steps, then `docs/design.md`.

## Where things are

- `src/content.js`: all data (ships, trades, problems, cards, buildings, prices). No logic. Most new content is an edit here only.
- `src/core.js`: the simulation, in metres and seconds. It never draws or touches the page, so it runs in Node.
- `src/world.js`: the 3D world. It reads the simulation and never changes it.
- `src/ui.js`: everything over the map, plus input, sound, saving and time away.
- `assets/`: generated. Edit `tools/` and re-run instead: `models.py` and `ships.py` (Blender, `pip install bpy`), `textures.py`, `map_trace.py`.

## Checks

Run `node test/check.mjs` after any change to `src/`. After changing numbers, also run `node test/bot.mjs 2` and `node test/ashore.mjs`. One bot run varies by 10 to 15 minutes, so compare several before trusting a difference. After changing visuals, run `python3 test/shot.py new` and `python3 test/shot.py late 1000 640` and look at the pictures.

In the browser, `SLIPWAY.G` is the simulation, `SLIPWAY.W3` the world and `SLIPWAY.show('chart')` opens a panel.

## Rules

- Ids in `content.js` are stored in saves. Add new ones; never rename or remove old ones.
- When the shape of a save changes, raise `VERSION` in `core.js` and add a migration.
- The game never stops to wait for the player. Every problem must eventually be handled by the yard itself.
- Everything must work at 390 px wide with a thumb.
- People do jobs by walking to them. Do not fake work with timers nobody can see.
- Text in the game is short and plain, in British English.
- Keep the OpenStreetMap credit in the game's More panel and the README.
- Downloaded assets must have a licence that allows a public repo. CC0 is best. Record each one in the README.
