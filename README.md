# Emberwick Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/bowxxx/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/bowxxx/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Bounty: [Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point-and-click adventure in the browser: one storm, one dark
lighthouse, one ship feeling for the rocks, and Mara — the keeper's apprentice
in the yellow oilskin coat — to bring the light back.

## The story

The lamp of Emberwick has gone out on the worst night of the year. Bram, the
old keeper, is chair-bound with a sprained ankle and has lost his spectacles
somewhere on the jetty. A tall ship is drifting toward the wrecking rocks.
Mara must earn Bram's trust, open the store shed, fetch lamp oil and the crank
handle, then light the great lens and turn its beam across the black sea —
Bram's order, always: **oil, flame, turning**.

Four painted scenes are connected: the storm jetty (with Pip the gull), the
keeper's cottage, the store shed, and the lamp room itself. Bram remembers
what you did for him and answers differently afterwards; every scene rewards
re-reading, from the tide bell to the jar in the shed labelled DO NOT.

## The puzzle chain

1. Search the bench for Bram's spectacles and the fish crates for an empty oil can.
2. Return the spectacles — Bram trusts you with the brass shed key and his matches.
3. Unlock the store shed, fill the oil can at the barrel, take the crank handle from the toolbox.
4. Climb to the lamp room: pour the oil into the reservoir, strike a match at the wick, fit the crank.
5. Turn the crank so the beam sweeps — and watch the ship turn away from the rocks at dawn.

## How to play

- **Click** the ground to walk there; **click a glowing hotspot** to walk to it and use it.
- **Click an inventory object**, then click a hotspot to use it there (number keys 1–9 also pick objects).
- **Arrow keys / A / D** walk, **H** hides the hotspot labels, **Esc** puts an object down, **R** restarts.
- Sound is procedural WebAudio (storm, bell, gull, match-strike) and starts after your first click.

Everything is drawn with canvas code — no image files, no libraries, no
network requests. Serve `game/` with any static server and open `index.html`.

## Layout

- `game/index.html` + `game/style.css` — the page frame.
- `game/src/art.js` — every painted scene, character and marker.
- `game/src/scenes.js` — the four rooms and their hotspots.
- `game/src/puzzles.js` — the story's chain of cause and effect.
- `game/src/dialogue.js` — every spoken line, including Bram's memory.
- `game/src/inventory.js` — carried objects, icons and the inventory strip.
- `game/src/input.js` — mouse and keyboard, walking to clicked hotspots.
- `game/src/audio.js` — procedural storm, bell and match-strike sound.
- `game/src/main.js` — boot, frame loop and deterministic screenshot scenes.
- `main.ts` — copies `game/` and `screenshots/` out and writes `dossier.json`.

## License

MIT — see `LICENSE`.
