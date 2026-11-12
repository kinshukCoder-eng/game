export const MODE_STORAGE_KEY = 'scifi_mode_v2';
export const GAME_MODES = Object.freeze([
  Object.freeze({ id: 'endless', label: 'Endless', startLabel: 'Start Run',
    description: 'Fly as far as you can. Collect boost rings and avoid obstacles.' }),
]);

export function normalizeMode(value) {
  return GAME_MODES.some(mode => mode.id === value) ? value : 'endless';
}

export function getModeDefinition(value) {
  return GAME_MODES.find(mode => mode.id === normalizeMode(value));
}

// Browsers can reject localStorage access or writes. Preferences should never
// prevent a run from starting; storage is injectable for deterministic checks.
export function readStoredValue(key, fallback = null, storage) {
  try {
    const source = storage === undefined ? globalThis.localStorage : storage;
    const value = source?.getItem(key);
    return typeof value === 'string' ? value : fallback;
  } catch {
    return fallback;
  }
}

export function writeStoredValue(key, value, storage) {
  try {
    const source = storage === undefined ? globalThis.localStorage : storage;
    if (typeof source?.setItem !== 'function') return false;
    source.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function loadMode(storage) {
  return normalizeMode(readStoredValue(MODE_STORAGE_KEY, 'endless', storage));
}

export function saveMode(mode, storage) {
  return writeStoredValue(MODE_STORAGE_KEY, normalizeMode(mode), storage);
}

export function normalizeHighScore(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return 0;
  if (typeof value === 'string' && !/^\d+(?:\.\d+)?$/.test(value.trim())) return 0;
  const score = Math.floor(Number(value));
  return Number.isSafeInteger(score) && score >= 0 ? score : 0;
}

export function loadHighScore(storage) {
  return normalizeHighScore(readStoredValue('scifi_highscore', '0', storage));
}

export function createModeStatus(value) {
  const mode = normalizeMode(value);
  return { mode, status: 'running', reason: '', score: 0, elapsed: 0, speed: 0, boost: 0 };
}

// Every launch/restart creates fresh state. No health, timer, held input or
// terminal result is carried from one game mode into the next.
export function createRunSession(value) {
  const mode = normalizeMode(value);
  return {
    mode, gameState: 'playing', score: 0, speed: 0, boostProgress: 0,
    nearMissBonus: 0, modeStatus: createModeStatus(mode), modeResult: null,
    touchSteering: { left: false, right: false },
  };
}
