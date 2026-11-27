// farmerAI.js — Chef-Farmer Harlan, the man with the cleaver and the net.
// Patrols the ground floor, chases on sight with a 0.65 s predictive
// cut-off (he runs where Barnaby will be, not where he is), lunges with a
// 0.55 s telegraph, sweeps his net upward at campers, and hustles 6%
// faster for 3.0 s after losing the trail. A dropped copper pot stuns him
// for 2.4 s. He climbs the connectors when Barnaby hides in the rafters.

import { LEVEL, connectorAt } from './levelBlueprint.js';

export const FARMER_RUN = 215;
export const FARMER_HUSTLE = 228;
export const HUSTLE_TIME = 3.0;
export const CUT_OFF_AHEAD = 0.65;
export const LUNGE_TELEGRAPH = 0.55;
export const LUNGE_DIST = 185;
export const LUNGE_TIME = 0.32;
export const LUNGE_RECOVER = 0.55;
export const LUNGE_COOLDOWN = 2.6;
export const SWIPE_DELAY = 2.5;
export const POT_STUN = 2.4;
export const SIGHT_RANGE = 460;
export const CHASE_MEMORY = 3.0;
export const SEARCH_TIME = 4.0;

const WAYPOINTS = [300, 900, 1500, 2100, 2400];

export function createFarmer(x, y) {
  return {
    x, y, vx: 0, vy: 0, w: 40, h: 64,
    state: 'patrol', dir: 1, waypoint: 0,
    floorY: 1440, climbing: null, climbTarget: null,
    lastSeenX: x, lastSeenT: -99, searchT: 0,
    lungeCd: 0, lungeT: 0, lungeFrom: 0, lungeTo: 0,
    swipeT: 0, swipeCd: 0, hustleT: 0, stunT: 0,
    aboveT: 0, animT: 0,
  };
}

function nearestConnectorX(x) {
  let best = null;
  let bestD = Infinity;
  for (const c of LEVEL.CONNECTORS) {
    if (c.top === 96) continue;
    const d = Math.abs(c.x - x);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}

function standOnFloor(f) {
  f.y = f.floorY - f.h;
  f.vy = 0;
}

export function updateFarmer(game, dt) {
  const f = game.farmer;
  const p = game.player;
  f.animT += dt;
  if (f.lungeCd > 0) f.lungeCd -= dt;
  if (f.swipeCd > 0) f.swipeCd -= dt;
  if (f.hustleT > 0) f.hustleT -= dt;
  if (f.stunT > 0) {
    f.stunT -= dt;
    f.vx = 0;
    return;
  }

  const playerFloor = p.y + p.h > 1100 ? 1440 : 720;
  const sameFloor = playerFloor === f.floorY;
  const dx = p.x - f.x;
  const dy = (p.y + p.h / 2) - (f.y + f.h / 2);
  const sees = game.state === 'playing' && sameFloor &&
    Math.abs(dx) < SIGHT_RANGE && Math.abs(dy) < 120 && p.grace <= 0;

  if (sees) {
    f.lastSeenX = p.x;
    f.lastSeenT = game.elapsed;
    if (f.state !== 'chase' && f.state !== 'lungeTele' && f.state !== 'lunge') {
      f.state = 'chase';
    }
  }

  // Lunge wind-up, dash, and recovery.
  if (f.state === 'lungeTele') {
    f.lungeT -= dt;
    f.vx = 0;
    if (f.lungeT <= 0) {
      f.state = 'lunge';
      f.lungeT = LUNGE_TIME;
      f.lungeFrom = f.x;
      f.lungeTo = f.x + Math.sign(dx || 1) * LUNGE_DIST;
    }
    return;
  }
  if (f.state === 'lunge') {
    f.lungeT -= dt;
    const k = 1 - Math.max(0, f.lungeT) / LUNGE_TIME;
    f.x = f.lungeFrom + (f.lungeTo - f.lungeFrom) * k;
    if (f.lungeT <= 0) {
      f.state = 'recover';
      f.lungeT = LUNGE_RECOVER;
    }
    tryCatch(game);
    return;
  }
  if (f.state === 'recover') {
    f.lungeT -= dt;
    f.vx = 0;
    if (f.lungeT <= 0) f.state = 'chase';
    return;
  }
  if (f.state === 'swipe') {
    f.swipeT -= dt;
    f.vx = 0;
    if (f.swipeT <= 0) {
      f.state = 'chase';
      f.swipeCd = 3.0;
    }
    return;
  }

  const speed = f.hustleT > 0 ? FARMER_HUSTLE : FARMER_RUN;

  // Climbing between floors to reach Barnaby's floor.
  if (f.climbing) {
    const c = f.climbing;
    f.x = c.x;
    f.vx = 0;
    f.y += (f.climbTarget === 720 ? -150 : 150) * dt;
    if (f.climbTarget === 720 && f.y <= 720 - f.h) {
      f.floorY = 720; f.climbing = null; standOnFloor(f);
    }
    if (f.climbTarget === 1440 && f.y >= 1440 - f.h) {
      f.floorY = 1440; f.climbing = null; standOnFloor(f);
    }
    return;
  }

  if (f.state === 'chase') {
    // Predictive cut-off: run at where Barnaby will be in 0.65 s.
    const targetX = p.x + p.vx * CUT_OFF_AHEAD;
    if (!sameFloor) {
      const c = nearestConnectorX(f.x);
      if (c && Math.abs(f.x - c.x) < 24) {
        f.climbing = c;
        f.climbTarget = playerFloor;
      } else if (c) {
        f.dir = Math.sign(c.x - f.x) || 1;
        f.x += f.dir * speed * dt;
      }
    } else {
      const d = targetX - f.x;
      f.dir = Math.sign(d) || 1;
      f.x += f.dir * speed * dt;
      // Lunge when close enough and the cleaver is ready.
      if (Math.abs(dx) < 200 && f.lungeCd <= 0) {
        f.state = 'lungeTele';
        f.lungeT = LUNGE_TELEGRAPH;
        f.lungeCd = LUNGE_COOLDOWN;
        game.audio.telegraph();
      }
    }
    // Upward net-swipe at a camper in the rafters.
    if (!sameFloor && playerFloor === 720) {
      f.aboveT += dt;
      if (f.aboveT > SWIPE_DELAY && f.swipeCd <= 0 && Math.abs(dx) < 160) {
        f.state = 'swipe';
        f.swipeT = 0.45;
        f.aboveT = 0;
        game.audio.swipe();
        if (Math.abs(dx) < 140 && p.y < 900) {
          game.hurtFromHazard = 'NETTED!';
        }
      }
    } else {
      f.aboveT = 0;
    }
    if (game.elapsed - f.lastSeenT > CHASE_MEMORY) {
      f.state = 'search';
      f.searchT = SEARCH_TIME;
      f.hustleT = HUSTLE_TIME;
    }
    tryCatch(game);
    return;
  }

  if (f.state === 'search') {
    f.searchT -= dt;
    const d = f.lastSeenX - f.x;
    f.dir = Math.sign(d) || 1;
    if (Math.abs(d) > 12) f.x += f.dir * speed * 0.7 * dt;
    if (f.searchT <= 0) f.state = 'patrol';
    tryCatch(game);
    return;
  }

  // Patrol: walk the ground-floor waypoints, slow and watchful.
  const wp = WAYPOINTS[f.waypoint];
  const d = wp - f.x;
  f.dir = Math.sign(d) || 1;
  f.x += f.dir * 95 * dt;
  if (Math.abs(d) < 10) f.waypoint = (f.waypoint + 1) % WAYPOINTS.length;
  if (f.x < 40) f.x = 40;
  if (f.x > LEVEL.WORLD_W - 40) f.x = LEVEL.WORLD_W - 40;
  standOnFloor(f);
}

// Touching Barnaby while he has no grace costs him a plume.
function tryCatch(game) {
  const f = game.farmer;
  const p = game.player;
  if (game.state !== 'playing') return;
  const overlapX = Math.abs((f.x) - p.x) < (f.w / 2 + p.w / 2);
  const overlapY = Math.abs((f.y + f.h / 2) - (p.y + p.h / 2)) < (f.h / 2 + p.h / 2);
  if (overlapX && overlapY) {
    // Import lazily to keep this module free of a player import cycle.
    game.hurtFromFarmer = true;
  }
}
