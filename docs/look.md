# How it looks: a review

Written 26 December 2026 from 93 pictures of a whole game, phone and computer size, taken with `test/tour.py`. Everything here was checked against the running game. "Done" means it's in the game now.

## Do these first

All five are done: cranes (1), the two phone cameras (9 and 10), people standing inside each other (2), and the idle late yard (17). 18, 20, 23 and 24 followed.

## Broken or wrong

| | What's wrong | What to do | State |
|---|---|---|---|
| 1 | All four cranes are the same crane. The £380 one towers over a tug, and the £ billion one goes through a cruise ship's funnel. | One shape each, growing with the price | Done |
| 2 | From 80 minutes on, one person in three stands inside another | More places to stand in the pub, walkers spread across the street, groups that don't set off as one | Done |
| 3 | Side roads lie across the main street as black slabs | Draw the main street on top | Done |
| 4 | Faces in "People and tools" show slices of other pictures | Fix the frame's shape | Done |
| 5 | A dark band along the horizon, and a lavender-grey sky | Haze cream at the horizon, rising to pale blue | Done |
| 6 | The open end of an unfinished ship is a big, nearly black wall | Red-lead primer, with ribs and decks showing | Done |
| 7 | "For the the launching arms", "extended in the big ships", "£28.0m" | Fix the wording | Done |
| 8 | The ship at the top isn't the colour of the ship on the slip, and two ships at sea can share a name | Tint the drawing, add names, skip those in use | Done |

## Hard to read or use on a phone

| | What's wrong | What to do | State |
|---|---|---|---|
| 9 | "Whole harbour" shows a third of hillside, and hides the skyline | New camera for tall screens | Done |
| 10 | The ship view misses the ship: road at the start, lawn later | Aim at the part that's built | Done |
| 11 | "Floating town size 5, 9 tid…": the deadline is cut off | Put the tides left in the tide box | Done |
| 12 | Panels cut the view buttons in half, and talk about places you can't see | Hide the buttons, and fly to the place | Done |
| 13 | At £78.9bn, Orders opens on a rowing boat | Current ship first, then the next, then biggest to smallest | Done |
| 14 | Pictures of things you're saving for are nearly invisible, and every road is a horse and cart | Fade them less, and one picture for each road | Done |
| 15 | Changes you can't afford look ready to tap | Show the price on each card, and grey it | Done |
| 16 | Late on, six signs all say "Tools £69.9bn" | Price on the cheapest, a dot on the rest | Done |

## Dull, samey or cluttered

| | What's wrong | What to do | State |
|---|---|---|---|
| 17 | Late on, under 1% of people are working on the ship at any moment. A quarter are at the pub. | Bigger crews and more sections at once, not jobs too quick to see | Done |
| 18 | The view from the ship looks the same in every age | A green that changes with each age, and one big roof change | |
| 19 | Daytime is lit like noon | A lower, warmer sun | Done |
| 20 | The early yard is lawn and an empty black pit | Cinders, weeds, pegs and bricks. Water and an old hulk in the dock. | |
| 21 | The floating town turns into yellow blocks at night | A window pattern, a third of them dark | Done |
| 22 | The top card suggests a beer garden over the robot hall, and one message repeats all game | Rank this age's new places first, and show the message three times only | Done |

## Nice to have

| | What's wrong | What to do | State |
|---|---|---|---|
| 23 | There's no ship on the title screen | A lower camera at evening, with a half-built hull | |
| 24 | The drawing at the top is hard to read early on, and its colours are never explained | Smaller, with planks, and a key in the Chart panel | |

## Keep these

- **The title screen's** cream haze, stencil name and navy base. The rest should match it.
- **The yard at 80 minutes:** ferry, crane, red-roofed canteen and cobbles, all in one phone screen.
- **Finished ships at anchor.** Three liners over a brick harbour feel like a reward.
- **Night:** lit windows and lamp pools on blue, still readable.
- **The supply chain panel:** red for bought, green for made.

## Second look: does it all belong together?

28 December 2026, for release 27. Every place, the village, the city, the old docks and the far land, close up and from above, by day and night, in rain and snow, in every age and on all four rivers.

| What didn't match | What was done |
| --- | --- |
| The shore was a blurred edge with sharp steps in it | A stone edge that follows the real coast, square at the corners, with paving behind it |
| The far town was the same brick mill over and over, on grey ground with nothing between | Brick and painted houses, mills with paving round them, streets that join up, and grass between |
| Every window out there was lit at night | Only some are, like the village |
| Far roofs never changed | Solar panels from 1995, and grass later, like the village |
| The church was two boxes and a cone | A stone church with a tower, arched windows and a walled yard |
| The old battery was blocks and cylinders | A stone fort |
| Slate looked like stripes, and paving had no joints | Both textures painted again |
| Furnace doors were flat orange boards | Brick round them, an iron beam, a sliding door and a fire that moves |
| The quarry was a pile of cubes | Three broken steps of rock, with grass on the ledges and a dusty floor |
| Big works stood on the lawn like toys | Each stands on its own worn ground: cinders, paving or earth |
| The assembly hall had blank walls | Brick to lorry height, a long band of glass, doors and drainpipes |
| The city was one tower many times | Three designs of offices and two of flats |
| The sea stayed bright in a gale | It goes slate in a gale and pale in fog |
| The village was English on every river | Painted timber on the fjord, plaster and clay tiles on the delta, pastel walls and tin roofs on the island |

Left: houses on legs on the delta, shutters on the island, and boats and clothes that belong to each river.

## Rules for new things

- **Size.** Everything's in metres. Look at a new building with somebody standing beside it: they should fit the door with a little to spare. Offices and flats are about 3.5 m a floor.
- **Walls** meet the ground: a stone or brick foot, then the wall. A long wall needs windows, pipes, doors or a change of material along it.
- **Roofs** stick out past the wall and have a pale edge. Slate, clay or tin near the village, corrugated for works.
- **Windows** come from `window()` or `sash()`, so they light up at night with the rest. Far buildings light only some.
- **Colour** is muted. Pure white and full strength are for small things like signs and boats. No black.
- **Ground.** Nothing big stands straight on grass. Add its place to `WORN` in `ground.js`, or put a paved edge round it.
- **Far off** is simpler than near, but made of the same materials, and it changes with the same ages.
- **On another river**, walls and roofs of houses come from `BUILT` in `shores.js`, through `wear()` in `world.js`.
- `python3 test/sheet.py out k_ pl_church` photographs any models side by side, which is the quickest way to see one that doesn't fit.
