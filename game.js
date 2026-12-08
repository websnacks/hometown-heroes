'use strict';
/* Hometown Heroes: maps Maple Street (levels 1-2) and Maple Street School (levels 3-4).
 * Canvas world (48 px tiles), SVG art from graphics.js rasterised once into images, DOM overlays for HUD,
 * dialogs and puzzles. Everything is saved in localStorage on this device only. */
(() => {
  const T = 48, COLS = 30, W = COLS * T;
  let ROWS = 22, H = ROWS * T; // rows change per map (setMapSize)
  const SAVE_KEY = 'hometown-heroes-v1';
  const INK = HH.INK;
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const C = HH.CLOTHES, HC = HH.HAIR_COLORS, SK = HH.SKINS;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------------- people ---------------- */
  const NPCS = {
    patel: { name: 'Mr Patel', at: [4.6, 8.8], look: { skin: SK[4], hair: 'bald', hairColor: HC.grey, top: 'cardigan', topColor: C.purple, bottomColor: C.grey, glasses: true } },
    rose: { name: 'Mrs Rose', at: [11.6, 8.8], look: { skin: SK[0], hair: 'bun', hairColor: HC.grey, top: 'cardigan', topColor: C.yellow, bottom: 'skirt', bottomColor: C.purple, glasses: true } },
    ben: { name: 'Baker Ben', at: [17.6, 8.8], look: { skin: SK[2], hair: 'short', hairColor: HC.black, top: 'tee', topColor: C.cream, bottomColor: C.navy, hat: 'chef' } },
    lily: { name: 'Lily', at: [13.6, 16.6], look: { kid: true, skin: SK[1], hair: 'long', hairColor: HC.red, top: 'stripes', topColor: C.pink, bottom: 'skirt', bottomColor: C.blue } },
    kim: { name: 'Coach Kim', at: [25.8, 18.4], look: { skin: SK[5], hair: 'spiky', hairColor: HC.black, top: 'hoodie', topColor: C.green, bottomColor: C.grey } },
    noah: { name: 'Noah', lv: 2, at: [3.6, 15.0], look: { kid: true, skin: SK[0], hair: 'short', hairColor: HC.blond, top: 'tee', topColor: C.red, bottom: 'shorts', bottomColor: C.blue } },
    zara: { name: 'Zara', lv: 2, at: [21.4, 4.4], look: { kid: true, skin: SK[4], hair: 'curly', hairColor: HC.black, top: 'hoodie', topColor: C.purple, bottomColor: C.navy } },
    leo: { name: 'Leo', lv: 2, at: [20.6, 12.75], look: { kid: true, skin: SK[2], hair: 'spiky', hairColor: HC.brown, top: 'stripes', topColor: C.teal, bottom: 'shorts', bottomColor: C.grey } },
    ava: { name: 'Ava', lv: 2, at: [7.6, 15.4], look: { kid: true, skin: SK[1], hair: 'pony', hairColor: HC.blond, top: 'tee', topColor: C.green, bottom: 'skirt', bottomColor: C.navy, hat: 'cap', hatColor: C.pink } },
    maya: { name: 'Maya', lv: 2, at: [17.7, 16.1], look: { kid: true, skin: SK[3], hair: 'long', hairColor: HC.brown, top: 'cardigan', topColor: C.pink, bottomColor: C.blue, glasses: true } },
    sam: { name: 'Sam', lv: 2, at: [24.9, 4.6], look: { kid: true, skin: SK[5], hair: 'short', hairColor: HC.black, top: 'hoodie', topColor: C.yellow, bottomColor: C.grey, hat: 'beanie', hatColor: C.blue } },
    // Maple Street School (map 'school')
    okafor: { at4: [17.6, 20.4], name: 'Ms Okafor', map: 'school', at: [14.6, 14.4], look: { skin: SK[5], hair: 'bun', hairColor: HC.black, top: 'cardigan', topColor: C.teal, bottom: 'skirt', bottomColor: C.navy, glasses: true } },
    bell: { name: 'Miss Bell', map: 'school', at: [6.0, 5.2], look: { skin: SK[1], hair: 'pony', hairColor: HC.auburn, top: 'tee', topColor: C.yellow, bottomColor: C.blue } },
    page: { name: 'Mrs Page', map: 'school', at: [13.4, 6.9], look: { skin: SK[2], hair: 'curly', hairColor: HC.grey, top: 'cardigan', topColor: C.green, bottom: 'skirt', bottomColor: C.purple, glasses: true } },
    lee: { at4: [8.5, 24.3], name: 'Mr Lee', map: 'school', at: [13.5, 11.2], look: { skin: SK[1], hair: 'short', hairColor: HC.black, top: 'tee', topColor: C.grey, bottomColor: C.navy, hat: 'cap', hatColor: C.green } },
    joy: { at4: [21.6, 23.7], name: 'Auntie Joy', map: 'school', at: [25.2, 13.7], look: { skin: SK[4], hair: 'bun', hairColor: HC.brown, top: 'tee', topColor: C.cream, bottomColor: C.red, hat: 'chef' } },
    rossi: { name: 'Mr Rossi', map: 'school', at: [24.6, 6.6], look: { skin: SK[0], hair: 'curly', hairColor: HC.brown, top: 'stripes', topColor: C.red, bottomColor: C.navy } },
    noah4: { name: 'Noah', map: 'school', lv: 4, at: [12.6, 29.4], look: { kid: true, skin: SK[0], hair: 'short', hairColor: HC.blond, top: 'tee', topColor: C.red, bottom: 'shorts', bottomColor: C.blue } },
    lily4: { name: 'Lily', map: 'school', lv: 4, at: [6.9, 25.9], look: null },
    kim3: { at4: [18.0, 29.5], name: 'Coach Kim', map: 'school', at: [9.4, 14.7], look: { skin: SK[5], hair: 'spiky', hairColor: HC.black, top: 'hoodie', topColor: C.green, bottomColor: C.grey } },
  };
  // Levels on Maple Street. Things with lv: N appear from level N; with only: N just in level N.
  const LEVELS = {
    1: { name: 'The storm', map: 'street', quests: ['bench', 'cat', 'sign', 'swing'] },
    2: { name: 'The children', map: 'street', quests: ['ball', 'kite', 'bike', 'dog', 'stand', 'tree'] },
    3: { name: 'The school', map: 'school', quests: ['books', 'board', 'lights', 'lunch', 'balls', 'banner'] },
    4: { name: 'Sports day', map: 'school', quests: ['frame', 'garden', 'goal', 'race', 'pet', 'story'] },
    5: { name: 'Power cut', map: 'mall', quests: ['fuses', 'change', 'clock', 'lost', 'pump', 'list'], boss: 'grant',
      bossHi: ["Welcome to the Mega Mall! I am Mrs Grant, the manager.", 'The storm blew the fuses, so the whole mall is dark.', 'Please help the shop people. Then we can open again!'],
      bossTip: 'Look in all the shops!', bossReady: ['The lights, the fountain, the shops... everything works!', 'Come to the fountain: it is time for a lights-on party!'] },
    6: { name: 'Grand reopening', map: 'mall', quests: ['pizza', 'seats', 'measure', 'plants', 'balloons', 'opening'], boss: 'grant',
      bossHi: ['Today is the grand reopening!', 'The lift works again. Go up to the shops and the roof garden.', 'Help everyone get ready before the mayor opens the mall.'],
      bossTip: 'Do not forget the roof garden!', bossReady: ['Everything is ready for the grand reopening!', 'Mayor Lin, the scissors, please!'] },
    7: { name: 'The harbour', map: 'sea', quests: ['lamp', 'nets', 'compass', 'flags', 'market', 'gull'], boss: 'bay',
      bossHi: ['Ahoy! I am Mrs Bay, the harbour master.', 'The storm made a mess of my harbour. Can you help the people here?', 'It is hot in the sun. Drink lots of water!'],
      bossTip: 'The beach and the piers are worth a look.', bossReady: ['The harbour is shipshape again!', 'Everyone to the quay: harbour party!'] },
    8: { name: 'Island festival', map: 'sea', quests: ['pools', 'castle', 'treasure', 'seal', 'litter', 'lanterns'], boss: 'bay',
      bossHi: ['Welcome to the island! Tonight is the Island Festival.', 'Everyone you helped is coming: Maple Street, the school, the mall...', 'Help us get the island ready!'],
      bossTip: 'Explore the whole island.', bossReady: ['The sun is setting and everyone is here...', 'Let the Island Festival begin!'] },
    9: { name: 'Museum night', map: 'museum', quests: ['bones', 'planets', 'glyphs', 'paintings', 'shop', 'timeline'], boss: 'rao',
      bossHi: ['Hello! I am Dr Rao, the director of the museum.', 'The storm broke our door system. Now the keypad only opens for good maths!', 'Solve the sums on the keypad. Then please help my team get ready for Museum Night.'],
      bossTip: 'The dinosaur hall, the space room, the Egypt room and the gallery all need help.', bossReady: ['Everything is back in its place. The museum looks wonderful!', 'Let Museum Night begin!'] },
    // the challenge roads to the Castle of Heroes. The maths road (M1-M3) asks questions for the player's age (ageBand).
    10: { name: 'The number bridge', road: 'M1', map: 'bridge', quests: ['m1count', 'm1trail', 'm1mill', 'm1boats', 'm1bridge'], boss: 'nell',
      bossHi: ['Hello! I am Nell, the bridge keeper.', 'This is the maths road. At the end of it is the Castle of Heroes!', 'But the flood broke my number bridge. Help the people by the river, then fix the bridge with Bea the builder.'],
      bossTip: 'Tom, Finn, Mo and Pearl are on this side of the river. Bea fixes the bridge.', bossReady: ['You fixed the number bridge! Everybody, come across!', 'Let us have a party on this side of the river!'] },
  };
  const MAP_NAMES = { street: 'Maple Street', school: 'Maple Street School', mall: 'Mega Mall', sea: 'The seaside', museum: 'The museum', bridge: 'The maths road' };
  const MAP_ROWS = { street: 22, school: 34, mall: 38, sea: 40, museum: 36, bridge: 30 };
  const START = { 1: [23.5, 8.9], 2: [23.5, 8.9], 3: [15.5, 16.8], 4: [15.5, 20.4], 5: [14.5, 18.2], 6: [19.5, 9.6], 7: [14.5, 6.6], 8: [14.5, 12.6], 9: [15.0, 33.0], 10: [15.0, 28.2] };
  const curMap = () => LEVELS[S.level].map;
  const sameMap = (x) => (x.map || 'street') === curMap();
  const onLevel = (x) => sameMap(x) && (!x.lv || S.level >= x.lv) && (!x.only || S.level === x.only);
  const npcOn = (n) => onLevel(n) || (S.party && sameMap(n));
  const INTROS = {
    1: ['Last night a big storm blew through Maple Street.', 'Trees shook, signs broke and things blew everywhere!', 'The neighbours need a hero. Go and explore!'],
    2: ['The morning after the party, a soft mist hangs over Maple Street.', 'The grown-ups are happy again... but the children still have storm troubles!', 'Find the children and help them. Then it is party time again!'],
    4: ['Monday! The school is open again.', 'On Friday it is Sports Day... but the storm also wrecked the school grounds!', 'Help the teachers and children, inside and outside.'],
    5: ['A few days later, the Mega Mall wants to open again after the storm.', 'But the storm blew the fuses... the whole mall is dark!', 'Mrs Grant, the manager, is waiting by the entrance. Remember to eat and drink!'],
    6: ['The lights are on! Today is the grand reopening of the Mega Mall.', 'The lift works again: go up to the shops and the roof garden.', 'Help everyone get ready before the mayor arrives!'],
    7: ['Summer holidays! You take the train to the seaside.', 'Oh no... the storm reached the harbour too!', 'Help the harbour people. It is hot in the sun, so drink lots of water!'],
    8: ['The ferry is running again! Across the water is a little island.', 'Tonight there is a big Island Festival... and everyone you helped is coming!', 'Take the ferry from the pier and help get the island ready.'],
    9: ['Grandpa Joe told everyone about the town museum. Tonight is a special Museum Night!', 'But the storm made a mess inside... and the big front door is locked.', 'Dr Rao, the museum director, is waiting by the door. The lock only opens with maths!'],
    10: ['At the crossroads you take the road on the left: the maths road!', 'At the end of this road is the Castle of Heroes. But first... a river.', 'Last night a flood broke the number bridge. Nell, the bridge keeper, is waiting by the river.'],
    3: ['It is Sunday. Tomorrow is the first school day after the storm!', 'You walk to Maple Street School... oh no, the storm made a mess here too!', 'Ms Okafor, the head teacher, is waiting for you in the entrance hall.'],
  };
  // At the party everyone gathers in front of the stage.
  const PARTY_SPOTS = Array.from({ length: 14 }, (_, i) => [20.2 + (i % 7) * 1.05, 18.1 + Math.floor(i / 7) * 1.15 + (i % 2) * 0.25]);
  const SPOTS = { street: [20.2, 18.1], school: [4.9, 15.0] };
  const SPOT_L = { 4: [6.0, 29.0], 5: [4.0, 9.2], 6: [7.4, 34.9], 7: [11.5, 9.4], 8: [8.0, 33.6], 9: [3.6, 12.5], 10: [17.4, 5.4] };
  const partySpot = (i) => {
    const [c0, r0] = SPOT_L[S.level] || SPOTS[curMap()], per = S.level === 8 ? 10 : 7, dx = S.level === 8 ? 1.0 : 1.05;
    return [c0 + (i % per) * dx, r0 + Math.floor(i / per) * 1.15 + (i % 2) * 0.25];
  };
  function placeNPCs() { Object.values(NPCS).filter(sameMap).forEach((n, i) => { let [c, r] = S.party ? partySpot(i) : (n.atL && n.atL[S.level]) || (n.at4 && S.level >= 4 ? n.at4 : n.at); if (!S.party && n.doneAt && S.q[n.doneQ] === 2) [c, r] = n.doneAt; n.x = c * T; n.y = r * T; n.face = 'down'; }); }
  // Pia the postie only comes to the party.
  NPCS.lily4.look = NPCS.lily.look;
  const M9 = { map: 'museum', only: 9 }, M5 = { map: 'mall', only: 5 }, M6 = { map: 'mall', only: 6 }, S7 = { map: 'sea', only: 7 }, S8 = { map: 'sea', only: 8 };
  Object.assign(NPCS, {
    grant: { name: 'Mrs Grant', map: 'mall', lv: 5, at: [14.5, 17.4], atL: { 6: [11.0, 36.2] }, look: { skin: SK[3], hair: 'bun', hairColor: HC.brown, top: 'cardigan', topColor: C.navy, bottom: 'skirt', bottomColor: C.grey, glasses: true } },
    rosa: { name: 'Rosa', map: 'mall', lv: 5, at: [20.4, 14.4], gives: ['sandwich', 'water'], chat: 'Welcome to the food court!', look: { skin: SK[3], hair: 'pony', hairColor: HC.black, top: 'tee', topColor: C.red, bottomColor: C.navy, hat: 'chef' } },
    dev: { name: 'Dev', ...M5, at: [5.0, 17.4], look: { skin: SK[4], hair: 'short', hairColor: HC.black, top: 'tee', topColor: C.yellow, bottomColor: C.navy, hat: 'cap', hatColor: C.yellow } },
    ade: { name: 'Mr Ade', ...M5, at: [4.6, 5.0], look: { skin: SK[5], hair: 'bald', hairColor: HC.black, top: 'stripes', topColor: C.green, bottomColor: C.navy } },
    tilly: { name: 'Ms Tilly', ...M5, at: [17.6, 5.2], look: { skin: SK[1], hair: 'long', hairColor: HC.grey, top: 'cardigan', topColor: C.purple, bottom: 'skirt', bottomColor: C.navy, glasses: true } },
    ella: { name: 'Ella', ...M5, at: [8.6, 12.6], doneAt: [24.2, 17.6], doneQ: 'lost', look: { kid: true, skin: SK[2], hair: 'curly', hairColor: HC.brown, top: 'tee', topColor: C.yellow, bottom: 'skirt', bottomColor: C.pink } },
    okoro: { name: 'Mr Okoro', ...M5, at: [25.6, 17.4], chat: () => (S.q.lost === 2 ? 'Thank you so much for finding Ella!' : 'Have you seen my daughter Ella? Curly hair, yellow top. I am so worried!'), look: { skin: SK[5], hair: 'short', hairColor: HC.black, top: 'tee', topColor: C.blue, bottomColor: C.grey } },
    mo: { name: 'Mo', ...M5, at: [10.0, 13.2], look: { skin: SK[2], hair: 'spiky', hairColor: HC.black, top: 'hoodie', topColor: C.teal, bottomColor: C.navy } },
    ivy: { name: 'Grandma Ivy', ...M5, at: [23.6, 9.2], look: { skin: SK[0], hair: 'bun', hairColor: HC.grey, top: 'cardigan', topColor: C.pink, bottom: 'skirt', bottomColor: C.purple, glasses: true } },
    luca: { name: 'Luca', ...M6, at: [8.6, 27.2], look: { skin: SK[1], hair: 'curly', hairColor: HC.black, top: 'tee', topColor: C.cream, bottomColor: C.green, hat: 'chef' } },
    nina: { name: 'Nina', ...M6, at: [19.0, 26.8], look: { skin: SK[4], hair: 'long', hairColor: HC.black, top: 'hoodie', topColor: C.red, bottomColor: C.navy } },
    otis: { name: 'Mr Otis', ...M6, at: [15.4, 27.4], look: { skin: SK[0], hair: 'short', hairColor: HC.auburn, top: 'cardigan', topColor: C.green, bottomColor: C.grey, glasses: true } },
    fern: { name: 'Fern', ...M6, at: [8.4, 33.2], look: { skin: SK[2], hair: 'pony', hairColor: HC.blond, top: 'tee', topColor: C.green, bottom: 'shorts', bottomColor: C.navy, hat: 'cap', hatColor: C.green } },
    bea: { name: 'Bea', ...M6, at: [19.6, 33.6], look: { skin: SK[5], hair: 'curly', hairColor: HC.black, top: 'stripes', topColor: C.pink, bottom: 'skirt', bottomColor: C.purple } },
    lin: { name: 'Mayor Lin', ...M6, at: [17.8, 36.4], look: { skin: SK[3], hair: 'short', hairColor: HC.grey, top: 'cardigan', topColor: C.red, bottomColor: C.navy } },
    bay: { name: 'Mrs Bay', map: 'sea', lv: 7, at: [19.5, 8.8], atL: { 8: [14.5, 33.6] }, look: { skin: SK[1], hair: 'bun', hairColor: HC.auburn, top: 'stripes', topColor: C.navy, bottomColor: C.navy, hat: 'cap', hatColor: C.navy } },
    sally: { name: 'Sally', map: 'sea', lv: 7, at: [23.6, 8.6], atL: { 8: [20.6, 36.0] }, gives: ['chips', 'water'], chat: 'Ice cold drinks at the kiosk!', look: { skin: SK[2], hair: 'pony', hairColor: HC.blond, top: 'tee', topColor: C.green, bottom: 'shorts', bottomColor: C.navy, hat: 'cap', hatColor: C.yellow } },
    nell: { name: 'Captain Nell', ...S7, at: [27.4, 22.2], look: { skin: SK[0], hair: 'long', hairColor: HC.grey, top: 'hoodie', topColor: C.yellow, bottomColor: C.navy, hat: 'beanie', hatColor: C.red } },
    tom: { name: 'Fisher Tom', ...S7, at: [4.5, 13.0], look: { skin: SK[2], hair: 'short', hairColor: HC.brown, top: 'hoodie', topColor: C.blue, bottomColor: C.grey, hat: 'beanie', hatColor: C.navy } },
    sid: { name: 'Sid', ...S7, at: [12.2, 12.0], look: { kid: true, skin: SK[4], hair: 'spiky', hairColor: HC.black, top: 'tee', topColor: C.teal, bottom: 'shorts', bottomColor: C.navy } },
    ola: { name: 'Ola', ...S7, at: [18.0, 11.6], look: { skin: SK[5], hair: 'pony', hairColor: HC.black, top: 'stripes', topColor: C.blue, bottom: 'shorts', bottomColor: C.navy } },
    finn: { name: 'Finn', ...S7, at: [10.0, 8.8], look: { skin: SK[1], hair: 'bald', hairColor: HC.red, top: 'tee', topColor: C.cream, bottomColor: C.blue } },
    marge: { name: 'Marge', ...S7, at: [3.8, 8.6], look: { skin: SK[3], hair: 'curly', hairColor: HC.red, top: 'cardigan', topColor: C.teal, bottom: 'skirt', bottomColor: C.navy } },
    kai: { name: 'Kai', ...S8, at: [7.4, 30.2], look: { skin: SK[4], hair: 'curly', hairColor: HC.black, top: 'tee', topColor: C.teal, bottom: 'shorts', bottomColor: C.navy } },
    jas: { name: 'Jas', ...S8, at: [19.8, 29.8], look: { kid: true, skin: SK[1], hair: 'pony', hairColor: HC.red, top: 'tee', topColor: C.pink, bottom: 'shorts', bottomColor: C.blue, hat: 'cap', hatColor: C.purple } },
    joe: { name: 'Grandpa Joe', ...S8, at: [10.4, 34.4], look: { skin: SK[0], hair: 'bald', hairColor: HC.grey, top: 'cardigan', topColor: C.navy, bottomColor: C.grey, glasses: true, hat: 'cap', hatColor: C.cream } },
    pam: { name: 'Ranger Pam', ...S8, at: [23.4, 35.4], look: { skin: SK[5], hair: 'short', hairColor: HC.black, top: 'hoodie', topColor: C.green, bottomColor: C.grey, hat: 'cap', hatColor: C.green } },
    lena: { name: 'Lena', ...S8, at: [7.6, 35.8], look: { skin: SK[3], hair: 'long', hairColor: HC.brown, top: 'tee', topColor: C.blue, bottom: 'skirt', bottomColor: C.green } },
    rao: { name: 'Dr Rao', map: 'museum', lv: 9, at: [17.4, 29.2], look: { skin: SK[4], hair: 'short', hairColor: HC.grey, top: 'cardigan', topColor: C.teal, bottomColor: C.navy, glasses: true } },
    cora: { name: 'Cora', map: 'museum', lv: 9, at: [12.4, 18.8], gives: ['sandwich', 'water'], chat: 'Welcome to the museum café!', look: { skin: SK[2], hair: 'bun', hairColor: HC.red, top: 'tee', topColor: C.green, bottom: 'skirt', bottomColor: C.navy, hat: 'chef' } },
    kaur: { name: 'Dr Kaur', ...M9, at: [4.2, 8.8], look: { skin: SK[3], hair: 'long', hairColor: HC.black, top: 'hoodie', topColor: C.yellow, bottomColor: C.grey, glasses: true, hat: 'cap', hatColor: C.green } },
    ravi: { name: 'Ravi', ...M9, at: [18.2, 8.8], look: { skin: SK[4], hair: 'curly', hairColor: HC.black, top: 'stripes', topColor: C.navy, bottomColor: C.navy } },
    hassan: { name: 'Ms Hassan', ...M9, at: [3.4, 22.2], look: { skin: SK[5], hair: 'pony', hairColor: HC.black, top: 'cardigan', topColor: C.cream, bottom: 'skirt', bottomColor: C.blue } },
    ruby: { name: 'Ms Ruby', ...M9, at: [23.8, 21.6], look: { skin: SK[0], hair: 'curly', hairColor: HC.auburn, top: 'tee', topColor: C.purple, bottomColor: C.navy, glasses: true } },
    penny: { name: 'Mr Penny', ...M9, at: [17.6, 19.6], look: { skin: SK[1], hair: 'bald', hairColor: HC.brown, top: 'stripes', topColor: C.red, bottomColor: C.grey } },
    // the maths road, M1 (level 10): the number bridge
    nell: { name: 'Nell', map: 'bridge', lv: 10, at: [16.7, 16.3], doneAt: [16.7, 9.4], doneQ: 'm1bridge', look: { skin: SK[1], hair: 'bun', hairColor: HC.grey, top: 'cardigan', topColor: C.purple, bottom: 'skirt', bottomColor: C.navy, glasses: true } },
    bea: { name: 'Bea', map: 'bridge', lv: 10, at: [12.6, 17.2], look: { skin: SK[4], hair: 'pony', hairColor: HC.black, top: 'hoodie', topColor: C.yellow, bottomColor: C.blue, hat: 'cap', hatColor: C.yellow } },
    tom: { name: 'Tom', map: 'bridge', lv: 10, at: [5.8, 24.2], look: { skin: SK[2], hair: 'short', hairColor: HC.brown, top: 'stripes', topColor: C.red, bottomColor: C.grey } },
    finn: { name: 'Finn', map: 'bridge', lv: 10, at: [21.6, 26.4], look: { kid: true, skin: SK[0], hair: 'spiky', hairColor: HC.red, top: 'tee', topColor: C.green, bottom: 'shorts', bottomColor: C.navy, hat: 'beanie', hatColor: C.green } },
    mo: { name: 'Mo', map: 'bridge', lv: 10, at: [20.6, 18.6], look: { skin: SK[5], hair: 'bald', hairColor: HC.black, top: 'tee', topColor: C.cream, bottomColor: C.navy, hat: 'chef' } },
    pearl: { name: 'Pearl', map: 'bridge', lv: 10, at: [7.0, 16.4], look: { skin: SK[3], hair: 'curly', hairColor: HC.black, top: 'stripes', topColor: C.blue, bottom: 'shorts', bottomColor: C.navy, hat: 'cap', hatColor: C.red } },
    bo: { name: 'Guard Bo', ...M9, at: [12.0, 13.7], look: { skin: SK[5], hair: 'short', hairColor: HC.black, top: 'hoodie', topColor: C.navy, bottomColor: C.navy, hat: 'cap', hatColor: C.navy } },
    lu: { name: 'Mr Lu', ...S8, at: [18.8, 33.4], look: { skin: SK[2], hair: 'short', hairColor: HC.black, top: 'stripes', topColor: C.red, bottomColor: C.navy, glasses: true } },
  });
  const PIA = { skin: SK[3], hair: 'pony', hairColor: HC.auburn, top: 'tee', topColor: C.teal, bottom: 'shorts', bottomColor: C.navy, hat: 'cap', hatColor: C.blue };
  // Party guests: Pia on the street; the Maple Street children at the school assembly.
  function guests() {
    const looks = curMap() === 'street' ? [PIA] : curMap() === 'school' ? ['lily', 'noah', 'zara', 'leo', 'ava', 'maya', 'sam'].filter((id) => S.level < 4 || !NPCS[id + '4']).map((id) => NPCS[id].look)
      : S.level === 8 ? [PIA, ...Object.entries(NPCS).filter(([id, n]) => n.map !== 'sea' && !/4$/.test(id) && id !== 'kim3').map(([, n]) => n.look)] : []; // the finale: everyone comes
    const base = Object.values(NPCS).filter(sameMap).length;
    return looks.map((look, i) => { const [c, r] = partySpot(base + i); return { look, x: c * T, y: r * T }; });
  }
  const CAT_START = { x: 1.4 * T, y: 2.7 * T }, CAT_HOME = { x: 12.4 * T, y: 9.0 * T }, CAT_PARTY = { x: PARTY_SPOTS[12][0] * T, y: PARTY_SPOTS[12][1] * T };
  const DOG_START = { x: 28.4 * T, y: 20.4 * T }, DOG_HOME = { x: 8.5 * T, y: 15.7 * T }, DOG_PARTY = { x: PARTY_SPOTS[13][0] * T, y: PARTY_SPOTS[13][1] * T };

  /* ---------------- items ---------------- */
  const ITEMS = {
    plank: { name: 'Plank', icon: 'plank' }, nails: { name: 'Nails', icon: 'nails' }, rope: { name: 'Rope', icon: 'rope' },
    apple: { name: 'Apple', icon: 'apple', food: 25 }, sandwich: { name: 'Sandwich', icon: 'sandwich', food: 50 },
    kit: { name: 'Repair kit', icon: 'toolbox' }, seat: { name: 'Swing seat', icon: 'seat' },
    ball: { name: 'Ball', icon: 'ball' }, kite: { name: 'Kite', icon: 'kite' }, sticks: { name: 'Stick', icon: 'sticks' },
    ladder: { name: 'Ladder', icon: 'ladder' }, pump: { name: 'Pump', icon: 'pump' }, stand: { name: 'Stand parts', icon: 'stand' },
    lemonade: { name: 'Lemonade', icon: 'lemonade', food: 10, drink: 40 },
    water: { name: 'Water bottle', icon: 'water', drink: 45 }, juice: { name: 'Juice', icon: 'juice', food: 10, drink: 35 },
    pizza: { name: 'Pizza slice', icon: 'pizza', food: 45 }, chips: { name: 'Fish and chips', icon: 'chips', food: 55 },
    milk: { name: 'Milk', icon: 'milk' }, bread: { name: 'Bread', icon: 'bread' }, cheese: { name: 'Cheese', icon: 'cheese' }, banana: { name: 'Banana', icon: 'banana' },
    fuse: { name: 'Fuse', icon: 'fuse' }, pipe: { name: 'Pipe', icon: 'pipe' }, tape: { name: 'Tape', icon: 'tape' }, ribbon: { name: 'Ribbon', icon: 'ribbon' },
    scissors: { name: 'Big scissors', icon: 'scissors' }, balloon: { name: 'Balloon', icon: 'balloon' }, lens: { name: 'Lamp lens', icon: 'lens' },
    battery: { name: 'Battery', icon: 'battery' }, float: { name: 'Float', icon: 'float' }, hat: { name: "Marge's hat", icon: 'hat' }, shell: { name: 'Shell', icon: 'shell' },
    bone: { name: 'Dinosaur bone', icon: 'bone' }, planet: { name: 'Planet model', icon: 'planet' }, painting: { name: 'Painting', icon: 'painting' },
    bucket: { name: 'Bucket', icon: 'bucket' }, litter: { name: 'Litter', icon: 'litter' }, lantern: { name: 'Lantern', icon: 'lantern' }, coin: { name: 'Gold coin', icon: 'coin' },
    book: { name: 'Book', icon: 'book' }, marker: { name: 'Marker', icon: 'marker' }, bulb: { name: 'Light bulb', icon: 'bulb' },
    paint: { name: 'Paint', icon: 'paint' }, paper: { name: 'Paper', icon: 'paper' }, banner: { name: 'Banner', icon: 'banner' },
    seeds: { name: 'Seeds', icon: 'seeds' }, can: { name: 'Watering can', icon: 'can' }, page: { name: 'Story page', icon: 'page' }, net: { name: 'Goal net', icon: 'net' },
  };
  const RECIPES = [
    { id: 'kit', needs: { plank: 2, nails: 1 }, note: 'Fixes broken wooden things' },
    { id: 'seat', only: 1, needs: { plank: 1, rope: 1 }, note: 'A new seat for a swing' },
    { id: 'ladder', lv: 2, needs: { sticks: 3, rope: 1 }, note: 'Reach high places. You keep it!' },
    { id: 'stand', lv: 2, needs: { plank: 2, nails: 1 }, note: 'Parts for a lemonade stand' },
    { id: 'kit', map: 'school', lv: 4, needs: { plank: 2, nails: 1 }, note: 'To fix the climbing frame' },
    { id: 'net', map: 'school', lv: 4, needs: { rope: 2 }, note: 'A new net for the goal' },
    { id: 'ladder', map: 'sea', only: 7, needs: { sticks: 3, rope: 1 }, note: "To reach the seagull's nest" },
    { id: 'banner', map: 'school', only: 3, needs: { paint: 1, paper: 1 }, note: 'A big banner for the assembly' },
  ];
  const PICKUPS = [
    ['pl1', 'plank', 13, 2.6], ['pl2', 'plank', 2.4, 19.0], ['pl3', 'plank', 17.2, 15.2], ['pl4', 'plank', 27.2, 19.5],
    ['rope', 'rope', 19.4, 19.3], ['ap1', 'apple', 7.5, 3],
    ['pl5', 'plank', 6.8, 2.2, 2], ['pl6', 'plank', 21.5, 10.5, 2], ['pl7', 'plank', 10.5, 20.3, 2], ['pl8', 'plank', 27.8, 13.5, 2], ['pl9', 'plank', 16.2, 2.0, 2],
    ['rope2', 'rope', 1.2, 15.5, 2], ['st1', 'sticks', 5.6, 3.8, 2], ['st2', 'sticks', 11.2, 2.2, 2], ['st3', 'sticks', 25.5, 20.6, 2], ['st4', 'sticks', 13.0, 14.3, 2],
    ['ball', 'ball', 17.6, 3.0, 2],
    ['b1', 'book', 4.6, 8.6, 3, 'school'], ['b2', 'book', 18.6, 10.7, 3, 'school'], ['b3', 'book', 11.4, 17.2, 3, 'school'], ['b4', 'book', 25.0, 17.4, 3, 'school'],
    ['b5', 'book', 20.6, 8.4, 3, 'school'], ['mk', 'marker', 24.9, 8.4, 3, 'school'], ['u1', 'bulb', 17.9, 8.5, 3, 'school'], ['u2', 'bulb', 4.6, 16.9, 3, 'school'],
    ['u3', 'bulb', 25.1, 15.2, 3, 'school'], ['s1', 'ball', 10.3, 6.0, 3, 'school'], ['s2', 'ball', 12.7, 8.6, 3, 'school'], ['s3', 'ball', 24.9, 11.3, 3, 'school'],
    ['s4', 'ball', 18.7, 17.2, 3, 'school'], ['pt', 'paint', 4.6, 11.4, 3, 'school'], ['pp', 'paper', 14.4, 6.0, 3, 'school'],
    ['q1', 'plank', 1.3, 12.0, 4, 'school'], ['q2', 'plank', 28.0, 24.2, 4, 'school'], ['r1', 'rope', 1.5, 26.0, 4, 'school'], ['r2', 'rope', 27.8, 16.8, 4, 'school'],
    ['e1', 'seeds', 11.6, 21.0, 4, 'school'], ['e2', 'seeds', 26.0, 26.3, 4, 'school'], ['e3', 'seeds', 2.2, 30.6, 4, 'school'], ['e4', 'seeds', 8.0, 1.6, 4, 'school'],
    ['wc', 'can', 19.0, 15.2, 4, 'school'], ['g1', 'page', 5.0, 27.3, 4, 'school'], ['g2', 'page', 26.8, 1.5, 4, 'school'], ['g3', 'page', 1.2, 5.0, 4, 'school'],
    ['g4', 'page', 20.5, 30.2, 4, 'school'], ['g5', 'page', 27.0, 31.4, 4, 'school'],
    ['m5f1', 'fuse', 2.8, 5.8, 5, 'mall'], ['m5f2', 'fuse', 25.2, 12.8, 5, 'mall'], ['m5f3', 'fuse', 12.8, 5.8, 5, 'mall'], ['m5pi', 'pipe', 2.8, 11.6, 5, 'mall'],
    ['m5ta', 'tape', 5.8, 17.8, 5, 'mall'], ['m5mi', 'milk', 26.8, 5.8, 5, 'mall'], ['m5br', 'bread', 19.4, 17.8, 5, 'mall'], ['m5ch', 'cheese', 19.0, 5.8, 5, 'mall'],
    ['m5bn', 'banana', 6.8, 5.8, 5, 'mall'], ['m5w', 'water', 9.4, 17.4, 5, 'mall'], ['m5j', 'juice', 27.2, 9.2, 5, 'mall'],
    ['m6l1', 'balloon', 2.6, 10.0, 6, 'mall'], ['m6l2', 'balloon', 26.4, 17.8, 6, 'mall'], ['m6l3', 'balloon', 5.0, 29.8, 6, 'mall'], ['m6l4', 'balloon', 24.8, 29.8, 6, 'mall'],
    ['m6l5', 'balloon', 24.2, 37.0, 6, 'mall'], ['m6rb', 'ribbon', 3.0, 5.8, 6, 'mall'], ['m6sc', 'scissors', 5.8, 17.8, 6, 'mall'], ['m6wc', 'can', 4.2, 32.8, 6, 'mall'],
    ['m6w', 'water', 13.2, 29.6, 6, 'mall'], ['m6j', 'juice', 20.0, 17.6, 6, 'mall'],
    ['s7ln', 'lens', 3.0, 12.6, 7, 'sea'], ['s7b1', 'battery', 27.4, 6.0, 7, 'sea'], ['s7b2', 'battery', 11.0, 3.0, 7, 'sea'], ['s7f1', 'float', 1.2, 12.6, 7, 'sea'],
    ['s7f2', 'float', 13.6, 13.2, 7, 'sea'], ['s7f3', 'float', 22.6, 13.4, 7, 'sea'], ['s7f4', 'float', 28.4, 12.4, 7, 'sea'], ['s7r1', 'rope', 6.6, 6.2, 7, 'sea'],
    ['s7r2', 'rope', 26.2, 10.4, 7, 'sea'], ['s7k1', 'sticks', 17.0, 13.2, 7, 'sea'], ['s7k2', 'sticks', 8.8, 12.2, 7, 'sea'], ['s7k3', 'sticks', 27.6, 3.0, 7, 'sea'],
    ['s7w', 'water', 14.0, 12.4, 7, 'sea'], ['s7j', 'juice', 2.0, 6.0, 7, 'sea'],
    ['s8h1', 'shell', 4.4, 31.6, 8, 'sea'], ['s8h2', 'shell', 24.6, 30.6, 8, 'sea'], ['s8h3', 'shell', 12.0, 38.2, 8, 'sea'], ['s8h4', 'shell', 18.0, 37.8, 8, 'sea'],
    ['s8h5', 'shell', 22.4, 28.6, 8, 'sea'], ['s8bk', 'bucket', 6.8, 33.2, 8, 'sea'], ['s8t1', 'litter', 8.0, 28.6, 8, 'sea'], ['s8t2', 'litter', 16.4, 28.8, 8, 'sea'],
    ['s8t3', 'litter', 24.2, 33.0, 8, 'sea'], ['s8t4', 'litter', 20.6, 37.6, 8, 'sea'], ['s8t5', 'litter', 13.4, 35.8, 8, 'sea'], ['s8t6', 'litter', 9.4, 38.2, 8, 'sea'],
    ['s8n1', 'lantern', 9.6, 31.2, 8, 'sea'], ['s8n2', 'lantern', 21.4, 31.6, 8, 'sea'], ['s8n3', 'lantern', 16.2, 36.8, 8, 'sea'], ['s8n4', 'lantern', 24.6, 36.4, 8, 'sea'],
    ['s8w', 'water', 12.0, 29.0, 8, 'sea'], ['s8j', 'juice', 19.0, 38.0, 8, 'sea'],
    ['u9b1', 'bone', 11.8, 9.4, 9, 'museum'], ['u9b2', 'bone', 25.6, 13.6, 9, 'museum'], ['u9b3', 'bone', 2.8, 24.6, 9, 'museum'], ['u9b4', 'bone', 26.6, 33.6, 9, 'museum'],
    ['u9p1', 'planet', 26.8, 17.2, 9, 'museum'], ['u9p2', 'planet', 11.6, 24.8, 9, 'museum'], ['u9p3', 'planet', 3.0, 3.4, 9, 'museum'], ['u9p4', 'planet', 26.6, 9.6, 9, 'museum'],
    ['u9a1', 'painting', 3.0, 13.6, 9, 'museum'], ['u9a2', 'painting', 8.6, 17.2, 9, 'museum'], ['u9a3', 'painting', 16.8, 3.4, 9, 'museum'], ['u9a4', 'painting', 2.4, 28.6, 9, 'museum'],
    ['u9w', 'water', 21.0, 34.0, 9, 'museum'], ['u9j', 'juice', 15.0, 22.4, 9, 'museum'],
    ['m1p1', 'plank', 2.4, 26.6, 10, 'bridge'], ['m1p2', 'plank', 27.4, 20.6, 10, 'bridge'], ['m1p3', 'plank', 10.4, 28.6, 10, 'bridge'], ['m1p4', 'plank', 18.6, 16.2, 10, 'bridge'],
    ['m1w', 'water', 26.6, 28.2, 10, 'bridge'], ['m1j', 'juice', 10.8, 20.6, 10, 'bridge'], ['m1a', 'apple', 2.6, 17.4, 10, 'bridge'],
  ].map(([id, item, c, r, lv, map]) => (map ? { id, item, x: c * T, y: r * T, map, only: lv } : { id, item, x: c * T, y: r * T, lv })); // school pickups belong to one level

  /* ---------------- save ---------------- */
  const fresh = () => ({ v: 1, look: null, diff: 'easy', x: 23.5 * T, y: 8.9 * T, face: 'down', energy: 100, bag: { apple: 1 },
    q: { bench: 0, cat: 0, sign: 0, swing: 0, ball: 0, kite: 0, bike: 0, dog: 0, stand: 0, tree: 0, books: 0, board: 0, lights: 0, lunch: 0, balls: 0, banner: 0, frame: 0, garden: 0, goal: 0, race: 0, pet: 0, story: 0,
      fuses: 0, change: 0, clock: 0, lost: 0, pump: 0, list: 0, pizza: 0, seats: 0, measure: 0, plants: 0, balloons: 0, opening: 0,
      lamp: 0, nets: 0, compass: 0, flags: 0, market: 0, gull: 0, pools: 0, castle: 0, treasure: 0, seal: 0, litter: 0, lanterns: 0,
      bones: 0, planets: 0, glyphs: 0, paintings: 0, shop: 0, timeline: 0,
      m1count: 0, m1trail: 0, m1mill: 0, m1boats: 0, m1bridge: 0 }, taken: {}, seen: [], shed: false, catWith: false,
    party: false, apples: {}, intro: false, kiteGot: false, standBuilt: false, dogWith: false, gotPump: false, level: 1, nails2: false, lights: {}, bannerUp: false, okaforMet: false, locker: false, beds: {}, pipWith: false, water: 100, flags: {}, follow: null, canWater: 0,
    name: '', age: 0, stats: { time: 0, days: {}, skills: {}, levels: {}, last: 0 } });
  // players: each has their own hero, puzzle level and save. The roster also keeps the parent PIN.
  const ROSTER_KEY = 'hometown-heroes-players', pkey = (id) => `hometown-heroes-p-${id}`;
  const readJSON = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full: keep playing */ } };
  const roster = (() => {
    const r = readJSON(ROSTER_KEY); if (r && r.v === 1) return r;
    const n = { v: 1, players: [], current: null, pin: null }, old = readJSON(SAVE_KEY);
    if (old && old.v === 1 && old.look) { n.players.push({ id: 'p1', name: 'Player 1' }); n.current = 'p1'; writeJSON(pkey('p1'), { ...old, name: 'Player 1' }); } // the single save of earlier versions
    writeJSON(ROSTER_KEY, n); return n;
  })();
  const saveRoster = () => writeJSON(ROSTER_KEY, roster);
  function loadSave(id) {
    const s = id && readJSON(pkey(id)), f = fresh();
    if (!s || s.v !== 1) return f;
    const m = { ...f, ...s, q: { ...f.q, ...s.q }, stats: { ...f.stats, ...(s.stats || {}) } };
    if (!s.level) m.level = 1;
    return m;
  }
  let S = loadSave(roster.current);
  const started = () => S.intro;
  function save() {
    S.seen = [...seen];
    const ks = Object.keys(S.stats.days).sort(); while (ks.length > 60) delete S.stats.days[ks.shift()];
    if (roster.current) writeJSON(pkey(roster.current), S);
  }
  // progress for the parent dashboard (kept on this device only)
  const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function stat(skill, ok, helped = false) { const k = S.stats.skills[skill] || (S.stats.skills[skill] = { ok: 0, no: 0 }); if (ok) { k.ok++; if (helped) k.help = (k.help || 0) + 1; } else k.no++; }
  // the maths road asks questions for the player's age. Without an age (older saves): from the puzzle level.
  const ageBand = (s = S) => (s.age ? (s.age <= 6 ? '5-6' : s.age <= 8 ? '7-8' : '9-10') : { easy: '5-6', medium: '7-8', hard: '9-10' }[s.diff]);
  const byAge = (o) => o[ageBand()];
  const levelRec = () => S.stats.levels[S.level] || (S.stats.levels[S.level] = { start: Date.now(), time: 0 });
  function tickStats(dt) {
    if (document.hidden || dt > 1) return;
    const st = S.stats, d = dayKey(); st.time += dt; st.days[d] = (st.days[d] || 0) + dt; st.last = Date.now(); levelRec().time += dt;
  }

  /* ---------------- images (SVG rasterised once per scale) ---------------- */
  let R = 2, dpr = 1, zoom = 1, vw = 0, vh = 0;
  const cache = new Map();
  function art(key, make, w, h) {
    let e = cache.get(key);
    if (!e) {
      const s = make().replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * R)}" height="${Math.round(h * R)}" `);
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
      e = { img, w, h }; cache.set(key, e);
    }
    return e;
  }
  const put = (e, x, y, w = e.w, h = e.h) => { if (e.img.complete && e.img.naturalWidth) ctx.drawImage(e.img, x, y, w, h); };
  const lookKey = (l) => JSON.stringify(l);
  function drawPerson(look, x, y, facing = 'down', frame = 0) {
    put(art(`p${lookKey(look)}${facing}${frame}`, () => HH.personSvg(look, { facing, frame }), 54, 68), x - 27, y - 64);
  }

  /* ---------------- the map ---------------- */
  const ground = [];
  for (let r = 0; r < ROWS; r++) ground.push(Array(COLS).fill('g'));
  const setG = (c, r, k) => { if (ground[r] && c >= 0 && c < COLS) ground[r][c] = k; };
  for (let c = 0; c < COLS; c++) { setG(c, 9, 'w'); setG(c, 12, 'w'); setG(c, 10, 'r'); setG(c, 11, 'r'); }
  for (const c of [3, 10, 16, 23]) setG(c, 8, 'p');
  for (let r = 13; r <= 20; r++) setG(9, r, 'p');
  for (let c = 2; c <= 17; c++) setG(c, 17, 'p');
  setG(23, 13, 'p');

  // Maple Street School: building in the middle (walls 'W'), grounds around it for level 4.
  function schoolGrid() {
    const g = []; for (let r = 0; r < 34; r++) g.push(Array(COLS).fill('g'));
    const fill = (c0, r0, c1, r1, k) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = k; };
    fill(3, 3, 26, 18, 'W');
    fill(4, 4, 10, 8, 'c'); fill(12, 4, 18, 8, 'l'); fill(20, 4, 25, 8, 'c'); // classroom, library, art room
    fill(4, 10, 25, 11, 'h'); // hallway
    fill(4, 13, 12, 17, 'y'); fill(14, 13, 16, 17, 'h'); fill(18, 13, 25, 17, 'k'); // hall (gym), entrance, canteen
    for (const c of [7, 15, 22]) g[9][c] = 'h';
    for (const c of [8, 15, 21]) g[12][c] = 'h';
    fill(14, 18, 16, 18, 'd'); fill(14, 19, 16, 27, 'p'); // front doors and the path out
    fill(3, 20, 12, 26, 'a'); fill(1, 28, 28, 31, 'f'); // playground, sports field
    return g;
  }
  function mallGrid() { // Mega Mall: ground floor (rows 1-19), upstairs (24-31), roof garden (32-37); 'v' = nothing
    const g = []; for (let r = 0; r < 38; r++) g.push(Array(COLS).fill('v'));
    const fill = (c0, r0, c1, r1, k) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = k; };
    fill(1, 1, 28, 19, 'W');
    fill(2, 2, 7, 6, 'l'); fill(9, 2, 13, 6, 'k'); fill(15, 2, 19, 6, 'c'); fill(21, 2, 27, 6, 'h'); // toys, ice cream, clocks, grocer
    fill(2, 8, 27, 18, 'm'); fill(18, 13, 27, 18, 'k'); // concourse, food court
    for (const c of [3, 4, 11, 17, 24, 25]) g[7][c] = 'm';
    fill(2, 15, 7, 18, 'W'); fill(2, 16, 6, 18, 'h'); g[15][4] = 'h'; // office
    fill(13, 19, 15, 19, 'm'); fill(0, 20, 29, 21, 'q'); // entrance, pavement
    fill(3, 24, 26, 31, 'W');
    fill(4, 25, 10, 30, 'c'); fill(12, 25, 16, 30, 'm'); fill(18, 25, 25, 30, 'n'); g[28][11] = 'm'; g[28][17] = 'm'; // pizza, corridor, cinema
    fill(13, 31, 15, 31, 'm'); fill(3, 32, 26, 37, 'g'); // roof garden
    return g;
  }
  function seaGrid() { // the seaside: harbour (rows 0-13), the sea ('o'), the island (rows 26-38)
    const g = []; for (let r = 0; r < 40; r++) g.push(Array(COLS).fill('o'));
    const fill = (c0, r0, c1, r1, k) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = k; };
    fill(0, 0, 29, 4, 'g'); fill(0, 5, 29, 10, 'q'); fill(0, 11, 29, 13, 's');
    fill(4, 14, 5, 17, 'b'); fill(13, 14, 15, 15, 'b'); fill(25, 14, 26, 19, 'b'); fill(23, 20, 28, 23, 'R'); // piers, lighthouse rock
    fill(4, 28, 25, 38, 's'); fill(7, 30, 22, 36, 'g'); fill(13, 26, 15, 27, 'b'); // island + jetty
    return g;
  }
  function museumGrid() { // the museum: rooms (rows 1-26), front door 'D' (row 26), the garden in front (rows 27-35)
    const g = []; for (let r = 0; r < 36; r++) g.push(Array(COLS).fill('g'));
    const fill = (c0, r0, c1, r1, k) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = k; };
    fill(1, 1, 28, 26, 'W');
    fill(2, 2, 13, 10, 'k'); fill(16, 2, 27, 10, 'z'); for (const c of [7, 8, 21, 22]) g[11][c] = 'm'; // dinosaurs, space
    fill(2, 12, 27, 14, 'm'); // history hall
    fill(2, 16, 9, 25, 's'); fill(11, 15, 18, 25, 'm'); fill(20, 16, 27, 25, 'h'); for (const c of [5, 6, 23, 24]) g[15][c] = 'm'; // Egypt, entrance hall, gallery
    g[26][14] = 'D'; g[26][15] = 'D';
    fill(13, 27, 16, 35, 'p'); fill(9, 27, 20, 29, 'p');
    return g;
  }
  function bridgeGrid() { // the maths road, M1: a river (rows 11-14) with the number bridge 'B' (columns 14-15)
    const g = []; for (let r = 0; r < 30; r++) g.push(Array(COLS).fill('g'));
    const fill = (c0, r0, c1, r1, k) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) g[r][c] = k; };
    fill(0, 11, 29, 14, 'o'); fill(14, 11, 15, 14, 'B');
    fill(14, 0, 15, 10, 'p'); fill(14, 15, 15, 29, 'p'); fill(16, 24, 28, 25, 'p'); fill(8, 8, 13, 8, 'p');
    fill(2, 20, 9, 23, 'a'); // Tom's timber yard
    return g;
  }
  const grounds = { street: ground, school: schoolGrid(), mall: mallGrid(), sea: seaGrid(), museum: museumGrid(), bridge: bridgeGrid() };

  // Props: placed by the centre of their base (where they touch the ground).
  const KINDS = {
    house: { w: 144, h: 144, base: 138, solid: [-60, -78, 120, 76] },
    shed: { w: 110, h: 110, base: 106, solid: [-45, -64, 90, 62] },
    treeR: { w: 96, h: 112, base: 104, solid: [-8, -12, 16, 12] },
    pine: { w: 72, h: 120, base: 112, solid: [-7, -12, 14, 12] },
    bush: { w: 64, h: 44, base: 40, solid: [-24, -14, 48, 14] },
    flowers: { w: 56, h: 32, base: 30, solid: null },
    fence: { w: 48, h: 48, base: 42, solid: [-24, -24, 48, 20] },
    bench: { w: 96, h: 56, base: 52, solid: [-40, -24, 80, 22] },
    swing: { w: 112, h: 100, base: 96, solid: [-50, -14, 100, 14] },
    lamp: { w: 56, h: 112, base: 108, solid: [-6, -10, 12, 10] },
    stage: { w: 220, h: 150, base: 144, solid: [-102, -48, 204, 44] },
    mailbox: { w: 40, h: 70, base: 66, solid: [-5, -8, 10, 8] },
    workbench: { w: 104, h: 68, base: 64, solid: [-46, -36, 92, 34] },
    treehouse: { w: 140, h: 180, base: 174, solid: [-14, -14, 28, 14] },
    bike: { w: 88, h: 60, base: 56, solid: [-30, -10, 60, 10] },
    lstand: { w: 100, h: 100, base: 96, solid: [-38, -22, 76, 20] },
    desk: { w: 56, h: 56, base: 52, solid: [-24, -16, 48, 14] }, tdesk: { w: 100, h: 64, base: 60, solid: [-46, -22, 92, 20] },
    board: { w: 150, h: 60, base: 60, solid: null }, shelf: { w: 96, h: 84, base: 82, solid: [-44, -14, 88, 12] },
    rtable: { w: 100, h: 60, base: 56, solid: [-44, -26, 88, 24] }, easel: { w: 60, h: 96, base: 92, solid: [-18, -10, 36, 10] },
    paints: { w: 50, h: 32, base: 30, solid: null }, ctable: { w: 128, h: 70, base: 66, solid: [-60, -40, 120, 38] },
    counter: { w: 150, h: 76, base: 72, solid: [-72, -36, 144, 34] }, basket: { w: 70, h: 64, base: 60, solid: [-28, -18, 56, 18] },
    wallbars: { w: 130, h: 70, base: 66, solid: [-60, -12, 120, 12] }, banner: { w: 150, h: 56, base: 56, solid: null },
    sconce: { w: 36, h: 44, base: 44, solid: null }, lockers: { w: 130, h: 54, base: 54, solid: null },
    plant: { w: 44, h: 64, base: 60, solid: [-12, -10, 24, 10] }, doors: { w: 144, h: 60, base: 56, solid: null },
    reception: { w: 80, h: 60, base: 56, solid: [-36, -20, 72, 18] },
    tap: { w: 40, h: 60, base: 57, solid: [-10, -8, 20, 8] }, sign: { w: 100, h: 28, base: 28, solid: null },
    fountain: { w: 130, h: 96, base: 88, solid: [-60, -40, 120, 36] }, fusebox: { w: 50, h: 60, base: 60, solid: null },
    escalator: { w: 90, h: 110, base: 106, solid: [-36, -60, 72, 58] }, lift: { w: 96, h: 80, base: 80, solid: null },
    toyshelf: { w: 96, h: 84, base: 82, solid: [-44, -14, 88, 12] }, freezer: { w: 110, h: 70, base: 66, solid: [-50, -24, 100, 22] },
    clockwall: { w: 100, h: 70, base: 66, solid: [-46, -10, 92, 10] }, fruit: { w: 110, h: 70, base: 66, solid: [-50, -26, 100, 24] },
    oven: { w: 100, h: 90, base: 86, solid: [-44, -30, 88, 28] }, screen: { w: 190, h: 64, base: 64, solid: null },
    seats: { w: 160, h: 48, base: 45, solid: [-76, -22, 152, 20] }, planter: { w: 90, h: 64, base: 60, solid: [-42, -28, 84, 26] },
    arch: { w: 150, h: 110, base: 106, solid: null }, ribbon: { w: 160, h: 80, base: 76, solid: null },
    lighthouse: { w: 120, h: 210, base: 204, solid: [-24, -14, 48, 12] }, stall: { w: 120, h: 96, base: 92, solid: [-56, -30, 112, 28] },
    boat: { w: 150, h: 84, base: 76, solid: null }, ferry: { w: 220, h: 110, base: 100, solid: null }, flagpole: { w: 64, h: 150, base: 146, solid: [-26, -8, 16, 8] },
    crates: { w: 70, h: 64, base: 61, solid: [-32, -30, 64, 28] }, pool: { w: 120, h: 72, base: 68, solid: [-54, -56, 108, 50] },
    umbrella: { w: 90, h: 100, base: 96, solid: [-4, -6, 8, 6] }, castle: { w: 90, h: 70, base: 66, solid: [-40, -26, 80, 24] },
    lantern: { w: 34, h: 70, base: 67, solid: [-4, -4, 8, 4] }, nest: { w: 60, h: 80, base: 77, solid: [-6, -6, 12, 6] },
    bins: { w: 120, h: 70, base: 66, solid: [-54, -34, 108, 32] },
    mdoor: { w: 144, h: 70, base: 70, solid: null }, column: { w: 40, h: 130, base: 126, solid: [-14, -10, 28, 10] },
    dino: { w: 200, h: 130, base: 126, solid: [-90, -34, 180, 30] }, solar: { w: 160, h: 110, base: 104, solid: [-70, -24, 140, 20] },
    tomb: { w: 70, h: 110, base: 106, solid: [-28, -16, 56, 14] }, painting: { w: 70, h: 64, base: 64, solid: [-30, -8, 60, 8] },
    timeline: { w: 180, h: 60, base: 60, solid: null }, vitrine: { w: 70, h: 80, base: 77, solid: [-30, -24, 60, 22] }, kiosk: { w: 110, h: 100, base: 96, solid: [-50, -40, 100, 38] },
    frame: { w: 140, h: 120, base: 114, solid: [-62, -14, 124, 14] }, sandpit: { w: 110, h: 80, base: 74, solid: [-50, -62, 100, 60] },
    bed: { w: 100, h: 64, base: 60, solid: [-46, -46, 92, 44] },
    nbridge: { w: 120, h: 230, base: 230, solid: null, flat: true }, nstone: { w: 48, h: 34, base: 30, solid: null, flat: true },
    planks: { w: 110, h: 70, base: 66, solid: [-50, -30, 100, 28] }, mill: { w: 150, h: 140, base: 134, solid: [-64, -80, 96, 76] }, rowboat: { w: 90, h: 46, base: 40, solid: null }, goal: { w: 150, h: 90, base: 86, solid: null }, cage: { w: 60, h: 56, base: 53, solid: null },
  };
  const props = [];
  const P = (k, cx, by, ex = {}) => { const p = { k, cx, by, ...KINDS[k], ...ex }; props.push(p); return p; };
  const HOUSE_Y = 5 * T + 138;
  P('house', 2 * T + 72, HOUSE_Y, { id: 'patel', colors: {}, broken: () => S.q.bench < 2 });
  P('house', 9 * T + 72, HOUSE_Y, { id: 'rose', colors: { wall: '#e3e6d8', roof: '#7693c2', door: '#5fae5a' }, broken: () => S.q.cat < 2 });
  P('house', 15 * T + 72, HOUSE_Y, { id: 'bakery', colors: { wall: '#f6dcb0', roof: '#e8705c', door: '#c48a55' }, broken: () => S.q.sign < 2 });
  P('house', 22 * T + 72, HOUSE_Y, { id: 'yours', colors: { wall: '#f3ead6', roof: '#5fae5a', door: '#5b8de0' }, broken: () => false });
  const SHED = P('shed', 6 * T + 55, 6 * T + 106);
  const WORKBENCH = P('workbench', 26.6 * T, 8.6 * T);
  for (const c of [2.5, 9.5, 22.5]) P('mailbox', c * T, 8.8 * T);
  for (const c of [6.5, 13.5, 19.5, 28.5]) P('lamp', c * T, 9.85 * T);
  // back gardens
  P('treeR', 8 * T, 180); P('pine', 14.5 * T, 170);
  const KITE_TREE = P('treeR', 20 * T, 190, { kite: true }), TREEHOUSE = P('treehouse', 27.2 * T, 4.4 * T, { lv: 2 });
  P('treeR', 27 * T, 200, { only: 1 }); P('bush', 25 * T, 150, { only: 1 });
  const BIKE = P('bike', 19.4 * T, 12.9 * T, { lv: 2 }), STAND = P('lstand', 19.2 * T, 15.9 * T, { lv: 2 });
  P('bush', 12 * T, 214); P('flowers', 5 * T, 212); P('flowers', 18.5 * T, 222);
  // borders
  for (let x = 30; x < W; x += 80) P('pine', x, 64);
  for (let x = 60; x < W; x += 90) P('pine', x, H - 6);
  for (let y = 190; y < H - 40; y += 105) if (y < 9 * T || y > 13 * T) { P('pine', 22, y); P('pine', W - 22, y); }
  // park
  for (let c = 1; c <= 17; c++) if (c !== 9) P('fence', c * T + 24, 13 * T + 42);
  const TREES = [P('treeR', 2.5 * T, 15.8 * T, { apple: 'a1' }), P('treeR', 15 * T, 20 * T, { apple: 'a2' })];
  const BENCH = P('bench', 5 * T, 18.6 * T);
  const SWING = P('swing', 11.6 * T, 15.6 * T);
  P('bush', 6.5 * T, 14.8 * T); P('bush', 16.6 * T, 18.4 * T); P('flowers', 12 * T, 19.6 * T); P('flowers', 7 * T, 20.6 * T); P('flowers', 3.4 * T, 16.6 * T);
  // stage corner
  P('stage', 23.5 * T, 16.8 * T); P('treeR', 28.2 * T, 14.6 * T); P('bush', 20 * T, 20.6 * T); P('flowers', 27 * T, 16.4 * T);

  // school furniture
  const SP = (k, c, r, ex = {}) => P(k, c * T, r * T, { map: 'school', ...ex });
  const BOARD = SP('board', 7.5, 4.0); SP('tdesk', 9.5, 5.3); SP('plant', 4.5, 4.9);
  for (const [c, r] of [[5.2, 6.8], [9.6, 6.8], [5.2, 8.3], [9.6, 8.3]]) SP('desk', c, r);
  SP('shelf', 13.2, 4.8); const SHELF = SP('shelf', 15.5, 4.8, { quest: true }); SP('shelf', 17.8, 4.8); SP('rtable', 17.4, 7.4);
  const CRAFT3 = SP('workbench', 23.2, 7.6); SP('easel', 21.0, 5.6); SP('paints', 24.6, 5.0);
  const SCONCES = [5.5, 12.5, 19.5].map((c, i) => SP('sconce', c, 10, { id: `lamp${i + 1}` }));
  SP('lockers', 10, 10); SP('lockers', 17.5, 10); SP('lockers', 24.4, 10);
  SP('wallbars', 5.6, 13.45); const BANNER = SP('banner', 10.6, 13.05); const BASKET = SP('basket', 11.6, 14.3);
  SP('reception', 15.9, 14.4); SP('plant', 16.5, 17.5); const DOORS = SP('doors', 15.5, 18.95);
  // outside (level 4 plays there; seen from the windows in level 3)
  const FRAME = SP('frame', 6.5, 23.3); SP('sandpit', 4.8, 25.7);
  const BEDS = [[19.8, 22.0], [23.3, 22.0], [19.8, 25.1], [23.3, 25.1]].map(([c, r], i) => SP('bed', c, r, { id: `bed${i}` }));
  const GOAL = SP('goal', 22.5, 28.85); const CAGE = SP('cage', 7.4, 8.45);
  for (let x = 30; x < W; x += 80) { SP('pine', x / T, 1.35); SP('pine', x / T, 33.9); }
  for (let r = 4; r < 33; r += 2.3) { SP('pine', 0.45, r); SP('pine', 29.55, r); }
  SP('treeR', 1.9, 19.6); SP('treeR', 27.6, 19.4); SP('bush', 26.9, 26.6); SP('bush', 17.6, 26.8); SP('flowers', 18.0, 20.6); SP('flowers', 13.2, 20.6);
  const RACE = [[8.0, 29.0], [3.5, 30.9], [11.0, 31.3], [19.5, 31.3], [26.0, 30.2]];
  const PIP_START = { x: 23.0 * T, y: 1.9 * T };
  const STORY = [['First, dark clouds rolled over Maple Street.', 'Dark clouds rolled over Maple Street.'],
    ['Then the wind blew and the rain poured down.', 'The wind blew and the rain poured down.'],
    ['Next, the children woke up to a big mess.', 'In the morning, the street was a big mess.'],
    ['After that, everyone worked together to fix it.', 'Everyone worked together to fix it.'],
    ['In the end, they had the best party ever!', 'They had the best party ever!']];
  const COUNTER = SP('counter', 23.6, 14.0); SP('ctable', 19.8, 16.6); SP('ctable', 23.4, 16.7); SP('plant', 18.5, 13.6);

  // water to drink on Maple Street and at school
  P('tap', 21.0 * T, 8.45 * T); SP('tap', 13.9, 10.0); SP('tap', 26.4, 23.4);
  // Mega Mall
  const MP = (k, c, r, ex = {}) => P(k, c * T, r * T, { map: 'mall', ...ex });
  MP('sign', 6.3, 7.7, { text: 'TOYS', color: '#e8705c' }); MP('sign', 9.6, 7.7, { text: 'ICE CREAM', color: '#ef8fb5' });
  MP('sign', 15.8, 7.7, { text: 'CLOCKS', color: '#9b6fd0' }); MP('sign', 22.4, 7.7, { text: 'GROCER', color: '#5fae5a' });
  MP('toyshelf', 6.2, 3.9); MP('freezer', 11.5, 4.4); MP('clockwall', 16.4, 3.9); MP('fruit', 22.8, 4.2); MP('fruit', 26.0, 4.2);
  const FOUNTAIN = MP('fountain', 12.5, 12.2); MP('lift', 19.5, 7.95); MP('escalator', 26.6, 11.4); MP('fusebox', 2.8, 15.95);
  MP('bench', 6.0, 11.6); MP('bench', 18.0, 11.2); MP('plant', 2.6, 8.9); MP('plant', 27.4, 8.6); MP('reception', 10.0, 16.9);
  MP('counter', 22.8, 13.9); MP('ctable', 20.6, 16.0); MP('ctable', 24.6, 16.0); MP('tap', 27.0, 14.2);
  MP('lift', 14.5, 24.95); MP('oven', 6.0, 26.6); MP('ctable', 8.0, 29.2); MP('shelf', 12.9, 29.9); MP('rtable', 15.2, 29.8);
  MP('screen', 21.9, 25.6); for (const r of [27.6, 29.0, 30.4]) MP('seats', 21.9, r);
  MP('tap', 11.0, 32.8); MP('arch', 14.5, 34.2); MP('ribbon', 14.5, 36.9); MP('flowers', 4.6, 34.9); MP('flowers', 24.6, 34.9);
  [[6.0, 33.4], [6.0, 36.4], [23.0, 33.4], [23.0, 36.4]].forEach(([c, r], i) => MP('planter', c, r, { flag: `plants${i}` }));
  // the seaside
  const SEA = (k, c, r, ex = {}) => P(k, c * T, r * T, { map: 'sea', ...ex });
  for (let x = 30; x < W; x += 80) SEA('pine', x / T, 1.2);
  SEA('house', 3.5, 4.85, { id: 'c1', colors: { wall: '#f3ead6', roof: '#5b8de0', door: '#e8705c' }, broken: () => false });
  SEA('house', 9.0, 4.85, { id: 'c2', colors: { wall: '#f6dcb0', roof: '#4bb3b0', door: '#5b8de0' }, broken: () => false });
  SEA('house', 26.0, 4.85, { id: 'c3', colors: { wall: '#e3e6d8', roof: '#e8705c', door: '#5fae5a' }, broken: () => false });
  SEA('house', 19.5, 7.9, { id: 'hut', colors: { wall: '#fff8e6', roof: '#3d4a7a', door: '#e8705c' }, broken: () => false });
  SEA('stall', 8.0, 7.6); SEA('kiosk', 23.6, 7.6); SEA('flagpole', 16.8, 10.6); SEA('workbench', 12.0, 8.0); SEA('tap', 16.0, 6.4);
  SEA('crates', 6.0, 10.4); SEA('crates', 21.6, 10.4); SEA('umbrella', 10.5, 12.6); SEA('umbrella', 20.5, 12.8); SEA('nest', 2.0, 10.9);
  SEA('boat', 7.6, 17.2); SEA('ferry', 14.5, 18.0); SEA('ferry', 14.5, 25.8); SEA('lighthouse', 25.5, 21.6);
  SEA('pool', 5.6, 29.4); SEA('pool', 22.8, 37.9); SEA('castle', 21.6, 29.6); SEA('stage', 14.5, 32.6); SEA('bins', 5.6, 34.8); SEA('kiosk', 20.6, 35.2);
  SEA('tap', 19.6, 30.8); SEA('umbrella', 9.0, 29.0); SEA('treeR', 8.6, 32.0); SEA('treeR', 12.0, 36.8);
  [[11.6, 32.8], [17.4, 32.8], [11.6, 30.4], [17.4, 30.4]].forEach(([c, r], i) => SEA('lantern', c, r, { flag: `lanterns${i}` }));

  // the museum
  const MU = (k, c, r, ex = {}) => P(k, c * T, r * T, { map: 'museum', ...ex });
  MU('mdoor', 15.0, 27.0); MU('column', 12.4, 27.7); MU('column', 17.6, 27.7); MU('sign', 15.0, 25.6, { text: 'MUSEUM', color: '#3d6f7a' });
  MU('treeR', 4.0, 30.5); MU('treeR', 25.6, 30.5); MU('treeR', 5.0, 34.6); MU('treeR', 24.6, 34.6); MU('bench', 9.0, 32.2); MU('bench', 21.0, 32.2);
  MU('tap', 18.8, 30.6); MU('flowers', 11.0, 34.0); MU('flowers', 19.4, 34.4); MU('bush', 2.0, 32.0); MU('bush', 27.8, 32.0);
  MU('dino', 7.8, 7.0); MU('vitrine', 3.4, 4.2); MU('vitrine', 12.4, 4.2);
  MU('solar', 21.8, 6.6); MU('plant', 26.8, 3.0);
  MU('timeline', 14.5, 12.0); MU('bench', 20.0, 13.8);
  MU('tomb', 5.5, 19.2); MU('vitrine', 8.4, 23.6);
  MU('counter', 16.6, 18.6); MU('shelf', 17.8, 23.9); MU('ctable', 12.8, 22.4); MU('plant', 11.6, 16.4);
  [[21.6, 19.4], [26.0, 19.4], [21.6, 23.8], [26.0, 23.8]].forEach(([c, r], i) => MU('painting', c, r, { flag: `paint${i}`, n: i }));
  // the maths road, M1: the number bridge (flat props lie on the ground, under everything else)
  const BR = (k, c, r, ex = {}) => P(k, c * T, r * T, { map: 'bridge', ...ex });
  BR('nbridge', 15.0, 15.3); BR('rowboat', 5.0, 13.4); BR('rowboat', 9.0, 12.7); BR('rowboat', 25.0, 12.4);
  BR('planks', 4.2, 21.8); BR('planks', 7.8, 22.9); BR('mill', 24.6, 17.9);
  for (let i = 0; i < 8; i++) BR('nstone', 17.4 + i * 1.5, 25.2, { i, gap: i === 2 || i === 5 });
  BR('tap', 12.6, 26.6); BR('bench', 19.2, 28.4); BR('sign', 17.4, 28.9, { text: 'MATHS ROAD', color: '#7a5fc0' }); BR('sign', 17.2, 2.4, { text: 'TIMES TOWER', color: '#7a5fc0' });
  BR('house', 6.2, 7.8, { id: 'nell', colors: { wall: '#f4e3c3', roof: '#7a5fc0', door: '#7d5a3c' }, broken: () => false }); BR('bench', 11.0, 9.6);
  [1.2, 3.6, 6.0, 9.0, 11.6, 19.6, 22.4, 25.2, 28.0].forEach((c, i) => BR('pine', c, 2.0 + (i % 2) * 0.5));
  [[26.4, 6.8], [27.6, 9.8], [2.0, 10.2], [21.4, 9.9], [2.0, 28.4], [27.8, 23.0], [10.8, 18.6], [27.6, 17.6]].forEach(([c, r]) => BR('treeR', c, r));
  [[12.2, 16.0], [18.2, 21.2], [1.4, 19.4], [12.2, 4.6], [23.0, 3.6]].forEach(([c, r]) => BR('bush', c, r));
  [[20.6, 20.4], [8.8, 26.0], [19.8, 5.0], [9.6, 3.6], [24.4, 21.6]].forEach(([c, r]) => BR('flowers', c, r));

  const PROP_ART = {
    house: (p) => { const b = p.broken(); return [`house${p.id}${b}`, () => HH.house({ ...p.colors, broken: b })]; },
    shed: () => [`shed${S.shed}`, () => HH.shed(!S.shed)],
    treeR: () => ['treeR', HH.treeRound], pine: () => ['pine', HH.treePine], bush: () => ['bush', HH.bush], flowers: () => ['flowers', HH.flowers],
    fence: () => ['fence', () => HH.fence(false)], bench: () => [`bench${S.q.bench}`, () => HH.bench(S.q.bench < 2)],
    swing: () => [`swing${S.q.swing}`, () => HH.swing(S.q.swing < 2)], lamp: () => [`lamp${S.party}`, () => HH.lamp(S.party)],
    stage: (p) => { const ok = S.party || p.map === "sea"; return [`stage${ok}`, () => HH.stage(ok)]; }, mailbox: () => ['mailbox', HH.mailbox], workbench: () => ['workbench', HH.workbench], treehouse: () => [`th${S.q.tree}`, () => HH.treehouse(S.q.tree < 2)],
    bike: () => [`bike${S.q.bike}`, () => HH.bike(S.q.bike < 2)], lstand: () => [`ls${S.standBuilt}`, () => HH.lemonadeStand(!S.standBuilt)],
    desk: () => ['desk', HH.desk], tdesk: () => ['tdesk', HH.teacherDesk], board: () => [`board${S.q.board}`, () => HH.whiteboard(S.q.board === 2)],
    shelf: (p) => { const full = !p.quest || S.q.books === 2; return [`shelf${full}`, () => HH.bookshelf(full)]; },
    rtable: () => ['rtable', HH.readingTable], easel: () => ['easel', HH.easel], paints: () => ['paints', HH.paints], ctable: () => ['ctable', HH.canteenTable],
    counter: () => ['counter', HH.counter], basket: () => [`basket${S.q.balls}`, () => HH.ballBasket(S.q.balls === 2)], wallbars: () => ['wallbars', HH.wallBars],
    banner: () => [`banner${S.bannerUp}`, () => HH.banner(S.bannerUp)], sconce: (p) => { const on = !!S.lights[p.id]; return [`sconce${on}`, () => HH.sconce(on)]; },
    lockers: () => ['lockers', HH.lockers], plant: () => ['plant', HH.plant], reception: () => ['reception', HH.reception],
    frame: () => [`frame${S.q.frame}`, () => HH.climbingFrame(S.q.frame < 2)], sandpit: () => ['sandpit', HH.sandpit],
    bed: (p) => { const g = !!S.beds[p.id]; return [`bed${g}`, () => HH.vegBed(g)]; }, goal: () => [`goal${S.q.goal}`, () => HH.goal(S.q.goal < 2)],
    cage: () => [`cage${S.q.pet}`, () => HH.cage(S.q.pet === 2)],
    mdoor: () => { const o = !!S.flags.door9; return [`mdoor${o}`, () => HH.museumDoor(o)]; }, column: () => ['column', HH.column],
    dino: () => { const d = S.q.bones === 2; return [`dino${d}`, () => HH.dinoSkeleton(d)]; }, solar: () => { const d = S.q.planets === 2; return [`solar${d}`, () => HH.solarSystem(d)]; },
    tomb: () => { const o = S.q.glyphs === 2; return [`tomb${o}`, () => HH.tomb(o)]; }, painting: (p) => { const h = !!S.flags[p.flag]; return [`painting${h}${p.n}`, () => HH.painting(h, p.n)]; },
    timeline: () => ['timeline', HH.timeline], vitrine: () => ['vitrine', HH.vitrine],
    nbridge: () => { const f = !!S.flags.bridge10; return [`nbridge${f}`, () => HH.numberBridge(f)]; }, planks: () => ['planks', HH.plankStack], rowboat: () => ['rowboat', HH.rowBoat],
    nstone: (p) => { const n = p.gap && S.q.m1trail < 2 ? null : (p.i + 1) * byAge({ '5-6': 1, '7-8': 10, '9-10': 100 }); return [`nstone${n}`, () => HH.numberStone(n)]; },
    mill: () => { const t = S.q.m1mill === 2; return [`mill${t}`, () => HH.watermill(t)]; },
    tap: () => ['tap', HH.waterTap], sign: (p) => [`sign${p.text}`, () => HH.shopSign(p.text, p.color)],
    fountain: () => [`fountain${S.q.pump}`, () => HH.fountain(S.q.pump === 2 || S.level >= 6)], fusebox: () => [`fuse${S.q.fuses}`, () => HH.fuseBox(S.q.fuses === 2 || S.level >= 6)],
    escalator: () => ['escalator', HH.escalator], lift: () => [`lift${S.level >= 6}`, () => HH.lift(S.level >= 6)], toyshelf: () => ['toyshelf', HH.toyShelf],
    freezer: () => ['freezer', HH.freezer], clockwall: () => ['clockwall', HH.clockWall], fruit: () => ['fruit', HH.fruitStand], oven: () => ['oven', HH.pizzaOven],
    screen: () => ['screen', HH.cinemaScreen], seats: () => ['seats', HH.cinemaSeats],
    planter: (p) => { const ok = !!S.flags[p.flag]; return [`planter${ok}`, () => HH.planter(ok)]; },
    arch: () => { const n = S.q.balloons === 2 ? 5 : 0; return [`arch${n}`, () => HH.balloonArch(n)]; },
    ribbon: () => { const cut = S.party && S.level === 6; return [`ribbon${cut}`, () => HH.ribbon(cut)]; },
    lighthouse: () => { const lit = S.q.lamp === 2; return [`lh${lit}`, () => HH.lighthouse(lit)]; }, stall: () => ['stall', HH.fishStall],
    boat: () => { const t = S.q.nets < 2; return [`boat${t}`, () => HH.boat(t)]; }, ferry: () => ['ferry', HH.ferry],
    flagpole: () => { const up = S.q.flags === 2; return [`flag${up}`, () => HH.flagpole(up)]; }, crates: () => ['crates', HH.crates],
    pool: () => ['pool', HH.rockPool], umbrella: () => ['umbrella', HH.umbrella], castle: () => [`castle${S.q.castle}`, () => HH.sandcastle(S.q.castle === 2)],
    lantern: (p) => { const lit = !!S.flags[p.flag]; return [`lantern${lit}`, () => HH.lantern(lit)]; },
    nest: () => { const h = !S.flags.hatGot && S.q.gull < 2; return [`nest${h}`, () => HH.nest(h)]; }, bins: () => ['bins', HH.recycleBins], kiosk: () => ['kiosk', HH.kiosk],
    doors: () => { const locked = S.level < 4; return [`doors${locked}`, () => HH.schoolDoors(locked)]; },
  };

  const solids = props.filter((p) => p.solid).map((p) => ({ p, r: [p.cx + p.solid[0], p.by + p.solid[1], p.solid[2], p.solid[3]] }));
  function blocked(x, y) {
    if (x < 12 || x > W - 12 || y < 24 || y > H - 4) return true;
    const a = [x - 8, y - 6, 16, 6], grid = grounds[curMap()];
    const wall = (px, py) => { const k = grid[Math.floor(py / T)] && grid[Math.floor(py / T)][Math.floor(px / T)]; return k === 'W' || k === 'v' || k === 'o' || (k === 'd' && S.level < 4) || (k === 'D' && !S.flags.door9) || (k === 'B' && !S.flags.bridge10); };
    if (wall(a[0], a[1]) || wall(a[0] + a[2], a[1]) || wall(a[0], a[1] + a[3]) || wall(a[0] + a[2], a[1] + a[3])) return true;
    return solids.some(({ p, r: s }) => onLevel(p) && a[0] < s[0] + s[2] && a[0] + a[2] > s[0] && a[1] < s[1] + s[3] && a[1] + a[3] > s[1]);
  }

  /* ---------------- ground + fog layers ---------------- */
  let groundCs = {};
  function buildGround(mk) {
    const RG = Math.min(2, R), grid = grounds[mk];
    const gc = document.createElement('canvas'); gc.width = W * RG; gc.height = H * RG;
    const g = gc.getContext('2d'); g.scale(RG, RG);
    let seed = 7; const rr = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const COL = { g: '#b9d68c', p: '#ecd9a9', w: '#d8d2c6', r: '#6d6a66', c: '#dcb284', l: '#a9bfe0', h: '#ece4d0', d: '#ece4d0', y: '#eccb8f', k: '#d4e6dd', W: '#f1e6cd', a: '#cfc8bd', f: '#a9d27c', m: '#efe9dc', v: '#5d5873', n: '#8c3b4a', o: '#5aa6d6', s: '#f1dca0', b: '#c49a6a', q: '#d6cfc2', R: '#a3a7ab', z: '#2f3b63', D: '#efe9dc', B: '#5aa6d6' };
    const line = (x1, y1, x2, y2, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const k = grid[r][c], x = c * T, y = r * T;
      g.fillStyle = COL[k]; g.fillRect(x, y, T + 0.5, T + 0.5);
      if (k === 'g') {
        g.strokeStyle = '#8fb366'; g.lineWidth = 1.6; g.lineCap = 'round';
        for (let i = 0; i < 2; i++) { const tx = x + 6 + rr() * 34, ty = y + 10 + rr() * 32; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + 2, ty - 5); g.lineTo(tx + 4, ty); g.stroke(); }
      } else if (k === 'p') {
        g.fillStyle = '#c9b07c'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 6 + rr() * 36, y + 6 + rr() * 36, 1.5, 0, 7); g.fill(); }
      } else if (k === 'w') line(x + T, y, x + T, y + T, '#b9b1a3', 2);
      else if (k === 'c') for (let i = 12; i < T; i += 12) line(x, y + i, x + T, y + i, '#c49a6a', 1);
      else if (k === 'y') for (let i = 16; i <= T; i += 16) line(x + i, y, x + i, y + T, '#d9b679', 1);
      else if (k === 'l') { g.fillStyle = '#98afd6'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + 6 + rr() * 36, y + 6 + rr() * 36, 1.4, 0, 7); g.fill(); } }
      else if (k === 'h' || k === 'd') { if ((r + c) % 2) { g.fillStyle = '#e3d8bf'; g.fillRect(x, y, T, T); } }
      else if (k === 'm') { line(x, y, x + T, y, '#ddd3c0', 1); line(x, y, x, y + T, '#ddd3c0', 1); line(x + 24, y, x + 24, y + T, '#e6dfcf', 1); line(x, y + 24, x + T, y + 24, '#e6dfcf', 1); }
      else if (k === 'z') { g.fillStyle = '#e9ecf2'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 4 + rr() * 40, y + 4 + rr() * 40, 1.2, 0, 7); g.fill(); } }
      else if (k === 'n') { g.fillStyle = '#7a3240'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 6 + rr() * 36, y + 6 + rr() * 36, 1.5, 0, 7); g.fill(); } }
      else if (k === 'o' || k === 'B') { g.strokeStyle = '#8cc6ea'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { const wx = x + 4 + rr() * 30, wy = y + 8 + rr() * 30; g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo(wx + 6, wy - 5, wx + 12, wy); g.stroke(); } }
      else if (k === 's') { g.fillStyle = '#dcc27e'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + 4 + rr() * 40, y + 4 + rr() * 40, 1.3, 0, 7); g.fill(); } }
      else if (k === 'b') { for (let i = 0; i <= T; i += 12) line(x, y + i, x + T, y + i, '#9a7048', 1.5); }
      else if (k === 'q') { line(x, y + 24, x + T, y + 24, '#bdb4a4', 1.5); line(x + (r % 2 ? 12 : 36), y, x + (r % 2 ? 12 : 36), y + 24, '#bdb4a4', 1.5); line(x + (r % 2 ? 36 : 12), y + 24, x + (r % 2 ? 36 : 12), y + T, '#bdb4a4', 1.5); }
      else if (k === 'R') { g.fillStyle = '#8f9499'; g.beginPath(); g.arc(x + 14 + rr() * 20, y + 14 + rr() * 20, 7, 0, 7); g.fill(); }
      else if (k === 'a') { g.fillStyle = '#bdb5a8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x + 6 + rr() * 36, y + 6 + rr() * 36, 1.3, 0, 7); g.fill(); } }
      else if (k === 'f') { if (c % 2) { g.fillStyle = '#9dc970'; g.fillRect(x, y, T + 0.5, T + 0.5); } }
      else if (k === 'k') { g.fillStyle = '#c3d9cf'; g.fillRect(x, y, 24, 24); g.fillRect(x + 24, y + 24, 24, 24); }
    }
    if (mk === 'street') {
      g.fillStyle = '#f2e6c4'; for (let x = 8; x < W; x += 48) g.fillRect(x, 11 * T - 2, 24, 4);
      line(0, 10 * T, W, 10 * T, INK, 2.4); line(0, 12 * T, W, 12 * T, INK, 2.4);
    } else {
      if (mk === 'school') {
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(4.3 * T, 13.3 * T, 8.4 * T, 4.4 * T); // hall court lines
      line(8.5 * T, 13.3 * T, 8.5 * T, 17.7 * T, '#fff', 3); g.beginPath(); g.arc(8.5 * T, 15.5 * T, 34, 0, 7); g.stroke();
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.strokeRect(1.4 * T, 28.3 * T, 27.2 * T, 3.5 * T); // sports field
      line(15 * T, 28.3 * T, 15 * T, 31.8 * T, '#fff', 3); g.beginPath(); g.arc(15 * T, 30.05 * T, 40, 0, 7); g.stroke();
      g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(3 * T, 20 * T, 10 * T, 7 * T);
      const hop = [[9.6, 20.6], [9.6, 21.4], [9.2, 22.2], [10.0, 22.2], [9.6, 23.0], [9.2, 23.8], [10.0, 23.8], [9.6, 24.6]]; // hopscotch
      g.font = '900 16px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      hop.forEach(([hc, hr], i) => { g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.strokeRect(hc * T, hr * T, 0.8 * T, 0.8 * T); g.fillStyle = ['#e8705c', '#5b8de0', '#f2c14e', '#5fae5a'][i % 4]; g.fillText(String(i + 1), (hc + 0.4) * T, (hr + 0.42) * T); });
      }
      if (mk === 'sea' || mk === 'bridge') for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { // white foam along the shore
        if (grid[r][c] !== 'o') continue;
        const x = c * T, y = r * T, land = (cc, rr2) => grid[rr2] && grid[rr2][cc] && grid[rr2][cc] !== 'o' && grid[rr2][cc] !== 'B';
        if (land(c, r - 1)) line(x, y + 3, x + T, y + 3, '#eef8ff', 4);
        if (land(c, r + 1)) line(x, y + T - 3, x + T, y + T - 3, '#eef8ff', 4);
        if (land(c - 1, r)) line(x + 3, y, x + 3, y + T, '#eef8ff', 4);
        if (land(c + 1, r)) line(x + T - 3, y, x + T - 3, y + T, '#eef8ff', 4);
      }
      // walls: light top, darker front face where a floor is below, ink edges
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (grid[r][c] !== 'W') continue;
        const x = c * T, y = r * T, at = (cc, rr2) => (grid[rr2] ? grid[rr2][cc] : 'W');
        if (at(c, r + 1) !== 'W') { g.fillStyle = '#c49b6c'; g.fillRect(x, y + T - 16, T + 0.5, 16); line(x, y + T - 16, x + T, y + T - 16, INK, 1.4); line(x, y + T, x + T, y + T, INK, 2.4); }
        if (at(c - 1, r) !== 'W') line(x, y, x, y + T, INK, 2.4);
        if (at(c + 1, r) !== 'W') line(x + T, y, x + T, y + T, INK, 2.4);
        if (at(c, r - 1) !== 'W') line(x, y, x + T, y, INK, 2.4);
      }
    }
    return gc;
  }
  const FS = 8, fogC = document.createElement('canvas'); fogC.width = COLS * FS; fogC.height = ROWS * FS;
  const fx = fogC.getContext('2d');
  const seen = new Set();
  function fogReset() {
    fx.globalCompositeOperation = 'source-over'; fx.fillStyle = '#efe4cc'; fx.fillRect(0, 0, fogC.width, fogC.height);
    fx.strokeStyle = 'rgba(170,140,95,.35)'; fx.lineWidth = 1;
    for (let i = -fogC.height; i < fogC.width; i += 5) { fx.beginPath(); fx.moveTo(i, 0); fx.lineTo(i + fogC.height, fogC.height); fx.stroke(); }
  }
  function carve(c, r) {
    const x = (c + 0.5) * FS, y = (r + 0.5) * FS, rad = 3.6 * FS;
    fx.globalCompositeOperation = 'destination-out';
    const g = fx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    fx.fillStyle = g; fx.beginPath(); fx.arc(x, y, rad, 0, 7); fx.fill();
  }
  function reveal() {
    const c = Math.floor(S.x / T), r = Math.floor((S.y - 20) / T), k = r * COLS + c;
    if (!seen.has(k)) { seen.add(k); carve(c, r); }
  }
  function setMapSize() { ROWS = MAP_ROWS[curMap()]; H = ROWS * T; if (fogC.height !== ROWS * FS) fogC.height = ROWS * FS; }
  function loadFog() { setMapSize(); fogReset(); seen.clear(); for (const k of S.seen || []) { seen.add(k); carve(k % COLS, Math.floor(k / COLS)); } reveal(); }

  /* ---------------- sound ---------------- */
  let ac = null;
  function tone(f, d = 0.12, type = 'triangle', v = 0.14, when = 0) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + when;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
    } catch { /* no audio */ }
  }
  const sfx = {
    tap: () => tone(520, 0.05, 'sine', 0.07), pick: () => { tone(660, 0.08); tone(990, 0.1, 'triangle', 0.12, 0.07); },
    ok: () => [523, 659, 784].forEach((f, i) => tone(f, 0.15, 'triangle', 0.13, i * 0.08)),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.15, i * 0.12)),
    no: () => tone(220, 0.18, 'sine', 0.12), eat: () => { tone(300, 0.06, 'square', 0.05); tone(360, 0.06, 'square', 0.05, 0.1); },
  };
  function speak(word) {
    try { const u = new SpeechSynthesisUtterance(word); u.lang = 'en-GB'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { /* no speech */ }
  }

  /* ---------------- HUD ---------------- */
  let toastTimer = 0;
  function toast(text, ms = 2600) { const t = $('toast'); t.textContent = text; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, ms); }
  const floats = [];
  const float = (text, x = S.x, y = S.y - 70) => floats.push({ text, x, y, life: 1.4 });
  const iconSvg = (name) => HH.icon(ITEMS[name] ? ITEMS[name].icon : name);
  const has = (item, n = 1) => (S.bag[item] || 0) >= n;
  function addItem(item, n = 1) {
    if (!S.bag[item] && Object.keys(S.bag).length >= BAG) { toast('Your bag is full!'); return false; }
    S.bag[item] = (S.bag[item] || 0) + n; renderHUD(); return true;
  }
  function useItem(item, n = 1) { S.bag[item] -= n; if (S.bag[item] <= 0) delete S.bag[item]; renderHUD(); }
  const lvQuests = () => LEVELS[S.level].quests;
  const doneCount = () => lvQuests().filter((k) => S.q[k] === 2).length;
  const QN = () => lvQuests().length, BAG = 12;
  const allDone = () => doneCount() === QN();
  function renderHUD() {
    const names = Object.keys(S.bag);
    $('bag').innerHTML = Array.from({ length: BAG }, (_, i) => {
      const n = names[i];
      if (!n) return '<div class="slot empty"></div>';
      return `<button class="slot${ITEMS[n].drink ? ' drink' : ITEMS[n].food ? ' food' : ''}" data-item="${n}" aria-label="${ITEMS[n].name}">${iconSvg(n)}${S.bag[n] > 1 ? `<b>${S.bag[n]}</b>` : ''}</button>`;
    }).join('');
    $('questCount').textContent = `${doneCount()}/${QN()}`;
    renderEnergy();
  }
  function renderEnergy() {
    $('energyFill').style.width = `${Math.round(S.energy)}%`;
    $('energy').classList.toggle('low', S.energy < 20);
    $('waterFill').style.width = `${Math.round(S.water)}%`;
    $('water').classList.toggle('low', S.water < 20);
  }
  $('bag').addEventListener('click', (e) => {
    const b = e.target.closest('[data-item]'); if (!b) return;
    const n = b.dataset.item, it = ITEMS[n];
    if (it.food || it.drink) {
      if ((!it.food || S.energy > 95) && (!it.drink || S.water > 95)) { toast(it.drink && !it.food ? "You're not thirsty right now." : "You're not hungry right now."); return; }
      useItem(n); S.energy = Math.min(100, S.energy + (it.food || 0)); S.water = Math.min(100, S.water + (it.drink || 0)); sfx.eat();
      float([it.food ? `+${it.food} ⚡` : '', it.drink ? `+${it.drink} 💧` : ''].filter(Boolean).join(' ')); renderEnergy(); save();
    } else toast(`${it.name}${S.bag[n] > 1 ? ` × ${S.bag[n]}` : ''}`);
  });

  /* ---------------- dialog ---------------- */
  let dq = null;
  function say(lines, who, then) { dq = { lines: [...lines], who, then }; nextLine(); }
  function nextLine() {
    const d = $('dlg');
    if (!dq || !dq.lines.length) { d.hidden = true; const t = dq && dq.then; dq = null; if (t) t(); return; }
    const line = dq.lines.shift(), n = NPCS[dq.who], look = n ? n.look : dq.who === 'you' ? S.look : null;
    d.className = 'dlg' + (look ? '' : ' narr');
    d.innerHTML = `${look ? `<div class="face">${HH.personSvg(look, {})}</div>` : ''}<div class="who">${n ? n.name : dq.who === 'you' ? 'You' : '✨'}</div><div class="txt">${line}</div><div class="more" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5 L17 12 L9 19" fill="none" stroke="#3d3027" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
    d.hidden = false;
  }
  $('dlg').addEventListener('click', () => { sfx.tap(); nextLine(); });

  /* ---------------- overlays ---------------- */
  const ov = $('ov');
  let ovClick = null, ovKey = null;
  ov.addEventListener('click', (e) => { const el = e.target.closest('[data-a]'); if (el && ovClick) ovClick(el.dataset.a, el); });
  function openOv(html, onClick, onKey = null) { ov.innerHTML = html; ov.hidden = false; ovClick = onClick; ovKey = onKey; }
  function closeOv() { ov.hidden = true; ov.innerHTML = ''; ovClick = ovKey = null; renderHUD(); save(); }

  function makeSum() {
    const d = S.diff, k = Math.random();
    if (d === 'easy') {
      if (k < 0.55) { const a = rnd(1, 10), b = rnd(1, 10); return { text: `${a} + ${b}`, ans: a + b }; }
      const a = rnd(5, 20), b = rnd(1, a); return { text: `${a} − ${b}`, ans: a - b };
    }
    if (d === 'medium') {
      if (k < 0.35) { const a = rnd(10, 60), b = rnd(5, 39); return { text: `${a} + ${b}`, ans: a + b }; }
      if (k < 0.65) { const a = rnd(20, 99), b = rnd(5, a - 1); return { text: `${a} − ${b}`, ans: a - b }; }
      const a = [2, 3, 4, 5, 10][rnd(0, 4)], b = rnd(1, 10); return { text: `${b} × ${a}`, ans: a * b };
    }
    if (k < 0.65) { const a = rnd(2, 12), b = rnd(2, 12); return { text: `${a} × ${b}`, ans: a * b }; }
    const b = rnd(2, 12), ans = rnd(2, 12); return { text: `${b * ans} ÷ ${b}`, ans };
  }
  function makeStory() { // word problems for Auntie Joy's lunch maths
    const d = S.diff, k = Math.random(), st = (text, ans) => ({ text, ans, story: true });
    if (d === 'easy') {
      if (k < 0.5) { const a = rnd(2, 10), b = rnd(2, 9); return { ...st(`Joy has ${a} apples and gets ${b} more. How many apples now?`, a + b), col: [a, '+', b] }; }
      const a = rnd(8, 20), b = rnd(1, a - 2); return { ...st(`There are ${a} cups. ${b} cups break. How many are left?`, a - b), col: [a, '−', b] };
    }
    if (d === 'medium') {
      if (k < 0.35) { const t = [2, 3, 4, 5, 10][rnd(0, 4)], n = rnd(2, 10); return { ...st(`${t} tables have ${n} children each. How many children?`, t * n), hp: hMul(t, n) }; }
      if (k < 0.7) { const t = [2, 5, 10][rnd(0, 2)], n = rnd(2, 10); return { ...st(`${t * n} sandwiches are shared by ${t} tables. How many for each table?`, n), hp: hDiv(t * n, t) }; }
      const a = rnd(20, 60), b = rnd(10, 39); return { ...st(`Joy bakes ${a} cookies and ${b} muffins. How many cakes in total?`, a + b), col: [a, '+', b] };
    }
    if (k < 0.5) { const a = rnd(3, 12), b = rnd(3, 12); return { ...st(`Each tray holds ${a} pizza slices. How many slices on ${b} trays?`, a * b), hp: hMul(a, b) }; }
    const b = rnd(3, 12), n = rnd(3, 12); return { ...st(`${b * n} cups go on ${b} tables, the same on each. How many cups for each table?`, n), hp: hDiv(b * n, b) };
  }
  /* ---------------- 🧮 Help me: a written sum (column method) for + and − ----------------
   * The numbers stand under each other (aligned right). The player types the answer one digit at a time from the right,
   * and writes each carried 1 in a small box above the next column. Borrowing (take-away) is shown in red. */
  const colOf = (q) => { // [a, op, b] of a + or − question, or null
    if (q.col) return q.col;
    const m = /^([\d,]+) ([+−]) ([\d,]+)$/.exec(q.text || ''); return m ? [+m[1].replace(/,/g, ''), m[2], +m[3].replace(/,/g, '')] : null;
  };
  function colHelp(q, { doneTip = null, pad = false, inner = false } = {}) {
    const [a, op, b] = colOf(q), ans = op === '+' ? a + b : a - b;
    const w = Math.max(String(a).length, String(b).length, String(ans).length);
    const digits = (n) => String(n).padStart(w, ' ').split('').map((c) => (c === ' ' ? null : +c));
    const H = { i: 0, len: String(ans).length, cells: Array(w).fill(null), carry: Array(w).fill(0), top: digits(a), bot: digits(b), now: digits(a),
      struck: Array(w).fill(false), plus10: Array(w).fill(false), tries: 0, tip: '', expr: '', no: false, jolt: false, done: false, carryAt: null };
    const at = (arr, i) => arr[w - 1 - i], setAt = (arr, i, v) => { arr[w - 1 - i] = v; }; // i = column, counted from the right
    const name = (i) => ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'][i] || 'next column';
    const empty = (i) => at(H.top, i) === null && at(H.bot, i) === null;
    const colSum = (i) => (at(H.top, i) || 0) + (at(H.bot, i) || 0) + at(H.carry, i);
    const expected = () => (op === '+' ? colSum(H.i) % 10 : (at(H.now, H.i) || 0) + (at(H.plus10, H.i) ? 10 : 0) - (at(H.bot, H.i) || 0));
    function prep() { // the tip (and any borrowing) for the column we are on
      const i = H.i, bb = at(H.bot, i) || 0, Nm = cap1(name(i));
      H.tries = 0; H.no = false;
      if (op === '+') {
        H.expr = [at(H.top, i), at(H.bot, i), at(H.carry, i) || null].filter((x) => x !== null).join(' + ');
        H.tip = empty(i) ? `${Nm}: only the carried <b>1</b>. Write <b>1</b>.` : `${Nm}: <b>${H.expr}</b> = ?`;
        return;
      }
      const top = at(H.now, i);
      if (top < bb) { // borrow from the next column (over zeros if needed)
        let j = i + 1; while (at(H.now, j) === 0) { setAt(H.struck, j, true); setAt(H.now, j, 9); j++; }
        setAt(H.struck, j, true); setAt(H.now, j, at(H.now, j) - 1); setAt(H.plus10, i, true);
        H.expr = `${top + 10} − ${bb}`;
        H.tip = `${Nm}: <b>${top} − ${bb}</b> is too small, so borrow from the ${name(i + 1)}. <b>${H.expr}</b> = ?`;
      } else { H.expr = `${top} − ${bb}`; H.tip = `${Nm}: <b>${H.expr}</b> = ?`; }
    }
    function key(d) { // returns 'done', true (right) or false (wrong)
      if (H.done) return true;
      if (H.carryAt !== null) {
        if (d !== 1) { H.no = H.jolt = true; H.tip = `Not quite. The <b>1</b> you carry goes in the small box above the ${name(H.carryAt)}.`; return false; }
        setAt(H.carry, H.carryAt, 1); H.carryAt = null; prep(); H.tip = `Yes! ${H.tip}`; return true;
      }
      const e = expected(), i = H.i;
      if (d !== e) {
        H.tries++; H.no = H.jolt = true;
        const full = op === '+' ? colSum(i) : e;
        H.tip = empty(i) ? 'Not quite. Here you only write the carried <b>1</b>.'
          : H.tries >= 2 ? `<b>${H.expr}</b> = <b>${full}</b>${full !== e ? `: write the <b>${e}</b> here.` : '. Type it in!'}`
          : `Not quite. Count <b>${H.expr}</b> again!`;
        return false;
      }
      setAt(H.cells, i, d); H.no = false;
      const s = op === '+' ? colSum(i) : 0; H.i++;
      if (H.i >= H.len) { H.done = true; H.tip = `Well done! ${num(a)} ${op} ${num(b)} = <b>${num(ans)}</b>. ${doneTip ? doneTip(num(ans)) : 'Press ✓ to check it.'}`; return 'done'; }
      if (s >= 10) { H.carryAt = i + 1; H.tip = `${s} is too big for one box. You wrote the <b>${d}</b>; now write the <b>1</b> in the small box above the ${name(i + 1)}.`; return true; }
      prep(); H.tip = `Yes! ${H.tip}`; return true;
    }
    function html() {
      const hl = (k) => (!H.done && H.carryAt === null && w - 1 - k === H.i ? ' hl' : ''), cell = (x) => (x === null ? '' : x);
      const carryRow = `<span class="carry"></span>${Array.from({ length: w }, (_, k) => `<span class="carry">${op === '+' ? (H.carryAt === w - 1 - k ? '<i class="cbox"></i>' : H.carry[k] ? 1 : '') : (H.struck[k] ? H.now[k] : '')}</span>`).join('')}`;
      const top = `<span></span>${H.top.map((x, k) => `<span class="${hl(k)}${H.struck[k] ? ' struck' : ''}">${H.plus10[k] ? '<sup>1</sup>' : ''}${cell(x)}</span>`).join('')}`;
      const bot = `<span>${op}</span>${H.bot.map((x, k) => `<span class="${hl(k)}">${cell(x)}</span>`).join('')}`;
      const res = `<span></span>${H.cells.map((x, k) => {
        const r = w - 1 - k; if (r >= H.len) return '<span></span>';
        const now = !H.done && H.carryAt === null && r === H.i;
        return `<span class="cell${x !== null ? ' done' : ''}${now ? ' now' : ''}">${x !== null ? x : ''}</span>`;
      }).join('')}`;
      const jolt = H.jolt; H.jolt = false;
      if (inner) return `<div class="grid${jolt ? ' shake' : ''}" style="grid-template-columns: 26px repeat(${w}, 36px)">${carryRow}${top}${bot}<span class="line"></span>${res}</div>`;
      return `<div class="colhelp${jolt ? ' shake' : ''}"><h4>🧮 Write it down <button data-a="hclose" aria-label="Close the help">✕</button></h4>
        <div class="grid" style="grid-template-columns: 26px repeat(${w}, 36px)">${carryRow}${top}${bot}<span class="line"></span>${res}</div>
        <div class="tip${H.no ? ' no' : ''}">${H.tip}</div>${pad && !H.done ? `<div class="hpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button data-a="k${d}">${d}</button>`).join('')}</div>` : ''}</div>`;
    }
    prep();
    return { key, html, ans, get done() { return H.done; }, get tip() { return H.tip; }, get no() { return H.no; } };
  }
  /* ---------------- 🧮 Help me for every maths question: small steps ----------------
   * A question gets a list of steps: 'col' (a written sum), 'ask' (one line, □ marks the box) or 'chips' (a row of boxes,
   * e.g. counting in 5s). Generators add `hp` (the steps) or `col`; plain sums like "7 × 8" or "? + 12 = 45" are read from the text. */
  const hpadHtml = () => `<div class="hpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => `<button data-a="k${d}">${d}</button>`).join('')}</div>`;
  const zeros = (p) => String(p).length - 1, zeroWord = (z) => ['', 'a 0', '00', '000'][z];
  function hDots(a, op, b, say = '') { // small sums: count the dots
    const n = op === '+' ? a + b : a, ans = op === '+' ? a + b : a - b;
    const dots = Array.from({ length: n }, (_, i) => `<i class="${op === '+' ? (i < a ? 'y' : 'b') : i >= a - b ? 'y x' : 'y'}"></i>${i % 10 === 4 ? '<s></s>' : ''}${i % 10 === 9 && i < n - 1 ? '<br>' : ''}`).join('');
    return [{ k: 'ask', say, html: `<div class="hdots">${dots}</div><div class="hq">${a} ${op} ${b} = □</div>`, ans,
      tip: op === '+' ? 'Count all the dots: the yellow ones and the blue ones.' : `${b} dot${b === 1 ? ' is' : 's are'} crossed out. Count the dots that are left.` }];
  }
  const hAdd = (a, op, b, say = '') => ((op === '+' ? a + b : a) <= 20 ? hDots(a, op, b, say) : [{ k: 'col', a, op, b, say }]);
  const jumps = (st, n) => Array.from({ length: n }, (_, i) => st * (i + 1));
  const jumpTips = (vals, st) => vals.map((v, i) => (i ? `${num(vals[i - 1])} + ${num(st)} = ?` : `The first jump is <b>${num(st)}</b>.`));
  function hMul(a, b, say = '') {
    const p10 = (n) => [10, 100, 1000].includes(n), pre = say ? `${say} ` : '';
    if (p10(a) || p10(b)) {
      const [m, p] = p10(b) ? [a, b] : [b, a];
      return [{ k: 'ask', say, html: `<div class="hq">${num(m)} × ${num(p)} = □</div>`, ans: a * b, tip: `Times ${num(p)}: write ${num(m)} and put ${zeroWord(zeros(p))} on the end.` }];
    }
    if (a <= 12 && b <= 12) { // count in jumps
      const easy = [10, 5, 2], [s, n] = easy.includes(b) ? [b, a] : easy.includes(a) ? [a, b] : a >= b ? [a, b] : [b, a], vals = jumps(s, n);
      return [{ k: 'chips', say: `${pre}${a} × ${b}: count in ${s}s, ${n} time${n > 1 ? 's' : ''}.`, vals, labels: vals.map((_, i) => i + 1), all: true, tips: jumpTips(vals, s) }];
    }
    const [big, sm] = a >= b ? [a, b] : [b, a], ds = String(big).split(''), parts = ds.map((d, i) => +d * 10 ** (ds.length - 1 - i)).filter(Boolean);
    const out = parts.map((p, i) => ({ k: 'ask', say: i ? '' : parts.length > 1 ? `${pre}${num(big)} × ${sm}: split ${num(big)} into ${parts.map(num).join(' + ')}.` : say,
      html: `<div class="hq">${num(p)} × ${sm} = □</div>`, ans: p * sm,
      tip: zeros(p) ? `First ${String(p)[0]} × ${sm}, then put ${zeroWord(zeros(p))} on the end.` : `${p} × ${sm}: count in ${p}s, ${sm} times.` }));
    let acc = parts[0] * sm;
    parts.slice(1).forEach((p, i) => { out.push(...hAdd(acc, '+', p * sm, i ? 'And add the next one:' : 'Now add them up:')); acc += p * sm; });
    return out;
  }
  function hDiv(n, b, say = '') {
    if (b === 1) return [];
    const pre = say ? `${say} ` : '';
    if ([10, 100, 1000].includes(b)) return [{ k: 'ask', say, html: `<div class="hq">${num(n)} ÷ ${num(b)} = □</div>`, ans: n / b, tip: `Divide by ${num(b)}: take ${['', 'the last 0', 'the last 00', 'the last 000'][zeros(b)]} off ${num(n)}.` }];
    const j = n / b;
    if (j > 20 && b % 2 === 0) return [{ k: 'ask', say, html: `<div class="hq">Half of ${num(n)} = □</div>`, ans: n / 2, tip: `Half: share ${num(n)} into 2 equal parts.` }, ...hDiv(n / 2, b / 2, `Now ${num(n / 2)} ÷ ${b / 2}.`)];
    const vals = jumps(b, j);
    return [{ k: 'chips', say: `${pre}${num(n)} ÷ ${b}: count in ${b}s until you get to ${num(n)}.`, vals, labels: vals.map((_, i) => i + 1), tips: jumpTips(vals, b) },
      { k: 'ask', html: `<div class="hq">How many jumps? ${num(n)} ÷ ${b} = □</div>`, ans: j, tip: 'Count your jumps: look at the small numbers under the boxes.' }];
  }
  const hFrac = (n, a, b) => [...hDiv(n, b, `First share ${n} into ${b} equal parts.`), ...(a > 1 ? hMul(n / b, a, `Then take ${a} of the parts.`) : [])];
  function hBlocks(h, t, o, say = '') { // count crates in 100s, bundles in 10s, then single planks
    const vals = [], lab = []; let v = 0;
    [[h, 100], [t, 10], [o, 1]].forEach(([c, s]) => { for (let i = 0; i < c; i++) { v += s; vals.push(v); lab.push(`+${s}`); } });
    const what = [h && 'the hundreds in 100s', t && 'the tens in 10s', o && (h || t ? 'the ones in 1s' : 'the planks one by one')].filter(Boolean).join(', then ');
    return [{ k: 'chips', say: say || `Count ${what}.`, vals, labels: lab, all: true, tips: vals.map((x, i) => (i ? `${num(vals[i - 1])} ${lab[i].replace('+', '+ ')} = ?` : `Start at <b>${x}</b>.`)) }];
  }
  const PLACES = ['ones', 'tens', 'hundreds', 'thousands'];
  const hPlace = (ds) => [{ k: 'chips', say: 'Write each digit in its place:', vals: ds, labels: ds.map((_, k) => PLACES[ds.length - 1 - k]), all: true,
    res: +ds.join(''), tips: ds.map((_, k) => `How many ${PLACES[ds.length - 1 - k]}?`) }];
  function hWorth(ds, i) {
    const p = ds.length - 1 - i, pv = 10 ** p, d = ds[i], place = d === 1 ? PLACES[p].replace(/s$/, '') : PLACES[p];
    return [{ k: 'ask', say: 'Find its place:', html: `<div class="hpv">${ds.map((x, k) => `<span class="${k === i ? 'hl' : ''}">${x}<small>${PLACES[ds.length - 1 - k]}</small></span>`).join('')}</div><div class="hq">${d} ${place} = □</div>`,
      ans: d * pv, tip: pv > 1 ? `${d} ${place} is ${d} × ${num(pv)}.` : 'Ones are just ones!' }];
  }
  const hTens = (n) => [{ k: 'ask', html: `<div class="hq">${num(n)} = □ tens</div>`, ans: n / 10, tip: `Every ten ends in 0. Cover the last 0 of ${num(n)}: what is left?` }];
  function hTrail(xs, gap, step) {
    const i0 = gap === 1 ? 2 : 0, j = Math.abs(step), sg = step < 0 ? '−' : '+';
    return [{ k: 'ask', say: 'How big is each jump?', html: `<div class="hq">${num(xs[i0])} ${sg} □ = ${num(xs[i0 + 1])}</div>`, ans: j, tip: `How much ${step < 0 ? 'smaller' : 'bigger'} is ${num(xs[i0 + 1])} than ${num(xs[i0])}?` },
      ...hAdd(xs[gap - 1], sg, j, 'So the missing number is:')];
  }
  function hSeq(seq, miss) { // number patterns: find the jumps
    const known = []; for (let i = 0; i + 1 < seq.length; i++) if (i !== miss && i + 1 !== miss) known.push(i);
    const r = seq[0] ? seq[1] / seq[0] : 0;
    if (Number.isInteger(r) && r > 1 && seq.every((x, i) => !i || x === seq[i - 1] * r)) {
      const i = known[0];
      return [{ k: 'ask', say: 'Look at two numbers next to each other.', html: `<div class="hq">${seq[i]} × □ = ${seq[i + 1]}</div>`, ans: r, tip: `What do you times ${seq[i]} by to get ${seq[i + 1]}?` },
        ...hMul(seq[miss - 1], r, 'So the missing number is')];
    }
    const js = known.map((i) => seq[i + 1] - seq[i]), d = seq[miss] - seq[miss - 1], sg = d < 0 ? '−' : '+';
    return [{ k: 'chips', say: 'What are the jumps between the numbers?', vals: js.map(Math.abs), pre: js.map((x) => (x < 0 ? '−' : '+')), labels: known.map((i) => `${seq[i]}→${seq[i + 1]}`), all: true,
      tips: known.map((i) => `From ${seq[i]} to ${seq[i + 1]}: how much ${seq[i + 1] < seq[i] ? 'smaller' : 'bigger'}?`) },
      { k: 'ask', say: 'Look at the jumps. Which jump goes into the gap?', html: `<div class="hq">${seq[miss - 1]} ${sg} □</div>`, ans: Math.abs(d),
        tip: js.every((x) => x === js[0]) ? 'The jumps are all the same!' : 'The jumps change a bit each time. Can you see how?' },
      ...hAdd(seq[miss - 1], sg, Math.abs(d), 'So the missing number is:')];
  }
  function helpSteps(q) {
    if ('_hs' in q) return q._hs;
    let r = null;
    if (q.hp) r = q.hp;
    else {
      const c = colOf(q);
      if (c && (c[1] === '+' || c[0] >= c[2])) r = hAdd(c[0], c[1], c[2]);
      else if (q.text) {
        const t = q.text.replace(/<[^>]+>/g, '').replace(/(\d),(\d)/g, '$1$2').trim(); let m;
        if ((m = /^(\d+) × (\d+)$/.exec(t))) r = hMul(+m[1], +m[2]);
        else if ((m = /^(\d+) ÷ (\d+)$/.exec(t))) r = hDiv(+m[1], +m[2]);
        else if ((m = /^\? \+ (\d+) = (\d+)$/.exec(t))) r = hAdd(+m[2], '−', +m[1], `Turn it around: ${num(+m[2])} − ${num(+m[1])}.`);
        else if ((m = /^(\d+) − \? = (\d+)$/.exec(t))) r = hAdd(+m[1], '−', +m[2], `Turn it around: ${num(+m[1])} − ${num(+m[2])}.`);
        else if ((m = /^\? × (\d+) = (\d+)$/.exec(t)) || (m = /^(\d+) × \? = (\d+)$/.exec(t))) r = hDiv(+m[2], +m[1], 'Turn it around.');
      }
    }
    q._hs = r && r.length ? r : null;
    return q._hs;
  }
  const canHelp = (q) => !!helpSteps(q);
  function makeHelp(q, opts = {}) {
    const s = helpSteps(q);
    return s.length === 1 && s[0].k === 'col' && !s[0].say ? colHelp({ col: [s[0].a, s[0].op, s[0].b] }, opts) : stepHelp(s, opts);
  }
  function stepHelp(steps, { doneTip = null, pad = false } = {}) {
    const st = { i: 0, ci: 0, typed: '', tries: 0, tip: '', no: false, jolt: false, done: false, sub: null, ans: null }, res = [];
    const box = (v, now) => `<span class="hbox${now ? ' now' : ' ok'}">${v}</span>`;
    const tipOf = (s) => (s.k === 'chips' ? s.tips[st.ci] : s.tip);
    const want = () => { const s = steps[st.i]; return String(s.k === 'chips' ? s.vals[st.ci] : s.ans); };
    function begin() {
      const s = steps[st.i]; st.ci = 0; st.typed = ''; st.tries = 0; st.no = false;
      st.sub = s.k === 'col' ? colHelp({ col: [s.a, s.op, s.b] }, { inner: true }) : null;
      st.tip = st.sub ? '' : tipOf(s);
    }
    function next(v) {
      res[st.i] = v; st.i++; st.sub = null;
      if (st.i >= steps.length) { st.done = true; st.ans = v; st.tip = `Well done! The answer is <b>${num(v)}</b>. ${doneTip ? doneTip(num(v)) : 'Press ✓ to check it.'}`; return 'done'; }
      begin(); if (!st.sub) st.tip = `Yes! ${st.tip}`;
      return true;
    }
    function key(d) {
      if (st.done) return true;
      if (st.sub) { const r = st.sub.key(d); return r === 'done' ? next(st.sub.ans) : r; }
      const s = steps[st.i], w = want(), t = st.typed + d;
      if (!w.startsWith(t)) { st.tries++; st.no = st.jolt = true; st.tip = st.tries >= 2 ? `It is <b>${w}</b>. Type it in!` : `Not quite. ${tipOf(s)}`; return false; }
      st.typed = t; st.no = false;
      if (t.length < w.length) return true;
      if (s.k === 'chips' && ++st.ci < s.vals.length) { st.typed = ''; st.tries = 0; st.tip = `Yes! ${tipOf(s)}`; return true; }
      return next(s.k === 'chips' ? (s.res ?? s.vals[s.vals.length - 1]) : +w);
    }
    const del = () => { if (!st.sub) st.typed = st.typed.slice(0, -1); };
    function body(s, i) {
      const done = i < st.i, now = i === st.i && !st.done;
      if (s.k === 'col') return done ? `<div class="hq">${num(s.a)} ${s.op} ${num(s.b)} = ${box(num(res[i]))}</div>` : st.sub.html();
      if (s.k === 'ask') return s.html.replace('□', done ? box(num(res[i])) : box(st.typed, true));
      return `<div class="hchips">${s.vals.map((v, c) => {
        const show = done || c < st.ci, cur = now && c === st.ci;
        if (!show && !cur && !s.all) return '';
        return `<span class="hchip"><span>${s.pre ? `<em>${s.pre[c]}</em>` : ''}${show ? box(num(v)) : cur ? box(st.typed, true) : '<span class="hbox"></span>'}</span>${s.labels ? `<small>${s.labels[c]}</small>` : ''}</span>`;
      }).join('')}</div>`;
    }
    function html() {
      const rows = steps.slice(0, st.done ? steps.length : st.i + 1).map((s, i) => `<div class="hst${i < st.i ? ' done' : ''}">${s.say ? `<p>${s.say}</p>` : ''}${body(s, i)}</div>`).join('');
      const jolt = st.jolt; st.jolt = false;
      const tip = st.sub ? st.sub.tip : st.tip, no = st.sub ? st.sub.no : st.no;
      return `<div class="colhelp steps${jolt ? ' shake' : ''}"><h4>🧮 Let's work it out <button data-a="hclose" aria-label="Close the help">✕</button></h4>
        <div class="hsteps">${rows}</div><div class="tip${no ? ' no' : ''}">${tip}</div>${pad && !st.done ? hpadHtml() : ''}</div>`;
    }
    begin();
    return { key, del, html, get ans() { return st.ans; }, get done() { return st.done; } };
  }
  const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\?/g, ' what ').replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/=/g, ' equals ').replace(/\s+/g, ' ').trim();
  const sayBtn = (on) => (on ? '<button class="say" data-a="say" aria-label="Read it to me">🔊</button>' : '');
  function mathsLock(onDone, { title = "🔒 Mr Patel's shed", intro = 'Answer 3 sums to open the lock!', need = 3, gen = makeSum, skill = 'maths', read = false } = {}) {
    let got = 0, q = gen(), typed = '', msg = '', cls = '', help = null;
    const render = () => { const narrow = innerWidth < 640; return (window.__hh && (window.__hh.q = q, window.__hh.help = help), openOv(`<div class="ovrow"><div class="card"><h3>${title}</h3><p>${intro}</p>
      <div class="lights">${Array.from({ length: need }, (_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('')}</div>
      <div class="sum${q.story ? ' story' : ''}">${sayBtn(read)}${q.text}${q.story ? '<br>' : ' = '}<span class="ans">${typed || '?'}</span></div><div class="msg ${cls}">${msg}</div>
      ${canHelp(q) ? `<button class="helpme${help ? ' on' : ''}" data-a="help">${help ? '🧮 Help is open' : '🧮 Help me'}</button>` : ''}${help && narrow ? help.html() : ''}
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-a="${d}">${d}</button>`).join('')}<button class="del" data-a="del">⌫</button><button data-a="0">0</button><button class="ok" data-a="ok">✓</button></div>
      <button class="link" data-a="close">Not now</button></div>${help && !narrow ? help.html() : ''}</div>`, act, key)); };
    const act = (a) => {
      if (a === 'close') { closeOv(); return; }
      if (a === 'say') { speak(plain(q.story ? q.text : `${q.text} = ?`)); return; }
      if (a === 'help') { help = help ? null : makeHelp(q); sfx.tap(); render(); return; }
      if (a === 'hclose') { help = null; sfx.tap(); render(); return; }
      if (help && !help.done && /^[0-9]$/.test(a)) {
        const r = help.key(+a);
        if (r === 'done') { typed = String(help.ans); sfx.ok(); } else if (r) sfx.tap(); else sfx.no();
        render(); return;
      }
      if (a === 'del' && help && !help.done && help.del) { help.del(); render(); return; }
      if (a === 'del') typed = typed.slice(0, -1);
      else if (a === 'ok') {
        if (!typed) return;
        if (+typed === q.ans) {
          got++; sfx.ok(); stat(skill, true, !!help); msg = got < need ? (help ? 'Yes! ✔ Well worked out!' : ['Yes! ✔', 'Great! ✔', 'Super! ✔'][(got - 1) % 3]) : ''; cls = 'ok';
          if (got === need) { render(); setTimeout(() => { closeOv(); onDone(); }, 700); return; }
        } else { sfx.no(); stat(skill, false); msg = q.story ? `Not quite: it was ${q.ans}. Try this one!` : `Not quite: ${q.text} = ${q.ans}. Try this one!`; cls = 'no'; }
        q = gen(); typed = ''; help = null;
      } else if (typed.length < 5) { typed += a; sfx.tap(); }
      render();
    };
    const key = (k) => { if (/^[0-9]$/.test(k)) act(k); else if (k === 'Backspace') act('del'); else if (k === 'Enter') act('ok'); else if (k === 'Escape') act('close'); else if (k === 'h' && canHelp(q)) act('help'); };
    render();
  }
  function orderPuzzle(onDone) { // put 5 books in order, smallest number first
    const d = S.diff, vals = new Set(), books = [], COLS5 = ['#e8705c', '#5b8de0', '#5fae5a', '#f2c14e', '#9b6fd0'];
    while (books.length < 5) {
      let v, label;
      if (d === 'easy') { v = rnd(1, 20); label = String(v); } else if (d === 'medium') { v = rnd(10, 99); label = String(v); }
      else { const a = rnd(2, 12), b = rnd(2, 12); v = a * b; label = `${a}×${b}`; }
      if (!vals.has(v)) { vals.add(v); books.push({ v, label, used: false, color: COLS5[books.length] }); }
    }
    const order = [...books].sort((a, b) => a.v - b.v), placed = [];
    let msg = 'Tap the books from the smallest number to the biggest.', cls = '', shake = -1;
    const render = () => openOv(`<div class="card"><h3>📚 Put the books in order</h3><p>Smallest on the left, biggest on the right.</p>
      <div class="shelf">${order.map((_, i) => (placed[i] ? `<i style="background:${placed[i].color}">${placed[i].label}</i>` : '<i class="gap"></i>')).join('')}</div>
      <div class="books">${books.map((b, i) => `<button data-a="b${i}" class="${i === shake ? 'shake' : ''}" style="background:${b.color}" ${b.used ? 'disabled' : ''}>${b.label}</button>`).join('')}</div>
      <div class="msg ${cls}">${msg}</div><button class="link" data-a="close">Not now</button></div>`, act, (k) => { if (k === 'Escape') closeOv(); });
    const act = (a) => {
      shake = -1;
      if (a === 'close') { closeOv(); return; }
      const i = +a.slice(1), b = books[i];
      if (!b || b.used) return;
      if (b === order[placed.length]) {
        b.used = true; placed.push(b); sfx.tap(); stat('maths', true); msg = 'Yes! Which one is next?'; cls = 'ok';
        if (placed.length === 5) { msg = 'All in order! ✔'; sfx.win(); render(); setTimeout(() => { closeOv(); onDone(); }, 1000); return; }
      } else { sfx.no(); stat('maths', false); shake = i; msg = 'Not that one. Look for the smallest number that is left.'; cls = 'no'; }
      render();
    };
    render();
  }
  function storyPuzzle(onDone) { // put the story pages in order (easy: with First/Then/Next words)
    const lines = STORY.map((l) => l[S.diff === 'easy' ? 0 : 1]), opts = shuffle(lines.map((t, i) => ({ t, i, used: false }))), placed = [];
    let msg = 'Which page comes first?', cls = '', shake = -1;
    const render = () => openOv(`<div class="card"><h3>📖 Put the story in order</h3><p>Mrs Page's story: <b>The Storm</b></p>
      <ol class="story-list">${lines.map((_, i) => `<li class="${placed[i] ? '' : 'gap'}">${placed[i] ? placed[i].t : '...'}</li>`).join('')}</ol>
      <div class="story-opts">${opts.map((o, i) => `<button data-a="o${i}" class="${i === shake ? 'shake' : ''}" ${o.used ? 'disabled' : ''}>${o.t}</button>`).join('')}</div>
      <div class="msg ${cls}">${msg}</div><button class="link" data-a="close">Not now</button></div>`, act, (k) => { if (k === 'Escape') closeOv(); });
    const act = (a) => {
      shake = -1;
      if (a === 'close') { closeOv(); return; }
      const i = +a.slice(1), o = opts[i];
      if (!o || o.used) return;
      if (o.i === placed.length) {
        o.used = true; placed.push(o); sfx.tap(); stat('reading', true); msg = 'Yes! What happens next?'; cls = 'ok';
        if (placed.length === lines.length) { msg = 'The story is back in order! ✔'; sfx.win(); render(); setTimeout(() => { closeOv(); onDone(); }, 1200); return; }
      } else { sfx.no(); stat('reading', false); shake = i; msg = 'Hmm, not yet. Read the pages again: what happens next?'; cls = 'no'; }
      render();
    };
    render();
  }
  function spelling(word, onDone, title = '🥖 Fix the bakery sign') {
    const n = { easy: 2, medium: 3, hard: word.length }[S.diff];
    const missing = shuffle([...word].map((_, i) => i)).slice(0, n).sort((a, b) => a - b);
    const filled = [...word].map((ch, i) => (missing.includes(i) ? '' : ch));
    const decoys = shuffle([...'STOPLMNDIUH'].filter((l) => !word.includes(l))).slice(0, { easy: 1, medium: 2, hard: 3 }[S.diff]);
    const tiles = shuffle([...missing.map((i) => word[i]), ...decoys]).map((l) => ({ l, used: false }));
    let msg = 'Tap the letters in the right order.', cls = '', shake = -1;
    const gap = () => filled.indexOf('');
    const render = () => openOv(`<div class="card"><h3>${title}</h3><p>Which letters fell off?</p>
      <div class="sign">${filled.map((l, i) => `<i class="${l ? '' : 'gap'}${i === gap() ? ' next' : ''}">${l || '?'}</i>`).join('')}</div>
      <div><button class="btn small" data-a="hear">🔊 Hear the word</button></div>
      <div class="tiles">${tiles.map((t, i) => `<button data-a="t${i}" class="${i === shake ? 'shake' : ''}" ${t.used ? 'disabled' : ''}>${t.l}</button>`).join('')}</div>
      <div class="msg ${cls}">${msg}</div><button class="link" data-a="close">Not now</button></div>`, act, key);
    const act = (a) => {
      shake = -1;
      if (a === 'close') { closeOv(); return; }
      if (a === 'hear') { speak(word.toLowerCase()); return; }
      const i = +a.slice(1), t = tiles[i], g = gap();
      if (!t || t.used || g < 0) return;
      if (t.l === word[g]) {
        t.used = true; filled[g] = t.l; sfx.tap(); stat('spelling', true); msg = 'Tap the letters in the right order.'; cls = '';
        if (gap() < 0) { msg = `${word}! Well done! ✔`; cls = 'ok'; sfx.win(); render(); setTimeout(() => { closeOv(); onDone(); }, 1100); return; }
      } else { sfx.no(); stat('spelling', false); shake = i; msg = 'Hmm, not that one. Listen again?'; cls = 'no'; }
      render();
    };
    const key = (k) => {
      if (k === 'Escape') return act('close');
      const i = tiles.findIndex((t) => !t.used && t.l === k.toUpperCase() && t.l === word[gap()]);
      const j = i >= 0 ? i : tiles.findIndex((t) => !t.used && t.l === k.toUpperCase());
      if (j >= 0) act(`t${j}`);
    };
    render(); speak(word.toLowerCase());
  }
  function openCraft() {
    const render = () => openOv(`<div class="card"><h3>🔨 Workbench</h3><p>Make things from what's in your bag.</p>
      ${RECIPES.filter(onLevel).map((r) => {
        const ok = Object.entries(r.needs).every(([k, v]) => has(k, v));
        return `<div class="recipe"><div class="ic">${iconSvg(r.id)}</div><div class="info"><b>${ITEMS[r.id].name}</b><div style="font-size:.8rem">${r.note}</div>
          <div class="needs">${Object.entries(r.needs).map(([k, v]) => `<span class="need${has(k, v) ? '' : ' miss'}"><span class="mini">${iconSvg(k)}</span>${S.bag[k] || 0}/${v}</span>`).join('')}</div></div>
          <button class="btn small go" data-a="${r.id}" ${ok ? '' : 'disabled'}>Make</button></div>`;
      }).join('')}<button class="btn small" data-a="close">Done</button></div>`, (a) => {
      if (a === 'close') { closeOv(); return; }
      const r = RECIPES.find((x) => x.id === a);
      if (!r || !Object.entries(r.needs).every(([k, v]) => has(k, v))) return;
      if (!S.bag[r.id] && Object.keys(S.bag).length - Object.entries(r.needs).filter(([k, v]) => S.bag[k] === v).length >= BAG) { toast('Your bag is full!'); return; }
      for (const [k, v] of Object.entries(r.needs)) useItem(k, v);
      addItem(r.id); sfx.ok(); toast(`You made a ${ITEMS[r.id].name.toLowerCase()}!`); render();
    }, (k) => { if (k === 'Escape') closeOv(); });
    render();
  }
  /* ---------------- puzzles for levels 5-8 ---------------- */
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const mix = (ans, wrongs) => { const o = shuffle([ans, ...wrongs]); return { options: o, ans: o.indexOf(ans) }; };
  function choiceQuiz({ title, intro, need = 3, gen, onDone, skill = 'patterns', read = false }) { // tap the right answer, `need` times
    let got = 0, q = gen(), msg = '', cls = '', help = null;
    const render = () => { const narrow = innerWidth < 640; return (window.__hh && (window.__hh.q = q, window.__hh.help = help), openOv(`<div class="ovrow"><div class="card"><h3>${title}</h3><p>${intro}</p>
      <div class="lights">${Array.from({ length: need }, (_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('')}</div>
      <div class="qz">${sayBtn(read)}${q.q}</div><div class="opts${q.wide ? ' wide' : ''}">${q.options.map((o, i) => `<button data-a="o${i}">${o}</button>`).join('')}</div>
      <div class="msg ${cls}">${msg}</div>
      ${canHelp(q) ? `<button class="helpme${help ? ' on' : ''}" data-a="help">${help ? '🧮 Help is open' : '🧮 Help me'}</button>` : ''}${help && narrow ? help.html() : ''}
      <button class="link" data-a="close">Not now</button></div>${help && !narrow ? help.html() : ''}</div>`, act, (k) => {
        if (k === 'Escape') closeOv(); else if (help && !help.done && /^[0-9]$/.test(k)) act(`k${k}`); else if (/^[1-4]$/.test(k)) act(`o${k - 1}`); else if (k === 'h' && canHelp(q)) act('help');
      })); };
    const act = (a) => {
      if (a === 'close') { closeOv(); return; }
      if (a === 'say') { speak(plain(q.q)); return; }
      if (a === 'help') { help = help ? null : makeHelp(q, { pad: true, doneTip: (n) => `Now find <b>${n}</b> and tap it!` }); sfx.tap(); render(); return; }
      if (a === 'hclose') { help = null; sfx.tap(); render(); return; }
      if (/^k[0-9]$/.test(a)) { if (help && !help.done) { const r = help.key(+a.slice(1)); if (r === 'done') sfx.ok(); else if (r) sfx.tap(); else sfx.no(); render(); } return; }
      const i = +a.slice(1); if (!(i in q.options)) return;
      if (i === q.ans) {
        got++; sfx.ok(); stat(skill, true, !!help); msg = got < need ? (help ? 'Yes! ✔ Well worked out!' : ['Yes! ✔', 'Great! ✔', 'Super! ✔'][(got - 1) % 3]) : ''; cls = 'ok';
        if (got === need) { render(); setTimeout(() => { closeOv(); onDone(); }, 700); return; }
      } else { sfx.no(); stat(skill, false); msg = q.explain ? `Not quite: ${q.explain} Try this one!` : 'Not quite. Try this one!'; cls = 'no'; }
      q = gen(); help = null; render();
    };
    render();
  }
  function makePattern(kind = 'num') { // what comes next? numbers, or colours for flags and balloons
    const d = S.diff;
    if (kind === 'color') {
      const PAL = shuffle(['#e8705c', '#5b8de0', '#f2c14e', '#5fae5a', '#9b6fd0']);
      const units = { easy: ['AB', 'ABC', 'AAB'], medium: ['ABC', 'AABB', 'ABB', 'ABCB'], hard: ['AABC', 'ABCC', 'ABAC', 'ABCD'] }[d];
      const u = units[rnd(0, units.length - 1)], len = d === 'hard' ? 9 : 7, seq = Array.from({ length: len }, (_, i) => u[i % u.length]);
      const miss = d === 'easy' ? len - 1 : rnd(Math.ceil(len / 2), len - 1), col = (ch) => PAL['ABCD'.indexOf(ch)];
      const dot = (c) => `<i class="dot" style="background:${c}"></i>`, a = col(seq[miss]);
      const { options, ans } = mix(dot(a), PAL.filter((c) => c !== a).slice(0, d === 'easy' ? 2 : 3).map(dot));
      return { q: `<div class="seq">${seq.map((ch, i) => (i === miss ? '<i class="dot q">?</i>' : dot(col(ch)))).join('')}</div>`, options, ans };
    }
    let seq; const five = (f) => [0, 1, 2, 3, 4].map(f);
    if (d === 'easy') { const st = [1, 2, 5, 10][rnd(0, 3)], a = rnd(0, 10) * (st >= 5 ? st : 1); seq = five((i) => a + i * st); }
    else if (d === 'medium') {
      const k = rnd(0, 2);
      if (k === 0) { const st = rnd(3, 9), a = rnd(1, 20); seq = five((i) => a + i * st); }
      else if (k === 1) { const st = rnd(2, 6), a = rnd(40, 70); seq = five((i) => a - i * st); }
      else { const a = rnd(1, 4); seq = five((i) => a * 2 ** i); }
    } else {
      const k = rnd(0, 3);
      if (k === 0) { const m = rnd(2, 3), a = rnd(1, 3); seq = five((i) => a * m ** i); }
      else if (k === 1) { seq = [rnd(1, 10)]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + i); }
      else if (k === 2) { const a = rnd(1, 4); seq = five((i) => (a + i) ** 2); }
      else { seq = [rnd(10, 30)]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? 5 : -2)); }
    }
    const miss = d !== 'easy' && S.level >= 7 ? rnd(1, seq.length - 1) : seq.length - 1, a = seq[miss]; // later levels: the gap can be in the middle
    const wrongs = shuffle([...new Set([a + 1, a - 1, a + 2, a - 2, a + 10, a + (seq[1] - seq[0])].filter((x) => x !== a && x >= 0))]).slice(0, 3);
    const { options, ans } = mix(String(a), wrongs.map(String));
    return { q: `<div class="seq">${seq.map((x, i) => `<b class="${i === miss ? 'q' : ''}">${i === miss ? '?' : x}</b>`).join('')}</div>`, options, ans, explain: `the missing number was ${a}.`, hp: hSeq(seq, miss) };
  }
  function timeWords(h, m) {
    const nx = (h % 12) + 1;
    if (m === 0) return `${h} o'clock`; if (m === 30) return `half past ${h}`; if (m === 15) return `quarter past ${h}`; if (m === 45) return `quarter to ${nx}`;
    return m < 30 ? `${m} past ${h}` : `${60 - m} to ${nx}`;
  }
  function clockSvg(h, m) {
    const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
    const nums = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${(60 + Math.sin(a) * 42).toFixed(1)}" y="${(65 - Math.cos(a) * 42).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="800" font-family="system-ui,sans-serif" fill="#3d3027">${i + 1}</text>`; }).join('');
    return `<svg class="clock" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#3d3027" stroke-width="4"/>${nums}
      <line x1="60" y1="60" x2="${(60 + Math.sin(ha) * 26).toFixed(1)}" y2="${(60 - Math.cos(ha) * 26).toFixed(1)}" stroke="#3d3027" stroke-width="6" stroke-linecap="round"/>
      <line x1="60" y1="60" x2="${(60 + Math.sin(ma) * 41).toFixed(1)}" y2="${(60 - Math.cos(ma) * 41).toFixed(1)}" stroke="#e8705c" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#3d3027"/></svg>`;
  }
  function makeClock() {
    const d = S.diff, ms = d === 'easy' ? [0, 30] : d === 'medium' ? [0, 15, 30, 45] : Array.from({ length: 12 }, (_, i) => i * 5);
    const h = rnd(1, 12), m = ms[rnd(0, ms.length - 1)], a = timeWords(h, m), wrong = new Set();
    if (m % 15 === 0 && m > 0) { const swapped = timeWords(m / 5, (h % 12) * 5); if (swapped !== a) wrong.add(swapped); } // hands mixed up
    while (wrong.size < 3) { const w = timeWords(Math.random() < 0.6 ? h : rnd(1, 12), ms[rnd(0, ms.length - 1)]); if (w !== a) wrong.add(w); }
    const { options, ans } = mix(a, [...wrong].slice(0, 3));
    return { q: `${clockSvg(h, m)}<div>The short hand shows the hour, the long red hand the minutes.</div>`, options, ans, wide: true, explain: `it was ${a}.` };
  }
  const st = (text, ans) => ({ text, ans, story: true });
  function makeMoney() { // change at the toy shop, in pence
    const d = S.diff, toy = ['a ball', 'a toy car', 'a yo-yo', 'a puzzle', 'a teddy', 'some stickers'][rnd(0, 5)];
    if (d === 'easy') {
      if (Math.random() < 0.5) { const p = rnd(1, 9); return { ...st(`${cap(toy)} costs ${p}p. You pay with a 10p coin. How much change?`, 10 - p), col: [10, '−', p] }; }
      const p = rnd(11, 19); return { ...st(`${cap(toy)} costs ${p}p. You pay with a 20p coin. How much change?`, 20 - p), col: [20, '−', p] };
    }
    if (d === 'medium') { const p = rnd(3, 19) * 5; return { ...st(`${cap(toy)} costs ${p}p. You pay with £1 (that is 100p). How much change, in p?`, 100 - p), col: [100, '−', p] }; }
    const n = rnd(2, 3), p = rnd(3, 12) * 5; return { ...st(`${n} children each buy ${toy} for ${p}p. They pay with £2 (200p). How much change, in p?`, 200 - n * p), hp: [...hMul(n, p, 'First, what do they cost?'), ...hAdd(200, '−', n * p, 'Then the change from 200p:')] };
  }
  function makeFraction() { // sharing pizza
    const d = S.diff;
    if (d === 'easy') {
      if (Math.random() < 0.6) { const n = rnd(1, 6) * 2; return { ...st(`A pizza has ${n} slices. You eat half of it. How many slices is that?`, n / 2), hp: hDiv(n, 2, 'Half means 2 equal parts.') }; }
      const n = rnd(1, 5) * 2; return { ...st(`2 friends share ${n} slices fairly. How many slices does each friend get?`, n / 2), hp: hDiv(n, 2) };
    }
    if (d === 'medium') { const b = [2, 3, 4][rnd(0, 2)], n = b * rnd(2, 6); return { ...st(`There are ${n} slices. ${{ 2: 'Half', 3: 'A third', 4: 'A quarter' }[b]} of them have mushrooms. How many slices have mushrooms?`, n / b), hp: hDiv(n, b) }; }
    const [a, b] = [[3, 4], [2, 3], [2, 5], [3, 5], [5, 6]][rnd(0, 4)], n = b * rnd(2, 5);
    return { ...st(`There are ${n} slices of pizza. ${a}/${b} of them are eaten. How many slices are eaten?`, (n / b) * a), hp: hFrac(n, a, b) };
  }
  function makeMeasure() { // shelves for the book corner
    const d = S.diff, k = Math.random();
    if (d === 'easy') {
      if (k < 0.5) { const t = rnd(2, 5), n = rnd(2, 5); return { ...st(`A book is ${t} cm thick. How thick is a pile of ${n} books, in cm?`, t * n), hp: hMul(t, n) }; }
      const s = rnd(2, 4) * 10, f = rnd(3, s - 2); return { ...st(`A shelf is ${s} cm long. Books fill ${f} cm. How many cm are still free?`, s - f), col: [s, '−', f] };
    }
    if (d === 'medium') {
      if (k < 0.4) { const f = rnd(2, 9) * 10 + rnd(0, 9); return { ...st(`1 metre is 100 cm. A shelf is 1 metre long. Books fill ${f} cm. How many cm are free?`, 100 - f), col: [100, '−', f] }; }
      if (k < 0.7) { const s = [20, 25, 30, 40, 50][rnd(0, 4)], n = rnd(2, 4); return { ...st(`Each shelf is ${s} cm long. How long are ${n} shelves together, in cm?`, s * n), hp: hMul(s, n) }; }
      const t = rnd(2, 5), n = rnd(3, 10); return { ...st(`A book is ${t} cm thick. How many books fit on a ${t * n} cm shelf?`, n), hp: hDiv(t * n, t) };
    }
    if (k < 0.4) { const a = rnd(2, 8) * 5, b = rnd(2, 8) * 5; return { ...st(`A poster is ${a} cm wide and ${b} cm tall. How far is it all the way around, in cm?`, 2 * (a + b)), hp: [...hAdd(a, '+', b, 'Across the top and down one side:'), ...hAdd(a + b, '+', a + b, 'All the way round is that twice:')] }; }
    if (k < 0.7) { const t = [2, 4, 5, 10, 20, 25][rnd(0, 5)]; return { ...st(`A shelf is 1 metre (100 cm) long. Each book is ${t} cm thick. How many books fit?`, 100 / t), hp: hDiv(100, t) }; }
    const m = rnd(2, 9); return { ...st(`The new shelf is ${m} metres long. How many cm is that?`, m * 100), hp: hMul(m, 100) };
  }
  function makeMarket() { // the fish market, in whole pounds
    const d = S.diff, k = Math.random();
    if (d === 'easy') {
      if (k < 0.5) { const p = rnd(1, 5), n = rnd(2, 3); return { ...st(`A fish costs £${p}. How much do ${n} fish cost, in £?`, p * n), hp: hMul(p, n) }; }
      const sp = rnd(2, 9); return { ...st(`You have £10. You spend £${sp} on fish. How much is left, in £?`, 10 - sp), col: [10, '−', sp] };
    }
    if (d === 'medium') {
      if (k < 0.5) { const p = rnd(2, 9), n = rnd(3, 6); return { ...st(`Crabs cost £${p} each. How much for ${n} crabs, in £?`, p * n), hp: hMul(p, n) }; }
      const c = rnd(6, 19); return { ...st(`The fish costs £${c}. You pay with a £20 note. How much change, in £?`, 20 - c), col: [20, '−', c] };
    }
    if (k < 0.5) { const a = rnd(2, 4), p = rnd(3, 9), b = rnd(2, 4), q2 = rnd(3, 9); return { ...st(`${a} fish at £${p} each and ${b} crabs at £${q2} each. What is the total, in £?`, a * p + b * q2), hp: [...hMul(a, p, 'The fish:'), ...hMul(b, q2, 'The crabs:'), ...hAdd(a * p, '+', b * q2, 'All together:')] }; }
    const n = rnd(2, 5), p = rnd(4, Math.floor(49 / n)); return { ...st(`You buy ${n} lobsters at £${p} each and pay with £50. How much change, in £?`, 50 - n * p), hp: [...hMul(n, p, 'First, the lobsters:'), ...hAdd(50, '−', n * p, 'Then the change from £50:')] };
  }
  const FACTS = [ // [question, answer, wrong answers, 0 = easy]
    ['How many arms does a starfish usually have?', '5', ['3', '8'], 0], ['How many arms does an octopus have?', '8', ['6', '10'], 0],
    ['What does sea water taste like?', 'Salty', ['Sweet', 'Like milk'], 0], ['How do fish breathe under water?', 'With gills', ['With a snorkel', 'They hold their breath'], 0],
    ['What do we call a baby seal?', 'A pup', ['A kitten', 'A cub'], 0], ['Which sea animal can squirt ink?', 'An octopus', ['A crab', 'A seal'], 0],
    ['What does a hermit crab live in?', 'An empty shell', ['A nest', 'A sandcastle'], 0], ['Which of these is a mammal, like us?', 'A seal', ['A shark', 'A starfish'], 1],
    ['Where do baby seahorses grow before they are born?', "In the dad's pouch", ["In the mum's mouth", 'In a nest of sand'], 1],
    ['What is the biggest animal on Earth?', 'The blue whale', ['The elephant', 'The great white shark'], 1], ['What mostly pulls the tide in and out?', 'The Moon', ['The wind', 'Big fish'], 1],
    ['Can a turtle climb out of its shell?', 'No, the shell is part of its body', ['Yes, at night', 'Yes, when it grows'], 1],
  ];
  let factsLeft = [];
  function makeFact() {
    if (!factsLeft.length) factsLeft = shuffle(FACTS.filter((f) => S.diff !== 'easy' || f[3] === 0));
    const [qq, a, w] = factsLeft.pop(), { options, ans } = mix(a, w);
    return { q: `<div>🌊 ${qq}</div>`, options, ans, wide: true, explain: `the answer was: ${a}.` };
  }
  const LITTER = [['🧴', 'a plastic bottle', 'Plastic'], ['📰', 'a newspaper', 'Paper'], ['🍯', 'a glass jam jar', 'Glass'], ['📦', 'a cardboard box', 'Paper'],
    ['🍾', 'a glass bottle', 'Glass'], ['🥤', 'a plastic cup', 'Plastic'], ['✉️', 'an old envelope', 'Paper'], ['🥛', 'a glass milk bottle', 'Glass']];
  let litterLeft = [];
  function makeSort() {
    if (!litterLeft.length) litterLeft = shuffle([...LITTER]);
    const [e, name, bin] = litterLeft.pop(), BINS = { Paper: '#5b8de0', Plastic: '#f2c14e', Glass: '#5fae5a' };
    const options = Object.entries(BINS).map(([b, c]) => `<span class="bin" style="background:${c}">${b}</span>`);
    return { q: `<div class="big">${e}</div><div>Which bin is ${name} for?</div>`, options, ans: Object.keys(BINS).indexOf(bin), explain: `${name} goes in ${bin}.` };
  }
  function seatPuzzle(onDone, need = 3) { // show cinema guests to their seats
    const d = S.diff, rows = d === 'hard' ? 6 : 5, cols = d === 'easy' ? 5 : d === 'medium' ? 6 : 8, L = 'ABCDEF', taken = new Set();
    while (taken.size < Math.floor((rows * cols) / 4)) taken.add(`${rnd(0, rows - 1)},${rnd(0, cols - 1)}`);
    let got = 0, msg = '', cls = '', tk;
    const ticket = () => {
      let r, c; do { r = rnd(0, rows - 1); c = rnd(0, cols - 1); } while (taken.has(`${r},${c}`));
      let text = d === 'easy' ? `Row ${L[r]}, seat ${c + 1}` : `${L[r]}${c + 1}`;
      if (d === 'hard') { const k = rnd(0, 2); if (k === 1 && r > 0) text = `the seat behind ${L[r - 1]}${c + 1}`; else if (k === 2 && c < cols - 2) text = `2 seats left of ${L[r]}${c + 3}`; }
      tk = { r, c, text };
    };
    ticket();
    const render = () => openOv(`<div class="card"><h3>🎬 Find the seats</h3><p>Row A is at the front, by the screen. Seat 1 is on the left.</p>
      <div class="lights">${Array.from({ length: need }, (_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('')}</div><div class="ticket">🎟️ ${tk.text}</div>
      <div class="cin"><div class="scr">SCREEN</div><div class="sg" style="grid-template-columns:22px repeat(${cols},1fr)"><span></span>${Array.from({ length: cols }, (_, c) => `<span>${c + 1}</span>`).join('')}
      ${Array.from({ length: rows }, (_, r) => `<span>${L[r]}</span>${Array.from({ length: cols }, (_, c) => (taken.has(`${r},${c}`) ? '<i>🙂</i>' : `<button data-a="s${r}_${c}" aria-label="${L[r]}${c + 1}"></button>`)).join('')}`).join('')}</div></div>
      <div class="msg ${cls}">${msg}</div><button class="link" data-a="close">Not now</button></div>`, act, (k) => { if (k === 'Escape') closeOv(); });
    const act = (a) => {
      if (a === 'close') { closeOv(); return; }
      const [r, c] = a.slice(1).split('_').map(Number);
      if (r === tk.r && c === tk.c) {
        got++; taken.add(`${r},${c}`); sfx.ok(); stat('maps', true); cls = 'ok'; msg = got < need ? 'Yes! Here comes the next guest...' : 'Everyone is in the right seat! ✔';
        if (got === need) { render(); setTimeout(() => { closeOv(); onDone(); }, 800); return; }
        ticket();
      } else { sfx.no(); stat('maps', false); cls = 'no'; msg = `That is ${L[r]}${c + 1}. The ticket says: ${tk.text}.`; }
      render();
    };
    render();
  }
  function compassPuzzle(onDone, { mode = 'boat', need = 2 } = {}) { // North is up. boat: steer past rocks; map: follow the directions, then dig
    const d = S.diff, N = { easy: 5, medium: 6, hard: 7 }[d] + (S.level >= 8 ? 1 : 0);
    const DIR = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }, NAME = { N: 'North', E: 'East', S: 'South', W: 'West' };
    let got = 0, msg = '', cls = '', g;
    const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
    const reach = (a, b, rocks) => { const seen = new Set([a.join()]), q = [a]; while (q.length) { const [x, y] = q.shift(); if (x === b[0] && y === b[1]) return true; for (const [dx, dy] of Object.values(DIR)) { const k = `${x + dx},${y + dy}`; if (inside(x + dx, y + dy) && !rocks.has(k) && !seen.has(k)) { seen.add(k); q.push([x + dx, y + dy]); } } } return false; };
    const round = () => {
      if (mode === 'boat') {
        for (;;) {
          const start = [0, N - 1], goal = [N - 1, rnd(0, Math.floor(N / 2))], rocks = new Set(), nR = Math.floor(N * N * { easy: 0.15, medium: 0.22, hard: 0.28 }[d]);
          while (rocks.size < nR) { const k = `${rnd(0, N - 1)},${rnd(0, N - 1)}`; if (k !== start.join() && k !== goal.join()) rocks.add(k); }
          if (reach(start, goal, rocks)) { g = { pos: [...start], start, goal, rocks }; return; }
        }
      }
      for (;;) {
        const start = [rnd(0, N - 1), rnd(0, N - 1)], steps = [], n = { easy: 2, medium: 3, hard: 4 }[d]; let p = [...start], ok = true;
        for (let i = 0; i < n && ok; i++) {
          const k = 'NESW'[rnd(0, 3)], len = rnd(1, d === 'easy' ? 2 : 3), q2 = [p[0] + DIR[k][0] * len, p[1] + DIR[k][1] * len];
          if (!inside(...q2) || (steps.length && steps[steps.length - 1][0] === k)) ok = false; else { steps.push([k, len]); p = q2; }
        }
        if (ok && p.join() !== start.join()) { g = { pos: [...start], start, goal: p, steps, rocks: new Set() }; return; }
      }
    };
    round();
    const cell = (x, y) => {
      if (g.pos[0] === x && g.pos[1] === y) return `<i class="me">${mode === 'boat' ? '⛵' : '🧒'}</i>`;
      if (mode === 'boat' && x === g.goal[0] && y === g.goal[1]) return '<i class="goal">⚓</i>';
      if (g.rocks.has(`${x},${y}`)) return '<i class="rock"></i>';
      if (mode === 'map' && x === g.start[0] && y === g.start[1]) return '<i>🌴</i>';
      return '<i></i>';
    };
    const render = () => openOv(`<div class="card"><h3>${mode === 'boat' ? '🧭 Steer the boat home' : "🗺️ Grandpa Joe's treasure map"}</h3>
      <p>${mode === 'boat' ? 'Get the boat to the harbour ⚓. North is up. Mind the rocks!' : 'Start at the palm tree 🌴. North is up. Follow the directions, then dig!'}</p>
      <div class="lights">${Array.from({ length: need }, (_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('')}</div>
      ${mode === 'map' ? `<ol class="dirs">${g.steps.map(([k, n]) => `<li>Go ${n} step${n > 1 ? 's' : ''} <b>${NAME[k]}</b></li>`).join('')}</ol>` : ''}
      <div class="cmap ${mode}" style="grid-template-columns:repeat(${N},1fr)">${Array.from({ length: N * N }, (_, i) => cell(i % N, Math.floor(i / N))).join('')}</div>
      <div class="rose"><span></span><button data-a="N">N ⬆</button><span></span><button data-a="W">⬅ W</button>${mode === 'map' ? '<button class="dig" data-a="dig">⛏ Dig</button>' : '<span class="c">🧭</span>'}<button data-a="E">E ➡</button><span></span><button data-a="S">S ⬇</button><span></span></div>
      <div class="msg ${cls}">${msg}</div>${mode === 'map' ? '<button class="link" data-a="reset">Back to the palm tree</button> · ' : ''}<button class="link" data-a="close">Not now</button></div>`, act,
    (k) => { const m = { ArrowUp: 'N', ArrowDown: 'S', ArrowLeft: 'W', ArrowRight: 'E', Enter: 'dig', ' ': 'dig' }[k]; if (m && (m !== 'dig' || mode === 'map')) act(m); else if (k === 'Escape') closeOv(); });
    const win = (text) => {
      got++; sfx.ok(); stat('maps', true); cls = 'ok'; msg = text;
      if (got === need) { render(); setTimeout(() => { closeOv(); onDone(); }, 900); return; }
      round(); render();
    };
    const act = (a) => {
      if (a === 'close') { closeOv(); return; }
      if (a === 'reset') { g.pos = [...g.start]; msg = ''; render(); return; }
      if (a === 'dig') { if (g.pos.join() === g.goal.join()) win('You found it! ✔ Here is the next map...'); else { sfx.no(); stat('maps', false); cls = 'no'; msg = 'Nothing here... Back to the palm tree and try again!'; g.pos = [...g.start]; render(); } return; }
      const [dx, dy] = DIR[a], x = g.pos[0] + dx, y = g.pos[1] + dy;
      if (!inside(x, y)) { sfx.no(); cls = 'no'; msg = 'That is the edge of the map!'; }
      else if (g.rocks.has(`${x},${y}`)) { sfx.no(); cls = 'no'; msg = 'Bump! A rock. Try another way.'; }
      else { g.pos = [x, y]; sfx.tap(); msg = ''; if (mode === 'boat' && x === g.goal[0] && y === g.goal[1]) { win('Home safe! ✔ Here comes the next boat...'); return; } }
      render();
    };
    render();
  }

  function makeDoor() { // the museum keypad: a little harder than the sums on Maple Street
    const d = S.diff, k = Math.random();
    if (d === 'easy') { if (k < 0.5) { const a = rnd(11, 39), b = rnd(5, 50 - a > 5 ? 50 - a : 6); return { text: `${a} + ${b}`, ans: a + b }; } const a = rnd(20, 50), b = rnd(3, a - 5); return { text: `${a} − ${b}`, ans: a - b }; }
    if (d === 'medium') { if (k < 0.5) { const a = rnd(3, 10), b = rnd(3, 10); return { text: `${a} × ${b}`, ans: a * b }; } if (k < 0.75) { const a = rnd(25, 75), b = rnd(15, 99 - a); return { text: `${a} + ${b}`, ans: a + b }; } const a = rnd(50, 99), b = rnd(12, a - 10); return { text: `${a} − ${b}`, ans: a - b }; }
    if (k < 0.4) { const a = rnd(12, 25), b = rnd(3, 9); return { text: `${a} × ${b}`, ans: a * b }; }
    if (k < 0.7) { const b = rnd(3, 12), c = rnd(4, 12); return { text: `${b * c} ÷ ${b}`, ans: c }; }
    const a = rnd(120, 480), b = rnd(45, 199); return { text: `${a} + ${b}`, ans: a + b };
  }
  function makeDino() { // dinosaur word problems
    const d = S.diff, k = Math.random();
    if (d === 'easy') {
      if (k < 0.5) { const a = rnd(6, 20), b = rnd(5, 20); return { ...st(`There are ${a} bones in one box and ${b} in another box. How many bones in all?`, a + b), col: [a, '+', b] }; }
      const n = rnd(14, 30); return { ...st(`A dinosaur egg is ${n} cm long. A hen's egg is 6 cm long. How many cm longer is the dinosaur egg?`, n - 6), col: [n, '−', 6] };
    }
    if (d === 'medium') {
      if (k < 0.35) { const n = rnd(22, 27); return { ...st(`A Diplodocus was ${n} metres long. A bus is 10 metres long. How many metres longer was the Diplodocus?`, n - 10), col: [n, '−', 10] }; }
      if (k < 0.7) { const sp = rnd(3, 9), h = rnd(2, 5); return { ...st(`A T. rex could walk ${sp} km in one hour. How far could it walk in ${h} hours, in km?`, sp * h), hp: hMul(sp, h) }; }
      const b = rnd(2, 6), e = rnd(3, 9); return { ...st(`${b * e} bones are shared equally into ${b} boxes. How many bones go in each box?`, e), hp: hDiv(b * e, b) };
    }
    if (k < 0.4) { const n = rnd(12, 25), t = rnd(3, 9); return { ...st(`One tray holds ${n} dinosaur teeth. How many teeth are in ${t} trays?`, n * t), hp: hMul(n, t) }; }
    if (k < 0.7) { const sh = rnd(6, 12), e = rnd(6, 12); return { ...st(`The museum has ${sh * e} fossils on ${sh} shelves, the same number on each shelf. How many fossils are on one shelf?`, e), hp: hDiv(sh * e, sh) }; }
    const l = rnd(24, 30), t = rnd(12, 14); return { ...st(`A Diplodocus was ${l} metres long. Its tail alone was ${t} metres. How long was the rest of its body, in metres?`, l - t), col: [l, '−', t] };
  }
  const SPACE = [ // [question, answer, wrong answers, 0 = easy]
    ['Which planet do we live on?', 'Earth', ['Mars', 'The Moon'], 0], ['What is the Sun?', 'A star', ['A planet', 'A moon'], 0],
    ['Which planet is called the red planet?', 'Mars', ['Venus', 'Jupiter'], 0], ['What goes around the Earth?', 'The Moon', ['The Sun', 'Mars'], 0],
    ['Which is the biggest planet?', 'Jupiter', ['Earth', 'Mercury'], 0], ['Which planet has big rings?', 'Saturn', ['Mars', 'Earth'], 0],
    ['Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Neptune'], 1], ['How many planets go around our Sun?', '8', ['5', '12'], 1],
    ['How long does the Earth take to go once around the Sun?', 'One year', ['One day', 'One month'], 1], ['Who were the first people to walk on the Moon?', 'Astronauts in 1969', ['Knights in 1066', 'Pilots in 1903'], 1],
    ['Why can we see the Moon at night?', 'Sunlight shines on it', ['It makes its own light', 'It is on fire'], 1], ['Which planet is the coldest and furthest from the Sun?', 'Neptune', ['Mercury', 'Mars'], 1],
  ];
  let spaceLeft = [];
  function makeSpace() {
    if (!spaceLeft.length) spaceLeft = shuffle(SPACE.filter((f) => S.diff !== 'easy' || f[3] === 0));
    const [qq, a, w] = spaceLeft.pop(), { options, ans } = mix(a, w);
    return { q: `<div>🪐 ${qq}</div>`, options, ans, wide: true, explain: `the answer was: ${a}.` };
  }
  function makeGlyph() { // picture writing: each symbol stands for a number
    const d = S.diff, sy = shuffle(['🦅', '🐍', '👁️', '🌙', '☀️', '🐞']).slice(0, 2), [lo, hi] = d === 'easy' ? [1, 5] : d === 'medium' ? [2, 9] : [3, 12];
    const v = [rnd(lo, hi), rnd(lo, hi)];
    let text, ans, hp;
    if (d === 'easy') { text = `${sy[0]} + ${sy[1]} + ${sy[1]}`; ans = v[0] + 2 * v[1]; hp = [...hAdd(v[0], '+', v[1], `Put in the numbers: ${v[0]} + ${v[1]} + ${v[1]}. First:`), ...hAdd(v[0] + v[1], '+', v[1], 'Then add the last one:')]; }
    else if (d === 'medium') { if (v[0] < v[1]) v.reverse(); text = `${sy[0]} + ${sy[0]} − ${sy[1]}`; ans = 2 * v[0] - v[1]; hp = [...hAdd(v[0], '+', v[0], `Put in the numbers: ${v[0]} + ${v[0]} − ${v[1]}. First:`), ...hAdd(2 * v[0], '−', v[1], 'Then take away:')]; }
    else { text = `${sy[0]} × ${sy[1]} + ${sy[0]}`; ans = v[0] * v[1] + v[0]; hp = [...hMul(v[0], v[1], `Put in the numbers: ${v[0]} × ${v[1]} + ${v[0]}. Times first.`), ...hAdd(v[0] * v[1], '+', v[0], 'Then add:')]; }
    const wrongs = shuffle([...new Set([ans + 1, ans - 1, ans + v[1], ans - v[0], ans + 2].filter((x) => x !== ans && x >= 0))]).slice(0, 3);
    const { options, ans: ai } = mix(String(ans), wrongs.map(String));
    return { q: `<div class="glyphs"><span>${sy[0]} = ${v[0]}</span><span>${sy[1]} = ${v[1]}</span></div><div class="big2">${text} = ?</div>`, options, ans: ai, hp, explain: `${text.replace(sy[0], v[0]).replaceAll(sy[0], v[0]).replaceAll(sy[1], v[1])} = ${ans}.` };
  }
  function makeShop() { // the museum gift shop, in pence
    const d = S.diff, k = Math.random();
    if (d === 'easy') {
      if (k < 0.5) { const a = rnd(2, 6) * 5, b = rnd(2, 6) * 5; return { ...st(`A postcard costs ${a}p and a sticker costs ${b}p. How much together, in p?`, a + b), col: [a, '+', b] }; }
      const a = rnd(3, 9) * 5; return { ...st(`A dinosaur badge costs ${a}p. You pay with a 50p coin. How much change, in p?`, 50 - a), col: [50, '−', a] };
    }
    if (d === 'medium') {
      if (k < 0.5) { const a = rnd(3, 9) * 5, n = rnd(2, 4); return { ...st(`A space pencil costs ${a}p. How much for ${n} pencils, in p?`, a * n), hp: hMul(a, n) }; }
      const a = rnd(5, 19) * 5; return { ...st(`A rubber shaped like a mummy costs ${a}p. You pay with £1 (100p). How much change, in p?`, 100 - a), col: [100, '−', a] };
    }
    if (k < 0.5) { const pd = rnd(2, 4), pc = [25, 50, 75][rnd(0, 2)], n = rnd(2, 3), c = pd * 100 + pc; return { ...st(`A toy dinosaur costs £${pd}.${pc}. You buy ${n}. How much is that in pence?`, c * n), hp: hMul(c, n) }; }
    const b = rnd(150, 299), pen = rnd(4, 9) * 10; return { ...st(`You have £5 (500p). You buy a book for ${b}p and a pen for ${pen}p. How much is left, in p?`, 500 - b - pen), hp: [...hAdd(500, '−', b, 'First the book:'), ...hAdd(500 - b, '−', pen, 'Then the pen:')] };
  }
  const HISTORY = [['🦖', 'Dinosaurs', 66e6], ['🔺', 'The pyramids of Egypt', 4500], ['🏛️', 'The Romans', 2000], ['🏰', 'Castles with knights', 900], ['📜', 'The first printed books', 570],
    ['🚂', 'Steam trains', 200], ['🚗', 'Cars', 140], ['✈️', 'Aeroplanes', 120], ['📺', 'Television', 100], ['🚀', 'People on the Moon', 57], ['📱', 'Mobile phones', 40]];
  function makeHistory() { // which came first?
    const d = S.diff; let pick;
    for (;;) {
      pick = shuffle([...HISTORY.keys()]).slice(0, d === 'easy' ? 2 : 3).sort((a, b) => a - b);
      const gap = Math.min(...pick.slice(1).map((x, i) => x - pick[i]));
      if (d === 'easy' ? gap >= 3 : d === 'medium' ? gap >= 2 : gap >= 1) break;
    }
    const first = HISTORY[pick[0]], opts = shuffle(pick.map((i) => `${HISTORY[i][0]} ${HISTORY[i][1]}`));
    return { q: '<div>⏳ Which came first, longest ago?</div>', options: opts, ans: opts.indexOf(`${first[0]} ${first[1]}`), wide: true, explain: `${first[1]} came first.` };
  }

  /* ---------------- the maths road, M1: questions by age (5-6, 7-8, 9-10) ----------------
   * Ideas from free-tt: missing numbers ("? × 10 = 70"), its age 7-8 sets (tables 2, 5, 10), sums up to 20 for the youngest. */
  const num = (n) => (n >= 1000 ? n.toLocaleString('en-GB') : String(n));
  const pick = (a) => a[rnd(0, a.length - 1)];
  const stq = (text, ans) => ({ text, ans, story: true });
  const blocks = (h, t, o) => `<div class="pv">${'<i class="h">100</i>'.repeat(h)}${'<i class="t">10</i>'.repeat(t)}${'<i class="o"></i>'.repeat(o)}</div>`;
  function makeCount() { // Tom's timber yard: place value
    const b = ageBand(), k = Math.random();
    if (b === '5-6') {
      if (k < 0.35) { const o = rnd(3, 10); return { ...stq(`${blocks(0, 0, o)}How many planks?`, o), hp: hBlocks(0, 0, o) }; }
      const t = rnd(1, 2), o = rnd(1, 9);
      if (k < 0.75) return { ...stq(`${blocks(0, t, o)}A bundle has 10 planks. How many planks?`, t * 10 + o), hp: hBlocks(0, t, o) };
      return { ...stq(`${t} ten${t > 1 ? 's' : ''} and ${o} one${o > 1 ? 's' : ''} make...`, t * 10 + o), hp: hBlocks(0, t, o, 'Count the tens in 10s, then the ones in 1s.') };
    }
    if (b === '7-8') {
      const t = rnd(2, 9); let o = rnd(1, 9); if (o === t) o = (o % 9) + 1;
      const n = t * 10 + o;
      if (k < 0.35) return { ...stq(`${blocks(0, t, o)}How many planks?`, n), hp: hBlocks(0, t, o) };
      if (k < 0.65) return { ...stq(`${t} tens and ${o} ones make...`, n), hp: hBlocks(0, t, o, 'Count the tens in 10s, then the ones in 1s.') };
      if (k < 0.85) return { ...stq(`In <b>${n}</b>, what is the <b>${t}</b> worth?`, t * 10), hp: hWorth([t, o], 0) };
      return { ...stq(`How many tens are in <b>${t * 10}</b>?`, t), hp: hTens(t * 10) };
    }
    if (k < 0.25) { const h = rnd(1, 3), t = rnd(1, 5), o = rnd(1, 9); return { ...stq(`${blocks(h, t, o)}A crate has 100 planks, a bundle has 10. How many planks?`, h * 100 + t * 10 + o), hp: hBlocks(h, t, o) }; }
    if (k < 0.5) { const th = rnd(1, 9), h = rnd(0, 9), t = rnd(0, 9), o = rnd(1, 9); return { ...stq(`${th} thousands, ${h} hundreds, ${t} tens and ${o} ones make...`, th * 1000 + h * 100 + t * 10 + o), hp: hPlace([th, h, t, o]) }; }
    if (k < 0.8) { const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), i = rnd(0, 3); return { ...stq(`In <b>${num(+d.join(''))}</b>, what is the <b>${d[i]}</b> worth?`, d[i] * 10 ** (3 - i)), hp: hWorth(d, i) }; }
    const t = rnd(12, 95); return { ...stq(`How many tens are in <b>${t * 10}</b>?`, t), hp: hTens(t * 10) };
  }
  function makeTrail() { // Finn's stepping stones: missing numbers, counting in steps
    const b = ageBand(), k = Math.random();
    const seq = (start, step) => { const gap = rnd(1, 3), xs = [0, 1, 2, 3, 4].map((i) => start + i * step); return { ...stq(`<div class="stones">${xs.map((x, i) => `<i>${i === gap ? '?' : num(x)}</i>`).join('')}</div>Which number is missing?`, xs[gap]), hp: hTrail(xs, gap, step) }; };
    if (b === '5-6') {
      if (k < 0.45) return seq(rnd(0, 15), 1);
      if (k < 0.6) return seq(rnd(10, 20), -1);
      if (k < 0.7) return seq(rnd(0, 5) * 2, 2);
      const n = rnd(2, 19); return k < 0.85 ? { ...stq(`What is one more than <b>${n}</b>?`, n + 1), hp: hAdd(n, '+', 1) } : { ...stq(`What is one less than <b>${n}</b>?`, n - 1), hp: hAdd(n, '−', 1) };
    }
    if (b === '7-8') {
      if (k < 0.2) return seq(rnd(0, 10) * 2, 2);
      if (k < 0.4) return seq(rnd(0, 10) * 5, 5);
      if (k < 0.6) return seq(rnd(1, 50), 10);
      if (k < 0.7) return seq(rnd(60, 99), -10);
      const n = rnd(11, 89); return k < 0.85 ? { ...stq(`What is 10 more than <b>${n}</b>?`, n + 10), hp: hAdd(n, '+', 10) } : { ...stq(`What is 10 less than <b>${n}</b>?`, n - 10), hp: hAdd(n, '−', 10) };
    }
    if (k < 0.15) return seq(rnd(0, 20) * 25, 25);
    if (k < 0.3) return seq(rnd(1, 40) * 50, 50);
    if (k < 0.45) return seq(rnd(100, 900), 100);
    if (k < 0.55) return seq(rnd(97, 99) * 10, 10);
    if (k < 0.65) return seq(rnd(1, 4) * 1000 + rnd(0, 9) * 100, 1000);
    if (k < 0.75) return seq(rnd(500, 999), -100);
    const n = rnd(1100, 8900), d = pick([100, 1000]);
    return k < 0.88 ? { ...stq(`What is ${num(d)} more than <b>${num(n)}</b>?`, n + d), hp: hAdd(n, '+', d) } : { ...stq(`What is ${num(d)} less than <b>${num(n)}</b>?`, n - d), hp: hAdd(n, '−', d) };
  }
  function makeMill() { // Mo's watermill: adding and taking away
    const b = ageBand(), k = Math.random();
    if (b === '5-6') {
      if (k < 0.35) { const a = rnd(2, 7), c = rnd(1, 10 - a); return { ...stq(`Mo has ${a} sacks of flour. He fills ${c} more. How many sacks now?`, a + c), col: [a, '+', c] }; }
      if (k < 0.7) { const a = rnd(5, 10), c = rnd(1, a - 1); return { ...stq(`There are ${a} ducks on the mill pond. ${c} swim away. How many are left?`, a - c), col: [a, '−', c] }; }
      const a = rnd(3, 9), c = rnd(2, 9); return { ...stq(`The wheel has ${a} red buckets and ${c} blue buckets. How many buckets?`, a + c), col: [a, '+', c] };
    }
    if (b === '7-8') {
      if (k < 0.35) { const a = rnd(15, 58), c = rnd(12, 39); return { ...stq(`The mill makes ${a} bags of flour in the morning and ${c} in the afternoon. How many bags?`, a + c), col: [a, '+', c] }; }
      if (k < 0.7) { const a = rnd(40, 95), c = rnd(13, a - 10); return { ...stq(`Mo bakes ${a} loaves. He sells ${c}. How many loaves are left?`, a - c), col: [a, '−', c] }; }
      const a = rnd(20, 45), c = rnd(a + 8, 90); return { ...stq(`Mo's cart holds ${c} sacks. ${a} are on it. How many more fit?`, c - a), col: [c, '−', a] };
    }
    if (k < 0.3) { const a = rnd(125, 480), c = rnd(115, 460); return { ...stq(`The mill made ${a} kg of flour on Monday and ${c} kg on Tuesday. How many kg in total?`, a + c), col: [a, '+', c] }; }
    if (k < 0.6) { const a = rnd(11, 25) * 100, c = rnd(150, 950); return { ...stq(`Mo had ${num(a)} kg of grain. He used ${c} kg. How many kg are left?`, a - c), col: [a, '−', c] }; }
    if (k < 0.8) { const a = rnd(210, 790); return { ...stq(`A barge can carry 1,000 kg. ${a} kg are on it. How many more kg fit?`, 1000 - a), col: [1000, '−', a] }; }
    const a = rnd(1200, 4800), c = rnd(1100, 3900); return { ...stq(`${num(a)} people visited the mill in spring and ${num(c)} in summer. How many people is that?`, a + c), col: [a, '+', c] };
  }
  function makeBond() { // Pearl's oars: number pairs that make 10, 20, 100 or 1,000
    const b = ageBand(), k = Math.random();
    let tgt, a;
    if (b === '5-6') { tgt = 10; a = rnd(1, 9); } else if (b === '7-8') { if (k < 0.45) { tgt = 20; a = rnd(3, 17); } else { tgt = 100; a = rnd(1, 19) * 5; } } else if (k < 0.5) { tgt = 100; a = rnd(11, 89); } else { tgt = 1000; a = rnd(11, 89) * 10; }
    const ans = tgt - a, near = tgt <= 20 ? [1, -1, 2, -2] : tgt === 1000 ? [10, -10, 100, -100] : b === '7-8' ? [5, -5, 10, -10] : [1, -1, 10, -10];
    const o = shuffle([ans, ...shuffle(near.map((d) => ans + d).filter((x) => x >= 0 && x <= tgt)).slice(0, 3)]);
    return { q: `<div>🚣 Pearl's oar says <b class="big2">${num(a)}</b></div><div>Which oar makes <b>${num(tgt)}</b> together?</div>`, options: o.map(num), ans: o.indexOf(ans), explain: `${num(a)} + ${num(ans)} = ${num(tgt)}.`, col: [tgt, '−', a] };
  }
  function makeGate() { // the bridge lock: a bit of everything, with missing numbers like in free-tt
    const b = ageBand(), k = Math.random(), eq = (t, ans) => stq(`<span class="eq">${t}</span>`, ans);
    if (b === '5-6') {
      if (k < 0.3) { const a = rnd(1, 6), c = rnd(1, 10 - a); return eq(`? + ${c} = ${a + c}`, a); }
      if (k < 0.55) { const a = rnd(5, 10), c = rnd(1, a - 1); return eq(`${a} − ? = ${a - c}`, c); }
      if (k < 0.8) { const a = rnd(2, 10), c = rnd(1, 10); return { text: `${a} + ${c}`, ans: a + c }; }
      const t = rnd(1, 2), o = rnd(0, 9); return { ...stq(`${blocks(0, t, o)}How many planks?`, t * 10 + o), hp: hBlocks(0, t, o) };
    }
    if (b === '7-8') {
      if (k < 0.25) { const a = rnd(11, 59), c = rnd(10, 40); return eq(`? + ${c} = ${a + c}`, a); }
      if (k < 0.45) { const a = rnd(40, 99), c = rnd(11, a - 10); return eq(`${a} − ? = ${a - c}`, c); }
      if (k < 0.65) { const n = rnd(1, 12); return Math.random() < 0.5 ? eq(`? × 10 = ${n * 10}`, n) : eq(`10 × ? = ${n * 10}`, n); }
      if (k < 0.85) { const a = rnd(25, 68), c = rnd(15, 31); return { text: `${a} + ${c}`, ans: a + c }; }
      const a = rnd(50, 99), c = rnd(12, 39); return { text: `${a} − ${c}`, ans: a - c };
    }
    if (k < 0.2) { const a = rnd(110, 690), c = rnd(105, 300); return eq(`? + ${c} = ${a + c}`, a); }
    if (k < 0.35) { const c = rnd(120, 880); return eq(`1,000 − ? = ${1000 - c}`, c); }
    if (k < 0.5) { const n = rnd(12, 99); return { text: `${n} × 10`, ans: n * 10 }; }
    if (k < 0.65) { const n = rnd(12, 89); return eq(`? × 100 = ${num(n * 100)}`, n); }
    if (k < 0.75) { const n = rnd(12, 89); return { text: `${num(n * 100)} ÷ 100`, ans: n }; }
    if (k < 0.88) { const a = rnd(245, 689), c = rnd(156, 299); return { text: `${a} + ${c}`, ans: a + c }; }
    const a = rnd(500, 999), c = rnd(126, 399); return { text: `${a} − ${c}`, ans: a - c };
  }
  function openMuseumDoor() {
    mathsLock(() => { S.flags.door9 = true; sfx.win(); save(); say(['Beep beep... click! The big museum door swings open.'], null); },
      { title: '🔢 The museum door', intro: 'The keypad wants sums. Get them all right and the door opens!', need: { easy: 3, medium: 4, hard: 5 }[S.diff], gen: makeDoor });
  }

  /* ---------------- quests of levels 5-9 (data) ---------------- */
  const spellByDiff = (words) => words[{ easy: 0, medium: 1, hard: 2 }[S.diff]];
  const nItem = (k) => S.bag[k] || 0;
  const QDEF = {
    // Mega Mall, level 5: power cut
    fuses: { npc: 'dev', task: 'find 3 fuses', text: 'Dev: find 3 fuses and fix the fuse box (number patterns)',
      intro: ["Hi, I'm Dev, the electrician. The storm blew all the fuses!", 'That is why it is so dark in here.', 'Can you find 3 fuses? Then fix the fuse box here in the office. Its lock asks for number patterns!'],
      need: { fuse: 3 }, at: [2.8, 16.5, '⚡', 'Fuses', 60], look: 'The fuse box. No power at all.', hint: () => `You have ${nItem('fuse')} of 3 fuses. Look in the shops!`,
      puzzle: (ok) => choiceQuiz({ title: '⚡ Fuse box lock', intro: 'Which number is missing?', need: 3, gen: () => makePattern('num'), onDone: ok }),
      done: 'Click... the lights come on all over the mall!', thanks: 'Let there be light!' },
    change: { npc: 'ade', task: 'help at the toy shop', text: 'Mr Ade: work out the change for his customers (money)',
      intro: ["Welcome to Ade's Toys! The power is out, so my till does not work.", 'Can you work out the change for my customers?'],
      puzzle: (ok) => mathsLock(ok, { title: '🪙 Change, please!', intro: 'Work out the change. Answer in pence (p).', need: 4, gen: makeMoney }),
      done: 'Every customer got the right change! Mr Ade gives you a juice.', reward: { juice: 1 }, thanks: 'Toys for everyone!' },
    clock: { npc: 'tilly', task: 'read the clocks', text: 'Ms Tilly: tell the time on her clocks',
      intro: ['Oh dear, all my clocks stopped in the power cut!', 'Can you tell me what time each clock shows?'],
      puzzle: (ok) => choiceQuiz({ title: '🕰️ What time is it?', intro: 'Tap the right time.', need: 4, gen: makeClock, onDone: ok, skill: 'time' }),
      done: 'All the clocks are right again! Ms Tilly gives you a bottle of water.', reward: { water: 1 }, thanks: 'Tick tock, tick tock!' },
    lost: { npc: 'ella', task: "find Ella's dad", text: 'Ella: help her find her dad', follow: { npc: 'ella' }, to: 'okoro',
      intro: ["*sniff* I can't find my dad!", 'He went to get lunch... and then the lights went out.', 'Can you help me find him? I will stay with you.'],
      hint: () => 'Is my dad at the food court? He loves lunch!', done: 'Ella runs to her dad! Mr Okoro gives you a sandwich.', reward: { sandwich: 1 }, thanks: 'I will never let go of Dad again!' },
    pump: { npc: 'mo', task: 'fix the fountain', text: 'Mo: fix the fountain pump (pipe + tape)',
      intro: ['I keep this mall sparkling clean. But the storm broke the fountain pump!', 'Find a new pipe and some tape, then fix the pump at the fountain.', 'When it works, you can drink from it.'],
      need: { pipe: 1, tape: 1 }, at: [12.5, 12.7, '🔧', 'Fix', 70], look: 'The fountain is dry. The pump is broken.',
      hint: () => `You need a pipe and tape. ${has('pipe') ? 'You have the pipe!' : ''} ${has('tape') ? 'You have the tape!' : ''}`,
      done: 'Whoosh! The fountain works again. Now you can drink here!', thanks: 'Sparkling!' },
    list: { npc: 'ivy', task: "find Grandma Ivy's shopping", text: 'Grandma Ivy: find milk, bread, cheese and a banana',
      intro: ['Hello, dearie. I came to do my shopping, but in the dark I dropped everything!', 'Can you find my milk, bread, cheese and a banana?'],
      need: { milk: 1, bread: 1, cheese: 1, banana: 1 },
      puzzle: (ok) => spelling(spellByDiff(['BREAD', 'CHEESE', 'BANANA']), ok, "📝 Fix Grandma Ivy's list"),
      done: 'Grandma Ivy is so happy! She gives you 2 sandwiches.', reward: { sandwich: 2 }, thanks: 'You are a treasure, dearie.' },
    // Mega Mall, level 6: grand reopening
    pizza: { npc: 'luca', task: 'share the pizza', text: 'Luca: share out the pizza fairly (fractions)',
      intro: ['Ciao! I am Luca. For the grand reopening I made lots of pizza!', 'Help me share it out fairly.'],
      puzzle: (ok) => mathsLock(ok, { title: '🍕 Fair shares', intro: 'Help Luca share the pizza.', need: 4, gen: makeFraction }),
      done: 'Perfect shares! Luca gives you 2 slices of pizza.', reward: { pizza: 2 }, thanks: 'Buon appetito!' },
    seats: { npc: 'nina', task: 'help at the cinema', text: 'Nina: show the guests to their cinema seats',
      intro: ['Welcome to the cinema! The first film starts soon.', 'Can you help the guests find their seats?'],
      puzzle: (ok) => seatPuzzle(ok, S.diff === 'hard' ? 4 : 3), done: 'Everyone is in the right seat. Nina gives you a juice.', reward: { juice: 1 }, thanks: 'Shhh, the film is starting!' },
    measure: { npc: 'otis', task: 'measure the shelves', text: 'Mr Otis: help measure for new book shelves (cm and metres)',
      intro: ['Hello! I am building new shelves for my book corner.', 'Can you help me with the measuring?'],
      puzzle: (ok) => mathsLock(ok, { title: '📏 Measuring', intro: 'Help Mr Otis measure.', need: 4, gen: makeMeasure }),
      done: 'The shelves fit perfectly! Mr Otis gives you a bottle of water.', reward: { water: 1 }, thanks: 'Happy reading!' },
    plants: { npc: 'fern', task: 'water the roof garden', text: 'Fern: water the 4 planters (fill the watering can at the tap)',
      intro: ['Hello! I look after the roof garden.', 'The plants are thirsty after the storm... like you, probably!', 'Find my watering can, fill it at the tap and water all 4 planters.'],
      spots: [[6.0, 33.4], [6.0, 36.4], [23.0, 33.4], [23.0, 36.4]], flag: 'plants', spotIcon: '🚿', spotLabel: 'Water', look: 'A dry planter.',
      spotUse: () => {
        if (!has('can')) { say(['You need the watering can.'], null); return false; }
        if (!S.canWater) { say(['The watering can is empty. Fill it at the tap.'], null); return false; }
        S.canWater--; return true;
      },
      onFinish: () => { if (has('can')) useItem('can'); S.canWater = 0; },
      hint: () => `${spotsDone('plants')} of 4 planters watered. ${has('can') ? (S.canWater ? `Your can has water for ${S.canWater} more.` : 'Fill the can at the tap.') : 'Find the watering can first.'}`,
      done: 'All the planters are blooming! Fern gives you a bottle of water.', reward: { water: 1 }, thanks: 'Smell those flowers!' },
    balloons: { npc: 'bea', task: 'find 5 balloons', text: 'Bea: find 5 balloons and hang them on the arch in a colour pattern',
      intro: ['I am Bea, the party planner! We need balloons for the arch.', 'Find 5 balloons. Then hang them on the arch in the right colour pattern!'],
      need: { balloon: 5 }, at: [14.5, 34.6, '🎈', 'Arch', 70], look: 'An empty balloon arch.', hint: () => `You have ${nItem('balloon')} of 5 balloons. Look upstairs and downstairs!`,
      puzzle: (ok) => choiceQuiz({ title: '🎈 Balloon patterns', intro: 'Which colour comes in the gap?', need: 3, gen: () => makePattern('color'), onDone: ok }),
      done: 'The balloon arch looks amazing!', thanks: 'What a pretty arch!' },
    opening: { npc: 'lin', task: 'find a ribbon and big scissors', text: 'Mayor Lin: bring a ribbon and big scissors for the opening',
      intro: ['Good day! I am Mayor Lin. I will open the mall today!', 'But I need a ribbon and some big scissors. Can you find them?'],
      need: { ribbon: 1, scissors: 1 }, done: 'Mayor Lin ties the ribbon. Ready for the big moment!', thanks: 'Snip snip, soon!' },
    // the seaside, level 7: the harbour
    lamp: { npc: 'nell', task: 'fix the lighthouse', text: 'Captain Nell: fix the lighthouse lamp (lens + 2 batteries)',
      intro: ['Ahoy! I am Captain Nell, the lighthouse keeper.', 'The storm smashed the lamp. Without it, boats cannot find the harbour at night!', 'Find a new lens and 2 batteries. The lamp flashes a number code: work out the pattern!'],
      need: { lens: 1, battery: 2 }, at: [25.5, 22.5, '💡', 'Lamp', 64], look: 'The lighthouse is dark.', hint: () => `You need a lens and 2 batteries. You have ${nItem('lens')} lens and ${nItem('battery')} batteries.`,
      puzzle: (ok) => choiceQuiz({ title: '💡 The flashing code', intro: 'Which number is missing?', need: 4, gen: () => makePattern('num'), onDone: ok }),
      done: 'The lighthouse shines again! Captain Nell salutes you.', reward: { water: 1 }, thanks: 'Ships will be safe tonight.' },
    nets: { npc: 'tom', task: 'fix the fishing nets', text: 'Fisher Tom: fix his nets (4 floats + rope) from the little pier',
      intro: ['Morning! Look at my boat: the storm tangled all my nets.', 'I need 4 floats and a rope. The floats washed up on the beach.', 'Then fix the nets from the little pier.'],
      need: { float: 4, rope: 1 }, at: [5.6, 16.5, '🎣', 'Nets', 70], look: 'A fishing boat full of tangled nets.', hint: () => `You have ${nItem('float')} of 4 floats${has('rope') ? ' and a rope' : ', and you need a rope'}.`,
      done: 'The nets are fixed! Tom gives you fish and chips.', reward: { chips: 1 }, thanks: 'Off to sea tomorrow!' },
    compass: { npc: 'sid', task: 'steer the boats home', text: 'Sid: steer the boats home with the compass',
      intro: ['Hi! The storm pushed the little boats far out to sea.', 'Can you steer them home? Use North, East, South and West!'],
      puzzle: (ok) => compassPuzzle(ok, { mode: 'boat', need: 2 }), done: 'Both boats are home safe! Sid gives you a juice.', reward: { juice: 1 }, thanks: 'You are a real captain!' },
    flags: { npc: 'ola', task: 'hoist the signal flags', text: 'Ola: put the signal flags up in the right pattern',
      intro: ['Hello, sailor! Every morning I put the signal flags up.', 'The storm mixed them up. Can you finish each flag pattern at the flagpole?'],
      at: [16.4, 11.1, '🚩', 'Flags', 60], look: 'An empty flagpole.', hint: () => 'The flagpole is right here, on the beach.',
      puzzle: (ok) => choiceQuiz({ title: '🚩 Signal flags', intro: 'Which colour comes in the gap?', need: 4, gen: () => makePattern('color'), onDone: ok }),
      done: 'The flags are flying! Ola cheers.', thanks: 'Looking good up there!' },
    market: { npc: 'finn', task: 'help at the fish market', text: 'Finn: add up prices at the fish market (money)',
      intro: ['Fresh fish! Lovely crabs! Oh, hello! I am Finn.', 'My till washed away in the storm. Can you help me add up the prices?'],
      puzzle: (ok) => mathsLock(ok, { title: '🐟 Fish market', intro: 'Help Finn with the money.', need: 5, gen: makeMarket }),
      done: 'What a helper! Finn gives you fish and chips.', reward: { chips: 1 }, thanks: 'Fresh fish!' },
    gull: { npc: 'marge', task: "get Marge's hat back", text: "Marge: get her hat back from the seagull's nest (make a ladder)",
      intro: ['A cheeky seagull stole my hat! It took it to its nest on the tall post.', 'It is much too high. Make a ladder at the workbench: 3 sticks and a rope.'],
      stage: { at: [2.0, 11.4, '🪜', 'Nest', 60], need: { ladder: 1 }, give: 'hat', flag: 'hatGot', look: 'A seagull nest on a tall post. Is that a hat up there?',
        got: ['You climb the ladder...', 'Got it! You have the hat. (The seagull is not happy.)'] },
      need: { hat: 1 }, hint: () => (has('ladder') ? 'You have a ladder! Climb up to the nest.' : 'Sticks wash up on the beach. Then make a ladder at the workbench.'),
      done: 'Marge gets her hat back! She gives you a bottle of water.', reward: { water: 1 }, thanks: 'I will hold on to it now!' },
    // the seaside, level 8: island festival
    pools: { npc: 'kai', task: 'the rock pool quiz', text: 'Kai: answer the sea creature quiz',
      intro: ['Hi! I am Kai. I look after the rock pools.', 'Let us see what you know about sea creatures!'],
      puzzle: (ok) => choiceQuiz({ title: '🦀 Rock pool quiz', intro: 'Tap the right answer.', need: 5, gen: makeFact, onDone: ok, skill: 'nature' }),
      done: 'You are a sea expert! Kai gives you a juice.', reward: { juice: 1 }, thanks: 'Look, a starfish!' },
    castle: { npc: 'jas', task: 'build a sandcastle', text: 'Jas: build the best sandcastle (bucket + 5 shells)',
      intro: ['I want to win the sandcastle contest at the festival!', 'I need a bucket and 5 shells to decorate it. Can you help?'],
      need: { bucket: 1, shell: 5 }, at: [21.6, 30.1, '🏰', 'Build', 60], look: 'A pile of sand. It could be a castle!', hint: () => `You have ${nItem('shell')} of 5 shells${has('bucket') ? ' and a bucket' : ', and you need a bucket'}.`,
      puzzle: (ok) => spelling(spellByDiff(['CASTLE', 'SEASIDE', 'SANDCASTLE']), ok, '🏰 Write the name on the castle'),
      done: 'What a sandcastle! Jas wins first prize!', thanks: 'We won! We won!' },
    treasure: { npc: 'joe', task: 'find the treasure', text: 'Grandpa Joe: follow his map to the treasure (directions)',
      intro: ['When I was your age, I buried a treasure box on this island!', 'I still have my old map with directions. Can you follow them?'],
      puzzle: (ok) => compassPuzzle(ok, { mode: 'map', need: 2 }), done: "You found it! Inside are Grandpa Joe's old marbles... and fish and chips money!", reward: { chips: 1 }, thanks: 'Just like when I was young!' },
    seal: { npc: 'pam', task: 'help the seal pup', text: 'Ranger Pam: bring the lost seal pup to the seal rock',
      intro: ['I am Ranger Pam. A seal pup got lost on the beach in the storm!', 'Its mum is waiting by the seal rock, on the other side of the island.', 'The pup is on the beach in the far corner. Can you guide it?'],
      follow: { art: 'seal', start: [4.6, 37.6], icon: '🐾', label: 'Seal', look: 'A baby seal! It looks lost.', got: ['The seal pup barks and wiggles after you!'] },
      at: [25.0, 38.0, '🌊', 'Seal rock', 64], look: 'The seal rock. A big seal is looking at the beach.', hint: () => (S.follow === 'seal' ? 'Take the pup to the seal rock, at the bottom right of the island.' : 'The pup is on the beach in the bottom left corner.'),
      done: 'The pup splashes back to its mum! Ranger Pam is so happy.', reward: { water: 1 }, thanks: 'Safe and sound!' },
    litter: { npc: 'lena', task: 'clean the beach', text: 'Lena: pick up 6 pieces of litter and sort them for recycling',
      intro: ['The storm washed litter onto our beautiful beach!', 'Pick up 6 pieces and sort them into the right recycling bins.'],
      need: { litter: 6 }, at: [5.6, 35.3, '♻️', 'Bins', 64], look: 'Recycling bins: paper, plastic and glass.', hint: () => `You have ${nItem('litter')} of 6 pieces of litter.`,
      puzzle: (ok) => choiceQuiz({ title: '♻️ Sort the litter', intro: 'Put each piece in the right bin.', need: 6, gen: makeSort, onDone: ok, skill: 'nature' }),
      done: 'The beach is clean! Lena gives you a juice.', reward: { juice: 1 }, thanks: 'A clean beach for everyone!' },
    lanterns: { npc: 'lu', task: 'hang 4 lanterns', text: 'Mr Lu: find 4 lanterns and hang them by the stage',
      intro: ['The festival starts at sunset. We need light!', 'Find 4 lanterns and hang one on each post by the stage.'],
      spots: [[11.6, 32.8], [17.4, 32.8], [11.6, 30.4], [17.4, 30.4]], flag: 'lanterns', spotIcon: '🏮', spotLabel: 'Hang', look: 'An empty lantern post.',
      spotUse: () => { if (!has('lantern')) { say(['You need a lantern.'], null); return false; } useItem('lantern'); return true; },
      hint: () => `${spotsDone('lanterns')} of 4 lanterns hang by the stage. You have ${nItem('lantern')} more.`,
      done: 'All the lanterns glow. The festival can begin!', thanks: 'Beautiful!' },
    // the museum, level 9: museum night
    bones: { npc: 'kaur', task: 'find 4 dinosaur bones', text: 'Dr Kaur: find 4 dinosaur bones for the skeleton (dinosaur maths)',
      intro: ['Oh no, oh no! I am Dr Kaur. I look after the dinosaurs.', 'The storm shook our big skeleton and 4 bones fell off. They rolled all over the museum!', 'Find them and bring them to the skeleton. Then help me with some dinosaur sums.'],
      need: { bone: 4 }, at: [7.8, 7.6, '🦴', 'Skeleton', 80], look: 'A dinosaur skeleton. Some bones are missing!', hint: () => `You have ${nItem('bone')} of 4 bones. One rolled all the way outside!`,
      puzzle: (ok) => mathsLock(ok, { title: '🦖 Dinosaur maths', intro: 'Help Dr Kaur put the skeleton back together.', need: 4, gen: makeDino }),
      done: 'ROAR! The skeleton is complete again. Dr Kaur gives you a bottle of water.', reward: { water: 1 }, thanks: 'Isn\'t it magnificent?' },
    planets: { npc: 'ravi', task: 'find 4 planet models', text: 'Ravi: find the 4 lost planet models and answer his space quiz',
      intro: ['Hi, I am Ravi from the space room!', 'Four planets fell off our model of the solar system. Can you find them?', 'Put them back, then let us see what you know about space.'],
      need: { planet: 4 }, at: [21.8, 7.2, '🪐', 'Model', 72], look: 'A model of the Sun and the planets. Four planets are missing.', hint: () => `You have ${nItem('planet')} of 4 planets.`,
      puzzle: (ok) => choiceQuiz({ title: '🚀 Space quiz', intro: 'Tap the right answer.', need: 4, gen: makeSpace, onDone: ok, skill: 'nature' }),
      done: 'The solar system is complete! Ravi gives you a juice.', reward: { juice: 1 }, thanks: 'To infinity... and the gift shop!' },
    glyphs: { npc: 'hassan', task: 'open the tomb', text: 'Ms Hassan: read the picture writing to open the tomb (symbol maths)',
      intro: ['Welcome to ancient Egypt! I am Ms Hassan.', 'The lid of the mummy tomb slid shut in the storm. It has a secret lock with picture writing.', 'Each picture stands for a number. Work out the sums and the lid opens!'],
      at: [5.5, 19.8, '🔺', 'Tomb', 64], look: 'A golden tomb covered in picture writing.', hint: () => 'The tomb is in the middle of the Egypt room.',
      puzzle: (ok) => choiceQuiz({ title: '🔺 Picture writing', intro: 'Each picture stands for a number.', need: 4, gen: makeGlyph, onDone: ok, skill: 'maths' }),
      done: 'The lid slides open. Inside there is... a little golden cat! Ms Hassan gives you a sandwich.', reward: { sandwich: 1 }, thanks: 'Five thousand years old!' },
    paintings: { npc: 'ruby', task: 'hang 4 paintings', text: 'Ms Ruby: find 4 paintings and hang them back in the gallery',
      intro: ['Hello, I am Ms Ruby. I look after the art gallery.', 'The storm blew 4 paintings off the walls. Somebody carried them away to keep them safe...', 'but now they are all over the place! Find them and hang them back on their hooks.'],
      spots: [[21.6, 19.4], [26.0, 19.4], [21.6, 23.8], [26.0, 23.8]], flag: 'paint', spotIcon: '🖼️', spotLabel: 'Hang', look: 'An empty picture hook.',
      spotUse: () => { if (!has('painting')) { say(['You need a painting.'], null); return false; } useItem('painting'); return true; },
      hint: () => `${spotsDone('paintings')} of 4 paintings are back. You have ${nItem('painting')} more.`,
      done: 'The gallery looks beautiful again! Ms Ruby claps.', thanks: 'Art makes everyone happy!' },
    shop: { npc: 'penny', task: 'help at the gift shop', text: 'Mr Penny: work out prices at the gift shop (pounds and pence)',
      intro: ['Hello! I am Mr Penny from the gift shop.', 'My till got wet in the storm. Can you help me with the prices and the change?'],
      puzzle: (ok) => mathsLock(ok, { title: '🛍️ Gift shop', intro: 'Answer in pence (p). 100p is £1.', need: 5, gen: makeShop }),
      done: 'Every customer paid the right price! Mr Penny gives you a juice.', reward: { juice: 1 }, thanks: 'Thank you for shopping!' },
    timeline: { npc: 'bo', task: 'fix the timeline', text: 'Guard Bo: put history in order on the timeline (which came first?)',
      intro: ['Evening! I am Bo, the night guard.', 'The pictures on our history timeline fell down and got mixed up.', 'Help me put them back: which came first, longest ago?'],
      puzzle: (ok) => choiceQuiz({ title: '⏳ The timeline', intro: 'Tap the one that came first.', need: 5, gen: makeHistory, onDone: ok, skill: 'history' }),
      done: 'The timeline is back in order! Guard Bo gives you a bottle of water.', reward: { water: 1 }, thanks: 'History is safe with me!' },
    // the maths road, level 10 (M1): the number bridge. All questions follow the player's age (ageBand).
    m1count: { npc: 'tom', task: 'count the planks', text: 'Tom: count the planks at the timber yard (tens and ones)',
      intro: ['Hello! I am Tom from the timber yard.', 'I tie my planks in bundles of ten. That makes counting quick!', 'The flood washed my list away. Can you count the planks for me?'],
      puzzle: (ok) => mathsLock(ok, { title: '🪵 Count the planks', intro: byAge({ '5-6': 'Count the planks. A bundle has 10.', '7-8': 'Tens and ones.', '9-10': 'Thousands, hundreds, tens and ones.' }), need: 4, gen: makeCount, read: true }),
      done: 'Every plank is counted! Tom gives you an apple.', reward: { apple: 1 }, thanks: 'Ten, twenty, thirty... lovely!' },
    m1trail: { npc: 'finn', task: 'fix the number trail', text: 'Finn: find the missing numbers on the stepping stones',
      intro: ['Hi! I am Finn. I look after the river path.', 'The water washed the numbers off some stepping stones.', 'Which numbers are missing? Look at the numbers next to them!'],
      puzzle: (ok) => mathsLock(ok, { title: '🪨 The number trail', intro: 'Find the missing number.', need: 4, gen: makeTrail, read: true }),
      done: 'The number trail is complete again! Finn gives you a bottle of water.', reward: { water: 1 }, thanks: 'Hop, hop, hop!' },
    m1mill: { npc: 'mo', task: 'help at the watermill', text: 'Mo: help at the watermill (adding and taking away)',
      intro: ['Hello, I am Mo the miller.', 'The flood jammed my mill wheel, and all my sums got wet!', 'Can you help me add and take away? Then the wheel can turn again.'],
      puzzle: (ok) => mathsLock(ok, { title: '⚙️ The watermill', intro: 'Adding and taking away.', need: 4, gen: makeMill, read: true }),
      done: 'Splash! The mill wheel turns again. Mo gives you a sandwich.', reward: { sandwich: 1 }, thanks: 'Round and round it goes!' },
    m1boats: { npc: 'pearl', task: 'pair the oars', text: 'Pearl: find pairs of oars for the rowing boats (number pairs)',
      intro: ['Ahoy! I am Pearl. I look after the rowing boats.', 'Every oar has a number. Two oars belong together when they make the boat number.', 'The flood mixed them all up. Can you find the pairs?'],
      puzzle: (ok) => choiceQuiz({ title: '🚣 Pairs of oars', intro: 'Tap the oar that makes the boat number.', need: 4, gen: makeBond, onDone: ok, skill: 'maths', read: true }),
      done: 'All the oars are in pairs! Pearl gives you a juice.', reward: { juice: 1 }, thanks: 'Row, row, row your boat!' },
    m1bridge: { npc: 'bea', task: 'fix the bridge', text: 'Bea: bring 4 planks and open the number lock on the bridge', after: true,
      intro: ['Hi, I am Bea the builder. I am fixing the number bridge!', 'The flood took 4 planks. Can you find 4 good planks on this side of the river?', 'The bridge also has a number lock. Help everyone here first: then you are ready for it!'],
      need: { plank: 4 }, at: [15.0, 15.7, '🌉', 'Bridge', 70], look: 'The number bridge. Planks are missing and a number lock blocks the way.',
      hint: () => `You have ${nItem('plank')} of 4 planks.${lvQ().some((x) => x !== 'm1bridge' && S.q[x] !== 2) ? ' And help Tom, Finn, Mo and Pearl first!' : ' Bring them to the bridge.'}`,
      afterHint: 'The number lock is tricky! Help Tom, Finn, Mo and Pearl first.',
      puzzle: (ok) => mathsLock(ok, { title: '🌉 The bridge lock', intro: 'Every right answer puts a plank back!', need: 5, gen: makeGate, read: true }),
      onFinish: () => { S.flags.bridge10 = true; },
      done: 'Click! The number lock opens and the last plank goes in. The number bridge is fixed!', thanks: 'Off you go: Nell is waiting across the river!' },
  };
  const spotsDone = (k) => QDEF[k].spots.filter((_, i) => S.flags[`${QDEF[k].flag}${i}`]).length;
  const lvQ = () => lvQuests().filter((k) => QDEF[k]);
  const itemName = (k, n) => (n > 1 ? `${n} × ${ITEMS[k].name}` : ITEMS[k].name);
  const needsMet = (need = {}) => Object.entries(need).every(([k, v]) => has(k, v));
  const missingLine = (need = {}) => `You still need: ${Object.entries(need).filter(([k, v]) => !has(k, v)).map(([k, v]) => `${itemName(k, v)} (you have ${S.bag[k] || 0})`).join(', ')}.`;
  const hasFood = () => Object.keys(S.bag).some((k) => ITEMS[k] && ITEMS[k].food);
  const hasDrink = () => Object.keys(S.bag).some((k) => ITEMS[k] && ITEMS[k].drink);
  const followPos = (n) => { const p = trail[Math.max(0, trail.length - n)]; return p ? { x: p[0] - 4, y: p[1] + 2 } : { x: S.x - 40, y: S.y }; };
  const atNpc = (d) => !d.at && !d.to && !d.spots;
  function finishQ(k) {
    const d = QDEF[k];
    for (const [it, v] of Object.entries(d.need || {})) useItem(it, v);
    if (S.follow === k) S.follow = null;
    if (d.onFinish) d.onFinish();
    S.q[k] = 2;
    for (const [it, v] of Object.entries(d.reward || {})) addItem(it, v);
    placeNPCs(); helped(d.done);
  }
  function tryFinish(k, who = null) {
    const d = QDEF[k];
    if (d.follow && S.follow !== k) { say([d.hint()], who); return; }
    if (d.after && lvQ().some((x) => x !== k && S.q[x] !== 2)) { say([d.afterHint], who); return; }
    if (!needsMet(d.need)) { say([missingLine(d.need)], who); return; }
    if (d.puzzle) d.puzzle(() => finishQ(k)); else finishQ(k);
  }
  function bossTalk(id) {
    const L = LEVELS[S.level], fk = `boss${S.level}`;
    if (S.party) say(['What a party!'], id, openParty);
    else if (allDone()) say(L.bossReady, id, () => { S.party = true; S.follow = null; placeNPCs(); save(); openParty(); });
    else if (!S.flags[fk]) say(L.bossHi, id, () => { S.flags[fk] = true; save(); });
    else say([`You helped ${doneCount()} of ${QN()} so far. ${L.bossTip}`], id);
  }
  function talkQ(id) {
    const q = S.q, n = NPCS[id];
    if (id === LEVELS[S.level].boss) { bossTalk(id); return; }
    for (const k of lvQ()) {
      const d = QDEF[k];
      if (d.to === id && q[k] === 1 && S.follow === k) { tryFinish(k, id); return; }
      if (d.npc !== id) continue;
      if (q[k] === 0) {
        say(d.intro, id, () => {
          q[k] = 1; if (d.follow && d.follow.npc) S.follow = k;
          renderHUD(); save(); toast(`New task: ${d.task}`);
          if (atNpc(d) && !d.need && d.puzzle) tryFinish(k, id);
        });
      } else if (q[k] === 1) {
        if (atNpc(d) && needsMet(d.need)) tryFinish(k, id); else say([d.hint ? d.hint() : missingLine(d.need)], id);
      } else say([d.thanks], id);
      return;
    }
    if (n.gives && !hasFood()) { say(['Hungry? Here, have something to eat!'], id, () => { addItem(n.gives[0]); sfx.pick(); save(); }); return; }
    if (n.gives && !hasDrink()) { say(['Thirsty? Here is a drink!'], id, () => { addItem(n.gives[1]); sfx.pick(); save(); }); return; }
    say([typeof n.chat === 'function' ? n.chat() : n.chat || 'What a day!'], id);
  }
  function markQ(id) {
    if (id === LEVELS[S.level].boss) return !S.flags[`boss${S.level}`] || (allDone() && !S.party);
    return lvQ().some((k) => { const d = QDEF[k]; return (d.npc === id && S.q[k] === 0) || (d.to === id && S.follow === k) || (d.npc === id && S.q[k] === 1 && atNpc(d) && d.need && needsMet(d.need)); });
  }
  function ride(c, r, text) { sfx.ok(); S.x = c * T; S.y = r * T; trail.length = 0; reveal(); toast(text); save(); }
  function drinkAt() {
    if (has('can') && S.level === 6 && S.canWater < 2) { S.canWater = 2; sfx.ok(); toast('You filled the watering can.'); save(); if (S.water > 95) return; }
    if (S.water > 95) { toast("You're not thirsty right now."); return; }
    S.water = 100; sfx.eat(); float('+💧'); renderEnergy(); save();
  }
  function drinkTargets(t) {
    for (const p of props) if (onLevel(p) && (p.k === 'tap' || (p.k === 'fountain' && (S.q.pump === 2 || S.level >= 6)))) t.push({ x: p.cx, y: p.by + (p.k === 'tap' ? 8 : 14), r: 56, icon: '💧', label: 'Drink', use: drinkAt });
  }
  function engineTargets(t) {
    const m = curMap(), q = S.q;
    if (m === 'bridge' && S.flags.bridge10) t.push({ x: 15.0 * T, y: 1.2 * T, r: 60, icon: '🪧', label: 'Road', use: () => say(['The maths road goes on to the Times-table tower (level M2).', 'It is still being built... coming soon!'], null) });
    if (m === 'museum' && !S.flags.door9) t.push({ x: 15.0 * T, y: 27.5 * T, r: 64, icon: '🔢', label: 'Door', use: openMuseumDoor });
    if (m === 'sea' && RECIPES.some(onLevel)) t.push({ x: 12.0 * T, y: 8.0 * T + 6, r: 72, icon: '🔨', label: 'Craft', use: openCraft });
    if (m === 'mall') {
      t.push({ x: 19.5 * T, y: 8.6 * T, r: 50, icon: '🛗', label: 'Lift', use: () => (S.level < 6 ? say(['No power... the lift does not work.'], null) : ride(14.5, 25.7, 'Up you go!')) });
      if (S.level >= 6) t.push({ x: 14.5 * T, y: 25.6 * T, r: 50, icon: '🛗', label: 'Lift', use: () => ride(19.5, 8.7, 'Down you go!') });
    }
    if (m === 'sea') {
      t.push({ x: 14.5 * T, y: 15.2 * T, r: 56, icon: '⛴️', label: 'Ferry', use: () => (S.level < 8 ? say(['The ferry to the island is not running today.', 'Maybe tomorrow!'], null) : ride(14.5, 27.5, 'All aboard! The ferry takes you to the island.')) });
      if (S.level >= 8) t.push({ x: 14.5 * T, y: 26.9 * T, r: 56, icon: '⛴️', label: 'Ferry', use: () => ride(14.5, 14.8, 'The ferry takes you back to the harbour.') });
    }
    for (const k of lvQ()) {
      const d = QDEF[k]; if (q[k] === 2) continue;
      if (d.at) t.push({ x: d.at[0] * T, y: d.at[1] * T, r: d.at[4] || 64, icon: d.at[2], label: d.at[3], use: () => (S.q[k] === 0 ? say([d.look], null) : tryFinish(k)) });
      if (d.follow && d.follow.art && S.follow !== k) t.push({ x: d.follow.start[0] * T, y: d.follow.start[1] * T, r: 56, icon: d.follow.icon, label: d.follow.label, use: () => {
        if (S.q[k] === 0) { say([d.follow.look, 'Maybe somebody knows how to help it.'], null); return; }
        S.follow = k; trail.length = 0; sfx.ok(); save(); say(d.follow.got, null);
      } });
      if (d.stage && !S.flags[d.stage.flag]) t.push({ x: d.stage.at[0] * T, y: d.stage.at[1] * T, r: d.stage.at[4] || 60, icon: d.stage.at[2], label: d.stage.at[3], use: () => {
        if (S.q[k] === 0) { say([d.stage.look], null); return; }
        if (!needsMet(d.stage.need)) { say([missingLine(d.stage.need)], null); return; }
        for (const [it, v] of Object.entries(d.stage.need)) useItem(it, v);
        S.flags[d.stage.flag] = true; addItem(d.stage.give); sfx.ok(); save(); say(d.stage.got, null);
      } });
      if (d.spots) d.spots.forEach(([c, r], i) => {
        const f = `${d.flag}${i}`; if (S.flags[f]) return;
        t.push({ x: c * T, y: r * T + 10, r: 58, icon: d.spotIcon, label: d.spotLabel, use: () => {
          if (S.q[k] === 0) { say([d.look], null); return; }
          if (!d.spotUse()) return;
          S.flags[f] = true; sfx.ok(); float('✨', c * T, r * T - 50); save();
          const n = spotsDone(k);
          if (n === d.spots.length) finishQ(k); else toast(`${n} of ${d.spots.length} done`);
        } });
      });
    }
    return t;
  }

  const QUESTS = [ // quests of levels 5-8 are added from QDEF below
    ['bench', 'Mr Patel: fix the park bench (repair kit = 2 planks + nails)'], ['cat', 'Mrs Rose: find Biscuit the cat'],
    ['sign', 'Baker Ben: fix the bakery sign'], ['swing', 'Lily: make a new swing seat (plank + rope)'],
    ['ball', 'Noah: find his football'], ['kite', 'Zara: get her kite out of the tree (ladder = 3 sticks + rope)'],
    ['bike', 'Leo: pump up his bike tyre (Coach Kim has a pump)'], ['dog', 'Ava: find Rufus the dog (he loves sandwiches)'],
    ['stand', 'Maya: rebuild her lemonade stand (stand parts = 2 planks + nails)'], ['tree', 'Sam: fix the treehouse (repair kit + ladder)'],
    ['books', 'Mrs Page: find 5 library books and put them in order'], ['board', 'Miss Bell: find her marker and write on the whiteboard'],
    ['lights', 'Mr Lee: put 3 new light bulbs in the hallway lamps'], ['lunch', "Auntie Joy: help with the lunch maths"],
    ['frame', "Mr Lee: fix the climbing frame (repair kit = 2 planks + nails from his locker)"], ['garden', 'Auntie Joy: plant 4 seed packets in the vegetable beds (with the watering can)'],
    ['goal', 'Coach Kim: put a new net in the goal (net = 2 ropes)'], ['race', 'Noah: run through the 5 flags before the time runs out'],
    ['pet', 'Miss Bell: find Pip the class hamster and bring him back to his cage'], ['story', 'Mrs Page: find 5 story pages and put the story in order'],
    ['balls', 'Coach Kim: bring 4 balls back to the basket'], ['banner', 'Mr Rossi: make a WELCOME banner (paint + paper) and hang it in the hall'],
  ];
  QUESTS.push(...Object.entries(QDEF).map(([k, d]) => [k, d.text]));
  function questText() {
    const L = [[lvQuests().some((k) => S.q[k]), { 1: 'Explore Maple Street and meet the neighbours', 2: 'Find the children of Maple Street', 3: 'Meet Ms Okafor and the teachers', 4: 'Get the school ready for Sports Day', 5: 'Meet Mrs Grant in the dark mall', 6: 'Take the lift up to the shops and the roof', 7: 'Meet Mrs Bay, the harbour master', 8: 'Take the ferry to the island', 9: 'Solve the sums to open the museum door', 10: 'Meet Nell, the bridge keeper' }[S.level]]];
    for (const [k, t] of QUESTS) if (lvQuests().includes(k) && S.q[k]) L.push([S.q[k] === 2, t]);
    if (allDone()) L.push([S.party, ({ 4: 'Ms Okafor: Sports Day on the field!', 5: 'Mrs Grant: lights-on party!', 6: 'Mrs Grant: the grand reopening!', 7: 'Mrs Bay: harbour party!', 8: 'Mrs Bay: the Island Festival!', 9: 'Dr Rao: Museum Night!', 10: 'Nell: party across the river!' })[S.level] || (curMap() === 'school' ? 'Ms Okafor: the big assembly!' : 'Coach Kim: party at the stage!')]);
    return L;
  }
  function openQuests() {
    openOv(`<div class="card"><h3>📜 Level ${S.level}: ${LEVELS[S.level].name}</h3><p>${doneCount()} of ${QN()} friends helped</p>
      <ul class="qlist">${questText().map(([d, t]) => `<li class="${d ? 'done' : ''}">${d ? '✅' : '⬜'} ${t}</li>`).join('')}</ul>
      <button class="btn small" data-a="close">OK</button></div>`, () => closeOv(), (k) => { if (k === 'Escape') closeOv(); });
  }
  const PARTY_TEXT = {
    1: ['🎉 Maple Street is saved!', 'Everyone came to the party. Thank you, hero!'],
    2: ['🎉 The children are happy!', 'Everyone came to the party. You are a real Hometown Hero!'],
    3: ['🎉 The school is ready!', 'Everyone came to the assembly. School can start again!'],
    5: ['💡 Lights on!', 'The Mega Mall shines again. Everyone cheers at the fountain!'],
    6: ['✂️ The grand reopening!', 'Mayor Lin cuts the ribbon. The Mega Mall is open! Fireworks over the roof garden!'],
    7: ['⚓ Harbour party!', 'The lighthouse shines and the boats are safe. Hip hip hooray!'],
    10: ['🌉 The number bridge is fixed!', 'Everyone crosses the river and cheers. You finished the first level of the maths road!'],
    9: ['🦖 Museum Night!', 'The lights go down, the dinosaur roars (it is only a speaker!) and everyone cheers. You are a museum hero!'],
    8: ['🏮 The Island Festival!', 'Everyone you helped came to the island: Maple Street, the school, the mall and the harbour. You are the greatest Hometown Hero!'],
    4: ['🏅 Sports Day!', 'Everyone came to Sports Day on the new field. Three cheers for our Hometown Hero!'],
  };
  function openParty() {
    const lr = levelRec(); if (!lr.done) { lr.done = Date.now(); save(); }
    const crowd = [...Object.values(NPCS).filter(npcOn).map((n) => n.look), ...guests().map((g) => g.look), S.look];
    const [title, text] = PARTY_TEXT[S.level], next = LEVELS[S.level + 1], road = LEVELS[S.level].road;
    openOv(`<div class="card party"><div class="confetti"></div><div class="stage">${HH.stage(true)}</div>
      <div class="crowd">${crowd.map((l) => `<div>${HH.personSvg(l, {})}</div>`).join('')}${curMap() === 'street' ? `<div>${HH.cat()}</div>${S.level >= 2 ? `<div>${HH.dog()}</div>` : ''}` : ''}</div>
      <h3>${title}</h3><div class="stars">⭐⭐⭐</div><p>${text}</p>
      ${S.level === 9 ? '<button class="btn go" data-a="cross">▶ To the crossroads</button><br><button class="link" data-a="close">Stay here a bit</button>'
        : next && !road ? `<button class="btn go" data-a="next">▶ Level ${S.level + 1}: ${next.name}</button><br><button class="link" data-a="close">Stay here a bit</button>`
        : `<p style="font-size:.85rem">${road ? 'Next on the maths road: the Times-table tower (M2). Coming soon!' : 'The end... for now! More adventures are coming soon.'}</p><button class="btn go" data-a="close">Keep exploring</button>`}</div>`, (a) => (a === 'cross' ? openCrossroads() : a === 'next' ? goLevel(S.level + 1) : closeOv()));
    sfx.win(); setTimeout(sfx.win, 700);
  }

  function openCrossroads() { // after the museum: pick the maths road (left) or the spelling road (right)
    openOv(`<div class="card cross"><h3>🪧 The crossroads</h3><p>Two roads lead to the <b>Castle of Heroes</b>. Each road has 3 levels, and each level is a bit harder. Which way?</p>
      <div class="roads"><button class="road m" data-a="m1"><b>⬅ MATHS</b><span>1. The number bridge</span><small>Tens and ones, counting, adding and taking away</small></button>
      <button class="road s" data-a="s1" disabled><b>SPELLING ➡</b><span>Coming soon</span><small>Letters, word patterns and riddles</small></button></div>
      <button class="link" data-a="close">Not yet</button></div>`, (a) => (a === 'm1' ? goLevel(10) : a === 'close' ? closeOv() : null), (k) => { if (k === 'Escape') closeOv(); });
  }

  /* ---------------- quests ---------------- */
  function helped(text) {
    sfx.win(); float('⭐ Helped!'); renderHUD(); save();
    say([text], null, () => {
      if (allDone()) say([{ 1: 'Everyone on Maple Street is happy again!', 2: 'All the children are happy again!', 3: 'The school is ready for Monday!', 4: 'The school is ready for Sports Day!', 5: 'The whole mall works again!', 6: 'The mall is ready to open!', 7: 'The harbour is ready!', 8: 'The island is ready for the festival!', 9: 'The museum is ready for Museum Night!', 10: 'The number bridge is fixed!' }[S.level], { 3: 'Go and see Ms Okafor in the entrance hall.', 4: 'Go and see Ms Okafor at the front doors.', 5: 'Go and see Mrs Grant by the entrance.', 6: 'Go and see Mrs Grant in the roof garden.', 7: 'Go and see Mrs Bay by her blue hut.', 8: 'Go and see Mrs Bay at the stage.', 9: 'Go and see Dr Rao by the front door.', 10: 'Cross the bridge: Nell is waiting on the other side.' }[S.level] || 'Go and see Coach Kim at the stage in the park.'], null);
    });
  }
  function talk4(id) { // level 4: Sports Day. Returns false for people with nothing new to say.
    const q = S.q;
    if (id === 'okafor') {
      if (S.party) say(['What a wonderful Sports Day!'], id, openParty);
      else if (allDone()) say(['The school grounds look wonderful!', 'Everyone to the field: it is time for Sports Day!'], id, () => { S.party = true; placeNPCs(); save(); openParty(); });
      else say(['Good morning, hero! Sports Day is on Friday.', `You helped ${doneCount()} of ${QN()} so far. Look inside and outside!`], id);
    } else if (id === 'lee') {
      if (q.frame === 0) say(['Morning! Look at the climbing frame: the storm broke the top bar.', 'Can you make a repair kit at the craft table in the art room? 2 planks and nails.', 'My nails are in my locker in the hallway. The lock opens with sums!'], id, () => { q.frame = 1; renderHUD(); save(); toast('New task: fix the climbing frame'); });
      else if (q.frame === 1) say([has('kit') ? 'A repair kit! Now fix the climbing frame.' : !S.locker ? 'My locker is the green one at the end of the hallway.' : 'Planks blew all over the school grounds. Look around the building!'], id);
      else say(['Up you go! Careful at the top.'], id);
    } else if (id === 'joy') {
      if (q.garden === 0) say(['Hello again, love! We have a new vegetable garden for the school lunches.', 'But the storm blew my seed packets away! Can you find 4?', 'My watering can is in the canteen. Plant one packet in each bed and water it.'], id, () => { q.garden = 1; renderHUD(); save(); toast('New task: plant the vegetable garden'); });
      else if (q.garden === 1) say([`${Object.keys(S.beds).length} of 4 beds planted. ${has('can') ? '' : 'Do not forget the watering can from the canteen!'}`], id);
      else say(['Carrots and lettuce for lunch soon!'], id);
    } else if (id === 'kim3') {
      if (q.goal === 0) say(['Coach Kim here! The field is ready... almost.', 'The storm tore the net of the goal.', 'Find 2 ropes and make a new net at the craft table in the art room.'], id, () => { q.goal = 1; renderHUD(); save(); toast('New task: fix the goal net'); });
      else if (q.goal === 1) say([has('net') ? 'A new net! Put it on the goal.' : `You have ${S.bag.rope || 0} of 2 ropes.`], id);
      else say(['Goal! Ha ha. Thanks, hero!'], id);
    } else if (id === 'noah4') {
      if (q.race === 2) say(['You are SO fast! See you on Sports Day!'], id);
      else if (race) say(['Go go go! Run to the red flag!'], id);
      else say([q.race === 0 ? "Hi! It's me, Noah! I'm practising for the race on Sports Day." : 'Want to try again?', 'Can you run through all 5 flags before the time runs out? Start when I say go!'], id, () => { q.race = Math.max(q.race, 1); renderHUD(); save(); startRace(); });
    } else if (id === 'bell') {
      if (q.pet === 0) say(['Oh no! Pip, our class hamster, escaped during the storm!', 'He likes quiet places... maybe behind the school?', 'Please bring him back to his cage in my classroom.'], id, () => { q.pet = 1; renderHUD(); save(); toast('New task: find Pip the hamster'); });
      else if (q.pet === 1) say([S.pipWith ? 'Pip! Put him in his cage, by the desks.' : 'Have you looked behind the school?'], id);
      else say(['Pip is happy and the class is too!'], id);
    } else if (id === 'page') {
      if (q.story === 0) say(['The wind blew the pages of my story book out of the window!', 'There are 5 pages somewhere on the school grounds.', 'Bring them to the reading table and put the story in order.'], id, () => { q.story = 1; renderHUD(); save(); toast('New task: find 5 story pages'); });
      else if (q.story === 1) say([has('page', 5) ? 'All 5 pages! Go to the reading table.' : `You have ${S.bag.page || 0} of 5 pages.`], id);
      else say(['What a good story. I will read it on Friday!'], id);
    } else if (id === 'lily4') say(['Hi! I love the sandpit. Look, I made a castle!'], id);
    else if (id === 'rossi') say(['Ciao! I am painting medals for Sports Day.'], id);
    else return false;
    return true;
  }
  function talk(id) {
    const q = S.q, n = NPCS[id];
    if (!onLevel(n)) { say(['What a great party!'], id); return; }
    if (S.level >= 5) { talkQ(id); return; }
    if (S.level === 4 && talk4(id)) return;
    if (id === 'patel') {
      if (q.bench === 0) say(['Oh, hello! What a storm last night!', 'It broke my favourite bench in the park, across the road.', 'Could you make a repair kit at the workbench next to your house? You need 2 planks and nails.', 'My nails are in my shed. The lock opens when you answer my sums!'], id, () => { q.bench = 1; renderHUD(); save(); toast('New task: fix the park bench'); });
      else if (q.bench === 1) say([has('kit') ? "A repair kit! Now fix the bench in the park." : !S.shed ? 'My nails are in my shed, next to my house. Answer my sums to open the lock!' : 'Make a repair kit at the workbench: 2 planks and the nails. Look around for planks!'], id);
      else say([S.level >= 2 ? 'My bench is as good as new! Need nails? Help yourself from my shed.' : 'My bench is as good as new. Thank you, hero!'], id);
    } else if (id === 'rose') {
      if (S.catWith) say(['Biscuit! You found her!', 'Thank you so much. My house feels like home again.'], id, () => { S.catWith = false; q.cat = 2; helped('Biscuit is home! Mrs Rose fixed up her house.'); });
      else if (q.cat === 0) say(['Have you seen my cat, Biscuit?', 'She ran off when the storm came. She is orange and fluffy.', 'Maybe she is hiding behind the houses?'], id, () => { q.cat = 1; renderHUD(); save(); toast('New task: find Biscuit the cat'); });
      else if (q.cat === 1) say(['Please find Biscuit. Maybe she is behind the houses?'], id);
      else say(['Biscuit is asleep on her cushion. Thank you!'], id);
    } else if (id === 'ben') {
      const done = () => { q.sign = 2; addItem('sandwich', 2); helped('The bakery sign is fixed! Baker Ben gave you 2 sandwiches.'); };
      if (q.sign === 0) say(['The storm blew letters off my bakery sign!', 'Now nobody can read it. Can you put the letters back?'], id, () => { q.sign = 1; renderHUD(); spelling('BAKERY', done); });
      else if (q.sign === 1) say(['Ready to fix my sign?'], id, () => spelling('BAKERY', done));
      else if (!has('sandwich')) say(['Hungry? Have a fresh sandwich!'], id, () => { addItem('sandwich'); sfx.pick(); save(); });
      else say(['Fresh bread for everyone at the party!'], id);
    } else if (id === 'lily') {
      if (q.swing === 0) say(['My swing broke in the storm...', 'Could you make a new seat? You need a plank and a rope, at the workbench.'], id, () => { q.swing = 1; renderHUD(); save(); toast('New task: make a swing seat'); });
      else if (q.swing === 1) say([has('seat') ? 'Is that a new seat? Put it on the swing!' : 'A plank and a rope... I saw a rope near the stage!'], id);
      else say(['Wheee! Thank you!'], id);
    } else if (id === 'noah') {
      if (q.ball < 2 && has('ball')) { useItem('ball'); say(['My football! You found it!', 'Thanks! Want to play later?'], id, () => { q.ball = 2; helped('Noah has his football back!'); }); }
      else if (q.ball === 0) say(['The wind blew my football away!', 'It flew right over the houses. Can you find it?'], id, () => { q.ball = 1; renderHUD(); save(); toast("New task: find Noah's football"); });
      else if (q.ball === 1) say(['It went over the houses, into the back gardens!'], id);
      else say(['Goal! Thanks again!'], id);
    } else if (id === 'zara') {
      if (q.kite < 2 && has('kite')) { useItem('kite'); say(['My kite! And it is not even broken!', 'Thank you so much!'], id, () => { q.kite = 2; helped('Zara has her kite back!'); }); }
      else if (q.kite === 0) say(['My kite is stuck at the top of that big tree!', 'It is way too high for me.', 'With a ladder you could reach it. Make one at the workbench: 3 sticks and a rope.'], id, () => { q.kite = 1; renderHUD(); save(); toast("New task: get Zara's kite"); });
      else if (q.kite === 1) say([has('ladder') ? 'You have a ladder! Climb the tree and get my kite!' : 'A ladder needs 3 sticks and a rope. The storm blew sticks everywhere!'], id);
      else say(['Look how high it flies!'], id);
    } else if (id === 'leo') {
      if (q.bike === 0) say(['Oh no, my bike has a flat tyre!', 'Coach Kim has a pump. Could you ask him?'], id, () => { q.bike = 1; renderHUD(); save(); toast("New task: fix Leo's bike"); });
      else if (q.bike === 1) say([has('pump') ? 'You got the pump! Pump up my tyre!' : 'Coach Kim is at the stage in the park. He has a pump!'], id);
      else say(['Ding ding! Thanks for fixing my bike!'], id);
    } else if (id === 'ava') {
      if (S.dogWith) say(['Rufus! You found him!', 'Good boy! Thank you, thank you!'], id, () => { S.dogWith = false; q.dog = 2; helped('Rufus is back with Ava!'); });
      else if (q.dog === 0) say(['Have you seen my dog, Rufus?', 'The thunder scared him and he ran away.', 'He is shy, but he LOVES sandwiches.'], id, () => { q.dog = 1; renderHUD(); save(); toast('New task: find Rufus the dog'); });
      else if (q.dog === 1) say(['Rufus loves sandwiches. Baker Ben makes the best ones!'], id);
      else say(['Rufus says woof! That means thank you.'], id);
    } else if (id === 'maya') {
      if (q.stand === 0) say(['The storm smashed my lemonade stand!', 'Can you make new stand parts at the workbench? 2 planks and nails.'], id, () => { q.stand = 1; renderHUD(); save(); toast("New task: rebuild Maya's lemonade stand"); });
      else if (q.stand === 1) say([S.standBuilt ? 'The stand looks great! Now the sign needs its letters back.' : has('stand') ? 'You made the parts! Put them on my stand.' : 'Stand parts: 2 planks and nails, made at the workbench.'], id);
      else if (!has('lemonade')) say(['Fresh lemonade! Have one!'], id, () => { addItem('lemonade'); sfx.pick(); save(); });
      else say(['Lemonade for everyone at the party!'], id);
    } else if (id === 'sam') {
      if (q.tree === 0) say(['Our treehouse lost its floor in the storm!', 'To fix it you need a repair kit, and a ladder to climb up.'], id, () => { q.tree = 1; renderHUD(); save(); toast("New task: fix Sam's treehouse"); });
      else if (q.tree === 1) say([`Repair kit: ${has('kit') ? 'got it!' : '2 planks + nails'}. Ladder: ${has('ladder') ? 'got it!' : '3 sticks + a rope'}.`], id);
      else say(['Best treehouse on Maple Street! Come up any time.'], id);
    } else if (id === 'okafor') {
      if (!S.okaforMet) say(["Welcome! I'm Ms Okafor, the head teacher.", 'The storm made a mess of our school.', 'Please help the teachers get everything ready for Monday!', 'When everything is ready, we will have a big assembly in the hall.'], id, () => { S.okaforMet = true; renderHUD(); save(); });
      else if (S.party) say(['What a wonderful assembly!'], id, openParty);
      else if (allDone()) say(['Look at our school! Everything is ready for Monday.', 'Time for a special assembly in the hall!'], id, () => { S.party = true; placeNPCs(); save(); openParty(); });
      else say([`So far you helped ${doneCount()} of ${QN()} teachers. They are in their rooms.`], id);
    } else if (id === 'page') {
      const nb = S.bag.book || 0;
      if (q.books === 0) say(['Oh dear, the storm blew the books off my shelf!', 'There are 5 books lying around the school. Can you find them?', 'Then put them back on the empty shelf, in the right order.'], id, () => { q.books = 1; renderHUD(); save(); toast('New task: find 5 library books'); });
      else if (q.books === 1) say([nb >= 5 ? 'You found all 5! Put them on the empty shelf.' : `You have ${nb} of 5 books. Keep looking!`], id);
      else say(['Shhh... this is a library! (Thank you!)'], id);
    } else if (id === 'bell') {
      if (q.board === 0) say(['The rain came in and smudged my whiteboard!', 'I want to write our word for Monday, but I lost my marker.', 'I think it rolled into the art room.'], id, () => { q.board = 1; renderHUD(); save(); toast("New task: find Miss Bell's marker"); });
      else if (q.board === 1) say([has('marker') ? 'My marker! Now write the word on the whiteboard.' : 'Have you looked in the art room?'], id);
      else say(['My class will love it. Thank you!'], id);
    } else if (id === 'lee') {
      const lit = SCONCES.filter((p) => S.lights[p.id]).length;
      if (q.lights === 0) say(["I'm Mr Lee, the caretaker. The storm broke 3 lamps in this hallway!", "It's so dark. I've got my ladder... can you find 3 new light bulbs?"], id, () => { q.lights = 1; renderHUD(); save(); toast('New task: find 3 light bulbs'); });
      else if (q.lights === 1) say([`${lit} of 3 lamps work. ${has('bulb') ? 'Put your bulb in a dark lamp!' : 'Look for bulbs in the rooms.'}`], id);
      else say(['Nice and bright! Good job, helper.'], id);
    } else if (id === 'joy') {
      const done = () => { q.lunch = 2; addItem('sandwich', 2); helped('Lunch is planned! Auntie Joy gave you 2 sandwiches.'); };
      const quiz = () => mathsLock(done, { title: '🍲 Lunch maths', intro: 'Help Auntie Joy plan lunch for Monday!', need: 3, gen: makeStory });
      if (q.lunch === 0) say(["Hello, love! I'm Auntie Joy. I cook the school lunches.", 'The storm mixed up my lunch list. Can you help me with the numbers?'], id, () => { q.lunch = 1; renderHUD(); quiz(); });
      else if (q.lunch === 1) say(['Ready to help with the numbers?'], id, quiz);
      else if (!has('sandwich') && !has('apple')) say(['Hungry? Here, have a sandwich!'], id, () => { addItem('sandwich'); sfx.pick(); save(); });
      else say(["Lunch is at 12 o'clock sharp!"], id);
    } else if (id === 'kim3') {
      const nb = S.bag.ball || 0;
      if (q.balls === 0) say(["Hey, it's you! I'm also the PE teacher here.", 'The wind blew my balls out of the basket. 4 balls are somewhere in the school!', 'Can you bring them back to the basket?'], id, () => { q.balls = 1; renderHUD(); save(); toast('New task: find 4 balls'); });
      else if (q.balls === 1) say([nb >= 4 ? 'You found them! Put them in the basket.' : `You have ${nb} of 4 balls.`], id);
      else say(['Ready, steady... go!'], id);
    } else if (id === 'rossi') {
      if (q.banner === 0) say(["Ciao! I'm Mr Rossi, the art teacher.", 'For the assembly we need a big WELCOME banner.', 'Find paint and paper, make a banner at the craft table, and hang it in the hall!'], id, () => { q.banner = 1; renderHUD(); save(); toast('New task: make a WELCOME banner'); });
      else if (q.banner === 1) say([has('banner') ? 'Bellissimo! Now hang it on the wall in the hall.' : has('paint') && has('paper') ? 'You have paint and paper! Use the craft table.' : 'You need paint and paper. Look around the school!'], id);
      else say(['A true work of art!'], id);
    } else if (id === 'kim') {
      if (q.bike === 1 && !S.gotPump) say(['Leo has a flat tyre? Here, take my pump!'], id, () => { if (!addItem('pump')) return; S.gotPump = true; sfx.pick(); save(); });
      else if (S.party) say(['Best. Party. Ever!'], id, openParty);
      else if (allDone()) say(['Look at Maple Street! Everyone is happy again.', "Let's have a party!"], id, () => { S.party = true; placeNPCs(); save(); openParty(); });
      else say(["Hi! I'm Coach Kim.", S.level === 1 ? 'When everyone on Maple Street is happy again, we will have a big party right here!' : 'When all the children are happy again, we will have another party!', `So far you helped ${doneCount()} of ${QN()} people.`], id);
    }
    n.face = 'down';
  }
  function useShed() {
    if (S.q.bench === 0) { say(['A shed with a number lock. Whose shed is this?'], null); return; }
    mathsLock(() => { S.shed = true; addItem('nails'); sfx.win(); save(); say(['Click! The shed is open.', 'You found a box of nails!'], null); });
  }
  function fix(what) {
    const q = S.q;
    if (what === 'bench') {
      if (q.bench === 0) say(['The storm broke this bench. I wonder whose favourite bench it is?'], null);
      else if (has('kit')) { useItem('kit'); q.bench = 2; helped('You fixed the bench! Mr Patel fixed up his house too.'); }
      else say(['You need a repair kit: 2 planks + nails, made at the workbench.'], null);
    } else {
      if (q.swing === 0) say(['The swing seat is broken.'], null);
      else if (has('seat')) { useItem('seat'); q.swing = 2; helped('You fixed the swing! Lily is so happy.'); }
      else say(['You need a swing seat: a plank + a rope, made at the workbench.'], null);
    }
  }
  function targets() {
    const t = [];
    for (const [id, n] of Object.entries(NPCS)) if (npcOn(n)) t.push({ x: n.x, y: n.y, r: 64, icon: '💬', label: 'Talk', use: () => talk(id) });
    for (const p of PICKUPS) if (onLevel(p) && !S.taken[p.id]) t.push({ x: p.x, y: p.y, r: 52, icon: '✋', label: 'Pick up', use: () => {
      if (!addItem(p.item)) return;
      S.taken[p.id] = true; sfx.pick(); float(`+1 ${ITEMS[p.item].name}`, p.x, p.y - 40); save();
    } });
    drinkTargets(t);
    if (S.level >= 5) return engineTargets(t);
    if (curMap() === 'school') return schoolTargets(t);
    if (!S.catWith && S.q.cat < 2) t.push({ x: CAT_START.x, y: CAT_START.y, r: 58, icon: '🐱', label: 'Cat', use: () => {
      S.catWith = true; sfx.ok(); save();
      say(['Meow!', 'An orange cat with a name tag: BISCUIT.', 'She follows you!'], null);
    } });
    if (!S.shed) t.push({ x: SHED.cx, y: SHED.by + 8, r: 64, icon: '🔒', label: 'Shed', use: useShed });
    t.push({ x: WORKBENCH.cx, y: WORKBENCH.by + 6, r: 72, icon: '🔨', label: 'Craft', use: openCraft });
    if (S.q.bench < 2) t.push({ x: BENCH.cx, y: BENCH.by + 6, r: 72, icon: '🔧', label: 'Fix', use: () => fix('bench') });
    if (S.q.swing < 2) t.push({ x: SWING.cx, y: SWING.by + 6, r: 72, icon: '🔧', label: 'Fix', use: () => fix('swing') });
    for (const tr of TREES) if ((S.apples[tr.apple] || 0) <= Date.now()) t.push({ x: tr.cx, y: tr.by + 8, r: 62, icon: '🍎', label: 'Apple', use: () => {
      if (!addItem('apple')) return;
      S.apples[tr.apple] = Date.now() + 30000; sfx.pick(); float('+1 Apple', tr.cx, tr.by - 60); save();
    } });
    const q = S.q;
    if (S.level < 2) return t;
    if (S.shed && !S.nails2) t.push({ x: SHED.cx, y: SHED.by + 8, r: 64, icon: '🧰', label: 'Nails', use: () => {
      if (!addItem('nails', 2)) return;
      S.nails2 = true; sfx.pick(); float('+2 Nails', SHED.cx, SHED.by - 70); save();
    } });
    if (!S.kiteGot && q.kite < 2) t.push({ x: KITE_TREE.cx, y: KITE_TREE.by + 8, r: 64, icon: '🪁', label: 'Kite', use: () => {
      if (q.kite === 0) say(['A kite is stuck at the top of this tree. Whose kite is it?'], null);
      else if (has('ladder')) { if (!addItem('kite')) return; S.kiteGot = true; sfx.pick(); save(); say(['You put up the ladder, climb up... and get the kite!'], null); }
      else say(['Too high! You need a ladder: 3 sticks + a rope, made at the workbench.'], null);
    } });
    if (q.bike < 2) t.push({ x: BIKE.cx, y: BIKE.by + 8, r: 64, icon: '🚲', label: 'Bike', use: () => {
      if (q.bike === 0) say(['A bike with a flat tyre.'], null);
      else if (has('pump')) mathsLock(() => { q.bike = 2; helped('The tyre is pumped up! Leo rides off: ding ding!'); }, { title: '🚲 Pump up the tyre', intro: 'Every right answer pumps in some air!', need: 4 });
      else say(['You need a pump. Leo said Coach Kim has one.'], null);
    } });
    if (q.stand < 2) t.push({ x: STAND.cx, y: STAND.by + 8, r: 66, icon: '🍋', label: 'Stand', use: () => {
      const sign = () => spelling('LEMONADE', () => { q.stand = 2; addItem('lemonade'); helped('The lemonade stand is open! Maya gave you a lemonade.'); }, '🍋 Fix the lemonade sign');
      if (q.stand === 0) say(['A smashed lemonade stand.'], null);
      else if (S.standBuilt) sign();
      else if (has('stand')) { useItem('stand'); S.standBuilt = true; sfx.ok(); save(); say(['You built the stand!', 'Now put the letters back on the sign.'], null, sign); }
      else say(['You need stand parts: 2 planks + nails, made at the workbench.'], null);
    } });
    if (q.tree < 2) t.push({ x: TREEHOUSE.cx, y: TREEHOUSE.by + 8, r: 72, icon: '🏠', label: 'Treehouse', use: () => {
      if (q.tree === 0) say(['A treehouse with a broken floor.'], null);
      else if (has('kit') && has('ladder')) { useItem('kit'); q.tree = 2; helped('You climbed up and fixed the treehouse floor!'); }
      else say([`To fix it you need a repair kit${has('kit') ? ' (got it!)' : ''} and a ladder${has('ladder') ? ' (got it!)' : ''}.`], null);
    } });
    if (!S.dogWith && q.dog < 2) t.push({ x: DOG_START.x, y: DOG_START.y, r: 58, icon: '🐶', label: 'Dog', use: () => {
      if (has('sandwich')) { useItem('sandwich'); S.dogWith = true; sfx.ok(); save(); say(['Rufus sniffs... and gobbles up the sandwich!', 'He wags his tail and follows you.'], null); }
      else say(['A shy little dog is hiding here. His tag says RUFUS.', 'He looks hungry... maybe he would like a sandwich?'], null);
    } });
    return t;
  }
  function targets4(t) {
    const q = S.q;
    if (!S.locker) t.push({ x: 24.4 * T, y: 10.5 * T, r: 52, icon: '🔒', label: 'Locker', use: () => {
      if (q.frame === 0) say(["A green locker with a code lock. It says: MR LEE."], null);
      else mathsLock(() => { S.locker = true; addItem('nails'); sfx.win(); float('+1 Nails', S.x, S.y - 60); save(); say(['Click! The locker opens.', 'You found nails!'], null); }, { title: "🔒 Mr Lee's locker", intro: 'Answer 3 sums to open the lock!' });
    } });
    if (q.frame < 2) t.push({ x: FRAME.cx, y: FRAME.by + 8, r: 76, icon: '🔧', label: 'Fix', use: () => {
      if (q.frame === 0) say(['The top bar of the climbing frame is broken.'], null);
      else if (has('kit')) { useItem('kit'); q.frame = 2; helped('The climbing frame is fixed! Mr Lee checks it: perfect.'); }
      else say(['You need a repair kit: 2 planks and nails.'], null);
    } });
    for (const b of BEDS) if (!S.beds[b.id]) t.push({ x: b.cx, y: b.by + 10, r: 58, icon: '🌱', label: 'Plant', use: () => {
      if (q.garden === 0) say(['An empty vegetable bed.'], null);
      else if (!has('seeds')) say(['You need a seed packet.'], null);
      else if (!has('can')) say(['You need water too. The watering can is in the canteen.'], null);
      else {
        useItem('seeds'); S.beds[b.id] = true; sfx.ok(); float('🌱', b.cx, b.by - 50); save();
        const n = Object.keys(S.beds).length;
        if (n === 4) { q.garden = 2; useItem('can'); addItem('apple', 2); helped('The whole garden is planted! Auntie Joy gives you 2 apples.'); } else toast(`${n} of 4 beds planted`);
      }
    } });
    if (q.goal < 2) t.push({ x: GOAL.cx, y: GOAL.by + 10, r: 76, icon: '⚽', label: 'Goal', use: () => {
      if (q.goal === 0) say(['The net of the goal is torn.'], null);
      else if (has('net')) { useItem('net'); q.goal = 2; helped('The goal has a new net! Coach Kim scores the first goal.'); }
      else say(['You need a new net: make one from 2 ropes.'], null);
    } });
    if (q.pet < 2 && !S.pipWith) t.push({ x: PIP_START.x, y: PIP_START.y, r: 56, icon: '🐹', label: 'Pip', use: () => {
      S.pipWith = true; sfx.ok(); save(); say(['Squeak!', 'A little hamster with a red collar: PIP.', 'He climbs into your pocket and peeks out.'], null);
    } });
    if (q.pet < 2) t.push({ x: CAGE.cx, y: CAGE.by + 12, r: 56, icon: '🏠', label: 'Cage', use: () => {
      if (S.pipWith) { S.pipWith = false; q.pet = 2; helped('Pip is home! He runs straight into his wheel.'); }
      else say([q.pet === 0 ? 'An empty hamster cage.' : 'Pip is not here. Find him!'], null);
    } });
    if (q.story < 2) t.push({ x: 17.4 * T, y: 7.4 * T + 14, r: 64, icon: '📖', label: 'Story', use: () => {
      if (q.story === 0) say(['The reading table.'], null);
      else if (has('page', 5)) storyPuzzle(() => { useItem('page', 5); q.story = 2; helped('The story is back together! Mrs Page gives you a gold star.'); });
      else say([`You need 5 pages. You have ${S.bag.page || 0}.`], null);
    } });
  }
  function schoolTargets(t) {
    const q = S.q;
    t.push({ x: CRAFT3.cx, y: CRAFT3.by + 6, r: 72, icon: '🔨', label: 'Craft', use: openCraft });
    if ((S.apples.bowl || 0) <= Date.now()) t.push({ x: COUNTER.cx - 45, y: COUNTER.by + 16, r: 54, icon: '🍎', label: 'Apple', use: () => {
      if (!addItem('apple')) return;
      S.apples.bowl = Date.now() + 30000; sfx.pick(); float('+1 Apple', COUNTER.cx - 45, COUNTER.by - 60); save();
    } });
    if (S.level >= 4) targets4(t);
    if (S.level < 4) t.push({ x: DOORS.cx, y: DOORS.by - 44, r: 50, icon: '🚪', label: 'Door', use: () => say(['The front doors are locked.', 'First get the school ready inside!'], null) });
    if (q.books < 2) t.push({ x: SHELF.cx, y: SHELF.by + 16, r: 64, icon: '📚', label: 'Shelf', use: () => {
      if (q.books === 0) say(['An empty shelf. The books must have fallen off in the storm.'], null);
      else if (has('book', 5)) orderPuzzle(() => { useItem('book', 5); q.books = 2; helped('The books are back in order! Mrs Page is delighted.'); });
      else say([`You need 5 books. You have ${S.bag.book || 0}.`], null);
    } });
    if (q.board < 2) t.push({ x: BOARD.cx, y: BOARD.by + 26, r: 70, icon: '🖊️', label: 'Board', use: () => {
      if (q.board === 0) say(['A smudged whiteboard. Whose classroom is this?'], null);
      else if (has('marker')) spelling('SCHOOL', () => { useItem('marker'); q.board = 2; helped('The whiteboard is ready for Monday!'); }, '🖊️ Write the word for Monday');
      else say(['You need a marker. Miss Bell lost hers.'], null);
    } });
    for (const sc of SCONCES) if (!S.lights[sc.id]) t.push({ x: sc.cx, y: sc.by + 20, r: 56, icon: '💡', label: 'Lamp', use: () => {
      if (q.lights === 0) say(['A broken lamp. The hallway is so dark!'], null);
      else if (has('bulb')) {
        useItem('bulb'); S.lights[sc.id] = true; sfx.ok(); float('💡', sc.cx, sc.by - 50); save();
        const lit = SCONCES.filter((p) => S.lights[p.id]).length;
        if (lit === 3) { q.lights = 2; helped('The hallway is bright again! Mr Lee gives you a thumbs up.'); } else toast(`${lit} of 3 lamps fixed`);
      } else say(['You need a light bulb.'], null);
    } });
    if (q.balls < 2) t.push({ x: BASKET.cx, y: BASKET.by + 14, r: 64, icon: '🏀', label: 'Basket', use: () => {
      if (q.balls === 0) say(['An empty ball basket.'], null);
      else if (has('ball', 4)) { useItem('ball', 4); q.balls = 2; helped('All the balls are back! Coach Kim does a happy dance.'); }
      else say([`You need 4 balls. You have ${S.bag.ball || 0}.`], null);
    } });
    if (q.banner < 2) t.push({ x: BANNER.cx, y: BANNER.by + 24, r: 70, icon: '🎨', label: 'Banner', use: () => {
      if (q.banner === 0) say(['Two empty hooks on the wall.'], null);
      else if (has('banner')) spelling('WELCOME', () => { useItem('banner'); S.bannerUp = true; q.banner = 2; helped('The WELCOME banner is up in the hall!'); }, '🎨 Paint the banner');
      else say(['A banner could hang here. Mr Rossi knows how to make one.'], null);
    } });
    return t;
  }
  function nearest() {
    let best = null, bd = 1e9;
    for (const t of targets()) { const d = Math.hypot(t.x - S.x, t.y - S.y); if (d < t.r && d < bd) { bd = d; best = t; } }
    return best;
  }
  let target = null, shownKey = '';
  function act() { if (busy() || !target) return; sfx.tap(); target.use(); target = null; }
  $('act').addEventListener('click', act);
  function npcMark(id) {
    const q = S.q;
    if (!onLevel(NPCS[id])) return false;
    if (S.level >= 5) return markQ(id);
    if (S.level === 4) return { okafor: allDone() && !S.party, lee: q.frame === 0, joy: q.garden === 0, kim3: q.goal === 0, noah4: q.race < 2 && !race, bell: q.pet === 0, page: q.story === 0 }[id] || false;
    if (id === 'okafor') return !S.okaforMet || (allDone() && !S.party);
    if (id === 'page') return q.books === 0;
    if (id === 'bell') return q.board === 0;
    if (id === 'lee') return q.lights === 0;
    if (id === 'joy') return q.lunch < 2;
    if (id === 'kim3') return q.balls === 0;
    if (id === 'rossi') return q.banner === 0;
    if (id === 'patel') return q.bench === 0;
    if (id === 'rose') return q.cat === 0 || S.catWith;
    if (id === 'ben') return q.sign < 2;
    if (id === 'lily') return q.swing === 0;
    if (id === 'kim') return (allDone() && !S.party) || (q.bike === 1 && !S.gotPump);
    if (id === 'noah') return q.ball === 0 || (q.ball < 2 && has('ball'));
    if (id === 'zara') return q.kite === 0 || (q.kite < 2 && has('kite'));
    if (id === 'leo') return q.bike === 0;
    if (id === 'ava') return q.dog === 0 || S.dogWith;
    if (id === 'maya') return q.stand === 0;
    if (id === 'sam') return q.tree === 0;
    return false;
  }

  /* ---------------- input ---------------- */
  const keys = {};
  let joy = null;
  addEventListener('keydown', (e) => {
    if (!ov.hidden && ovKey) { ovKey(e.key); return; }
    if (!$('dlg').hidden && (e.key === ' ' || e.key === 'Enter' || e.key === 'e')) { e.preventDefault(); nextLine(); return; }
    if (mode !== 'play') return;
    keys[e.key.toLowerCase()] = true;
    if (e.key === ' ' || e.key.toLowerCase() === 'e') { e.preventDefault(); act(); }
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  cv.addEventListener('pointerdown', (e) => {
    if (mode !== 'play') return;
    if (!$('dlg').hidden) { nextLine(); return; }
    if (busy()) return;
    joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
    cv.setPointerCapture(e.pointerId); $('walkHint').hidden = true;
  });
  cv.addEventListener('pointermove', (e) => { if (joy && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; } });
  const endJoy = (e) => { if (joy && e.pointerId === joy.id) joy = null; };
  cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
  const busy = () => mode !== 'play' || !$('dlg').hidden || !ov.hidden;

  /* ---------------- loop ---------------- */
  let mode = 'menu', walkT = 0, last = 0, cam = { x: 0, y: 0 }, hungryHint = false, thirstHint = false, tiredT = 0, saveT = 0;
  const trail = [];
  function tryMove(dx, dy) { const nx = S.x + dx, ny = S.y + dy; if (!blocked(nx, ny)) { S.x = nx; S.y = ny; return true; } return false; }
  let race = null; // { i: next flag, end: time limit } while Noah's race runs
  function startRace() {
    const secs = { easy: 30, medium: 24, hard: 18 }[S.diff] || 30;
    for (let r = 28; r <= 32; r++) for (let c = 0; c < COLS; c++) { const k = r * COLS + c; if (!seen.has(k)) { seen.add(k); carve(c, r); } } // show the whole field
    race = { i: 0, end: performance.now() + secs * 1000 }; toast(`Go! Run through the 5 flags in ${secs} seconds!`, 2500);
  }
  function raceTick() {
    if (!race) return;
    const [c, r] = RACE[race.i];
    if (Math.hypot(S.x - c * T, S.y - r * T) < 46) {
      race.i++; sfx.ok(); float(`🚩 ${race.i}/5`, S.x, S.y - 70);
      if (race.i === RACE.length) { race = null; S.q.race = 2; helped('You did it! Noah gives you a big high five.'); }
    } else if (performance.now() > race.end) { race = null; sfx.no(); say(['⏱ Out of time!', 'Talk to Noah to try again.'], null); }
  }
  function wakeUp() { // after sitting down exhausted for a moment
    const thirsty = S.water <= 0; tiredT = 0;
    S.energy = Math.max(S.energy, 15); S.water = Math.max(S.water, 15); renderEnergy(); save();
    say(['Phew... you were so exhausted that you had to sit down.', thirsty ? 'You need a drink! Find water, or tap a drink in your bag.' : 'You need food! Tap something to eat in your bag.'], null);
  }
  function update(dt) {
    if (mode !== 'play') return;
    raceTick();
    let mx = 0, my = 0;
    if (keys.arrowleft || keys.a) mx -= 1; if (keys.arrowright || keys.d) mx += 1;
    if (keys.arrowup || keys.w) my -= 1; if (keys.arrowdown || keys.s) my += 1;
    if (joy) { const dx = (joy.x - joy.ox) / 45, dy = (joy.y - joy.oy) / 45; mx += dx; my += dy; }
    const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
    tickStats(dt);
    if (busy() || tiredT > 0) mx = my = 0;
    if (tiredT > 0 && mode === 'play' && !busy()) { tiredT -= dt; if (tiredT <= 0) wakeUp(); }
    const dm = 1 + 0.1 * (S.level - 1); // things get a little harder every level
    if (!busy() && !S.party) S.water = Math.max(0, S.water - dt * 0.03 * dm);
    if (!tiredT && !busy() && (S.energy <= 0 || S.water <= 0)) { tiredT = 3; sfx.no(); float('😵 Exhausted!'); }
    if (S.water < 20 && !thirstHint && !tiredT) { thirstHint = true; toast('Your mouth is dry... find something to drink! 💧', 4000); }
    if (S.water > 40) thirstHint = false;
    if (S.energy > 40) hungryHint = false;
    if (Math.hypot(mx, my) > 0.2) {
      const sp = 155 * (S.energy < 20 || S.water < 20 ? 0.6 : 1) * dt;
      tryMove(mx * sp, 0); tryMove(0, my * sp);
      S.face = Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'right' : 'left') : (my > 0 ? 'down' : 'up');
      walkT += dt * 8; $('walkHint').hidden = true;
      trail.push([S.x, S.y]); if (trail.length > 60) trail.shift();
      S.energy = Math.max(0, S.energy - dt * 0.45 * dm); S.water = Math.max(0, S.water - dt * 0.5 * dm);
      reveal();
      if (S.energy < 20 && !hungryHint) { hungryHint = true; toast('Your tummy rumbles... tap an apple in your bag to eat!', 4000); }
    } else walkT = 0;
    for (const n of Object.values(NPCS)) {
      const dx = S.x - n.x, dy = S.y - n.y;
      n.face = Math.hypot(dx, dy) > 140 ? 'down' : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    if (S.follow && QDEF[S.follow] && QDEF[S.follow].follow && QDEF[S.follow].follow.npc) { const n = NPCS[QDEF[S.follow].follow.npc], fp = followPos(26); n.x = fp.x; n.y = fp.y; }
    for (const f of floats) { f.life -= dt; f.y -= dt * 30; }
    while (floats.length && floats[0].life <= 0) floats.shift();
    const t = busy() ? null : nearest();
    const key = t ? t.icon + t.label : '';
    if (key !== shownKey) { shownKey = key; $('act').hidden = !t; if (t) { $('actIcon').textContent = t.icon; $('actLabel').textContent = t.label; } }
    target = t;
    saveT += dt; if (saveT > 3) { saveT = 0; save(); renderEnergy(); }
  }

  function drawSign(p) {
    const broken = p.broken(), x = p.cx - 46, y = p.by - 138 + 28;
    ctx.save(); if (broken) { ctx.translate(x + 46, y + 11); ctx.rotate(-0.06); ctx.translate(-x - 46, -y - 11); }
    ctx.fillStyle = '#9a6a43'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(x, y, 92, 22, 5); ctx.fill(); ctx.stroke();
    ctx.font = '900 11px system-ui, Roboto, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [...'BAKERY'].forEach((l, i) => {
      const lx = x + 6 + i * 13.6, miss = broken && (i === 2 || i === 5);
      ctx.fillStyle = miss ? '#7d5a3c' : '#f3ead6'; ctx.fillRect(lx, y + 4, 11, 14);
      if (!miss) { ctx.fillStyle = INK; ctx.fillText(l, lx + 5.5, y + 11.5); }
    });
    ctx.restore();
  }
  function drawMark(x, y, kid = false) {
    if (kid) y += 11;
    const b = Math.sin(performance.now() / 250) * 2;
    ctx.fillStyle = '#f2c14e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, y - 80 + b, 10, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '900 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', x, y - 79 + b);
  }
  function petPos(pet) {
    if (pet === 'pip') { if (!S.pipWith) return PIP_START; const p = trail[Math.max(0, trail.length - 18)]; return p ? { x: p[0] - 2, y: p[1] + 2 } : { x: S.x - 26, y: S.y }; }
    const cat = pet === 'cat', q = S.q;
    if (cat ? q.cat === 2 : q.dog === 2) return S.party ? (cat ? CAT_PARTY : DOG_PARTY) : (cat ? CAT_HOME : DOG_HOME);
    if (!(cat ? S.catWith : S.dogWith)) return cat ? CAT_START : DOG_START;
    const p = trail[Math.max(0, trail.length - (cat ? 22 : 40))];
    return p ? { x: p[0] - 4, y: p[1] + 2 } : { x: S.x - (cat ? 30 : 52), y: S.y };
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#efe4cc'; ctx.fillRect(0, 0, cv.width, cv.height);
    const vwW = vw / zoom, vhW = vh / zoom;
    cam.x = W > vwW ? clamp(S.x - vwW / 2, 0, W - vwW) : (W - vwW) / 2;
    cam.y = H > vhW ? clamp(S.y - 30 - vhW / 2, 0, H - vhW) : (H - vhW) / 2;
    const s = dpr * zoom; ctx.setTransform(s, 0, 0, s, -cam.x * s, -cam.y * s);
    ctx.drawImage(groundCs[curMap()] || (groundCs[curMap()] = buildGround(curMap())), 0, 0, W, H);
    const now = performance.now() / 1000, list = [];
    const inView = (x, y, m = 240) => x > cam.x - m && x < cam.x + vwW + m && y > cam.y - 40 && y < cam.y + vhW + m;
    for (const p of props) if (onLevel(p) && inView(p.cx, p.by)) list.push([p.flat ? -1e9 : p.by, () => {
      const [key, make] = PROP_ART[p.k](p);
      put(art(key, make, p.w, p.h), p.cx - p.w / 2, p.by - p.base);
      if (p.id === 'bakery') drawSign(p);
      if (p.kite && S.level >= 2 && !S.kiteGot && S.q.kite < 2) put(art('ikite', () => HH.icon('kite'), 40, 40), p.cx + 2, p.by - 104, 32, 32);
    }]);
    const pickupLayer = [];
    for (const p of PICKUPS) if (onLevel(p) && !S.taken[p.id]) pickupLayer.push(() => {
      const bob = Math.sin(now * 3 + p.x) * 2;
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 12, 4, 0, 0, 7); ctx.fill();
      put(art(`i${p.item}`, () => iconSvg(p.item), 40, 40), p.x - 16, p.y - 36 + bob, 32, 32);
      if (Math.sin(now * 2 + p.y) > 0.6) { ctx.fillStyle = '#fff'; ctx.font = '12px system-ui'; ctx.fillText('✦', p.x + 12, p.y - 34); }
    });
    for (const [id, n] of Object.entries(NPCS)) if (npcOn(n)) list.push([n.y, () => { drawPerson(n.look, n.x, n.y - (S.party ? Math.max(0, Math.sin(now * 6 + n.x)) * 4 : 0), n.face); if (npcMark(id)) drawMark(n.x, n.y, n.look.kid); }]);
    if (S.party) for (const g of guests()) list.push([g.y, () => drawPerson(g.look, g.x, g.y - Math.max(0, Math.sin(now * 6 + g.x)) * 4)]);
    const cp = petPos('cat'), dp = petPos('dog');
    if (curMap() === 'street') list.push([cp.y, () => put(art('cat', HH.cat, 48, 38), cp.x - 24, cp.y - 34)]);
    if (curMap() === 'school' && S.level >= 4) {
      if (S.q.pet < 2) { const pp = petPos('pip'); list.push([pp.y, () => put(art('pip', HH.hamster, 40, 30), pp.x - 16, pp.y - 26, 32, 24)]); }
      RACE.forEach(([c, r], i) => list.push([r * T, () => put(art(`flag${i}${race && race.i === i}`, () => HH.raceFlag(i + 1, !!race && race.i === i), 40, 64), c * T - 12, r * T - 60 - (race && race.i === i ? Math.abs(Math.sin(now * 5)) * 6 : 0))]));
    }
    if (S.level >= 5) for (const k of lvQ()) { // animals that follow you
      const d = QDEF[k]; if (!d.follow || !d.follow.art || S.q[k] === 2) continue;
      const pos = S.follow === k ? followPos(22) : { x: d.follow.start[0] * T, y: d.follow.start[1] * T };
      list.push([pos.y, () => put(art(d.follow.art, HH[d.follow.art], 56, 36), pos.x - 24, pos.y - 30, 48, 31)]);
    }
    if (curMap() === 'street' && S.level >= 2) list.push([dp.y, () => put(art('dog', HH.dog, 52, 40), dp.x - 26, dp.y - 36)]);
    const frame = walkT ? [1, 0, 2, 0][Math.floor(walkT) % 4] : 0;
    list.push([S.y, () => drawPerson(S.look, S.x, S.y, S.face, frame)]);
    list.sort((a, b) => a[0] - b[0]);
    for (const [, f] of list) f();
    if (S.level === 5 && S.q.fuses < 2) { ctx.fillStyle = 'rgba(20,18,60,.5)'; ctx.fillRect(T, T, 28 * T, 19 * T); } // power cut
    if (tiredT > 0) { ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💤', S.x + 18, S.y - 78 - Math.sin(now * 3) * 4); }
    if (curMap() === 'school') { // the hallway is dark until its lamps work
      const off = SCONCES.filter((p) => !S.lights[p.id]).length;
      if (off) { ctx.fillStyle = `rgba(35,28,70,${0.13 * off})`; ctx.fillRect(4 * T, 10 * T, 22 * T, 2 * T); }
    }
    for (const f of pickupLayer) f();
    ctx.imageSmoothingEnabled = true; ctx.drawImage(fogC, 0, 0, W, H);
    ctx.font = '800 15px system-ui, Roboto, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 4; ctx.strokeStyle = INK;
    for (const f of floats) { ctx.globalAlpha = Math.min(1, f.life); ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = '#fff'; ctx.fillText(f.text, f.x, f.y); }
    ctx.globalAlpha = 1;
    if (joy) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dx = joy.x - joy.ox, dy = joy.y - joy.oy, l = Math.hypot(dx, dy), k = l > 45 ? 45 / l : 1;
      ctx.fillStyle = 'rgba(255,247,230,.45)'; ctx.strokeStyle = 'rgba(61,48,39,.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 48, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(242,193,78,.9)'; ctx.beginPath(); ctx.arc(joy.ox + dx * k, joy.oy + dy * k, 22, 0, 7); ctx.fill(); ctx.stroke();
    }
    if (race) { // race clock
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const left = Math.max(0, Math.ceil((race.end - performance.now()) / 1000));
      ctx.font = '900 30px system-ui, Roboto, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = INK;
      const txt = `⏱ ${left}   🚩 ${race.i}/5`; ctx.strokeText(txt, vw / 2, 92); ctx.fillStyle = left <= 5 ? '#ffb4a6' : '#fff'; ctx.fillText(txt, vw / 2, 92);
    }
  }
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
    update(dt); if (mode === 'play') draw();
    requestAnimationFrame(loop);
  }
  function resize() {
    vw = innerWidth; vh = innerHeight; dpr = Math.min(devicePixelRatio || 1, 3);
    zoom = clamp(Math.min(vw, vh) / (8.5 * T), 0.75, 1.5);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    const nr = Math.min(3, Math.ceil(dpr * zoom * 2) / 2);
    if (nr !== R) { R = nr; cache.clear(); groundCs = {}; }
  }
  addEventListener('resize', resize);

  /* ---------------- start + creator screens ---------------- */
  const screen = $('screen');
  let confirmNew = false, secret = false, logoTaps = 0, lastTap = 0;
  function jumpTo(n) {
    secret = false;
    S = { ...fresh(), look: S.look || { ...HH.DEFAULT_LOOK, kid: true }, diff: S.diff, age: S.age, name: S.name, stats: S.stats };
    for (let l = 1; l < n; l++) for (const k of LEVELS[l].quests) S.q[k] = 2;
    if (n >= 2) { S.shed = true; S.intro = true; S.taken = { pl1: true, pl2: true, pl3: true, rope: true }; }
    if (n >= 3) { S.standBuilt = true; S.kiteGot = true; }
    if (n >= 4) { S.okaforMet = true; S.bannerUp = true; S.lights = { lamp1: true, lamp2: true, lamp3: true }; }
    if (n >= 5) S.locker = true;
    trail.length = 0;
    if (n === 1) { placeNPCs(); loadFog(); save(); startGame(); } else goLevel(n);
  }
  function showStart() {
    mode = 'menu'; save();
    $('hud').hidden = true; screen.hidden = false;
    const L = DIFF_TEXT;
    screen.innerHTML = `<div class="start"><div class="logo" data-s="logo">Hometown<span>Heroes</span></div>
      ${S.name ? `<div class="hi">Hi, ${escH(S.name)}!</div>` : ''}
      ${secret ? `<div class="levels"><b>🔑 Jump to a level</b><div class="row">${Object.entries(LEVELS).map(([n, l]) => `<button class="choice" data-s="jump-${n}">${n}: ${l.name}</button>`).join('')}</div><small>Starts that level fresh. Your hero and puzzle level stay.</small></div>` : ''}
      <div class="scene"><div class="house">${HH.house({})}</div>${S.look ? `<div class="hero">${HH.personSvg(S.look, {})}</div>` : ''}</div>
      <button class="btn go" data-s="play">▶ ${started() ? 'Continue' : 'Play'}</button>
      ${S.look ? '<button class="btn" data-s="hero">🎨 Change my hero</button>' : ''}
      <div class="levels"><b>Puzzles</b><div class="row">${['easy', 'medium', 'hard'].map((d) => `<button class="choice${S.diff === d ? ' on' : ''}" data-s="d-${d}">${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}</div><small>${L[S.diff]}</small></div>
      ${S.look && !S.age ? `<div class="levels"><b>How old are you?</b>${ageRow(0, 'age-')}<small>So the maths questions fit you.</small></div>` : ''}
      ${started() ? `<button class="btn small ${confirmNew ? 'warn' : ''}" data-s="new">${confirmNew ? 'Tap again to start over' : '↺ New game'}</button>` : ''}
      <button class="btn small" data-s="players">👥 Switch player</button>
      <div style="font-size:.8rem;color:#5d6b4a">${MAP_NAMES[curMap()]} · Level ${S.level}: ${LEVELS[S.level].name}</div></div>`;
  }
  const DIFF_TEXT = { easy: 'Sums up to 20 · short words', medium: 'Sums up to 100 · easy tables · more letters', hard: 'All tables 2–12 · spell the whole word' };
  const escH = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const cap1 = (t) => t[0].toUpperCase() + t.slice(1);
  const MAX_PLAYERS = 6, AGES = [5, 6, 7, 8, 9, 10, 11, 12];
  const ageRow = (cur, pre) => `<div class="row ages">${AGES.map((a) => `<button class="choice${cur === a ? ' on' : ''}" data-s="${pre}${a}">${a}${a === 12 ? '+' : ''}</button>`).join('')}</div>`;
  const diffFor = (age) => (age <= 6 ? 'easy' : age <= 8 ? 'medium' : 'hard');

  /* ---------------- who's playing? ---------------- */
  function showPlayers() {
    mode = 'menu'; save(); $('hud').hidden = true; screen.hidden = false;
    const cards = roster.players.map((p) => {
      const s = p.id === roster.current ? S : loadSave(p.id);
      return `<button class="pcard" data-s="pl-${p.id}"><div class="ph">${s.look ? HH.personSvg(s.look, {}) : '<span class="plus">?</span>'}</div><b>${escH(p.name)}</b><small>Level ${s.level} · ${cap1(s.diff)}${s.age ? ` · ${s.age}` : ''}</small></button>`;
    }).join('');
    screen.innerHTML = `<div class="start"><div class="logo">Hometown<span>Heroes</span></div><h2 class="who">Who's playing?</h2>
      <div class="plist">${cards}${roster.players.length < MAX_PLAYERS ? '<button class="pcard add" data-s="addp"><div class="ph"><span class="plus">+</span></div><b>New player</b><small>Make a hero</small></button>' : ''}</div>
      <button class="btn small" data-s="parents">👪 Parents</button></div>`;
  }
  function selectPlayer(id) {
    roster.current = id; saveRoster(); S = loadSave(id);
    trail.length = 0; tiredT = 0; hungryHint = thirstHint = false; race = null; confirmNew = false; secret = false;
    placeNPCs(); loadFog();
    if (!S.look) { draft = null; showCreator(); } else showStart();
  }
  let newDraft = null;
  function showNewPlayer() {
    const d = newDraft;
    screen.innerHTML = `<div class="start"><h2 class="who">New player</h2>
      <div class="levels"><b>What is your name?</b><input id="pname" class="name" maxlength="14" autocomplete="off" value="${escH(d.name)}" placeholder="Name"></div>
      <div class="levels"><b>How old are you?</b>${ageRow(d.age, 'np-a-')}<small>The maths questions on the challenge roads fit your age.</small></div>
      <div class="levels"><b>Puzzles</b><div class="row">${['easy', 'medium', 'hard'].map((k) => `<button class="choice${d.diff === k ? ' on' : ''}" data-s="np-d-${k}">${cap1(k)}</button>`).join('')}</div><small>${DIFF_TEXT[d.diff]}</small></div>
      <div class="msg no">${d.msg || ''}</div>
      <button class="btn go" data-s="np-go">Next: make your hero ▶</button><button class="btn small" data-s="np-back">◀ Back</button></div>`;
  }
  function createPlayer() {
    const name = newDraft.name.trim();
    if (!name) { newDraft.msg = 'Type a name first.'; showNewPlayer(); return; }
    if (!newDraft.age) { newDraft.msg = 'Tap your age first.'; showNewPlayer(); return; }
    const id = `p${Date.now().toString(36)}`;
    roster.players.push({ id, name }); roster.current = id; saveRoster();
    writeJSON(pkey(id), { ...fresh(), name, diff: newDraft.diff, age: newDraft.age }); newDraft = null; selectPlayer(id);
  }

  /* ---------------- parents: PIN gate + progress dashboard ---------------- */
  let gate = null, dashSel = null, dashEdit = false, dashDel = false, dashMsg = '';
  function showGate() {
    gate = gate || { mode: roster.pin ? 'enter' : 'set', typed: '', msg: '' };
    const g = gate, forgot = g.mode === 'forgot';
    const title = { set: 'Choose a 4-digit parent PIN. Children should not know it.', confirm: 'Type the same PIN again.', enter: 'Type the parent PIN.', forgot: `Grown-up question: what is ${g.a} × ${g.b}?` }[g.mode];
    screen.innerHTML = `<div class="start gate"><h2 class="who">👪 Parents</h2><p>${title}</p>
      <div class="pinbox">${forgot ? `<span class="ans">${g.typed || '?'}</span>` : Array.from({ length: 4 }, (_, i) => `<i class="${i < g.typed.length ? 'on' : ''}"></i>`).join('')}</div>
      <div class="msg ${g.cls || ''}">${g.msg || ''}</div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-s="pin-${n}">${n}</button>`).join('')}<button class="del" data-s="pin-del">⌫</button><button data-s="pin-0">0</button>${forgot ? '<button class="ok" data-s="pin-ok">✓</button>' : '<span></span>'}</div>
      ${g.mode === 'enter' ? '<button class="link" data-s="gate-forgot">Forgot the PIN?</button>' : ''}
      <button class="btn small" data-s="gate-back">◀ Back</button></div>`;
  }
  function gateKey(k) {
    const g = gate;
    if (k === 'del') g.typed = g.typed.slice(0, -1);
    else if (k === 'ok') {
      if (+g.typed === g.a * g.b) { roster.pin = null; saveRoster(); gate = { mode: 'set', typed: '', msg: 'Right! Now choose a new PIN.', cls: 'ok' }; }
      else { sfx.no(); g.typed = ''; g.msg = 'Not quite. Try again.'; g.cls = 'no'; }
    } else if (g.typed.length < 4) g.typed += k;
    if (g.mode !== 'forgot' && g.typed.length === 4) {
      if (g.mode === 'set') gate = { mode: 'confirm', first: g.typed, typed: '', msg: '' };
      else if (g.mode === 'confirm') {
        if (g.typed === g.first) { roster.pin = g.typed; saveRoster(); gate = null; showDash(); return; }
        sfx.no(); gate = { mode: 'set', typed: '', msg: 'The two PINs were different. Try again.', cls: 'no' };
      } else if (g.typed === roster.pin) { gate = null; showDash(); return; }
      else { sfx.no(); g.typed = ''; g.msg = 'Wrong PIN.'; g.cls = 'no'; }
    }
    showGate();
  }
  const SKILLS = [['maths', 'Maths'], ['spelling', 'Spelling'], ['reading', 'Reading (story order)'], ['patterns', 'Patterns'], ['time', 'Telling the time'], ['maps', 'Directions and maps'], ['nature', 'Nature and science'], ['history', 'History']];
  const fmtTime = (sec) => { const m = Math.round(sec / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
  const fmtDate = (t) => (t ? new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : '');
  function showDash() {
    mode = 'menu'; $('hud').hidden = true; screen.hidden = false;
    const ps = roster.players;
    if (!ps.length) { screen.innerHTML = '<div class="start dash"><h2 class="who">👪 Parents</h2><div class="levels">No players yet. Make one on the start screen.</div><button class="btn small" data-s="dback">◀ Back</button></div>'; return; }
    if (!ps.some((x) => x.id === dashSel)) dashSel = ps[0].id;
    const p = ps.find((x) => x.id === dashSel), s = p.id === roster.current ? S : loadSave(p.id), st = s.stats;
    const lvls = Object.entries(LEVELS), total = lvls.reduce((n, [, l]) => n + l.quests.length, 0), done = lvls.reduce((n, [, l]) => n + l.quests.filter((k) => s.q[k] === 2).length, 0);
    const levelRows = lvls.map(([n, l]) => {
      const qd = l.quests.filter((k) => s.q[k] === 2).length, qt = l.quests.length, rec = st.levels[n] || {}, fin = qd === qt || +n < s.level, now = +n === s.level && !fin;
      const info = fin ? `✔ Finished${rec.done ? ` ${fmtDate(rec.done)}` : ''}${rec.time ? ` · ${fmtTime(rec.time)}` : ''}` : now ? `▶ Playing now · ${qd} of ${qt} tasks${rec.time ? ` · ${fmtTime(rec.time)}` : ''}` : '🔒 Not yet';
      return `<div class="lvl${fin || now ? '' : ' off'}"><div class="hd"><b>${n}. ${l.road ? `${l.road}: ` : ''}${l.name}</b><span>${MAP_NAMES[l.map]}</span></div>
        <div class="meter" role="img" aria-label="${qd} of ${qt} tasks"><i style="width:${(qd / qt) * 100}%"></i></div><small>${info}</small></div>`;
    }).join('');
    const days = Array.from({ length: 7 }, (_, i) => { const t = Date.now() - (6 - i) * 864e5; return { k: dayKey(t), d: new Date(t), m: Math.round((st.days[dayKey(t)] || 0) / 60) }; });
    const maxM = Math.max(10, ...days.map((d) => d.m)), weekM = days.reduce((n, d) => n + d.m, 0), top = days.reduce((a, d) => (d.m > a.m ? d : a), days[0]);
    const week = days.map((d, i) => `<div class="day" title="${d.d.toLocaleDateString(undefined, { weekday: 'long' })}: ${d.m} min">
      <span class="v">${d.m && (d === top || i === 6) ? d.m : ''}</span><div class="col"><i style="height:${(d.m / maxM) * 100}%"></i></div><small>${i === 6 ? 'Today' : d.d.toLocaleDateString(undefined, { weekday: 'short' })}</small></div>`).join('');
    const skillRows = SKILLS.map(([k, label]) => {
      const r = st.skills[k], n = r ? r.ok + r.no : 0, pct = n ? Math.round((r.ok / n) * 100) : 0;
      const note = !n ? 'Not tried yet' : `${r.ok} of ${n} right (${pct}%)${r.help ? `, ${r.help} with 🧮 help` : ''}${n >= 5 && pct < 60 ? ' · 🔁 practise more' : n >= 5 && pct >= 85 ? ' · ⭐ strong' : ''}`;
      return `<div class="skill${n ? '' : ' off'}"><div class="hd"><b>${label}</b></div>${n ? `<div class="meter" role="img" aria-label="${pct}% right"><i style="width:${pct}%"></i></div>` : ''}<small>${note}</small></div>`;
    }).join('');
    screen.innerHTML = `<div class="start dash"><h2 class="who">👪 Parents</h2>
      ${ps.length > 1 ? `<div class="row pick">${ps.map((x) => `<button class="choice${x.id === p.id ? ' on' : ''}" data-s="ds-${x.id}">${escH(x.name)}</button>`).join('')}</div>` : ''}
      <div class="levels who2"><div class="ph">${s.look ? HH.personSvg(s.look, {}) : ''}</div><div>
        ${dashEdit ? `<input id="dname" class="name" maxlength="14" value="${escH(p.name)}"><button class="btn small" data-s="dren-ok">Save</button>` : `<b class="nm">${escH(p.name)}</b> <button class="link" data-s="dren">rename</button>`}
        <div class="row">${['easy', 'medium', 'hard'].map((k) => `<button class="choice${s.diff === k ? ' on' : ''}" data-s="dd-${k}">${cap1(k)}</button>`).join('')}</div><small>${DIFF_TEXT[s.diff]}</small>
        <div class="agep"><b>Age</b>${ageRow(s.age, 'da-')}<small>${s.age ? `Maths road questions for ages ${ageBand(s)}.` : `No age yet: maths road questions for ages ${ageBand(s)} (from the puzzle level).`}</small></div></div></div>
      <div class="kpis">
        <div><small>Now playing</small><b>Level ${s.level}</b><span>${LEVELS[s.level].name}</span></div>
        <div><small>Tasks done</small><b>${done} / ${total}</b><span>all levels</span></div>
        <div><small>Play time</small><b>${fmtTime(st.time)}</b><span>in total</span></div>
        <div><small>Last played</small><b>${st.last ? (dayKey(st.last) === dayKey() ? 'Today' : fmtDate(st.last)) : '—'}</b><span>${st.last ? new Date(st.last).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : 'not yet'}</span></div>
      </div>
      <div class="levels"><b>Play time, last 7 days</b><small>${weekM} min this week</small><div class="week">${week}</div></div>
      <div class="levels"><b>Puzzles</b><small>Every answer counts, right or wrong.</small>${skillRows}</div>
      <div class="levels"><b>Levels</b>${levelRows}</div>
      <div class="msg ok">${dashMsg}</div>
      <button class="btn small ${dashDel ? 'warn' : ''}" data-s="ddel">${dashDel ? `Tap again to remove ${escH(p.name)} and all progress` : '🗑 Remove this player'}</button>
      <button class="btn small" data-s="dpin">🔑 Change the PIN</button>
      <button class="btn small" data-s="dback">◀ Back to the game</button>
      <small class="note">Progress is saved only on this device. Nothing is sent anywhere.</small></div>`;
    dashMsg = '';
  }
  function editPlayerSave(id, f) { // change a player's save, whether or not they are playing now
    if (id === roster.current) { f(S); save(); return; }
    const s = loadSave(id); f(s); writeJSON(pkey(id), s);
  }
  function dashAct(a) {
    if (a !== 'ddel') dashDel = false;
    if (a.startsWith('ds-')) { dashSel = a.slice(3); dashEdit = false; }
    else if (a.startsWith('da-')) { const v = +a.slice(3); editPlayerSave(dashSel, (s) => { s.age = v; }); dashMsg = `Age set to ${v}.`; }
    else if (a.startsWith('dd-')) { const d = a.slice(3); editPlayerSave(dashSel, (s) => { s.diff = d; }); dashMsg = `Puzzles set to ${cap1(d)}.`; }
    else if (a === 'dren') dashEdit = true;
    else if (a === 'dren-ok') {
      const v = ($('dname').value || '').trim(); dashEdit = false;
      if (v) { roster.players.find((x) => x.id === dashSel).name = v; saveRoster(); editPlayerSave(dashSel, (s) => { s.name = v; }); }
    } else if (a === 'ddel') {
      if (!dashDel) dashDel = true;
      else {
        dashDel = false; localStorage.removeItem(pkey(dashSel)); roster.players = roster.players.filter((x) => x.id !== dashSel);
        if (roster.current === dashSel) { roster.current = null; S = fresh(); }
        saveRoster(); dashSel = null; dashMsg = 'Player removed.';
      }
    } else if (a === 'dpin') { gate = { mode: 'set', typed: '', msg: '' }; showGate(); return; }
    else if (a === 'dback') { dashEdit = false; if (roster.current && S.look && roster.players.length === 1) showStart(); else showPlayers(); return; }
    showDash();
  }
  const OPTIONS = [
    ['Skin', 'skin', HH.SKINS], ['Hair', 'hair', HH.HAIR_STYLES], ['Hair colour', 'hairColor', Object.values(HH.HAIR_COLORS)],
    ['Top', 'top', HH.TOPS], ['Top colour', 'topColor', Object.values(HH.CLOTHES)], ['Bottom', 'bottom', HH.BOTTOMS],
    ['Bottom colour', 'bottomColor', Object.values(HH.CLOTHES)], ['Hat', 'hat', HH.HATS], ['Hat colour', 'hatColor', Object.values(HH.CLOTHES)], ['Glasses', 'glasses', [false, true]],
  ];
  let draft = null;
  function showCreator() {
    draft = draft || { ...HH.DEFAULT_LOOK, ...(S.look || {}), kid: true };
    screen.innerHTML = `<div class="creator"><h2>Make your hero</h2><div class="preview">${HH.personSvg(draft, {})}</div>
      <div class="opts">${OPTIONS.map(([label, key, vals]) => `<b>${label}</b><div class="chips">${vals.map((v, i) => {
        const col = typeof v === 'string' && v[0] === '#';
        return `<button class="${col ? 'sw' : ''}${draft[key] === v ? ' on' : ''}" data-s="o-${key}-${i}" ${col ? `style="background:${v}"` : ''} aria-label="${label} ${v}">${col ? '' : v === true ? 'yes' : v === false ? 'no' : v}</button>`;
      }).join('')}</div>`).join('')}</div>
      <button class="btn" data-s="random">🎲 Surprise me</button><button class="btn go" data-s="done">Let's go!</button></div>`;
  }
  screen.addEventListener('input', (e) => { if (e.target.id === 'pname' && newDraft) newDraft.name = e.target.value; });
  screen.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'pname') createPlayer(); else if (e.key === 'Enter' && e.target.id === 'dname') dashAct('dren-ok'); });
  screen.addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]'); if (!b) return;
    const a = b.dataset.s; sfx.tap();
    if (a === 'logo') { // secret: tap the logo 5 times quickly to jump to a level
      const now = Date.now(); logoTaps = now - lastTap < 600 ? logoTaps + 1 : 1; lastTap = now;
      if (logoTaps >= 5) { secret = true; logoTaps = 0; showStart(); }
      return;
    }
    if (a.startsWith('jump-')) { jumpTo(+a.slice(5)); return; }
    if (a === 'players') { showPlayers(); return; }
    if (a.startsWith('pl-')) { selectPlayer(a.slice(3)); return; }
    if (a === 'addp') { newDraft = { name: '', diff: 'easy', age: 0 }; showNewPlayer(); return; }
    if (a.startsWith('np-d-')) { newDraft.diff = a.slice(5); newDraft.msg = ''; showNewPlayer(); return; }
    if (a === 'np-go') { createPlayer(); return; }
    if (a === 'np-back') { newDraft = null; showPlayers(); return; }
    if (a === 'parents') { gate = null; showGate(); return; }
    if (a.startsWith('pin-')) { gateKey(a.slice(4)); return; }
    if (a === 'gate-forgot') { gate = { mode: 'forgot', typed: '', msg: '', a: rnd(13, 29), b: rnd(3, 9) }; showGate(); return; }
    if (a === 'gate-back') { gate = null; showPlayers(); return; }
    if (/^(ds-|dd-|da-|dren|ddel|dpin|dback)/.test(a)) { dashAct(a); return; }
    if (a.startsWith('np-a-')) { newDraft.age = +a.slice(5); newDraft.diff = diffFor(newDraft.age); newDraft.msg = ''; showNewPlayer(); return; }
    if (a.startsWith('age-')) { S.age = +a.slice(4); save(); showStart(); return; }
    if (a !== 'new') confirmNew = false;
    if (a === 'play') { if (!S.look) { draft = null; showCreator(); } else startGame(); }
    else if (a === 'hero') { draft = null; showCreator(); }
    else if (a.startsWith('d-')) { S.diff = a.slice(2); showStart(); }
    else if (a === 'new') {
      if (!confirmNew) { confirmNew = true; showStart(); return; }
      confirmNew = false; S = { ...fresh(), look: S.look, diff: S.diff, age: S.age, name: S.name, stats: S.stats }; trail.length = 0; placeNPCs(); loadFog(); save(); showStart();
    } else if (a.startsWith('o-')) {
      const [, key, i] = a.split('-'); draft[key] = OPTIONS.find((o) => o[1] === key)[2][+i]; showCreator();
    } else if (a === 'random') {
      for (const [, key, vals] of OPTIONS) draft[key] = vals[Math.floor(Math.random() * vals.length)];
      if (Math.random() < 0.6) draft.hat = 'none';
      showCreator();
    } else if (a === 'done') { S.look = draft; save(); startGame(); }
  });
  function startGame() {
    screen.hidden = true; screen.innerHTML = ''; $('hud').hidden = false; mode = 'play';
    race = null; // a race stops when you leave the game
    renderHUD(); target = null; shownKey = ''; $('act').hidden = true;
    if (!S.intro) {
      S.intro = true; save();
      say(INTROS[S.level], null, () => { $('walkHint').hidden = false; });
    }
  }
  function goLevel(n) {
    const oldMap = curMap();
    closeOv(); S.level = n; S.party = false; S.intro = false; S.face = 'down'; S.energy = Math.max(S.energy, 80); S.water = Math.max(S.water, 80); S.follow = null;
    const [sc, sr] = START[n]; S.x = sc * T; S.y = sr * T;
    if (curMap() !== oldMap || curMap() === 'school') for (const k of Object.keys(S.bag)) if (!(ITEMS[k] && (ITEMS[k].food || ITEMS[k].drink))) delete S.bag[k]; // tools stay at home
    S.seen = []; trail.length = 0; placeNPCs(); loadFog(); save(); startGame();
  }
  $('questBtn').addEventListener('click', () => { if (!busy()) { sfx.tap(); openQuests(); } });
  $('menuBtn').addEventListener('click', () => { if (!$('dlg').hidden || !ov.hidden) return; sfx.tap(); showStart(); });
  addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') save(); });

  // Test hook, only with ?debug in the address.
  if (/[?&]debug/.test(location.search)) window.__hh = { get S() { return S; }, tp: (c, r) => { S.x = c * T; S.y = r * T; reveal(); }, act, target: () => target && target.label, nextLine, ov, blocked, targets, QDEF, NPCS, finishQ, addItem, closeOv, makeHelp, helpSteps, gens: { makeSum, makeStory, makeDoor, makeDino, makeShop, makeGlyph, makeMeasure, makeMarket, makeFraction, makeMoney, makePattern, makeClock, makeMoney, makeFraction, makeMeasure, makeMarket, makeFact, makeSort, makeDoor, makeDino, makeShop, makeSpace, makeGlyph, makeHistory, makeCount, makeTrail, makeMill, makeBond, makeGate }, ageBand, openCrossroads, jumpTo, seatPuzzle, compassPuzzle, choiceQuiz, roster, selectPlayer, snapMap: async (n, scale = 1, type = 'image/webp') => { // a bird's-eye picture of a whole map (for the world map page)
    jumpTo(n); closeOv();
    for (const l of Object.keys(LEVELS)) if (+l <= n) for (const k of LEVELS[l].quests) S.q[k] = 2;
    for (const d of Object.values(QDEF)) if (d.spots) d.spots.forEach((_, i) => { S.flags[`${d.flag}${i}`] = true; });
    S.flags.door9 = true; S.flags.bridge10 = true; S.party = true; // repaired stage, cut ribbon
    const items = () => props.filter(onLevel).sort((a, b) => (a.flat ? -1e9 : a.by) - (b.flat ? -1e9 : b.by)).map((p) => { const [key, make] = PROP_ART[p.k](p); return [p, art(key, make, p.w, p.h)]; });
    items(); await new Promise((r) => setTimeout(r, 1500));
    const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; const g = c.getContext('2d'); g.scale(scale, scale);
    g.drawImage(groundCs[curMap()] || (groundCs[curMap()] = buildGround(curMap())), 0, 0, W, H);
    for (const [p, e] of items()) if (e.img.complete && e.img.naturalWidth) g.drawImage(e.img, p.cx - p.w / 2, p.by - p.base, p.w, p.h);
    return { map: curMap(), w: W, h: H, url: c.toDataURL(type, 0.88) };
  }, mathsLock, spelling, get tired() { return tiredT; } };

  if (S.party && !allDone()) S.party = false; // new quests since the party: finish them for a new party
  placeNPCs(); resize(); loadFog(); if (roster.players.length === 1 && roster.current && S.look) showStart(); else showPlayers(); requestAnimationFrame(loop);
})();
