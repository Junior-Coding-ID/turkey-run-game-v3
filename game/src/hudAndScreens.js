// hudAndScreens.js — the HUD, the title poster, and the end screens.
// The HUD is drawn in screen space on top of the world: score, plumes,
// the wall clock (23:58:00 to 00:00:00), counterweights, distance, and the
// 180 x 102 cutaway minimap. Screens are drawn the same way, so a
// screenshot of any state is a real render of the game.

import { LEVEL, PALETTE } from './levelBlueprint.js';
import { computeScore } from './scoringRules.js';

const INK = PALETTE.outline;

function clockText(elapsed) {
  const total = Math.floor(elapsed);
  const m = 58 + Math.floor(total / 60);
  const s = total % 60;
  const hh = 23;
  return `${String(hh).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawFeather(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = filled ? PALETTE.ember : 'rgba(250,244,230,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 5, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

export function drawMinimap(ctx, game) {
  const mx = LEVEL.VIEW_W - 196;
  const my = 52;
  const mw = 180;
  const mh = 102;
  const sx = mw / LEVEL.WORLD_W;
  const sy = mh / LEVEL.WORLD_H;
  ctx.save();
  ctx.fillStyle = 'rgba(22,33,51,0.85)';
  ctx.fillRect(mx - 4, my - 4, mw + 8, mh + 8);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(mx, my, mw, mh);
  // Zones.
  ctx.fillStyle = 'rgba(43,46,54,0.15)';
  ctx.fillRect(mx, my + 720 * sy, mw, 720 * sy);
  // Hatch.
  ctx.fillStyle = game.score.counterweights >= 3 ? PALETTE.brass : PALETTE.ember;
  ctx.beginPath();
  ctx.arc(mx + LEVEL.HATCH.x * sx, my + LEVEL.HATCH.y * sy, 4, 0, Math.PI * 2);
  ctx.fill();
  // Counterweights left.
  ctx.fillStyle = PALETTE.brass;
  for (const cw of game.counterweights) {
    if (cw.taken) continue;
    ctx.beginPath();
    ctx.arc(mx + cw.x * sx, my + cw.y * sy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Harlan, then Barnaby on top.
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.arc(mx + game.farmer.x * sx, my + (game.farmer.y + 32) * sy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(mx + game.player.x * sx, my + (game.player.y + 22) * sy, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Camera window.
  ctx.strokeStyle = 'rgba(22,33,51,0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx + game.camera.x * sx, my + game.camera.y * sy, 1280 * sx, 720 * sy);
  ctx.restore();
}

export function drawHUD(ctx, game) {
  const score = computeScore({
    counterweights: game.score.counterweights,
    jars: game.score.jars,
    potBonks: game.score.potBonks,
    vaults: game.score.vaults,
    escaped: game.state === 'escaped',
    plumesLeft: game.player.plumes,
    elapsed: game.elapsed,
    live: true,
  });
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(22,33,51,0.92)';
  ctx.fillRect(0, 0, LEVEL.VIEW_W, 44);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${score.total.toLocaleString('en-US')}/5,000`, 16, 29);
  // Plumes.
  for (let i = 0; i < 4; i++) {
    drawFeather(ctx, 300 + i * 22, 22, i < game.player.plumes);
  }
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText(`${game.player.plumes}/4 PLUMES`, 392, 27);
  // Clock.
  ctx.textAlign = 'center';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(clockText(game.elapsed), 640, 29);
  // Counterweights.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.brass;
  ctx.fillText(`⛓ ${game.score.counterweights}/3`, 900, 29);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(`DIST ${Math.floor(game.player.distance / 45)}m`, 1010, 29);
  drawMinimap(ctx, game);

  // Banner.
  if (game.banner && game.banner.t > 0) {
    ctx.font = '700 26px Georgia, serif';
    ctx.textAlign = 'center';
    const colors = { good: '#E0A938', bad: '#E84A27', yank: '#CFE0D8' };
    ctx.fillStyle = colors[game.banner.kind] || '#E0A938';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    const text = game.banner.text;
    ctx.strokeText(text, 640, 100);
    ctx.fillText(text, 640, 100);
  }

  // Controls hint.
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(250,244,230,0.75)';
  ctx.textAlign = 'left';
  ctx.fillText('A/D or ←/→ run · SPACE jump · HOLD LEFT MOUSE twine · RIGHT MOUSE / E yank · M mute · R restart', 16, LEVEL.VIEW_H - 12);
  ctx.restore();
}

export function drawTitle(ctx, game) {
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(0, 0, LEVEL.VIEW_W, LEVEL.VIEW_H);
  // Poster frame.
  ctx.strokeStyle = PALETTE.ember;
  ctx.lineWidth = 10;
  ctx.strokeRect(24, 24, LEVEL.VIEW_W - 48, LEVEL.VIEW_H - 48);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, LEVEL.VIEW_W - 80, LEVEL.VIEW_H - 80);
  // Sunburst.
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(640, 330);
    ctx.lineTo(640 + Math.cos(a) * 320, 330 + Math.sin(a) * 320);
    ctx.lineTo(640 + Math.cos(a + 0.12) * 320, 330 + Math.sin(a + 0.12) * 320);
    ctx.closePath();
    ctx.globalAlpha = 0.12;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ember;
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('HEARTHSTONE MANOR · THANKSGIVING 1958', 640, 110);
  ctx.fillStyle = INK;
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('TURKEY ON', 640, 190);
  ctx.fillText('THE TWINE', 640, 258);
  ctx.fillStyle = PALETTE.slate;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('Barnaby #58, the Bronze Heritage Tom, must swing,', 640, 300);
  ctx.fillText('yank and outwit Chef-Farmer Harlan before midnight.', 640, 328);
  // Play button.
  ctx.fillStyle = PALETTE.ember;
  ctx.beginPath();
  ctx.roundRect(520, 360, 240, 64, 10);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText('▶  PLAY', 640, 402);
  // Legend.
  ctx.fillStyle = INK;
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Pull all 3 counterweights to unlock the skylight hatch · 4 plumes of life', 640, 462);
  ctx.fillText('Dodge the ovens, the spring-rail slicers and the pendulum carving knives', 640, 490);
  ctx.fillText('A/D run · SPACE jump · HOLD LEFT MOUSE to swing the twine · RIGHT MOUSE / E to yank', 640, 518);
  ctx.fillStyle = PALETTE.slate;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Best escape wins — score up to 5,000 · Rank S at 4,200', 640, 556);
  ctx.fillText('Press ENTER or click PLAY', 640, 600);
  ctx.restore();
}

function scoreLines(score) {
  return [
    ['Counterweights', score.parts.counterweights],
    ['Spice jars', score.parts.jars],
    ['Pot bonks', score.parts.potBonks],
    ['Close swing vaults', score.parts.vaults],
    ['Skylight escape', score.parts.escape],
    ['Remaining plumes', score.parts.plumes],
    ['Midnight speed bonus', score.parts.speed],
  ];
}

export function drawEscaped(ctx, game) {
  const score = computeScore({
    counterweights: game.score.counterweights,
    jars: game.score.jars,
    potBonks: game.score.potBonks,
    vaults: game.score.vaults,
    escaped: true,
    plumesLeft: game.player.plumes,
    elapsed: game.elapsed,
  });
  ctx.save();
  ctx.fillStyle = 'rgba(22,33,51,0.88)';
  ctx.fillRect(0, 0, LEVEL.VIEW_W, LEVEL.VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 58px Georgia, serif';
  ctx.fillText('ESCAPED!', 640, 120);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(`RANK ${score.rank}   ·   ${score.total.toLocaleString('en-US')} / 5,000`, 640, 168);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Barnaby #58 slipped out of the skylight in ${Math.floor(game.elapsed)} seconds.`, 640, 206);
  let y = 258;
  ctx.textAlign = 'left';
  for (const [label, value] of scoreLines(score)) {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(label, 420, y);
    ctx.textAlign = 'right';
    ctx.fillText(value.toLocaleString('en-US'), 860, y);
    ctx.textAlign = 'left';
    y += 32;
  }
  ctx.strokeStyle = 'rgba(250,244,230,0.4)';
  ctx.beginPath();
  ctx.moveTo(420, y - 8);
  ctx.lineTo(860, y - 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('TOTAL', 420, y + 22);
  ctx.textAlign = 'right';
  ctx.fillText(score.total.toLocaleString('en-US'), 860, y + 22);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press R to play again', 640, y + 78);
  ctx.restore();
}

export function drawCaught(ctx, game) {
  const score = computeScore({
    counterweights: game.score.counterweights,
    jars: game.score.jars,
    potBonks: game.score.potBonks,
    vaults: game.score.vaults,
    escaped: false,
    plumesLeft: 0,
    elapsed: game.elapsed,
  });
  ctx.save();
  ctx.fillStyle = 'rgba(43,20,16,0.90)';
  ctx.fillRect(0, 0, LEVEL.VIEW_W, LEVEL.VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ember;
  ctx.font = '700 58px Georgia, serif';
  ctx.fillText('CAUGHT!', 640, 150);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(game.caughtCause || 'Harlan got his turkey.', 640, 200);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Score ${score.total.toLocaleString('en-US')} / 5,000 · ${game.score.counterweights}/3 counterweights`, 640, 250);
  ctx.fillText('The feast begins at midnight. Barnaby deserves another run.', 640, 290);
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Press R to try again', 640, 360);
  ctx.restore();
}
