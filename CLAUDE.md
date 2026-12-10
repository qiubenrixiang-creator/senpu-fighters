# 旋風ファイターズ — notes for Claude

Original retro 2D fighting game for iPhone (landscape). Static site, no build step, no dependencies.
Published on GitHub Pages from the `main` branch root. Also mirrored as a claude.ai artifact
(slug d1bdb37e-8d28-4f6c-b74d-1757632b2336; publish index.html, style.css, game.js with publish_files)
— only that version has online play (room capability, declared as `{room:{}}`).

## Rules
- Characters, stages, music and SE must stay original (no recreation of existing games' names, characters, art or music).
- The user speaks Japanese; UI text is Japanese.
- Every release: `node tools/bump.js X.Y.Z "note"` (updates `?v=` in index.html + CHANGELOG), then commit and push.
- Never put temporary test hooks on the same line as real code; `node tools/check.js` must pass before release (v1.4.0 shipped without the game loop because a hook line was deleted).
- Test locally with `node tools/serve.js` (http://localhost:5173/), at a phone-landscape viewport such as 844x390.

## Code map (game.js, one block-scoped script)
Sections marked `/* ---------- name ---------- */`:
settings (CFG, saved to localStorage 'senpu.cfg') · moves & fighters (CH: each fighter's look, moves mv{s,f,d,x}, voice pitch vp) ·
drawing a fighter (skeletal poses PO) · stages (paint, stageFx) · audio (SFX, kiai, SONGS step sequencer, music()) ·
game state (newMatch/resetRound, hit, startSp) · command input · CPU (ai) · input (keyboard, virtual stick, press) ·
loop (fightStep, deterministic — no Math.random in game logic, required for online lockstep) · render · screens · online versus (NET, lockstep over room presence).

## Plans
- 8 fighters (indexes 0-7); stage index = opponent index. Arcade ladder = 5 random opponents.
- Online play on GitHub Pages would need a different transport than the claude.ai room capability.
