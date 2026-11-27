// kitchenHazards.js — the kitchen itself fights back, on a fixed clock.
// Ovens (6.4 s cycle), spring-rail slicers (4.8 s) and pendulum cleavers
// (4.2 s period) are pure functions of elapsed time plus their offsets,
// so a run with ?seed=1 replays exactly. Copper pots fall when yanked.

import { LEVEL } from './levelBlueprint.js';

export const OVEN_CYCLE = 6.4;
export const OVEN_WARM = 3.1;
export const OVEN_TELEGRAPH = 1.2;
export const OVEN_FLAME = 2.1;
export const FLAME_W = 270;
export const FLAME_H = 76;
export const UPDRAFT_SPEED = 110;

export const SLICER_CYCLE = 4.8;
export const SLICER_IDLE = 2.6;
export const SLICER_WARN = 0.6;
export const SLICER_SLASH = 0.5;
export const SLASH_LEN = 280;
export const SLASH_SPEED = 560;

export const CLEAVER_PERIOD = 4.2;
export const CLEAVER_ARC = 52 * Math.PI / 180;

// 0 = warming up, 1 = telegraphing, 2 = flame on.
export function ovenStage(elapsed, offset) {
  const t = (elapsed + offset) % OVEN_CYCLE;
  if (t < OVEN_WARM) return 0;
  if (t < OVEN_WARM + OVEN_TELEGRAPH) return 1;
  return 2;
}

export function ovenFlameRect(oven) {
  return {
    x: oven.x + oven.w / 2 - FLAME_W / 2,
    y: oven.y - FLAME_H,
    w: FLAME_W,
    h: FLAME_H,
  };
}

// 0 = idle, 1 = warning glint, 2 = slashing, 3 = recovering.
export function slicerStage(elapsed, offset) {
  const t = (elapsed + offset) % SLICER_CYCLE;
  if (t < SLICER_IDLE) return 0;
  if (t < SLICER_IDLE + SLICER_WARN) return 1;
  if (t < SLICER_IDLE + SLICER_WARN + SLICER_SLASH) return 2;
  return 3;
}

export function slicerDirection(elapsed, offset) {
  const cycle = Math.floor((elapsed + offset) / SLICER_CYCLE);
  return cycle % 2 === 0 ? 1 : -1;
}

// Blade tip of a pendulum cleaver at this moment.
export function cleaverTip(cleaver, elapsed) {
  const angle = CLEAVER_ARC * Math.sin((2 * Math.PI * (elapsed + cleaver.offset)) / CLEAVER_PERIOD);
  return {
    x: cleaver.pivotX + cleaver.arm * Math.sin(angle),
    y: cleaver.pivotY + cleaver.arm * Math.cos(angle),
    angle,
  };
}

function rectHit(px, py, pw, ph, r) {
  return px < r.x + r.w && px + pw > r.x && py < r.y + r.h && py + ph > r.y;
}

export function updateHazards(game, dt) {
  const p = game.player;

  // Ovens: flame burns, and its updraft lifts Barnaby at 110 px/s.
  for (const oven of LEVEL.OVENS) {
    const stage = ovenStage(game.elapsed, oven.offset);
    if (stage !== 2) continue;
    const fr = ovenFlameRect(oven);
    if (rectHit(p.x - p.w / 2, p.y, p.w, p.h, fr)) {
      game.hurtFromHazard = 'OVEN BURN!';
    }
    const above = {
      x: fr.x - 20, y: fr.y - 220, w: fr.w + 40, h: 220,
    };
    if (rectHit(p.x - p.w / 2, p.y, p.w, p.h, above) && p.vy > -UPDRAFT_SPEED) {
      p.vy = -UPDRAFT_SPEED;
    }
  }

  // Spring-rail slicers: the blade sweeps 280 px during the slash.
  for (const s of LEVEL.SLICERS) {
    const stage = slicerStage(game.elapsed, s.offset);
    if (stage !== 2) continue;
    const t = (game.elapsed + s.offset) % SLICER_CYCLE;
    const k = (t - SLICER_IDLE - SLICER_WARN) / SLICER_SLASH;
    const dir = slicerDirection(game.elapsed, s.offset);
    const bladeX = s.x + dir * SLASH_LEN * k;
    const blade = { x: Math.min(s.x, bladeX) - 8, y: s.y - 46, w: 16, h: 46 };
    if (rectHit(p.x - p.w / 2, p.y, p.w, p.h, blade)) {
      game.hurtFromHazard = 'SLICED!';
    }
  }

  // Pendulum cleavers: the carving knife swings through the rafters.
  for (const c of LEVEL.CLEAVERS) {
    const tip = cleaverTip(c, game.elapsed);
    const d = Math.hypot(tip.x - p.x, tip.y - (p.y + p.h / 2));
    if (d < 78) {
      game.hurtFromHazard = 'CLEAVED!';
    }
  }

  // Falling copper pots. A pot that lands on Harlan bonks him.
  for (const pot of game.pots) {
    if (!pot.falling) continue;
    pot.vy = (pot.vy || 0) + 1500 * dt;
    pot.y += pot.vy * dt;
    const floorY = pot.zone === 2 ? 720 : 1440;
    if (pot.y >= floorY - 14) {
      pot.y = floorY - 14;
      pot.falling = false;
      pot.spent = true;
      if (Math.abs(game.farmer.x - pot.x) <= 90 && game.farmer.stunT <= 0) {
        game.farmer.stunT = 2.4;
        const scored = game.score.potBonks < 2;
        if (scored) game.score.potBonks += 1;
        game.banner = {
          text: scored ? 'POT BONK! +250' : 'POT BONK!',
          t: 1.6, kind: 'good',
        };
        game.audio.bonk();
      }
    }
  }
}
