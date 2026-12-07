// Wren & the Last Light: the painter. One canvas, one dusk palette, two
// scenes — the lamp room and the cliff — drawn with canvas shapes alone,
// so the game ships no image files. The renderer only reads state; the
// world owns every fact it paints.

import {
  END_LINES, FLOOR_Y, HOTSPOTS, PALETTE, SCENE_CLIFF, SCENE_LAMP,
  SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, VIEW_H, VIEW_W,
} from './config.js';

const INVENTORY_Y = 726;
const INVENTORY_H = 62;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
    ctx.setTransform(scale, 0, 0, scale,
      (canvas.width - VIEW_W * scale) / 2, (canvas.height - VIEW_H * scale) / 2);
  }

  // ---- the sky, the sea, the stars: shared by the cliff and the window ----
  function drawSky(state, t) {
    const g = ctx.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, 560);
    for (const s of state.stars) {
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + s.tw));
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low moon, pale and watching.
    ctx.fillStyle = '#f4ead2';
    ctx.beginPath();
    ctx.arc(1050, 110, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2d3ac';
    ctx.beginPath();
    ctx.arc(1036, 100, 8, 0, Math.PI * 2);
    ctx.arc(1062, 122, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSea(state, t) {
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(0, 520, VIEW_W, 206);
    ctx.fillStyle = PALETTE.seaLight;
    for (let i = 0; i < 7; i += 1) {
      const y = 540 + i * 24;
      const wob = Math.sin(t * 0.6 + i * 1.7) * 14;
      ctx.globalAlpha = 0.25 - i * 0.02;
      ctx.fillRect(60 + wob, y, 1160 - Math.abs(wob) * 2, 3);
    }
    ctx.globalAlpha = 1;
    // The Meridian, far out, lanterns lit.
    ctx.fillStyle = '#0a1220';
    ctx.beginPath();
    ctx.moveTo(900, 500);
    ctx.lineTo(1150, 500);
    ctx.lineTo(1120, 524);
    ctx.lineTo(930, 524);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(990, 452, 8, 50);
    ctx.fillRect(1060, 462, 8, 40);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(1010, 486, 5, 5);
    ctx.fillRect(1080, 486, 5, 5);
  }

  // ---- Wren: small, red scarf, teal coat — readable by silhouette ----
  function drawWren(x, facing, walking, t) {
    const bob = walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 1.5) * 1.5;
    const y = FLOOR_Y - bob;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    // Boots.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-14, -8, 12, 8);
    ctx.fillRect(4, -8, 12, 8);
    // Teal coat.
    ctx.fillStyle = PALETTE.wrenCoat;
    ctx.beginPath();
    ctx.moveTo(-20, -6);
    ctx.lineTo(-14, -66);
    ctx.lineTo(14, -66);
    ctx.lineTo(20, -6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#25605b';
    ctx.fillRect(-20, -30, 40, 6);
    // Arms.
    ctx.fillStyle = '#25605b';
    ctx.fillRect(-24, -60, 8, 34);
    ctx.fillRect(16, -60, 8, 34);
    // Head and hair bun.
    ctx.fillStyle = '#e8b48c';
    ctx.beginPath();
    ctx.arc(0, -82, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.arc(0, -86, 15, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-4, -100, 7, 0, Math.PI * 2);
    ctx.fill();
    // The red scarf, fluttering behind her.
    ctx.fillStyle = PALETTE.wrenScarf;
    ctx.fillRect(-15, -70, 30, 9);
    const flutter = Math.sin(t * 3) * 4;
    ctx.beginPath();
    ctx.moveTo(-14, -68);
    ctx.lineTo(-34 - flutter, -62);
    ctx.lineTo(-14, -60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---- Bram: round, white-bearded, asleep in his chair by the stove ----
  function drawBram(t) {
    const breathe = Math.sin(t * 0.9) * 2;
    const x = 1105;
    const y = FLOOR_Y;
    // Armchair.
    ctx.fillStyle = '#5c2e1e';
    roundRect(ctx, x - 78, y - 150, 156, 150, 18);
    ctx.fill();
    ctx.fillStyle = '#6e3823';
    roundRect(ctx, x - 78, y - 150, 156, 46, 18);
    ctx.fill();
    // Blanket over his legs.
    ctx.fillStyle = '#7a4a3a';
    ctx.beginPath();
    ctx.moveTo(x - 62, y - 62);
    ctx.lineTo(x + 62, y - 62);
    ctx.lineTo(x + 52, y - 4);
    ctx.lineTo(x - 52, y - 4);
    ctx.closePath();
    ctx.fill();
    // Round navy body, breathing slow.
    ctx.fillStyle = PALETTE.bramCoat;
    ellipse(ctx, x, y - 96 + breathe, 52, 46);
    // White beard, big as a cloud.
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 128);
    ctx.quadraticCurveTo(x - 34, y - 84, x, y - 78);
    ctx.quadraticCurveTo(x + 34, y - 84, x + 26, y - 128);
    ctx.closePath();
    ctx.fill();
    // Face, eyes closed, cap on top.
    ctx.fillStyle = '#e8b48c';
    ctx.beginPath();
    ctx.arc(x, y - 138, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 140);
    ctx.lineTo(x - 4, y - 140);
    ctx.moveTo(x + 4, y - 140);
    ctx.lineTo(x + 12, y - 140);
    ctx.stroke();
    ctx.fillStyle = '#33415c';
    ctx.beginPath();
    ctx.arc(x, y - 152, 24, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 26, y - 156, 52, 6);
    // A soft "Z" drifting up when he dozes.
    ctx.fillStyle = 'rgba(242,227,194,0.85)';
    ctx.font = 'bold 22px Georgia, serif';
    const zY = y - 190 - ((t * 12) % 30);
    ctx.fillText('z', x + 34, zY);
  }

  // ---- the great lens: the room's focal point ----
  function drawLens(state, t) {
    const cx = 640;
    const cy = 300;
    if (state.lit) glow(ctx, cx, cy, 330, 'rgba(255,179,71,0.55)', 0.9);
    else if (state.wound) glow(ctx, cx, cy, 260, 'rgba(255,179,71,0.18)', 0.8);
    // Brass housing.
    ctx.fillStyle = PALETTE.brassDark;
    roundRect(ctx, 452, 96, 376, 408, 20);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, 464, 108, 352, 384, 14);
    ctx.fill();
    // Glass: dark when unlit, amber fire when lit.
    const glass = ctx.createRadialGradient(cx, cy, 20, cx, cy, 170);
    if (state.lit) {
      glass.addColorStop(0, '#fff3c4');
      glass.addColorStop(0.5, PALETTE.amber);
      glass.addColorStop(1, '#b96a00');
    } else if (state.oiled) {
      glass.addColorStop(0, '#3d5a80');
      glass.addColorStop(0.7, '#1d3557');
      glass.addColorStop(1, '#0d1b2e');
    } else {
      glass.addColorStop(0, '#22364f');
      glass.addColorStop(0.7, '#14263e');
      glass.addColorStop(1, '#0a1526');
    }
    ctx.fillStyle = glass;
    ellipse(ctx, cx, cy, 158, 176);
    // Facet rings and spokes.
    ctx.strokeStyle = state.lit ? 'rgba(255,240,200,0.7)' : 'rgba(190,210,240,0.28)';
    ctx.lineWidth = 3;
    for (const r of [50, 95, 140]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, (r * 176) / 158, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 22);
      ctx.lineTo(cx + Math.cos(a) * 156, cy + Math.sin(a) * 174);
      ctx.stroke();
    }
    // Bullseye.
    ctx.fillStyle = state.lit ? '#fff8dd' : '#31486b';
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    // Pedestal and the wound crank's turning gear.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 90, 504, 180, 26);
    ctx.fillRect(cx - 14, 530, 28, 60);
    if (state.wound) {
      const spin = t * 0.8;
      ctx.save();
      ctx.translate(cx, 300);
      ctx.rotate(spin);
      ctx.strokeStyle = 'rgba(255,240,200,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-150, 0);
      ctx.lineTo(150, 0);
      ctx.moveTo(0, -168);
      ctx.lineTo(0, 168);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawCrank(state) {
    const x = 905;
    const y = 445;
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x - 8, y - 60, 16, 130);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(x, y - 80, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2 + (state.wound ? 0.5 : 0);
      ctx.beginPath();
      ctx.moveTo(x, y - 80);
      ctx.lineTo(x + Math.cos(a) * 40, y - 80 + Math.sin(a) * 40);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x, y - 80, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9b896';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CRANK', x, y - 130);
  }

  function drawShelf(state) {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(110, 300, 180, 12);
    ctx.fillRect(110, 210, 180, 12);
    // Books and a jar on the top shelf.
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(130, 176, 16, 34);
    ctx.fillStyle = '#2e5a7a';
    ctx.fillRect(148, 170, 16, 40);
    ctx.fillStyle = '#4a6b2e';
    ctx.fillRect(166, 180, 16, 30);
    ctx.fillStyle = '#9db8c9';
    ctx.fillRect(240, 178, 26, 32);
    if (!state.inventory.some((i) => i.id === 'oil')) {
      // The oil can, waiting on the lower shelf.
      ctx.fillStyle = '#3f5a78';
      roundRect(ctx, 150, 252, 62, 48, 8);
      ctx.fill();
      ctx.fillStyle = '#2c4258';
      ctx.beginPath();
      ctx.moveTo(212, 262);
      ctx.lineTo(238, 246);
      ctx.lineTo(238, 258);
      ctx.lineTo(212, 274);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(168, 244, 20, 10);
    }
  }

  function drawLampRoom(state, t, hoverHot) {
    // Walls and floor.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(0, 0, VIEW_W, 640);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = 0; x < VIEW_W; x += 128) ctx.fillRect(x, 0, 4, 640);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, 620, VIEW_W, 20);
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(0, FLOOR_Y, VIEW_W, 86);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let x = 0; x < VIEW_W; x += 96) ctx.fillRect(x, FLOOR_Y, 3, 86);
    // Warm lamplight pool under the lens.
    if (state.lit) glow(ctx, 640, 560, 420, 'rgba(255,179,71,0.35)', 0.8);
    // The door out to the cliff.
    ctx.fillStyle = PALETTE.woodDark;
    roundRect(ctx, 20, 300, 110, 340, 46);
    ctx.fill();
    ctx.fillStyle = '#2e2012';
    roundRect(ctx, 34, 318, 82, 322, 36);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(104, 480, 7, 0, Math.PI * 2);
    ctx.fill();
    // Round window: the night sea outside, clipped to the glass.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.arc(1185, 185, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(1185, 185, 56, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = PALETTE.skyMid;
    ctx.fillRect(1129, 129, 112, 112);
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(1129, 205, 112, 36);
    ctx.fillStyle = '#0a1220';
    ctx.beginPath();
    ctx.moveTo(1150, 218);
    ctx.lineTo(1210, 218);
    ctx.lineTo(1200, 230);
    ctx.lineTo(1160, 230);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1185, 129);
    ctx.lineTo(1185, 241);
    ctx.moveTo(1129, 185);
    ctx.lineTo(1241, 185);
    ctx.stroke();
    // Sea charts pinned to the wall.
    ctx.fillStyle = PALETTE.parchment;
    ctx.save();
    ctx.translate(370, 375);
    ctx.rotate(-0.04);
    ctx.fillRect(0, 0, 140, 90);
    ctx.strokeStyle = '#7a6a4a';
    ctx.lineWidth = 1;
    ctx.strokeRect(4, 4, 132, 82);
    ctx.beginPath();
    ctx.moveTo(10, 70);
    ctx.quadraticCurveTo(60, 20, 130, 60);
    ctx.stroke();
    ctx.fillStyle = '#a33';
    ctx.beginPath();
    ctx.arc(96, 34, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The stove, ticking warm beside Bram.
    ctx.fillStyle = '#1f1a16';
    roundRect(ctx, 900, 470, 110, 170, 10);
    ctx.fill();
    ctx.fillStyle = state.lit ? '#ff9a3c' : '#c96a2e';
    roundRect(ctx, 918, 540, 74, 60, 6);
    ctx.fill();
    ctx.fillStyle = '#1f1a16';
    ctx.fillRect(940, 470, 30, 40);
    drawShelf(state);
    drawLens(state, t);
    drawCrank(state);
    drawBram(t);
    if (hoverHot) drawHotspotGlow(hoverHot);
  }

  function drawCliff(state, t, hoverHot) {
    drawSky(state, t);
    drawSea(state, t);
    // The lighthouse, tall and dark until the lamp burns.
    ctx.fillStyle = '#232c3d';
    ctx.beginPath();
    ctx.moveTo(80, 640);
    ctx.lineTo(110, 120);
    ctx.lineTo(240, 120);
    ctx.lineTo(270, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e3a4f';
    ctx.fillRect(96, 200, 158, 14);
    ctx.fillRect(88, 320, 174, 14);
    ctx.fillRect(80, 440, 190, 14);
    // Gallery and lamp room at the top.
    ctx.fillStyle = '#1a2230';
    ctx.fillRect(96, 84, 158, 40);
    ctx.fillStyle = state.lit ? PALETTE.amber : '#0a1526';
    ctx.fillRect(112, 92, 126, 26);
    if (state.lit) glow(ctx, 175, 105, 190, 'rgba(255,179,71,0.7)', 0.9);
    // The lighthouse door.
    ctx.fillStyle = PALETTE.woodDark;
    roundRect(ctx, 140, 490, 100, 150, 40);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(222, 570, 6, 0, Math.PI * 2);
    ctx.fill();
    // Cliff path and rocks.
    ctx.fillStyle = '#3d3428';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(VIEW_W, 640);
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4d4232';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(340, 640);
    ctx.lineTo(300, 700);
    ctx.lineTo(0, 700);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c2620';
    ellipse(ctx, 1050, 690, 150, 40);
    ellipse(ctx, 1220, 700, 110, 34);
    // The gull on its post, eyeing the chest.
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(state.gullX - 4, 540, 8, 100);
    ctx.fillStyle = '#e8e4da';
    ellipse(ctx, state.gullX, 528, 26, 16);
    ctx.beginPath();
    ctx.arc(state.gullX + 20, 516, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.moveTo(state.gullX + 28, 514);
    ctx.lineTo(state.gullX + 40, 518);
    ctx.lineTo(state.gullX + 28, 522);
    ctx.closePath();
    ctx.fill();
    // The sea chest.
    const cx = 780;
    const cy = 605;
    ctx.fillStyle = '#5a3a1e';
    roundRect(ctx, cx - 90, cy - 60, 180, 110, 12);
    ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    roundRect(ctx, cx - 90, cy - 60, 180, 34, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 8, cy - 66, 16, 40);
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 90, cy - 10);
    ctx.lineTo(cx + 90, cy - 10);
    ctx.stroke();
    if (state.chestOpen) {
      ctx.fillStyle = '#2e2012';
      ctx.fillRect(cx - 78, cy - 52, 156, 40);
      ctx.fillStyle = PALETTE.amber;
      ctx.beginPath();
      ctx.arc(cx - 30, cy - 30, 5, 0, Math.PI * 2);
      ctx.arc(cx + 20, cy - 34, 4, 0, Math.PI * 2);
      ctx.fill();
      // The lid, swung open on its back hinge.
      ctx.save();
      ctx.translate(cx - 88, cy - 58);
      ctx.rotate(-0.42);
      ctx.fillStyle = '#6b4a2f';
      ctx.fillRect(0, -26, 176, 26);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(0, -26, 176, 4);
      ctx.restore();
    }
    if (hoverHot) drawHotspotGlow(hoverHot);
  }

  function drawHotspotGlow(hot) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,138,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    roundRect(ctx, hot.x - 6, hot.y - 6, hot.w + 12, hot.h + 12, 14);
    ctx.stroke();
    ctx.restore();
  }

  function drawItemIcon(itemId, x, y) {
    ctx.save();
    ctx.translate(x, y);
    if (itemId === 'oil') {
      ctx.fillStyle = '#3f5a78';
      roundRect(ctx, -22, -16, 44, 32, 6);
      ctx.fill();
      ctx.fillStyle = '#2c4258';
      ctx.beginPath();
      ctx.moveTo(22, -8);
      ctx.lineTo(34, -16);
      ctx.lineTo(34, -6);
      ctx.lineTo(22, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(-7, -22, 14, 7);
    } else if (itemId === 'key') {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-10, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(1, 0);
      ctx.lineTo(32, 0);
      ctx.moveTo(24, 0);
      ctx.lineTo(24, 10);
      ctx.moveTo(31, 0);
      ctx.lineTo(31, 8);
      ctx.stroke();
    } else if (itemId === 'flint') {
      ctx.fillStyle = '#8a8f96';
      ctx.beginPath();
      ctx.moveTo(-20, 8);
      ctx.lineTo(-6, -16);
      ctx.lineTo(18, -12);
      ctx.lineTo(22, 10);
      ctx.lineTo(0, 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6a6f76';
      ctx.beginPath();
      ctx.moveTo(-6, -16);
      ctx.lineTo(18, -12);
      ctx.lineTo(8, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.beginPath();
      ctx.moveTo(26, -18);
      ctx.lineTo(30, -8);
      ctx.lineTo(22, -10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.fillStyle = 'rgba(10,16,30,0.92)';
    ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H + 12);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(0, INVENTORY_Y, VIEW_W, 2);
    ctx.fillStyle = '#c9b896';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('WREN\u2019S POCKETS', 24, INVENTORY_Y + 24);
    const count = state.inventory.length;
    const slotW = 150;
    const startX = (VIEW_W - Math.max(count, 1) * slotW) / 2;
    if (count === 0) {
      ctx.fillStyle = '#8a7f68';
      ctx.font = 'italic 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Nothing yet \u2014 click things to pick them up.', VIEW_W / 2, INVENTORY_Y + 38);
    }
    state.inventory.forEach((item, i) => {
      const x = startX + i * slotW;
      const selected = state.selected === item.id;
      ctx.fillStyle = selected ? 'rgba(255,179,71,0.25)' : 'rgba(255,255,255,0.05)';
      roundRect(ctx, x + 6, INVENTORY_Y + 8, slotW - 12, 46, 8);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = PALETTE.amber;
        ctx.lineWidth = 2;
        roundRect(ctx, x + 6, INVENTORY_Y + 8, slotW - 12, 46, 8);
        ctx.stroke();
      }
      drawItemIcon(item.id, x + 36, INVENTORY_Y + 31);
      ctx.fillStyle = '#f2e3c2';
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'left';
      ctx.fillText(item.name, x + 62, INVENTORY_Y + 36);
    });
    // Lamp progress pips, top right of the strip.
    ctx.textAlign = 'right';
    ctx.font = '13px Georgia, serif';
    const steps = [
      ['Oil', state.oiled],
      ['Crank', state.wound],
      ['Light', state.lit],
    ];
    let px = VIEW_W - 24;
    for (let i = steps.length - 1; i >= 0; i -= 1) {
      const [name, done] = steps[i];
      ctx.fillStyle = done ? PALETTE.amber : '#5a5344';
      ctx.beginPath();
      ctx.arc(px - 8, INVENTORY_Y + 20, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c9b896';
      ctx.fillText(name, px - 20, INVENTORY_Y + 24);
      px -= 78;
    }
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    const y = 596;
    ctx.fillStyle = 'rgba(20,14,8,0.92)';
    roundRect(ctx, 90, y, VIEW_W - 180, 112, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, 90, y, VIEW_W - 180, 112, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.amber;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(d.speaker.toUpperCase(), 118, y + 28);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '19px Georgia, serif';
    wrapText(d.text, 118, y + 58, VIEW_W - 236, 26);
    ctx.fillStyle = '#8a7f68';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue', VIEW_W - 118, y + 96);
  }

  function wrapText(text, x, y, maxW, lineH) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lineH;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, yy);
  }

  function drawHoverLabel(hover, state) {
    if (!hover || !hover.inside || hover.x < 0) return;
    const hot = state.screen === SCREEN_PLAY
      ? HOTSPOTS[state.scene]?.find((h) => hover.x >= h.x && hover.x <= h.x + h.w && hover.y >= h.y && hover.y <= h.y + h.h)
      : null;
    if (!hot) return;
    const verb = state.selected ? 'Use' : hot.verb;
    const label = `${verb} ${hot.label}`;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 22;
    const x = Math.max(8, Math.min(VIEW_W - w - 8, hover.x + 16));
    const y = Math.max(8, hover.y - 34);
    ctx.fillStyle = 'rgba(10,16,30,0.92)';
    roundRect(ctx, x, y, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, 26, 6);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 11, y + 18);
  }

  function drawTitle(state, t) {
    drawSky(state, t);
    drawSea(state, t);
    // The lighthouse, big and dark, its lamp room waiting.
    ctx.fillStyle = '#232c3d';
    ctx.beginPath();
    ctx.moveTo(520, 640);
    ctx.lineTo(560, 180);
    ctx.lineTo(720, 180);
    ctx.lineTo(760, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e3a4f';
    ctx.fillRect(540, 280, 200, 12);
    ctx.fillRect(532, 400, 216, 12);
    ctx.fillStyle = '#1a2230';
    ctx.fillRect(544, 140, 192, 44);
    ctx.fillStyle = '#0a1526';
    ctx.fillRect(560, 148, 160, 28);
    glow(ctx, 640, 162, 130, 'rgba(255,179,71,0.25)', 0.7);
    ctx.fillStyle = '#3d3428';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(VIEW_W, 640);
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
    // Title, painted over the dusk.
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,16,30,0.55)';
    roundRect(ctx, 240, 250, 800, 190, 16);
    ctx.fill();
    ctx.fillStyle = PALETTE.amberHot;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('WREN & THE LAST LIGHT', 640, 322);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText('A point and click adventure in one dark night', 640, 366);
    ctx.fillStyle = '#c9b896';
    ctx.font = '18px Georgia, serif';
    const pulse = 0.6 + 0.4 * Math.sin(t * 2);
    ctx.globalAlpha = pulse;
    ctx.fillText('Click anywhere to begin', 640, 416);
    ctx.globalAlpha = 1;
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#8a7f68';
    ctx.fillText('Click to walk \u00b7 click things to look, take and use \u00b7 talk to Bram', 640, 700);
  }

  function drawEnding(state, t) {
    drawSky(state, t);
    drawSea(state, t);
    // The beam, sweeping slow over the water.
    const angle = -0.5 + 0.35 * Math.sin(t * 0.35);
    ctx.save();
    ctx.translate(175, 105);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 1100, 0);
    beam.addColorStop(0, 'rgba(255,217,138,0.85)');
    beam.addColorStop(1, 'rgba(255,217,138,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(1100, -90);
    ctx.lineTo(1100, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // The lighthouse, lit at last.
    ctx.fillStyle = '#232c3d';
    ctx.beginPath();
    ctx.moveTo(80, 640);
    ctx.lineTo(110, 120);
    ctx.lineTo(240, 120);
    ctx.lineTo(270, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a2230';
    ctx.fillRect(96, 84, 158, 40);
    ctx.fillStyle = PALETTE.amber;
    ctx.fillRect(112, 92, 126, 26);
    glow(ctx, 175, 105, 220, 'rgba(255,179,71,0.8)', 0.9);
    ctx.fillStyle = '#3d3428';
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(VIEW_W, 640);
    ctx.lineTo(VIEW_W, VIEW_H);
    ctx.lineTo(0, VIEW_H);
    ctx.closePath();
    ctx.fill();
    // Wren, small on the cliff, watching the ship come in.
    drawWren(620, 1, false, t);
    // The ending card.
    ctx.fillStyle = 'rgba(10,16,30,0.72)';
    roundRect(ctx, 300, 220, 680, 260, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, 300, 220, 680, 260, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.amberHot;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText(END_LINES.title, 640, 288);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = '18px Georgia, serif';
    wrapTextCenter(END_LINES.body, 640, 330, 600, 26);
    const secs = Math.max(1, Math.round((state.wonAt || state.elapsedMs) / 1000));
    ctx.fillStyle = '#c9b896';
    ctx.font = '16px Georgia, serif';
    ctx.fillText(`${state.steps} steps \u00b7 ${secs} seconds \u00b7 the Meridian sails safe`, 640, 448);
    ctx.fillStyle = '#8a7f68';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Click to play again', 640, 700);
  }

  function wrapTextCenter(text, cx, y, maxW, lineH) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, cx, yy);
        line = word;
        yy += lineH;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, cx, yy);
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(10,16,30,0.6)';
    ctx.fillRect(0, 0, VIEW_W, 34);
    ctx.fillStyle = '#c9b896';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('WREN & THE LAST LIGHT', 16, 22);
    ctx.textAlign = 'right';
    ctx.fillText(state.scene === SCENE_LAMP ? 'The Lamp Room' : 'The Cliff Path', VIEW_W - 16, 22);
  }

  function draw(state, screen, world, t, hover) {
    fit();
    ctx.fillStyle = '#0d1526';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const hoverHot = screen === SCREEN_PLAY
      ? HOTSPOTS[state.scene]?.find((h) => hover && hover.x >= h.x && hover.x <= h.x + h.w && hover.y >= h.y && hover.y <= h.y + h.h)
      : null;
    if (screen === SCREEN_TITLE) {
      drawTitle(state, t);
      return;
    }
    if (screen === SCREEN_OVER) {
      drawEnding(state, t);
      return;
    }
    if (state.scene === SCENE_LAMP) drawLampRoom(state, t, hoverHot);
    else drawCliff(state, t, hoverHot);
    drawWren(state.wrenX, state.wrenFacing, state.walking, t);
    drawTopBar(state);
    drawInventory(state);
    drawDialogue(state);
    drawHoverLabel(hover, state);
  }

  return { draw, drawItemIcon };
}
