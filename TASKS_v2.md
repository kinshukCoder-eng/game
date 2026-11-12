# Owner-away work checklist

Read this file first each session, continue from the first unchecked task, and
never redo finished work. The owner is away; decide ambiguities and log them.

## Rules (hard)

- Never overwrite original files. Duplicate maps, scripts and assets with `_v2`
  or `_copy` before modifying. All fixes/features belong exclusively to copies.
- If within 10% of the maximum token/context limit, or unable to complete a step
  fully, stop immediately. Log `[SYSTEM PAUSE]: Token limit approaching. Saving state.`
  Do not truncate code.
- Test map boundaries, loading, physics colliders and game loops. Save after
  every green task so a crash cannot lose more than one task.
- Commit/save every green task with a clear change message.
- After each green task is saved, start the next unchecked task automatically.
  Do not wait for another user message between tasks.
- Do not ask questions. Log choices with timestamps.
- Stop when all tasks are checked. Write the Session Report only at completion
  or a forced stop, and do not start new work after writing it.

## Tasks (in order)

- [x] 0. Safe Backup & Versioning — duplicate map, ship and game-state scripts;
  ensure the game runs from the copies before proceeding.
- [x] 1. Map Debugging and Fixes — fix map routing, collision, loading/rendering;
  test boundaries.
- [x] 2. New Ship Integration — reference https://gamebol.com/sci-fi-racer;
  add a ship class with smooth handling, input, collider and visual model.
- [x] 3. Race Mode — laps, checkpoints, timer, win/loss; test full race loop.
- [x] 4. Shoot Mode — projectiles, cooldown, hits, health, destruction; test loop.
- [x] 5. Mode Toggling — select Race/Shoot through the menu/state manager.
- [x] 6. Final Quality Review — search all new features for bugs, glitches,
  formatting errors, console errors and regressions; fix and retest them.
- [x] 7. Session Report — complete the report below after final quality review.

## Decisions

- 2026-11-05 (Asia/Calcutta): Race uses three 1,200-unit laps with three ordered
  gates per lap and a 45-second limit. Structured modes reserve a fixed ±28-unit
  avenue in open fields using identical render/collision generation; Endless
  and map previews retain their existing unbounded building layouts.

- 2026-11-05 (Asia/Calcutta): Vector Racer matches the reference's documented
  automatic forward thrust, continuous arrow steering and boost-ring mechanics.
  Physics values are locally tuned because numerical reference values are not
  published. Original ships keep their existing handling and sizes.

- 2026-11-05 (Asia/Calcutta): Owner requested automatic progression and a final
  bug/glitch/formatting review. Added the review after feature tasks; moved the
  closing report to Task 7 so no implementation starts after the final report.
  This session resumes Task 2; the previous pause report is historical.

- 2026-11-05 (Asia/Calcutta): No checklist file was attached; this file persists
  the supplied instructions. The whole app will be duplicated into project_v2/
  so relative imports resolve only within the copy. Its dev server uses port
  5175; original port 5174 and root files remain the clean fallback.
- 2026-11-05 (Asia/Calcutta): No Git repository exists. Green-task saves will be
  numbered ZIP checkpoints of the v2 code/config plus this checklist. Assets
  are duplicated once into project_v2/public and remain unchanged thereafter.

## Log

- 2026-11-06 (Asia/Calcutta): Tasks 6 and 7 green. Final QA fixed and retested
  racer near-miss scoring on collision, narrow-screen camera framing, actual
  hull-sized structured-mode colliders, projectile height, touch reset on
  visibility changes, corrupt score handling, HUD overlap and landscape menu
  formatting. All 12 validation suites pass, production build passes, all ten
  maps run in Race mode, portrait/landscape touch controls pass, and no new
  browser console errors were recorded. Save: task-6-quality.zip.

- 2026-11-05 (Asia/Calcutta): Task 5 green. Added persistent Endless/Race/Shoot
  selector and fresh run-state manager. Browser verified saved selection after
  reload, Race launch from Maps, Shoot launch from Garage, Escape pause and
  Shoot→Endless→Race transitions with reset counters. Storage-failure and
  transition suites, focused lint, build and original guard passed.
  Save: task-5-modes.zip. Continuing automatically to final quality review.

- 2026-11-05 (Asia/Calcutta): Task 4 green. Added continuous fire, precise swept hits,
  drone waves, return fire, shields, invulnerability, explosions and terminal UI.
  Browser verified 12/12 victory with full shields, enemy-fire death, pause and
  restart. Pure victories match at 30/60/144 FPS; build passed. Review caught
  and fixed legacy hull footprint and projectile-height mismatches in structured
  modes; all 26 hulls pass full races with their actual steering/geometry.
  Save: task-4-shoot.zip; screenshots shoot-win.png and shoot-result.png.

- 2026-11-05 (Asia/Calcutta): Task 3 green. Added race simulation, gate visuals,
  lap/checkpoint/timer HUD, win/loss/restart and safe pause. Full browser race won
  with 9/9 gates in 18.4 seconds; missed-gate failure and restart also verified.
  Pure full-race suite passed at 30/60/144 FPS; course clearance tests and build
  passed. Browser reported no errors. Save: task-3-race.zip; evidence race-win.png.

- 2026-11-05 (Asia/Calcutta): Task 2 green. Added Vector Racer model, Racers
  garage category, smooth steering and explicit swept footprint collisions.
  Racer suite passed at 30/60/144 FPS with pause/boost/reversal/boundary cases;
  26-ship, map boundary, open-world and production build checks passed. Browser
  verified model, selection, launch, steering (x=24.24), pause and collision.
  No browser errors; all 64 original files unchanged. Save: task-2-racer.zip.

- 2026-11-05 (Asia/Calcutta): Resumed from Task 2 under the owner's automatic
  progression instruction. Tasks 0–1 remain checked and are not being redone.

- 2026-11-05 19:35 IST: [SYSTEM PAUSE]: Token limit approaching. Saving state.
  Tasks 0 and 1 are complete, tested and saved. No Task 2 changes have started.
  Resume from Task 2; do not repeat the backup or finished map work.

- 2026-11-05 19:32 IST: Task 1 green. V2 coursePhysics now shares safe frame
  timing, actual-width spawn/movement bounds and swept player/hazard collisions.
  Beam ends stay inside rails; hidden tabs and frame stalls no longer teleport.
  All 10 browser previews loaded without console errors. Boundary suite passed
  12,240 rail samples, stall/boost stability and collision cases; open-world,
  obstacle and production build checks passed. All 64 originals unchanged.
  Save: task-1-map-fixes.zip.

- 2026-11-05 19:28 IST: Task 0 green. Duplicated all 64 original source,
  script, asset and config files into project_v2/. Copied build, 25 ships,
  55 obstacle combinations and 3 open-world suites pass. Browser boot verified
  at http://127.0.0.1:5175/. Original hashes recorded. Save: task-0-backup.zip.

- 2026-11-05 (Asia/Calcutta): Started Task 0; inspected current entry point and
  confirmed no existing v2 copies or completed checklist tasks.

## Previous Session Report (2026-11-05 19:35 IST)

**Status:** Paused due to limits

**Completed Actions:**

- Task 0: duplicated the complete app into project_v2/ and verified its separate
  entry point at http://127.0.0.1:5175/. Recorded hashes for all 64 originals.
- Task 1: corrected obstacle rail bounds, stable frame timing and swept
  collisions in the copy. All 10 map previews loaded without browser errors.
- Passed production build, 25-ship validation, 55 obstacle combinations,
  12,240 rail samples and open-world streaming/collision checks.
- Saved task-0-backup.zip and task-1-map-fixes.zip in checkpoints_v2/.

**Modified Files (New Copies):**

- project_v2/ contains duplicated src/, scripts/, public/ and app configuration.
- project_v2/src/maps/coursePhysics.js (new shared physics helpers).
- project_v2/src/GameScene.jsx.
- project_v2/src/maps/MapEnvironment.jsx and OriginalMap.jsx.
- project_v2/src/obstacles/MapObstacle.jsx.
- project_v2/scripts/validate-map-boundaries.mjs and check-originals.mjs.
- TASKS_v2.md, AGENTS.md and checkpoints_v2/ are new workflow/save files.
- Original root game files remain unchanged; port 5174 is the fallback.

**Blockers and Unfinished Work:**

- Paused under the owner's context-limit rule; no implementation blocker found.
- First unchecked task: 2, new ship integration. Tasks 3–5 (Race, Shoot, mode
  toggling) have not started. Task 6 stays unchecked until the final report.
- Existing production bundle size advisory remains; the build succeeds.

**Things for the owner to do:**

1. Review the new project_v2 copies and try the map boundaries at port 5175.
2. Resume from Task 2 when ready. Read this file first and preserve both original
   files and completed task checkpoints. Start the copy, if needed, with
   `npm run dev -- --host 127.0.0.1 --port 5175 --strictPort` in project_v2/.
3. The new ship handling and Race/Shoot modes are still pending; do not treat
   this pause report as a completed feature delivery.

## Revision Report — 2026-11-06

**Status:** Completed

**Completed Actions:**

- Removed Race and Shoot from the active v2 app, mode state, UI and validation runner.
- Removed Sci-Fi Racer, Sunset Megastructure and Glacier Expanse from the v2 map catalog and selector.
- Deleted the unused Race/Shoot scenes, combat objects and mode validators from the v2 copy.
- Updated v2 documentation and verified the browser shows Endless-only play with seven maps.
- Passed `npm run check`, `npm run build`, `npm run lint` (warnings only), and original-file verification.

**Modified Files (New Copies):**

- `project_v2/src/App.jsx`, `src/game/modes.js`, `src/maps/catalog.js` and `README_v2.md`.
- Removed unused v2 Race/Shoot implementation and validator files.
- Original root game files remain unchanged and are still the fallback.

**Blockers and Unfinished Work:**

- None. The build retains only the existing bundle-size and React purity/immutability advisories.

## Session Report

**Status:** Completed

**Completed Actions:**

- Created the complete `project_v2/` fallback and kept the original game files
  unchanged. The copied game runs on port 5175; the original remains on 5174.
- Fixed map timing, routing, streaming, rail bounds and swept collision behavior
  across the ten maps.
- Added Vector Racer with a procedural twin-engine model, smooth handling, boost
  behavior and geometry-sized colliders.
- Added persistent Endless map and ship selection; pause menus contain no
  mode or map-change controls.
- Completed final quality review and fixed gameplay, camera, mobile input, HUD,
  storage and formatting regressions.

**Modified Files (New Copies):**

- `project_v2/` source, scripts, assets and configuration.
- `project_v2/README_v2.md`, `TASKS_v2.md`, `AGENTS.md` and `checkpoints_v2/`.
- Feature modules include the Endless runtime and its shared validation suites;
  removed Race/Shoot modules are not shipped in the active v2 copy.
- Original fallback verification remains green for all 64 recorded files.

**Blockers and Unfinished Work:**

- None. The build retains an advisory about the large JavaScript bundle; it does
  not fail the build or any validation suite.

**Things for the owner to do:**

1. Review and play the copied app at http://127.0.0.1:5175/.
2. Keep the original root files as the clean fallback and make future changes in
   `project_v2/` with a new checkpoint.
3. Use `npm run check`, `npm run build` and `npm run lint` from `project_v2/` for
   future regressions.
