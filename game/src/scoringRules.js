// scoringRules.js — every point Barnaby can earn, frozen at a 5,000 max.
// Counterweights 3 x 450 = 1,350; spice jars 6 x 125 = 750; pot-bonks
// capped at 2 x 250 = 500; close swing vaults capped at 5 x 120 = 600;
// skylight escape 700; remaining plumes 4 x 150 = 600 (escape only);
// midnight speed bonus max 500. 1,350 + 750 + 500 + 600 + 700 + 600 + 500
// = 5,000 exactly. Rank S needs 4,200 or more.

export const POINTS = {
  COUNTERWEIGHT: 450,
  JAR: 125,
  POT_BONK: 250,
  VAULT: 120,
  ESCAPE: 700,
  PLUME: 150,
};

export const CAPS = {
  COUNTERWEIGHTS: 3,
  JARS: 6,
  POT_BONKS: 2,
  VAULTS: 5,
  PLUMES: 4,
};

export const MAX_SCORE = 5000;

export const RANKS = [
  { min: 4200, name: 'S' },
  { min: 3300, name: 'A' },
  { min: 2200, name: 'B' },
  { min: 0, name: 'C' },
];

// Midnight speed bonus. t is seconds since 23:58:00. Full 500 up to 48 s,
// then -10 per second until 98 s, then 0.
export function speedBonus(t) {
  if (t <= 48) return 500;
  if (t >= 98) return 0;
  return Math.max(0, Math.floor(500 - 10 * (t - 48)));
}

export function rankForScore(total) {
  for (const r of RANKS) if (total >= r.min) return r.name;
  return 'C';
}

// components: { counterweights, jars, potBonks, vaults, escaped,
//               plumesLeft, elapsed, live }. `live` counts the projected
// speed bonus on the HUD; final screens count it only when escaped.
// Returns the full breakdown so the HUD and the escaped screen can show
// the same numbers.
export function computeScore(c) {
  const cw = Math.min(c.counterweights, CAPS.COUNTERWEIGHTS) * POINTS.COUNTERWEIGHT;
  const jars = Math.min(c.jars, CAPS.JARS) * POINTS.JAR;
  const pots = Math.min(c.potBonks, CAPS.POT_BONKS) * POINTS.POT_BONK;
  const vaults = Math.min(c.vaults, CAPS.VAULTS) * POINTS.VAULT;
  const escape = c.escaped ? POINTS.ESCAPE : 0;
  const plumes = c.escaped ? Math.min(c.plumesLeft, CAPS.PLUMES) * POINTS.PLUME : 0;
  // The midnight speed bonus ticks live on the HUD (projected from the
  // current clock) and is only banked on escape; a caught run keeps none.
  const speed = (c.escaped || c.live) ? speedBonus(c.elapsed) : 0;
  const total = cw + jars + pots + vaults + escape + plumes + speed;
  return {
    parts: { counterweights: cw, jars, potBonks: pots, vaults, escape, plumes, speed },
    total,
    rank: rankForScore(total),
  };
}

// Proves the 5,000 ceiling from the rules themselves. A perfect run:
// all 3 counterweights, all 6 jars, 2 pot-bonks, 5 vaults, escape with
// all 4 plumes at 48 s or faster.
export function perfectRunScore() {
  return computeScore({
    counterweights: 3, jars: 6, potBonks: 2, vaults: 5,
    escaped: true, plumesLeft: 4, elapsed: 45,
  });
}
