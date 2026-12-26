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
  dock: { n: 'Dry dock', cost: 9000, d: 'Ships come in for repair on the tide. Anyone with no job works on them.' } };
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
export const SHIPS = [
  { n: 'Rowing boat', L: 5.2, B: 1.7, H: .75, bl: 3, w: .8, pay: 150, due: 2, need: ['build', 'paint'] },
  { n: 'Sailing dinghy', L: 7.4, B: 2.4, H: 1, bl: 4, w: 1, pay: 700, due: 2, need: ['draw', 'build', 'paint'] },
  { n: 'Fishing boat', L: 19, B: 5.8, H: 3.3, bl: 6, w: .8, pay: 2100, due: 3, need: ['draw', 'cut', 'build', 'fit', 'paint'] },
  { n: 'Harbour tug', L: 27, B: 8.4, H: 4.3, bl: 8, w: 1.5, pay: 6500, due: 4, need: ['draw', 'cut', 'build', 'fit', 'wire', 'paint'] },
  { n: 'Mersey ferry', L: 62, B: 14, H: 7.4, bl: 10, w: 2, pay: 17000, due: 5, need: ['draw', 'cut', 'build', 'fit', 'wire', 'paint', 'check'] },
  { n: 'Cargo ship', L: 88, B: 15, H: 9, bl: 14, w: 2.6, pay: 42000, due: 6, need: ORDER },
  { n: 'Ocean liner', L: 124, B: 17, H: 11, bl: 18, w: 3.3, pay: 130000, due: 8, need: ORDER }];
export const TRAITS = {
  plain: { n: 'No fuss', d: 'A straightforward job.', pay: 1, due: 0 },
  hurry: { n: 'In a hurry', d: 'One tide less to do it in.', pay: 1.35, due: -1 },
  patient: { n: 'Patient', d: 'One tide more to do it in.', pay: .85, due: 1 },
  fussy: { n: 'Hard to please', d: 'Pays 60% more for a perfect ship, a third less for anything else.', pay: 1, due: 0 },
  fickle: { n: 'Changes their mind', d: 'Will ask for changes. Each one pays 25% extra.', pay: 1.05, due: 0 },
  navy: { n: 'The Navy', d: 'Tougher build: a third more work in every section.', pay: 1.55, due: 1 } };
export const ROADS = [{ n: 'Mud', v: 4.4 }, { n: 'Cinders', v: 5.8, c: 60 }, { n: 'Boards', v: 7, c: 320 }, { n: 'Cobbles', v: 8.4, c: 1500 }, { n: 'Tramway', v: 10.5, c: 7000 }];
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
