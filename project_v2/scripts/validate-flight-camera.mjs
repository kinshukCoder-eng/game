import assert from 'node:assert/strict';
import { Euler, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { ALL_SHIPS } from '../src/ships/catalog.js';
import { getShipModel } from '../src/ships/models.js';
import { FLIGHT_CAMERA, getFlightScale, flightCameraLag, flightCameraZ, nextFlightCameraX } from '../src/ships/flightView.js';

const viewports = [[1280, 720], [390, 844], [320, 844]];
const vec = new Vector3(), matrix = new Matrix4(), rotation = new Quaternion();
let vertexChecks = 0, centerChecks = 0, maxHorizontal = 0, minVertical = 1, maxVertical = -1;
const scale = getFlightScale();
assert.equal(scale, .55, 'Original ship scale must stay intact');

for (const [width, height] of viewports) {
  const aspect = width / height, limit = flightCameraLag(aspect);
  const camera = new PerspectiveCamera(75, aspect, .1, 1000);
  assert.ok(limit <= (width === 320 ? .3 : width === 390 ? .6 : 1.6) + 1e-8);
  assert.ok(flightCameraZ(aspect) >= FLIGHT_CAMERA.position[2]);
  // Validate actual hull vertices, not just bounding centers. Extreme lag,
  // bank, bob and boost shake cover fast turns in both directions.
  for (const ship of ALL_SHIPS) {
    const model = getShipModel(ship.id);
    for (const x of [-23, -10, 0, 10, 23]) for (const fov of [75, 86, 100]) {
      for (const sign of [-1, 1]) {
        camera.fov = fov;
        camera.position.set(x - sign * limit, 6.5 + (fov > 75 ? sign * .1 : 0), flightCameraZ(aspect));
        camera.lookAt(x, FLIGHT_CAMERA.target[1], FLIGHT_CAMERA.target[2]);
        camera.updateProjectionMatrix(); camera.updateMatrixWorld();
        rotation.setFromEuler(new Euler(fov > 75 ? .055 : 0, 0, sign * .15));
        matrix.compose(new Vector3(x, model.userData.size[1] * scale / 2 - .3 + sign * .035, 8), rotation, new Vector3(scale, scale, scale));
        model.traverse(object => {
          if (!object.isMesh) return;
          const positions = object.geometry.getAttribute('position');
          for (let i = 0; i < positions.count; i++) {
            vec.fromBufferAttribute(positions, i).applyMatrix4(matrix).project(camera);
            assert.ok(Math.abs(vec.x) <= 1 && Math.abs(vec.y) <= 1,
              `${ship.id} clipped at ${width}x${height}, x=${x}, FOV=${fov}: ${vec.toArray()}`);
            maxHorizontal = Math.max(maxHorizontal, Math.abs(vec.x));
            minVertical = Math.min(minVertical, vec.y); maxVertical = Math.max(maxVertical, vec.y);
            vertexChecks++;
          }
        });
      }
    }
  }
  // Exercise the same per-frame helper used by both scenes. A sudden viewport
  // change also snaps excess lag inside the safe bounds on the next frame.
  for (const fps of [30, 60, 144]) for (const boosting of [false, true]) {
    let cameraX = 0;
    for (let frame = 0; frame < fps * 4; frame++) {
      const seconds = frame / fps;
      const x = Math.max(-23, Math.min(23, seconds < 2 ? -23 + 42 * seconds : 23 - 42 * (seconds - 2)));
      const shake = boosting ? Math.sin(frame) * .1 : 0;
      cameraX = nextFlightCameraX(cameraX, x, 1 / fps, aspect, shake);
      assert.ok(Math.abs(cameraX - x) <= limit + 1e-8, 'Steering camera exceeded safe lag');
      camera.fov = boosting ? 100 : 75;
      camera.position.set(cameraX, 6.5, flightCameraZ(aspect));
      camera.lookAt(x, 2, -12); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      vec.set(x, .15, 8).project(camera);
      assert.ok(Math.abs(vec.x) < 1 && Math.abs(vec.y) < 1, 'Ship center left viewport during steering');
      centerChecks++;
    }
  }
  assert.ok(Math.abs(nextFlightCameraX(-20, 23, 1 / 60, aspect) - 23) <= limit + 1e-8);
}
console.log(`Flight camera passed: 26 hulls, five lateral positions, three viewports/FOVs, ${vertexChecks.toLocaleString()} projected vertices; ${centerChecks} fast-steering frames at 30/60/144 FPS. Horizontal NDC max ${maxHorizontal.toFixed(3)}, vertical ${minVertical.toFixed(3)}..${maxVertical.toFixed(3)}.`);
