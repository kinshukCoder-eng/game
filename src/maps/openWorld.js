const GROUND_Y = -1.1;
const CELL_WIDTH = 32;
const CELL_DEPTH = 52;

const CONFIGS = {
  'sci-fi-racer': {
    seed: 9371, sky: '#f4f3d5', fog: '#eeefd1', ground: '#cecf9b',
    colors: ['#babb8d', '#c9cb9d', '#aeb187', '#d5d6aa'],
    terrace: '#c5c797', sun: '#fff9d5', ambient: '#eff0d4', shadow: '#626747',
    towerScale: 1, archScale: 1, fogNear: 110, fogFar: 600,
  },
  'sunset-megastructure': {
    seed: 22419, sky: '#ba8195', fog: '#b787a1', ground: '#60465b',
    colors: ['#b26e6b', '#d28a78', '#7e5974', '#9e708e'],
    terrace: '#886076', sun: '#ffd1a0', ambient: '#c9a5d6', shadow: '#302d4c',
    towerScale: 1.22, archScale: 1.16, fogNear: 130, fogFar: 680,
  },
  'glacier-expanse': {
    seed: 60139, sky: '#d6edf4', fog: '#c9e5ef', ground: '#afcdd8',
    colors: ['#c4dce4', '#a6c5d5', '#88acbf', '#d8eaf0'],
    terrace: '#bed7df', sun: '#eefbff', ambient: '#d3eafa', shadow: '#4b788e',
    towerScale: 0.85, archScale: 0.9, fogNear: 105, fogFar: 570,
  },
};

export function isOpenWorldMap(mapId) { return Object.hasOwn(CONFIGS, mapId); }
export function getOpenWorldConfig(mapId) { return CONFIGS[mapId] ?? CONFIGS['sci-fi-racer']; }

function cellRandom(x, z, seed) {
  let value = (Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ seed) >>> 0;
  value = Math.imul(value ^ (value >>> 13), 1274126177) >>> 0;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

/**
 * Shared render/collision source. Coordinates are absolute lateral x and forward
 * distance, not track lanes. Queries include intersecting objects at their edges,
 * so streaming and narrow collision queries agree at cell boundaries.
 */
export function getOpenWorldObjects(mapId, centerX, fromDistance, toDistance, halfWidth = 180, clearanceHalfWidth = 0) {
  const config = getOpenWorldConfig(mapId);
  const objects = [];
  const left = centerX - halfWidth, right = centerX + halfWidth;
  const from = Math.min(fromDistance, toDistance), to = Math.max(fromDistance, toDistance);
  const firstX = Math.floor(left / CELL_WIDTH) - 1, lastX = Math.floor(right / CELL_WIDTH) + 1;
  const firstZ = Math.max(1, Math.floor(from / CELL_DEPTH) - 1), lastZ = Math.floor(to / CELL_DEPTH) + 1;

  for (let iz = firstZ; iz <= lastZ; iz++) for (let ix = firstX; ix <= lastX; ix++) {
    const rand = cellRandom(ix, iz, config.seed);
    const center = ix * CELL_WIDTH + CELL_WIDTH / 2;
    const forward = iz * CELL_DEPTH + CELL_DEPTH / 2;
    const cellId = `${mapId}/${ix}/${iz}`;
    let part = 0;
    const add = (kind, x, z, width, height, depth, color, solid = true, bottom = GROUND_Y) => {
      const id = `${cellId}/${part++}`;
      if (solid && clearanceHalfWidth > 0 && Math.abs(x) - width / 2 < clearanceHalfWidth) return;
      if (z - depth / 2 < 100 || x + width / 2 < left || x - width / 2 > right
          || z + depth / 2 < from || z - depth / 2 > to) return;
      objects.push({ id, x, forward: z, y: bottom + height / 2, width, height, depth, color, solid, kind });
    };

    // Offset pads do not form a road or a lane grid; they remain below flight
    // height and serve as the broad, low terrace field visible in the reference.
    for (let i = 0; i < 3; i++) {
      const x = center + (rand() - 0.5) * 25;
      const z = forward + (rand() - 0.5) * 43;
      add('terrace', x, z, 8 + rand() * 17, 0.25 + rand() * 0.35, 7 + rand() * 16, config.terrace, false);
    }

    const choice = rand();
    const x = center + (rand() - 0.5) * 17;
    const z = forward + (rand() - 0.5) * 24;
    const color = config.colors[Math.floor(rand() * config.colors.length)];
    if (choice < 0.51) {
      const width = 4.5 + rand() * 7.5, depth = 5 + rand() * 9;
      const height = (20 + Math.pow(rand(), 0.65) * 85) * config.towerScale;
      add('tower', x, z, width, height, depth, color);
      // Narrow companion blocks give the two variants their own skyline rhythm.
      if (mapId === 'sunset-megastructure' && rand() < 0.35) {
        add('buttress', x + width * 0.55, z + depth * 0.4, width * 0.45, height * 0.6, depth * 0.5, config.colors[2]);
      }
    } else if (choice < 0.72) {
      const opening = 13 + rand() * 8;
      const thickness = 2.8 + rand() * 1.8;
      const height = (15 + rand() * 16) * config.archScale;
      const depth = 3 + rand() * 3;
      const spacing = (opening + thickness) / 2;
      // Structured modes reserve a fixed avenue. Remove entire arches, so the
      // same deterministic query never leaves floating crossbars or hidden posts.
      if (clearanceHalfWidth > 0 && Math.abs(x) - (opening + thickness * 2) / 2 < clearanceHalfWidth) continue;
      add('arch-post', x - spacing, z, thickness, height, depth, color);
      add('arch-post', x + spacing, z, thickness, height, depth, color);
      add('arch-lintel', x, z, opening + thickness * 2, thickness, depth, color, true, GROUND_Y + height - thickness);
    } else if (choice < 0.89) {
      add('barrier', x, z, 7 + rand() * 12, 1.7 + rand() * 2.5, 4 + rand() * 8, color);
    }
  }
  return objects;
}

export const OPEN_WORLD_GROUND_Y = GROUND_Y;
