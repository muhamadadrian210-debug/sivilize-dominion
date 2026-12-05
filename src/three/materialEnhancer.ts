import * as THREE from 'three';

export interface LoadedPbrMaps {
  woodDiffuse: THREE.Texture;
  woodRoughness: THREE.Texture;
  woodBump: THREE.Texture;
  waterNormals: THREE.Texture;
  earthMap: THREE.Texture;
  earthNormal: THREE.Texture;
  earthLights: THREE.Texture;
}

export function loadAllPbrTextures(): LoadedPbrMaps {
  const loader = new THREE.TextureLoader();

  const wrapRepeat = (tex: THREE.Texture, rx: number, ry: number, srgb = false): THREE.Texture => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };

  const earthMap = loader.load('/textures/earth_atmos_2048.jpg');
  earthMap.colorSpace = THREE.SRGBColorSpace;
  earthMap.anisotropy = 8;

  const earthLights = loader.load('/textures/earth_lights_2048.png');
  earthLights.colorSpace = THREE.SRGBColorSpace;
  earthLights.anisotropy = 8;

  return {
    woodDiffuse: wrapRepeat(loader.load('/textures/hardwood2_diffuse.jpg'), 4, 4, true),
    woodRoughness: wrapRepeat(loader.load('/textures/hardwood2_roughness.jpg'), 4, 4, false),
    woodBump: wrapRepeat(loader.load('/textures/hardwood2_bump.jpg'), 4, 4, false),
    waterNormals: wrapRepeat(loader.load('/textures/waternormals.jpg'), 3, 3, false),
    earthMap,
    earthNormal: loader.load('/textures/earth_normal_2048.jpg'),
    earthLights,
  };
}

export function enhanceGlbMaterials(root: THREE.Object3D, maps: LoadedPbrMaps, animatedWaterRefs?: THREE.MeshStandardMaterial[]): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    obj.castShadow = true;
    obj.receiveShadow = true;

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const upgraded = mats.map((m) => {
      if (!(m instanceof THREE.MeshStandardMaterial)) return m;
      const name = (m.name || '').toLowerCase();

      if (name.includes('walnut')) {
        return new THREE.MeshPhysicalMaterial({
          name: m.name,
          color: new THREE.Color('#4B2D18'),
          map: maps.woodDiffuse,
          roughnessMap: maps.woodRoughness,
          bumpMap: maps.woodBump,
          bumpScale: 0.018,
          roughness: 0.42,
          metalness: 0.04,
          clearcoat: 0.55,
          clearcoatRoughness: 0.22,
          envMapIntensity: 1.15,
        });
      }

      if (name.includes('obsidian')) {
        return new THREE.MeshPhysicalMaterial({
          name: m.name,
          color: new THREE.Color('#0C111D'),
          roughness: 0.12,
          metalness: 0.16,
          clearcoat: 0.85,
          clearcoatRoughness: 0.10,
          envMapIntensity: 1.45,
        });
      }

      if (name.includes('gold') || name.includes('champagne') || name.includes('bronze') || name.includes('platinum')) {
        m.envMapIntensity = 1.75;
        m.roughness = Math.max(0.14, Math.min(0.28, m.roughness));
        m.metalness = Math.max(0.9, m.metalness);
        return m;
      }

      if (name.includes('ocean')) {
        const wm = new THREE.MeshPhysicalMaterial({
          name: m.name,
          color: new THREE.Color('#0B4F6C'),
          normalMap: maps.waterNormals,
          normalScale: new THREE.Vector2(0.75, 0.75),
          roughness: 0.08,
          metalness: 0.12,
          clearcoat: 0.95,
          clearcoatRoughness: 0.06,
          envMapIntensity: 1.5,
        });
        if (animatedWaterRefs) animatedWaterRefs.push(wm);
        return wm;
      }

      m.envMapIntensity = 1.1;
      return m;
    });

    obj.material = Array.isArray(obj.material) ? upgraded : upgraded[0];
  });
}
