# Turkey on the Twine

[![Make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/Junior-Coding-ID/turkey-run-game-v3/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/Junior-Coding-ID/turkey-run-game-v3/reward.svg)](https://make.fun/c/turkey-run-game-01)

Barnaby #58, the Bronze Heritage Tom, escapes Hearthstone Manor on
Thanksgiving night 1958 — swinging on the butcher's twine, yanking
counterweights, and outwitting Chef-Farmer Harlan before the clock
strikes midnight (23:58:00 → 00:00:00, 120 seconds).

## Play

`node serve.ts`, then open http://localhost:8080 — or open `game/index.html`
from any static server. No network, no build step.

- **A/D or ←/→** run · **SPACE** jump · **HOLD LEFT MOUSE** grapple & swing
- **RIGHT MOUSE / E** Instant Yank (pull a counterweight, drop a copper pot)
- **R** restart · **M** mute · **ENTER** start

## The escape

Pull all **3 counterweights** (Bell Pulley, Damper Chain, Skylight Crank) to
unlock the **Starry Skylight Escape Hatch**, then climb the skylight chain
out. Dodge the bellows ovens, the spring-rail slicers, and the pendulum
carving knives. Harlan chases, cuts you off, lunges with his cleaver-net,
and sweeps his net at campers in the rafters.

## Score — max 5,000

| Source | Points |
|---|---|
| Counterweights 3 × 450 | 1,350 |
| Heirloom spice jars 6 × 125 | 750 |
| Pot bonks (capped) 2 × 250 | 500 |
| Close swing vaults (capped) 5 × 120 | 600 |
| Skylight escape | 700 |
| Remaining plumes 4 × 150 | 600 |
| Midnight speed bonus (max) | 500 |

Rank **S** at 4,200 · **A** at 3,300 · **B** at 2,200.

## Structure

`game/index.html` (1280×720 canvas, one module import) + 9 modules in
`game/src/`, one clear job each: `levelBlueprint` (the frozen world),
`twinePlayer` (Barnaby's physics), `farmerAI` (Harlan), `kitchenHazards`
(ovens, slicers, cleavers), `scoringRules` (the 5,000-point math),
`cutawayRenderer` (1958 gouache cutaway art), `hudAndScreens` (HUD and
screens), `synthAudio` (procedural Web Audio), `gameEngine` (state, loop,
`?shot=` presets). `main.ts` hands the entry in with `buildDossier`.

## License

MIT — see `LICENSE`.
