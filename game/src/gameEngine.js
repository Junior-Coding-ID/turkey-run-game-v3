// gameEngine.js — the game itself: state machine, main loop, camera,
// input, and the ?shot= presets that stage each screenshot. States:
// title -> playing -> escaped | caught. The clock runs 23:58:00 to
// 00:00:00; at 120 seconds the feast begins and the run ends.

import { LEVEL, mulberry32 } from './levelBlueprint.js';
import { createPlayer, updatePlayer, tryGrapple, releaseGrapple, tryYank, hurtPlayer } from './twinePlayer.js';
import { createFarmer, updateFarmer } from './farmerAI.js';
import { updateHazards } from './kitchenHazards.js';
import { renderWorld } from './cutawayRenderer.js';
import { drawHUD, drawTitle, drawEscaped, drawCaught } from './hudAndScreens.js';
import { createAudio } from './synthAudio.js';
import { computeScore } from './scoringRules.js';

export const TIME_LIMIT = 120;

export function createGame(seed = 1) {
  const rng = mulberry32(seed);
  return {
    seed, rng,
    state: 'title',
    elapsed: 0,
    camera: { x: 0, y: 720 },
    player: createPlayer(LEVEL.PLAYER_SPAWN.x, LEVEL.PLAYER_SPAWN.y),
    farmer: createFarmer(LEVEL.FARMER_SPAWN.x, LEVEL.FARMER_SPAWN.y),
    counterweights: LEVEL.COUNTERWEIGHTS.map((c) => ({ ...c, taken: false })),
    jars: LEVEL.JARS.map((j) => ({ ...j, taken: false })),
    pots: LEVEL.POTS.map((p) => ({ ...p, armed: true, falling: false, spent: false, vy: 0 })),
    score: { counterweights: 0, jars: 0, potBonks: 0, vaults: 0, escaped: false },
    banner: null,
    caughtCause: '',
    hurtFromFarmer: false,
    hurtFromHazard: null,
    shot: null,
    audio: createAudio(),
    input: {
      left: false, right: false, up: false, down: false,
      jumpPressed: false, mouseX: 640, mouseY: 360, grappleHeld: false,
    },
    ready: false,
  };
}

function updateCamera(game) {
  const p = game.player;
  const tx = Math.max(0, Math.min(LEVEL.WORLD_W - LEVEL.VIEW_W, p.x - LEVEL.VIEW_W / 2));
  const ty = Math.max(0, Math.min(LEVEL.WORLD_H - LEVEL.VIEW_H, (p.y + p.h / 2) - LEVEL.VIEW_H / 2));
  game.camera.x += (tx - game.camera.x) * 0.12;
  game.camera.y += (ty - game.camera.y) * 0.12;
}

function applyHurtFlags(game) {
  if (game.hurtFromFarmer) {
    game.hurtFromFarmer = false;
    hurtPlayer(game, 'CAUGHT BY HARLAN!');
  }
  if (game.hurtFromHazard) {
    const cause = game.hurtFromHazard;
    game.hurtFromHazard = null;
    hurtPlayer(game, cause);
  }
}

export function updateGame(game, dt) {
  // A ?shot= frame is frozen: the clock, the hazards and the camera stay
  // exactly where the preset put them, so the render is deterministic.
  if (game.shot) return;
  if (game.state !== 'playing') return;
  game.elapsed += dt;
  if (game.banner) {
    game.banner.t -= dt;
    if (game.banner.t <= 0) game.banner = null;
  }
  if (game.elapsed >= TIME_LIMIT) {
    game.state = 'caught';
    game.caughtCause = 'Midnight struck — the feast begins.';
    game.audio.caught();
    return;
  }
  updatePlayer(game, dt, game.input);
  game.input.jumpPressed = false;
  updateFarmer(game, dt);
  updateHazards(game, dt);
  applyHurtFlags(game);
  updateCamera(game);
}

export function renderGame(ctx, game) {
  if (game.state === 'title') {
    drawTitle(ctx, game);
    return;
  }
  renderWorld(ctx, game);
  drawHUD(ctx, game);
  if (game.state === 'escaped') drawEscaped(ctx, game);
  if (game.state === 'caught') drawCaught(ctx, game);
}

// ---- Screenshot presets (?shot=cover|title|gameplay|escaped|caught) ----
// Each stages a deterministic frame: the score parts are set so the
// total matches the frozen design exactly (cover 2,150; gameplay 3,550;
// escaped 4,740 = 1,350 + 750 + 500 + 600 + 700 + 450 + 390 at 59 s).

export function applyShotPreset(game, shot) {
  game.shot = shot;
  if (shot === 'title') {
    game.state = 'title';
    return;
  }
  game.state = 'playing';
  const p = game.player;
  const f = game.farmer;
  if (shot === 'cover') {
    game.elapsed = 63;
    game.score.counterweights = 1;
    game.score.jars = 6;
    game.score.potBonks = 0;
    game.score.vaults = 5;
    game.counterweights[0].taken = true;
    for (const j of game.jars) j.taken = true;
    p.vaultScored = new Set([0, 1, 2, 3, 4]);
    p.plumes = 4;
    p.distance = 29 * 45;
    // Barnaby swinging on a hook above the Hearth oven (offset 0 flames
    // at t=63: (63 + 0) % 6.4 = 5.4, inside the 4.3-6.4 flame window).
    // The hook hangs over the shelf, so the twine stays in frame.
    const hook = LEVEL.HOOKS[6];
    p.grapple = { hook, len: 240, angle: 0.5, angVel: 0.9 };
    p.x = hook.x + 240 * Math.sin(0.5);
    p.y = hook.y + 240 * Math.cos(0.5) + 20 - p.h / 2;
    p.face = -1;
    f.x = 1380;
    f.floorY = 1440;
    f.y = 1440 - f.h;
    f.state = 'lungeTele';
    f.lungeT = 0.55;
    f.dir = 1;
    game.camera.x = 700;
    game.camera.y = 720;
    game.banner = null;
  }
  if (shot === 'gameplay') {
    game.elapsed = 63;
    game.score.counterweights = 3;
    game.score.jars = 6;
    game.score.potBonks = 2;
    game.score.vaults = 5;
    for (const cw of game.counterweights) cw.taken = true;
    for (const j of game.jars) j.taken = true;
    p.vaultScored = new Set([0, 1, 2, 3, 4]);
    p.plumes = 3;
    p.distance = 11 * 45;
    // Barnaby mid-swing in the Rafters after a pot bonk; Harlan stunned
    // under the falling pot; the skylight reads ESCAPE above.
    const swingHook = LEVEL.HOOKS[14];
    p.grapple = { hook: swingHook, len: 220, angle: -0.4, angVel: 0.9 };
    p.x = swingHook.x + 220 * Math.sin(-0.4);
    p.y = swingHook.y + 220 * Math.cos(-0.4) + 20 - p.h / 2;
    p.yanking = 0.2;
    p.face = 1;
    f.x = 1900;
    f.floorY = 720;
    f.y = 720 - f.h;
    f.state = 'patrol';
    f.stunT = 2.4;
    game.pots[5].falling = true;
    game.pots[5].y = 480;
    game.pots[5].vy = 300;
    game.camera.x = 1150;
    game.camera.y = 0;
    game.banner = { text: 'POT BONK! +250', t: 99, kind: 'good' };
  }
  if (shot === 'escaped') {
    game.elapsed = 59;
    game.score.counterweights = 3;
    game.score.jars = 6;
    game.score.potBonks = 2;
    game.score.vaults = 5;
    for (const cw of game.counterweights) cw.taken = true;
    for (const j of game.jars) j.taken = true;
    p.vaultScored = new Set([0, 1, 2, 3, 4]);
    p.plumes = 3;
    p.distance = 52 * 45;
    p.x = LEVEL.HATCH.x;
    p.y = LEVEL.HATCH.y + 40;
    f.x = 1500;
    f.floorY = 720;
    f.y = 720 - f.h;
    f.state = 'search';
    game.state = 'escaped';
    game.score.escaped = true;
    game.camera.x = 640;
    game.camera.y = 0;
  }
  if (shot === 'caught') {
    game.elapsed = 41;
    game.score.counterweights = 1;
    game.score.jars = 2;
    game.score.potBonks = 0;
    game.score.vaults = 1;
    game.counterweights[0].taken = true;
    game.jars[0].taken = true;
    game.jars[1].taken = true;
    p.vaultScored = new Set([0]);
    p.plumes = 0;
    p.distance = 18 * 45;
    p.x = 900;
    p.y = 1440 - p.h;
    f.x = 880;
    f.floorY = 1440;
    f.y = 1440 - f.h;
    f.state = 'chase';
    game.state = 'caught';
    game.caughtCause = 'Harlan got his turkey.';
    game.camera.x = 320;
    game.camera.y = 720;
  }
}

// ---- Wiring: canvas, input, loop ----

export function startGame() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const seed = parseInt(params.get('seed') || '1', 10) || 1;
  const shot = params.get('shot');
  const game = createGame(seed);
  window.__TURKEY_GAME__ = game;

  const input = game.input;
  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
  };

  function resetRun() {
    const fresh = createGame(game.seed);
    fresh.shot = game.shot;
    Object.keys(fresh).forEach((k) => { game[k] = fresh[k]; });
    game.input = input;
    if (game.shot) applyShotPreset(game, game.shot);
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (KEYMAP[e.code]) input[KEYMAP[e.code]] = true;
    if (e.code === 'Space' && !e.repeat) {
      input.jumpPressed = true;
      game.audio.unlock();
    }
    if (e.code === 'KeyE' && !e.repeat && game.state === 'playing') tryYank(game);
    if (e.code === 'KeyM' && !e.repeat) game.audio.toggleMute();
    if (e.code === 'KeyR' && !e.repeat) resetRun();
    if (e.code === 'Enter' && !e.repeat && game.state === 'title') {
      game.state = 'playing';
      game.audio.unlock();
      game.audio.startAmbient();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) input[KEYMAP[e.code]] = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - r.left) / r.width) * LEVEL.VIEW_W;
    input.mouseY = ((e.clientY - r.top) / r.height) * LEVEL.VIEW_H;
  });
  canvas.addEventListener('mousedown', (e) => {
    game.audio.unlock();
    if (game.state === 'title') {
      const r = canvas.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * LEVEL.VIEW_W;
      const my = ((e.clientY - r.top) / r.height) * LEVEL.VIEW_H;
      if (mx >= 520 && mx <= 760 && my >= 360 && my <= 424) {
        game.state = 'playing';
        game.audio.startAmbient();
      }
      return;
    }
    if (e.button === 0) {
      input.grappleHeld = true;
      const wx = game.camera.x + input.mouseX;
      const wy = game.camera.y + input.mouseY;
      tryGrapple(game, wx, wy);
    }
    if (e.button === 2) tryYank(game);
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
      input.grappleHeld = false;
      releaseGrapple(game);
    }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  if (shot) applyShotPreset(game, shot);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(1 / 30, Math.max(0, (now - last) / 1000));
    last = now;
    updateGame(game, dt);
    renderGame(ctx, game);
    if (!game.ready) {
      game.ready = true;
      window.__GAME_READY__ = true;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return game;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startGame);
  } else {
    startGame();
  }
}
