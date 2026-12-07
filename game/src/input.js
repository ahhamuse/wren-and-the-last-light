// Wren & the Last Light: the mouse. It translates a click on the canvas
// into logical coordinates, finds the hotspot under the pointer, and works
// out which verb the cursor should carry — the verb is what the game
// answers with, so the cursor always says what will happen.

import { FLOOR_Y, HOTSPOTS, VIEW_H, VIEW_W } from './config.js';

export const ACTION_CLICK = 'click';
export const ACTION_MOVE = 'move';

const INVENTORY_Y = 726;
const INVENTORY_H = 62;

/** The inventory strip's slots, in logical coordinates (must match render.js). */
export function inventorySlotAt(x, y, count) {
  if (y < INVENTORY_Y || y > INVENTORY_Y + INVENTORY_H) return -1;
  const slotW = 150;
  const totalW = Math.max(count, 1) * slotW;
  const startX = (VIEW_W - totalW) / 2;
  if (x < startX || x > startX + totalW) return -1;
  return Math.floor((x - startX) / slotW);
}

export function hotspotAt(scene, x, y) {
  const list = HOTSPOTS[scene] ?? [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** Is this a point on the walkable floor, away from the HUD? */
export function floorAt(x, y) {
  return y >= FLOOR_Y - 40 && y < INVENTORY_Y ? { x, y: FLOOR_Y } : null;
}

export function createInput(canvas, onEvent) {
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let hover = { x: 0, y: 0, inside: false };
  let downAt = null;

  function measure() {
    const rect = canvas.getBoundingClientRect();
    scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    offsetX = (rect.width - VIEW_W * scale) / 2;
    offsetY = (rect.height - VIEW_H * scale) / 2;
  }

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  function onMove(event) {
    measure();
    const p = toLogical(event);
    hover = { x: p.x, y: p.y, inside: p.x >= 0 && p.x <= VIEW_W && p.y >= 0 && p.y <= VIEW_H };
    onEvent({ type: ACTION_MOVE, x: p.x, y: p.y });
  }

  function onDown(event) {
    measure();
    downAt = toLogical(event);
  }

  function onUp(event) {
    if (!downAt) return;
    const p = toLogical(event);
    const moved = Math.hypot(p.x - downAt.x, p.y - downAt.y);
    downAt = null;
    if (moved > 8) return;
    onEvent({ type: ACTION_CLICK, x: p.x, y: p.y });
  }

  function onLeave() {
    hover = { x: 0, y: 0, inside: false };
    onEvent({ type: ACTION_MOVE, x: -1, y: -1 });
  }

  function onContext(event) {
    event.preventDefault();
    onEvent({ type: 'rightclick' });
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mousedown', onDown);
  canvas.addEventListener('mouseup', onUp);
  canvas.addEventListener('mouseleave', onLeave);
  canvas.addEventListener('contextmenu', onContext);
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); onDown(e.touches[0]); }, { passive: false });
  canvas.addEventListener('touchend', (e) => { e.preventDefault(); onUp(e.changedTouches[0]); }, { passive: false });

  return {
    get hover() {
      return hover;
    },
    measure,
  };
}
