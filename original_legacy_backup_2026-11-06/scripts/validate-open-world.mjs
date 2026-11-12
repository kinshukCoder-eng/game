import assert from 'node:assert/strict';
import { getOpenWorldObjects, isOpenWorldMap } from '../src/maps/openWorld.js';
import { hitsOpenStructure } from '../src/maps/openWorldCollision.js';

const maps = ['sci-fi-racer', 'sunset-megastructure', 'glacier-expanse'];
const centers = [-1000, -768, -511.99, -97, -32, -0.01, 0, 31.99, 32, 175, 512, 999.99, 1000];
const sorted = items => [...items].sort((a, b) => a.id.localeCompare(b.id));
const intersecting = (items, x, from, to, halfWidth) => items.filter(item => (
  item.x + item.width / 2 >= x - halfWidth && item.x - item.width / 2 <= x + halfWidth
  && item.forward + item.depth / 2 >= Math.min(from, to)
  && item.forward - item.depth / 2 <= Math.max(from, to)
));
let objectCount = 0, queries = 0, sweepCount = 0;

for (const map of maps) {
  assert.ok(isOpenWorldMap(map), `${map}: must be recognized as an open map`);
  const rendered = getOpenWorldObjects(map, 0, 0, 2200, 1250);
  assert.ok(rendered.length > 100, `${map}: populated world`);
  assert.equal(new Set(rendered.map(item => item.id)).size, rendered.length, `${map}: unique instance IDs`);
  assert.deepEqual(rendered, getOpenWorldObjects(map, 0, 0, 2200, 1250), `${map}: deterministic repeated query`);
  assert.deepEqual(rendered, getOpenWorldObjects(map, 0, 2200, 0, 1250), `${map}: reversed distance bounds`);

  for (const item of rendered) {
    for (const key of ['x', 'forward', 'y', 'width', 'height', 'depth']) {
      assert.ok(Number.isFinite(item[key]), `${item.id}: finite ${key}`);
    }
    for (const key of ['width', 'height', 'depth']) assert.ok(item[key] > 0, `${item.id}: positive ${key}`);
    assert.ok(item.forward - item.depth / 2 >= 100, `${item.id}: 100-unit launch clearing`);
    assert.equal(typeof item.solid, 'boolean', `${item.id}: explicit collision intent`);
    objectCount++;
  }
  assert.deepEqual(getOpenWorldObjects(map, 0, -100, 99.99, 1100), [], `${map}: launch area stays clear across the field`);

  // A tight collision query must return exactly the geometry seen by the broad
  // renderer query, including objects whose centres lie outside its bounds.
  for (const x of centers) for (const distance of [100, 155.99, 156, 400, 1024, 1800]) {
    const halfWidth = 0.7, from = distance - 1, to = distance + 1;
    const narrow = getOpenWorldObjects(map, x, from, to, halfWidth);
    assert.deepEqual(sorted(narrow), sorted(intersecting(rendered, x, from, to, halfWidth)), `${map}: narrow query at ${x}, ${distance}`);
    queries++;
  }

  // Probe actual box faces rather than only cell centres: these are where
  // streaming padding mistakes otherwise make visible buildings non-collidable.
  for (const item of rendered.filter(item => Math.abs(item.x) < 1000).filter((_, i) => i % 29 === 0)) {
    const x = item.x + item.width / 2 - 0.001;
    const narrow = getOpenWorldObjects(map, x, item.forward - 0.01, item.forward + 0.01, 0.01);
    assert.ok(narrow.some(candidate => candidate.id === item.id), `${item.id}: face retained by narrow query`);
    queries++;
  }

  // Compare broad and tightly streamed collision candidates along long and
  // diagonal movement paths (including a boost-sized forward step).
  for (const x of centers) for (const [dx, dz] of [[0, 180], [70, 0], [-80, 110], [60, 240]]) {
    const z = 600, toX = x + dx, toZ = z + dz;
    const narrow = getOpenWorldObjects(map, (x + toX) / 2, z - 20, toZ + 20, Math.abs(dx) / 2 + 24);
    const hits = items => items.filter(item => hitsOpenStructure(item, x, toX, z, toZ)).map(item => item.id).sort();
    assert.deepEqual(hits(narrow), hits(rendered), `${map}: swept render/collision consistency at ${x}, delta ${dx}/${dz}`);
    sweepCount++;
  }

  const lintel = rendered.find(item => item.kind === 'arch-lintel' && Math.abs(item.x) < 500);
  assert.ok(lintel, `${map}: fly-through arch exists`);
  const archId = lintel.id.slice(0, lintel.id.lastIndexOf('/'));
  const posts = rendered.filter(item => item.kind === 'arch-post' && item.id.startsWith(`${archId}/`));
  assert.equal(posts.length, 2, `${map}: complete arch supports`);
  for (const item of [...posts, lintel]) {
    assert.equal(hitsOpenStructure(item, lintel.x, lintel.x, lintel.forward - 20, lintel.forward + 20), false,
      `${map}: clear flight beneath arch opening`);
  }
  for (const post of posts) assert.equal(hitsOpenStructure(post, post.x, post.x, post.forward - 20, post.forward + 20), true,
    `${map}: arch posts remain solid`);
  for (const terrace of rendered.filter(item => item.kind === 'terrace').slice(0, 40)) {
    assert.equal(hitsOpenStructure(terrace, terrace.x, terrace.x, terrace.forward - 20, terrace.forward + 20), false,
      `${map}: decorative terrace does not cause crashes`);
  }
}

// Explicit geometric cases provide a collision oracle independent of the
// procedural generator. The ship's footprint expands this box to x +/-2.65,
// distance 196..204, and its flight band intersects the upright tower.
const tower = { solid: true, x: 0, forward: 200, y: 8.9, width: 4, height: 20, depth: 6 };
assert.equal(hitsOpenStructure(tower, 0, 0, 100, 300), true, 'fast forward sweep must not tunnel');
assert.equal(hitsOpenStructure(tower, -20, 20, 200, 200), true, 'lateral sweep must not tunnel');
assert.equal(hitsOpenStructure(tower, 20, -20, 200, 200), true, 'reverse lateral sweep');
assert.equal(hitsOpenStructure(tower, -10, 10, 190, 210), true, 'diagonal path crosses tower');
assert.equal(hitsOpenStructure(tower, -10, 10, 220, 200), false, 'diagonal near miss despite overlapping path bounding box');
assert.equal(hitsOpenStructure(tower, 2.651, 2.651, 100, 300), false, 'just outside lateral footprint');
assert.equal(hitsOpenStructure(tower, 0, 0, 200, 200), true, 'stationary overlap');
assert.equal(hitsOpenStructure(tower, 10, 10, 200, 200), false, 'stationary separation');
assert.equal(hitsOpenStructure({ ...tower, solid: false }, 0, 0, 100, 300), false, 'decorative geometry ignored');
assert.equal(hitsOpenStructure({ ...tower, y: 10, height: 2 }, 0, 0, 100, 300), false, 'overhead lintel ignored');
assert.equal(hitsOpenStructure({ ...tower, y: -0.8, height: 0.5 }, 0, 0, 100, 300), false, 'low terrace ignored');
assert.equal(isOpenWorldMap('original-map'), false, 'existing maps keep their original course path');

console.log(`Validated ${maps.length} open worlds: ${objectCount} finite objects, ${queries} boundary queries, ${sweepCount} streaming/collision sweeps, launch clearing, arch passages and collision edge cases.`);
