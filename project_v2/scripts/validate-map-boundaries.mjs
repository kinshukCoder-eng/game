import assert from 'node:assert/strict';
import * as THREE from 'three';
import { MAPS, getMap } from '../src/maps/catalog.js';
import { isOpenWorldMap } from '../src/maps/openWorld.js';
import { getMapObstacleTypes, getObstacleModel } from '../src/obstacles/models.js';
import { simulationDelta, smoothing, hazardCenterLimit, hazardMotionRadius, obstacleX, sweptObstacleHit, clearedNearMiss, PLAYER_LIMIT } from '../src/maps/coursePhysics.js';

assert.equal(getMap('missing-map').id, 'original-map');
assert.equal(new Set(MAPS.map(map => map.id)).size, 7);
assert.equal(PLAYER_LIMIT, 23);
assert.equal(clearedNearMiss(0, 0, 4, 4, 1.5, 3.5, 8, 4.7, 5.25), false, 'A collision cannot earn a near-miss bonus');
assert.equal(clearedNearMiss(0, 0, 4, 4, 13, 14, 8, 4.7, 5.25), false, 'Overlapping wings remain ineligible after passing');
assert.equal(clearedNearMiss(0, 0, 5.3, 5.3, 13, 14, 8, 4.7, 5.25), true, 'Safe rear-plane clearance awards the bonus');
assert.equal(clearedNearMiss(0, 0, 5.3, 5.3, 14, 15, 8, 4.7, 5.25), false, 'The same obstacle cannot award twice');
let samples = 0;
for (const map of MAPS) for (const type of getMapObstacleTypes(map.id)) {
  const model = getObstacleModel(map.id, type).clone();
  const beam = model.getObjectByName('laser-beam');
  for (const angle of [-0.19, 0, 0.19]) {
    if (beam) beam.rotation.z = angle;
    const bounds = new THREE.Box3().setFromObject(model);
    const limit = hazardCenterLimit(type);
    if (!isOpenWorldMap(map.id)) {
      assert.ok(bounds.max.x + limit <= 24.0001, `${map.id}/${type}: positive rail clearance`);
      assert.ok(bounds.min.x - limit >= -24.0001, `${map.id}/${type}: negative rail clearance`);
    }
    if (type === 'laser' || type === 'moving_block') {
      const obs = { type, x: 0, timeOffset: 0, motionRadius: hazardMotionRadius(type, isOpenWorldMap(map.id)), motionCenter: 0 };
      for (let frame = 0; frame < 240; frame++) {
        const x = obstacleX(obs, frame / 60);
        if (!isOpenWorldMap(map.id)) assert.ok(x + bounds.max.x <= 24.0001 && x + bounds.min.x >= -24.0001, 'Animated geometry must stay inside rails');
        samples++;
      }
    }
  }
}

for (const input of [-1, NaN, Infinity]) assert.equal(simulationDelta(input), 0);
assert.equal(simulationDelta(30, true), 0, 'Hidden tab must not advance');
assert.equal(simulationDelta(30), 0.05, 'Resume spike must not teleport');
assert.equal(simulationDelta(1 / 60), 1 / 60);
for (const rawDelta of [1 / 240, 1 / 60, 1 / 20, 10]) {
  let speed = 120, distance = 0;
  for (let i = 0; i < 120; i++) {
    const delta = simulationDelta(rawDelta);
    speed += (250 - speed) * smoothing(8, delta);
    assert.ok(speed >= 120 && speed <= 250, 'Boost speed cannot overshoot after a stall');
    distance += speed * delta;
  }
  assert.ok(Number.isFinite(distance));
}
assert.ok(sweptObstacleHit(0, 0, 0, 0, -30, 30, 8, 2, 0.8), 'Fast thin-gate collision');
assert.ok(sweptObstacleHit(-10, 10, 0, 0, 8, 8, 8, 2, 1), 'Lateral crossing must collide');
assert.ok(sweptObstacleHit(0, 0, -10, 10, 8, 8, 8, 2, 1), 'Moving hazard crossing must collide');
assert.ok(!sweptObstacleHit(5, 5, 0, 0, -30, 30, 8, 2, 1), 'Clear pass must not collide');
assert.ok(!sweptObstacleHit(-10, 0, 0, 0, 8, 28, 8, 2, 1), 'Diagonal path leaving depth before entering width is clear');
console.log(`Map boundaries passed: all ${MAPS.length} map registries, ${samples} animated rail samples, frame stalls, boost stability and swept collision cases.`);
