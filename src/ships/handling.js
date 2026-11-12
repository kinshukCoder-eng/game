import { PLAYER_LIMIT, TRACK_WIDTH, simulationDelta, smoothing } from '../maps/coursePhysics.js';

const LEGACY_HANDLING = Object.freeze({
  baseSpeed: 120, boostSpeed: 250, steeringSpeed: 35, steeringResponse: 0,
  releaseResponse: 0, collider: Object.freeze({ halfWidth: 0.65, halfDepth: 1, minY: -0.1, maxY: 2 }),
});
const RACER_HANDLING = Object.freeze({
  baseSpeed: 120, boostSpeed: 250, steeringSpeed: 42, steeringResponse: 12,
  releaseResponse: 18, collider: Object.freeze({ halfWidth: 2.2, halfDepth: 2.75, minY: -0.3, maxY: 1.6 }),
});

// Tuned arcade values inspired by the reference game's continuous steering and
// ring boosts. These are not claimed to be the reference's unpublished constants.
export function getShipHandling(shipId) {
  return shipId === 'vector-racer' ? RACER_HANDLING : LEGACY_HANDLING;
}

export function createShipMotion(shipId) {
  return { x: 0, velocityX: 0, speed: getShipHandling(shipId).baseSpeed };
}

export function stepShipMotion(state, input, rawDelta, options = {}) {
  const dt = options.paused ? 0 : simulationDelta(rawDelta, options.hidden);
  if (!dt) return { ...state };
  const profile = getShipHandling(options.shipId);
  const direction = Number(Boolean(input.right)) - Number(Boolean(input.left));
  const targetVelocity = direction * profile.steeringSpeed;
  let velocityX = targetVelocity;
  let x = state.x + velocityX * dt;
  if (profile.steeringResponse) {
    const response = direction ? profile.steeringResponse : profile.releaseResponse;
    const decay = Math.exp(-response * dt);
    velocityX = targetVelocity + (state.velocityX - targetVelocity) * decay;
    // Integrate the velocity curve, not an endpoint approximation. The same
    // input duration travels the same distance at 30, 60 and 144 FPS.
    x = state.x + targetVelocity * dt + (state.velocityX - targetVelocity) * (1 - decay) / response;
  }
  if (!options.openField) {
    const limit = options.shipId === 'vector-racer'
      ? TRACK_WIDTH / 2 - 1 - profile.collider.halfWidth : PLAYER_LIMIT;
    if (x <= -limit || x >= limit) {
      x = Math.max(-limit, Math.min(limit, x));
      velocityX = 0;
    }
  }
  const targetSpeed = options.boosting ? profile.boostSpeed : profile.baseSpeed;
  const speed = state.speed + (targetSpeed - state.speed) * smoothing(options.boosting ? 8 : 3, dt);
  return { x, velocityX, speed };
}
