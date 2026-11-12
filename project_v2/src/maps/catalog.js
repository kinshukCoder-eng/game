export const MAPS = [
  { id: 'original-map', name: 'Original Map', style: 'Classic', description: 'The original neon grid, cyan rails, pink and blue towers, floating wireframe monuments and starfield.', accent: '#00f0ff', sky: '#020205', bloom: 0.85, noise: 0.025, scanline: 0.025, vignette: 1.2 },
  { id: 'neon-city', name: 'Neon City', style: 'Dusk skyway', description: 'An elevated amber-lit expressway through octagonal skyscrapers, luminous floor bands and overhead skybridges beneath a dusk moon.', accent: '#f5b87b', sky: '#30283e', bloom: 0.85, noise: 0.025, scanline: 0.025, vignette: 1.0 },
  { id: 'canyon-run', name: 'Canyon Run', style: 'Realistic', description: 'A sunlit desert highway through layered sandstone mesas and distant red cliffs.', accent: '#efb57e', sky: '#b6ccd0', bloom: 0.18, noise: 0.008, scanline: 0, vignette: 0.35 },
  { id: 'alpine-pass', name: 'Alpine Pass', style: 'Realistic', description: 'Glide past evergreen forests, snowy peaks and pale mountain mist.', accent: '#b4e4ed', sky: '#bbd4e1', bloom: 0.22, noise: 0.006, scanline: 0, vignette: 0.35 },
  { id: 'orbital-ring', name: 'Orbital Ring', style: 'Deep space', description: 'An elevated orbital causeway surrounded by docking rings, satellites and a vast blue planet.', accent: '#a1adff', sky: '#030514', bloom: 0.65, noise: 0.015, scanline: 0.008, vignette: 0.75 },
  { id: 'crystal-caverns', name: 'Crystal Caverns', style: 'Alien world', description: 'Follow an illuminated route beneath stone arches and clusters of violet crystals.', accent: '#cd9bff', sky: '#100f20', bloom: 0.7, noise: 0.015, scanline: 0, vignette: 0.75 },
  { id: 'voxel-frontier', name: 'Voxel Frontier', style: 'Stylized 3D', description: 'A bright block-built world of terraced grasslands, square trees and floating islands.', accent: '#b7e77b', sky: '#8fd0e5', bloom: 0.15, noise: 0, scanline: 0, vignette: 0.3 },
];

export function getMap(id) {
  return MAPS.find((map) => map.id === id) ?? MAPS[0];
}
