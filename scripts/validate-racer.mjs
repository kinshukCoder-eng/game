import assert from 'node:assert/strict';
import { createShipMotion, getShipHandling, stepShipMotion } from '../src/ships/handling.js';
import { getShipModel } from '../src/ships/models.js';
import { getFlightScale } from '../src/ships/flightView.js';
import { hitsOpenStructure } from '../src/maps/openWorldCollision.js';
import { sweptObstacleHit, TRACK_WIDTH } from '../src/maps/coursePhysics.js';

const shipId = 'vector-racer';
const profile = getShipHandling(shipId);
const close = (a, b, tolerance = 1e-7) => assert.ok(Math.abs(a - b) < tolerance, `${a} differs from ${b}`);
function run(fps, segments, options = {}) {
  let state = createShipMotion(shipId);
  for (const [seconds, input] of segments) {
    for (let frame = 0; frame < seconds * fps; frame++) state = stepShipMotion(state, input, 1 / fps, { shipId, openField: true, ...options });
  }
  return state;
}
const sequence = [[1, { right: true }], [1, {}], [1, { left: true }], [1, {}]];
const at30 = run(30, sequence), at60 = run(60, sequence), at144 = run(144, sequence);
for (const value of [at60, at144]) {
  close(value.x, at30.x); close(value.velocityX, at30.velocityX); close(value.speed, at30.speed);
}
const accelerate = stepShipMotion(createShipMotion(shipId), { right: true }, 1 / 60, { shipId, openField: true });
assert.ok(accelerate.velocityX > 0 && accelerate.velocityX < profile.steeringSpeed);
const release = run(60, [[1, { right: true }], [1, {}]]);
assert.ok(Math.abs(release.velocityX) < 0.001, 'Release must brake promptly');
const reverse = run(60, [[1, { right: true }], [1, { left: true }]]);
assert.ok(reverse.velocityX < -41.9, 'Direction reversal must not get stuck');
const cancel = run(60, [[1, { right: true, left: true }]]);
close(cancel.x, 0); close(cancel.velocityX, 0);
const bounded = run(60, [[20, { right: true }]], { openField: false });
close(bounded.x + profile.collider.halfWidth, TRACK_WIDTH / 2 - 1);
close(bounded.velocityX, 0);
const exitBoundary = stepShipMotion(bounded, { left: true }, 1 / 60, { shipId });
assert.ok(exitBoundary.x < bounded.x, 'Ship must steer away from a rail immediately');
assert.ok(run(60, [[20, { right: true }]]).x > 500, 'Open maps must not impose road limits');

const boosted = run(60, [[2.5, {}]], { boosting: true });
assert.ok(boosted.speed > 249.9 && boosted.speed <= 250);
let decelerating = boosted;
for (let i = 0; i < 600; i++) decelerating = stepShipMotion(decelerating, {}, 1 / 60, { shipId });
close(decelerating.speed, 120);
for (const fps of [30, 144]) close(run(fps, [[2.5, {}]], { boosting: true }).speed, boosted.speed);
for (const options of [{ paused: true }, { hidden: true }]) {
  assert.deepEqual(stepShipMotion(accelerate, { right: true }, 100, { shipId, ...options }), accelerate);
}
for (const badDelta of [-1, NaN, Infinity]) assert.deepEqual(stepShipMotion(accelerate, {}, badDelta, { shipId }), accelerate);
assert.deepEqual(stepShipMotion(accelerate, { right: true }, 10, { shipId }), stepShipMotion(accelerate, { right: true }, .05, { shipId }));

const dimensions = getShipModel(shipId).userData.size.map(n => n * getFlightScale());
assert.ok(profile.collider.halfWidth * 2 >= dimensions[0] - 1e-6, 'Collider must cover the racer wings');
assert.ok(profile.collider.halfDepth * 2 >= dimensions[2] - 1e-6, 'Collider must cover nose and drives');
const structure = { solid: true, x: 4, forward: 10, width: 2, depth: 2, y: 1, height: 4 };
assert.ok(hitsOpenStructure(structure, 1, 1, 0, 20, profile.collider), 'Wing edge swept through a wall must collide');
assert.equal(hitsOpenStructure(structure, 0, 0, 0, 20, profile.collider), false, 'Clear corridor must remain traversable');
assert.equal(hitsOpenStructure({ ...structure, y: 20 }, 1, 1, 0, 20, profile.collider), false, 'Overhead structure is clear');
assert.ok(sweptObstacleHit(0, 0, 0, 0, -20, 20, 8, 2 + profile.collider.halfWidth, .8 + profile.collider.halfDepth), 'Boost must not tunnel through a beam');

// A legacy ship still has instantaneous 35-unit steering and its original clamp.
const legacy = stepShipMotion(createShipMotion('x-wing'), { right: true }, .05, { shipId: 'x-wing' });
close(legacy.x, 1.75); close(legacy.velocityX, 35); close(legacy.speed, 120);
console.log('Vector Racer passed: 30/60/144 FPS steering, reversal/release, boost, pause/stall, road/open limits, geometry collider and swept impacts.');
