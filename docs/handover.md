# Handover

Written 26 December 2026.

## What works

- The full loop from rowing boat to floating town, through four ages, on a phone or a computer.
- Goods that exist: made, stacked, carted, shipped, used up. Merchants fill the gaps for money.
- Fishing boats, a pub, ropeworks, steelworks, foundry, forest, mine, ship-breaker, container terminal, museum ship, sea farm, wind farm, chip works, spaceport.
- Gales every five to nine minutes: rain, low light, boats stay in, better catches after.
- Saving, time away, old saves brought up to date. Day and night, tide, launches, crane lifts, trains, weather in the turbines.

## What was measured

| Check | Result |
|---|---|
| First liner (bot) | 67 to 100 minutes over seven runs, usually about 83 |
| Container age | from about 2 hours 15 minutes |
| Clean and connected | about 4 hours |
| Building ashore | 26% to 38% faster than all on the ship, in the steam and container ages |
| Work held up for lack of goods | 2% to 9% of the time |
| Late yard, average frame | 650 to 750 draw calls, about 1.1 million triangles, shadows included (was 1,110 to 1,360 and 1.3 million) |
| New yard, average frame | 180 to 245 draw calls (was 310 to 560) |

## Not checked

- **Smoothness on a real phone.** It loads and runs on Kyle's, but nothing has been timed since the harbour grew. The drawing work has been roughly halved since then, but only counted, not felt. The game lowers its own resolution when it's slow.
- **Safari**, and any browser but Chrome.
- **The far shore.** No bot run has reached it since ships got heavier. Its models were looked at and its goods were tested on their own.
- **Whether it's fun.** Watch the first ten minutes.

## Next, in order

1. Play it on a phone. Fix what is slow or fiddly. If it's slow, run `python3 test/perf.py late why`. The biggest costs left are the workshops and their roofs, at about eight materials each, drawn again for shadows.
2. **More for people to do.** They now have knees and elbows, planted feet and a movement for each trade, written in `src/people.js` with nothing downloaded. Next: sitting down in the canteen and pub, climbing ladders, and tools in their hands.
3. **More that depends on something else.** Second furnaces, a cart you can send yourself, cargo your own ships bring home, a town whose people need things.
4. **Smaller download.** About 12 MB before play and 5.6 MB in the background. Compressed glTF would cut both.
5. **Recorded sound.** Rivets, steam, gulls and horns from Freesound. Check each clip's licence.
6. **A chart for winning work.** The marketing-to-sales handoff chart Kyle shared would suit how contracts arrive.

Avoid Mixamo: its raw files may not be passed on, and this repo is public.

## What Kyle has asked for along the way

- Things exist in the world and interact. No "earns X per minute" upgrades.
- People you can watch moving, talking, carrying and building.
- A long-running idle game, and room to add content, systems and map.
- Later play that moves through modern harbour technology and into the future.
