const flightMaterials = new WeakMap();

// Soften reflective surfaces in the chase view, where a small bright highlight
// becomes distracting under bloom. Leave the polished hangar materials shared
// by thumbnails/previews untouched, and preserve luminous engine/navigation parts.
export function createFlightModel(source) {
  const model = source.clone();
  const copies = new Map();
  const forFlight = (material) => {
    const isLuminous = material.emissiveIntensity > 1
      && material.emissive && material.emissive.getHex() !== 0;
    if (!material.isMeshStandardMaterial || isLuminous) return material;
    if (!copies.has(material)) {
      const copy = material.clone();
      // Three's Material.copy does not carry custom shader callbacks over.
      copy.onBeforeCompile = material.onBeforeCompile;
      copy.customProgramCacheKey = material.customProgramCacheKey;
      copy.roughness = Math.max(copy.roughness, copy.isMeshPhysicalMaterial ? 0.55 : 0.68);
      copy.metalness = Math.min(copy.metalness, 0.35);
      if (copy.isMeshPhysicalMaterial) {
        copy.clearcoat = Math.min(copy.clearcoat, 0.15);
        copy.clearcoatRoughness = Math.max(copy.clearcoatRoughness, 0.6);
        copy.specularIntensity = Math.min(copy.specularIntensity, 0.35);
      }
      copies.set(material, copy);
    }
    return copies.get(material);
  };
  model.traverse((object) => {
    if (!object.isMesh) return;
    object.material = Array.isArray(object.material)
      ? object.material.map(forFlight)
      : forFlight(object.material);
  });
  flightMaterials.set(model, [...copies.values()]);
  return model;
}

export function disposeFlightModel(model) {
  // Geometry and luminous materials belong to the shared fleet cache. Dispose
  // only the private surface materials created for this flight.
  flightMaterials.get(model)?.forEach((material) => material.dispose());
  flightMaterials.delete(model);
}
