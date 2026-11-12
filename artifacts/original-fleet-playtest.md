# Original fleet upgrade verification

Verified 2026-11-05 against the refreshed local game at http://127.0.0.1:5174/.

- All seven original ships now use dedicated upgraded geometry for their thumbnails, live garage previews, and playable models. The blank UFO card and repeated concept-art pictures are replaced by actual model renders.
- Every original card loaded its model image. Each of Stealth, Starcruiser, UFO, Vanguard, Sentinel, Phoenix, and Galaxy was selected and its live preview displayed.
- Original selection survived reload. The original category contains seven ships; the complete catalog contains 25.
- UFO and Galaxy were visually verified in flight using their upgraded hulls. Galaxy pause and return-to-menu controls passed.
- Gallery checked at narrow and desktop widths; no horizontal overflow at 1280 pixels.
- Browser application error log was empty after restarting the interrupted development server and loading the current build.
- `npm run check:ships` passed for all 25 models. The original models have distinct geometry fingerprints, no degenerate triangles, 15–28 merged draw calls and 5,928–17,172 triangles.
- Production build and focused lint passed. Full-project lint retains warnings about existing imperative camera/ref updates and randomized scenery in GameScene.
- Steering bank now uses a separate previous-position ref so React position updates cannot suppress the tilt animation.

Screenshot: `original-fleet.png`.
