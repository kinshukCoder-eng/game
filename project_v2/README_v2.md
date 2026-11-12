# Neon Drifter — v2

This is the working copy. The original game remains in the parent directory;
none of its source or assets were replaced. Use port **5175** for this version.

## Start

From `project_v2/`, run:

```powershell
npm run dev -- --host 127.0.0.1 --port 5175 --strictPort
```

Dependencies currently resolve from the parent project's `node_modules`.
For a standalone checkout, run `npm ci` inside this copy first.

## Play

Choose a map and ship, then press **Start Run** for the Endless flight.
Map and ship selections are saved locally. No mode selector or map-change
control appears in the pause menu.

- Steer: **A/D** or **left/right arrows**. There is no lane snapping.
- Pause/resume: **Space** or **Escape**, or the pause button.
- Endless: dodge hazards and buildings, collect boost rings and earn near misses.

Vector Racer is available under Garage → Racers. It uses smooth continuous
steering and twin amber drives. Its control feel follows Sci-Fi Racer's documented
mechanics; its numerical tuning and model are original local implementations.

Endless keeps the existing unrestricted layouts. Seven maps remain selectable;
the removed open-field map variants and structured modes are not part of this
build.

## Verify

```powershell
npm run check
npm run build
npm run lint
```

The checks cover models, assets, map boundaries, streaming/collision agreement,
steering, persistence and original-file hashes. The check runner stops on the
first failure. The original hash manifest must never be regenerated merely to
hide a changed fallback file.

Task checkpoints and browser evidence are in `../checkpoints_v2/`. Progress,
decisions and the final session report are in `../TASKS_v2.md`.
