// Keep the ship in the lower part of the chase view, with open road above it.
export const FLIGHT_CAMERA = {
  position: [0, 6.5, 19],
  target: [0, 2, -12],
  fov: 75,
  boostFov: 100,
};

const validAspect = (aspect) => Number.isFinite(aspect) && aspect > 0 ? aspect : 16 / 9;

// The camera follows the whole steering range. Limit smoothing lag to the
// available horizontal space so a required gate turn never hides the ship.
export function flightCameraLag(aspect) {
  return Math.max(0.05, Math.min(1.6, 0.3 + (validAspect(aspect) - 320 / 844) * 3.6));
}

export function nextFlightCameraX(previousX, shipX, delta, aspect, shake = 0) {
  const limit = flightCameraLag(aspect);
  const smooth = 1 - Math.exp(-5 * Math.max(0, Number.isFinite(delta) ? delta : 0));
  const follow = previousX + (shipX + shake - previousX) * smooth;
  return Math.max(shipX - limit, Math.min(shipX + limit, follow));
}

export function flightCameraZ(aspect) {
  // A 320px portrait viewport needs a little more viewing distance to contain
  // a full 5.5-unit hull. Preserve the established height, FOV and ship scale.
  return FLIGHT_CAMERA.position[2] + (FLIGHT_CAMERA.position[2] - 8)
    * Math.max(0, 0.43 / validAspect(aspect) - 1);
}

// Original arcade scale for every hull, including tall keels and rings.
export function getFlightScale() {
  return 0.55;
}
