# Handover

Written 26 December 2026, when the game moved into this repo.

## What works

- The full loop from rowing boat to endless liners, on a phone or a computer: hiring, sheds, tools, roads, cranes, railway, dry dock, contracts, changes, the book, kept ships, foremen, procedures, new yards.
- Saving, time away, old saves being brought up to date.
- Day and night, tide, launches, crane lifts, trains, river traffic, sound made in the browser.

## What was measured

| Check | Result |
|---|---|
| First liner (bot, playing well) | 63 to 84 minutes across runs |
| Six hours of bot play | 74 ships, liner size 11, no jams |
| Building ashore | 31% to 39% faster than all on the ship, same yard |
| Late yard | 250 to 340 draw calls, about 460,000 triangles |

## Not checked

- **Any real phone.** Everything was drawn in software. Frame rate, heat and loading time are unknown. The download is about 8 MB, mostly `models.json`.
- **Whether it is fun.** A bot cannot say. Watch the first ten minutes most of all.
- **Safari.** Only Chrome was used.
- **The far end.** Nothing past six hours in one yard, and little play after moving to a new one.

## Next, in order

1. Play it on a phone and fix what is slow or fiddly.
2. **Better people.** They are simple figures with simple movement. The free Quaternius Universal Animation Library (CC0) has walking, carrying and working movements. There can be about 80 people, so bake the movements into a texture or a set of poses and keep drawing them as instances.
3. **Smaller download.** Turn `models.json` into compressed glTF with glTF Transform.
4. **Better surfaces.** Poly Haven textures (CC0) for brick, slate and cobbles, and one of its skies for light.
5. **Recorded sound.** Rivets, steam, gulls and horns from Freesound. Check each clip's licence.
6. **More to find after three hours.** Later play is mostly bigger numbers. Weather, a second slipway, special orders and a marketing-to-sales chart for winning contracts were all talked about.

Kyle has said these tools can be used. Avoid Mixamo: its raw files may not be passed on, and this repo is public.

## Known rough edges

- Speech bubbles can slide behind the buttons at the bottom.
- The ground looks soft when you zoom right in on the town side.
- `world.js` and `ui.js` are dense. Splitting `world.js` into town, yard, ships and people would make bigger maps easier.
