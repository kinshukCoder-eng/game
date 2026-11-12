// Keep the ship in the lower part of the chase view, with open road above it.
export const FLIGHT_CAMERA = {
  position: [0, 6.5, 19],
  target: [0, 2, -12],
  fov: 75,
  boostFov: 100,
};

// Original arcade scale for every hull, including tall keels and rings.
export function getFlightScale() {
  return 0.55;
}
