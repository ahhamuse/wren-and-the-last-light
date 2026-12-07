// The screenshot scenes behind ?shot=start|play|puzzle|end. Each one plays
// the real rules forward from a fresh game — talking, taking, unlocking,
// oiling, winding — so the frame is what a real game looks like and the
// same seed always gives the same frame.
import { SCENE_CLIFF, SCENE_LAMP, SCREEN_OVER, SCREEN_PLAY } from './config.js';

function stageStart(world) {
  const state = world.state;
  world.reset();
  world.takeOilCan();
  world.talkToBram();
  // Cover: the lamp room, Bram mid-line, two objects in the pockets.
  state.wrenX = 300;
  state.wrenTarget = 300;
  state.wrenFacing = 1;
  return { screen: SCREEN_PLAY };
}

function stagePlay(world) {
  const state = world.state;
  world.reset();
  world.talkToBram();
  world.takeOilCan();
  world.changeScene(SCENE_CLIFF);
  world.unlockChest();
  // Mid-game: the cliff, the chest open, the ship out on the water.
  state.wrenX = 560;
  state.wrenTarget = 560;
  state.wrenFacing = 1;
  return { screen: SCREEN_PLAY };
}

function stagePuzzle(world) {
  const state = world.state;
  world.reset();
  world.talkToBram();
  world.takeOilCan();
  world.changeScene(SCENE_CLIFF);
  world.unlockChest();
  world.changeScene(SCENE_LAMP);
  world.oilLampDirect();
  world.windCrank();
  // The crank is wound, the lens turns, the flint is in hand.
  state.selected = 'flint';
  state.wrenX = 760;
  state.wrenTarget = 760;
  state.wrenFacing = 1;
  return { screen: SCREEN_PLAY };
}

function stageEnd(world) {
  const state = world.state;
  world.reset();
  world.talkToBram();
  world.takeOilCan();
  world.changeScene(SCENE_CLIFF);
  world.unlockChest();
  world.changeScene(SCENE_LAMP);
  world.oilLampDirect();
  world.windCrank();
  world.useItemOn('flint', 'lens');
  // The lamp burns: the beam, the ship, the ending card.
  state.steps = 12;
  state.elapsedMs = 187000;
  state.wonAt = 187000;
  state.dialogue = null;
  world.endGame();
  return { screen: SCREEN_OVER };
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 */
export function stageShot(name, world) {
  if (name === 'play') return stagePlay(world);
  if (name === 'puzzle') return stagePuzzle(world);
  if (name === 'end') return stageEnd(world);
  return stageStart(world);
}
