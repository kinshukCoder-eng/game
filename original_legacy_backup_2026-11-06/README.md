# Neon Drifter

Neon Drifter is a browser based, single player 3D endless runner built with React, Three.js, and React Three Fiber.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Use **A / D** or the **left / right arrow keys** to steer. Press **Space** to pause or resume. On touch screens, hold the on-screen steering buttons.

## Gameplay

Dodge the moving blocks, pillars, laser gates, and walls for as long as possible. Green boost pickups temporarily raise your speed. Your score is based on distance traveled, and the best score and selected ship are saved in this browser.

## Maps

Open **Maps** from the main menu to preview and choose one of seven 3D environments. Your selection is saved in this browser. Map selection is available from the main menu only. During a run, the pause menu offers **Resume** and **Quit to Menu**.

- **Neon City** â€” the original cyberpunk city and luminous grid.
- **Canyon Run** â€” daylight sandstone formations and a desert highway.
- **Alpine Pass** â€” snow-covered peaks and pine forests.
- **Orbital Ring** â€” a space route with a planet and station structures.
- **Crystal Caverns** â€” rock chambers and luminous mineral formations.
- **Voxel Frontier** â€” a colorful world built from block-shaped terrain and trees.

The realistic environments use natural colors, softer lighting, and restrained post-processing; all seven maps are rendered in 3D. Scenery changes while track width, steering, hazards, and scoring remain consistent.

## Ships

The garage offers **25 playable ships: 18 reference-based ships and 7 upgraded original ships**. The reference fleet covers the individual ships and distinct silhouettes in the 14 supplied images, including the collage. Search by name or filter by Fighters, Capital ships, Exotic vessels, or Original fleet. Selecting a craft equips it, and **Launch** starts a run with that ship. The selection is saved in your browser.

Every ship has a thumbnail rendered from its actual model and a live 3D preview. Drag to orbit and scroll to zoom. The **Perspective**, **Front**, **Side**, and **Top** controls reset the inspection angle; **Rotate** toggles the turntable. The reference fleet also has a **Reference** control to show the supplied image. All 25 previews, generated thumbnails, and playable ships share the same geometry, including the UFO and the rest of the original fleet.

The 18 reference ships are reconstructed 3D models based on the visible silhouettes, colors, and features in the supplied images, not exact source models. Hidden surfaces are inferred. All ships are normalized for the arcade course rather than using fictional real-world scale; every craft retains the same steering, collision rules, and boost behavior.

| Supplied image | Added ships |
| --- | --- |
| 01 â€” collage | Dark Aster, Sanctuary, Silver ark, Carrier 64, Stacked-ring vessel, Dark needle; Q-ship also uses image 07 |
| 02 | Ravager fighter |
| 03 / 05 | Helicarrier |
| 04 | Quinjet |
| 06 | Milano |
| 07 | Q-ship |
| 08 | Golden ark |
| 09 | Ring cruiser |
| 10 | Nova starblaster |
| 11 | Star Destroyer |
| 12 | Spire voyager |
| 13 | Kree shuttle |
| 14 | X-wing |

Some reference-ship names are descriptive where the supplied view does not establish an identity.

The **Original fleet** retains its seven saved-selection IDs, with distinct upgraded hulls, cockpits, armor, engines, and surface details:

| Original ship | Design |
| --- | --- |
| Stealth | Dark needle interceptor with swept wings and cyan ion drives |
| Starcruiser | Armored command cruiser with a layered bridge and engine pods |
| UFO | Domed saucer with concentric hull bands, cyan rim lights, and a ventral drive |
| Vanguard | Angular frontline fighter with dark armor and red accents |
| Sentinel | Broad heavy guardian with silver armor and amber accents |
| Phoenix | Orange and white striker with swept, feathered wings |
| Galaxy | Blue, gold, and silver explorer with twin booms |

## Validate ships

```sh
npm run check:ships
```

This builds all 25 models without a browser, checks finite geometry and valid indices/materials, verifies centered bounds and a normalized longest dimension of 10, rejects meshes containing only degenerate triangles, and checks that registered local image assets exist. It also checks registry uniqueness, preservation of original saved-selection IDs, and distinct original hull geometry independent of materials. Each model's draw calls and triangle count are reported, with budgets below 100 draws and 100,000 triangles. Actual thumbnail rendering, visual fidelity, and flight behavior still require a browser playtest.

## Build

```sh
npm run build
npm run preview
```

## Map-themed obstacles

All seven hazard/pickup types use map-specific models: neon energy cages, amber traffic equipment, sandstone rubble, snow-capped ice, orbital cargo and security gates, mineral formations, or voxel timber/earth blocks. Green forward arrows identify boost pads in every world. Moving hazards retain their sweep timing, and obstacle collision widths and scoring are unchanged.
