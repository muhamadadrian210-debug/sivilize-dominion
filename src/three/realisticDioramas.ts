import * as THREE from 'three';
import type { DioramaType } from '../lib/types';
import type { LoadedPbrMaps } from './materialEnhancer';

function shadowable<T extends THREE.Object3D>(obj: T): T {
  obj.traverse((c) => {
    if (c instanceof THREE.Mesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return obj;
}

function makeGalleryPlinth(maps: LoadedPbrMaps, waterMat?: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  const baseWood = new THREE.Mesh(
    new THREE.CylinderGeometry(3.45, 3.68, 0.34, 64),
    new THREE.MeshPhysicalMaterial({
      color: '#B58963',
      map: maps.woodDiffuse,
      roughnessMap: maps.woodRoughness,
      bumpMap: maps.woodBump,
      bumpScale: 0.015,
      roughness: 0.44,
      clearcoat: 0.45,
    })
  );
  baseWood.position.y = 0.17;

  const brassRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.46, 0.045, 16, 80),
    new THREE.MeshStandardMaterial({ color: '#B58E4C', metalness: 0.88, roughness: 0.28 })
  );
  brassRing.rotation.x = Math.PI * 0.5;
  brassRing.position.y = 0.34;

  g.add(baseWood, brassRing);

  if (waterMat) {
    const sea = new THREE.Mesh(new THREE.CylinderGeometry(3.32, 3.34, 0.08, 64), waterMat);
    sea.position.y = 0.35;
    g.add(sea);
  }
  return shadowable(g);
}

function makeTree(x: number, y: number, z: number, kind: 'FLAMBOYAN' | 'PALM' | 'PINE' | 'SAVANNA', scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);

  if (kind === 'PALM') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.045, 0.58, 8),
      new THREE.MeshStandardMaterial({ color: '#7D5B3F', roughness: 0.9 })
    );
    trunk.position.y = 0.28;
    trunk.rotation.z = Math.sin(x * 7) * 0.14;
    g.add(trunk);
    const frondMat = new THREE.MeshStandardMaterial({ color: '#2F6F3E', roughness: 0.72, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 4), frondMat);
      frond.position.set(Math.cos(a) * 0.18, 0.56, Math.sin(a) * 0.18);
      frond.rotation.z = -Math.cos(a) * 1.15;
      frond.rotation.x = Math.sin(a) * 1.15;
      g.add(frond);
    }
  } else if (kind === 'PINE') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.045, 0.25, 8),
      new THREE.MeshStandardMaterial({ color: '#5A3D28', roughness: 0.9 })
    );
    trunk.position.y = 0.12;
    g.add(trunk);
    const foliage = new THREE.MeshStandardMaterial({ color: '#2A5934', roughness: 0.82 });
    for (let tier = 0; tier < 3; tier++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.20 - tier * 0.04, 0.26, 9), foliage);
      cone.position.y = 0.28 + tier * 0.14;
      g.add(cone);
    }
  } else {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.048, 0.24, 8),
      new THREE.MeshStandardMaterial({ color: '#694932', roughness: 0.9 })
    );
    trunk.position.y = 0.12;
    g.add(trunk);
    const canopyColor = kind === 'FLAMBOYAN' ? '#D94E1F' : '#4D7C0F';
    const secondColor = kind === 'FLAMBOYAN' ? '#4D7C0F' : '#65A30D';
    const blobs: Array<[number, number, number, number, string]> = [
      [0, 0.30, 0, 0.18, canopyColor],
      [0.10, 0.27, 0.06, 0.13, secondColor],
      [-0.10, 0.28, -0.05, 0.14, canopyColor],
    ];
    for (const [bx, by, bz, r, col] of blobs) {
      const c = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })
      );
      c.scale.set(1.25, 0.78, 1.25);
      c.position.set(bx, by, bz);
      g.add(c);
    }
  }
  return shadowable(g);
}

function makeVehicle(bodyColor: string, kind: 'SEDAN' | 'MIKROLET'): THREE.Group {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: bodyColor, roughness: 0.25, metalness: 0.32, clearcoat: 0.7 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#334B5E', roughness: 0.08, clearcoat: 0.9 });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#27272A', roughness: 0.85 });

  const chW = kind === 'MIKROLET' ? 0.18 : 0.17;
  const chL = kind === 'MIKROLET' ? 0.36 : 0.38;
  const chH = kind === 'MIKROLET' ? 0.11 : 0.075;

  const body = new THREE.Mesh(new THREE.BoxGeometry(chW, chH, chL), paint);
  body.position.y = 0.065;
  g.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(chW * 0.86, kind === 'MIKROLET' ? 0.085 : 0.065, chL * (kind === 'MIKROLET' ? 0.72 : 0.52)),
    glass
  );
  cabin.position.set(0, 0.065 + chH * 0.65, kind === 'MIKROLET' ? 0.02 : -0.02);
  g.add(cabin);

  if (kind === 'MIKROLET') {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(chW * 0.88, 0.018, chL * 0.74), new THREE.MeshStandardMaterial({ color: '#FAF8F5', roughness: 0.4 }));
    roof.position.set(0, 0.185, 0.02);
    g.add(roof);
  }

  const wheelGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.025, 12);
  wheelGeo.rotateZ(Math.PI * 0.5);
  for (const wx of [-chW * 0.48, chW * 0.48]) {
    for (const wz of [-chL * 0.32, chL * 0.32]) {
      const w = new THREE.Mesh(wheelGeo, tireMat);
      w.position.set(wx, 0.032, wz);
      g.add(w);
    }
  }
  return shadowable(g);
}

function makePhinisiSchooner(scale = 1): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  const woodHull = new THREE.MeshStandardMaterial({ color: '#6E4122', roughness: 0.65 });
  const deckWood = new THREE.MeshStandardMaterial({ color: '#B48456', roughness: 0.58 });
  const sailCloth = new THREE.MeshStandardMaterial({ color: '#FAF5E8', roughness: 0.85, side: THREE.DoubleSide });

  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.76), woodHull);
  hull.position.y = 0.07;
  const bow = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.30, 4), woodHull);
  bow.rotation.set(Math.PI * 0.5, Math.PI * 0.25, 0);
  bow.scale.set(0.95, 1, 0.65);
  bow.position.set(0, 0.09, -0.50);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.30), deckWood);
  cabin.position.set(0, 0.18, 0.14);
  const bowsprit = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.36, 8), woodHull);
  bowsprit.rotation.x = Math.PI * 0.42;
  bowsprit.position.set(0, 0.19, -0.62);
  g.add(hull, bow, cabin, bowsprit);

  for (const [mz, mh] of [[-0.14, 0.86], [0.18, 0.72]]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, mh, 10), woodHull);
    mast.position.set(0, 0.14 + mh * 0.5, mz);
    g.add(mast);

    const sailShape = new THREE.Shape();
    sailShape.moveTo(0, 0);
    sailShape.lineTo(0.28, -0.05);
    sailShape.lineTo(0.02, mh * 0.74);
    sailShape.closePath();
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), sailCloth);
    sail.rotation.y = Math.PI * 0.52;
    sail.position.set(0.01, 0.24, mz);
    g.add(sail);
  }
  return shadowable(g);
}

function makeAsphaltRoad(length: number, width: number, maps: LoadedPbrMaps, crosswalk = false): THREE.Group {
  const g = new THREE.Group();
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.03, width),
    new THREE.MeshStandardMaterial({
      color: '#5D6167',
      map: maps.asphaltDiff,
      roughnessMap: maps.asphaltRough,
      roughness: 0.84,
    })
  );
  g.add(road);

  const stripeMat = new THREE.MeshStandardMaterial({ color: '#F5F2EB', roughness: 0.6 });
  const dashCount = Math.max(3, Math.floor(length / 0.55));
  for (let i = 0; i < dashCount; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.034, 0.035), stripeMat);
    d.position.x = -length * 0.44 + (i / Math.max(1, dashCount - 1)) * length * 0.88;
    g.add(d);
  }
  if (crosswalk) {
    for (let z = -width * 0.36; z <= width * 0.36; z += 0.11) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.035, 0.055), stripeMat);
      cw.position.set(0, 0, z);
      g.add(cw);
    }
  }
  return shadowable(g);
}

// 1. KUPANG URBAN (Kelurahan Fatululi / Oebobo / Naikolan / Kelapa Lima)
function buildKupangUrban(maps: LoadedPbrMaps): THREE.Group {
  const g = makeGalleryPlinth(maps);
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(3.30, 3.32, 0.10, 64),
    new THREE.MeshStandardMaterial({ color: '#EAE1D0', map: maps.plasterDiff, roughness: 0.86 })
  );
  ground.position.y = 0.38;
  g.add(ground);

  const park = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 0.11, 1.9),
    new THREE.MeshStandardMaterial({ color: '#AFC282', map: maps.grassDiff, roughness: 0.86 })
  );
  park.position.set(0, 0.39, 1.25);
  g.add(park);

  const ave = makeAsphaltRoad(5.9, 0.84, maps, true);
  ave.position.set(0, 0.435, -0.30);
  g.add(ave);

  const rukoMat = new THREE.MeshStandardMaterial({ map: maps.rukoFacade, roughness: 0.58 });
  const roofMat = new THREE.MeshStandardMaterial({
    color: '#D87556',
    map: maps.roofDiff,
    normalMap: maps.roofNor,
    roughness: 0.65,
  });
  const awningColors = ['#1D4ED8', '#9A3412', '#166534', '#B45309'];

  const rukos: Array<[number, number, number, number, number, number]> = [
    [-1.75, -1.25, 0.78, 0.78, 0.68, 0],
    [-0.90, -1.28, 0.72, 0.96, 0.65, 1],
    [0.0, -1.32, 1.02, 1.15, 0.75, 2],
    [0.95, -1.28, 0.76, 0.88, 0.65, 3],
    [1.78, -1.22, 0.72, 0.74, 0.65, 0],
    [-1.35, 0.72, 0.84, 0.68, 0.66, 1],
    [1.35, 0.72, 0.88, 0.72, 0.66, 2],
  ];
  for (const [rx, rz, rw, rh, rd, ci] of rukos) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), rukoMat);
    b.position.set(rx, 0.43 + rh * 0.5, rz);
    g.add(b);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(rw, rd) * 0.76, 0.34, 4), roofMat);
    roof.rotation.y = Math.PI * 0.25;
    roof.position.set(rx, 0.43 + rh + 0.16, rz);
    g.add(roof);

    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(rw * 0.92, 0.04, 0.22),
      new THREE.MeshStandardMaterial({ color: awningColors[ci], roughness: 0.55 })
    );
    awning.rotation.x = rz < 0 ? 0.28 : -0.28;
    awning.position.set(rx, 0.72, rz + (rz < 0 ? rd * 0.56 : -rd * 0.56));
    g.add(awning);
  }

  const bemo = makeVehicle('#0F766E', 'MIKROLET');
  bemo.rotation.y = Math.PI * 0.5;
  bemo.position.set(-1.1, 0.45, -0.14);
  const sedan = makeVehicle('#F5F5F4', 'SEDAN');
  sedan.rotation.y = -Math.PI * 0.5;
  sedan.position.set(1.25, 0.45, -0.46);
  const suv = makeVehicle('#9A3412', 'SEDAN');
  suv.rotation.y = Math.PI * 0.5;
  suv.position.set(0.35, 0.45, -0.14);
  g.add(bemo, sedan, suv);

  for (const [tx, tz] of [[-2.3, 0.45], [-0.45, 0.62], [0.48, 0.62], [2.25, 0.40], [-2.2, -1.1], [2.3, -1.0]]) {
    g.add(makeTree(tx, 0.43, tz, 'FLAMBOYAN', 1.15));
  }

  return shadowable(g);
}

// 2. BAJO HARBOR (Labuan Bajo Marina / Pelabuhan Tenau / Lasiana / Maumere / Larantuka / Alor)
function buildBajoHarbor(maps: LoadedPbrMaps, animatedWaters: THREE.MeshStandardMaterial[]): THREE.Group {
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#1089A1',
    normalMap: maps.waterNormals,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 0.92,
  });
  animatedWaters.push(waterMat);
  const g = makeGalleryPlinth(maps, waterMat);

  const sandShore = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 2.35, 0.14, 32),
    new THREE.MeshStandardMaterial({ color: '#F5E7CB', map: maps.sandDiff, roughness: 0.88 })
  );
  sandShore.position.set(0.55, 0.42, -0.45);
  sandShore.scale.set(1.12, 1, 0.88);
  g.add(sandShore);

  const hillMat = new THREE.MeshStandardMaterial({ color: '#B4C988', map: maps.grassDiff, roughness: 0.86 });
  const rockMat = new THREE.MeshStandardMaterial({ color: '#A69A87', map: maps.rockDiff, normalMap: maps.rockNor, roughness: 0.88 });
  for (const [hx, hz, r, h] of [[0.85, -0.85, 1.55, 0.72], [1.45, -0.15, 1.12, 0.96], [-0.25, -1.20, 1.05, 0.65]]) {
    const baseCliff = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r, h * 0.55, 11), rockMat);
    baseCliff.position.set(hx, 0.42 + h * 0.25, hz);
    const greenTop = new THREE.Mesh(new THREE.ConeGeometry(r * 0.82, h * 0.75, 12), hillMat);
    greenTop.position.set(hx, 0.42 + h * 0.65, hz);
    g.add(baseCliff, greenTop);
  }

  const pierWood = new THREE.MeshStandardMaterial({ color: '#9D734E', map: maps.woodDiffuse, roughness: 0.72 });
  const pierMain = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.65), pierWood);
  pierMain.position.set(-0.55, 0.44, 0.85);
  pierMain.rotation.y = 0.24;
  const pierT = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.26), pierWood);
  pierT.position.set(-0.74, 0.44, 1.55);
  pierT.rotation.y = 0.24;
  g.add(pierMain, pierT);

  const p1 = makePhinisiSchooner(1.12);
  p1.position.set(-1.35, 0.40, 0.65);
  p1.rotation.y = -0.7;
  const p2 = makePhinisiSchooner(0.88);
  p2.position.set(0.35, 0.40, 1.85);
  p2.rotation.y = 0.95;
  g.add(p1, p2);

  const villaWall = new THREE.MeshStandardMaterial({ color: '#FAF4E8', map: maps.plasterDiff, roughness: 0.68 });
  const villaRoof = new THREE.MeshStandardMaterial({ color: '#C66647', map: maps.roofDiff, roughness: 0.72 });
  for (const [vx, vy, vz, rot] of [[0.35, 0.58, -0.35, 0.2], [1.15, 0.68, -0.75, -0.3], [-0.35, 0.54, -0.55, 0.45]]) {
    const vw = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.36), villaWall);
    vw.position.set(vx, vy, vz);
    vw.rotation.y = rot;
    const vr = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.22, 4), villaRoof);
    vr.position.set(vx, vy + 0.22, vz);
    vr.rotation.y = rot + Math.PI * 0.25;
    g.add(vw, vr);
  }
  for (const [px, py, pz] of [[-0.25, 0.46, 0.05], [0.82, 0.48, 0.15], [1.65, 0.50, -0.95], [-0.95, 0.46, -0.45]]) {
    g.add(makeTree(px, py, pz, 'PALM', 1.1));
  }

  return shadowable(g);
}

// 3. KOMODO ISLAND (Pulau Padar 3 crescent bays & Komodo National Park)
function buildKomodoIsland(maps: LoadedPbrMaps, animatedWaters: THREE.MeshStandardMaterial[]): THREE.Group {
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#0D7896',
    normalMap: maps.waterNormals,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: 0.08,
    metalness: 0.08,
    clearcoat: 0.9,
  });
  animatedWaters.push(waterMat);
  const g = makeGalleryPlinth(maps, waterMat);

  const savannaMat = new THREE.MeshStandardMaterial({ color: '#C9BA6E', map: maps.grassDiff, roughness: 0.86 });
  const rockMat = new THREE.MeshStandardMaterial({ color: '#9C8D79', map: maps.rockDiff, normalMap: maps.rockNor, roughness: 0.90 });
  const sandMat = new THREE.MeshStandardMaterial({ color: '#F6E0D0', map: maps.sandDiff, roughness: 0.90 });

  const arms: Array<[number, number, number, number, number]> = [
    [0.0, 0.0, 1.05, 1.42, 0.0],
    [-0.95, -0.85, 0.82, 1.00, 0.4],
    [1.15, -0.65, 0.78, 0.90, -0.35],
    [-0.15, 1.15, 0.88, 1.08, 0.15],
    [0.55, 0.55, 0.64, 0.76, -0.2],
  ];
  for (const [ax, az, r, h, rot] of arms) {
    const cliff = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 1.12, h * 0.48, 9), rockMat);
    cliff.position.set(ax, 0.42 + h * 0.2, az);
    cliff.rotation.y = rot;
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(r * 0.92, h * 0.82, 9), savannaMat);
    ridge.position.set(ax, 0.42 + h * 0.65, az);
    ridge.rotation.y = rot + 0.3;
    const beach = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.18, r * 1.24, 0.06, 16), sandMat);
    beach.position.set(ax * 0.92, 0.39, az * 0.92);
    g.add(beach, cliff, ridge);
  }

  const deckWood = new THREE.MeshStandardMaterial({ color: '#9D734E', map: maps.woodDiffuse, roughness: 0.75 });
  const pier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 1.15), deckWood);
  pier.position.set(-1.35, 0.43, 0.95);
  pier.rotation.y = 0.65;
  g.add(pier);

  const boat = makePhinisiSchooner(0.92);
  boat.position.set(-1.95, 0.40, 1.45);
  boat.rotation.y = -0.9;
  g.add(boat);

  for (const [tx, ty, tz] of [[-0.5, 0.62, -0.35], [0.68, 0.58, -0.2], [0.15, 0.65, 0.62]]) {
    g.add(makeTree(tx, ty, tz, 'SAVANNA', 0.95));
  }
  return shadowable(g);
}

// 4. SUMBA SAVANNA (Waingapu / Bukit Wairinding / Ratenggaro / Rote)
function buildSumbaSavanna(maps: LoadedPbrMaps): THREE.Group {
  const g = makeGalleryPlinth(maps);
  const savannaMat = new THREE.MeshStandardMaterial({ color: '#DDD08D', map: maps.grassDiff, roughness: 0.86 });
  const hillGreenMat = new THREE.MeshStandardMaterial({ color: '#9DB068', map: maps.grassDiff, roughness: 0.86 });

  const baseMeadow = new THREE.Mesh(new THREE.CylinderGeometry(3.30, 3.34, 0.14, 64), savannaMat);
  baseMeadow.position.y = 0.38;
  g.add(baseMeadow);

  for (const [hx, hz, rx, h, rz] of [
    [-1.25, -1.60, 1.45, 0.85, 1.0],
    [0.25, -1.80, 1.65, 1.05, 1.1],
    [1.45, -1.45, 1.25, 0.76, 1.0],
  ]) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(rx, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), hillGreenMat);
    hill.scale.set(1, h / rx, rz);
    hill.position.set(hx, 0.42, hz);
    g.add(hill);
  }

  const thatchMat = new THREE.MeshStandardMaterial({ color: '#8A6B4A', map: maps.grassDiff, roughness: 0.94 });
  const timberMat = new THREE.MeshStandardMaterial({ color: '#7D512F', map: maps.woodDiffuse, roughness: 0.78 });
  const bambooMat = new THREE.MeshStandardMaterial({ color: '#DFD2B8', map: maps.plasterDiff, roughness: 0.82 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: '#B8B0A0', map: maps.rockDiff, roughness: 0.85 });

  for (const [ux, uz, sc] of [[0, 0.35, 1.05], [-1.05, 0.72, 0.88], [1.10, 0.65, 0.92], [-0.15, 1.05, 0.82]]) {
    const stilts = new THREE.Mesh(new THREE.BoxGeometry(0.46 * sc, 0.24 * sc, 0.46 * sc), timberMat);
    stilts.position.set(ux, 0.44 + 0.12 * sc, uz);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.38 * sc, 0.22 * sc, 0.38 * sc), bambooMat);
    body.position.set(ux, 0.44 + 0.24 * sc, uz);
    const eave = new THREE.Mesh(new THREE.ConeGeometry(0.46 * sc, 0.24 * sc, 4), thatchMat);
    eave.rotation.y = Math.PI * 0.25;
    eave.position.set(ux, 0.44 + 0.34 * sc, uz);
    const tower = new THREE.Mesh(new THREE.ConeGeometry(0.24 * sc, 0.96 * sc, 4), thatchMat);
    tower.rotation.y = Math.PI * 0.25;
    tower.position.set(ux, 0.44 + 0.74 * sc, uz);
    g.add(stilts, body, eave, tower);
  }

  for (const [sx, sz] of [[-0.25, 1.55], [0.35, 1.55]]) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.24), stoneMat);
    slab.position.set(sx, 0.52, sz);
    const stele = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.06), stoneMat);
    stele.position.set(sx - 0.12, 0.60, sz);
    g.add(slab, stele);
  }

  for (const [tx, tz] of [[-1.9, 0.1], [1.9, 0.2], [-1.6, 1.2], [1.5, 1.1]]) {
    g.add(makeTree(tx, 0.44, tz, 'PALM', 1.0));
  }
  return shadowable(g);
}

// 5. FLORES VOLCANO (Danau Tiga Warna Kelimutu + Desa Adat Wae Rebo / Bajawa / Soe)
function buildFloresVolcano(maps: LoadedPbrMaps): THREE.Group {
  const g = makeGalleryPlinth(maps);
  const forestSlope = new THREE.MeshStandardMaterial({ color: '#7EA05E', map: maps.grassDiff, roughness: 0.86 });
  const rimRock = new THREE.MeshStandardMaterial({ color: '#9D8E7C', map: maps.rockDiff, normalMap: maps.rockNor, roughness: 0.90 });

  const baseTerrain = new THREE.Mesh(new THREE.CylinderGeometry(3.30, 3.34, 0.14, 64), forestSlope);
  baseTerrain.position.y = 0.38;
  g.add(baseTerrain);

  // Sculpted volcanic ridges with sloped crater faces facing the camera so ALL 3 lakes show clearly!
  const craters: Array<[number, number, number, number, string]> = [
    [-1.08, -0.62, 0.92, 0.74, '#139AB8'], // Tiwu Ata Mbupu (biru pirus)
    [0.18, -0.90, 1.08, 0.94, '#27B87D'],  // Tiwu Nuwa Muri Koo Fai (hijau zamrud)
    [1.18, -0.45, 0.84, 0.68, '#9A2E25'],  // Tiwu Ata Polo (merah tua vulkanik)
  ];
  for (const [cx, cz, r, h, lakeColor] of craters) {
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.68, r * 1.15, h * 0.86, 24), rimRock);
    outer.position.set(cx, 0.42 + h * 0.43, cz);
    const rimCollar = new THREE.Mesh(
      new THREE.TorusGeometry(r * 0.66, 0.065, 10, 24),
      rimRock
    );
    rimCollar.rotation.x = Math.PI * 0.5;
    rimCollar.position.set(cx, 0.42 + h * 0.88, cz);

    const lake = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.04, 24),
      new THREE.MeshPhysicalMaterial({ color: lakeColor, roughness: 0.10, clearcoat: 0.9 })
    );
    lake.position.set(cx, 0.42 + h * 0.875, cz);
    g.add(outer, rimCollar, lake);
  }

  // Wae Rebo / Bena conical Mbaru Niang ijuk thatch houses in green foreground valley
  const thatchMat = new THREE.MeshStandardMaterial({ color: '#5A4634', map: maps.grassDiff, roughness: 0.94 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#EFE5D4', map: maps.plasterDiff, roughness: 0.78 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#3E2723', roughness: 0.8 });
  for (const [wx, wz, sc] of [[-0.65, 1.08, 1.0], [0.22, 1.28, 0.92], [1.05, 1.02, 0.88]]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.24 * sc, 0.18 * sc, 16), wallMat);
    st.position.set(wx, 0.45 + 0.09 * sc, wz);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.08 * sc, 0.12 * sc, 0.04), doorMat);
    door.position.set(wx, 0.45 + 0.06 * sc, wz + 0.23 * sc);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.39 * sc, 0.72 * sc, 18), thatchMat);
    roof.position.set(wx, 0.45 + 0.46 * sc, wz);
    g.add(st, door, roof);
  }

  for (const [px, pz] of [[-1.85, 0.45], [-1.55, 1.15], [1.75, 0.85], [-0.15, 0.35], [1.85, 0.15]]) {
    g.add(makeTree(px, 0.44, pz, 'PINE', 1.1));
  }
  return shadowable(g);
}

// 6. INFRA TRANSIT (Bandara El Tari Kupang / Bandara Komodo / PLN Grid)
function buildInfraTransit(maps: LoadedPbrMaps): THREE.Group {
  const g = makeGalleryPlinth(maps);
  const apron = new THREE.Mesh(
    new THREE.CylinderGeometry(3.30, 3.34, 0.12, 64),
    new THREE.MeshStandardMaterial({ color: '#CCC5B8', map: maps.plasterDiff, roughness: 0.82 })
  );
  apron.position.y = 0.38;
  g.add(apron);

  const runway = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.04, 5.45),
    new THREE.MeshStandardMaterial({ map: maps.runwayMarking, roughness: 0.78 })
  );
  runway.rotation.y = Math.PI * 0.5;
  runway.position.set(0, 0.445, 0.65);
  g.add(runway);

  const glassFacade = new THREE.MeshPhysicalMaterial({ map: maps.curtainWallGlass, roughness: 0.16, clearcoat: 0.75 });
  const metalRoof = new THREE.MeshStandardMaterial({ color: '#E2DFD9', metalness: 0.55, roughness: 0.32 });

  const terminal = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.44, 0.92), glassFacade);
  terminal.position.set(-0.25, 0.66, -1.05);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.80, 0.08, 1.16), metalRoof);
  canopy.position.set(-0.25, 0.90, -1.00);
  g.add(terminal, canopy);

  const atcStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.15, 16), new THREE.MeshStandardMaterial({ color: '#F0ECE3', roughness: 0.5 }));
  atcStem.position.set(1.55, 1.00, -1.05);
  const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.24, 16), glassFacade);
  atcCab.position.set(1.55, 1.66, -1.05);
  const atcCap = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.05, 16), metalRoof);
  atcCap.position.set(1.55, 1.80, -1.05);
  g.add(atcStem, atcCab, atcCap);

  const planeMat = new THREE.MeshPhysicalMaterial({ color: '#FAF8F5', roughness: 0.25, clearcoat: 0.6 });
  const tailMat = new THREE.MeshStandardMaterial({ color: '#9A3412', roughness: 0.35 });
  const plane = new THREE.Group();
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.25, 16), planeMat);
  fuselage.rotation.z = Math.PI * 0.5;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 16), planeMat);
  nose.rotation.z = -Math.PI * 0.5;
  nose.position.x = 0.74;
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 1.28), planeMat);
  wing.position.set(0.05, -0.02, 0);
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.03), tailMat);
  tailFin.position.set(-0.52, 0.16, 0);
  plane.add(fuselage, nose, wing, tailFin);
  plane.position.set(-0.2, 0.62, 0.65);
  plane.rotation.y = 0.04;
  g.add(plane);

  return shadowable(g);
}

// 7. METROPOLIS (Jakarta SCBD / Surabaya / Tokyo / New York)
function buildMetropolis(maps: LoadedPbrMaps): THREE.Group {
  const g = makeGalleryPlinth(maps);
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(3.30, 3.34, 0.14, 64),
    new THREE.MeshStandardMaterial({ color: '#DCD5C8', map: maps.marbleDiff, roughnessMap: maps.marbleRough, roughness: 0.60 })
  );
  plaza.position.y = 0.38;
  g.add(plaza);

  const roadX = makeAsphaltRoad(5.9, 0.88, maps, true);
  roadX.position.set(0, 0.445, 0.42);
  const roadZ = makeAsphaltRoad(4.8, 0.72, maps, true);
  roadZ.rotation.y = Math.PI * 0.5;
  roadZ.position.set(-0.85, 0.442, 0);
  g.add(roadX, roadZ);

  const glassMat = new THREE.MeshPhysicalMaterial({
    map: maps.curtainWallGlass,
    roughness: 0.18,
    metalness: 0.22,
    clearcoat: 0.65,
  });
  const graniteMat = new THREE.MeshStandardMaterial({
    map: maps.curtainWallConcrete,
    roughness: 0.50,
    metalness: 0.08,
  });
  const trimSteel = new THREE.MeshStandardMaterial({ color: '#454C54', metalness: 0.7, roughness: 0.32 });

  const towers: Array<[number, number, number, number, number, boolean, boolean]> = [
    [0.25, -0.82, 0.86, 2.25, 0.86, true, true],
    [1.35, -0.68, 0.72, 1.68, 0.68, false, false],
    [-1.65, -0.78, 0.76, 1.82, 0.74, true, false],
    [1.25, 1.25, 0.74, 1.32, 0.68, true, false],
    [-0.08, -1.68, 0.68, 1.44, 0.66, false, false],
    [-1.78, 1.25, 0.70, 1.15, 0.66, false, false],
  ];

  for (const [tx, tz, tw, th, td, isGlass, hasSpire] of towers) {
    const facadeMat = isGlass ? glassMat : graniteMat;
    const podium = new THREE.Mesh(new THREE.BoxGeometry(tw * 1.16, 0.24, td * 1.16), trimSteel);
    podium.position.set(tx, 0.44 + 0.12, tz);
    g.add(podium);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(tw, th * 0.76, td), facadeMat);
    shaft.position.set(tx, 0.44 + 0.24 + th * 0.38, tz);
    g.add(shaft);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.76, th * 0.24, td * 0.76), facadeMat);
    crown.position.set(tx, 0.44 + 0.24 + th * 0.76 + th * 0.12, tz);
    g.add(crown);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.80, 0.04, td * 0.80), trimSteel);
    parapet.position.set(tx, 0.44 + 0.24 + th + 0.02, tz);
    g.add(parapet);

    if (hasSpire) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.045, 0.62, 12), trimSteel);
      spire.position.set(tx, 0.44 + 0.24 + th + 0.33, tz);
      g.add(spire);
    }
  }

  for (const [vx, vz, rot, col] of [
    [-1.5, 0.25, Math.PI * 0.5, '#1C1917'],
    [0.7, 0.60, -Math.PI * 0.5, '#FAF8F5'],
    [1.65, 0.25, Math.PI * 0.5, '#9A3412'],
  ] as Array<[number, number, number, string]>) {
    const car = makeVehicle(col, 'SEDAN');
    car.rotation.y = rot;
    car.position.set(vx, 0.455, vz);
    g.add(car);
  }
  for (const [tx, tz] of [[0.25, 1.38], [-0.30, 1.38], [2.15, -0.05]]) {
    g.add(makeTree(tx, 0.44, tz, 'SAVANNA', 0.95));
  }
  return shadowable(g);
}

// 8. HERITAGE HIGHLAND (Yogyakarta / Bandung / Zurich / Paris)
function buildHeritageHighland(maps: LoadedPbrMaps, animatedWaters: THREE.MeshStandardMaterial[]): THREE.Group {
  const g = makeGalleryPlinth(maps);
  const stoneFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(3.30, 3.34, 0.14, 64),
    new THREE.MeshStandardMaterial({ color: '#EBE3D5', map: maps.marbleDiff, roughness: 0.65 })
  );
  stoneFloor.position.y = 0.38;
  g.add(stoneFloor);

  const riverMat = new THREE.MeshPhysicalMaterial({
    color: '#1E7A84',
    normalMap: maps.waterNormals,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.09,
    clearcoat: 0.85,
  });
  animatedWaters.push(riverMat);

  const canal = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 0.92), riverMat);
  canal.position.set(0, 0.40, 1.05);
  g.add(canal);

  const bridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.16, 1.26),
    new THREE.MeshStandardMaterial({ color: '#DED6C8', map: maps.marbleDiff, roughness: 0.62 })
  );
  bridge.position.set(0, 0.48, 1.05);
  g.add(bridge);

  const limestone = new THREE.MeshStandardMaterial({ color: '#F2EBE0', map: maps.plasterDiff, roughness: 0.62 });
  const slateRoof = new THREE.MeshStandardMaterial({ color: '#586470', map: maps.roofDiff, roughness: 0.58 });

  const hall = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 0.95), limestone);
  hall.position.set(-0.25, 0.75, -0.35);
  const mansard = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.44, 4), slateRoof);
  mansard.rotation.y = Math.PI * 0.25;
  mansard.position.set(-0.25, 1.26, -0.35);
  g.add(hall, mansard);

  for (let i = -3; i <= 2; i++) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.56, 12), limestone);
    col.position.set(-0.25 + i * 0.22 + 0.11, 0.73, 0.16);
    g.add(col);
  }

  const clockTower = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.42, 0.42), limestone);
  clockTower.position.set(0.95, 1.15, -0.35);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.52, 8), slateRoof);
  spire.position.set(0.95, 2.12, -0.35);
  g.add(clockTower, spire);

  const mountainMat = new THREE.MeshStandardMaterial({ color: '#8A8B82', map: maps.rockDiff, roughness: 0.88 });
  for (const [mx, mz, r, h] of [[-1.35, -1.45, 0.95, 1.28], [0.05, -1.65, 1.12, 1.52], [1.45, -1.40, 0.92, 1.18]]) {
    const pk = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mountainMat);
    pk.position.set(mx, 0.44 + h * 0.5, mz);
    g.add(pk);
  }

  for (const [px, pz] of [[-1.75, 0.25], [-1.45, -0.35], [1.65, 0.15], [1.90, -0.45]]) {
    g.add(makeTree(px, 0.44, pz, 'PINE', 1.12));
  }
  return shadowable(g);
}

export function buildAllDioramas(
  maps: LoadedPbrMaps,
  animatedWaters: THREE.MeshStandardMaterial[]
): Record<DioramaType, THREE.Group> {
  return {
    KUPANG_URBAN: buildKupangUrban(maps),
    BAJO_HARBOR: buildBajoHarbor(maps, animatedWaters),
    KOMODO_ISLAND: buildKomodoIsland(maps, animatedWaters),
    SUMBA_SAVANNA: buildSumbaSavanna(maps),
    FLORES_VOLCANO: buildFloresVolcano(maps),
    INFRA_TRANSIT: buildInfraTransit(maps),
    METROPOLIS: buildMetropolis(maps),
    HERITAGE_HIGHLAND: buildHeritageHighland(maps, animatedWaters),
  };
}
