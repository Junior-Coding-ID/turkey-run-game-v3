// cutawayRenderer.js — the 1958 Mid-Century Editorial Gouache look.
// Cream paper, ink outlines 2 px, flat gouache fills, screenprint dots and
// stripes, red-white butcher's twine. Everything is drawn with canvas
// shapes: no images, no network, nothing to load.

import { LEVEL, PALETTE } from './levelBlueprint.js';
import { ovenStage, ovenFlameRect, slicerStage, slicerDirection, cleaverTip } from './kitchenHazards.js';

const INK = PALETTE.outline;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function outline(ctx) {
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function dots(ctx, x, y, w, h, gap, color) {
  ctx.fillStyle = color;
  for (let dx = gap / 2; dx < w; dx += gap) {
    for (let dy = gap / 2; dy < h; dy += gap) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawWall(ctx, zone) {
  ctx.fillStyle = zone.wall;
  ctx.fillRect(zone.x, zone.y, zone.w, zone.h);
  dots(ctx, zone.x, zone.y, zone.w, zone.h, 46, 'rgba(22,33,51,0.10)');
  ctx.fillStyle = 'rgba(22,33,51,0.08)';
  for (let x = zone.x + 23; x < zone.x + zone.w; x += 46) {
    ctx.fillRect(x, zone.y, 2, zone.h);
  }
  // Wainscot line and skirting.
  ctx.fillStyle = PALETTE.slate;
  ctx.fillRect(zone.x, zone.y + zone.h - 46, zone.w, 4);
  ctx.fillStyle = PALETTE.floorDark;
  ctx.fillRect(zone.x, zone.y + zone.h - 42, zone.w, 42);
  ctx.fillStyle = 'rgba(250,244,230,0.25)';
  for (let x = zone.x + 8; x < zone.x + zone.w; x += 64) {
    ctx.fillRect(x, zone.y + zone.h - 40, 3, 38);
  }
}

function drawZoneLabel(ctx, zone, camX, camY) {
  if (zone.x + zone.w < camX || zone.x > camX + 1280) return;
  ctx.save();
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = 'rgba(22,33,51,0.55)';
  ctx.textAlign = 'left';
  ctx.fillText(zone.name.toUpperCase(), zone.x + 18, zone.y + 64);
  ctx.restore();
}

function drawConnector(ctx, c) {
  ctx.save();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(c.x - 14, c.top);
  ctx.lineTo(c.x - 14, c.bottom);
  ctx.moveTo(c.x + 14, c.top);
  ctx.lineTo(c.x + 14, c.bottom);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  for (let y = c.top + 18; y < c.bottom; y += 36) {
    ctx.beginPath();
    ctx.moveTo(c.x - 14, y);
    ctx.lineTo(c.x + 14, y);
    ctx.stroke();
  }
  ctx.font = '700 11px Georgia, serif';
  ctx.fillStyle = 'rgba(22,33,51,0.6)';
  ctx.textAlign = 'center';
  ctx.fillText(c.name.toUpperCase(), c.x, c.top - 8);
  ctx.restore();
}

function drawHatch(ctx, game) {
  const h = LEVEL.HATCH;
  const open = game.score.counterweights >= 3;
  ctx.save();
  ctx.translate(h.x, h.y);
  // Starry night beyond the hatch.
  ctx.fillStyle = open ? '#1B2A44' : '#2B2E36';
  rr(ctx, -h.w / 2, -h.h / 2, h.w, h.h, 10);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = '#FAF4E6';
  const stars = [[-80, -14], [-40, 8], [0, -18], [45, 6], [85, -10], [70, 16], [-15, 14]];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Three brass chains.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 60, -h.h / 2);
    ctx.lineTo(i * 60, h.h / 2 + 26);
    ctx.stroke();
  }
  ctx.font = '700 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = open ? '#E0A938' : '#CFE0D8';
  ctx.fillText(open ? 'ESCAPE ↑' : `LOCKED (${game.score.counterweights}/3)`, 0, h.h / 2 + 48);
  ctx.restore();
}

function drawCounterweight(ctx, cw) {
  ctx.save();
  ctx.translate(cw.x, cw.y);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(0, -14);
  ctx.stroke();
  ctx.fillStyle = cw.taken ? 'rgba(224,169,56,0.25)' : PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = INK;
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(cw.taken ? '✓' : '⚖', 0, 4);
  ctx.font = '700 11px Georgia, serif';
  ctx.fillStyle = 'rgba(22,33,51,0.7)';
  ctx.fillText(cw.label.toUpperCase(), 0, 36);
  ctx.restore();
}

function drawJar(ctx, jar) {
  if (jar.taken) return;
  ctx.save();
  ctx.translate(jar.x, jar.y);
  ctx.fillStyle = '#7A9B6E';
  rr(ctx, -11, -26, 22, 26, 6);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = PALETTE.ember;
  ctx.fillRect(-11, -32, 22, 8);
  ctx.strokeRect(-11, -32, 22, 8);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPICE', 0, -8);
  ctx.restore();
}

function drawPot(ctx, pot) {
  if (pot.spent) {
    ctx.save();
    ctx.translate(pot.x, pot.y);
    ctx.fillStyle = '#B0783A';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    outline(ctx);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(pot.x, pot.y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(0, -18);
  ctx.stroke();
  ctx.fillStyle = '#C98A3D';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = 'rgba(22,33,51,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, -4, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOven(ctx, oven, elapsed) {
  const stage = ovenStage(elapsed, oven.offset);
  ctx.save();
  ctx.translate(oven.x, oven.y);
  ctx.fillStyle = '#5C3A21';
  rr(ctx, 0, 0, oven.w, oven.h, 8);
  ctx.fill();
  outline(ctx);
  // Brick courses.
  ctx.strokeStyle = 'rgba(250,244,230,0.25)';
  ctx.lineWidth = 1;
  for (let y = 18; y < oven.h; y += 26) {
    ctx.beginPath();
    ctx.moveTo(4, y);
    ctx.lineTo(oven.w - 4, y);
    ctx.stroke();
  }
  // Mouth.
  ctx.fillStyle = stage === 2 ? '#FFD23E' : '#1B1B1B';
  rr(ctx, oven.w / 2 - 70, 46, 140, 70, 8);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  if (stage === 1) {
    ctx.fillStyle = PALETTE.ember;
    ctx.font = '700 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', oven.w / 2, 40);
  }
  if (stage === 2) {
    const fr = ovenFlameRect(oven);
    const fx = fr.x - oven.x;
    const fy = fr.y - oven.y;
    ctx.fillStyle = '#FF7A1A';
    ctx.beginPath();
    ctx.moveTo(fx, fy + 76);
    ctx.quadraticCurveTo(fx + 40, fy - 30, fx + 90, fy + 20);
    ctx.quadraticCurveTo(fx + 135, fy - 44, fx + 180, fy + 10);
    ctx.quadraticCurveTo(fx + 230, fy - 26, fx + 270, fy + 76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFD23E';
    ctx.beginPath();
    ctx.moveTo(fx + 60, fy + 76);
    ctx.quadraticCurveTo(fx + 110, fy + 6, fx + 150, fy + 40);
    ctx.quadraticCurveTo(fx + 190, fy + 2, fx + 220, fy + 76);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', oven.w / 2, oven.h - 12);
  ctx.restore();
}

function drawSlicer(ctx, s, elapsed) {
  const stage = slicerStage(elapsed, s.offset);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = PALETTE.slate;
  ctx.fillRect(-30, -8, 60, 8);
  outline(ctx);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -8);
  ctx.lineTo(-30, 0);
  ctx.moveTo(30, -8);
  ctx.lineTo(30, 0);
  ctx.stroke();
  if (stage === 1) {
    ctx.fillStyle = PALETTE.ember;
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -34);
  }
  if (stage === 2) {
    const t = (elapsed + s.offset) % 4.8;
    const k = (t - 3.2) / 0.5;
    const dir = slicerDirection(elapsed, s.offset);
    const bx = dir * 280 * Math.min(1, Math.max(0, k));
    ctx.fillStyle = '#E8EDF2';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(bx, -46);
    ctx.lineTo(bx + (dir > 0 ? -14 : 14), -46);
    ctx.lineTo(0, -8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.restore();
}

function drawCleaver(ctx, c, elapsed) {
  const tip = cleaverTip(c, elapsed);
  ctx.save();
  // Swing arc guide, dashed.
  ctx.strokeStyle = 'rgba(22,33,51,0.25)';
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(c.pivotX, c.pivotY, c.arm, Math.PI / 2 - 0.91, Math.PI / 2 + 0.91);
  ctx.stroke();
  ctx.setLineDash([]);
  // Pivot.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(c.pivotX, c.pivotY, 12, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  // Arm.
  ctx.strokeStyle = '#8A6B3A';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(c.pivotX, c.pivotY);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  // The carving knife itself: a big bright cleaver blade on a dark
  // handle, impossible to miss.
  ctx.translate(tip.x, tip.y);
  ctx.rotate(tip.angle);
  ctx.fillStyle = '#E8EDF2';
  ctx.beginPath();
  ctx.moveTo(-6, -20);
  ctx.lineTo(52, -20);
  ctx.lineTo(64, 0);
  ctx.lineTo(52, 20);
  ctx.lineTo(-6, 20);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  // Cutting edge highlight and the hole near the tip.
  ctx.strokeStyle = 'rgba(22,33,51,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(48, -16);
  ctx.lineTo(58, 0);
  ctx.lineTo(48, 16);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(50, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.slate;
  ctx.fillRect(-26, -8, 20, 16);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(-26, -8, 20, 16);
  ctx.restore();
}

function drawHook(ctx, hook) {
  ctx.save();
  ctx.translate(hook.x, hook.y);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 6, 7, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();
}

// The red-white striped butcher's twine, drawn as alternating dashes.
function drawTwine(ctx, fromX, fromY, toX, toY) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.hypot(dx, dy);
  const segs = Math.max(2, Math.floor(len / 12));
  ctx.save();
  ctx.lineWidth = 4;
  for (let i = 0; i < segs; i++) {
    ctx.strokeStyle = i % 2 === 0 ? PALETTE.ember : PALETTE.cream;
    ctx.beginPath();
    ctx.moveTo(fromX + (dx * i) / segs, fromY + (dy * i) / segs);
    ctx.lineTo(fromX + (dx * (i + 1)) / segs, fromY + (dy * (i + 1)) / segs);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTurkey(ctx, game) {
  const p = game.player;
  ctx.save();
  ctx.translate(p.x, p.y + p.h / 2);
  if (p.hurtFlash > 0 && Math.floor(p.hurtFlash * 12) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  ctx.scale(p.face, 1);
  // Tail fan.
  const featherCols = [PALETTE.ember, PALETTE.brass, PALETTE.slate, PALETTE.brass, PALETTE.ember];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    ctx.fillStyle = featherCols[i];
    ctx.save();
    ctx.translate(-14, -6);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#A66A2E';
  ctx.beginPath();
  ctx.ellipse(0, 0, 19, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  // Wing.
  ctx.fillStyle = '#7C4A1E';
  ctx.beginPath();
  ctx.ellipse(-2, 2, 11, 8, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = '#E8C39E';
  ctx.beginPath();
  ctx.ellipse(14, -16, 7, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.beginPath();
  ctx.arc(17, -26, 8, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  // Beak, wattle, eye.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(24, -28);
  ctx.lineTo(33, -25);
  ctx.lineTo(24, -22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.ellipse(22, -18, 3, 5, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(19, -28, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Brass tag #58.
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, -6, -8, 16, 11, 3);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '700 8px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('58', 2, 0);
  ctx.restore();
}

function drawFarmer(ctx, game) {
  const f = game.farmer;
  ctx.save();
  ctx.translate(f.x, f.y + f.h / 2);
  ctx.scale(f.dir, 1);
  const bob = f.state === 'patrol' ? Math.sin(f.animT * 6) * 2 : 0;
  ctx.translate(0, bob);
  if (f.stunT > 0) {
    // Stars circling a stunned chef.
    ctx.fillStyle = PALETTE.brass;
    for (let i = 0; i < 3; i++) {
      const a = f.animT * 4 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 26, -52 + Math.sin(a) * 6, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Legs and apron.
  ctx.fillStyle = PALETTE.slate;
  ctx.fillRect(-11, 8, 9, 22);
  ctx.fillRect(2, 8, 9, 22);
  ctx.fillStyle = PALETTE.mint;
  rr(ctx, -14, -18, 28, 30, 5);
  ctx.fill();
  outline(ctx);
  // Shirt + arms.
  ctx.fillStyle = '#F4E7CF';
  rr(ctx, -16, -34, 32, 20, 6);
  ctx.fill();
  outline(ctx);
  // Cleaver arm.
  ctx.strokeStyle = '#F4E7CF';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, -28);
  ctx.lineTo(26, -40);
  ctx.stroke();
  // The cleaver.
  ctx.fillStyle = '#E8EDF2';
  ctx.beginPath();
  ctx.moveTo(24, -48);
  ctx.lineTo(44, -48);
  ctx.lineTo(44, -30);
  ctx.lineTo(24, -30);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = PALETTE.slate;
  ctx.fillRect(20, -44, 6, 10);
  // Net arm.
  ctx.strokeStyle = '#F4E7CF';
  ctx.beginPath();
  ctx.moveTo(-12, -28);
  ctx.lineTo(-26, -12);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-30, -6, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-41, -6);
  ctx.lineTo(-19, -6);
  ctx.moveTo(-30, -17);
  ctx.lineTo(-30, 5);
  ctx.stroke();
  // Head and toque.
  ctx.fillStyle = '#E8C39E';
  ctx.beginPath();
  ctx.arc(0, -42, 10, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx);
  ctx.fillStyle = '#FAF4E6';
  ctx.beginPath();
  ctx.arc(0, -54, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-13, -56, 26, 8);
  outline(ctx);
  // Moustache, angry eyes.
  ctx.fillStyle = INK;
  ctx.fillRect(-7, -38, 14, 3);
  ctx.beginPath();
  ctx.arc(-4, -45, 1.6, 0, Math.PI * 2);
  ctx.arc(4, -45, 1.6, 0, Math.PI * 2);
  ctx.fill();
  if (f.state === 'lungeTele') {
    ctx.fillStyle = PALETTE.ember;
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -72);
  }
  ctx.restore();
}

export function renderWorld(ctx, game) {
  const cam = game.camera;
  ctx.save();
  ctx.clearRect(0, 0, LEVEL.VIEW_W, LEVEL.VIEW_H);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, LEVEL.VIEW_W, LEVEL.VIEW_H);
  ctx.translate(-cam.x, -cam.y);

  for (const zone of LEVEL.ZONES) drawWall(ctx, zone);
  for (const zone of LEVEL.ZONES) drawZoneLabel(ctx, zone, cam.x, cam.y);
  for (const c of LEVEL.CONNECTORS) drawConnector(ctx, c);
  drawHatch(ctx, game);
  for (const oven of LEVEL.OVENS) drawOven(ctx, oven, game.elapsed);
  for (const s of LEVEL.SLICERS) drawSlicer(ctx, s, game.elapsed);
  for (const pot of game.pots) drawPot(ctx, pot);
  for (const jar of game.jars) drawJar(ctx, jar);
  for (const cw of game.counterweights) drawCounterweight(ctx, cw);
  for (const hook of LEVEL.HOOKS) drawHook(ctx, hook);
  for (const c of LEVEL.CLEAVERS) drawCleaver(ctx, c, game.elapsed);

  // Twine rope from hook to Barnaby.
  const p = game.player;
  if (p.grapple) {
    drawTwine(ctx, p.grapple.hook.x, p.grapple.hook.y, p.x, p.y - 20);
  }
  drawFarmer(ctx, game);
  drawTurkey(ctx, game);

  ctx.restore();
}
