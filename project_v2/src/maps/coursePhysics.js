export const TRACK_WIDTH = 50;
export const PLAYER_LIMIT = TRACK_WIDTH / 2 - 2;
const INNER_EDGE = TRACK_WIDTH / 2 - 1;
const HALF_WIDTHS = { pillar: 1.6, block: 2.25, moving_block: 2.25, side_block: 5.25, wall: 12.25, laser: 10.75, boost: 2.1 };

export function simulationDelta(rawDelta, hidden = false) {
  return hidden || !Number.isFinite(rawDelta) ? 0 : Math.min(0.05, Math.max(0, rawDelta));
}
export function smoothing(rate, delta) { return 1 - Math.exp(-rate * delta); }
export function hazardCenterLimit(type) { return Math.max(0, INNER_EDGE - (HALF_WIDTHS[type] ?? 0)); }
export function hazardMotionRadius(type, openField = false) {
  return openField ? 10 : Math.min(19, hazardCenterLimit(type));
}
export function obstacleX(obstacle, time) {
  if (obstacle.type !== 'laser' && obstacle.type !== 'moving_block') return obstacle.x;
  return (obstacle.motionCenter ?? 0) + Math.sin(time * 3 + obstacle.timeOffset)
    * (obstacle.motionRadius ?? hazardMotionRadius(obstacle.type));
}

// Award only when the full collision footprint has cleared the rear plane.
// Use lateral clearance at that exact crossing, including moving hazards.
export function clearedNearMiss(fromX, toX, fromObstacleX, toObstacleX, fromZ, toZ, shipZ, width, depth) {
  const plane = shipZ + depth + 0.1;
  if (fromZ >= plane || toZ < plane || toZ <= fromZ) return false;
  const t = (plane - fromZ) / (toZ - fromZ);
  const dx = Math.abs(fromX + (toX - fromX) * t - (fromObstacleX + (toObstacleX - fromObstacleX) * t));
  return dx >= width && dx < width + 2.2;
}

// Relative swept AABB, including simultaneous steering and hazard motion.
export function sweptObstacleHit(fromX, toX, fromObstacleX, toObstacleX, fromZ, toZ, shipZ, width, depth) {
  let enter = 0, leave = 1;
  for (const [start, end, radius] of [
    [fromX - fromObstacleX, toX - toObstacleX, width],
    [fromZ - shipZ, toZ - shipZ, depth],
  ]) {
    const velocity = end - start;
    if (Math.abs(velocity) < 1e-8) {
      if (Math.abs(start) >= radius) return false;
    } else {
      const a = (-radius - start) / velocity, b = (radius - start) / velocity;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
      if (enter > leave) return false;
    }
  }
  return true;
}
