import * as CANNON from 'cannon-es';
import * as THREE from 'three';

export interface DiceFrame {
  p1: THREE.Vector3;
  q1: THREE.Quaternion;
  p2: THREE.Vector3;
  q2: THREE.Quaternion;
  impactStrength: number;
}

export interface SimulatedDiceRoll {
  frames: DiceFrame[];
  offsetQ1: THREE.Quaternion;
  offsetQ2: THREE.Quaternion;
}

// Pip face normals in local die coordinates before any offset rotation:
// 1 -> +Y, 6 -> -Y, 2 -> +Z, 5 -> -Z, 3 -> +X, 4 -> -X
const VALUE_LOCAL_NORMALS: Record<number, THREE.Vector3> = {
  1: new THREE.Vector3(0, 1, 0),
  6: new THREE.Vector3(0, -1, 0),
  2: new THREE.Vector3(0, 0, 1),
  5: new THREE.Vector3(0, 0, -1),
  3: new THREE.Vector3(1, 0, 0),
  4: new THREE.Vector3(-1, 0, 0),
};

const CARDINAL_AXES = [
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, -1, 0),
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(-1, 0, 0),
  new THREE.Vector3(0, 0, 1),
  new THREE.Vector3(0, 0, -1),
];

function computeCubeOffsetForTargetTop(simEndQ: THREE.Quaternion, targetValue: number): THREE.Quaternion {
  const worldUpInSimLocal = new THREE.Vector3(0, 1, 0).applyQuaternion(simEndQ.clone().invert());
  let bestLocalAxis = CARDINAL_AXES[0];
  let bestDot = -2;
  for (const axis of CARDINAL_AXES) {
    const d = axis.dot(worldUpInSimLocal);
    if (d > bestDot) {
      bestDot = d;
      bestLocalAxis = axis;
    }
  }
  const desiredLocalNormal = VALUE_LOCAL_NORMALS[targetValue] ?? VALUE_LOCAL_NORMALS[1];
  const dot = desiredLocalNormal.dot(bestLocalAxis);
  if (dot > 0.999) {
    return new THREE.Quaternion();
  }
  if (dot < -0.999) {
    const ortho = Math.abs(desiredLocalNormal.y) > 0.5 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    return new THREE.Quaternion().setFromAxisAngle(ortho, Math.PI);
  }
  return new THREE.Quaternion().setFromUnitVectors(desiredLocalNormal, bestLocalAxis);
}

/**
 * Runs a full rigid-body cannon-es simulation (gravity, bounces inside board walls,
 * die-to-die collisions) and returns smooth frames plus exact 90-degree cube symmetry
 * offsets so the resting top pips match the authoritative server roll [die1, die2].
 */
export function simulateDiceRoll(targetDie1: number, targetDie2: number, seedHint = Date.now()): SimulatedDiceRoll {
  const world = new CANNON.World({
    gravity: new CANNON.Vec3(0, -28, 0),
  });
  world.broadphase = new CANNON.SAPBroadphase(world);

  const diceMat = new CANNON.Material('dice');
  const floorMat = new CANNON.Material('floor');
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, floorMat, {
      restitution: 0.44,
      friction: 0.36,
    })
  );
  world.addContactMaterial(
    new CANNON.ContactMaterial(diceMat, diceMat, {
      restitution: 0.52,
      friction: 0.28,
    })
  );

  // Tabletop plane at y = 0.23
  const floor = new CANNON.Body({ mass: 0, material: floorMat });
  floor.addShape(new CANNON.Plane());
  floor.quaternion.setFromEuler(-Math.PI * 0.5, 0, 0);
  floor.position.set(0, 0.23, 0);
  world.addBody(floor);

  // Invisible inner board courtyard walls (keep dice inside [-3.4, 3.4])
  const wallDefs: Array<[number, number, number, number, number, number]> = [
    [0, 1.5, -3.5, 0, 0, 0],
    [0, 1.5, 3.5, 0, Math.PI, 0],
    [-3.5, 1.5, 0, 0, Math.PI * 0.5, 0],
    [3.5, 1.5, 0, 0, -Math.PI * 0.5, 0],
  ];
  for (const [wx, wy, wz, rx, ry, rz] of wallDefs) {
    const wb = new CANNON.Body({ mass: 0, material: floorMat });
    wb.addShape(new CANNON.Plane());
    wb.position.set(wx, wy, wz);
    wb.quaternion.setFromEuler(rx, ry, rz);
    world.addBody(wb);
  }

  // Pseudo-random seeded generator so roll trajectories look lively & varied
  let s = (seedHint ^ 0x9e3779b9) >>> 0;
  const rng = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const half = 0.31;
  const createDieBody = (px: number, py: number, pz: number, vx: number, vz: number) => {
    const b = new CANNON.Body({
      mass: 1.4,
      material: diceMat,
      shape: new CANNON.Box(new CANNON.Vec3(half, half, half)),
      linearDamping: 0.18,
      angularDamping: 0.24,
    });
    b.position.set(px, py, pz);
    b.velocity.set(vx, -1.8 - rng() * 2.2, vz);
    b.angularVelocity.set(
      (rng() > 0.5 ? 1 : -1) * (10 + rng() * 11),
      (rng() - 0.5) * 14,
      (rng() > 0.5 ? 1 : -1) * (10 + rng() * 11)
    );
    b.quaternion.setFromEuler(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    return b;
  };

  const startSide = rng() > 0.5 ? -1 : 1;
  const b1 = createDieBody(-2.3 * startSide, 2.55, 1.9, 3.6 * startSide, -2.5 - rng() * 1.4);
  const b2 = createDieBody(-1.6 * startSide, 2.85, 2.4, 3.1 * startSide, -3.0 - rng() * 1.4);
  world.addBody(b1);
  world.addBody(b2);

  let impactThisStep = 0;
  const onCollide = (e: { contact: CANNON.ContactEquation }) => {
    const relV = Math.abs(e.contact.getImpactVelocityAlongNormal());
    if (relV > 1.4) {
      impactThisStep = Math.max(impactThisStep, relV);
    }
  };
  b1.addEventListener('collide', onCollide);
  b2.addEventListener('collide', onCollide);

  const frames: DiceFrame[] = [];
  const totalSteps = 86;
  for (let i = 0; i < totalSteps; i++) {
    impactThisStep = 0;
    world.step(1 / 60);
    // Gently increase damping near end of throw so dice come to a crisp flat rest
    if (i > 58) {
      b1.angularVelocity.scale(0.84, b1.angularVelocity);
      b2.angularVelocity.scale(0.84, b2.angularVelocity);
      b1.velocity.x *= 0.86;
      b1.velocity.z *= 0.86;
      b2.velocity.x *= 0.86;
      b2.velocity.z *= 0.86;
    }
    frames.push({
      p1: new THREE.Vector3(b1.position.x, b1.position.y, b1.position.z),
      q1: new THREE.Quaternion(b1.quaternion.x, b1.quaternion.y, b1.quaternion.z, b1.quaternion.w),
      p2: new THREE.Vector3(b2.position.x, b2.position.y, b2.position.z),
      q2: new THREE.Quaternion(b2.quaternion.x, b2.quaternion.y, b2.quaternion.z, b2.quaternion.w),
      impactStrength: impactThisStep,
    });
  }

  // Guarantee final frame lies flat flush on board floor y = 0.23 + half = 0.54
  const last = frames[frames.length - 1];
  const offsetQ1 = computeCubeOffsetForTargetTop(last.q1, targetDie1);
  const offsetQ2 = computeCubeOffsetForTargetTop(last.q2, targetDie2);
  return { frames, offsetQ1, offsetQ2 };
}

/**
 * Builds a high-craft physical bone-ivory & brushed-brass 3D die with crisp recessed dark pips
 * matching VALUE_LOCAL_NORMALS (1:+Y, 6:-Y, 2:+Z, 5:-Z, 3:+X, 4:-X).
 */
export function createRealisticDieMesh(accentColor = '#9A3412'): THREE.Group {
  const group = new THREE.Group();
  const bodyGeo = new THREE.BoxGeometry(0.62, 0.62, 0.62, 4, 4, 4);
  // Subtle rounded chamfer by pushing vertices slightly toward a superellipsoid
  const pos = bodyGeo.attributes.position;
  const v = new THREE.Vector3();
  const rInner = 0.24;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const clamped = new THREE.Vector3(
      THREE.MathUtils.clamp(v.x, -rInner, rInner),
      THREE.MathUtils.clamp(v.y, -rInner, rInner),
      THREE.MathUtils.clamp(v.z, -rInner, rInner)
    );
    const diff = v.clone().sub(clamped);
    if (diff.lengthSq() > 0.00001) {
      diff.normalize().multiplyScalar(0.072);
      v.copy(clamped).add(diff);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  bodyGeo.computeVertexNormals();

  const ivoryMat = new THREE.MeshPhysicalMaterial({
    color: '#F7F3E8',
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.78,
    clearcoatRoughness: 0.14,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, ivoryMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  const pipMatDark = new THREE.MeshStandardMaterial({
    color: '#1C1917',
    roughness: 0.3,
    metalness: 0.2,
  });
  const pipMatOne = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.28,
    metalness: 0.25,
  });

  const off = 0.145;
  const d = 0.308;
  const pipGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.016, 18);

  const addPip = (x: number, y: number, z: number, rx: number, rz: number, big = false, crimson = false) => {
    const m = new THREE.Mesh(pipGeo, crimson ? pipMatOne : pipMatDark);
    if (big) m.scale.set(1.35, 1, 1.35);
    m.position.set(x, y, z);
    m.rotation.set(rx, 0, rz);
    group.add(m);
  };

  // 1 (+Y)
  addPip(0, d, 0, 0, 0, true, true);
  // 6 (-Y)
  for (const sx of [-off, off]) {
    for (const sz of [-off, 0, off]) addPip(sx, -d, sz, Math.PI, 0);
  }
  // 2 (+Z)
  addPip(-off, -off, d, Math.PI * 0.5, 0);
  addPip(off, off, d, Math.PI * 0.5, 0);
  // 5 (-Z)
  addPip(0, 0, -d, -Math.PI * 0.5, 0);
  for (const sx of [-off, off]) {
    for (const sy of [-off, off]) addPip(sx, sy, -d, -Math.PI * 0.5, 0);
  }
  // 3 (+X)
  addPip(d, 0, 0, 0, -Math.PI * 0.5);
  addPip(d, -off, -off, 0, -Math.PI * 0.5);
  addPip(d, off, off, 0, -Math.PI * 0.5);
  // 4 (-X)
  for (const sy of [-off, off]) {
    for (const sz of [-off, off]) addPip(-d, sy, sz, 0, Math.PI * 0.5);
  }

  return group;
}

export function playDiceHitSound(strength: number): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const freq = 180 + Math.min(400, strength * 36);
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(95, ctx.currentTime + 0.045);
    const vol = Math.min(0.11, 0.015 + strength * 0.008);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + 0.055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
    setTimeout(() => { void ctx.close(); }, 120);
  } catch {
    // ignore browser audio restriction
  }
}

export function playPawnStepSound(stepIdx: number): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340 + (stepIdx % 5) * 32, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(170, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.045, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0005, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
    setTimeout(() => { void ctx.close(); }, 130);
  } catch {
    // ignore
  }
}
