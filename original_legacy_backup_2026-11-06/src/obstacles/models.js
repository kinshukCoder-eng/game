import { buildFantasyObstacle } from './fantasyModels.js';
import { buildNaturalObstacle } from './naturalModels.js';
import { buildTechObstacle } from './techModels.js';
import { buildOriginalObstacle } from './originalModels.js';
import { buildLaserObstacle } from './laserModels.js';
import { buildOpenObstacle } from './openModels.js';
import { isOpenWorldMap } from '../maps/openWorld.js';

export const OBSTACLE_TYPES = ['pillar', 'block', 'moving_block', 'side_block', 'wall', 'laser', 'boost'];
const cache = new Map();
export function getMapObstacleTypes(mapId) {
  return isOpenWorldMap(mapId) ? ['laser', 'boost'] : OBSTACLE_TYPES;
}

// Each map owns its silhouettes. Cached prototypes are cloned for individual
// hazards so movement never alters another instance or the shared geometry.
export function getObstacleModel(mapId, type) {
  if (!getMapObstacleTypes(mapId).includes(type)) throw new Error(`Unknown hazard ${mapId}/${type}`);
  const key = `${mapId}/${type}`;
  if (!cache.has(key)) {
    const build = isOpenWorldMap(mapId) ? buildOpenObstacle
      : type === 'laser' ? buildLaserObstacle
      : mapId === 'original-map' ? buildOriginalObstacle
      : ['canyon-run', 'alpine-pass'].includes(mapId) ? buildNaturalObstacle
      : ['neon-city', 'orbital-ring'].includes(mapId) ? buildTechObstacle : buildFantasyObstacle;
    const model = build(mapId, type);
    model.name = key;
    cache.set(key, model);
  }
  return cache.get(key);
}
