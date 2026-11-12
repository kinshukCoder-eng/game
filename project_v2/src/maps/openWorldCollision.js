// Sweep the ship's footprint through the same boxes used by the city renderer.
// Testing a segment avoids both missed fast collisions and diagonal corner hits.
export function hitsOpenStructure(item, fromX, toX, fromDistance, toDistance, collider = { halfWidth: 0.65, halfDepth: 1, minY: -0.1, maxY: 2 }) {
  if (!item.solid || item.y + item.height / 2 <= collider.minY || item.y - item.height / 2 >= collider.maxY) return false;
  let enter = 0, leave = 1;
  for (const [start, end, center, radius] of [
    [fromX, toX, item.x, item.width / 2 + collider.halfWidth],
    [fromDistance, toDistance, item.forward, item.depth / 2 + collider.halfDepth],
  ]) {
    const velocity = end - start;
    if (Math.abs(velocity) < 1e-8) {
      if (start < center - radius || start > center + radius) return false;
    } else {
      const a = (center - radius - start) / velocity;
      const b = (center + radius - start) / velocity;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
      if (enter > leave) return false;
    }
  }
  return true;
}
