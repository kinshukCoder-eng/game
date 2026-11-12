# Open-field maps

2026-11-05

Reference inspected live: https://gamebol.com/sci-fi-racer (embedded playable game).
The visible course is a pale cream/olive open city, with tall plain monoliths,
rectangular arches, low terraces, directional shadows and distance haze. It has
no marked road lanes or roadside rails. The new Sci-Fi Racer course recreates
those visible features with locally generated geometry; its procedural seed and
building placement are not the original game's level data.

Added Sci-Fi Racer, Sunset Megastructure and Glacier Expanse to the saved map
selector. The original seven courses retain their road bounds and themes.
New courses stream a two-dimensional field around the player, without a fixed
lateral steering boundary. Their camera follows lateral movement one-to-one.
Their structure renderer and swept collision checks share deterministic world
boxes; overhead arch lintels and low decorative terraces are passable at flight
height. Map-themed boost rings and animated central-mast barriers remain active.

Verified the reference preview and live course in the browser. Held steering
reached x=46.24, beyond the legacy limit of 23, and building impact reached the
normal game-over flow. Screenshot: open-field-flight.png.

`npm run check:worlds` exercises deterministic streaming at positive and negative
lateral positions, render/collision boundary agreement, launch clearance,
fast forward/lateral collision sweeps, diagonal near misses, and arch openings.
`npm run check:obstacles` covers 55 supported map/type combinations. Open-field
cities use collidable native structures plus the laser and boost model types.
