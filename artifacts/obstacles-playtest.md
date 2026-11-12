# Map-themed obstacle verification

2026-11-05

- All seven maps have models for pillar, block, moving block, side barrier, wall, sweep gate, and boost: 49 combinations total.
- Reviewed all models in the local obstacle contact sheet. Each map uses its environment's materials and forms; boost pickups retain green directional arrows.
- Automated checks validate finite geometry, bounded draw counts, shared cached models, and model widths/depths against the existing collision envelopes.
- Production build and focused lint passed. The existing Vite bundle-size advisory remains.
- Live Neon City run collected a boost (899 KPH) and reached the normal collision/game-over flow.
- Pause navigation now has Resume and Quit to Menu only. Map selection is available from the main menu; the earlier pause-switch flow recorded in maps-playtest.md is superseded.

Follow-up verification:

- Original Map now uses the original neon obstacle set: red pillar, cyan wireframe block, orange moving block, pink side barrier, yellow wireframe wall, and green boost pad.
- The reference obstacle uses ONE dark central mast, occluding a broad red crossbar that rises about 11 degrees toward the right. The former two-end-post interpretation was incorrect and is superseded. All seven maps share this corrected model; spawning, lateral movement and collision remain active. Geometry validation and production build passed. `central-post-reference-match.png` compares the supplied image against the actual obstacle and map renderer in a paused development preview; the camera is framed for comparison.
- Validation allows that intentional shared gate silhouette while still requiring every other map/type pair to have a distinct shape.

Run `npm run check:obstacles` for the geometry checks. The development-only contact sheet is at `/artifacts/obstacle-review.html` while Vite is running; it is not part of the game navigation or production bundle.

The beam now rocks smoothly between left and right tilt (about +/-11 degrees), passing through horizontal twice per roughly four-second cycle. The mast stays upright. Animation uses the game clock and each obstacle's phase, and freezes during pause/game over. The static model and paused zero-time comparison start level.

Map-theme update: Original Map retains the red beam and dark mast. Neon City uses amber light strips and metal; Canyon Run uses a sand-colored mining barrier with dark hazard stripes; Alpine Pass uses a snow-capped mast and red/white crossbar; Orbital Ring uses titanium and blue energy; Crystal Caverns uses violet crystal inlays and shards; Voxel Frontier uses wood and green block segments. All retain the single central mast and named animated crossbar. Decorations move with the beam. All 49 map/type combinations pass the distinct-model checks; all seven beam variants stay within the collision width and ground-clearance bounds at both tilt extremes and level. Contact sheet: `beam-themes.html`.
