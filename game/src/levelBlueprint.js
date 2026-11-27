// levelBlueprint.js — the frozen world of Turkey on the Twine v3.1.
// Hearthstone Manor, Thanksgiving night 1958. A side-view cutaway of two
// floors (2560 x 1440 px) seen through a 1280 x 720 window. Every number
// here is the design's own: zones, hooks, counterweights, hazards and the
// vault points the twine swing scores against.

export const WORLD_W = 2560;
export const WORLD_H = 1440;
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PALETTE = {
  ink: '#162133',
  mint: '#CFE0D8',
  slate: '#2B2E36',
  ember: '#E84A27',
  brass: '#E0A938',
  cream: '#FAF4E6',
  outline: '#121824',
  wallA: '#EFD9B4',
  wallB: '#E4C99A',
  floor: '#8A5A2B',
  floorDark: '#6E4520',
};

export const ZONES = [
  { id: 0, name: "The Butcher's Gallery", x: 0, y: 720, w: 1280, h: 720, wall: '#EFD9B4' },
  { id: 1, name: 'The Cast-Iron Hearth', x: 1280, y: 720, w: 1280, h: 720, wall: '#E4C99A' },
  { id: 2, name: 'The Scullery Rafters', x: 0, y: 0, w: 2560, h: 720, wall: '#D9C08A' },
];

// Walkable surfaces. y is the top of the surface; the player stands on it.
export const PLATFORMS = [
  { x: 0, y: 1440, w: 2560, h: 24, kind: 'ground' },
  { x: 0, y: 720, w: 2560, h: 24, kind: 'rafters' },
  { x: 240, y: 1150, w: 260, h: 18, kind: 'shelf' },
  { x: 1840, y: 1150, w: 260, h: 18, kind: 'shelf' },
  { x: 300, y: 420, w: 380, h: 18, kind: 'beam' },
  { x: 1500, y: 420, w: 380, h: 18, kind: 'beam' },
  { x: 2140, y: 420, w: 340, h: 18, kind: 'beam' },
];

// Vertical connectors the turkey (and Harlan) can climb. top/bottom are the
// y values the climb spans. The skylight chain reaches the escape hatch.
export const CONNECTORS = [
  { x: 180, top: 720, bottom: 1440, name: 'Dumbwaiter Shaft' },
  { x: 1040, top: 720, bottom: 1440, name: 'Center Service Stairs' },
  { x: 1540, top: 720, bottom: 1440, name: 'Pantry Climbing Rack' },
  { x: 2380, top: 720, bottom: 1440, name: 'Chimney Hook Shaft' },
  { x: 1280, top: 96, bottom: 720, name: 'Skylight Chain' },
];

// Brass twine hooks. 5 in the Gallery, 5 in the Hearth, 8 in the Rafters.
// Low hooks hang within 310 px of the floor a turkey stands on, so the
// twine is always reachable; high hooks hang over the shelves and beams,
// for jumps off a climb. Range is 70-310 px, magnetic snap 160 px.
export const HOOKS = [
  { x: 240, y: 1150 }, { x: 560, y: 1180 }, { x: 760, y: 1140 },
  { x: 1020, y: 1190 }, { x: 1180, y: 1150 },
  { x: 1420, y: 1150 }, { x: 1700, y: 860 }, { x: 1900, y: 1140 },
  { x: 2160, y: 1190 }, { x: 2420, y: 1150 },
  { x: 180, y: 470 }, { x: 520, y: 240 }, { x: 900, y: 480 },
  { x: 1280, y: 500 }, { x: 1620, y: 200 }, { x: 1980, y: 470 },
  { x: 2240, y: 180 }, { x: 2460, y: 490 },
];

// The three counterweights that unlock the skylight hatch.
export const COUNTERWEIGHTS = [
  { id: 0, x: 920, y: 960, label: 'Bell Pulley' },
  { id: 1, x: 2160, y: 940, label: 'Damper Chain' },
  { id: 2, x: 580, y: 340, label: 'Skylight Crank' },
];

// Six heirloom spice jars, two per zone.
export const JARS = [
  { id: 0, x: 420, y: 1380, zone: 0 },
  { id: 1, x: 1120, y: 1380, zone: 0 },
  { id: 2, x: 1560, y: 1380, zone: 1 },
  { id: 3, x: 2360, y: 1380, zone: 1 },
  { id: 4, x: 760, y: 660, zone: 2 },
  { id: 5, x: 2040, y: 660, zone: 2 },
];

// Six copper pots hung overhead. A yank drops one onto Harlan.
export const POTS = [
  { id: 0, x: 620, y: 980, zone: 0 },
  { id: 1, x: 1080, y: 1020, zone: 0 },
  { id: 2, x: 1680, y: 980, zone: 1 },
  { id: 3, x: 2280, y: 1020, zone: 1 },
  { id: 4, x: 420, y: 300, zone: 2 },
  { id: 5, x: 1900, y: 300, zone: 2 },
];

// Three bellows ovens. Cycle 6.4 s: Warm-Up 3.1 + Telegraph 1.2 + Flame 2.1.
// Flame is 270 x 76 px, uptime 32.8%. Offsets 0 / 2.1 / 4.2 s.
export const OVENS = [
  { id: 0, x: 300, y: 1290, w: 220, h: 150, offset: 2.1, zone: 0 },
  { id: 1, x: 1500, y: 1290, w: 220, h: 150, offset: 0, zone: 1 },
  { id: 2, x: 2100, y: 1290, w: 220, h: 150, offset: 4.2, zone: 1 },
];

// Three spring-rail slicers. Cycle 4.8 s: idle 2.6 + warn 0.6 + slash 0.5 +
// recover 1.1. Slash travels 280 px at 560 px/s. Offsets 0 / 1.6 / 3.2 s.
export const SLICERS = [
  { id: 0, x: 700, y: 1380, offset: 0, zone: 0 },
  { id: 1, x: 1080, y: 1380, offset: 1.6, zone: 0 },
  { id: 2, x: 1850, y: 1380, offset: 3.2, zone: 1 },
];

// Three pendulum cleavers in the Rafters. Period 4.2 s, arc +/-52 degrees,
// blade 78 px on a 240 px arm. Offsets 0 / 1.4 / 2.8 s. The carving knife,
// big and impossible to miss.
export const CLEAVERS = [
  { id: 0, pivotX: 900, pivotY: 120, arm: 240, blade: 78, offset: 0 },
  { id: 1, pivotX: 1500, pivotY: 120, arm: 240, blade: 78, offset: 1.4 },
  { id: 2, pivotX: 2100, pivotY: 120, arm: 240, blade: 78, offset: 2.8 },
];

// The finish: a 220 px skylight hatch at the top of the house.
export const HATCH = { x: 1280, y: 96, w: 220, h: 64 };

// Twelve vault points: swing close past one within 0.65 s of the swing
// (or while swinging) and within 85 px to score it, once each.
export const VAULT_POINTS = [
  { id: 0, x: 410, y: 1290, label: 'oven lip' },
  { id: 1, x: 1610, y: 1290, label: 'oven lip' },
  { id: 2, x: 2210, y: 1290, label: 'oven lip' },
  { id: 3, x: 700, y: 1380, label: 'rail end' },
  { id: 4, x: 1080, y: 1380, label: 'rail end' },
  { id: 5, x: 1850, y: 1380, label: 'rail end' },
  { id: 6, x: 620, y: 420, label: 'beam edge' },
  { id: 7, x: 1880, y: 420, label: 'beam edge' },
  { id: 8, x: 2480, y: 420, label: 'beam edge' },
  { id: 9, x: 1210, y: 140, label: 'hatch chain' },
  { id: 10, x: 1350, y: 140, label: 'hatch chain' },
  { id: 11, x: 1040, y: 760, label: 'stair top' },
];

export const PLAYER_SPAWN = { x: 140, y: 1380 };
export const FARMER_SPAWN = { x: 1900, y: 1380 };

// Deterministic PRNG (Mulberry32). Only cosmetic jitter uses it; every
// hazard cycle is a fixed function of elapsed time, so ?seed=1 replays.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Nearest twine hook to a point, within maxRange. Prefers hooks roughly
// toward the click point when one is given.
export function nearestHook(x, y, maxRange, towardX = null, towardY = null) {
  let best = null;
  let bestScore = Infinity;
  for (const hook of HOOKS) {
    const dx = hook.x - x;
    const dy = hook.y - y;
    const d = Math.hypot(dx, dy);
    if (d > maxRange) continue;
    let score = d;
    if (towardX !== null && towardY !== null) {
      const toClick = Math.hypot(towardX - x, towardY - y) || 1;
      const dot = (dx * (towardX - x) + dy * (towardY - y)) / (d * toClick || 1);
      score = d - dot * 60;
    }
    if (score < bestScore) { bestScore = score; best = hook; }
  }
  return best;
}

// Connector whose shaft the point stands inside, or null.
export function connectorAt(x, y) {
  for (const c of CONNECTORS) {
    if (Math.abs(x - c.x) <= 30 && y >= c.top - 10 && y <= c.bottom + 10) return c;
  }
  return null;
}

// The platform top directly under a point (for landing checks).
export function floorUnder(x, y) {
  let best = null;
  for (const p of PLATFORMS) {
    if (x >= p.x - 4 && x <= p.x + p.w + 4 && p.y >= y - 30) {
      if (!best || p.y < best.y) best = p;
    }
  }
  return best;
}

export const LEVEL = {
  WORLD_W, WORLD_H, VIEW_W, VIEW_H, PALETTE, ZONES, PLATFORMS, CONNECTORS,
  HOOKS, COUNTERWEIGHTS, JARS, POTS, OVENS, SLICERS, CLEAVERS, HATCH,
  VAULT_POINTS, PLAYER_SPAWN, FARMER_SPAWN,
};
