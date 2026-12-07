// Wren & the Last Light: the world. One state object holds the story —
// where Wren stands, what she carries, what Bram remembers, and which of
// the three lamp steps (oil, crank, flint) are done. Every change goes
// through a named method, so the screenshot stager can play the real rules
// forward and the renderer only ever reads state.

import { BRAM_LINES, FLOOR_Y, HOTSPOTS, ITEMS, SCENE_CLIFF, SCENE_LAMP, WREN_LINES } from './config.js';

export const EVENT_PICKUP = 'pickup';
export const EVENT_TALK = 'talk';
export const EVENT_USE = 'use';
export const EVENT_WIN = 'win';
export const EVENT_WRONG = 'wrong';
export const EVENT_WALK = 'walk';

export function createWorld(random) {
  const state = {
    scene: SCENE_LAMP,
    screen: 'title',
    /** Wren's feet, in logical coordinates; she walks the floor line. */
    wrenX: 640,
    wrenTarget: 640,
    wrenFacing: -1,
    walking: false,
    /** Inventory, in the order items were taken. */
    inventory: [],
    selected: null,
    /** The lamp's three steps, in story order: oil, then crank, then flint. */
    oiled: false,
    wound: false,
    lit: false,
    /** The chest out on the cliff. */
    chestOpen: false,
    /** Which of Bram's lines he says next: he remembers what Wren did. */
    bramStage: 0,
    /** Dialogue now on screen: { speaker, text } or null. */
    dialogue: null,
    /** The line Wren is saying to herself, shown the same way. */
    /** Steps taken and time played, for the ending screen. */
    steps: 0,
    startedAt: 0,
    elapsedMs: 0,
    wonAt: 0,
    /** Seeded decoration: stars, wave phase, where the gull perches. */
    stars: [],
    gullX: 410,
  };

  function seedSky() {
    state.stars = [];
    for (let i = 0; i < 90; i += 1) {
      state.stars.push({
        x: random.range(0, 1280),
        y: random.range(0, 420),
        r: random.range(0.6, 2.2),
        tw: random.range(0, Math.PI * 2),
      });
    }
    state.gullX = random.range(370, 450);
  }

  function reset() {
    state.scene = SCENE_LAMP;
    state.screen = 'play';
    state.wrenX = 640;
    state.wrenTarget = 640;
    state.wrenFacing = -1;
    state.walking = false;
    state.inventory = [];
    state.selected = null;
    state.oiled = false;
    state.wound = false;
    state.lit = false;
    state.chestOpen = false;
    state.bramStage = 0;
    state.dialogue = null;
    state.steps = 0;
    state.startedAt = 0;
    state.elapsedMs = 0;
    state.wonAt = 0;
    seedSky();
  }

  function say(speaker, text) {
    state.dialogue = { speaker, text };
  }

  function clearDialogue() {
    state.dialogue = null;
  }

  function has(itemId) {
    return state.inventory.some((item) => item.id === itemId);
  }

  function give(itemId) {
    if (!has(itemId)) state.inventory.push(ITEMS[itemId]);
  }

  function walkTo(x) {
    state.wrenTarget = Math.max(90, Math.min(1190, x));
    state.walking = Math.abs(state.wrenTarget - state.wrenX) > 4;
    if (state.walking) state.wrenFacing = state.wrenTarget > state.wrenX ? 1 : -1;
  }

  /** Advance Wren along the floor; returns true when she arrives. */
  function stepWalk(dt) {
    if (!state.walking) return true;
    const dist = state.wrenTarget - state.wrenX;
    const step = Math.sign(dist) * 280 * dt;
    if (Math.abs(step) >= Math.abs(dist)) {
      state.wrenX = state.wrenTarget;
      state.walking = false;
      return true;
    }
    state.wrenX += step;
    return false;
  }

  /** Talk to Bram: his line depends on what Wren has done, and the first
   * talk is the one that hands her the brass key. */
  function talkToBram() {
    let stage = state.bramStage;
    if (state.lit) stage = 4;
    else if (has('flint')) stage = 3;
    else if (has('key')) stage = 2;
    else if (stage === 0) stage = 1;
    state.bramStage = stage;
    say('Bram', BRAM_LINES[stage]);
    if (stage === 1) give('key');
    return EVENT_TALK;
  }

  function takeOilCan() {
    if (has('oil')) return EVENT_WRONG;
    give('oil');
    say('Wren', WREN_LINES.takeOil);
    return EVENT_PICKUP;
  }

  function unlockChest() {
    if (state.chestOpen) {
      say('Wren', WREN_LINES.chestEmpty);
      return EVENT_WRONG;
    }
    if (!has('key')) {
      say('Wren', WREN_LINES.chestLocked);
      return EVENT_WRONG;
    }
    state.chestOpen = true;
    give('flint');
    say('Wren', WREN_LINES.takeFlint);
    return EVENT_PICKUP;
  }

  /** Use an inventory item on a hotspot, in story order. */
  function useItemOn(itemId, hotspotId) {
    state.selected = null;
    if (hotspotId === 'lens') {
      if (itemId === 'oil' && !state.oiled) {
        state.oiled = true;
        say('Wren', WREN_LINES.oilLamp);
        return EVENT_USE;
      }
      if (itemId === 'flint' && state.oiled && state.wound && !state.lit) {
        state.lit = true;
        state.wonAt = state.elapsedMs;
        say('Wren', WREN_LINES.lightLamp);
        return EVENT_WIN;
      }
      if (itemId === 'flint' && !state.oiled) {
        say('Wren', WREN_LINES.needOilFirst);
        return EVENT_WRONG;
      }
      if (itemId === 'flint' && state.oiled && !state.wound) {
        say('Wren', WREN_LINES.needFlint);
        return EVENT_WRONG;
      }
      if (state.lit) {
        say('Wren', WREN_LINES.alreadyLit);
        return EVENT_WRONG;
      }
      say('Wren', WREN_LINES.wrongItemLens);
      return EVENT_WRONG;
    }
    if (hotspotId === 'crank') {
      if (itemId === 'oil' && !state.oiled) {
        state.oiled = true;
        say('Wren', WREN_LINES.oilLamp);
        return EVENT_USE;
      }
      if (!state.oiled) {
        say('Wren', WREN_LINES.needOilCrank);
        return EVENT_WRONG;
      }
      say('Wren', WREN_LINES.wrongItemCrank);
      return EVENT_WRONG;
    }
    if (hotspotId === 'chest') {
      if (itemId === 'key') return unlockChest();
      say('Wren', WREN_LINES.wrongItemChest);
      return EVENT_WRONG;
    }
    say('Wren', WREN_LINES.wrongItemLens);
    return EVENT_WRONG;
  }

  /** Wind the crank by hand: only after the lamp is oiled. */
  function windCrank() {
    if (state.wound) {
      say('Wren', 'The lens is already turning, smooth as butter.');
      return EVENT_WRONG;
    }
    if (!state.oiled) {
      say('Wren', WREN_LINES.needOilCrank);
      return EVENT_WRONG;
    }
    state.wound = true;
    say('Wren', WREN_LINES.windCrank);
    return EVENT_USE;
  }

  /** Oil the lamp straight from the can, without aiming at a hotspot. */
  function oilLampDirect() {
    if (!has('oil')) return EVENT_WRONG;
    if (state.oiled) {
      say('Wren', 'The lamp is oiled already.');
      return EVENT_WRONG;
    }
    state.oiled = true;
    say('Wren', WREN_LINES.oilLamp);
    return EVENT_USE;
  }

  function lookAt(hotspotId) {
    for (const scene of [SCENE_LAMP, SCENE_CLIFF]) {
      const hit = HOTSPOTS[scene].find((h) => h.id === hotspotId);
      if (hit) {
        say('Wren', hit.look);
        return EVENT_TALK;
      }
    }
    return EVENT_WRONG;
  }

  function changeScene(scene) {
    state.scene = scene;
    state.wrenX = scene === SCENE_CLIFF ? 180 : 640;
    state.wrenTarget = state.wrenX;
    state.walking = false;
    state.dialogue = null;
  }

  function endGame() {
    state.screen = 'over';
  }

  reset();
  return {
    state,
    reset,
    say,
    clearDialogue,
    has,
    give,
    walkTo,
    stepWalk,
    talkToBram,
    takeOilCan,
    unlockChest,
    useItemOn,
    windCrank,
    oilLampDirect,
    lookAt,
    changeScene,
    endGame,
  };
}
