export const MAPS = [
  { id: 'original-map', name: 'Original Map', style: 'Classic', description: 'The original neon grid, cyan rails, pink and blue towers, floating wireframe monuments and starfield.', accent: '#00f0ff', sky: '#020205', bloom: 0.85, noise: 0.025, scanline: 0.025, vignette: 1.2 },
  { id: 'neon-city', name: 'Neon City', style: 'Dusk skyway', description: 'An elevated amber-lit expressway through octagonal skyscrapers, luminous floor bands and overhead skybridges beneath a dusk moon.', accent: '#f5b87b', sky: '#30283e', bloom: 0.85, noise: 0.025, scanline: 0.025, vignette: 1.0 },
  { id: 'canyon-run', name: 'Canyon Run', style: 'Realistic', description: 'A sunlit desert highway through layered sandstone mesas and distant red cliffs.', accent: '#efb57e', sky: '#b6ccd0', bloom: 0.18, noise: 0.008, scanline: 0, vignette: 0.35 },
  { id: 'alpine-pass', name: 'Alpine Pass', style: 'Realistic', description: 'Glide past evergreen forests, snowy peaks and pale mountain mist.', accent: '#b4e4ed', sky: '#bbd4e1', bloom: 0.22, noise: 0.006, scanline: 0, vignette: 0.35 },
  { id: 'orbital-ring', name: 'Orbital Ring', style: 'Deep space', description: 'An elevated orbital causeway surrounded by docking rings, satellites and a vast blue planet.', accent: '#a1adff', sky: '#030514', bloom: 0.65, noise: 0.015, scanline: 0.008, vignette: 0.75 },
  { id: 'crystal-caverns', name: 'Crystal Caverns', style: 'Alien world', description: 'Follow an illuminated route beneath stone arches and clusters of violet crystals.', accent: '#cd9bff', sky: '#100f20', bloom: 0.7, noise: 0.015, scanline: 0, vignette: 0.75 },
  { id: 'voxel-frontier', name: 'Voxel Frontier', style: 'Stylized 3D', description: 'A bright block-built world of terraced grasslands, square trees and floating islands.', accent: '#b7e77b', sky: '#8fd0e5', bloom: 0.15, noise: 0, scanline: 0, vignette: 0.3 },
  { id: 'sci-fi-racer', name: 'Sci-Fi Racer', style: 'Open field · Reference', openField: true, description: 'A recreation of Sci-Fi Racer’s pale, hazy city: towering monoliths, rectangular arches and low stepped plazas across an open field. Choose your own path between the buildings.', accent: '#a5a77c', sky: '#efefd6', bloom: 0.08, noise: 0, scanline: 0, vignette: 0.3 },
  { id: 'sunset-megastructure', name: 'Sunset Megastructure', style: 'Open field · Dusk', openField: true, description: 'Coral towers and monumental purple arches spread across a glowing dusk plaza. Weave freely through the structures and find new openings as the city unfolds.', accent: '#ffb38c', sky: '#b77d91', bloom: 0.25, noise: 0, scanline: 0, vignette: 0.3 },
  { id: 'glacier-expanse', name: 'Glacier Expanse', style: 'Open field · Ice', openField: true, description: 'An open expanse of blue ice monoliths, frosted platforms and enormous frozen gateways. Fly freely across the snow and pick your route through the icy skyline.', accent: '#99d9e7', sky: '#dbeaf0', bloom: 0.12, noise: 0, scanline: 0, vignette: 0.3 },
];

export function getMap(id) {
  return MAPS.find((map) => map.id === id) ?? MAPS[0];
}
