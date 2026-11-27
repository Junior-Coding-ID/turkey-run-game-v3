// twinePlayer.js — Barnaby #58, the Bronze Heritage Tom.
// Runs 240 px/s, jumps vy -490 with a 0.10 s coyote window and a 0.10 s
// jump buffer. Grapples a brass hook with the butcher's twine (left mouse,
// hold), swings as a pendulum with a 260 px/s assisted minimum, and lets
// go with a +140 px/s lift clamped so upward speed never passes -340.
// Instant Yank (right mouse / E, 0.20 s) pulls a counterweight or drops a
// copper pot. Four plumes of life, 1.50 s of grace after a hit.

import { LEVEL, nearestHook, connectorAt, floorUnder } from './levelBlueprint.js';

export const GRAVITY = 1500;
export const RUN_SPEED = 240;
export const JUMP_VY = -490;
export const COYOTE_TIME = 0.10;
export const JUMP_BUFFER = 0.10;
export const CLIMB_SPEED = 170;
export const GRAPPLE_RANGE = 310;
export const GRAPPLE_SNAP = 160;
export const SWING_MIN_SPEED = 260;
export const RELEASE_BOOST = 140;
export const RELEASE_VY_CLAMP = -340;
export const GRAPPLE_COOLDOWN = 0.45;
export const YANK_COOLDOWN = 0.8;
export const GRACE_TIME = 1.5;
export const VAULT_WINDOW = 0.65;
export const VAULT_RADIUS = 85;

export function createPlayer(x, y) {
  return {
    x, y, vx: 0, vy: 0, w: 34, h: 44,
    face: 1, onGround: false, coyote: 0, jumpBuffer: 0,
    grapple: null, grappleCooldown: 0, yankCooldown: 0, yanking: 0,
    climbing: null, plumes: 4, grace: 0,
    swingStart: 0, releaseTime: -99, distance: 0,
    vaultScored: new Set(), hurtFlash: 0,
  };
}

// Attach the twine to the nearest hook in range. A hook within the
// 160 px magnetic snap is taken even when the click lands beside it.
export function tryGrapple(game, clickX, clickY) {
  const p = game.player;
  if (p.grapple || p.grappleCooldown > 0 || p.climbing) return false;
  const hook = nearestHook(p.x, p.y - 20, GRAPPLE_RANGE, clickX, clickY);
  if (!hook) return false;
  const dx = p.x - hook.x;
  const dy = (p.y - 20) - hook.y;
  const len = Math.min(Math.hypot(dx, dy), GRAPPLE_RANGE);
  p.grapple = {
    hook, len,
    angle: Math.atan2(dx, dy),
    angVel: 0,
  };
  p.swingStart = game.elapsed;
  p.vy = 0;
  game.audio.grapple();
  return true;
}

export function releaseGrapple(game) {
  const p = game.player;
  if (!p.grapple) return;
  const g = p.grapple;
  const tang = g.len * g.angVel;
  p.vx = tang * Math.cos(g.angle);
  p.vy = -tang * Math.sin(g.angle) - RELEASE_BOOST;
  if (p.vy < RELEASE_VY_CLAMP) p.vy = RELEASE_VY_CLAMP;
  p.grapple = null;
  p.grappleCooldown = GRAPPLE_COOLDOWN;
  p.releaseTime = game.elapsed;
  game.audio.release();
}

// Instant Yank: pull a counterweight chain, or drop a copper pot on Harlan.
export function tryYank(game) {
  const p = game.player;
  if (p.yankCooldown > 0) return false;
  p.yankCooldown = YANK_COOLDOWN;
  p.yanking = 0.20;
  game.audio.yank();
  for (const cw of game.counterweights) {
    if (cw.taken) continue;
    if (Math.hypot(cw.x - p.x, cw.y - p.y) <= 170) {
      cw.taken = true;
      game.score.counterweights += 1;
      game.banner = { text: 'COUNTERWEIGHT! +450', t: 1.6, kind: 'good' };
      game.audio.pickup();
      return true;
    }
  }
  for (const pot of game.pots) {
    if (!pot.armed || pot.falling || pot.spent) continue;
    if (Math.abs(game.farmer.x - pot.x) <= 200) {
      pot.falling = true;
      pot.vy = 0;
      game.banner = { text: 'YANK!', t: 0.9, kind: 'yank' };
      return true;
    }
  }
  return false;
}

export function hurtPlayer(game, cause) {
  const p = game.player;
  if (p.grace > 0 || game.state !== 'playing') return false;
  p.plumes -= 1;
  p.grace = GRACE_TIME;
  p.hurtFlash = 0.5;
  game.audio.hurt();
  if (p.grapple) releaseGrapple(game);
  p.vy = -260;
  p.vx = p.x < game.farmer.x ? -180 : 180;
  game.banner = { text: cause, t: 1.2, kind: 'bad' };
  if (p.plumes <= 0) {
    game.state = 'caught';
    game.caughtCause = cause;
    game.audio.caught();
  }
  return true;
}

function moveOnPlatforms(game, dt) {
  const p = game.player;
  const prevBottom = p.y + p.h;
  p.y += p.vy * dt;
  p.onGround = false;
  if (p.vy >= 0) {
    for (const plat of LEVEL.PLATFORMS) {
      if (p.x + p.w / 2 < plat.x - 6 || p.x - p.w / 2 > plat.x + plat.w + 6) continue;
      const top = plat.y;
      if (prevBottom <= top + 8 && p.y + p.h >= top && p.y + p.h <= top + 26) {
        p.y = top - p.h;
        p.vy = 0;
        p.onGround = true;
        break;
      }
    }
  }
  if (p.y + p.h > LEVEL.WORLD_H) {
    p.y = LEVEL.WORLD_H - p.h;
    p.vy = 0;
    p.onGround = true;
  }
  p.x += p.vx * dt;
  if (p.x < 20) { p.x = 20; p.vx = 0; }
  if (p.x > LEVEL.WORLD_W - 20) { p.x = LEVEL.WORLD_W - 20; p.vx = 0; }
}

export function updatePlayer(game, dt, input) {
  const p = game.player;
  if (p.grace > 0) p.grace -= dt;
  if (p.hurtFlash > 0) p.hurtFlash -= dt;
  if (p.grappleCooldown > 0) p.grappleCooldown -= dt;
  if (p.yankCooldown > 0) p.yankCooldown -= dt;
  if (p.yanking > 0) p.yanking -= dt;

  const left = input.left ? -1 : 0;
  const right = input.right ? 1 : 0;
  const move = left + right;

  // Climbing a connector shaft: up/down moves, gravity off.
  if (p.climbing) {
    const c = p.climbing;
    p.x = c.x;
    p.vx = 0;
    p.vy = 0;
    if (input.up) p.y -= CLIMB_SPEED * dt;
    if (input.down) p.y += CLIMB_SPEED * dt;
    if (p.y <= c.top) { p.y = c.top; p.climbing = null; }
    if (p.y + p.h >= c.bottom) { p.y = c.bottom - p.h; p.climbing = null; p.onGround = true; }
    if (input.jumpPressed) { p.climbing = null; p.vy = JUMP_VY; p.jumpBuffer = 0; }
    if (move !== 0 && !input.up && !input.down) p.climbing = null;
    p.distance += 0;
    return;
  }

  if (input.jumpPressed) p.jumpBuffer = JUMP_BUFFER;
  else if (p.jumpBuffer > 0) p.jumpBuffer -= dt;
  if (p.onGround) p.coyote = COYOTE_TIME;
  else if (p.coyote > 0) p.coyote -= dt;

  if (p.grapple) {
    const g = p.grapple;
    // Pendulum: angular acceleration from gravity, y-down coordinates.
    g.angVel += (-(GRAVITY / g.len) * Math.sin(g.angle)) * dt;
    // Pumping with A/D, plus the assisted minimum swing speed.
    g.angVel += move * 2.4 * dt;
    const tang = g.len * g.angVel;
    if (Math.abs(tang) < SWING_MIN_SPEED) {
      const dir = tang >= 0 ? 1 : -1;
      g.angVel = (dir * SWING_MIN_SPEED) / g.len;
    }
    g.angVel *= (1 - 0.12 * dt);
    g.angle += g.angVel * dt;
    const cx = p.x;
    p.x = g.hook.x + g.len * Math.sin(g.angle);
    p.y = (g.hook.y + g.len * Math.cos(g.angle)) + 20;
    p.distance += Math.abs(p.x - cx);
    p.face = p.vx >= 0 ? 1 : -1;
    if (p.x < 20 || p.x > LEVEL.WORLD_W - 20) releaseGrapple(game);
    return;
  }

  p.vx = move * RUN_SPEED;
  if (move !== 0) p.face = move;
  p.vy += GRAVITY * dt;
  if (p.vy > 900) p.vy = 900;

  if (p.jumpBuffer > 0 && p.coyote > 0) {
    p.vy = JUMP_VY;
    p.jumpBuffer = 0;
    p.coyote = 0;
    p.onGround = false;
    game.audio.jump();
  }

  const prevX = p.x;
  moveOnPlatforms(game, dt);
  p.distance += Math.abs(p.x - prevX);

  // Step onto a connector and press up/down to climb it.
  if ((input.up || input.down) && p.onGround) {
    const c = connectorAt(p.x, p.y + p.h);
    if (c) {
      p.climbing = c;
      p.vy = 0;
    }
  }

  // Vault scoring: within 0.65 s of the swing (or while swinging) and
  // within 85 px of a vault point, once per point.
  const sinceSwing = game.elapsed - p.swingStart;
  const sinceRelease = game.elapsed - p.releaseTime;
  if (sinceSwing <= VAULT_WINDOW || sinceRelease <= VAULT_WINDOW) {
    for (const v of LEVEL.VAULT_POINTS) {
      if (p.vaultScored.has(v.id)) continue;
      if (Math.hypot(v.x - p.x, v.y - p.y) <= VAULT_RADIUS) {
        p.vaultScored.add(v.id);
        game.score.vaults = Math.min(game.score.vaults + 1, 5);
        game.banner = { text: 'CLOSE VAULT! +120', t: 1.1, kind: 'good' };
        game.audio.vault();
      }
    }
  }

  // Touch a spice jar to pocket it.
  for (const jar of game.jars) {
    if (jar.taken) continue;
    if (Math.abs(jar.x - p.x) < 44 && Math.abs(jar.y - (p.y + p.h / 2)) < 60) {
      jar.taken = true;
      game.score.jars += 1;
      game.banner = { text: 'SPICE JAR! +125', t: 1.0, kind: 'good' };
      game.audio.pickup();
    }
  }

  // Reach the skylight with all three counterweights to escape.
  if (game.score.counterweights >= 3) {
    const h = LEVEL.HATCH;
    if (p.x > h.x - h.w / 2 && p.x < h.x + h.w / 2 && p.y < h.y + h.h + 30) {
      game.state = 'escaped';
      game.score.escaped = true;
      game.audio.escape();
    }
  }
}
