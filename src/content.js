/* Slipway: everything you would change to add content, with no logic. See docs/expanding.md.
   Every id used here is saved in players' games, so rename nothing: add new ids, and leave old ones in place. */
/* the ages by name, as places in AGES. Use these rather than numbers, so that another age can be put in between */
export const STEAM = 0, BOXES = 1, BIG = 2, CLEAN = 3, OCEAN = 4, FAR = 5;
export const TRADES = {
  draw: { n: 'Drawing office', who: 'Designer', sec: 5, gang: 1, cost: 140, k: 1.4 },
  cut: { n: 'Cutting shed', who: 'Cutter', sec: 4, gang: 2, cost: 420, k: 3 },
  build: { n: 'Boatshed', who: 'Boatbuilder', sec: 9, gang: 3, cost: 0, k: 1 },
  fit: { n: 'Engine shop', who: 'Fitter', sec: 7, gang: 2, cost: 900, k: 5 },
  wire: { n: 'Electrical shop', who: 'Electrician', sec: 6, gang: 2, cost: 4200, k: 11 },
  paint: { n: 'Paint store', who: 'Painter', sec: 5, gang: 3, cost: 0, k: 1 },
  check: { n: 'Survey office', who: 'Surveyor', sec: 3, gang: 1, cost: 13000, k: 30 },
  trial: { n: 'Trials quay', who: 'Captain', sec: 4, gang: 1, cost: 36000, k: 70 } };
/* what better tools are, in the order they come. TIERS says at which level each one arrives. In between it's a better one of the same */
export const TIERS = [0, 1, 2, 3, 4, 5, 6, 9, 11, 14, 17, 21], TOOLS = {
  draw: ['Pencils and paper', 'Set squares', 'Drawing boards', 'Slide rules', 'Bending rulers', 'Tracing tables', 'Plan printer', 'Calculators', 'Light pens', 'Drawing screens', 'Headsets', 'Glass tables'],
  cut: ['Hand saws', 'Pit saw', 'Band saw', 'Steam shears', 'Punching machine', 'Plate rollers', 'Gas cutters', 'Cutting tables', 'Plasma cutters', 'Water jets', 'Laser cutters', 'Light blades'],
  build: ['Mallets', 'Iron hammers', 'Chain hoists', 'Rivet guns', 'Air riveters', 'Hot rivet chutes', 'Arc welders', 'Wire welders', 'Welding tractors', 'Magnet clamps', 'Laser welders', 'Bonding guns'],
  fit: ['Spanners', 'Long spanners', 'Block and tackle', 'Pipe threaders', 'Engine jacks', 'Hand benders', 'Air wrenches', 'Torque wrenches', 'Laser levels', 'Pipe scanners', 'Lifting arms', 'Magnetic lifts'],
  wire: ['Pliers', 'Crimpers', 'Soldering irons', 'Cable rollers', 'Test lamps', 'Cable winders', 'Meters', 'Label printers', 'Fibre joiners', 'Loom boards', 'Cable crawlers', 'Light lines'],
  paint: ['Brushes', 'Wide brushes', 'Scrapers', 'Long rollers', 'Spinning brushes', 'Sandblasters', 'Spray guns', 'Airless sprayers', 'Thickness meters', 'Ice blasters', 'Heat lamps', 'Film rollers'],
  check: ['Tape and chalk', 'Plumb lines', 'Calipers', 'Tapping hammers', 'Long levels', 'Dye tests', 'Sound testers', 'Cameras on poles', 'Laser measures', 'Heat cameras', 'Room scanners', 'Flying eyes'],
  trial: ['Flags and a whistle', 'Compass', 'Log line', 'Sextant', 'Stopwatches', 'Ship’s radio', 'Depth sounder', 'Autopilot', 'Satellite maps', 'Motion sensors', 'Thrust meters', 'Star maps'] };
export const ORDER = Object.keys(TRADES), ASHORE = ['fit', 'wire', 'paint'];
export const PLACES = {
  canteen: { n: 'Canteen', cost: 420, d: 'Short tea breaks. Two trades at one table sometimes solve a problem before it happens.' },
  hut: { n: 'Hut by the ship', cost: 1100, with: 'canteen', d: 'A stove, a kettle, and benches round a drum of hot coals. Most people have their tea here, instead of walking up to the canteen, and wait here for their next job. So do the riggers when there’s nothing to lift.' },
  power: { n: 'Power house', cost: 1800, d: 'Turns the machines in every workshop, so everyone works 20% faster. Anyone with nothing to do makes parts on them, for whichever trade is furthest behind, and leaves them beside the ship.' },
  school: { n: 'Training school', cost: 7500, d: 'An evening class. A third of the day shift go each night after work, and it stays with them for four days. While it does, they make 40% fewer mistakes.' },
  office: { n: 'Works office', cost: 15000, d: 'Runs the money side. It hires people and buys tools for you as you go, and a clerk takes each order round to the workshop.' },
  dock: { n: 'Dry dock', cost: 9000, d: 'There’s an old wreck rotting in it. Once she’s towed away, ships come in for repair on the tide. Your own come home too, if they sailed with faults nobody found. You put those right for nothing, then the owner pays what they held back.' },
  /* things that help one step of building a ship. What the board says comes from board.js */
  board: { n: 'Progress board', cost: 900, d: 'Shows how long each trade still needs, so you can see who’s holding the ship up, and why.' },
  stores: { n: 'Stores', cost: 700, d: 'Rivets, valves, lamps and brushes, and someone who knows where everything is. People walk less and fit fewer wrong parts. Until then, they dig through a heap by the creek.' },
  slip2: { n: 'Second slip', cost: 2.6e6, age: 1, d: 'A deck over the river, outside the first slip. When a hull stands complete she’s rolled out onto it, and the next keel goes down behind her. Two ships on land at once.' },
  quay: { n: 'Fitting-out quay', cost: 90000, d: 'Launch ships as bare hulls, painted but empty. They’re finished afloat, alongside the pier, while the slip starts the next one. From the next ship.' },
  loft: { n: 'Mould loft', cost: 3800, with: 'cut', d: 'Chalks every section full size on the floor and makes a wooden pattern of it. Plates cut to a pattern fit first time, and the next ship of that kind is quicker still.' },
  row: { n: 'New cottages', cost: 8500, d: 'Five cottages in a row, facing the green. With somewhere for them to live, two more people can join every trade, and they’re easier to find.', more: { n: 'The other side of the green', cost: 2.4e6, age: BOXES, d: 'Five more cottages looking back at the first five. Another two people for every trade.' } },
  poster: { n: 'Posters by the gate', cost: 950, d: 'A big hoarding where people come in, with the last ship you launched painted on it. Half as many again stop to ask about a ship.' },
  front: { n: 'Visitors’ room', cost: 5200, d: 'Somewhere warm to wait, with tea and a model ship in a glass case. It has its own clerk, and people wait twice as long before they go elsewhere.' },
  frames: { n: 'Frame furnace', cost: 6800, with: 'cut', d: 'Two smiths heat steel bars until they glow and bend them into a ship’s ribs. Two more carry them down to her. A section with its ribs waiting goes together a third faster.' },
  tank: { n: 'Towing tank', cost: 140000, with: 'trial', d: 'People pull a small model of the next ship through a long tank of water. More than half the surprises at her trials are found here first. It also shows what’s likeliest to go wrong as she’s built, and with everyone looking out for it, that happens a third less often.' },
  prop: { n: 'Propeller foundry', cost: 150000, with: 'fit', d: 'Casts a bronze propeller for each ship, some of them three times your height. Five people pour it, polish it and haul it round to her stern. Owners pay 8% more for a ship with her own propeller.' },
  bed: { n: 'Engine test bed', cost: 26000, d: 'Runs every engine ashore before it goes in. Three in four engine faults are found here, not on the ship.' },
  /* the harbour. age = when it can be built. What each one really does is in goods.js */
  /* the supply chain. sec = seconds to make one, eats = what it needs, cap = how many can stand outside.
     more = how it can be extended, once. An extended works makes things twice as fast and has room for half as many again. The pub, market, terminal and sea farm do something of their own. Its extra buildings are the ex_ models */
  forest: { n: 'Forest', cost: 450, side: 1, makes: 'timber', sec: 7, cap: 12, cart: 1, d: 'Your own trees, sawn up the hill and carted down to the boatshed. Comes with a cart.',
    more: { n: 'A second sawmill', cost: 600000, age: BOXES, d: 'Another saw, driven by steam, with its own stack of logs.' } },
  mine: { n: 'Iron mine', cost: 24000, side: 1, makes: 'ore', sec: 4, cap: 18, cart: 1, d: 'Ore for the steelworks and the foundry, dug out of the hill behind the town. Comes with a cart.',
    more: { n: 'A second shaft', cost: 4e7, age: BIG, d: 'A deeper shaft with a bigger wheel. Ore comes up twice as fast.' } },
  foundry: { n: 'Engine foundry', cost: 15000, side: 1, makes: 'engine', eats: ['ore'], sec: 7, cap: 12, cart: 1, d: 'Turns ore into engine parts for your fitters. Comes with a cart.',
    more: { n: 'A second casting hall', cost: 9e6, age: BOXES, d: 'A taller chimney, and twice the engine parts.' } },
  chips: { n: 'Chip works', cost: 1.4e8, age: CLEAN, side: 1, makes: 'chip', sec: 8, cap: 12, cart: 1, d: 'The brains of every new ship, made next door. Comes with a truck.',
    more: { n: 'A second clean room', cost: 2.8e9, age: CLEAN, d: 'Twice the chips.' } },
  hall: { n: 'Block hall', cost: 6e7, age: BIG, side: 1, makes: 'panel', eats: ['plate'], sec: 6, cap: 12, cart: 1, d: 'Robots weld flat plate into whole panels, under one big roof. A section that starts with a panel starts half built. Comes with a truck.',
    more: { n: 'A second bay', cost: 1e9, age: CLEAN, d: 'Another bay and three more robots. Panels come out twice as fast.' } },
  /* side businesses round the harbour */
  lane: { n: 'Paths', cost: 420, with: 'cut', d: 'People squeeze between the paint shop and the cutting shed, and cut across the grass to the canteen, through the mud. Pave both, and there’s a second way down to the ship, and dinner’s half as far away.' },
  path: { n: 'A path over the grass', cost: 340, gone: 1, d: 'Everyone cuts across to the canteen, whatever the sign says. Pave it, and dinner’s half as far away.' },
  trike: { n: 'Carrier tricycles', cost: 480, with: 'cut', d: 'A big box on three wheels. Whoever fetches for the next job brings three things at once. They push it through mud, and ride it once there are cobbles.' },
  trolley: { n: 'Trolley round', cost: 240000, with: 'trike', age: BOXES, d: 'Two electric tugs pull trolleys round the yard all day. They leave small parts at every workshop and beside the ship, before anyone has to fetch them.' },
  hoist: { n: 'Lifts up the ship', cost: 9000000, age: BIG, d: 'A cage goes up the staging beside every section. Nobody climbs a ladder, so getting aboard takes a third as long.' },
  cable: { n: 'Cable cars', cost: 900000000, age: OCEAN, d: 'Cabins go over the rooftops, from the far workshops down to the quay and along to the pier. There’s another every few seconds.' },
  pods: { n: 'Pods', cost: 60000000000, age: FAR, d: 'Fourteen of them. One comes when it’s called, carries you to where you’re going, and goes on to the next person.' },
  fish: { n: 'Fish market', cost: 700, side: 1, d: 'Three boats row out on the river and sell what they land. While there’s fish on the slab, tea breaks are shorter.',
    more: { n: 'Two more boats', cost: 3e6, age: BOXES, d: 'Five boats on the river, and never an empty slab.' } },
  pub: { n: 'The Launching Arms', cost: 2400, side: 1, d: 'Anyone with nothing to do walks up for a pint. Two trades at one table often work something out.',
    more: { n: 'A beer garden', cost: 2.8e7, age: BIG, d: 'More tables under the lamps. People sitting there have twice as many ideas.' } },
  street: { n: 'Village shops', cost: 2900, side: 1, d: 'A fishmonger, a baker and a coal merchant. They sell what your carts bring. People call in on the way home. With a loaf in their bag they eat at the job, and after a warm night nobody stops for tea before dinner.' },
  rope: { n: 'Ropeworks', cost: 5200, side: 1, makes: 'rope', sec: 16, cap: 8, cart: 1, d: 'One long shed for one long rope. No ship is launched without some. Comes with a cart.',
    more: { n: 'A second rope shed', cost: 1.6e6, age: BOXES, d: 'Two long sheds, two long ropes.' } },
  steel: { n: 'Steelworks', cost: 65000, side: 1, makes: 'plate', eats: ['scrap', 'ore'], sec: 5, cap: 18, cart: 1, d: 'Melts ore and old ships into plate for the cutting shed. It lights up the night while there’s ore to burn. Comes with a cart.',
    more: { n: 'A third furnace', cost: 9e7, age: BIG, d: 'The biggest furnace yet, with a chimney to match. Plate comes out twice as fast.' } },
  breaker: { n: 'Ship-breaker’s beach', cost: 500000, age: BOXES, side: 1, makes: 'scrap', cap: 14, cart: 1, d: 'Old ships are run ashore and cut up. The steel goes back to the furnace. Comes with a truck.',
    more: { n: 'A bigger crane', cost: 1.4e8, age: BIG, d: 'Old ships come apart twice as fast, and come more often.' } },
  landing: { n: 'Passenger landing', cost: 3e7, age: BIG, side: 1, d: 'Cruise ships anchor in the river and send people ashore in boats. They walk round the yard, and spend money at the market, the pub and the old steamer.' },
  relics: { n: 'Museum', cost: 48000, d: 'One room in an old workshop, west of the ropeworks, with your first boats in glass cases and your worst mistake on the wall. People come to see it on a day out, with the school, or from other yards. It can grow.' },
  museum: { n: 'The old steamer', cost: 5e7, age: CLEAN, side: 1, with: 'relics', d: 'The last stop on the way round the museum. People walk down to the old harbour to look round her on the same ticket, which costs half as much again.' },
  kelp: { n: 'Sea farm', cost: 8e7, age: CLEAN, side: 1, d: 'A boat brings in seaweed for the paint shop. Painters work 40% faster and the paint dries as it goes on. Nothing grows on it, so she slips through the water and trials are quicker too.',
    more: { n: 'A second raft', cost: 1.7e9, age: CLEAN, d: 'Twice the seaweed every trip, and room to store it.' } },
  boxes: { n: 'Container terminal', cost: 900000, age: BOXES, cart: 2, d: 'Ships tie up, cranes unload them, and you’re paid for each box that’s driven away. If the stack is full, everything waits. Comes with two trucks.',
    more: { n: 'Two more cranes', cost: 5e8, age: CLEAN, d: 'Five cranes on the quay. Ships unload twice as fast.' } },
  /* out on the river. What each one does is in wide.js */
  ferry: { n: 'Ferry landing', cost: 3200, side: 1, d: 'A ferry across to the city. People come over to look round, spend money at the pub and the shops, and some of them want a ship. They pay a fare each time she comes in. Once you’ve built a ferry, she’s the one that runs.',
    more: { n: 'A boat to the island', cost: 1.1e6, age: BOXES, d: 'A second ferry, out to the island and back.' } },
  /* the railway. See line.js */
  station: { n: 'Yard station', cost: 36000, side: 1, d: 'A train from town, past the old docks and over the water. One more person can join every trade, and they come to work on it. It brings visitors as well, and people who’ve seen your ships at the docks. Some evenings your own people go the other way, to the sailors’ pub there.' },
  sidings: { n: 'Goods sidings', cost: 62000, side: 1, d: 'When your forest, mine or works fill up, carts bring what you can’t use here. A goods train comes for it and it’s sold in town, so the works never stand idle.' },
  /* the land behind. See land.js */
  farm: { n: 'Home Farm', cost: 9400, side: 1, d: 'Four fields, some cows and sheep, and a windmill. The flour goes to your baker and the milk cart goes to your canteen each morning. After a farm dinner people walk and work a tenth faster until bedtime, and nobody stops for tea.' },
  quarry: { n: 'Quarry and canal', cost: 88000, side: 1, d: 'Stone comes down the canal in narrowboats, through three locks. A road gang with a steam roller lays it on the roads your carts use most, and carts go a third faster there. The rest is sold.' },
  wharf: { n: 'Barge wharf', cost: 7800, side: 1, d: 'A barge brings whatever the yard is short of from the old docks, for two thirds of what the merchant’s carts charge. A crane lifts it out and three porters carry it to the piles.' },
  lifeboat: { n: 'Lifeboat house', cost: 14000, side: 1, d: 'When it blows a gale, ships get into trouble out in the river. The lifeboat goes out, takes them in tow and brings them in behind the island. Their owners pay you for it, and come over to see what you build.' },
  pilot: { n: 'Pilot station', cost: 52000, side: 1, d: 'A pilot lies at the island and goes out to meet each of your ships as she comes home. With someone aboard who knows the river, she comes in nearly half as fast again. In fog, a pilot can take a new ship out sooner.' },
  dredge: { n: 'Dredger', cost: 1.5e6, age: BOXES, side: 1, d: 'Mud fills the channel, so ships creep in and there’s less time to launch at high water. Your own dredger keeps it clear, and you sell the gravel it brings up.' },
  radar: { n: 'Harbour radar', cost: 400000, age: BOXES, d: 'You can see the river in the dark and in fog, so a ship can still be launched. The launch window is half as long again.' },
  wind: { n: 'Wind farm', cost: 1.8e8, age: CLEAN, d: 'Turbines out in the river. The harder it blows, the faster everyone works, up to 30%. With power to spare, two electric trucks make parts and take them to the ship by themselves.' },
  drones: { n: 'Drone deck', cost: 1.1e8, with: 'trolley', age: CLEAN, d: 'Drones fly parts to the job, so people hardly walk for them.' },
  twin: { n: 'Digital twin lab', cost: 2.8e8, age: CLEAN, d: 'The ship on your slip, made of light, turning in the middle of the room. Anything wrong with her shows in red. A third fewer mistakes, in every trade.' },
  /* the working ocean. See ocean.js */
  tide: { n: 'Tide turbines', cost: 1.4e9, age: OCEAN, d: 'Six turbines that swing round with the tide. While it runs, everyone works up to 30% faster. At slack water they lift their blades and rest. A third electric truck comes with them.',
    more: { n: 'Four more turbines', cost: 6e10, age: FAR, d: 'Ten turbines, and up to 50% faster while the tide runs.' } },
  litter: { n: 'Sorting works', cost: 2.2e9, age: OCEAN, side: 1, d: 'Two boats go round the river picking up what people have thrown in it. A floating works turns it into printed parts. Fitters and electricians who use one get that job done half as fast again.',
    more: { n: 'Two more boats', cost: 7.5e10, age: FAR, d: 'Four boats and a second press.' } },
  reef: { n: 'Reef garden', cost: 3.2e9, age: OCEAN, side: 1, d: 'Old hulls, sunk on purpose and planted with sea grass. The fish come back, so every catch is bigger, and then the dolphins do. Visitors pay to go out in a glass boat and look.' },
  bots: { n: 'Robot house', cost: 1e11, age: FAR, d: 'One robot joins every trade. They don’t drink tea.' },
  fusion: { n: 'Fusion plant', cost: 3.5e11, age: FAR, d: 'A small star in a box. Everyone works 40% faster, wind or no wind, and four electric trucks make parts and take them to the ship.' },
  space: { n: 'Sea spaceport', cost: 1.1e12, age: FAR, d: 'Bring it six engine parts and six chips, and it launches a rocket. Each launch is paid for. Your own ships bring some of it from Hamburg and Port Said, and a cargo drone lifts it off their decks.' } };
/* things that get carried about. share = what one ship's worth costs from a merchant, as a part of the ship's price */
/* the buildings the trades work in. pace is how fast people work in one, set against a brick shed. c is what it costs, more for the later trades */
export const LOOKS = [
  { n: 'Lean-to', d: 'Rough posts and old canvas, open to the weather.', pace: .95 },
  { n: 'Brick shed', d: 'Walls, windows and a door that shuts. Nobody has to stop and blow on their hands.', pace: 1, c: 180 },
  { n: 'Long shop', d: 'Steel windows from end to end and daylight through the roof, so people can see what they’re doing.', pace: 1.06, age: BOXES, c: 2.2e5 },
  { n: 'Glass hall', d: 'Two floors, trees in tubs, and a roof that makes its own power.', pace: 1.12, age: CLEAN, c: 1.6e7 },
  { n: 'Grown hall', d: 'Bent timber and glass, with a meadow on top. Warm in winter and cool in summer.', pace: 1.2, age: OCEAN, c: 2.6e8 }];
/* what can be added to one: from which look, for which trades, and what it costs in each look */
export const ADDS = {
  front: { n: 'A yard out front', d: 'Two benches, a kettle, a tap and some flowers. They have their dinner and their tea here on dry days, and don’t walk to the canteen for it.', look: 0, for: ['build', 'paint', 'draw', 'cut', 'fit', 'wire', 'check', 'trial'], c: [70, 700, 4e4, 3e6, 5e7] },
  bay: { n: 'A second bay', d: 'Two more benches through the back wall. Two more people can work at once, and two more can make parts ahead.', look: 1, for: ['build', 'cut', 'fit', 'wire', 'paint'], c: [0, 1500, 9e4, 6e6, 1e8] },
  doors: { n: 'Big doors and a trolley', d: 'Parts made ahead go on a trolley at the door. It takes them to the ship, and whoever made them goes straight back to work.', look: 1, age: BOXES, for: ['cut', 'fit', 'wire', 'paint'], c: [0, 6e4, 8e4, 5e6, 8e7] },
  gallery: { n: 'A gallery', d: 'A designer sits up here all day. When a drawing’s wrong they put it right on the spot, and nobody walks to the drawing office.', look: 2, for: ['build', 'cut', 'fit'], c: [0, 0, 1.1e5, 7e6, 1.2e8] } };
/* what a workshop can be painted */
export const COATS = [{ n: 'Red lead', c: '#a8452f' }, { n: 'Bottle green', c: '#3f6b4d' }, { n: 'Navy', c: '#2f4f6d' }, { n: 'Mustard', c: '#c4953a' }, { n: 'Cream', c: '#ddd0ad' }, { n: 'Sea blue', c: '#4d8f95' }, { n: 'Plum', c: '#7a4a5e' }, { n: 'Slate', c: '#66757a' }];
export const GOODS = {
  timber: { n: 'Timber', share: .04 }, ore: { n: 'Iron ore', share: .05 }, plate: { n: 'Steel plate', share: .1 }, engine: { n: 'Engine parts', share: .07 }, rope: { n: 'Rope', share: .03 }, chip: { n: 'Chips', share: .06 },
  scrap: { n: 'Old steel' }, panel: { n: 'Panels' }, fish: { n: 'Fish' }, kelp: { n: 'Seaweed' }, reel: { n: 'Printed parts from the sea' }, box: { n: 'Boxes' }, coal: { n: 'Coal' }, flour: { n: 'Flour' }, stone: { n: 'Stone' }, loaf: { n: 'Bread' } };
/* the supply chain as it's drawn. by = the place that makes it, from = the links before it, xy = where it sits on the chart, ships = which ships need it */
export const CHAIN = {
  timber: { n: 'Timber', by: 'forest', xy: [0, 0], ships: i => !SHIPS[i].age || i == AT.town },
  ore: { n: 'Iron ore', by: 'mine', xy: [0, 1], ships: i => i > 1 },
  plate: { n: 'Steel plate', by: 'steel', from: ['ore', 'scrap'], xy: [1, 1], ships: i => i > 1 },
  rope: { n: 'Rope', by: 'rope', xy: [0, 2], ships: i => i > 1 },
  engine: { n: 'Engine parts', by: 'foundry', from: ['ore'], xy: [1, 2], ships: i => i > 1 },
  chip: { n: 'Chips', by: 'chips', xy: [0, 3], ships: i => SHIPS[i].age >= CLEAN, age: CLEAN },
  scrap: { n: 'Old steel', by: 'breaker', from: ['fleet'], xy: [1, 3], ships: i => i > 1, age: BOXES },
  panel: { n: 'Panels', by: 'hall', from: ['plate'], xy: [2, 0], ships: i => i > 1, age: BIG },
  yard: { n: 'Your yard', xy: [2, 1], from: ['timber', 'plate', 'rope', 'engine', 'chip', 'panel'] },
  fleet: { n: 'Ships at work', xy: [2, 2.5], from: ['yard'] } };
/* the ages of the yard. The next one opens when you've launched the newest ship of this one. fleet = how many ships of your own, from this age or that one, must be at sea as well */
export const AGES = [
  { n: 'The age of steam', in: 'the age of steam', y: 1890, d: 'Timber, rivets and coal.' },
  { n: 'The container age', in: 'the container age', y: 1968, cost: 900000, d: 'Diesel, welding and boxes. New ships, a new quay, and a skyline across the river.', names: { draw: 'Design office', cut: 'Plate shop', wire: 'Electronics shop', paint: 'Coatings shop', build: 'Fabrication shed' } },
  { n: 'The big ships', in: 'the age of big ships', y: 1995, cost: 2.5e7, d: 'Robot welders, whole panels, and ships the size of a street.', names: { draw: 'Computer room', cut: 'Cutting hall', fit: 'Machinery hall', paint: 'Spray hall' } },
  { n: 'Clean and connected', in: 'the clean age', y: 2028, cost: 1.5e8, d: 'Hydrogen, wind and data. Ships that make no smoke, built from a digital copy.', names: { draw: 'Design studio', cut: 'Laser hall', fit: 'Fuel cell shop', wire: 'Systems lab', paint: 'Coatings lab', build: 'Assembly hall', check: 'Scanning lab', power: 'Battery house' } },
  { n: 'The working ocean', in: 'the age of the working ocean', y: 2055, cost: 1.2e9, d: 'Farms that float, power from the tide, and ships that clean the sea.', names: { draw: 'Wave studio', cut: 'Water jet hall', fit: 'Pump and motor hall', wire: 'Nerve centre', paint: 'Living skins shop', build: 'Raft hall', trial: 'Deep water quay' } },
  { n: 'The far shore', in: 'the last age', y: 2090, cost: 3.2e10, fleet: { n: 4, age: CLEAN, t: 'ships that make no smoke' }, d: 'Robots, fusion and towns that float. Nobody has done this before.', names: { draw: 'Imagining room', cut: 'Printing hall', fit: 'Drive lab', wire: 'Mind lab', paint: 'Skin lab', build: 'Growing hall', check: 'Proving lab', power: 'Battery house', trial: 'Horizon quay' } }];
/* who works where on the fixed site plan: [side, row] */
export const SPOT = { build: [-1, 0], paint: [1, 0], draw: [-1, 1], cut: [1, 1], canteen: [-1, 2], fit: [1, 2], power: [-1, 3], wire: [1, 3], school: [-1, 4], check: [1, 4], office: [-1, 5], trial: [1, 5] };
export const NEXT = ['draw', 'cut', 'fit', 'wire', 'check', 'trial'];
/* a = who finds it, b = who has to put it right, p = how likely in a section, ask = the question that stops it, and the answer, age = when it starts to happen.
   Each age brings its own. The yard's good habits don't help with those until it has met them a few times (see fault in core.js) */
/* the rest of the museum. Each part needs the money, the age, and sometimes another part first */
export const WINGS = {
  hall: { n: 'The glass hall', cost: 4e7, age: BIG, d: 'A big room under a curved glass roof, with the first of every kind of ship you’ve built and something splendid in the middle. You choose what.' },
  hard: { n: 'A ship ashore', cost: 7e7, age: BIG, d: 'One of your old ships stands on blocks behind the museum, with stairs up to her deck. You choose which.' },
  craft: { n: 'The makers’ wing', cost: 3e8, age: CLEAN, needs: 'hall', d: 'How it was done: a diver’s suit, half a container, everyone’s names in brass, and every lesson the yard has learnt. Shipbuilders copy them down.' },
  seas: { n: 'The new seas wing', cost: 4e9, age: OCEAN, needs: 'hall', d: 'Grass on the roof, a wall of glass, and the whole sea floating in the middle of the room. For the ships nobody had thought of when the museum opened.' }
};
/* what can stand in the middle of the hall. m is its model and s how big it is there */
export const MIDS = {
  anchor: { n: 'Anchor', d: 'Off one of your early ships. It took six people to move it.', m: 'p_anchor', s: 1.3 },
  screw: { n: 'Propeller', d: 'The first one the foundry cast, polished every Friday.', m: 'p_screw', s: 1.4, with: 'prop' },
  engine: { n: 'Ship’s engine', d: 'It still turns over, if you ask the curator nicely.', m: 'u_engine', s: 1.5, with: 'bed' },
  arm: { n: 'Robot arm', d: 'The first robot to weld a ship here. Children wave at it.', m: 'arm', s: .9, age: BIG },
  bell: { n: 'Diving bell', d: 'Two people sat in this at the bottom of the river.', m: 'j_bell', s: .8, age: CLEAN },
  drone: { n: 'Sea drone', d: 'It flew eleven thousand miles looking for litter.', m: 'o_drone', s: 1.3, age: OCEAN }
};
export const LINKS = {
  pb: { a: 'paint', b: 'build', n: 'Rough seams', s: ["There's a gap here", 'I’ll smooth it down'], ask: ['Smooth enough for you?', 'A bit more just there'], p: .62 },
  bd: { a: 'build', b: 'draw', n: 'Parts don’t fit', s: ["This part won't fit", 'Let me redraw it'], ask: ['Can you build this?', 'If you make it wider'], p: .46 },
  cd: { a: 'cut', b: 'draw', n: 'Unclear drawing', s: ['Which size is right?', 'Good point, fixing it'], ask: ['Are the sizes clear?', 'Bigger numbers, please'], p: .36 },
  fd: { a: 'fit', b: 'draw', n: 'Pipe hits a beam', s: ['Pipe hits a beam', 'I’ll move the pipe'], ask: ['Where will the pipes go?', 'Under that beam'], p: .46 },
  wf: { a: 'wire', b: 'fit', n: 'No room for cables', s: ['No room for cables', 'I’ll shift the pipes'], ask: ['How much room for cables?', 'A hand’s width'], p: .55 },
  cb: { a: 'check', b: 'build', n: 'A weld fails', s: ['This weld failed', 'I’ll redo it'], ask: ['Is this weld good enough?', 'One more pass'], p: .45 },
  cp: { a: 'check', b: 'paint', n: 'Paint too thin', s: ['Paint is too thin', 'Another coat, then'], ask: ['How thick do you want it?', 'Three coats'], p: .4 },
  tf: { a: 'trial', b: 'fit', n: 'Engine runs hot', s: ['Engine runs hot', 'I’ll take a look'], ask: ['How hard will you run her?', 'Flat out'], p: .5 },
  weld: { a: 'fit', b: 'build', n: 'Welding bends the plate', s: ['The welding’s bent this', 'I’ll pull it straight'], ask: ['Will this still line up?', 'If you clamp it first'], p: .3, age: BOXES },
  short: { a: 'build', b: 'cut', n: 'Plate cut too short', s: ['This plate’s too short', 'I’ll cut you another'], ask: ['Shall I cut it here?', 'A bit longer'], p: .26, age: BOXES },
  boxfit: { a: 'trial', b: 'draw', n: 'Boxes don’t fit the hold', s: ['The boxes won’t go in', 'I’ll redraw the hold'], ask: ['How do the boxes go in?', 'Two by two'], p: .22, age: BOXES },
  alarm: { a: 'check', b: 'wire', n: 'Alarms for no reason', s: ['This alarm won’t stop', 'Crossed wires. Sorry'], ask: ['Which alarm is which?', 'Put labels on them'], p: .26, age: BOXES },
  robot: { a: 'wire', b: 'build', n: 'The robot missed a bit', s: ['The robot missed a bit', 'I’ll show it again'], ask: ['Can the robot reach here?', 'Not that corner'], p: .3, age: BIG },
  gas: { a: 'check', b: 'fit', n: 'The gas tank leaks', s: ['This gas tank leaks', 'A new seal, then'], ask: ['What would you test?', 'Every seal, twice'], p: .26, age: BIG },
  cabin: { a: 'paint', b: 'wire', n: 'A cable through a cabin', s: ['There’s a cable in this cabin', 'I’ll hide it'], ask: ['Which walls are cabins?', 'The blue ones'], p: .28, age: BIG },
  lean: { a: 'trial', b: 'draw', n: 'She leans to one side', s: ['She leans to one side', 'I’ll move the swimming pool'], ask: ['Where should the weight go?', 'Low, in the middle'], p: .22, age: BIG },
  copy: { a: 'build', b: 'draw', n: 'The screen is out of date', s: ['The screen shows a door here', 'That was last week’s'], ask: ['Is your screen up to date?', 'It is now'], p: .3, age: CLEAN },
  battery: { a: 'fit', b: 'cut', n: 'Batteries don’t fit', s: ['The batteries won’t go in', 'I’ll open up the frame'], ask: ['How big are the batteries?', 'Bigger than you’d think'], p: .26, age: CLEAN },
  hydrogen: { a: 'check', b: 'fit', n: 'Hydrogen gets out', s: ['Hydrogen’s getting out', 'I’ll find the gap'], ask: ['Where would it get out?', 'Anywhere it can'], p: .26, age: CLEAN },
  software: { a: 'trial', b: 'wire', n: 'Software won’t talk to the pump', s: ['The software hates the pump', 'I’ll turn it off and on'], ask: ['What should it say?', 'Fewer words'], p: .28, age: CLEAN },
  jelly: { a: 'trial', b: 'fit', n: 'Jellyfish in the pumps', s: ['The pump’s full of jellyfish', 'I’ll fit a finer grille'], ask: ['What could get in here?', 'Anything that floats'], p: .28, age: OCEAN },
  nest: { a: 'paint', b: 'build', n: 'Something’s nesting in the hull', s: ['There’s a gull on her eggs in here', 'I’ll build round her'], ask: ['Is anyone living in there?', 'Only the usual gull'], p: .26, age: OCEAN },
  salt: { a: 'check', b: 'wire', n: 'Salt in the sockets', s: ['These sockets are white with salt', 'I’ll seal them properly'], ask: ['Will this get wet?', 'All day, every day'], p: .28, age: OCEAN },
  drift: { a: 'fit', b: 'draw', n: 'It pulls both ways', s: ['The tide pulls this both ways', 'I only drew the one'], ask: ['Which way does the tide pull?', 'Both, twice a day'], p: .26, age: OCEAN },
  strange: { a: 'fit', b: 'draw', n: 'Nobody knows what it’s for', s: ['What is this part for?', 'Nobody’s made one before'], ask: ['Does this make sense?', 'Not yet'], p: .3, age: FAR },
  grown: { a: 'check', b: 'build', n: 'The hull kept growing', s: ['It’s still growing', 'I’ll trim it back'], ask: ['How big should it get?', 'Stop it on Tuesday'], p: .26, age: FAR },
  ideas: { a: 'trial', b: 'wire', n: 'The ship has its own ideas', s: ['She wants to go to Norway', 'I’ll have a word with her'], ask: ['Who’s in charge, her or you?', 'Me, I hope'], p: .26, age: FAR },
  skin: { a: 'trial', b: 'paint', n: 'The hull goes see-through', s: ['I can see right through her', 'Wrong skin. One moment'], ask: ['Can you see this?', 'See what?'], p: .22, age: FAR } };
/* what a job needs besides its own material, from the stores. i = what it looks like in someone's hands */
export const EXTRA = { build: { i: 'box', n: 'rivets' }, fit: { i: 'valve', n: 'a valve' }, wire: { i: 'lamp', n: 'lamps' }, paint: { i: 'brush', n: 'brushes' }, check: { i: 'lamp', n: 'a lamp' }, trial: { i: 'plan', n: 'the chart' } };
/* on ships people sleep aboard, some sections need these in place of a valve */
export const CABIN = [null, { i: 'bed', n: 'a bed' }, { i: 'door', n: 'a door' }];
/* what's said when things change hands: the one who asks, then the one who has it */
export const ASKING = {
  draw: [['Is this the latest?', 'Which way up?', 'Got the next sheet?'], ['Mind, it’s still wet', 'Hot off the board', 'That way up']],
  cut: [['Is that ours?', 'Plate for the ship?', 'Any more like this?'], ['Careful, it’s sharp', 'Take the top one', 'Just finished it']],
  stores: [['Box of rivets, please', 'Got one of these?', 'Same as yesterday', 'The big ones, please'], ['Sign here', 'Last one', 'Bring it back this time', 'Top shelf', 'You again?']],
  loft: [['Which one’s the bow?', 'Is this one ours?', 'The curvy one, please'], ['Second peg along', 'Mind the chalk', 'Bring it back whole']],
  drop: [['There you go', 'Here’s your box', 'That’s the last one', 'Anything else?'], ['Cheers', 'Just in time', 'Pop it there', 'You’re a star']] };
/* load = how many loads of steel, engines and cable each section takes, long = how much longer she takes than she would if she were small, which is what her pay goes by, min = about how many minutes she takes a yard of her time */
/* age = when it can be ordered, after = how many of the ship before it must be launched first. Code finds a ship by its id, with AT.liner. Saves use its position */
export const SHIPS = [
  { id: 'rowing', n: 'Rowing boat', L: 5.2, B: 1.7, H: .75, bl: 3, w: .8, pay: 150, due: 2, min: 2, need: ['build', 'paint'] },
  { id: 'dinghy', n: 'Sailing dinghy', L: 7.4, B: 2.4, H: 1, bl: 4, w: 1, pay: 700, due: 2, min: 2, need: ['draw', 'build', 'paint'] },
  { id: 'fishing', n: 'Fishing boat', L: 19, B: 5.8, H: 3.3, bl: 6, w: .8, pay: 2100, due: 3, min: 4, need: ['draw', 'cut', 'build', 'fit', 'paint'] },
  { id: 'tug', n: 'Harbour tug', L: 27, B: 8.4, H: 4.3, bl: 8, w: 1.5, pay: 6500, due: 4, min: 5, need: ['draw', 'cut', 'build', 'fit', 'wire', 'paint'] },
  { id: 'ferry', n: 'Mersey ferry', L: 62, B: 14, H: 7.4, bl: 10, w: 2, pay: 17000, due: 5, beds: 1, min: 5, need: ['draw', 'cut', 'build', 'fit', 'wire', 'paint', 'check'] },
  { id: 'cargo', n: 'Cargo ship', L: 88, B: 15, H: 9, bl: 14, w: 2.6, pay: 42000, due: 6, min: 6, need: ORDER },
  { id: 'liner', n: 'Ocean liner', L: 124, B: 17, H: 11, bl: 18, w: 3.3, pay: 156000, due: 9, load: 2, long: 1.2, beds: 1, min: 7, need: ORDER },
  { id: 'container', n: 'Container ship', L: 122, B: 19, H: 12, bl: 18, w: 59.8, pay: 798000, due: 11, load: 4, long: 1.9, min: 9, need: ORDER, age: BOXES },
  { id: 'lifter', n: 'Lifting ship', L: 108, B: 21, H: 9, bl: 16, w: 105, pay: 2.52e6, due: 12, load: 4, long: 2.1, min: 11, need: ORDER, age: BOXES, after: 2 },
  { id: 'gas', n: 'Gas carrier', L: 124, B: 23, H: 12, bl: 18, w: 241.5, pay: 1.26e7, due: 12, load: 4, long: 3.7, min: 11, need: ORDER, age: BIG, after: 2 },
  { id: 'cruise', n: 'Cruise ship', L: 124, B: 21, H: 11, bl: 18, w: 345, pay: 3.6e7, due: 13, load: 5, long: 4, beds: 1, min: 12, need: ORDER, age: BIG, after: 2 },
  { id: 'wind', n: 'Wind farm ship', L: 96, B: 19, H: 10, bl: 16, w: 682, pay: 1.2e8, due: 13, load: 5, long: 4.6, min: 13, need: ORDER, age: CLEAN, after: 2 },
  { id: 'hydrogen', n: 'Hydrogen ferry', L: 104, B: 23, H: 9, bl: 16, w: 1056, pay: 4.35e8, due: 14, load: 5, long: 5.8, beds: 1, min: 13, need: ORDER, age: CLEAN, after: 2 },
  { id: 'sweeper', n: 'Sea sweeper', L: 106, B: 23, H: 10, bl: 16, w: 2162, pay: 1.05e9, due: 15, load: 6, long: 5, min: 14, need: ORDER, age: OCEAN, after: 2 },
  { id: 'raft', n: 'Floating farm', L: 120, B: 25, H: 9, bl: 18, w: 2442, pay: 3.71e9, due: 16, load: 6, long: 6.4, min: 15, need: ORDER, age: OCEAN, after: 2 },
  { id: 'wing', n: 'Crewless wing ship', L: 124, B: 19, H: 11, bl: 18, w: 5568, pay: 1.02e10, due: 17, load: 6, long: 6, min: 15, need: ORDER, age: FAR, after: 3 },
  { id: 'town', n: 'Floating town', L: 124, B: 25, H: 12, bl: 18, w: 8960, pay: 4.48e10, due: 20, load: 8, long: 8, beds: 1, min: 18, need: ORDER, age: FAR, after: 3 },
  /* the ones only a yard on another river builds. What they're worth and how long they take go with the best of the others you can build, so they're always worth building. core.js works that out */
  { id: 'ice', n: 'Icebreaker', L: 92, B: 22, H: 11, bl: 14, due: 11, need: ORDER, river: 'fjord' },
  { id: 'digger', n: 'Bucket dredger', L: 86, B: 20, H: 8, bl: 14, due: 11, need: ORDER, river: 'delta' },
  { id: 'clipper', n: 'Clipper', L: 112, B: 16, H: 10, bl: 16, due: 11, need: ORDER, river: 'isle' }];
/* the rivers you can have a yard on. good and hard are what's different there, ship is the one that puts the hard part right, and sends is what a yard there sends your others */
export const RIVERS = {
  home: { n: 'The home river', at: 'on the home river', d: 'Wide and busy, with a city on the other side.', good: 'Trains, trams, a city full of people who want ships, and a port in every direction.', hard: 'You can only launch at high water.', sends: 'engine' },
  fjord: { n: 'The fjord', at: 'on the fjord', d: 'Deep water with mountains straight up on both sides.', good: 'It’s deep right up to the slip, so a ship can go the moment she’s ready, whatever the tide. Timber costs half as much.', hard: 'The water freezes every winter. Then nothing can be launched or landed until somebody cuts a way through.', ship: 'ice', sends: 'timber' },
  delta: { n: 'The delta', at: 'on the delta', d: 'Flat land, brown water, sandbanks and enormous tides.', good: 'Barges come in from everywhere, so whatever you buy costs a third less.', hard: 'A big ship only floats off on a spring tide, which is every fourth high water. It comes over the quay as well, and leaves the steel rusty.', ship: 'digger', sends: 'plate' },
  isle: { n: 'The warm island', at: 'on the warm island', d: 'Palm trees, clear water and a volcano.', good: 'There’s no winter, paint dries in half the time, and twice as many people come to visit.', hard: 'Everything comes a long way by sea, so whatever you buy costs half as much again. Gales last twice as long.', ship: 'clipper', sends: 'timber' } };
export const AT = Object.fromEntries(SHIPS.map((s, i) => [s.id, i]));
/* what each kind does if you keep her to work on the river. n is the job, d what she does, c what changes because she's there, most how many there's work for, at a place she needs first, miss what somebody in the village says when there isn't one */
export const TASKS = {
  rowing: { n: 'Boats for hire', d: 'People on a day off take her out on the river, and pay. When the hands row out to one of your ships she goes with them.', c: 'Three more loads come ashore from every ship.', most: 3, miss: 'Is there a boat anywhere we could take out on Sunday?' },
  dinghy: { n: 'Sailing school', d: 'A youngster from the village learns to sail in her. Every third day she races, under her own name.', c: 'After four fine days on the water, one of them joins the yard.', most: 4, miss: 'My two want to learn to sail, and there’s nothing to learn in.' },
  fishing: { n: 'Fishing', d: 'Goes out at dawn. After noon her crew carry the boxes up to the fish market.', c: 'More fish on the slab. With too many boats, fish get scarce.', most: 3, miss: 'I can’t remember when we last had fresh fish.' },
  tug: { n: 'Towing', d: 'Meets ships that aren’t yours and brings them in, for a fee. When a ship’s ready to launch she stands by off the slip.', c: 'Ships reach the terminal and the landing sooner, and there’s longer to launch each tide.', most: 2, miss: 'That steamer went round in circles for an hour. She wants a tug.' },
  ferry: { n: 'Ferry', d: 'Goes over to the city and back all day, as well as the old one. You keep the fares.', c: 'More visitors, and more people after a ship. With two, people from the city can work here: one more in every trade.', most: 2, at: 'ferry', miss: 'I missed the ferry again. One boat’s not enough.' },
  cargo: { n: 'Fetching', d: 'Brings a shipload of whatever the yard is shortest of, for half what the merchant asks.', c: 'She leaves it on the quay past the dry dock, and your carts bring it in. Once you have a terminal she carries boxes on her deck as well.', most: 2, miss: 'All that timber comes in by road. You’d think a shipyard would have a ship.' },
  liner: { n: 'Passenger line', d: 'Anchors off the landing. People come ashore for the day, and others leave to live over the sea.', c: 'A crowd for the pub and the shops, and a fare from everyone who goes.', most: 2, at: 'ferry', miss: 'My brother wants to go out to the islands. Is there no ship from here?' },
  container: { n: 'Boxes', d: 'Runs to and fro to your terminal, with half as many boxes again as anyone else.', c: 'Some go to the village shops, full of things from far away. While they last, people spend three times as much there.', most: 2, at: 'boxes', miss: 'You can’t get an orange in this village.' },
  lifter: { n: 'Heavy lifting', d: 'Once for each ship you build, she brings a finished section from another yard. It’s winched up the slip into its place.', c: 'One section less to build, for about a third of what it earns. It’s somebody else’s work, so it needs more trimming.', most: 1, miss: 'They’re building half a ship up the coast. If only somebody could carry it.' },
  gas: { n: 'Gas for the village', d: 'Fills the two gasholders on the headland. They sink as the village and the yard burn it, and rise when she comes in. Once you have a wind farm she carries hydrogen.', c: 'While there’s gas every cottage is warm without any coal, and the frame furnace heats a bar in half the time. The village pays for each load.', most: 1, miss: 'My sister cooks on gas in the city. One match and that’s it.' },
  cruise: { n: 'Cruises', d: 'Stops for the day, most often in summer. Ten people come ashore in every boat.', c: 'A big crowd for the museum, the pub and the shops.', most: 1, at: 'landing', miss: 'It’s very quiet for a summer.' },
  wind: { n: 'Turbines at sea', d: 'Puts up eight turbines out past the shipping lanes, one at a time. Each one drives a workshop.', c: 'While its own turbine is turning, a trade works up to 25% faster, more the harder it blows. Now and then one stops, and she goes out to mend it.', most: 1, miss: 'All that wind out there, and nothing standing in it.' },
  hydrogen: { n: 'The night ferry', at: 'ferry', d: 'Carries people over the river twice as fast as the old ferries, all night as well as all day.', c: 'With another ferry on the line, one more person from the city can work in each trade. She leaves nothing in the water.', most: 1, miss: 'The last ferry’s at nine. After that you’re stuck this side.' },
  sweeper: { n: 'Cleaning the river', d: 'Goes round and round the river, taking out whatever’s floating in it.', c: 'The water clears over a few days. Fish and seals come back, and then the dolphins, and people come over to look for them.', most: 1, miss: 'You can’t see your own oar in that water.' },
  raft: { n: 'A farm on the water', d: 'Lies at anchor out in the river. Two people go out to her every morning and bring back what’s ripe.', c: 'Half goes to the canteen, and a good dinner makes people work 10% faster until evening. The rest is sold.', most: 1, miss: 'Fresh lettuce in January. Imagine that.' },
  town: { n: 'A town on the water', d: 'Lies at anchor beyond the lanes with people living on her. Her boat brings them over to the shops and the pub, twice a day.', c: 'Two more people can work in each trade.', most: 1, miss: 'I’d live out there if I could. You’d wake up to nothing but water.' },
  ice: { n: 'Breaking the ice', d: 'Goes up and down in front of the yard all winter, smashing the ice before it can set.', c: 'There’s always a way through, so ships are launched and landed all winter.', most: 1, miss: 'Frozen in again. Somebody ought to do something about that ice.' },
  digger: { n: 'Digging the channel', d: 'Brings mud up from the bed of the river off the slip, one bucket after another, and lands it along the edge of the yard.', c: 'After two days the channel’s deep enough for any ship on any high water, and the bank she’s made keeps the river out.', most: 1, miss: 'I had fish in my kitchen this morning. Live ones.' },
  clipper: { n: 'Running before the wind', d: 'The wind never drops out here. She goes over the sea for whatever the yard is shortest of, for half what the merchant asks.', c: 'The harder it blows, the sooner she’s back. When she rides a gale home, her crew bring back a lesson.', most: 2, miss: 'My grandmother came here under sail. You never see one now.' },
  wing: { n: 'Fetching under sail', d: 'Sails by herself, day and night, and fetches like the cargo ship. The harder it blows, the sooner she’s back.', c: 'Even a gale doesn’t keep her out. She calls at a different port each time, and ports that know you pay your ships more.', most: 2, miss: 'That wind’s going to waste.' } };
export const TRAITS = {
  plain: { n: 'No fuss', d: 'A straightforward job.', pay: 1, due: 0 },
  hurry: { n: 'In a hurry', d: 'One tide less to do it in.', pay: 1.35, due: -1 },
  patient: { n: 'Patient', d: 'One tide more to do it in.', pay: .85, due: 1 },
  fussy: { n: 'Hard to please', d: 'Pays 60% more for a perfect ship, a third less for anything else.', pay: 1, due: 0 },
  fickle: { n: 'Changes their mind', d: 'Will ask for changes. Each one pays 25% extra.', pay: 1.05, due: 0 },
  navy: { n: 'The Navy', d: 'Tougher build: a third more work in every section.', pay: 1.55, due: 1 } };
/* people who order ships. tr = how they always are to work for, age = when they start to turn up */
export const OWNERS = {
  cod: { n: 'Cod and Sons', tr: 'plain' }, isle: { n: 'The Island Council', tr: 'plain' }, hop: { n: 'Hopkins and Daughter', tr: 'patient' }, tide: { n: 'Tidewater Tugs', tr: 'hurry' }, mail: { n: 'The Mail Office', tr: 'hurry' }, rosa: { n: 'Rosa Lindqvist', tr: 'fussy' }, vale: { n: 'Lord Vale', tr: 'fickle' }, navy: { n: 'The Navy', tr: 'navy' }, coal: { n: 'Black Rock Coal', tr: 'patient' },
  box: { n: 'Long Haul Boxes', tr: 'hurry', age: BOXES }, fruit: { n: 'Sunrise Fruit', tr: 'fussy', age: BOXES }, sun: { n: 'Sunday Cruises', tr: 'fickle', age: BIG }, gas: { n: 'North Gas', tr: 'fussy', age: BIG }, clear: { n: 'The Clear Water Trust', tr: 'patient', age: CLEAN }, wind: { n: 'Four Winds Freight', tr: 'hurry', age: CLEAN }, blue: { n: 'The Blue Water Fund', tr: 'fussy', age: OCEAN }, melon: { n: 'Saltwater Farms', tr: 'patient', age: OCEAN }, far: { n: 'The Far Shore Settlers', tr: 'fickle', age: FAR }, deep: { n: 'Deep Sea Gardens', tr: 'patient', age: FAR }, /* only ever asks in the foreman's letter */ school: { n: 'The village school', tr: 'patient', odd: 1 } };
/* v is how fast people walk on it, and nobody goes faster than 8.4. After that they ride: bike is how fast a bicycle goes. See ride.js */
export const ROADS = [{ n: 'Mud', v: 4.4 }, { n: 'Cinders', v: 5.8, c: 60, d: 'Boots don’t stick, so everyone walks a third faster.' }, { n: 'Boards', v: 7, c: 320, d: 'Dry underfoot. Everyone walks a fifth faster.' },
  { n: 'Cobbles', v: 8.4, bike: 12, c: 1500, d: 'Hard enough for bicycles, so everyone gets one. They ride to the job and leave it leaning on something.' }, { n: 'Tramway', v: 8.4, bike: 14.5, c: 7000, d: 'Trams go round the workshops and the village. People ride to work, to dinner and home again. Bicycles go a little faster too.' },
  { n: 'Smooth tarmac', v: 8.4, bike: 17.5, c: 150000, age: BOXES, d: 'Bicycles fly along on it, and so do the trolleys.' }, { n: 'Moving walkway', v: 8.4, bike: 18, belt: 14.5, c: 6e7, age: CLEAN, d: 'Stand still and the street carries you, nearly twice as fast as walking.' }];
export const CRANES = [{ n: 'No crane', d: 'Everything is built on the ship.' },
  { n: 'Derrick', v: 1, c: 380, d: 'Build bare sections on the ground and lift them on.' },
  { n: 'Tower crane', v: .85, c: 3200, d: 'One trade can finish its work on the ground before the lift. It lifts a little quicker too.' },
  { n: 'Gantry crane', v: .7, c: 11000, d: 'Two trades can finish on the ground, and each lift is over sooner.' },
  { n: 'Goliath', v: .5, c: 60000, d: 'Three trades can finish on the ground. It lifts twice as fast as the old derrick.' }];
export const RAIL = [{ c: 2600, n: 'Reopen the dock railway', d: 'A train from town brings steel that’s already cut. When a ship you’ve sold unloads at the old docks, it brings more.' }, { c: 16000, n: 'Engine wagons', d: 'The train also brings engines, half fitted.' }];
/* how well sections line up. Each step puts a section a few millimetres out, and what's left over has to be trimmed off before it can be joined to its neighbour. See gauge.js.
   by = whose work it is, mm = how far out on a big ship in each age, before anyone has practised, help = what makes it better: [what, how much is left, how it's said] */
export const TRUE = {
  draw: { n: 'Drawing', by: 'draw', c: '#7a66a0', d: 'The sizes on the drawing are only nearly right.', mm: [7, 10, 14, 20, 24, 28], help: [['loft', .5, 'patterns from the mould loft'], ['cad', .7, 'computer drawing'], ['twin', .6, 'the digital twin']] },
  cut: { n: 'Cutting', by: 'cut', c: '#8a6a48', d: 'Plates come out a little long or a little short.', mm: [8, 12, 16, 22, 26, 30], help: [['loft', .5, 'patterns from the mould loft'], ['hall', .8, 'the panel hall']] },
  heat: { n: 'Joining plates', by: 'build', c: '#c8622e', d: 'Hot metal shrinks as it cools and pulls the plates about.', mm: [5, 26, 34, 36, 42, 50], help: [['hall', .8, 'flat panels from the hall'], ['robots', .7, 'robot welders, who never rush'], ['cobots', .8, 'robot arms']] },
  lift: { n: 'Lifting', by: 'lift', c: '#46699a', d: 'It swings on the hook and never comes down quite where it should.', mm: [10, 16, 34, 36, 40, 46], help: [['radar', .85, 'wind warnings from the radar'], ['predict', .8, 'sensors on the hook']] } };
/* anything closer than this needs no trimming. need = how many measured sections make each step, and every step takes a fifth off. FITS = the problems that get rarer with it */
export const FITS = { bd: 'draw', cd: 'draw', fd: 'draw', copy: 'draw', short: 'cut', battery: 'cut', weld: 'heat', pb: 'heat', grown: 'heat', drift: 'draw' }, CLOSE = 3, NEED = [8, 24, 60, 140, 300, 600, 1100, 1900, 3000, 4500];
export const GAUGES = [{ n: 'By eye' },
  { n: 'Rod and chalk line', c: 1400, d: 'Someone walks along each section on the ground, measures it and chalks where to trim. Trimming takes half as long, and the yard learns from every section measured.' },
  { n: 'Brass level on legs', c: 38000, d: 'Twice as quick to use, and a second person to use it. Far fewer sections go up without being measured.' },
  { n: 'Laser on legs', c: 3e7, age: BIG, d: 'It measures everywhere at once, so the yard learns twice as much from each section.' },
  { n: 'Scanning drones', c: 2.2e8, age: CLEAN, d: 'Two of them fly along the sections by themselves, and the yard learns three times as much from each one.' }];
/* the changes you choose between after a launch. w = what it cuts, book = arrives with the book */
export const CARDS = {
  copies: { n: 'Blueprint copier', d: 'Every trade gets its own drawing. Drawing mix-ups are halved.', w: 'redo', need: s => s.draw },
  carts: { n: 'Parts carts', d: 'Most parts are wheeled out to the job, so people stop walking back for them.', w: 'walk' },
  boards: { n: 'Shadow boards', d: 'Everything has its outline on the wall. Hunting for parts all but stops.', w: 'hunt' },
  whistle: { n: 'Steam whistle', d: 'It blows, they work. Tea breaks nearly vanish.', w: 'idle' },
  phone: { n: 'Speaking tubes', d: 'Nobody crosses the yard to report a problem. A foreman can talk someone through it from wherever he is.', w: 'talk' },
  bike: { n: 'Foreman’s bicycle', gone: 1, d: 'You get everywhere twice as fast.', w: 'talk' },
  rates: { n: 'Piece rates', d: 'People are paid for each job they finish. They run, skip their tea and never stop to ask. More goes wrong.', w: 'work' },
  slack: { n: 'Take your time', d: 'Everyone looks their work over before they leave it, and puts right half of what they got wrong there and then.', w: 'redo' },
  lights: { n: 'Floodlights', d: 'Lit masts along the slip. Each shift starts an hour early and stays an hour late, so at dawn and dusk both are at work.', w: 'work' },
  appr: { n: 'Apprentices', d: 'A young helper in every trade, for nothing. They go where someone’s working and pass them things, so it’s done sooner.', w: 'work', rare: 1 },
  templ: { n: 'Templates', d: 'Wooden shapes by every door. People hold one up against the work before they start. A third fewer mistakes.', w: 'redo' },
  twin: { n: 'Power guillotine', d: 'Cutters do two sections at once.', w: 'work', need: s => s.cut },
  bender: { n: 'Pipe bender', d: 'Fitters work 50% faster, and it’s simple enough for anyone. Whoever is idle bends the next pipes and leaves them beside the ship.', w: 'work', need: s => s.fit },
  winch: { n: 'Cable winch', d: 'Electricians wire two sections at once.', w: 'work', need: s => s.wire },
  spray: { n: 'Spray rig', d: 'Painters work 40% faster, and one pass covers two sections. A thin coat dries in half the time.', w: 'work' },
  xray: { n: 'X-ray scanner', d: 'Checks three sections from one spot, and misses nothing.', w: 'work', need: s => s.check },
  tugs: { n: 'Two more tugs', d: 'They lie off the slip and hold her against the tide, so you can launch for twice as long around high water.', w: 'tide' },
  lloyds: { n: 'Top rating', d: 'Every contract pays 20% more. A surveyor from Lloyd’s comes to tap along each ship before she goes, and gives her their best mark.', w: 'pay' },
  cabin: { n: 'Owner’s cabin', d: 'Tea and a view keeps owners sweet. Changes pay double and undo half as much.', w: 'pay' },
  small: { n: 'Small batches', d: 'Smaller pieces, less to undo. Putting things right takes a third as long.', w: 'redo', book: 1 },
  wip: { n: 'Limit work in progress', d: 'Nobody starts a new section while there are plenty half done. With less going on at once, a third fewer mistakes.', w: 'redo', book: 1 },
  self: { n: 'Build quality in', d: 'People check as they go. Half of all mistakes are fixed on the spot.', w: 'redo', book: 1 },
  lamps: { n: 'Fix problems first', d: 'Red lamps go on, people run, and the broken section jumps the queue.', w: 'redo', book: 1 },
  crews: { n: 'Teams that finish the job', d: 'When nobody else needs them, people stay with a section and do the next trade’s job too. No handover, and no waiting.', w: 'walk', book: 1 },
  cross: { n: 'Learn each other’s work', d: 'When a trade has more work than people, others come and help. They go back when their own job is near.', w: 'idle', book: 1 },
  noblame: { n: 'No blame', d: 'People own up early. Twice the lessons and a fifth fewer mistakes.', w: 'redo', book: 1 },
  knack: { n: 'Another tool box', d: 'A box beside the ship with the things people keep going back for. Fewer trips, and everyone works 6% faster with 6% fewer mistakes. Can be chosen again and again.', w: 'work', many: 1 },
  eyes: { n: 'A sharper eye', gone: 1, d: 'Six in a hundred fewer mistakes. Can be chosen again and again.', w: 'redo', many: 1 },
  name: { n: 'A better name', d: 'A sign over the way in, and a grander one each time. Every ship pays 8% more. Can be chosen again and again.', w: 'pay', many: 1 },
  cad: { n: 'Computer drawing', d: 'One drawing does for three sections, and it checks itself. Designers with nothing to do draw the next ship before this one has gone.', w: 'work', age: BOXES },
  yellow: { n: 'Hard hats for all', d: 'Everyone swaps their cap for a hard hat. Safer work is steadier work, with a fifth fewer mistakes.', w: 'redo', age: BOXES },
  pallets: { n: 'Forklifts and pallets', gone: 1, d: 'Parts are where they should be. Nobody hunts for anything.', w: 'hunt', age: BOXES },
  robots: { n: 'Robot welders', d: 'Two robots cling to the hull and weld each new section on. Builders never have to climb up to do it.', w: 'work', age: BIG },
  mail: { n: 'Electronic mail', d: 'Problems get written down and sent. Whoever has to fix one can finish what they’re doing first.', w: 'talk', age: BIG },
  sim: { n: 'Practice bridge', d: 'Captains practise at a screen while she’s being built. After three goes they need half as long on the river.', w: 'work', age: BIG, need: s => s.trial },
  cobots: { n: 'Robot arms', d: 'Two for cutting and three for building. They start on the next piece by themselves, make half as many mistakes, and call if anything’s wrong.', w: 'work', age: CLEAN },
  headset: { n: 'Smart glasses', after: 'mail', d: 'The next step after electronic mail. You see what they see. Problems take half as long to talk through.', w: 'talk', age: CLEAN },
  predict: { n: 'Spot it early', d: 'A light comes on over a section that’s about to go wrong, and somebody has a look. A quarter fewer mistakes.', w: 'redo', age: CLEAN },
  glue: { n: 'Seaweed glue', d: 'Sections are stuck together, not welded. No sparks and no waiting for steel to cool, so joining them takes half as long.', w: 'work', age: OCEAN },
  home: { n: 'Ships write home', d: 'Each of your ships that comes home brings a list of what went wrong out there. The yard learns from it, as if the mistake had been its own.', w: 'redo', age: OCEAN },
  print: { n: 'Printed parts', d: 'Every part is made right beside the job. Nobody fetches anything from the stores or the workshops.', w: 'work', age: FAR },
  swarm: { n: 'Swarm crews', d: 'Thousands of tiny helpers aboard. They gather round whoever’s working on the ship and help, so it goes 60% faster.', w: 'work', age: FAR },
  approve: { n: 'Lighter approvals', d: 'Crews sign off routine work. Half the sections skip the survey.', w: 'wait', need: s => s.check, book: 1 } };
export const WASTE = { work: 'Building', trim: 'Trimming to fit', redo: 'Putting things right', walk: 'Walking', hunt: 'Hunting for parts', talk: 'Talking problems through', wait: 'Waiting for tools', idle: 'Tea breaks', fetch: 'Helping each other' };
/* seconds between high waters */
export const TIDE = 75;
export const WANTS = ['a taller mast', 'a different colour', 'a bigger galley', 'brass portholes', 'a new name on the bow', 'a stronger deck', 'one more cabin'];
/* what you carry to a new yard */
export const PERKS = {
  hands: { n: 'Old hands', d: 'One more person in every workshop, who comes with you from your last yard and hardly ever gets anything wrong.' }, purse: { n: 'Deep pockets', d: 'Every ship pays 30% more.' },
  start: { n: 'Head start', d: 'Begin with a better road, a crane and more cash.' }, folk: { n: 'They followed you', d: 'Begin with one more person in every trade.' },
  book: { n: 'The procedures book', d: 'Every procedure starts one stage further on.' }, tide: { n: 'Local knowledge', d: 'Launch for longer around high water. On the fjord, the ice opens more often.' } };
export const NAMES = ['Merrow Lass', 'Kittiwake', 'Tranmoor', 'Lady Orrell', 'Sandpiper', 'Holt Hill', 'Provider', 'Curlew', 'Thirlmere', 'Good Intent', 'Wallasea', 'Perseverance', 'Bidder’s Pride', 'Oystercatcher', 'Rock Ferry Belle', 'Dunlin', 'Constance', 'Morning Star', 'Eastham', 'Redshank', 'Kestrel', 'Lady Winifred', 'Fair Exchange', 'Turnstone', 'Hoylake', 'Steadfast', 'Annie Birch', 'Shelduck', 'Northern Light', 'Resolute', 'Greta Holm', 'Whimbrel', 'Bright Penny', 'Formby', 'Endeavour of Wirral', 'Guillemot', 'Second Wind', 'Martha Lunt', 'Goldeneye', 'Point of Ayr', 'Halcyon'];

/* ports your own ships sail to. at and via are latitude and longitude, via being the way round by sea. sec is how long it takes there and back, g what the yard could use from there, likes the ships they pay more for */
export const PORTS = [
  { id: 'dublin', n: 'Dublin', at: [53.35, -6.1], via: [], sec: 45, likes: 'small', d: 'Butter, cattle and people going home for the weekend.' },
  { id: 'bergen', n: 'Bergen', at: [60.4, 5.1], via: [[53.9, -4.9], [54.75, -5.3], [55.5, -6.5], [57.2, -8.3], [59.1, -6], [59.6, -2]], sec: 120, g: 'timber', likes: 'cargo', d: 'Pine, straight from the fjords.' },
  { id: 'hamburg', n: 'Hamburg', at: [54.05, 8.4], via: [[53.62, -4.75], [52.1, -5.9], [49.7, -6.2], [49.9, -2.5], [50.65, .7], [51.6, 2.6], [53.4, 4.1], [54.3, 6.6]], sec: 130, g: 'engine', likes: 'box', d: 'Pumps, dials and engine parts, packed in straw.' },
  { id: 'bilbao', n: 'Bilbao', at: [43.5, -3], via: [[53.62, -4.75], [52.1, -5.9], [49.4, -6.6], [46.5, -5.6]], sec: 110, g: 'plate', likes: 'cargo', d: 'Steel plate, from the ironworks up the river.' },
  { id: 'lisbon', n: 'Lisbon', at: [38.65, -9.5], via: [[53.62, -4.75], [52.1, -5.9], [49.4, -6.9], [43.8, -10.4]], sec: 160, g: 'folk', likes: 'folk', d: 'Oranges, cork and people on their holidays.' },
  { id: 'reykjavik', n: 'Reykjavik', at: [63.95, -23], via: [[53.9, -4.9], [54.75, -5.3], [55.5, -6.6], [57.8, -9.5], [62.6, -19.5]], sec: 150, likes: 'small', d: 'Fish, wool and a lot of weather.' },
  { id: 'halifax', n: 'Halifax', at: [44.5, -63.3], via: [[53.9, -4.9], [54.75, -5.3], [55.55, -6.8], [54.5, -12], [50, -35], [45.2, -52]], sec: 230, g: 'timber', likes: 'gas', d: 'Spruce and salt fish.' },
  { id: 'newyork', n: 'New York', at: [40.4, -73.5], via: [[53.62, -4.75], [52.1, -5.9], [50.8, -11], [47, -35], [41, -58]], sec: 270, g: 'folk', likes: 'folk', d: 'Everybody wants to go there, or come back.' },
  { id: 'kingston', n: 'Kingston', at: [17.7, -76.6], via: [[53.62, -4.75], [52.1, -5.9], [49.4, -9], [36, -40], [21.4, -70], [19.6, -74.2]], sec: 300, likes: 'cargo', d: 'Sugar, bananas and coffee.' },
  { id: 'lagos', n: 'Lagos', at: [6.2, 3.3], via: [[53.62, -4.75], [52.1, -5.9], [49.4, -6.9], [43.4, -11], [28, -17.5], [15, -19.5], [6, -12], [3.4, -5]], sec: 290, likes: 'box', d: 'Cocoa, cotton and palm oil.' },
  { id: 'said', n: 'Port Said', at: [31.5, 32.2], via: [[53.62, -4.75], [52.1, -5.9], [49.4, -6.9], [43.4, -10.6], [36.6, -10], [35.97, -5.4], [38, 6.5], [37.55, 11], [35.6, 14.5], [33.6, 23]], sec: 280, g: 'chip', likes: 'gas', d: 'The gate to the East. Tea, and later chips.' },
  /* the floating towns you've built, once there are any */ { id: 'haven', n: 'Raft Town', at: [54.45, -3.95], via: [], sec: 40, likes: 'any', raft: 1, d: 'The floating towns you built, all tied together. Everything they need comes by sea.' }];
/* what they ask for now and then: which port, what sort of ship, and why */
export const ASKS = [['dublin', 'folk', 'There’s a crowd on the quay after the match, and no boat home.'], ['dublin', 'small', 'They want a small boat for the harbour, just for a day.'], ['bergen', 'cargo', 'The spring thaw’s come, and the logs are piling up.'], ['bergen', 'lift', 'They’ve a church to move across the fjord, in one piece.'],
  ['hamburg', 'box', 'Every quay is full of boxes and the cranes have stopped.'], ['hamburg', 'cargo', 'A factory’s sold everything at once.'], ['bilbao', 'cargo', 'They’ve a mountain of ore and nothing to put it in.'], ['bilbao', 'lift', 'There’s a furnace to bring in. It weighs 400 tons.'], ['lisbon', 'folk', 'The hotels are full, and everyone’s leaving on the same day.'],
  ['reykjavik', 'small', 'The herring are in, and they’re short of boats.'], ['reykjavik', 'gas', 'It’s been a long winter and the tanks are nearly empty.'], ['halifax', 'cargo', 'The ice has gone. They’ve six months of timber waiting.'], ['halifax', 'any', 'They’ve had no mail for a month. Any ship will do.'],
  ['newyork', 'folk', 'A whole theatre company needs to get here by Friday.'], ['newyork', 'box', 'A toy maker’s late for Christmas.'], ['newyork', 'any', 'There’s a prize for the next ship in from Europe.'], ['kingston', 'cargo', 'The bananas are ripe today, not next week.'], ['kingston', 'folk', 'A cricket team wants bringing home.'], ['lagos', 'box', 'The cocoa’s in, and there’s nowhere left to stack it.'], ['lagos', 'lift', 'They’re building a bridge and the middle’s arrived first.'], ['said', 'gas', 'The canal’s busy, and the lamps are low.'], ['said', 'any', 'A ship’s broken down and her cargo’s going warm.'], ['haven', 'any', 'The baker’s run out of flour, and it’s a long way to the shops.'], ['haven', 'folk', 'There’s a wedding, and half the guests are ashore.'], ['haven', 'lift', 'Two of the towns have come untied.']];
export const SORTS = { any: 'any ship', small: 'a small boat', folk: 'a ship with beds', cargo: 'a cargo ship', box: 'a container ship', lift: 'a lifting ship', gas: 'a gas carrier' };
