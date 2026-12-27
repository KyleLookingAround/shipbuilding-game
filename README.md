# Slipway

An idle game about running a shipyard. You start alone in a shed, building a rowing boat badly. You end with a yard that launches liners while you are away.

Everyone you see is doing a real job: walking to the store, carrying parts, finding someone else's mistake and going to tell them about it. The whole window is the yard, and you buy things by tapping them on the map.

## Run it

There is no build step.

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Everything it needs is in the repo.

After any change, run `node tools/offline.mjs` before you commit. It lists the files that phones keep for playing without a signal, and `test/check.mjs` fails if the list is behind.

To put it online with GitHub Pages: Settings, Pages, "Deploy from a branch", `main`, `/ (root)`.

## Test it

```
node test/check.mjs          # content fits together, saves survive
node test/bot.mjs 2          # plays two hours and prints the pacing
node test/ashore.mjs         # does moving work off the ship still pay?
python3 test/shot.py late    # pictures of a late-game yard, in shots/
python3 test/keep.py         # copies, damaged saves, no signal, updates
```

## Read next

- [docs/design.md](docs/design.md): what the game is and why
- [docs/expanding.md](docs/expanding.md): how to add ships, trades, changes, buildings, systems and map
- [docs/roadmap.md](docs/roadmap.md): what comes next, and the evidence for it
- [docs/handover.md](docs/handover.md): where things stand and what to do next

## Credits

The shape of the river, the town and the hills comes from Birkenhead. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the ODbL. Heights are from the public Terrain Tiles set. The yard and its town are invented.

The coasts on the sea chart are from [Natural Earth](https://www.naturalearthdata.com), which is in the public domain.

The sky is [Immenstadter Horn](https://polyhaven.com/a/immenstadter_horn) from Poly Haven and the grass starts from Grass001 by [ambientCG](https://ambientcg.com). Both are CC0.

[three.js](https://threejs.org) draws the picture (MIT licence, in `lib/three`). The lettering is [Big Shoulders Stencil](https://github.com/xotypeco/big_shoulders), [Barlow](https://github.com/jpt/barlow) and [Literata](https://github.com/googlefonts/literata), all under the SIL Open Font License (in `lib/fonts`).

Ships, buildings, people and all other textures were made for this game with Blender and Python. See `tools/`.
