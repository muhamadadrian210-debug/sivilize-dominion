import * as THREE from 'three';

export interface LoadedPbrMaps {
  woodDiffuse: THREE.Texture;
  woodRoughness: THREE.Texture;
  woodBump: THREE.Texture;
  waterNormals: THREE.Texture;
  earthMap: THREE.Texture;
  earthNormal: THREE.Texture;
  earthLights: THREE.Texture;
  asphaltDiff: THREE.Texture;
  asphaltRough: THREE.Texture;
  rockDiff: THREE.Texture;
  rockNor: THREE.Texture;
  grassDiff: THREE.Texture;
  grassRough: THREE.Texture;
  roofDiff: THREE.Texture;
  roofNor: THREE.Texture;
  plasterDiff: THREE.Texture;
  plasterRough: THREE.Texture;
  marbleDiff: THREE.Texture;
  marbleRough: THREE.Texture;
  sandDiff: THREE.Texture;
  curtainWallGlass: THREE.CanvasTexture;
  curtainWallConcrete: THREE.CanvasTexture;
  rukoFacade: THREE.CanvasTexture;
  runwayMarking: THREE.CanvasTexture;
}

function makeArchitecturalFacadeTexture(
  variant: 'GLASS_TOWER' | 'GRANITE_TOWER' | 'RUKO_KUPANG' | 'RUNWAY'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (variant === 'GLASS_TOWER') {
      ctx.fillStyle = '#334657';
      ctx.fillRect(0, 0, 1024, 1024);
      const cols = 12;
      const rows = 20;
      const cw = 1024 / cols;
      const rh = 1024 / rows;
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = r % 5 === 0 ? '#1F2933' : '#263442';
        ctx.fillRect(0, r * rh, 1024, rh * 0.24);
        for (let c = 0; c < cols; c++) {
          const x = c * cw + 5;
          const y = r * rh + rh * 0.24 + 3;
          const w = cw - 10;
          const h = rh * 0.76 - 6;
          const seed = ((r * 37 + c * 17) % 10) / 10;
          const grad = ctx.createLinearGradient(x, y, x + w, y + h);
          if (seed > 0.72) {
            grad.addColorStop(0, '#DCEBF5');
            grad.addColorStop(1, '#9CBAD0');
          } else if (seed > 0.32) {
            grad.addColorStop(0, '#96B8CE');
            grad.addColorStop(1, '#4E6F87');
          } else {
            grad.addColorStop(0, '#6B889E');
            grad.addColorStop(1, '#364D5E');
          }
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, w, h);
          if (seed > 0.45 && seed < 0.75) {
            ctx.fillStyle = 'rgba(244, 238, 224, 0.36)';
            ctx.fillRect(x + 2, y + 2, w - 4, h * 0.38);
          }
        }
      }
    } else if (variant === 'GRANITE_TOWER') {
      ctx.fillStyle = '#D6CFC2';
      ctx.fillRect(0, 0, 1024, 1024);
      const cols = 10;
      const rows = 16;
      const cw = 1024 / cols;
      const rh = 1024 / rows;
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = 'rgba(40,36,30,0.12)';
        ctx.fillRect(0, r * rh, 1024, 3);
        for (let c = 0; c < cols; c++) {
          const x = c * cw + 14;
          const y = r * rh + 12;
          const w = cw - 28;
          const h = rh - 24;
          ctx.fillStyle = '#333C44';
          ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
          const seed = ((r * 19 + c * 43) % 10) / 10;
          ctx.fillStyle = seed > 0.65 ? '#C4D9E6' : seed > 0.25 ? '#7594A9' : '#435D70';
          ctx.fillRect(x, y, w, h);
        }
      }
    } else if (variant === 'RUKO_KUPANG') {
      ctx.fillStyle = '#EDE5D6';
      ctx.fillRect(0, 0, 1024, 1024);
      const cols = 4;
      const rows = 4;
      const cw = 1024 / cols;
      const rh = 1024 / rows;
      for (let r = 0; r < rows; r++) {
        ctx.fillStyle = '#D4CBB9';
        ctx.fillRect(0, r * rh, 1024, 14);
        for (let c = 0; c < cols; c++) {
          const x = c * cw + 34;
          const y = r * rh + 40;
          const w = cw - 68;
          const h = rh - 82;
          ctx.fillStyle = '#5C3B24';
          ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
          ctx.fillStyle = (r + c) % 2 === 0 ? '#85A5B8' : '#648396';
          ctx.fillRect(x, y, w, h);
          ctx.fillStyle = '#5C3B24';
          ctx.fillRect(x + w * 0.48, y, 6, h);
          ctx.fillRect(x, y + h * 0.48, w, 6);
        }
      }
    } else {
      ctx.fillStyle = '#35383B';
      ctx.fillRect(0, 0, 1024, 1024);
      ctx.fillStyle = '#F2EFE6';
      ctx.fillRect(46, 0, 16, 1024);
      ctx.fillRect(1024 - 62, 0, 16, 1024);
      for (let i = 0; i < 8; i++) {
        const bx = 110 + i * 105;
        ctx.fillRect(bx, 34, 52, 130);
        ctx.fillRect(bx, 1024 - 164, 52, 130);
      }
      for (let y = 210; y < 800; y += 84) {
        ctx.fillRect(500, y, 24, 48);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates an instant warm procedural canvas texture synchronously (never black while loading)
 * and upgrades cleanly to the 1K PolyHaven photo texture as soon as the JPG finishes decoding.
 */
function loadTextureWithSyncFallback(
  path: string,
  fallbackHex: string,
  accentHex: string,
  rx: number,
  ry: number,
  srgb = true
): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = fallbackHex;
    ctx.fillRect(0, 0, 1024, 1024);
    ctx.fillStyle = accentHex;
    for (let y = 0; y < 1024; y += 64) {
      for (let x = 0; x < 1024; x += 64) {
        if (((x * 13 + y * 29) % 11) < 3) {
          ctx.globalAlpha = 0.16;
          ctx.fillRect(x, y, 64, 64);
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (ctx) {
      ctx.globalAlpha = 1;
      ctx.drawImage(img, 0, 0, 1024, 1024);
      tex.needsUpdate = true;
    }
  };
  img.src = path;
  return tex;
}

export function loadAllPbrTextures(): LoadedPbrMaps {
  return {
    woodDiffuse: loadTextureWithSyncFallback('/textures/hardwood2_diffuse.jpg', '#8C5B35', '#6A4121', 3, 3, true),
    woodRoughness: loadTextureWithSyncFallback('/textures/hardwood2_roughness.jpg', '#8A8A8A', '#727272', 3, 3, false),
    woodBump: loadTextureWithSyncFallback('/textures/hardwood2_bump.jpg', '#808080', '#969696', 3, 3, false),
    waterNormals: loadTextureWithSyncFallback('/textures/waternormals.jpg', '#8080FF', '#7488FF', 4, 4, false),
    earthMap: loadTextureWithSyncFallback('/textures/earth_atmos_2048.jpg', '#3B657F', '#7C9467', 1, 1, true),
    earthNormal: loadTextureWithSyncFallback('/textures/earth_normal_2048.jpg', '#8080FF', '#8484FF', 1, 1, false),
    earthLights: loadTextureWithSyncFallback('/textures/earth_lights_2048.png', '#111111', '#222222', 1, 1, true),
    asphaltDiff: loadTextureWithSyncFallback('/textures/asphalt_diff.jpg', '#46494E', '#373A3E', 3, 3, true),
    asphaltRough: loadTextureWithSyncFallback('/textures/asphalt_rough.jpg', '#D8D8D8', '#C0C0C0', 3, 3, false),
    rockDiff: loadTextureWithSyncFallback('/textures/rock_diff.jpg', '#7B7060', '#5F5548', 2, 2, true),
    rockNor: loadTextureWithSyncFallback('/textures/rock_nor.jpg', '#8080FF', '#7684FF', 2, 2, false),
    grassDiff: loadTextureWithSyncFallback('/textures/grass_diff.jpg', '#6E8547', '#899A55', 2, 2, true),
    grassRough: loadTextureWithSyncFallback('/textures/grass_rough.jpg', '#E0E0E0', '#C8C8C8', 2, 2, false),
    roofDiff: loadTextureWithSyncFallback('/textures/roof_diff.jpg', '#A94B30', '#8C3B24', 3, 3, true),
    roofNor: loadTextureWithSyncFallback('/textures/roof_nor.jpg', '#8080FF', '#7582FF', 3, 3, false),
    plasterDiff: loadTextureWithSyncFallback('/textures/plaster_diff.jpg', '#DDD4C3', '#C9BFA9', 2, 2, true),
    plasterRough: loadTextureWithSyncFallback('/textures/plaster_rough.jpg', '#D2D2D2', '#BDBDBD', 2, 2, false),
    marbleDiff: loadTextureWithSyncFallback('/textures/marble_diff.jpg', '#EAE3D4', '#DBD2C1', 2, 2, true),
    marbleRough: loadTextureWithSyncFallback('/textures/marble_rough.jpg', '#999999', '#888888', 2, 2, false),
    sandDiff: loadTextureWithSyncFallback('/textures/sand_diff.jpg', '#DFCCA9', '#CDB68E', 3, 3, true),
    curtainWallGlass: makeArchitecturalFacadeTexture('GLASS_TOWER'),
    curtainWallConcrete: makeArchitecturalFacadeTexture('GRANITE_TOWER'),
    rukoFacade: makeArchitecturalFacadeTexture('RUKO_KUPANG'),
    runwayMarking: makeArchitecturalFacadeTexture('RUNWAY'),
  };
}

export function enhanceGlbMaterials(
  root: THREE.Object3D,
  maps: LoadedPbrMaps,
  animatedWaterRefs?: THREE.MeshStandardMaterial[],
  options?: { daylightBoard?: boolean }
): void {
  const daylightBoard = options?.daylightBoard ?? true;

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
          color: new THREE.Color('#B58963'),
          map: maps.woodDiffuse,
          roughnessMap: maps.woodRoughness,
          bumpMap: maps.woodBump,
          bumpScale: 0.015,
          roughness: 0.44,
          metalness: 0.03,
          clearcoat: 0.42,
          clearcoatRoughness: 0.25,
          envMapIntensity: 0.95,
        });
      }

      if (daylightBoard && (name.includes('suede') || name.includes('charcoal'))) {
        const isTile = name.includes('charcoal');
        return new THREE.MeshStandardMaterial({
          name: m.name,
          color: new THREE.Color(isTile ? '#FAF6EE' : '#EFE9DA'),
          map: maps.marbleDiff,
          roughnessMap: maps.marbleRough,
          roughness: isTile ? 0.58 : 0.72,
          metalness: 0.02,
          envMapIntensity: 0.75,
        });
      }

      if (name.includes('obsidian')) {
        return new THREE.MeshPhysicalMaterial({
          name: m.name,
          color: new THREE.Color(daylightBoard ? '#292522' : '#181615'),
          roughness: 0.22,
          metalness: 0.10,
          clearcoat: 0.55,
          clearcoatRoughness: 0.16,
          envMapIntensity: 1.0,
        });
      }

      if (name.includes('gold') || name.includes('champagne') || name.includes('bronze') || name.includes('platinum')) {
        m.envMapIntensity = 1.15;
        m.roughness = Math.max(0.20, Math.min(0.36, m.roughness));
        m.metalness = Math.max(0.84, m.metalness);
        return m;
      }

      if (name.includes('ocean')) {
        const wm = new THREE.MeshPhysicalMaterial({
          name: m.name,
          color: new THREE.Color('#0E7490'),
          normalMap: maps.waterNormals,
          normalScale: new THREE.Vector2(0.8, 0.8),
          roughness: 0.08,
          metalness: 0.08,
          clearcoat: 0.9,
          clearcoatRoughness: 0.08,
          envMapIntensity: 1.2,
        });
        if (animatedWaterRefs) animatedWaterRefs.push(wm);
        return wm;
      }

      m.envMapIntensity = 0.85;
      return m;
    });

    obj.material = Array.isArray(obj.material) ? upgraded : upgraded[0];
  });
}
