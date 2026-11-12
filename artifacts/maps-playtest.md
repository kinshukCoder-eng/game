# Map selection playtest

Verified 2026-11-05 against the local Vite preview.

- All six maps render distinct actual 3D previews: Neon City, Canyon Run, Alpine Pass, Orbital Ring, Crystal Caverns, Voxel Frontier.
- Daylight maps use natural materials, atmospheric fog, textured stone, clustered clouds and restrained effects. Alpine has ridged peaks, snowcaps and layered pine foliage.
- Launched Voxel Frontier and switched to Orbital Ring and Canyon Run during the same run. Steering and score progression continued.
- Pause -> Change Map -> select Orbital Ring -> Back to pause retained SCORE 000008 exactly. Returning through the primary Resume on Canyon Run action also preserved progress.
- Canyon Run remained selected after reload and reopened as the active map in the chooser.
- At 390 x 844, all six selection cards are reachable in a two-column layout with no horizontal document overflow. Launch, touch-control visibility and on-screen pause work.
- Updated natural environment shaders render without browser errors.
- Production build and focused lint for src/maps and src/App.jsx pass. Vite still reports the existing large-bundle advisory.
- Deterministic geometry checks found finite vertices and clear track bounds for every scenery instance (orbital rings have an open center). Canyon uses 286 instances in 3 batches; alpine uses 660 in 5 batches. The busiest scenery is under 58,000 triangles, excluding shared road and sky.

Map changes preserve ship geometry, original flight scale, softened flight materials, steering/collision rules, and scoring. All environments are procedural 3D; the Realistic category denotes natural landscape styling.
