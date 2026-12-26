# Roadmap

Written 26 December 2026. What to build next, in order, and why. `handover.md` says where things stand today.

## Where it's going

A harbour you live beside for months. It grows from one shed to a working coast. You always know why it's better than it was yesterday, and there's always something you haven't seen.

## What the long games showed

Three nine-hour games, played by `test/bot.mjs`. A bot buys sensibly but doesn't get bored, so treat this as the shape and not the exact minutes.

| Question | Answer |
|---|---|
| When do new things arrive? | About 59 of 86 come in the first two hours. Hour four brings 1 to 3. |
| What is the longest wait for something new? | 96, 156 and 113 minutes |
| When is the container age? | 2 hours 10 to 2 hours 35 |
| When is clean and connected? | 4 hours to 5 hours 40 |
| When is the far shore? | **Never.** It costs £6 billion. The bots earned £4 to £9 billion in the whole nine hours and spent it along the way. |
| Does the yard still go wrong later? | Hardly. A ferry has 6 to 14 problems, a hydrogen ferry 1 to 4. |
| Where does late money come from? | In a one-hour test of a rich yard, ships at sea earned £626 million and launches £394 million. |

Four things follow:

1. **The first two hours are full and the rest is thin.** Two new things an hour isn't enough to come back for.
2. **The best idea in the game runs out.** It's about a hopeless yard getting better. By the third hour it's fixed, and nothing breaks it again.
3. **The last age is built and nobody sees it.** Three places, two ships, robots and rockets.
4. **The fleet matters most and does least.** It's the biggest earner late on, and all you can do is keep ships or sell them.

Two more gaps come from reading the code. Nothing happens while you're away: the time is only saved for fast mode. And a yard lives in one browser, with no copy.

## The releases

Each one can be played and put live by itself. Size: S is a small change, M touches several files, L changes how the yard works underneath.

### 1. Safe and smooth (S)

Nobody should put a hundred hours into a yard they can lose.

- **Keep a copy.** Save the yard to a file and load it on another device.
- **Works without a signal.** Keep three.js and the fonts in the repo, and let the phone install the game.
- **Smaller download.** Models are 8.9 MB before play and 5.6 MB after. Pack them properly.
- **Speed on a real phone.** A switch in More that shows frames a second, so Kyle can read out a number.
- **Safari.** Never tried.

*Done when* a yard moves from phone to computer, the game opens in flight mode, and we have a real speed from a real phone.

### 2. The long middle (M)

The biggest improvement for the least work, because most of it is in `content.js`.

- **Every age goes wrong in its own way.** New problems between trades arrive with each age, and old procedures don't cover them. Welds crack where rivets didn't. Boxes don't fit the hold. Software disagrees with the pump. The yard has to learn again.
- **A new age, the big ships (1995).** Cruise ship and gas carrier, robot welders, a covered building hall. It fills the empty stretch after the lifting ship.
- **The far shore within reach.** You get there by what you've built, such as wind farm ships at sea, with a price you can meet.
- **Second furnaces.** Works can be extended once, and you see the extra chimney.

*Done when* bots reach the far shore in 7 to 9 hours, never wait more than 25 minutes for something new, and every age's first ship has at least eight problems.

### 3. Ships with lives (M)

Turns the biggest earner into the thing you care about.

- **Cargo comes home.** Pick a route for each ship. One brings timber, another ore, another passengers. A small boat rows it ashore and it lands on a real pile.
- **They wear out.** Gales and years leave rust. A ship limps in, goes through your dry dock and sails out fresh. In the end she goes to the breaker, and her steel goes into the next one.
- **The register.** Every ship you've built, with her picture, how the build went, where she's been and what became of her.
- **A proper launch.** People gather, someone breaks the bottle, and everyone cheers.

*Done when* you can name a ship you were sorry to scrap.

### 4. Coming back (M)

- **While you were away.** The yard plays a stretch of the missed time quickly, in front of you. An hour takes about 12 seconds to work out on a computer, so a phone gets a shorter stretch. The rest goes in the bank as now.
- **A letter from the foreman.** What was launched, what went wrong, who's waiting on you.
- **Something to decide.** Each return has one choice worth making, such as an odd order or a ship in trouble.

*Done when* opening the game after a night away takes under a minute and leaves you with something to do.

### 5. Winning the work (M)

Uses the marketing-to-sales handoff chart Kyle shared.

- **Orders come from people.** An owner steps off the ferry, walks to the office, looks round the yard and asks for a price.
- **They get lost on the way.** An enquiry nobody answers goes elsewhere. A promise the yard can't keep becomes a late ship. It's the same lesson as the workshops, one step earlier.
- **Choose between orders.** Three on the table, each good at something different.
- **They remember.** Owners come back, bring friends or tell the paper.

*Done when* the chart shows where work is lost, and fixing the worst step brings a visible queue to the gate.

### 6. The town (M)

- **People live somewhere.** They walk down from the cottages in the morning and home at night. Sit-down tea, a full pub, ladders and tools in hand belong here too.
- **The town needs things.** Fish, bread, coal, then power. Shops open when carts reach them.
- **More town, more hands.** New cottages lift the limit of eight to a trade. Today the yard stops growing at about 79 people.
- **Send a cart yourself.** Tap a pile, then tap where it should go.

*Done when* you can follow one person from their door to their bench and back.

### 7. The second slip (L)

Two ships at once, side by side. The largest change underneath, because the yard assumes one job at a time.

- A second slipway, with crews and cranes to share out.
- Sister ships: the second of a class goes together faster, because the drawings are proven.
- A choice of what to put first when both need the same people.

*Done when* old saves load and two ships build, launch and pay without getting tangled.

### 8. The working ocean and the far shore (M)

- **A new age, the working ocean (2055).** Floating farms, tidal turbines and ships that clean the sea, between clean and connected and the far shore.
- **The floating town goes somewhere.** Each one you launch joins the last, out past the island, until there's a second harbour on the horizon.
- **The spaceport needs the ocean.** Its cargo comes by your own ships.

*Done when* the last hour of the game looks nothing like the first and you can still find the first shed.

### 9. Other rivers (L)

What makes it last for months. Today, moving yards gives you perks and the same place again.

- A fjord with deep water, ice and no flat land. A wide delta with huge tides and mud. A warm island where everything comes by sea.
- Each has its own weather, goods, look and one ship nobody else builds.
- Old yards stay on a map and can send you a ship.

*Done when* a second yard makes you play differently, and not just faster.

### Sound, any time (S)

Recorded rivets, steam, gulls, horns and rain, which gets quieter as you zoom out. CC0 clips only, each one listed in the README. It touches little else, so it fits any gap.

## Order

1 comes first because it protects everything after it. 2 comes next because it's cheap and fixes the biggest problem. 3 to 6 can swap places. 7 should wait until 3 and 5 settle how jobs work. 8 needs 2, and 9 needs everything.

## Two sessions at once

The source files have very long lines, so two sessions editing the same one will clash. Split by file:

| One session | The other |
|---|---|
| 2, the long middle: `content.js`, `core.js`, `tools/ships.py` | 1, safe and smooth: `index.html`, loading in `world.js`, saving in `ui.js` |
| 3, ships with lives: `goods.js`, `life.js`, its own new file | Sound, or people sitting and climbing: `people.js` |

Only one session at a time should re-run `tools/models.py`. Merge small and often, and fetch `main` before starting.

## For Kyle to decide

None of these hold up releases 1 or 2, except the first.

| Question | Suggestion |
|---|---|
| Should each new age make the yard messy again? | Yes. It's the heart of the game, and it's missing after hour two. |
| Should the yard really run while you're away? | Partly: replay a stretch and bank the rest. |
| More harbour first, or a new river first? | More harbour. A second river is worth more once the first one is deep. |

## Not planned

- "+£ per minute" upgrades, adverts, or anything that costs real money.
- Waiting for its own sake. If something takes long, there must be something to watch.
- Rival yards that can beat you. An idle game shouldn't punish you for sleeping.
- Other players, accounts or a server.

## Checking progress

`node test/bot.mjs 9` plays nine hours in a few minutes. It ends with how many new things each hour brought and the longest waits. Run three before and after any change to pacing.
