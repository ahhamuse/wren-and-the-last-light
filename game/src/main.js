// Wren & the Last Light: boot and the one loop. Input is read every
// frame, the world advances in fixed 1/60 s steps, and the renderer paints
// what is there. The game moves between three screens: title, play and the
// lit ending. A click walks Wren to the thing first, then the thing
// answers — walking and using answer at once.
//
// ?seed=N fixes the stars and the gull. ?shot=start|play|puzzle|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_PICKUP, EVENT_TALK, EVENT_USE, EVENT_WIN, EVENT_WRONG } from './world.js';
import { ACTION_CLICK, ACTION_MOVE, createInput, floorAt, hotspotAt, inventorySlotAt } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;
/** Where Wren stops to work on each hotspot, in logical x. */
const STAND_AT = {
  lens: 640, crank: 880, oilcan: 220, bram: 990, stove: 900,
  door: 150, window: 1080, charts: 370,
  chest: 760, lighthouse: 320, ship: 980, gull: 430,
  lighthouseDoor: 190, rocks: 1050,
};

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world, 2.5, { x: -1, y: -1, inside: false });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, onInput);
  let screen = SCREEN_TITLE;
  let hover = { x: -1, y: -1, inside: false };
  /** The action Wren runs once she reaches the thing she was sent to. */
  let pending = null;
  let last = performance.now();

  function startGame() {
    world.reset();
    world.state.startedAt = performance.now();
    screen = SCREEN_PLAY;
    announce('Playing. Click to walk, click things to look, take and use. Talk to Bram.');
  }

  function finishGame() {
    screen = SCREEN_OVER;
    audio.horn();
    announce(`The light is lit. ${world.state.steps} steps. Click to play again.`);
  }

  function playEvent(event) {
    if (event === EVENT_PICKUP) audio.pickup();
    else if (event === EVENT_TALK) audio.talk();
    else if (event === EVENT_USE) audio.crank();
    else if (event === EVENT_WIN) {
      audio.light();
      window.setTimeout(finishGame, 1500);
    } else if (event === EVENT_WRONG) audio.wrong();
    else audio.click();
  }

  /** Walk to `x`, then run `action` on arrival. */
  function walkThen(x, action) {
    world.walkTo(x);
    pending = action;
    if (!world.state.walking) {
      pending = null;
      playEvent(action());
    }
  }

  function doHotspot(hot) {
    const state = world.state;
    const standX = STAND_AT[hot.id] ?? hot.x + hot.w / 2;
    if (state.selected) {
      const itemId = state.selected;
      walkThen(standX, () => world.useItemOn(itemId, hot.id));
      return;
    }
    switch (hot.id) {
      case 'bram':
        walkThen(standX, () => world.talkToBram());
        break;
      case 'oilcan':
        walkThen(standX, () => world.takeOilCan());
        break;
      case 'chest':
        walkThen(standX, () => world.unlockChest());
        break;
      case 'crank':
        walkThen(standX, () => world.windCrank());
        break;
      case 'door':
        walkThen(standX, () => {
          world.changeScene('cliff');
          announce('The cliff path. The sea chest waits by the lighthouse.');
          return null;
        });
        break;
      case 'lighthouseDoor':
        walkThen(standX, () => {
          world.changeScene('lamp');
          announce('Back in the lamp room. The lens waits.');
          return null;
        });
        break;
      default:
        walkThen(standX, () => world.lookAt(hot.id));
    }
  }

  function onInput(event) {
    const state = world.state;
    if (event.type === ACTION_MOVE) {
      hover = { x: event.x, y: event.y, inside: event.x >= 0 };
      const hot = screen === SCREEN_PLAY && event.x >= 0
        ? hotspotAt(state.scene, event.x, event.y) : null;
      canvas.style.cursor = hot ? 'pointer' : 'default';
      return;
    }
    if (event.type === 'rightclick') {
      state.selected = null;
      return;
    }
    if (event.type !== ACTION_CLICK) return;
    audio.unlock();
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_OVER) {
      screen = SCREEN_TITLE;
      return;
    }
    // A line on screen: the first click lets it go.
    if (state.dialogue) {
      world.clearDialogue();
      return;
    }
    const slot = inventorySlotAt(event.x, event.y, state.inventory.length);
    if (slot >= 0 && slot < state.inventory.length) {
      const item = state.inventory[slot];
      state.selected = state.selected === item.id ? null : item.id;
      audio.click();
      announce(`${item.name} selected. Click something to use it on.`);
      return;
    }
    const hot = hotspotAt(state.scene, event.x, event.y);
    if (hot) {
      state.steps += 1;
      doHotspot(hot);
      return;
    }
    const floor = floorAt(event.x, event.y);
    if (floor) {
      world.walkTo(floor.x);
      audio.click();
    }
  }

  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    const state = world.state;
    if (screen === SCREEN_PLAY) {
      state.elapsedMs += dt * 1000;
      if (world.stepWalk(dt) && pending) {
        const action = pending;
        pending = null;
        playEvent(action());
      }
    }
    renderer.draw(state, screen, world, now / 1000, hover);
    requestAnimationFrame(frame);
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'm' || event.key === 'M') {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (event.key === 'Escape') world.state.selected = null;
  });
  window.addEventListener('resize', () => input.measure());
  // A small read-only hook for the local play-test: the live state.
  window.__wrenState = () => ({
    screen,
    scene: world.state.scene,
    inventory: world.state.inventory.map((i) => i.id),
    selected: world.state.selected,
    oiled: world.state.oiled,
    wound: world.state.wound,
    lit: world.state.lit,
    chestOpen: world.state.chestOpen,
    dialogue: !!world.state.dialogue,
    walking: world.state.walking,
    wrenX: Math.round(world.state.wrenX),
  });
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
