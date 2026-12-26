/* Slipway: everything you would change to add content, with no logic. See docs/expanding.md.
   Every id used here is saved in players' games, so rename nothing: add new ids, and leave old ones in place. */
export const TRADES = {
  draw: { n: 'Drawing office', who: 'Designer', sec: 5, cost: 140, k: 1.4 },
  cut: { n: 'Cutting shed', who: 'Cutter', sec: 4, cost: 420, k: 3 },
  build: { n: 'Boatshed', who: 'Boatbuilder', sec: 9, cost: 0, k: 1 },
  fit: { n: 'Engine shop', who: 'Fitter', sec: 7, cost: 900, k: 5 },
  wire: { n: 'Electrical shop', who: 'Electrician', sec: 6, cost: 4200, k: 11 },
  paint: { n: 'Paint store', who: 'Painter', sec: 5, cost: 0, k: 1 },
  check: { n: 'Survey office', who: 'Surveyor', sec: 3, cost: 13000, k: 30 },
  trial: { n: 'Trials quay', who: 'Captain', sec: 4, cost: 36000, k: 70 } };
export const ORDER = Object.keys(TRADES), ASHORE = ['fit', 'wire', 'paint'];
export const PLACES = {
  canteen: { n: 'Canteen', cost: 420, d: 'Short tea breaks. Two trades at one table sometimes solve a problem before it happens.' },
  power: { n: 'Power house', cost: 1800, d: 'Machines everywhere. Everyone works 20% faster.' },
  school: { n: 'Training school', cost: 7500, d: 'A quarter fewer mistakes.' },
  office: { n: 'Works office', cost: 15000, d: 'Runs the money side. It hires people and buys tools for you as you go.' },
  dock: { n: 'Dry dock', cost: 9000, d: 'Ships come in for repair on the tide. Anyone with no job works on them.' },
  /* the harbour. age = when it can be built, earn = pounds a minute, as a share of what your best ship is worth */
  /* the supply chain: each link you own keeps its share of what ships cost to make. See CHAIN */
  forest: { n: 'Forest', cost: 450, earn: .03, side: 1, d: 'Timber for every deck and mould, felled up the hill and carted down.' },
  mine: { n: 'Iron mine', cost: 24000, earn: .03, side: 1, d: 'Ore for the steelworks, dug out of the hill behind the town.' },
  foundry: { n: 'Engine foundry', cost: 15000, earn: .04, side: 1, d: 'Engines cast down the road, not bought from someone else.' },
  chips: { n: 'Chip works', cost: 2e7, age: 2, earn: .05, side: 1, d: 'The brains of every new ship, made next door.' },
  /* side businesses round the harbour: each earns a little and lends the yard a hand */
  fish: { n: 'Fish market', cost: 700, earn: .06, side: 1, d: 'Boats land their catch at the old harbour. It earns money, and fish suppers cut tea breaks short.' },
  pub: { n: 'The Launching Arms', cost: 2400, earn: .04, side: 1, d: 'A pub for the yard. People talk in here, so now and then you get a lesson for nothing.' },
  rope: { n: 'Ropeworks', cost: 5200, earn: .05, side: 1, d: 'One long shed that makes rope for every ship on the river. Fitters work 15% faster.' },
  steel: { n: 'Steelworks', cost: 65000, earn: .07, side: 1, d: 'It lights up the night sky. Your own plate, so cutters work 40% faster.' },
  breaker: { n: 'Ship-breaker’s beach', cost: 500000, age: 1, earn: .05, side: 1, d: 'Old ships end here and go back to the steelworks as scrap.' },
  museum: { n: 'Museum ship', cost: 5e6, age: 2, earn: .05, side: 1, d: 'An old steamer with a café. Visitors pay to see how it was done.' },
  kelp: { n: 'Sea farm', cost: 1.1e7, age: 2, earn: .06, side: 1, d: 'Seaweed and mussels on lines in the river. Food, and hulls coated in something that never fouls.' },
  boxes: { n: 'Container terminal', cost: 900000, age: 1, earn: .035, d: 'Cranes, stacks of boxes and ships calling day and night. It earns money all the time.' },
  radar: { n: 'Harbour radar', cost: 400000, age: 1, d: 'You can see the river in the dark and in fog. The launch window is half as long again.' },
  wind: { n: 'Wind farm', cost: 2.5e7, age: 2, earn: .04, d: 'Turbines out in the river. Everyone works 20% faster, and you sell the spare power.' },
  drones: { n: 'Drone deck', cost: 1.6e7, age: 2, d: 'Drones fly parts to the job, so people hardly walk for them.' },
  twin: { n: 'Digital twin lab', cost: 4e7, age: 2, d: 'Every ship is built on a screen first. A third fewer mistakes, in every trade.' },
  bots: { n: 'Robot house', cost: 2e9, age: 3, d: 'One robot joins every trade. They don’t drink tea.' },
  fusion: { n: 'Fusion plant', cost: 8e9, age: 3, earn: .06, d: 'A small star in a box. Everyone works 40% faster and the town runs on it too.' },
  space: { n: 'Sea spaceport', cost: 3e10, age: 3, earn: .12, d: 'Rockets lift off from the east quay. The yard builds for space as well now.' } };
/* where a ship comes from and where it goes. share = the part of each ship's price that link costs when you have to buy it in.
   by = the place that supplies it once you own it, from = the links before it, xy = where it sits on the chart */
export const CHAIN = {
  timber: { n: 'Timber', by: 'forest', share: .05, xy: [0, 0] },
  ore: { n: 'Iron ore', by: 'mine', share: .06, xy: [0, 1], min: 2 },
  plate: { n: 'Steel plate', by: 'steel', share: .08, from: ['ore', 'scrap'], xy: [1, 1], min: 2 },
  rope: { n: 'Rope', by: 'rope', share: .03, xy: [0, 2] },
  engines: { n: 'Engines', by: 'foundry', share: .07, from: ['ore'], xy: [1, 2], min: 2 },
  chips: { n: 'Chips', by: 'chips', share: .06, xy: [0, 3], min: 9, age: 2 },
  scrap: { n: 'Old steel', by: 'breaker', share: .04, from: ['fleet'], xy: [1, 3], min: 7, age: 1 },
  yard: { n: 'Your yard', xy: [2, 1], from: ['timber', 'plate', 'rope', 'engines', 'chips'] },
  fleet: { n: 'Ships at work', xy: [2, 2.5], from: ['yard'] } };
/* the ages of the yard. need = how many of the newest ship you must have launched first */
export const AGES = [
  { n: 'The age of steam', y: 1890, d: 'Timber, rivets and coal.' },
  { n: 'The container age', y: 1968, cost: 900000, d: 'Diesel, welding and boxes. New ships, a new quay, and a skyline across the river.', names: { draw: 'Design office', cut: 'Plate shop', wire: 'Electronics shop', paint: 'Coatings shop', build: 'Fabrication shed' } },
  { n: 'Clean and connected', y: 2028, cost: 6e7, d: 'Hydrogen, wind and data. Ships that make no smoke, built from a digital copy.', names: { draw: 'Design studio', cut: 'Laser hall', fit: 'Fuel cell shop', wire: 'Systems lab', paint: 'Coatings lab', build: 'Assembly hall', check: 'Scanning lab', power: 'Battery house' } },
  { n: 'The far shore', y: 2090, cost: 6e9, d: 'Robots, fusion and towns that float. Nobody has done this before.', names: { draw: 'Imagining room', cut: 'Printing hall', fit: 'Drive lab', wire: 'Mind lab', paint: 'Skin lab', build: 'Growing hall', check: 'Proving lab', power: 'Battery house', trial: 'Horizon quay' } }];
/* who works where on the fixed site plan: [side, row] */
export const SPOT = { build: [-1, 0], paint: [1, 0], draw: [-1, 1], cut: [1, 1], canteen: [-1, 2], fit: [1, 2], power: [-1, 3], wire: [1, 3], school: [-1, 4], check: [1, 4], office: [-1, 5], trial: [1, 5] };
export const NEXT = ['draw', 'cut', 'fit', 'wire', 'check', 'trial'];
/* a = who finds it, b = who has to put it right */
export const LINKS = {
  pb: { a: 'paint', b: 'build', n: 'Rough seams', s: ["There's a gap here", 'I’ll smooth it down'], p: .62 },
  bd: { a: 'build', b: 'draw', n: 'Parts don’t fit', s: ["This part won't fit", 'Let me redraw it'], p: .46 },
  cd: { a: 'cut', b: 'draw', n: 'Unclear drawing', s: ['Which size is right?', 'Good point, fixing it'], p: .36 },
  fd: { a: 'fit', b: 'draw', n: 'Pipe hits a beam', s: ['Pipe hits a beam', 'I’ll move the pipe'], p: .46 },
  wf: { a: 'wire', b: 'fit', n: 'No room for cables', s: ['No room for cables', 'I’ll shift the pipes'], p: .55 },
  cb: { a: 'check', b: 'build', n: 'A weld fails', s: ['This weld failed', 'I’ll redo it'], p: .45 },
  cp: { a: 'check', b: 'paint', n: 'Paint too thin', s: ['Paint is too thin', 'Another coat, then'], p: .4 },
  tf: { a: 'trial', b: 'fit', n: 'Engine runs hot', s: ['Engine runs hot', 'I’ll take a look'], p: .5 } };
/* age = when it can be ordered, after = how many of the ship before it must be launched first */
export const SHIPS = [
  { n: 'Rowing boat', L: 5.2, B: 1.7, H: .75, bl: 3, w: .8, pay: 150, due: 2, need: ['build', 'paint'] },
  { n: 'Sailing dinghy', L: 7.4, B: 2.4, H: 1, bl: 4, w: 1, pay: 700, due: 2, need: ['draw', 'build', 'paint'] },
  { n: 'Fishing boat', L: 19, B: 5.8, H: 3.3, bl: 6, w: .8, pay: 2100, due: 3, need: ['draw', 'cut', 'build', 'fit', 'paint'] },
  { n: 'Harbour tug', L: 27, B: 8.4, H: 4.3, bl: 8, w: 1.5, pay: 6500, due: 4, need: ['draw', 'cut', 'build', 'fit', 'wire', 'paint'] },
  { n: 'Mersey ferry', L: 62, B: 14, H: 7.4, bl: 10, w: 2, pay: 17000, due: 5, need: ['draw', 'cut', 'build', 'fit', 'wire', 'paint', 'check'] },
  { n: 'Cargo ship', L: 88, B: 15, H: 9, bl: 14, w: 2.6, pay: 42000, due: 6, need: ORDER },
  { n: 'Ocean liner', L: 124, B: 17, H: 11, bl: 18, w: 3.3, pay: 130000, due: 8, need: ORDER },
  { n: 'Container ship', L: 122, B: 19, H: 12, bl: 18, w: 4.6, pay: 420000, due: 8, need: ORDER, age: 1 },
  { n: 'Lifting ship', L: 108, B: 21, H: 9, bl: 16, w: 7, pay: 1.2e6, due: 8, need: ORDER, age: 1, after: 3 },
  { n: 'Wind farm ship', L: 96, B: 19, H: 10, bl: 16, w: 12, pay: 3.6e6, due: 8, need: ORDER, age: 2, after: 4 },
  { n: 'Hydrogen ferry', L: 104, B: 23, H: 9, bl: 16, w: 19, pay: 1.1e7, due: 8, need: ORDER, age: 2, after: 5 },
  { n: 'Crewless wing ship', L: 124, B: 19, H: 11, bl: 18, w: 32, pay: 3.6e7, due: 9, need: ORDER, age: 3, after: 6 },
  { n: 'Floating town', L: 124, B: 25, H: 12, bl: 18, w: 50, pay: 1.3e8, due: 9, need: ORDER, age: 3, after: 8 }];
export const TRAITS = {
  plain: { n: 'No fuss', d: 'A straightforward job.', pay: 1, due: 0 },
  hurry: { n: 'In a hurry', d: 'One tide less to do it in.', pay: 1.35, due: -1 },
  patient: { n: 'Patient', d: 'One tide more to do it in.', pay: .85, due: 1 },
  fussy: { n: 'Hard to please', d: 'Pays 60% more for a perfect ship, a third less for anything else.', pay: 1, due: 0 },
  fickle: { n: 'Changes their mind', d: 'Will ask for changes. Each one pays 25% extra.', pay: 1.05, due: 0 },
  navy: { n: 'The Navy', d: 'Tougher build: a third more work in every section.', pay: 1.55, due: 1 } };
export const ROADS = [{ n: 'Mud', v: 4.4 }, { n: 'Cinders', v: 5.8, c: 60 }, { n: 'Boards', v: 7, c: 320 }, { n: 'Cobbles', v: 8.4, c: 1500 }, { n: 'Tramway', v: 10.5, c: 7000 }, { n: 'Smooth tarmac', v: 12.5, c: 150000, age: 1 }, { n: 'Moving walkway', v: 15.5, c: 8e6, age: 2 }];
export const CRANES = [{ n: 'No crane', d: 'Everything is built on the ship.' },
  { n: 'Derrick', c: 380, d: 'Build bare sections on the ground and lift them on.' },
  { n: 'Tower crane', c: 3200, d: 'One trade can finish its work on the ground before the lift.' },
  { n: 'Gantry crane', c: 11000, d: 'Two trades can finish on the ground.' },
  { n: 'Goliath', c: 60000, d: 'Three trades can finish on the ground.' }];
export const RAIL = [{ c: 2600, n: 'Reopen the dock railway', d: 'A train brings steel that is already cut.' }, { c: 16000, n: 'Engine wagons', d: 'The train also brings engines, half fitted.' }];
/* the changes you choose between after a launch. w = what it cuts, book = arrives with the book */
export const CARDS = {
  copies: { n: 'Blueprint copier', d: 'Every trade gets its own drawing. Drawing mix-ups are halved.', w: 'redo', need: s => s.draw },
  carts: { n: 'Parts carts', d: 'Most parts are wheeled out to the job, so people stop walking back for them.', w: 'walk' },
  boards: { n: 'Shadow boards', d: 'Everything has its outline on the wall. Hunting for parts all but stops.', w: 'hunt' },
  whistle: { n: 'Steam whistle', d: 'It blows, they work. Tea breaks nearly vanish.', w: 'idle' },
  phone: { n: 'Speaking tubes', d: 'People sort problems out without crossing the yard.', w: 'talk' },
  bike: { n: 'Foreman’s bicycle', d: 'You get everywhere twice as fast.', w: 'talk' },
  rates: { n: 'Piece rates', d: 'Everyone works 35% faster and makes 40% more mistakes.', w: 'work' },
  slack: { n: 'Take your time', d: 'Everyone works 10% slower and makes half the mistakes.', w: 'redo' },
  lights: { n: 'Floodlights', d: 'Work on the ship itself goes 40% faster.', w: 'work' },
  appr: { n: 'Apprentices', d: 'One free helper in every trade, at half speed.', w: 'work', rare: 1 },
  templ: { n: 'Templates', d: 'A third fewer mistakes.', w: 'redo' },
  twin: { n: 'Power guillotine', d: 'Cutters do two sections at once.', w: 'work', need: s => s.cut },
  bender: { n: 'Pipe bender', d: 'Fitters work 70% faster.', w: 'work', need: s => s.fit },
  winch: { n: 'Cable winch', d: 'Electricians wire two sections at once.', w: 'work', need: s => s.wire },
  spray: { n: 'Spray rig', d: 'Painters work 70% faster.', w: 'work' },
  xray: { n: 'X-ray scanner', d: 'Surveyors find everything, twice as fast.', w: 'work', need: s => s.check },
  tugs: { n: 'Two more tugs', d: 'You can launch for twice as long around high water.', w: 'tide' },
  lloyds: { n: 'Top rating', d: 'Every contract pays 20% more.', w: 'pay' },
  cabin: { n: 'Owner’s cabin', d: 'Tea and a view keeps owners sweet. Changes pay double and undo half as much.', w: 'pay' },
  small: { n: 'Small batches', d: 'Smaller pieces, less to undo. Putting things right takes a third as long.', w: 'redo', book: 1 },
  wip: { n: 'Limit work in progress', d: 'No more than five sections at a time, and a third fewer mistakes.', w: 'redo', book: 1 },
  self: { n: 'Build quality in', d: 'People check as they go. Half of all mistakes are fixed on the spot.', w: 'redo', book: 1 },
  lamps: { n: 'Fix problems first', d: 'Red lamps go on, people run, and the broken section jumps the queue.', w: 'redo', book: 1 },
  crews: { n: 'Teams that finish the job', d: 'One person carries a section on to the next trade’s job, with no handover.', w: 'walk', book: 1 },
  cross: { n: 'Learn each other’s work', d: 'Anyone with nothing to do helps another trade.', w: 'idle', book: 1 },
  noblame: { n: 'No blame', d: 'People own up early. Twice the lessons and a fifth fewer mistakes.', w: 'redo', book: 1 },
  knack: { n: 'A bit quicker', d: 'Everyone works 6% faster. Can be chosen again and again.', w: 'work', many: 1 },
  eyes: { n: 'A sharper eye', d: 'Six in a hundred fewer mistakes. Can be chosen again and again.', w: 'redo', many: 1 },
  name: { n: 'A better name', d: 'Every ship pays 8% more. Can be chosen again and again.', w: 'pay', many: 1 },
  cad: { n: 'Computer drawing', d: 'Designers work twice as fast and check as they draw.', w: 'work', age: 1 },
  yellow: { n: 'Hard hats for all', d: 'Safer work is steadier work. A fifth fewer mistakes.', w: 'redo', age: 1 },
  pallets: { n: 'Forklifts and pallets', d: 'Parts are where they should be. Nobody hunts for anything.', w: 'hunt', age: 1 },
  cobots: { n: 'Robot arms', d: 'Building and cutting go 50% faster.', w: 'work', age: 2 },
  headset: { n: 'Smart glasses', d: 'You see what they see. Problems take half as long to talk through.', w: 'talk', age: 2 },
  predict: { n: 'Spot it early', d: 'Sensors warn you before things go wrong. A quarter fewer mistakes.', w: 'redo', age: 2 },
  print: { n: 'Printed parts', d: 'Parts are made at the job, one by one. Everyone works 25% faster.', w: 'work', age: 3 },
  swarm: { n: 'Swarm crews', d: 'Thousands of tiny helpers aboard. Work on the ship goes 60% faster.', w: 'work', age: 3 },
  approve: { n: 'Lighter approvals', d: 'Crews sign off routine work. Half the sections skip the survey.', w: 'wait', need: s => s.check, book: 1 } };
export const WASTE = { work: 'Building', redo: 'Putting things right', walk: 'Walking', hunt: 'Hunting for parts', talk: 'Talking problems through', wait: 'Waiting for tools', idle: 'Tea breaks' };
/* seconds between high waters */
export const TIDE = 75;
export const WANTS = ['a taller mast', 'a different colour', 'a bigger galley', 'brass portholes', 'a new name on the bow', 'a stronger deck', 'one more cabin'];
/* what you carry to a new yard */
export const PERKS = {
  hands: { n: 'Old hands', d: 'Everyone works 25% faster.' }, purse: { n: 'Deep pockets', d: 'Every ship pays 30% more.' },
  start: { n: 'Head start', d: 'Begin with a better road, a crane and more cash.' }, folk: { n: 'They followed you', d: 'Begin with one more person in every trade.' },
  book: { n: 'The procedures book', d: 'Every procedure starts one stage further on.' }, tide: { n: 'Local knowledge', d: 'Launch for longer around high water.' } };
export const NAMES = ['Merrow Lass', 'Kittiwake', 'Tranmoor', 'Lady Orrell', 'Sandpiper', 'Holt Hill', 'Provider', 'Curlew', 'Thirlmere', 'Good Intent', 'Wallasea', 'Perseverance', 'Bidder’s Pride', 'Oystercatcher', 'Rock Ferry Belle', 'Dunlin', 'Constance', 'Morning Star', 'Eastham', 'Redshank'];
