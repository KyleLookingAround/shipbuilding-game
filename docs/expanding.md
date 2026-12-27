# Expanding the game

Run `node test/check.mjs all` after each change. It catches most mismatches between content, layout and models.

First, the rule: nothing earns by itself. Before adding a place, decide what it makes, uses, carries or attracts, and what the player will see.

## Only `src/content.js`

| To add | Do this |
|---|---|
| A change to pick (`CARDS`) | Add an entry. `w` is the waste it cuts, `need` hides it until a trade exists, `book` waits for the book, `age` for an age, `many` lets it be picked again. Then use `has('id')` or `lv('id')` in `core.js` where it takes effect. |
| A kind of owner (`TRAITS`) | Add an entry with `pay` and `due`. Anything stranger needs a line in `core.js`. |
| A problem between trades (`LINKS`) | `a` finds it, `b` puts it right, `s` is what each says, `p` is how likely it is. Its procedure appears by itself. With an `age` it only turns up on ships of that age or later, and the yard’s good habits don’t help until people have met it a few times. |
| A perk for new yards (`PERKS`) | Add an entry, then use `perk('id')` in `core.js`. |
| Room to extend a works (`more` in `PLACES`) | Name, price, age and text. It doubles the speed and holds half as much again. Model the extra buildings as `ex_<place>` in `tools/harbour.py`, in the same coordinates as `pl_<place>`. |
| A place that only makes sense with a trade (`with` in `PLACES`) | `with: 'trial'` hides it until the yard has that workshop. What it does goes in a plug-in like `before.js`, and it says how it's getting on through `hooks.status`. |
| An age (`AGES`) | Append one, give it a name at the top of the file (`FAR = 4`), then give ships, places, cards, roads and at least three problems its `age`, and each part of `TRUE` its millimetres. Use the name everywhere, never the number. `fleet` asks for ships of your own at sea before it opens. Putting one in the middle needs a migration: see number 6 in `core.js`. `names` renames workshops from then on. |

## A new thing to make, and somewhere to make it

Say a sail loft, making sails.

1. `GOODS`: add `sail: { n: 'Sails', share: .04 }`. `share` is what a merchant charges for one ship's worth, as part of the ship's price.
2. `PLACES`: add `sails: { n: 'Sail loft', cost, side: 1, makes: 'sail', sec: 9, cap: 10, cart: 1, d }`. Add `eats: ['cloth']` if it uses something.
3. `CHAIN`: add `sail`, saying which place makes it, which ships need it and where it sits on the chart.
4. `layout.js`: a spot in `sites`, a road that reaches it if there isn't one, a `stops` entry for it and for `yard:sail`, and `piles` for `sails:sail` and `yard:sail`.
5. `goods.js`: say which step uses it, in `useOf` and `BY`, and list it in `wants`.
6. `tools/harbour.py`: a `pl_sails` model and a `u_sail` model of one of them. Add its stacking size to `FIT` in `life.js`.
7. `tools/pictures.py`: add `sails` to the list, then re-run it.

The carts, merchants, piles, prices, chart and panels then work by themselves.

## A new ship

1. Add it to `SHIPS` with a short `id`. Code finds ships by `AT.<id>`, never by number. `bl` is the number of sections, `need` the trades, `L`, `B` and `H` the size in metres. The last ship in the list is the one that grows without limit.
2. Saves store ships by position, so inserting one in the middle needs a migration. `moreShips()` in `core.js` shifts everything that holds a ship's place. Adding to the end does not, but it moves the endless sizes on to the new ship.
3. Model it in `tools/ships.py`, at the same place in the list, with the same number of sections and length. Give it the next free `art` number and draw it in `later()` under that number, so the other ships don't change. Then run `python3 tools/models.py`.

## A new trade

1. Add it to `TRADES`, and to `SPOT` as `[side, tier]`. Side says which way it faces, tier when its plot shows. Place it in `layout.js` under `rooms` (x, z, turn) and `doors` (the street corner it opens on to).
2. For a trade, add it to `NEXT` in the order it is offered, to the `need` of ships that use it, and to `plan()` in `core.js` so it has a step. If it can work on the ground, add it to `ASHORE`.
3. Give it walls in `tools/models.py` (`SKIN`, `TINT`, and what's inside) and a roof of its own in `tools/roofs.py`.

## A whole new system

Things like weather, research, rival yards or a crew's mood should live in their own file and plug in:

```js
// src/weather.js
import { systems, S } from './core.js';
systems.push({
  id: 'weather',
  fresh: () => ({ wind: 0 }),
  step(dt, me) { me.wind += (Math.random() - .5) * dt; } });
```

`goods.js` is the big example. Import yours in `ui.js` before a save is loaded. Its state is kept in `S.sys.weather` and saved for you, and old saves get `fresh()`. `world.js` can read it to draw something, such as rain.

## A bigger map

`tools/map_trace.py` turns `tools/map/mosaic.png` into `assets/place.json` and `assets/tex/land.jpg`. One unit is a metre, +x runs along the shore and +z inland.

- **More yard:** the ground, quays, creek, streets and walking routes all come from `src/layout.js`. Change them there. If you change `land` or `clear`, re-run `map_trace.py`.
- **More streets:** add to `roads` for carts and `nodes` and `edges` for people. A road joins any other road its end touches.
- **More slipways or a second yard:** ship positions come from `berth()` in `core.js`. Two ships are handled now: the one being built and the one in dry dock.
- **More town or river:** use a larger mosaic. Water, buildings, woods and roads are found by their map colours, so keep the same map style, and keep the OpenStreetMap credit.
- **Another place altogether:** make a second `place.json` and choose between them when the world is made. The yard itself does not depend on the town around it.

## Saves

The save is `G.S` as JSON, under `slipway-6` in the browser. New fields added to `fresh()` are filled in for old saves by `upgrade()`. If a field changes meaning, raise `VERSION` and add to `migrations`:

```js
migrations = { 7: s => { moreShips(s, 4, 1, 0); s.v = 8; } };
```

Keep the storage key the same, or everyone's yard disappears.
