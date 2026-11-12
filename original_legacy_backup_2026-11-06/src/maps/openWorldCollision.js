// Sweep the ship's footprint through the same boxes used by the city renderer.
// Testing a segment avoids both missed fast collisions and diagonal corner hits.
export function hitsOpenStructure(item, fromX, toX, fromDistance, toDistance) {
  if (!item.solid || item.y + item.height / 2 <= -0.1 || item.y - item.height / 2 >= 2) return false;
  let enter = 0, leave = 1;
  for (const [start, end, center, radius] of [
    [fromX, toX, item.x, item.width / 2 + 0.65],
    [fromDistance, toDistance, item.forward, item.depth / 2 + 1],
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
