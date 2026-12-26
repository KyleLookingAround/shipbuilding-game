# Roadmap

Written 26 December 2026. What to build next, in order, and why. `handover.md` says where things stand today.

## Where it's going

A harbour you live beside for months. It grows from one shed to a working coast. You always know why it's better than it was yesterday, and there's always something you haven't seen.

## What the long games showed

Long games played by `test/bot.mjs`. A bot buys sensibly but doesn't get bored, so treat this as the shape and not the exact minutes. "Before" is three nine-hour games without the long middle. "Now" is four games with it.

| Question | Before | Now |
|---|---|---|
| The container age | 2 hours 10 to 2 hours 35 | 2 hours 15 to 2 hours 45 |
| The big ships | didn't exist | 3 hours 15 to 4 hours 40 |
| Clean and connected | 4 hours to 5 hours 40 | 4 hours 5 to 6 hours 20 |
| The far shore | **never** | 5 hours 35 to 8 hours 55 |
| Problems on each age's first ship | 1 to 7 | 7 to 23 |
| Longest wait for something new after hour three | 96 to 156 minutes | 26 to 46 minutes, until everything is bought |

Two gaps are left:

1. **Saving up for the far shore is still a wait.** Up to 46 minutes with nothing new, against a target of 25. The deeper yard, release 3, has things to fill it.
2. **The fleet matters most and does least.** It's the biggest earner late on, and all you can do is keep ships or sell them. Release 4 is about that.

Two more come from reading the code. Nothing happens while you're away: the time is only saved for fast mode. And a yard lives in one browser, with no copy.

## The releases

Each one can be played and put live by itself. Size: S is a small change, M touches several files, L changes how the yard works underneath.

### 1. Safe and smooth (S)

Nobody should put a hundred hours into a yard they can lose.

- **Keep a copy.** Save the yard to a file and load it on another device.
- **Works without a signal.** Keep three.js and the fonts in the repo, and let the phone install the game.
- **Smaller download.** Models are 8.9 MB before play and 8.5 MB after. Pack them properly.
- **Speed on a real phone.** A switch in More that shows frames a second, so Kyle can read out a number.
- **Safari.** Never tried.

*Done when* a yard moves from phone to computer, the game opens in flight mode, and we have a real speed from a real phone.

### 2. The long middle (done)

- **Every age goes wrong in its own way.** Sixteen new problems, at least three for each age. Good habits don't cover them until people have met them a few times.
- **A new age, the big ships (1995).** Gas carrier and cruise ship, a block hall where robots weld whole panels, and a landing where cruise passengers come ashore to spend their money. A long bridge joins the skyline.
- **Works can be extended once.** Twelve of them, each with something new to see: a third furnace, a second shaft, a beer garden, two more cranes.
- **The far shore within reach.** It needs four clean ships of your own at sea and £4.5 billion. The panel shows how many you have.

*Not met:* the longest wait should be under 25 minutes, and it still reaches 46.

### 3. A deeper yard (M)

Kyle asked what could help with shipbuilding itself, all along the chain. Each of these fixes one step, and you can see it working. Real yards use all of them.

| Step | What to add | How it helps | Needs |
|---|---|---|---|
| Before drawing | **Towing tank.** People pull a small model through a long tank of water. | The first ship of a new kind has fewer surprises at trials. | `trial` problems on a ship's first build |
| Drawing to cutting | **Mould loft.** Full-size patterns chalked on a floor, then hung on the wall. | The same ship again is much quicker to draw and cut. | Patterns kept per ship |
| Materials | **Big castings.** One propeller and one main engine for each ship, slow to make and carried whole. | Order early, or a finished hull waits for its propeller. | A good that's used once, at launch, like rope |
| Stores | **Kits.** Everything for one section on one trolley, from a stockyard with a magnet crane. | Nobody walks back for a missing pipe. | Trolleys that go to the job |
| Checking | **Engine test bed.** Run the engine ashore before it goes in. | "Engine runs hot" is found in the workshop, where it's cheap to fix. | Problems found one step earlier |
| Launching | **Fitting-out quay.** Launch the bare hull and finish her afloat. | The slip is free for the next ship. | Two jobs at once, like the dry dock now |
| After delivery | **Guarantee work.** Faults you missed come home as a ship in trouble. | You mend her in the dry dock, and the yard learns. | `missed` already counts them |
| Over all of it | **What's holding her up?** A board that names the slowest step right now. | You can tell which of the others to buy. | Time each step spends waiting |

Build them in this order: the board, the test bed, the fitting-out quay, guarantee work, then the rest. The board and the test bed teach what the game is about: find the slow step, and catch problems early. The quay changes the rhythm most, and it's a safer way into two ships at once than a whole second slip.

*Done when* the board names a step, you buy the thing that fixes it, and the board moves on to another step.

### 4. Ships with lives (M)

Turns the biggest earner into the thing you care about.

- **Cargo comes home.** Pick a route for each ship. One brings timber, another ore, another passengers. A small boat rows it ashore and it lands on a real pile.
- **They wear out.** Gales and years leave rust. A ship limps in, goes through your dry dock and sails out fresh. In the end she goes to the breaker, and her steel goes into the next one.
- **The register.** Every ship you've built, with her picture, how the build went, where she's been and what became of her.
- **A proper launch.** People gather, someone breaks the bottle, and everyone cheers.

*Done when* you can name a ship you were sorry to scrap.

### 5. Coming back (M)

- **While you were away.** The yard plays a stretch of the missed time quickly, in front of you. An hour takes about 12 seconds to work out on a computer, so a phone gets a shorter stretch. The rest goes in the bank as now.
- **A letter from the foreman.** What was launched, what went wrong, who's waiting on you.
- **Something to decide.** Each return has one choice worth making, such as an odd order or a ship in trouble.

*Done when* opening the game after a night away takes under a minute and leaves you with something to do.

### 6. Winning the work (M)

Uses the marketing-to-sales handoff chart Kyle shared.

- **Orders come from people.** An owner steps off the ferry, walks to the office, looks round the yard and asks for a price.
- **They get lost on the way.** An enquiry nobody answers goes elsewhere. A promise the yard can't keep becomes a late ship. It's the same lesson as the workshops, one step earlier.
- **Choose between orders.** Three on the table, each good at something different.
- **They remember.** Owners come back, bring friends or tell the paper.

*Done when* the chart shows where work is lost, and fixing the worst step brings a visible queue to the gate.

### 7. The town (M)

- **People live somewhere.** They walk down from the cottages in the morning and home at night. Sit-down tea, a full pub, ladders and tools in hand belong here too.
- **The town needs things.** Fish, bread, coal, then power. Shops open when carts reach them.
- **More town, more hands.** New cottages lift the limit of eight to a trade. Today the yard stops growing at about 79 people.
- **Send a cart yourself.** Tap a pile, then tap where it should go.

*Done when* you can follow one person from their door to their bench and back.

### 8. The second slip (L)

Two ships on land at once, side by side. The fitting-out quay in release 3 does half the work first.

- A second slipway, with crews and cranes to share out.
- Sister ships: the second of a class goes together faster, because the drawings are proven.
- A choice of what to put first when both need the same people.

*Done when* old saves load and two ships build, launch and pay without getting tangled.

### 9. The working ocean and the far shore (M)

- **A new age, the working ocean (2055).** Floating farms, tidal turbines and ships that clean the sea, between clean and connected and the far shore.
- **The floating town goes somewhere.** Each one you launch joins the last, out past the island, until there's a second harbour on the horizon.
- **The spaceport needs the ocean.** Its cargo comes by your own ships.

*Done when* the last hour of the game looks nothing like the first and you can still find the first shed.

### 10. Other rivers (L)

What makes it last for months. Today, moving yards gives you perks and the same place again.

- A fjord with deep water, ice and no flat land. A wide delta with huge tides and mud. A warm island where everything comes by sea.
- Each has its own weather, goods, look and one ship nobody else builds.
- Old yards stay on a map and can send you a ship.

*Done when* a second yard makes you play differently, and not just faster.

### Sound, any time (S)

Recorded rivets, steam, gulls, horns and rain, which gets quieter as you zoom out. CC0 clips only, each one listed in the README. It touches little else, so it fits any gap.

## Order

2 is done. 1 protects everything after it, so it comes next. 3 follows because it's about building ships, which is what the game is for. 4 to 7 can swap places. 8 should wait until 3 and 6 settle how jobs work. 10 needs everything.

## Two sessions at once

The source files have very long lines, so two sessions editing the same one will clash. Split by file:

| One session | The other |
|---|---|
| 3, a deeper yard: `content.js`, `core.js`, `tools/harbour.py` | 1, safe and smooth: `index.html`, loading in `world.js`, saving in `ui.js` |
| 4, ships with lives: `goods.js`, `life.js`, its own new file | Sound, or people sitting and climbing: `people.js` |

Only one session at a time should re-run `tools/models.py`. Merge small and often, and fetch `main` before starting.

## For Kyle to decide

None of these hold up releases 1 to 4.

| Question | Suggestion |
|---|---|
| Should the yard really run while you're away? | Partly: replay a stretch and bank the rest. |
| More harbour first, or a new river first? | More harbour. A second river is worth more once the first one is deep. |

**Decided:** each new age makes the yard messy again (Kyle, 26 December 2026).

## Not planned

- "+£ per minute" upgrades, adverts, or anything that costs real money.
- Waiting for its own sake. If something takes long, there must be something to watch.
- Rival yards that can beat you. An idle game shouldn't punish you for sleeping.
- Other players, accounts or a server.

## Checking progress

`node test/bot.mjs 9` plays nine hours in a few minutes. It ends with how many new things each hour brought and the longest waits. Run three before and after any change to pacing. `SAVE=folder` keeps the game at several points, and `python3 test/tour.py folder` photographs them all on a phone and a computer.
