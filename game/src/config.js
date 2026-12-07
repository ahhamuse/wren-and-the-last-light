// Wren & the Last Light: every constant the game reads. The palette is a
// dusk sea against one warm lamp; the scenes, hotspots and dialogue live
// here so the world and the renderer never hard-code a line of story.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const FLOOR_Y = 640;
export const WALK_SPEED = 280;
export const BEST_KEY = 'wren-last-light-best-ms';

/** The lamp-room and cliff scenes, and the order the game walks them. */
export const SCENE_LAMP = 'lamp';
export const SCENE_CLIFF = 'cliff';

/** Screens the loop draws: title, play, the lit ending. */
export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Verbs the cursor can carry; the label is drawn beside the pointer. */
export const VERB_LOOK = 'Look';
export const VERB_TALK = 'Talk';
export const VERB_TAKE = 'Take';
export const VERB_USE = 'Use';
export const VERB_GO = 'Go';
export const VERB_OPEN = 'Open';
export const VERB_WALK = 'Walk';

/** The dusk palette: deep sea blues, warm brass and lamp amber. */
export const PALETTE = {
  skyTop: '#0d1526',
  skyMid: '#1d2f52',
  skyLow: '#3a4a6e',
  sea: '#12263f',
  seaLight: '#1e4066',
  woodDark: '#4a3220',
  wood: '#6b4a2f',
  woodLight: '#8a6742',
  brass: '#c9a227',
  brassDark: '#8a6d1c',
  amber: '#ffb347',
  amberHot: '#ffd98a',
  parchment: '#f2e3c2',
  ink: '#2b2118',
  wrenCoat: '#2e6f6a',
  wrenScarf: '#c0392b',
  bramCoat: '#33415c',
};

/** Inventory items, in the order they join the strip. */
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil can', blurb: 'Lamp oil, sloshing and smelling of the sea.' },
  key: { id: 'key', name: 'Brass key', blurb: 'Bram\u2019s key, warm from his pocket.' },
  flint: { id: 'flint', name: 'Flint', blurb: 'A good sparking stone from the sea chest.' },
};

/**
 * Hotspots, per scene. Each one names its box, its verb, and the line Wren
 * says when she looks at it. `id` is what the world logic switches on.
 * Boxes are in logical 1280x800 coordinates.
 */
export const HOTSPOTS = {
  [SCENE_LAMP]: [
    { id: 'lens', verb: VERB_LOOK, x: 470, y: 110, w: 340, h: 380, label: 'The great lens',
      look: 'The great lens. Dark as a closed eye.' },
    { id: 'crank', verb: VERB_USE, x: 850, y: 360, w: 110, h: 170, label: 'Clockwork crank',
      look: 'The crank that turns the lens. It has not moved in hours.' },
    { id: 'oilcan', verb: VERB_TAKE, x: 120, y: 210, w: 150, h: 110, label: 'Oil can',
      look: 'A can of lamp oil on the shelf, right where Bram leaves it.' },
    { id: 'bram', verb: VERB_TALK, x: 1010, y: 400, w: 190, h: 240, label: 'Old Bram',
      look: 'Bram, keeper of this light for forty years. His knees gave out before his pride did.' },
    { id: 'stove', verb: VERB_LOOK, x: 900, y: 470, w: 110, h: 170, label: 'The stove',
      look: 'The little stove ticks as it cools. Bram keeps his tea on it.' },
    { id: 'door', verb: VERB_GO, x: 20, y: 300, w: 110, h: 340, label: 'Door to the cliff',
      look: 'The door out to the cliff path. The wind is singing through its cracks.' },
    { id: 'window', verb: VERB_LOOK, x: 1120, y: 120, w: 130, h: 130, label: 'Round window',
      look: 'Through the glass: the sea, black as ink, and no ship yet.' },
    { id: 'charts', verb: VERB_LOOK, x: 300, y: 330, w: 140, h: 90, label: 'Sea charts',
      look: 'Bram\u2019s charts. Every rock around this point is marked in his shaky hand.' },
  ],
  [SCENE_CLIFF]: [
    { id: 'chest', verb: VERB_OPEN, x: 690, y: 545, w: 180, h: 120, label: 'Sea chest',
      look: 'Bram\u2019s sea chest, locked tight against the gulls.' },
    { id: 'lighthouse', verb: VERB_LOOK, x: 60, y: 80, w: 210, h: 560, label: 'The lighthouse',
      look: 'Our lighthouse, tall and dark. Her lamp room is black tonight.' },
    { id: 'ship', verb: VERB_LOOK, x: 880, y: 420, w: 300, h: 110, label: 'The Meridian',
      look: 'The Meridian, out on the water. She needs our light to find the harbour.' },
    { id: 'gull', verb: VERB_LOOK, x: 370, y: 480, w: 90, h: 80, label: 'A gull',
      look: 'A gull, eyeing the chest like it owns it.' },
    { id: 'lighthouseDoor', verb: VERB_GO, x: 140, y: 490, w: 100, h: 150, label: 'Back inside',
      look: 'The lighthouse door. Warmth and lamplight wait on the other side.' },
    { id: 'rocks', verb: VERB_LOOK, x: 980, y: 600, w: 280, h: 110, label: 'The rocks',
      look: 'Teeth of rock under the water. Without the light, the Meridian will find them.' },
  ],
};

/**
 * Bram remembers what Wren has done: each stage is a line he says when she
 * talks to him, and the first talk is the one that hands her the key.
 */
export const BRAM_LINES = [
  'Wren! The lamp\u2019s gone dark, and the Meridian sails in tonight. If she can\u2019t see us, she\u2019ll break on the rocks.',
  'Take my brass key. The flint\u2019s in the sea chest, out on the cliff. I keep it locked against the gulls \u2014 thieving things.',
  'The chest, child. The flint\u2019s in the chest. My knees won\u2019t do the cliff path twice in one night.',
  'Oil first, then the crank, then the flint. That\u2019s the order. I taught you that when you were knee-high.',
  'There she burns! Look at her go, Wren. You did it.',
];

/** Wren's own barks: what she says when a use is out of order or plain. */
export const WREN_LINES = {
  needOilFirst: 'The wick is dry as bone. Oil first.',
  needOilCrank: 'The gears grind, dry and stubborn. They need oil.',
  needFlint: 'The lamp is oiled and wound. Now it needs a spark.',
  alreadyLit: 'She burns! The Meridian will see us for miles.',
  chestLocked: 'Locked. Bram\u2019s key should open it.',
  chestEmpty: 'Empty now, except for gull feathers and old rope.',
  wrongItemLens: 'That won\u2019t light the lamp.',
  wrongItemCrank: 'The crank takes a hand, not that.',
  wrongItemChest: 'That doesn\u2019t fit the chest.',
  takeOil: 'Oil can, full. One step closer to light.',
  takeFlint: 'The flint! Cold, hard, and ready to spark.',
  windCrank: 'The gears catch, one by one. The lens begins to turn.',
  oilLamp: 'Oil glugs into the lamp. The wick drinks it up.',
  lightLamp: 'A spark \u2014 and the dark lifts. The lamp is lit!',
  gullSteals: 'Shoo! That gull would steal the flint if I let it.',
};

/** The ending screen's lines, once the lamp burns. */
export const END_LINES = {
  title: 'THE LIGHT IS LIT',
  body: 'The beam sweeps out over the black water, and far below, the Meridian answers with her horn. Bram is already asleep in his chair, smiling. Wren did it.',
};
