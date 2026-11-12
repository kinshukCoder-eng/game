const finished = new WeakSet();

// Object-space panel wear stays attached to the hull in both the turntable and
// flight. Glass and luminous engine surfaces keep their original materials.
export function addHullFinish(material) {
  if (finished.has(material) || material.isMeshPhysicalMaterial || material.emissiveIntensity > 1 || material.metalness < 0.25) return;
  finished.add(material);
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vHullPosition;
varying vec3 vHullNormal;`);
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
vHullPosition = position;
vHullNormal = normal;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vHullPosition;
varying vec3 vHullNormal;
float hullHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
vec3 hullAxis = abs(normalize(vHullNormal));
vec2 hullUV = hullAxis.y > hullAxis.x && hullAxis.y > hullAxis.z ? vHullPosition.xz : (hullAxis.x > hullAxis.z ? vHullPosition.zy : vHullPosition.xy);
vec2 hullGrid = hullUV * vec2(7.0, 11.0);
vec2 hullCell = fract(hullGrid);
vec2 hullEdge = min(hullCell, 1.0 - hullCell);
vec2 hullAA = max(fwidth(hullGrid), vec2(0.008));
float hullSeam = min(smoothstep(0.0, hullAA.x * 0.55, hullEdge.x), smoothstep(0.0, hullAA.y * 0.55, hullEdge.y));
float hullPlate = hullHash(floor(hullGrid));
float hullGrain = hullHash(floor(hullUV * 350.0));
float hullWear = 0.92 + hullPlate * 0.1 + hullGrain * 0.035;
diffuseColor.rgb *= hullWear * mix(0.78, 1.0, hullSeam);
`);
  };
  material.customProgramCacheKey = () => 'reference-hull-finish-v1';
  material.needsUpdate = true;
}
