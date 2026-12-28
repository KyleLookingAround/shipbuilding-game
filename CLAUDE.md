# Slipway

An idle shipyard game: vanilla ES modules, three.js 0.170 kept in `lib/`, no build step. Start with `docs/handover.md` for the current state and next steps, then `docs/roadmap.md` for what to build and `docs/design.md` for why.

## Where things are

- `src/content.js`: all data (ships, trades, problems, cards, places, goods, ages). No logic.
- `src/layout.js`: the site plan in metres: land, creek, dry dock, workshops, streets, stops, piles, boat routes. Read by the game and by `tools/map_trace.py`.
- `src/core.js`: the yard simulation. It never draws or touches the page, so it runs in Node. How long a ship takes is `w`, `load` and `gang()`; `long` in `SHIPS` is how much more she's paid for it. Pay for things that happen by the clock comes from `going()`, never `quote()`, or it would grow with the ship.
- `src/goods.js`: a plug-in system. Things made, stacked, carted, shipped and used up. It answers the yard through `hooks` in `core.js`.
- `src/day.js`: another plug-in. One clock for the light, the people and the yard: shifts, the walk to work, meetings, dinner, the pub, and watching a launch. Its times are at the top.
- `src/stages.js`: another plug-in. People who come and go with each ship: riggers, the owner, the signwriter, the crew. They never hold the yard up.
- `src/before.js`: another plug-in. The mould loft and the towing tank, and what the yard remembers from each kind of ship.
- `src/cast.js`: another plug-in. The propeller foundry: the pit, the trolley, and the way round to the ship's stern.
- `src/lives.js`: another plug-in. The bottle at the launch, and the register of every ship you've built.
- `src/voyages.js`: another plug-in. Your own ships at sea: what they bring home, how they rust and when they come in for a refit, and the rowing boat and three hands that land it. People drawn by `people.js` keep their pose in `P`, so plug-ins must not use that name.
- `src/rounds.js`: another plug-in. People who go round making things go better: the tea trolley, the foreman's walk, stamped drawings, filling tanks, greasing the slip, the leaning test. Also how long paint takes to dry.
- `src/gear.js`: another plug-in. Upgrades that change what happens: parts made ahead at the workshop machines, robots, drawing the next ship early, the practice bridge.
- `src/gauge.js`: another plug-in. How well sections line up: how many millimetres each step leaves a section out (`b.mm`), the trimming before it's joined, who measures it (`CREW`), and what the yard is getting better at. Numbers are `TRUE`, `NEED` and `GAUGES` in `content.js`; `TRUE` needs a number for every age.
- `src/care.js`: another plug-in. The evening class at the training school, and the surveyor from Lloyd's.
- `src/supply.js`: another plug-in. Steel before it's a ship: the buyer's orders, the stockyard, and the frame furnace with its smiths and porters.
- `src/orders.js`: another plug-in. People who want ships: the clerks who meet them, the three orders on the table, what each owner remembers, and how far visitors got.
- `src/back.js`: another plug-in. Coming back after time away: the day that's played quickly (the loop in `ui.js` runs it), the foreman's letter, and the one thing in it to decide.
- `src/town.js`: another plug-in. The people themselves: names, cottages, friends, seats in the pub, and what each one is doing in words. Kept by trade and number, because people are made again each time a game is opened.
- `src/friends.js`: another plug-in. Who gets on with whom (`tie()`, from -100 to 100), and what everyone does of an evening: `plan()` makes the list a little before the shift ends, `DO` is what each kind of evening looks like while it's happening, `credit()` settles up at the end of the day. People on nights have theirs in the afternoon (`d: 1`, and `hour(o)` gives both the same clock). `tonight()` lists it in words. `src/evening.js` draws the green, the bandstand, the allotments and what people bring, and `src/village.js` is its panel. Its models start `n_` and are in `tools/village.py`.
- `src/shops.js`: another plug-in. The village shops: what carts bring them, the queue on the way home, and what a loaf, a sack of coal or a fish supper does at work next day.
- `src/works.js`: another plug-in. The workshops as buildings: the five looks each can have (`LOOKS`), what's been added (`ADDS`), its colour and soot, whether it's kept as it was, and the masons, gallery designers and visitors who belong to them. `src/sheds.js` draws it, and `src/buildings.js` is its part of a workshop's page. Its models start `k_` and are in `tools/works.py`, all with the street end on the left; `room_cut` is the floor and what's on it, and `wall_cut` the brick shed round it. A paint colour goes on the material `coat` or `roofing`.
- `src/museum.js`: another plug-in. The museum of your own yard: what's on show (`ITEMS`), the way round it, who comes and what each thinks (`THINK`), the people who work there, and what visitors leave behind. Anyone with `g.tour` is walked round by `round()`. Everything's measured from the middle of the hall, x east and y north. `src/halls.js` draws it, `src/prints.js` paints the cards, drawings and globe on canvases, and `src/tour.js` is its page and the bar that goes with somebody. Its models start `q_` and are in `tools/museum.py`. `W3.see(person)` is the view through somebody's eyes, `W3.see(null)` steps back.
- `src/gangs.js`: another plug-in. People working together: who does what in a gang (`gig()`, drawn by `people.js`), the hut by the ship (`inHut()`), the labourers' handcart and broom, and cheering a launch. How many a job wants, who joins and what they're worth are `squad()`, `team()`, `muck()` and `hands()` in `core.js`, from `gang` in `TRADES`. Its models are in `tools/gangs.py`.
- `src/wide.js`: another plug-in. The river beyond the yard: the ferries, the barge, the pilot, the dredger and the lifeboat, where each one is and what it does when it gets there. `afloat()` lists them in words. `src/river.js` draws them, with the buoys, the sailing race, the seals and the white water. Tapping a boat opens `boat:` in `ui.js`.
- `src/tasks.js`: another plug-in. Your own ships with a job on the river: asking for one, where each is and what she's doing, wear and refits, selling her or sending her to sea. What each kind does is `TASKS` in `content.js` and `DO` in `tasks.js`. `tending()` lists them in words, `river.js` draws them, and `tasks()` in `ui.js` is the page. The big ones (`trader()`) take turns at the berths `goods.js` keeps, `m.call` at the east quay and `m.visit` at anchor, through the hooks `next` and `visitor`. The lifting ship and the gas carrier have berths of their own. Their models start `j_` and are in `tools/river.py`.
- `src/late.js`: the jobs of the five newest ships, which `tasks.js` runs with the rest: the turbines at sea (`MILLS`, one for each trade), the night ferry, the sweeper and how clean the river is (`muck()`, which colours the water in `world.js`), and the floating farm and town with the boats that go between them and the landing.
- `src/steer.js`: how things afloat keep out of each other's way, as drawn: small boats go round bigger ones and pass behind those that are moving. Everything on the water calls `steer()` once a frame. The shipping lanes bend round the island and under the bridge: `course(lane, x)` in `voyages.js` says where one is. It changes nothing in the simulation.
- `src/line.js`: another plug-in. The railway: the track to the old docks and town, the three trains that share it and how they keep apart, the ships you've sold that unload at the docks, the lorry there, and the level crossings. `rolling()` lists them in words. The steel train's own state is still `TR` in `core.js`. `src/rails.js` draws it all.
- `src/traffic.js`: how carts keep out of each other's way. The lane they drive in, the gap behind the one in front, giving way to the tram, and a parking space each. `goods.js` decides where a cart goes, `cartSpot()` says exactly where it is. The tram has the inner side of the street to itself.
- `src/land.js`: another plug-in. The land behind the village: what time of year it is (`yearAt()`, 0 is the first day of spring), the farm and its fields, the mill, the milk cart, the quarry, the canal and its locks, the road gang and which roads are mended, and the wood by the sawmill. `working()` lists what moves in words. `src/fields.js` draws it all. `src/seasons.js` is the shaders: snow, blossom, turning leaves, and fields past the edge of the map. Wrap a new outdoor material in `snowy()` or snow won't lie on it.
- `src/city.js`: another plug-in. The city over the water: its plots and what's built on each, the ship calling at its quay, the trams, and the bridge (`span()` is the road, `rise()` how high it is, `parts()` how far each part has got). `sights()` lists what's there in words. `src/skyline.js` draws it all. Its models start `c_`.
- `src/sea.js`: another plug-in. Where your ships go when they leave the river: the ports and the way to each, what ports ask for, who's a friend, and the gale crossing the chart (`gale()`). `voyages.js` asks it whether a ship should stay, how her trip's going and what she's paid, through hooks. `src/seachart.js` is its panel, and `src/coast.js` the land, generated by `tools/chart.py`.
- `src/air.js`: another plug-in. What flies over, one at a time (`aloft()`), and who it brings. `skyline.js` draws it. Its models start `a_`.
- `src/ocean.js`: another plug-in. The working ocean from 2055: the tide turbines and how hard the tide's running (`flow()`), the litter boats and their works, drones (`flown()`), the reef, and the floating towns past the island (`raft()`, `settled()`). `offshore()` lists them in words. `src/offshore.js` draws it all. Its models start `o_` and are in `tools/ocean.py`.
- `src/ride.js`: another plug-in. How people get about: their own bicycles, the tram and the cable cars (`LINES`, each a `Line` with stops and cars that keep to a timetable), pods, the trolley round (`TUGS`), and what everyone's day went on (`me().day` and `last`). `core.js` asks it the way through the hooks `ways` and `carry`; `RUN` there is the quickest anyone goes on foot. `src/wheels.js` draws it all, and `src/daychart.js` is its panel. Its models start `y_` and are in `tools/ways.py`.
- Two plug-ins can answer the same hook in `core.js`. Always keep what was there: `const old = G.hooks.x; G.hooks.x = a => old(a) * ...`.
- `src/board.js`: another plug-in. Works out what's holding the ship up, by watching where sections wait. `node test/advice.mjs save.json` checks its advice is worth taking.
- `src/world.js`: scene, light, ships, people, camera. `src/ground.js`: land, streets, village, places. `src/people.js`: how people stand, walk, carry, talk and work. `src/life.js`: draws what `goods.js` holds. None of them change the simulation.
- `src/ui.js`: everything over the map, plus input, sound, saving and time away. `src/saves.js`: copies of the yard in files, and the yard you had before.
- `src/offline.js` and `sw.js`: playing without a signal, and how an update arrives. `sw.js` holds a list of every file and its fingerprint. `src/pack.js` reads the models that `tools/pack.py` packs.
- `src/pictures.js`, the list in `sw.js` and `assets/`: generated. Edit `tools/` and re-run instead.

## Tools

`models.py` (loads `roofs.py`, `ships.py`, `harbour.py`, `ocean.py`, `ways.py`, `river.py`, `village.py`, `gangs.py`, `works.py`, `museum.py`; needs `pip install bpy`), `textures.py`, `map_trace.py`, `sky.py`, and `pictures.py`, which photographs the models for the panels. Run `pictures.py` last. `icon.py` draws the app icon.

## Checks

**Before every commit, run `node tools/offline.mjs`.** People who have played before get the version that list describes, so if it's behind they never see the change. `check.mjs` fails when it's behind. After changing saving, updating or the file list, also run `python3 test/keep.py`.

Every push to a `claude/` branch runs all of the checks below at once on GitHub (`.github/workflows/checks.yml`): quick tests, twelve bot games and the browser checks, in about five minutes. Run `bash test/results.sh` in the background: it waits, says how each went, and sets this version's bot games beside the live one's. Move `main` only when they pass.

**Don't run all of `check.mjs` here.** Run the parts a change touches by name, push, and carry on while GitHub runs everything. The full set takes two and a half minutes and the whole computer.

**To look for things that touch when they shouldn't**, `python3 test/touch.py hang save.json` finds what hangs in the air, `in` finds people standing in solid things, and `afloat` finds boats that go through each other or over land. Run it after moving or adding anything outdoors.

**To look at something, use `python3 test/look.py`.** It keeps one browser open with the game stopped, so a picture takes about three seconds. The other picture scripts start a browser and wait for every frame, about one a second here.

`node test/check.mjs wear` runs only the quick checks with that word in their name, and `node test/check.mjs all` runs all of them. After any change to `src/`, also run `node test/names.mjs`, which finds a name used for two things (`npm i --no-save eslint@9 typescript@5.6` first). After changing numbers, also run `node test/bot.mjs 2` and `node test/ashore.mjs`. One bot run varies by 10 to 15 minutes, so compare several before trusting a difference. When a bot game or a check fails it prints its number, and `SEED=123 node test/bot.mjs 3` plays that exact game again. Put `[hunt]` in a commit message to play forty more on GitHub, and run the quick checks ten more times: do it when a check fails now and then. `node test/worth.mjs bender` says how many seconds an upgrade really saves on a ship. `[worth]` in a commit message measures all of them on GitHub (ten minutes), `[worth bender power]` just those, and `bash test/worth.sh` collects the answers. `node test/pace.mjs age2 min20` says how many ships a yard launches in four days from saved points in the game, and `[pace]` in a commit message does all nine on GitHub beside the live version: `bash test/pace.sh` collects them. Use it after changing how people move or work. After changing visuals, run `python3 test/shot.py new` and `python3 test/shot.py late 1000 640` and look at the pictures. `python3 test/perf.py late` counts draw calls and triangles, shadows included; `R.info` alone leaves shadows out. After changing how people move, run `python3 test/people.py`. `node test/doing.mjs save.json` follows everyone for a day and says where their time goes, and `node test/whatif.mjs save.json now fast half` counts the ships launched with one thing changed (`docs/people.md` has what they showed). To look the whole game over, play one with `SAVE=folder node test/bot.mjs 6` and run `python3 test/tour.py folder`.

Ships are built and launched empty. What one carries is a model of its own, `l5_0` for ship 5, from `load()` in `tools/ships.py`. `vessel(k, hue, bare)` in `world.js` adds it unless `bare`.

In the browser, `SLIPWAY.G` is the simulation, `SLIPWAY.W3` the world and `SLIPWAY.show('chart')` opens a panel.

`block()` and `flat()` make things that never move: `settle()` joins them into one mesh per texture. Set `still = false` on any that will move or hide. Use `flock()` for several of one thing that move separately.

**After every release on the roadmap, measure where the time went** since the last one (looking at pictures, tests, waiting, thinking), speed up whatever cost most, and tell Kyle before and after. The first round is in `docs/handover.md`.

## Rules

- **Nothing earns by itself.** No "+£ per minute", ever. A new place must make, use, carry or attract something you can see, and money arrives through `money()` when a real thing happens there.
- **An upgrade should ideally have a reason you can watch.** If something makes the yard faster, better paid or less prone to mistakes, try to have someone or something in the yard do its job differently, so at least some of the gain comes from that, and say what happens. This is an aim, not a rule. A visible change and a number together are often best, and a plain number is fine where nothing natural fits. When there's a number, the text says it as well as what happens. `node test/worth.mjs` says whether an upgrade really helps.
- **The look is an old railway poster made as a scale model:** low warm sun, long shadows, hazy distance, painted textures, no black. Colours for the interface are at the top of `index.html`: hull navy, red lead, brass, pale drawing linen.
- Ids in `content.js` are stored in saves. Add new ones; never rename or remove old ones.
- When the shape of a save changes, raise `VERSION` in `core.js` and add a migration.
- The game never stops to wait for the player. Every problem must eventually be handled by the yard itself.
- Everything must work at 390 px wide with a thumb.
- People do jobs by walking to them. Do not fake work with timers nobody can see.
- Text in the game is short and plain, in British English.
- Keep the OpenStreetMap credit in the game's More panel and the README.
- Downloaded assets must have a licence that allows a public repo. CC0 is best. Record each one in the README.
