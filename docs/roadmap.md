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

Three gaps are left:

1. **Saving up for the far shore is still a wait.** Up to 46 minutes with nothing new, against a target of 25. Releases 3 and 4 have things to fill it.
2. **The fleet matters most and does least.** It's the biggest earner late on, and all you can do is keep ships or sell them. Release 5 is about that.
3. **People still wait about** (more in `people.md`, and releases 17 and 23 are about it). It was more than eight in ten late in the game. Now three to five in ten people at work are waiting, some of them beside their next job. The rest of release 3 should bring it down.

One more comes from reading the code. Nothing happens while you're away: the time is only saved for fast mode.

## The releases

Each one can be played and put live by itself. Size: S is a small change, M touches several files, L changes how the yard works underneath.

### 1. Safe and smooth (done, but for two checks on real devices)

- **Keep a copy.** More, then "Keep a copy": save the yard to a file, send it, or open one from another device. Whatever a copy, a wipe or a move replaces is set aside and can be brought back. A save that won't open is kept too, not written over.
- **Works without a signal.** Everything the game needs is in the repo, three.js and the lettering included. A phone keeps the whole game and can put it on the home screen. An update loads by itself on the title screen, and waits to be asked while you're playing.
- **Smaller download.** The models are 2.2 MB, down from 18.7 (6.3 on the wire). The game opens after about 4 MB in all.
- **Speed on a real phone.** More, then "Picture speed", shows frames a second.

*Still to check:* the number from Kyle's phone, and whether Safari runs it at all.

### 2. The long middle (done)

- **Every age goes wrong in its own way.** Sixteen new problems, at least three for each age. Good habits don't cover them until people have met them a few times.
- **A new age, the big ships (1995).** Gas carrier and cruise ship, a block hall where robots weld whole panels, and a landing where cruise passengers come ashore to spend their money. A long bridge joins the skyline.
- **Works can be extended once.** Twelve of them, each with something new to see: a third furnace, a second shaft, a beer garden, two more cranes.
- **The far shore within reach.** It needs four clean ships of your own at sea and £4.5 billion. The panel shows how many you have.

*Not met:* the longest wait should be under 25 minutes, and it still reaches 46.

### 3. The working day and the whole job (done)

Kyle asked for two things that belong together: a proper day with shifts, meetings and journeys to work, and people going to different places for what they need, talking to different people, through everything that goes into building a ship.

This gives everyone a day to live and a round to make.

**Part 1, the working day (done).** One clock for the light, the people and the yard. A day lasts about 12 minutes. Still to come from this table: the tea trolley, the foreman's walk, football, and other ways of getting to work.

| Time | What you'd see |
|---|---|
| 05:00 | Fishing boats go out. Lights come on in the cottages |
| 06:15 | People walk down to the yard. Later ages bring a works ferry, bicycles, a bus, a tram and pods |
| 07:00 | The hooter. Each trade meets outside its workshop: what went wrong, what's next |
| 10:00 | The tea trolley goes round |
| 12:00 | Dinner in two sittings, in the canteen or on the quay wall |
| 14:00 | One person from each trade meets in the drawing office about the problem that keeps coming back. The yard gets better at it |
| 16:00 | The foreman walks round the ship. An owner might be with them |
| 19:00 | The hooter again. Home, the pub, or football on the green |
| 19:00 | The night shift comes on, a smaller crew under the lamps. Until you have one, the night goes by quickly |

Later, if the day works well:

- **Choose the hours.** One long shift, two shifts or three. Long hours build faster, but tired people make more mistakes. The far shore can have a four-day week.
- **Overtime** for a ship that's going to be late.
- **A week.** Payday fills the shops on Friday, there's a match on Saturday, and Sunday is quiet.
- **A year.** Snow on the roofs, a summer fair, lights along the quay at Christmas.

**Part 2, stores and errands (done).** Stores with a storekeeper, and spare hands who fetch for the next job. **Part 3, asking first (done).** Anyone with nothing to do asks the person who'd find the mistake, which halves the chance of it in that section. **Part 4, the missing stages (done).** Still to come: a harbour master who gives the captain the tide, and joiners. These work like this:

- **A list for each job.** Before starting, a worker collects two things from different places. You see each one in their hands. More things come with the new stages.
- **Things come from people.** Each stop has someone behind the counter or at the bench, and they talk. If nobody's there, the foreman helps.
- **Spare hands fetch.** Anyone without a job collects things for the people who are busy. More people then means less waiting, and a busy yard looks busy.
- **Asking first saves work later.** A quick question before starting makes the matching mistake less likely. That's the same lesson as the red markers, learned earlier.
- **Every trip can be improved.** Stores near the ship, trolleys, telephones, radios and drones each take away a walk you've watched people make.

| Trade | Collects | Asks |
|---|---|---|
| Designer | What the owner wants, from the office. Results from the towing tank | The boatbuilder: can this be built? |
| Cutter | The drawing. A pattern from the mould loft. Plate from the stockyard | The designer: which size is right? |
| Boatbuilder | Cut plates. Rivets, later welding rods, from the stores. Ladders and planks | The crane driver: when's my lift? |
| Fitter | Pipes from the engine shop. Valves from the stores | The boatbuilder: is this space finished? |
| Electrician | Cable from the electrical shop. Lamps and switches from the stores | The fitter: where do your pipes go? |
| Painter | Tins from the paint store. Brushes from the stores | The surveyor: has this been passed? |
| Surveyor | The drawing. A lamp and hammer from the stores | The boatbuilder: can you open this tank? |
| Captain | A chart and the tide from the harbour master | The fitter: is the engine ready? |

**Everything that goes into a ship, from first letter to last voyage**

| Stage | What you'd see | State |
|---|---|---|
| Asking price | An owner walks in, looks round and talks to the office | In the game |
| Model test | A small model is pulled through a tank of water | In the game |
| Drawing | Designers draw each section and answer questions | In the game |
| Approval | A surveyor from the insurers stamps the drawings before steel is cut | In the game |
| Buying | A buyer goes to the merchant, the foundry and the ropeworks | In the game |
| Patterns | Full-size shapes chalked on the mould loft floor | In the game |
| Stockyard | Plates arrive, are counted, stacked and cleaned | In the game |
| Cutting and bending | Plates cut in the shed, frames bent hot in a furnace | In the game |
| Laying the keel | The first piece goes down and the owner puts a coin under it | In the game |
| Building sections | Plates joined on the ground, riveted then welded | In the game |
| Lifting | A rigger hooks on, waves to the crane driver and guides it down | In the game |
| Ladders and staging | Stagers put planks up before the work and take them down after | In the game |
| Pipes, engines, cables | Fitted ashore if you can, aboard if you can't | In the game |
| Testing | Tanks filled with water, welds checked, engines run ashore | In the game |
| Cabins | Beds and doors carried from the stores | In the game |
| Painting | Coats need to dry. A signwriter paints the name last | In the game |
| Launch | Ways greased, chains laid, a bottle broken, tugs waiting | In the game |
| Finishing afloat | Pipes, cables and checks at the quay | In the game |
| Leaning test | Weights carried across the deck to see how far she leans | In the game |
| Sea trials | Flat out, once round the river and back, with the captain, surveyor and owner aboard | In the game |
| Handover | The crew climb aboard with their bags, the flag goes up, the owner says what they think | In the game |
| Guarantee | She comes back if something was missed | In the game |
| Repairs, then the breaker | Dry dock, then her steel goes into the next ship | In the game |

New people: storekeeper, crane driver, rigger, stager, joiner, buyer, signwriter, harbour master. They turn up as the yard grows and each has one place to be found.

*Done when* you can tell the time by looking at the yard, you can follow one section from the drawing to the sea through eight pairs of hands, and no more than three in ten people at work are standing about.

### 4. A deeper yard (done)

Kyle asked what could help with shipbuilding itself, all along the chain. Each of these fixes one step, and you can see it working. Real yards use all of them.

| Step | What to add | How it helps | Needs |
|---|---|---|---|
| Before drawing (done) | **Towing tank.** People pull a small model of the next ship through a long tank of water. | About half as many problems at trials. | Six runs for each kind of ship, remembered |
| Drawing to cutting (done) | **Mould loft.** Full-size patterns chalked on a floor, then hung on the wall. | About 5% more ships and up to a quarter fewer problems. | Patterns kept for each kind of ship |
| Materials (done) | **Propeller foundry.** A bronze propeller for each ship: packed, poured, cooled, polished, then hauled along the quay to her stern. | Owners pay 8% more. If it's late she sails with a bought one, so nobody waits long. | One casting for each ship, carried by people |
| Finishing (done) | **Sea trials.** A ship finished at the pier goes out into the river before she's handed over. | Everything trials would find is found in one trip of about a minute. | A trip the whole river makes room for |
| Checking (done) | **Engine test bed.** Run the engine ashore before it goes in. | "Engine runs hot" is found in the workshop, where it's cheap to fix. | Problems found one step earlier |
| Launching (done) | **Fitting-out quay.** Launch the bare hull and finish her afloat. | The slip is free for the next ship: 7% to 23% more ships, and a third fewer people waiting. | Two jobs at once, like the dry dock now |
| After delivery (done) | **Guarantee work.** Faults you missed come home as a ship in trouble. | You mend her in the dry dock, the yard learns, and the owner pays what they held back. | The dry dock |
| Over all of it (done) | **What's holding her up?** A board that names the slowest step right now. | You can tell which of the others to buy. | Time each step spends waiting |

Everything here is live. Kits, with everything for one section on one trolley, were measured and dropped: even perfect ones built only 5% to 15% more ships, and left about half the yard standing about with nobody to go and see. The board and the test bed teach what the game is about: find the slow step, and catch problems early. The quay changes the rhythm most: there are two ships on the go, and trades that finish early have somewhere to be.

*Done when* the board names a step, you buy the thing that fixes it, and the board moves on to another step.

### 5. Ships with lives (done)

Turns the biggest earner into the thing you care about.

- **Cargo comes home.** *In the game.* Pick what each ship brings: timber, steel, engine parts, chips or passengers. Three hands row out to meet her, bring it up the creek to the landing steps and carry it to the pile. Still to come: ore, which would need a cart from the steps to the steelworks.
- **They wear out.** *In the game.* Voyages and gales leave rust you can see, and a rusty ship earns less, down to half. She comes in for a refit in your dry dock, and the rust goes as people work round her. After four refits she's past saving, and you can send her to the breaker for her steel.
- **The register.** *In the game.* Every ship you've built, with her picture, how the build went, how many voyages she made for you and what became of her.
- **A proper launch.** *In the game.* She's dressed with flags, people gather, someone names her and breaks a bottle on her bow, and everyone cheers.

*Done when* you can name a ship you were sorry to scrap.

### 6. Coming back (done)

- **While you were away.** *In the game.* After two minutes or more away, up to a day of what you missed goes by in about 12 seconds, in front of you. A tap skips it. Whatever hasn't been played goes in the bank as before.
- **A letter from the foreman.** *In the game.* What was launched, what came in, who was pleased or cross, what's holding the ship up, and who's waiting at the table. It's kept under More until it's answered.
- **Something to decide.** *In the game.* After ten minutes or more, the letter asks one thing: a trawler adrift, a barge of cheap goods, someone from the newspaper, a dinghy for the village school, or a school leaver who wants a trade. Both answers are good for something. If you don't say, the foreman picks the second.

Still to come: more questions, some for the later ages, and answers that turn up again weeks later.

*Done when* opening the game after a night away takes under a minute and leaves you with something to do. It takes about 15 seconds.

### 7. Winning the work (done)

Uses the marketing-to-sales handoff chart Kyle shared. The chart is in the Orders panel.

- **Orders come from people.** *In the game.* From the tug up, someone who wants a ship walks in at the gate. A clerk meets them, walks them round the ship on the slip and works out a price.
- **They get lost on the way.** *In the game.* Nobody met them, they saw a red marker, three orders were ahead of theirs, or they got tired of waiting. The chart shows how far the last forty got and which step loses most.
- **Choose between orders.** *In the game.* Up to three on the table. Each owner always works the same way: Tidewater Tugs is in a hurry, Rosa Lindqvist wants it perfect, Lord Vale changes their mind. If you don't pick, the yard builds for whoever has waited longest.
- **They remember.** *In the game.* A good ship on time makes a friend. Friends come back sooner, pay a little more and send other people. A late one keeps people away for a while.
- **Two places.** Posters by the gate bring half as many again. The visitors' room has its own clerk, and people wait there twice as long.

Still to come: owners who bring news to the paper, orders for two sister ships (with release 10), and telephones and screens in the later ages.

*Done when* the chart shows where work is lost, and fixing the worst step brings a visible queue to the gate.

### 8. The town (done)

- **People have names and lives.** *In the game.* The same person keeps the same cottage, friend and seat in the pub. Tap anyone, or a name on a workshop's page, to see who they are and go along with them. They sit down for tea with a mug, and hold a hammer, spanner, saw, roller or coil of cable while they work. They climb ladders up the staging, on the slip and at the assembly spaces, and stand on its planks.
- **The town needs things.** *In the game.* A fishmonger, a baker and a coal merchant, filled by your carts. People queue on the way home. A loaf means dinner at the job, a warm cottage means no tea break before dinner, and a fish supper sometimes ends in an idea. Power comes with release 9, when machines start to need it.
- **More town, more hands.** *In the game.* Eight people to a trade until there's somewhere for more to live. A row of new cottages faces the green, and a second row in the container age. Each lets two more join every trade.
- **Send a cart yourself.** *In the game.* Tap a pile, or open a works, and choose where it should go. It goes before anything the carts choose for themselves.

*Done when* you can follow one person from their door to their bench and back.

### 9. Upgrades that do something (done)

Asked for by Kyle, 27 December 2026. Most upgrades are only a bigger number: "everyone works 20% faster". Nothing in the yard looks or happens differently. Each one should change what people or machines do, and the yard should get faster because of that. The same goes for anything that gives a percentage, not only speed: better pay, fewer mistakes and longer launches should ideally have a reason you can watch too. It's an aim and not a rule: a visible change and a number can go together, and where nothing natural fits, a plain number can stay.

It matters more than it sounds. In the steam age a section is only being worked on for about a third of the time. Another third is waiting for someone to walk over. A tool that makes hands quicker can't touch either the walking or the waiting.

Measured with eight people in each trade, building ocean liners: with level 4 tools people spend 10% of their time working and 34% fetching things. With level 8 tools it's 6% and 43%. So upgrades that save a trip, or let one trip do for three jobs, are worth far more than quicker hands.

**First, a review.** List every upgrade, what it says, what it does in the code and how many seconds it really takes off a section. `speed()` and `care()` in `core.js` hold nearly all of them. Some already work the right way and are the pattern to copy: the guillotine cuts two sections at once, teams carry a section on to its next job, the train brings steel already cut, and the frame furnace has ribs waiting.

**Then change them,** one trade at a time:

| Upgrade | Today | What it could do |
|---|---|---|
| Better tools, every trade and level | 25% faster | A new tool you can see at each level. Painters go from brush to roller to spray. Cutters go from hand shears to a punch, then a table that carries on by itself |
| Power house | 20% faster | Belts turn a machine in every workshop. It keeps going while its person fetches the next piece |
| Floodlights | 40% faster aboard | Work on the ship stops at dusk without them. With them, the night shift can go aboard |
| Pipe bender | Fitters 70% faster | Pipes are bent in the shop before the section goes up, so nobody climbs down to measure again |
| Spray rig | Painters 70% faster | One pass covers a whole section and the one beside it. Everyone else keeps clear until it's dry |
| X-ray scanner | Surveyors twice as fast | Checks three sections from one spot |
| Computer drawing | Designers twice as fast | Sections of the same shape share one drawing, and a change redraws them all |
| Robot welders, robot arms | 50% faster | They run the long seams alone. Someone sets them off and goes on to the next job |
| Practice bridge | Trials twice as fast | The crew rehearse while she's still on the slip, so there's less to do out on the river |
| Printed parts | 25% faster | Small parts are made beside the job. Nobody walks to the stores |
| Swarm crews | 60% faster aboard | They work on every section at once and take up no room |
| Wind farm, fusion plant | 30% and 40% faster | Machines need power, and stand still when there isn't enough. These end that |
| A bit quicker, old hands | 6% and 25% faster | People get better at jobs they've done often. You can see it on their page |
| Piece rates, take your time | Faster or slower | People skip asking first and leave things lying about, or always ask and always tidy up |
| Training school, templates, hard hats, digital twin, spot it early | Fewer mistakes | Each stops particular mistakes, in a way you can watch: a lesson, a jig, a rehearsal, a warning light |
| Top rating, a better name, deep pockets | Ships pay 20%, 8% and 30% more | A surveyor from Lloyd's comes to look her over and hangs a plate on the yard wall. Owners who hear about it walk in and offer more. Someone who got rich on your old ships comes to order another |
| Two more tugs, harbour radar, local knowledge | Longer to launch in | The tugs are out on the river and hold her against the tide. The radar mast finds a gap in the fog. An old pilot tells you when it's safe |
| Steam whistle, canteen | Shorter tea breaks | Already real: people hear it and go back. Keep |

**What the review found** (27 December, seconds a ship, with and without each one):

- Half of the upgrades changed nothing you'd notice. The pipe bender's "70% faster" took 2% off a ship, because fitters are hardly ever what a ship is waiting for.
- Four made the yard slower. Limit work in progress: 38%. Teams that finish the job: 22%. Learn each other's work: 12%. Speaking tubes: 10%. Helpers took the last places aboard, so the captain couldn't get on, and people wandered off just before their own job came up.
- A ship's time is ten steps in a row for each section, and most of each step is someone walking over. Saving a trip, or having the next job's parts there already, beats quicker hands.

**Show that it worked.** Each upgrade's page says where a section's time went before and after, using the same bar as the chart.

**In the game now.** Kyle's rule: a reason you can see is the aim, not a must, and a visible change and a number can go together.

- *Power house* 20% faster, and benches where idle people make parts for the trade that's furthest behind. *Pipe bender* the same for pipes.
- *Floodlights* keep both shifts on for an hour at dawn and dusk. *Spray rig, scanner, cable winch, guillotine, computer drawing* do two or three sections at once.
- *Robot welders* cling to the hull and join new sections. *Robot arms* finish a job someone else set off. Both call for a person when something's wrong.
- *Practice bridge*: captains rehearse while she's being built. *Computer drawing*: the next ship is drawn early. *Printed parts*: nobody fetches.
- *Wind farm, fusion plant*: two or four electric trucks make parts and drive them to the ship. *Sea farm*: nothing grows on the paint, so trials are quicker. *Swarm*: bright specks gather round whoever's working.
- *Apprentices* stand by someone and pass them things. *Old hands* have white beards and hardly ever go wrong. *Piece rates*: people run, skip tea and don't ask. *Take your time*: people look their work over. *A bit quicker* is a tool box beside the ship.
- *Better tools* have twelve names in each trade, and builders, cutters, fitters and painters change what they hold.

- *Training school*: an evening class. A third of the day shift go each night, and only people who've been lately make fewer mistakes. *Top rating*: a surveyor from Lloyd's taps their way along each finished ship. *Hard hats* replace the caps in 1968. *Two more tugs* lie off the slip with steam up.
- *Did it work?* Each upgrade says how long a ship took before it and how long they've taken since.

**Left as plain numbers**, because nothing natural fits yet: templates, a sharper eye, a better name, deep pockets, no blame, spot it early.

*Done when* every upgrade that could naturally have something to watch has it, none makes the yard slower, and the bot games finish each age within a tenth of today's times.

### 10. The second slip (done)

Two ships on land at once, side by side. The fitting-out quay in release 4 does half the work first.

- A second slipway outside the first, over the river. When a hull stands complete she's rolled out onto it on rails, and the next keel goes down behind her. She's launched from there.
- Sister ships: build the same kind again and half the drawings are ready on the first day.
- A choice of which ship comes first, on the Chart panel, which shows every ship on the go.
- A quarter more ships in the same time, and two on land about two thirds of the time.

*Done when* old saves load and two ships build, launch and pay without getting tangled.

## The wide world (releases 11 to 15)

Asked for by Kyle on 27 December 2026: the rest of the map should be large, busy, and work.

**What's there now.** The yard and village are full of people. Outside them is a real map of the river: a city 1.1 km across the water, an island, the old docks to the west, a town of 1,200 buildings and hills behind. It's all scenery. A few ships pass, and nothing else out there moves. Past the edge of the map the fields smear into stripes.

**The idea.** Six districts, each with a job, joined up by things you can follow from one end to the other. Tap a ferry, a train, a barge or a lorry anywhere and it tells you where it's going, what it's carrying and why, and you can ride along.

| District | Where | What it does | What goes to and fro |
|---|---|---|---|
| The river | Between us and the city | Brings and takes everything. Tides, pilots, buoys, weather | Ferries, pilot boat, barges, dredger, lifeboat |
| The old docks | West, x -700 to -200 | Where your ships unload, and other people's | Cranes, lock gates, lorries, trains |
| The town and the line | Round behind the village | Where more of your people come from | Trains, trams, buses, milk carts |
| The land behind | Hills and fields to the south | Bread, stone, timber, water | Tractors, sheep, narrowboats, a quarry railway |
| The city | Over the water | Buys ships, sends owners and visitors, and grows | Ferry, bridge traffic, lights, cranes |
| The sea | Past the island | Where your ships really go | Storms, convoys, a chart with other ports |

**Four rules for all of it**

1. **It does something.** Anything that moves carries, brings, takes or makes something the yard or the town can feel, or it's weather or wildlife. Nothing out there earns by itself.
2. **You start it.** Each district wakes up when you do something: build the ferry it needs, lay the line, sell a ship to it. So the world fills up because of you.
3. **You can follow it.** Every journey has two real ends. Nothing appears from nowhere or vanishes in view.
4. **It stays cheap.** One way of moving things along a line with stops, used by everything. Each kind of thing is one draw. A phone still draws the whole river at 30 frames a second, and the download grows by less than 2 MB in all.

### 11. The river works (done)

- **The engine for all of it** is `src/wide.js`. Boats follow lines with stops, or steer for wherever they're needed, and keep out of the way of big ships. Tap one to see what she's doing, and go along with her.
- **The ferry** runs to the city, and later a second one to the island. People walk off it to the pub, the shops or the slip, pay, and go back for the next boat. Some of them want a ship. The last ferry you built is the one that runs.
- **The barge** brings what the yard is shortest of from the old docks, for two thirds of the merchant's price. A crane lifts it out and three porters carry it. She only fits under the footbridge when the tide is down a bit.
- **The pilot** goes out from the island to meet each of your ships, and they come in nearly half as fast again.
- **Mud** fills the channel from 1968. Ships creep in and there's less time to launch. The river board's dredger comes when it's bad. Your own keeps it clear and sells the gravel.
- **The lifeboat** goes out in most gales to a ship in trouble and tows her in, and her owners pay.
- **Buoys, a sailing race every third day, seals on sandbanks** at low water, and white water behind everything that moves.

*Left for later:* ships you built joining the race by name, an owner arriving in their own launch.

### 12. The old docks and the line (M): done

- **The railway goes somewhere** (built). From the quay, over the old basin on twenty arches, past the old docks and over the hill to town. Trains keep apart, wait at a signal for the quay's one line, and the road has gates.
- **Three trains** (built). The steel train comes all the way from town. The passenger train brings people who live there, visitors, and people who've seen your ships. The goods train takes what your works can't use.
- **The old docks wake up** (built). Cargo ships you've sold come here with their names on and are unloaded by cranes. A lorry takes their steel to the station, and the steel train picks it up.
- The engines change with the ages: steam, diesel, electric (built).
- Later: lock gates at high water, and the sheds filling and emptying. Trams, buses and the road to the bridge have moved to release 14, where there's a city for them.

*Done when* you can follow one steel plate from a ship at the old docks to the side of a ship on your slip. (You can.)

### 13. The land behind (done)

- **Home Farm.** Four fields are ploughed, sown and cut, strip by strip, by two horses, then a tractor, then a combine. The wheat goes to a windmill and its flour to your baker, so a loaf no longer waits for flour from town. A milk cart takes milk, eggs and potatoes to the canteen, and after a farm dinner nobody stops for tea in the afternoon. Cows, sheep, and lambs in spring.
- **The quarry and the canal.** Three narrowboats bring stone down through three locks, with water that really rises and falls and a keeper who works the gates. What the yard doesn't need is sold at the old docks.
- **Mended roads.** A road gang with a steam roller lays the stone on whichever roads your carts use most. Carts go a third faster there until it wears away.
- **Seasons.** Ten days make a year, which is two hours. Blossom, dry grass, turning leaves, bare trees and snow, on everything. Coal lasts longer in summer than in winter.
- **The wood by the sawmill** is felled a tree at a time, replanted, and grows back.
- **Past the edge of the map** it's fields as far as you can see, and they change with the seasons too.

*Left for later:* a reservoir, wind and rain that do some work, and the quarry's own little railway.

*Done when* you can tell the season from any picture (you can), and every loaf in the village began in a field you can find (it does, once you own the farm).

### 14. The city over the water (done)

- **It grows with your ships.** Each ship you sell ties up at the city's quay to load before her first voyage, and a building goes up there with her name on it, under its own tower crane. Small boats bring markets and terraces, cargo ships warehouses and offices, liners hotels, cruise ships and later ones the towers. When the plots are full, something small comes down to make room. Tap a building to see which ship it's named after.
- **More people over there** means more on every ferry.
- **The bridge.** After your first container ship they start on it: legs, two towers, cables, then the deck a section at a time. It's slow by itself. With a lifting ship of yours it goes four times as fast, and you can watch her hoist each piece. When it opens, the merchant's lorries come half as fast again.
- **The quay**: a ferry stage, a pleasure pier, a big wheel, cranes that change when container ships start calling, trams (horses, then double-deckers, then electric), and people out for a walk, most of them in the evening.
- **Night**: lit windows, and fireworks for a new kind of ship, a new mark, or the bridge.
- **Go and look**: More, then "The city over the water".

Yards from before this start with the city their ships have already earned.

*Left for later:* people seen boarding your ship at the quay, trams and buses on our side of the river, and a railway station over there.

*Done when* someone who's played for an hour and someone who's played for twenty have different cities. (They do: sixteen low buildings against sixty-five.)

### 15. The sea beyond (done)

- **A chart of the sea**, with real coasts and eleven ports from Dublin to Port Said. Your ships cross it as they go, and when one's out there she isn't in the river. More, then "The sea", or the tab beside your fleet.
- **You choose where each ship goes**, just next time or every time. Left alone, a captain picks. A longer trip pays more, each port likes a certain sort of ship, and what a ship brings home depends on where she's been: pine from Bergen, plate from Bilbao, engine parts from Hamburg, people from Lisbon and New York, chips from Port Said.
- **Ports ask for things**: a lifting ship to move a church, anything at all to bring the mail. The first of yours to get there is paid two and a half times as much, and the port remembers. Nothing's lost by ignoring one.
- **Weather crosses the chart** from the west four minutes or so before it reaches the yard. Ships wait in port or sail anyway, as you like. One that's caught is slowed, rusts and is paid 15% less.
- **In the air**: a balloon that lands on the common, an airship that ties up on the hill, an airliner, and an air taxi at the end. Each has somebody aboard who wants a ship. Ports you've helped send their own people, who pay a little more.

Ships earn about a tenth more than before if you leave them to it, and more if you send them where they're wanted.

### 15½. Lining up: another layer to building a ship (done)

Kyle asked for an extra level of complexity to building the ships that you can improve on over time, shown on the same charts.

- **Every section comes out a few millimetres wrong.** The drawing, the cutting, the heat of joining plates and the lift each add some. Bigger ships and later ages add more, so each age makes it messy again.
- **What's over is trimmed off on the ship** before a section can be joined to its neighbour, and you can see it standing proud until then. Anything within 3 mm goes straight in.
- **Somebody measures.** First with a striped rod and a chalk line, then two people with a brass level on legs, then a laser, then drones. A gap that's been measured takes half as long to trim, and the yard learns from it.
- **You choose what to get better at**, one thing at a time, or the foreman goes for the worst. Ten steps for each of the four, and every step takes a fifth off. Things you already have help too, like patterns from the mould loft or robot welders.
- **What it's worth:** quicker joining, fewer parts that don't fit, and owners who pay up to a tenth more.
- **On the charts:** each row of "This ship" says how far out that section is, with trimming in yellow. A section's steps say what each one added. "Lining up" has the last thirty ships as a line, coming down.

Layers that could follow in the same way, if this one goes down well: how heavy she turns out against her drawing, and how quietly she runs.

### 16. The working ocean and the far shore (done)

- **A new age, the working ocean (2055)**, between clean and connected and the far shore. Two ships: the sea sweeper, with a bin for each kind of thing she picks up, and the floating farm, with glasshouses and an orchard. Four new kinds of mistake, from jellyfish in the pumps to a gull nesting in the hull.
- **Tide turbines.** Six, then ten, standing in the river. While the tide runs everyone works up to 30% faster. At slack water they lift their blades out, swing round and wait.
- **Litter boats.** They go round the river picking up what's drifting on the tide. A floating works presses it into parts, a drone brings them over, and a fitter or electrician who uses one gets that job done half as fast again.
- **A reef** of old hulls that slowly grows over. Dolphins come once it has, and people pay to go out in a glass-bottomed boat.
- **Raft Town.** Every floating town you sell is towed out past the island and tied to the last. Then it's a port too, and your ships can go there.
- **The spaceport's cargo comes by your own ships**, from Hamburg and Port Said. A drone lifts it off their decks.
- **Two changes:** seaweed glue, which halves the time to join a section, and ships that write home about what went wrong out there.

## The land and its people (releases 17 to 24)

Kyle asked for better buildings, upgrades for buildings, and better ways for people to get around, based on tests of what everybody is doing. `people.md` has the tests. In short:

- Until the big ships, how fast people walk matters about as much as how good their tools are, but a better road only makes them run faster. In 2090 they average 36 miles an hour on foot.
- From 1995, two thirds of the people make no difference. One person does each job, so two to four people out of 118 are using tools at any moment.
- The workshops, the village and the green look the same from 1888 to 2090.

![Ideas for workshops and for getting about](ideas.png)

These are rough models, in `tools/shops.py`. They aren't in the game yet, and `models.py` doesn't load them.

### 17. Getting about (done)

**People stop turning into sprinters. They get faster because they ride something.** Walking tops out at a brisk run, and everything after that is something you can see, wait for and climb on.

| From | What | What it's for |
|---|---|---|
| 1888 | **A lane by the cutting shed** and **a path over the grass**, worn to mud by feet before you pave them | A shorter way to the ship and to dinner |
| 1888 | **Carrier tricycles** | Whoever fetches brings three things at once. Pushed through mud, ridden on cobbles |
| Cobbles | **Bicycles** | Everyone has one. They ride to a job and leave it in a rack or leaning on something |
| Tramway | **Trams** | A loop past every workshop and round the village. For anyone who isn't in a hurry: to work, to dinner, home |
| 1968 | **Trolley round** | Two tugs leave small parts where they'll be wanted |
| 1995 | **Lifts** beside every section | Getting aboard without a ladder |
| 2055 | **Cable cars** | The far workshops to the quay and the pier |
| 2090 | **Moving walkway** and **pods** | Door to deck |

**Where the day goes** is a new chart: what everyone's hours went on, how they got about, the longest walk, and a map that's darker where more feet have been. Tap a person for their own day.

**What changed on the way.** Bicycles in shared racks, with a lad wheeling them back, launched a quarter fewer ships: people spent the time walking to and from racks. So everyone has their own. The works bus went, because the tram does its job. The footbridge moved to the ground and the village: it made few walks shorter.

**What it did** (ships launched in four days, the average of eight games, before and after, with nothing new bought): 19 and 19 at five minutes, 9.6 and 9.4 at twenty, 10.1 and 10 at forty-five, 8.5 and 8.6 at eighty, 27 and 25 in 1995, 28 and 28 in 2090.

### 18. Small details (done)

Kyle's idea. **Nothing should make you stop and think "that's not right".** Go through the game slowly, close up, one thing at a time, and fix what doesn't make sense.

- **How to find them.** Follow one ship from the first plate to the open sea in every age, then one person for a day, then each place, vehicle and boat. Take pictures from as close as a phone lets you get, and list everything odd before fixing anything.
- **Already fixed:** ships that carry cargo are built and launched empty. Boxes leave a ship one at a time as the cranes lift them. The reflective strip fits the jacket, and nobody wears one before 1995. People, carts and boats now move on every frame; before, it was every second one.
- **Ships close up, done:** decks are closed and flush. Derricks and jibs go up whole, with the mast they stand on. A container ship has open steel frames between her hatches. The dinghy's sails go up when she's afloat, and the tug gets her tyres after she's painted. Staging is steel from 1995.
- **Bigger ships take longer, done.** Kyle's idea. Since 1968 every ship had taken two or three minutes, whatever her size, because no job could go faster than two seconds and the tools had caught up. Now a container ship takes about 9 minutes and a floating town about 18, and each pays for the time she takes, so the ages still come round when they did. A section of a big ship takes four to eight loads of steel, engines and cable, and someone goes back for each. Anyone with nothing to start joins a gang on somebody else's section. That puts 12 to 26 people at work at once in the later ages, where there were two or three.
- **Things standing where they shouldn't, done.** Every tree, lamp, bench and pile was tested against every building: 17 clashed, such as a poplar through the steelworks roof, and none do now. Five bicycle shelters stood across the road and lamps stood on the cobbles. The tram's rails crossed at the gate with loose ends, and its benches had their feet on the rail. People standing on a ship at the pier now rise and fall with her on the tide.
- **Traffic, done.** Carts used to drive through each other nearly all the time in the later ages, and through the tram a third of it. Now they have lanes of their own, keep a gap, wait for the tram, and each has a parking space. Nobody steps in front of a moving tram. Deliveries are within 4% of what they were.
- **Cargo that goes, done.** A ship unloading at the old docks empties a bay at a time, from the top of each stack. One you've just sold comes to the city quay empty and loads there. Your own ships sail on without what the rowing boat took off them.
- **Bicycles and winter, done.** Nobody rides indoors any more: bicycles are left at the door. Long things are tied along the side of the bicycle, not held across the handlebars. When it snows, everyone who's out of doors has a heavy coat and a scarf on.
- **Windows after dark, done.** You see a lit room through the glass, brighter near the lamps. A big pane used to be a slab of plain yellow.
- **More things standing in each other, done.** Every lamp, tree, bush, bench and bollard was checked against everything else. Bushes were growing through the drone deck and trees through the solar panels, lamps stood in a floodlight, a tram stop and the bandstand, and grass grew inside the paint shop.
- **Inside the workshops, done.** With the roof off after dark, a workshop is lit inside: the nearest street lamps move in to whichever ones you're looking at. Windows no longer hide behind the blackboard, the wall chart and the filing shelves. The coal is outside the power house, not in the classroom.
- **Trees in winter, done.** Bare trees have twigs with snow on them. They used to have scraps of leaf.
- **Wet weather, done.** People put on oilskins when it rains and take them off indoors. The collar and the hat keep the colour of their trade.
- **The title screen, done.** A liner steams past behind the title in a new yard, and carries on down the river once you've begun.
- **The drawing at the top, done.** What isn't built yet is a pale drawing of the ship, not a grey slab.
- **What people say, done.** No two people nearby say the same words at once, and there are more things to say while waiting for a load.
- **The big ships up close, done.** Towers, gas tanks, funnels, lifeboats and wing masts go up whole. They used to be sliced where two sections meet, so floors hung in the air. A tower rises a floor at a time as the sections under it are fitted out.
- **Glass you can see through, done.** The floating farm's glasshouses show the crops, and glow at night. They used to be slabs of gold. The sweeper's bins are open and empty until she's working. The hydrogen ferry has a deck inside, not a sheet of light people waded through.
- **Bicycles on the staging, done.** Anyone starting a journey from up on the staging got on a bicycle there and freewheeled down through the air. Now they climb down first.
- **Floodlights, done.** The slip after dark is lit evenly. It used to be nearly white under each one.
- **Ladders, done.** One ladder in six stays up when the staging comes down, and people who still have work on deck use it. They used to climb where there was nothing. Nobody is left standing in the air when their staging is taken away, and whoever is on deck when she's rolled out rides across with her.
- **Decks that follow the hull, done.** Cabins, decks and rows of windows get narrower towards the bow and stern with the ship. They used to run straight on and hang over the side.
- **The start of the game, done.** Empty plots are cinders and weeds, marked out with pegs and string, with bricks and sand left behind. The dry dock is flooded with green water and has an old sailing ship rotting in it. When you buy the dock a boat tows her out and down the river, and the first repair waits until she's gone.
- **Nothing hangs in the air, done.** A script now finds anything that isn't standing on something. It found tree stumps, the fish market's awnings, name boards at the old docks and the sea's solar panels. The gravel heap no longer hangs over the quay edge.
- **The far places up close, done.** The steelworks has hoists, bunkers and doors, the pit has a proper screening house, and the farmhouse has one set of windows. The city's hotels have whole windows and doors to go in by. The café at the old steamer has parasols, stools and a counter, and the glass dome has a ship made of light inside it. Cable cars come down between two roofs, not through one.
- **Room on the river, done.** Ships used to sail through the island, a tower of the bridge and a mile of dry land, and small boats went straight through anything at anchor. The shipping lanes bend round now, and boats go round each other. The creek's bridges had a post in the middle of the channel; now they're clear, and the barge and the rowing boats take turns.
- **Nobody stands in anything, done.** Another script follows everyone for a day and finds anyone standing in something solid. The spare places in every workshop were inside the big machine or a drawing desk, so people worked waist-deep in steel. Rope was stacked where the welders stand, and the coal heap was in the middle of a lane. Each trade now gets together inside its own shop, not in the road with carts going through. Steel plates stand in a rack, and there's no lamp on the railway.

*Done when* someone new can watch for ten minutes in each age and not find one.

### 19. Every ship has a job (done)

Kyle's idea. **Every kind of ship you build does something you can see, and the world is different because she's there.** The ferry already works like this: the last one you built is the one that runs, and people come ashore from her. Now all seventeen do.

When a ship is finished you choose: hand her to her owner, send her to sea to earn, or **give her a job on the river**. One job each, and the job shows on her page, on the river and in what changes.

| Ship | Her job | What changes |
|---|---|---|
| Rowing boat | Lands cargo, and is for hire at the steps | With two or three, ships unload sooner, and people row on their day off |
| Sailing dinghy | A sailing school, and the race every third day | Youngsters from the village learn to sail. Some join the yard, and the race has your boats' names in it |
| Fishing boat | Goes out at dawn, back with the tide | Fish for the market and the canteen. Gulls follow her in. Too many boats and the fish get scarce |
| Harbour tug | Meets big ships, and stands by at launches | Ships tie up sooner and launches don't wait for the wind |
| Mersey ferry | Carries people over the river | A second and third boat mean more visitors, and people who live in the city can work for you |
| Cargo ship | Fetches what you're short of | Timber, steel or parts, by the shipload, without a merchant |
| Ocean liner | Calls at your landing stage | A crowd for the pub and the shops, and people off to live abroad. Later she's tied up as a hotel |
| Container ship | A weekly run to the terminal | The cranes have steady work, and the shops sell things from further away |
| Lifting ship | Carries what no lorry can | Brings a whole second-hand crane, a bridge span or an old ship for the museum |
| Gas carrier | Feeds the gasworks | Kilns, furnaces and street lamps burn cheaper gas, until you go clean |
| Cruise ship | Stops for a day in summer | Tourists for the museum and the village |
| Wind farm ship | Puts up turbines at sea, one by one | You can count them from the yard, and each one powers a workshop |
| Hydrogen ferry | Takes over from the old ferry | Quieter and twice as quick, and she runs at night. The river gets cleaner |
| Sea sweeper | Clears litter and weed | The water goes from brown to green to clear, and seals and dolphins come back |
| Floating farm | Anchored off the island | Food for the canteen and the village, tended by people who row out |
| Crewless wing ship | Sails on her own, day and night | Fetches for you like the cargo ship, only faster when it's windy |
| Floating town | People live on her | A new place on the river that sends you workers, customers and children for the school |

- **They change each other.** A cleaner river has more fish. More ferries bring more visitors to the museum. A tug makes room for a liner. This is the part that makes a second one of something a real choice.
- **They need looking after.** A ship with a job rusts, comes in for a refit and gets old, and the job stops while she's away, so a second one is worth having.
- **Somebody asks.** The village says what it's missing: "There's been no fish since the *Mary* went for scrap." It's never a must.
- **Money only when something happens:** a fare paid, a catch sold, a ship towed.

- **All seventeen, done.** More, then "The river". Ask for a boat and the yard builds her next, or keep one that's already in your fleet. The first five work the river from the start. The cargo ship fetches what the yard is short of, the lifting ship lands whole sections made somewhere else, the gas carrier fills two gasholders that heat the frame furnace and the cottages, and the container ship, liner, cruise ship and wing ship take turns at the berths.
- **The newest five, done.** The wind farm ship puts up eight turbines out past the lanes, and each drives one trade's workshop when it blows. The hydrogen ferry runs all night. The sweeper clears the river over a few days: the water changes colour, fish and seals come back, and dolphins swim ahead of her. Two people go out to the floating farm every morning and carry the crates up to the canteen. The floating town sends people to the shops and the pub twice a day, and two more workers for each trade.
- **Left for later:** the liner tied up as a hotel, a lifting ship bringing a crane or a bridge span.

*Done when* you'd build one of every kind because of what she does, and you can tell what a yard has built by looking at its river.

### 20. Friends (done)

Kyle's idea. Today everyone has one friend, for good, and they go to the pub together every third night. **People should know lots of people, and what they do together should change who they're close to.**

- **Friendship grows and fades.** Working on the same section, getting the same tram, living next door and helping each other out all count. So does falling out: a wrong part, a borrowed hammer. Everyone ends up with a few close friends, some they nod to and perhaps one they avoid.
- **An evening is a choice.** People ask each other, and go if they get on and aren't too tired:

| What | When | What you'd see |
|---|---|---|
| The pub | Any night | Three or four round a table, not always the same ones |
| A birthday | Each person's own day, every year | Bunting on the cottage, a cake from the baker, friends arriving with parcels, singing. The canteen does one at dinner if they're at work |
| Working late | When their ship's nearly ready | One lamp on in the workshop. A friend brings supper over and stays to help |
| Supper at someone's house | Any night | Two people walk to a third one's door, and the window lights up |
| Cards, darts and dominoes | Wet evenings | The pub, or a kitchen |
| Fishing off the quay | Summer | Two people on the edge, not saying much |
| Football on the green | Light evenings | Whoever's about. Trade against trade before a holiday |
| A row, a sail or a swim | Days off | The boats you've built, if you kept one (release 19) |
| Allotments and gardens | Spring to autumn | Swapping beans over the fence |
| The band, the choir, a dance | Once a week | Practice you can hear, then a night when everyone comes |
| Off to the city | Days off | The last ferry home, carrying shopping |

- **Going to work together.** People wait for each other at the gate, walk in pairs or in a line of bicycles, and save a seat on the tram.
- **Bigger days.** A wedding, a new baby, a retirement with a clock, a leaving party, someone home from sea. Most of the village comes, and each one goes in the register of the yard.
- **It helps the work, and you can see how.** Friends ask each other sooner, so fewer mistakes get built in. They lend a hand without being told. People who've had a good evening start brighter. People who've fallen out take the long way round, until someone sits them down with a cup of tea.
- **Tap a person** to see who they're close to, what they did last night, and what they've got planned. "Kit's birthday tomorrow. Six people are coming."
- **You can join in.** Buy the cake, lend the hall, or send everyone home early. Never a must.

- **Done.** Everyone has a number for how they get on with everyone they know, from working beside them, living next door, travelling in together and going out together. It fades, so most end up with three to six friends, and now and then two fall out over something small until a friend of both takes them to the pub. Fourteen ways to spend an evening, on a green with a bandstand, allotments and racks for bicycles. People on nights have theirs in the afternoon, so the village is busy by day too. More, then "The village" says what's on tonight, whose birthday it is and who isn't speaking.
- **What it does at work.** Friends are asked first and give better answers, people who aren't speaking don't ask each other at all, a good evening makes for a quicker morning, and supper brought to someone working late keeps them going.
- **Left for later:** retirements and leaving parties, darts, a choir, days out in the boats you've built, and prams that grow up into children at the school.

*Done when* you can follow one person for a week and every evening is different, and you can guess who their friends are by watching.

### 21. Workshops that grow (done)

**Each workshop is a building you look after, not a shed that stays the same for 200 years.** Five looks, each with its own shape against the sky, bought one workshop at a time from its own page:

| | Building | From | What it's like |
|---|---|---|---|
| 1 | **Lean-to** | The start | Rough posts and old canvas. The first four trades begin in one, 5% slower than in a shed |
| 2 | **Brick shed** | The start | What everyone had before this, each with its own walls |
| 3 | **Long shop** | 1968 | Steel windows from end to end, and daylight through the roof. 6% faster |
| 4 | **Glass hall** | Clean seas | You can see in and out, with trees in tubs and a roof that makes power. 12% faster |
| 5 | **Grown hall** | 2055 | Bent timber and glass with a meadow on top. 20% faster |

The last three have three kinds of roof each, dealt out so that neighbours never match. Four masons put each one up, behind scaffolding, while work goes on inside.

What you can add to one:

- **A second bay** through the back wall: two more benches, and tools for two more people at once.
- **Big doors and a trolley.** Parts made ahead go on the trolley, up to four loads at a time, and whoever made them goes straight back to work. It needs power for the machines.
- **A gallery** with a designer on it. When a drawing's wrong, whoever finds the mistake calls up, and it's put right there and then.
- **A yard out front:** benches, a kettle, a tap and flowers. On dry days four people have their dinner and their tea there, and don't walk to the canteen.
- **Keep it or rebuild it.** A shed that's kept as it was gets a plaque. People come to photograph it, and each one buys a postcard. You can still rebuild it if you change your mind.
- **Its colour.** Eight to choose from. A painter does it when there's one free. Walls get sooty, faster in the early ages, and painters see to them in spring.

You can tell the age, and whose yard it is, from the rooftops: the colours and roofs are yours, and grass or glass says when.

**What came out of checking it.** A new test follows everyone for a day and finds anybody who goes through a wall. It found an old fault: the way along the dry dock began inside the wiring shop, so everyone going to the dock walked through it, and thirty metres out of their way. They don't now.

**Later:** looks for the canteen, the power station, the school and the offices.

### 22. The museum (done)

Kyle's idea. **A museum of your own yard, and you can walk round it as one of the visitors.** It stands on the grass west of the ropeworks, from 1968, with a path up to it from the village.

- **What's in it is what you did.** A model of the first ship of each kind you built, in a glass case with her own name on the card and her own colour. The mistake your yard has made most, with how many times. Drawings by the school. What's gone wrong and how much of it you've learnt to stop. Your people's names on brass.
- **It grows.** One room in an old workshop, then a glass hall, one of your own ships standing ashore behind it with stairs up to her deck, a makers' wing, and a wing for the new seas with the whole world turning in the middle. You choose what stands in the middle of the hall (an anchor, a propeller, an engine, a robot arm, a diving bell or a drone) and which ship comes ashore.
- **See it through their eyes.** Tap a visitor, or pick one from the museum's page, and choose "See what they see". The view is theirs: through the door, past the desk, from one thing to the next, and up on deck. Drag to look round. A line of words says what they think. The same button is there when you follow anyone else.
- **Who comes, and what they leave behind:**

| Visitor | How they come | What happens after |
|---|---|---|
| People on a day out | The lane, the ferry, the train, your cruise ships | They buy a ticket and a cup of tea. If they liked it, more come |
| Shipbuilders from other yards | In twos, early | They stop at the tools and the mistakes, then go to a workshop, and your people learn something |
| The school, every third day | In a line behind the teacher | New drawings on the board, and a few days later one of them asks for a job |
| Owners | On their own | They stop at a model they like, then walk to the office and ask for one |
| Your own people | After work, with friends | They stand by the ship they built |

- **Curators carry each new thing in** from a crate by the door, and dust. A ticket costs more when there's more to see, and a bigger place holds more people, so the whole museum earns about four times what one room does.

**Later:** the derrick, the first bicycle and the old board from the quay as things to show. Things nobody looks at going into the store. An old brick shed or the old steamer becoming part of it. A gallery on the water. Names of people who've retired, once people retire.

### 23. A gang for every job (done)

**The ship looks busy, and hiring matters all game.**

- **Gangs.** Every section of a big ship wants a gang: four to build or paint, three to cut, fit or wire, two for the rest. Whoever's free joins one before doing anything else, stays with it from job to job, and lends a hand to other trades out on the ship. A full gang works at more than twice the pace of one person.
- **A rivet squad** on the steam age ships: one heats, one throws, one holds a bar behind the rivet and one hammers. You can see the hot rivet go through the air. Later one holds the plate and one grinds the welds.
- **A hut by the ship** with benches round a drum of hot coals. People have their tea there when it's nearer than the canteen, and wait there for their next job. It saves 5 to 10% of the time a ship takes in the first two hours.
- **Labourers with a round.** They join gangs that are short, bring what the next jobs need on a handcart, and sweep when there's nothing to bring. Before this they stood still four fifths of the day.
- **Apprentices** go to the same person every time.
- **At a launch** everyone who isn't down there watching stops and cheers.
- **"What's holding her up?"** says when a job is short of hands.

*What it came to:* 19 to 21 people up on the ships at once in the last age, where there were 14, and 7 to 8 in 1968, which only has about 30 on a shift. Sending half the yard home costs up to a quarter of the ships, where it used to cost almost nothing. The aims were twenty from 1968 and a third.

*Not done, because it wouldn't have helped:* a second big crane. Sections only wait for the crane one or two seconds in a hundred now, so two at once would be a lot of money for nothing. What a yard is short of is people.

**Later:** retiring, so an apprentice can take over. Moving the staging and painting lines on the ground, which suits 24.

### 24. The ground and the village (done)

**The same corner looks different in every age.**

- **Every ship you launch pays for five cottages to be done up.** Two handymen go round with a ladder, along one lane and then the next, so there's always a mix. Porches and windows in the roof in 1968, a conservatory, a dish and bins in 1995, panels and vegetables after that, then roofs with grass on, then a glass lantern on the ridge that's lit at night, and roses.
- **The green by the canteen** is made into something new in each age: a paddock with two horses, a garden with an anchor made of flowers, a car park with one brave tree, a wild meadow with hives, a pond for the rain, and an orchard with lights in it. A new yard starts on cinders, and grass comes up over the first four ships.
- **Cars, then ones that plug in, then none.** Four kinds of street lamp. The last kind floats, and rises for anybody going by.
- **Small things that move:** a cat, a postwoman who goes to every door in the morning, washing that comes in when it rains, and puddles.
- **You can plant fourteen trees.** Each takes an hour to grow up, and blossoms and turns with the rest.

*Dropped:* the footbridge over the creek. The road along the quay already crosses ten metres away, so nobody would have used it. The football pitch and the allotments came with 20.

**Later:** flats over the shops, a window cleaner, cars that drive off to work, and people who sit in the garden for dinner.

### 25. Other rivers (done)

What makes it last for months. Today, moving yards gives you perks and the same place again.

- A fjord with deep water, ice and no flat land. A wide delta with huge tides and mud. A warm island where everything comes by sea.
- Each has its own weather, goods, look and one ship nobody else builds.
- Old yards stay on a map and can send you a ship.

*Done when* a second yard makes you play differently, and not just faster.

**What was built.** The fjord freezes in winter and only an icebreaker lets a ship out, but there's never a tide to wait for. The delta floods, and a big ship only floats off on every fourth high water, but everything's a third cheaper. The warm island has no winter and twice the visitors, but dear goods and long gales. Each has one ship of its own, which puts the hard part right once she's working there. The yard, village and farm stand on the same ground everywhere, and everything round them is different. More, then "Your yards".

**Later:** boats and clothes that belong to each river. The cottages came in 27.

### 26. Review every feature (L): done

`docs/review.md` has an answer and a reason for all 285. Eight kinds of problem that had quietly stopped happening were fixed. Everything that needed work has had it, apart from the villages on the other rivers, which are part of 27. The foreman's bicycle, the pallets and selling up went, once Kyle had read it.

Kyle's idea: stop adding, and look at everything that's already there. It comes before 27, so nothing gets polished that's about to go.

Each feature gets six questions:

1. Is it good?
2. Do we need it?
3. Can we improve it?
4. Should we remove it?
5. Should it work with more of the other systems?
6. Should something about it change?

- **One list of everything:** every ship, trade, place, change, tool, crane, road, problem, order, boat, train, port, panel and button. One line each, in `docs/review.md`.
- **Measure before judging.** For each: when it arrives, how many games ever buy or use it, what it does to ships launched and money (`test/worth.mjs`, `test/whatif.mjs`), who uses it (`test/doing.mjs`), and what else it touches. Then a picture of it on a phone.
- **A map of what works with what.** A line between any two features that affect each other. Anything with one line or none is a candidate to join up or remove.
- **One answer each:** keep, improve, join up, change or remove, with the reason in a sentence.
- **Kyle sees the list first.** Nothing is removed until they've said yes. Old saves must still open, so a removed feature is hidden, paid back and its name kept in the code.
- **Then build it** in order of what makes the most difference, a few at a time.

*Done when* every feature has an answer and a reason, and the ones that needed work have had it.

### 27. Everything looks right (L): done

Every part of the map was photographed again and thirteen things that didn't match were put right: the shore, the far town, the church, the fort, the quarry, the furnaces, the ground round the big works, the city, the sea in bad weather, and the village on each river. The list and the rules for new things are at the end of `docs/look.md`. It costs no more to draw than before.

**Later:** houses on legs on the delta, shutters on the island, and boats and clothes that belong to each river.

Asked for by Kyle, 28 December 2026: every building, near and far, should look right and belong with the rest, the shops and houses included. The whole game should look like one thing. Anything can change to get there, how it plays included.

- **Look first.** Photograph every kind of building and every part of the map, close up, from the usual height and from far off, by day and night, in each age and on each river. List what doesn't match in `docs/look.md`, worst first.
- **One set of rules** for size, brick, roofs, windows, colour, soot and edges, written down so new things follow them: how big a door is, how many bricks to a metre, how a roof ends, how strong a colour can be.
- **The far land.** The plain brick mills repeated everywhere, the blurred grey ground past the village, and streets with nothing in them. What's far off should be simpler than what's near, but the same kind of thing.
- **Shops and houses** that belong to the same village, and change together with the age.
- **Each river's own building.** Timber houses on the fjord, houses on legs on the delta, pale walls and shutters on the island.
- **Light and water:** shadows that reach far enough, night windows that match, and water that suits the weather.
- **Speed stays the same.** Nothing here may make it slower on a phone.

*Done when* no picture from any height, age or river has something in it that looks as if it came from another game.

### Sound, any time (S)

Recorded rivets, steam, gulls, horns and rain, which gets quieter as you zoom out. CC0 clips only, each one listed in the README. It touches little else, so it fits any gap.

## Order

1 to 27 are done. The wide world, 11 to 15, came before the working ocean and other rivers, because both are better with a busy world round them. Lining up came before 16 because Kyle asked for it. The land and its people, 17 to 24, moved ahead of other rivers because Kyle asked for them and because the tests say they matter most: a new river would have the same crowd standing about in it. 18, small details, is next because Kyle asked for it next. 19 follows it because it makes every ship worth building, which is the heart of the game, and the museum and the village both need what it brings. 20, friends, comes next because it gives the people already there more to do before more of anything is built. The museum follows workshops that grow, because it uses the same way of growing a building and can take in an old one. 26, the review of every feature, came before the graphics because Kyle asked for it. 27, everything looks right, is next, so it only polishes what's staying, and covers the other rivers too.

## Two sessions at once

The source files have very long lines, so two sessions editing the same one will clash. Split by file:

| One session | The other |
|---|---|
| 3 and 4, the whole job and a deeper yard: `content.js`, `core.js`, `tools/harbour.py` | 1, safe and smooth: `index.html`, loading in `world.js`, saving in `ui.js` |
| 5, ships with lives: `goods.js`, `life.js`, its own new file | Sound, or people sitting and climbing: `people.js` |

Only one session at a time should re-run `tools/models.py`. Merge small and often, and fetch `main` before starting.

## For Kyle to decide

None of these hold up releases 1 to 5.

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
