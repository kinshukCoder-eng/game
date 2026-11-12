# Reference fleet verification

Verified on 2026-11-05 in the local browser at http://127.0.0.1:5174/.

- Production build: passed.
- `npm run check:ships`: 18 reference models, 7 original registry entries and 18 local image assets passed. All normalized bounds are centered; all geometry is finite, with no degenerate triangles. Models use 12–54 merged draw calls and 332–46,716 triangles.
- Focused lint on the new ship modules, validation script and App: passed without warnings. Full-project lint also exits successfully, with existing React purity/ref/camera warnings in GameScene.
- All 18 reference thumbnails rendered; DOM inspection found no broken images and no horizontal overflow at 1280 × 800.
- Garage inspected at desktop 1280 × 800 and mobile 390 × 844. Mobile ship selection returns to the preview.
- Category filtering, search with a typed space (`star destroyer`), selection, saved selection after reload, front/side/top/perspective controls and supplied-reference view worked.
- Carrier and Q-ship launched in the game. Pause and resume worked; the Q-ship remained clear of the floor. Neutral lighting preserves hull colors and the Q-ship's orange inner machinery remains visible in flight.
- Browser error log was empty after the final reload and model rendering. The runtime reports a Three.Clock deprecation warning from the existing rendering stack.
- Original-fleet category still contains all 7 original entries.

Visual evidence: `fleet-hangar.png`.

These are procedural 3D reconstructions of the supplied views. This verification establishes functioning geometry and integration, not exact equivalence to original production models. Hidden surfaces and some identities are inferred; all ships use a common arcade scale and collision behavior.
