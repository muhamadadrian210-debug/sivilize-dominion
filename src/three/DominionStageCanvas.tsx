import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import gsap from 'gsap';
import type { MatchState } from '../../api/_lib/rules';
import { CLIENT_TILES, type ScreenView } from '../lib/types';
import { enhanceGlbMaterials, loadAllPbrTextures } from './materialEnhancer';

export type CameraPreset = 'ISOMETRIC' | 'TOP' | 'CINE';

interface Props {
  screen: ScreenView;
  matchState: MatchState | null;
  cameraPreset: CameraPreset;
  encounterBiome: 'COASTAL_SAVANNA' | 'MEGACITY' | 'ALPINE';
  vaultInspectItem: string;
  boardTheme: string;
  onWebglStatus?: (ok: boolean) => void;
}

function tileWorldPose(idx: number): { pos: THREE.Vector3; rotY: number; corner: boolean } {
  let x = 0;
  let z = 0;
  let rotY = 0;
  let corner = false;
  if (idx === 0) {
    x = 5.5; z = 5.5; rotY = 0; corner = true;
  } else if (idx < 10) {
    x = 5.0 - idx; z = 5.5; rotY = 0;
  } else if (idx === 10) {
    x = -5.5; z = 5.5; rotY = -Math.PI * 0.5; corner = true;
  } else if (idx < 20) {
    x = -5.5; z = 5.0 - (idx - 10); rotY = -Math.PI * 0.5;
  } else if (idx === 20) {
    x = -5.5; z = -5.5; rotY = Math.PI; corner = true;
  } else if (idx < 30) {
    x = -5.0 + (idx - 20); z = -5.5; rotY = Math.PI;
  } else if (idx === 30) {
    x = 5.5; z = -5.5; rotY = Math.PI * 0.5; corner = true;
  } else {
    x = 5.5; z = -5.0 + (idx - 30); rotY = Math.PI * 0.5;
  }
  return { pos: new THREE.Vector3(x, 0.21, z), rotY, corner };
}

function makeTileLabelPlane(shortName: string, price: number): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 192);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortName, 128, price > 0 ? 74 : 96, 232);
    if (price > 0) {
      ctx.fillStyle = '#F3E5AB';
      ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.fillText(`$${Math.round(price / 1000)}K`, 128, 124, 232);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(0.86, 0.72);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI * 0.5;
  return mesh;
}

function diceQuatForTop(val: number, yaw: number): THREE.Quaternion {
  const e = new THREE.Euler();
  switch (val) {
    case 1: e.set(0, 0, 0); break;
    case 6: e.set(Math.PI, 0, 0); break;
    case 2: e.set(-Math.PI * 0.5, 0, 0); break;
    case 5: e.set(Math.PI * 0.5, 0, 0); break;
    case 3: e.set(0, 0, Math.PI * 0.5); break;
    case 4: e.set(0, 0, -Math.PI * 0.5); break;
    default: e.set(0, 0, 0);
  }
  const baseQ = new THREE.Quaternion().setFromEuler(e);
  const yawQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  return yawQ.multiply(baseQ);
}

function playDiceClatterAudio(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [0, 0.14, 0.30, 0.48].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(i === 3 ? 660 : 320 + i * 75, ctx.currentTime + offset);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + offset + (i === 3 ? 0.18 : 0.06));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.22);
    });
    setTimeout(() => { void ctx.close(); }, 950);
  } catch {
    // Ignore autoplay restriction
  }
}

export const DominionStageCanvas: React.FC<Props> = ({
  screen,
  matchState,
  cameraPreset,
  encounterBiome,
  vaultInspectItem,
  onWebglStatus,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ screen, matchState, cameraPreset, encounterBiome, vaultInspectItem });
  stateRef.current = { screen, matchState, cameraPreset, encounterBiome, vaultInspectItem };

  const sceneApiRef = useRef<{
    applyScreenChange: (s: ScreenView, preset: CameraPreset, biome: string, inspect: string) => void;
    syncMatchObjects: (ms: MatchState | null) => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      onWebglStatus?.(false);
      return;
    }

    onWebglStatus?.(true);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#080C14', 0.016);

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      140
    );
    camera.position.set(0, 3.8, 9.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minDistance = 6;
    controls.maxDistance = 30;
    controls.enabled = false;

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth || 1600, container.clientHeight || 900),
      0.26,
      0.38,
      0.86
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Environment & Lighting (Fallback RoomEnvironment immediately -> upgraded to Royal Esplanade 1K HDR)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = roomEnvTex;
    scene.background = new THREE.Color('#080C14');

    const hdrLoader = new RGBELoader();
    hdrLoader.load('/textures/royal_esplanade_1k.hdr', (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      scene.environment = hdr;
      scene.background = hdr;
      scene.backgroundBlurriness = 0.62;
      scene.backgroundIntensity = 0.28;
    });

    const keyLight = new THREE.DirectionalLight('#FFE4B8', 2.15);
    keyLight.position.set(11, 17, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 48;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#3B82F6', 0.55);
    fillLight.position.set(-14, 9, -11);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight('#F3D078', 5.5, 22, 1.5);
    rimLight.position.set(0, 6.2, 0);
    scene.add(rimLight);

    // Subtle luxury ambient dust motes
    const dustCount = 90;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 18;
      dustPos[i * 3 + 1] = Math.random() * 7 + 0.3;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: '#F3E5AB', size: 0.045, transparent: true, opacity: 0.45 })
    );
    scene.add(dustPoints);

    const pbrMaps = loadAllPbrTextures();
    const animatedWaters: THREE.MeshStandardMaterial[] = [];
    const gltf = new GLTFLoader();

    // Stage Groups for All 8 Reference Panels
    const menuGroup = new THREE.Group();
    const lobbyGroup = new THREE.Group();
    const boardGroup = new THREE.Group();
    const encounterGroup = new THREE.Group();
    const auctionGroup = new THREE.Group();
    const tradeGroup = new THREE.Group();
    const vaultGroup = new THREE.Group();
    const tournamentGroup = new THREE.Group();
    [menuGroup, lobbyGroup, boardGroup, encounterGroup, auctionGroup, tradeGroup, vaultGroup, tournamentGroup].forEach((g) => {
      g.visible = false;
      scene.add(g);
    });

    // --- STAGE 1: MENU GLOBE (Real 2K Earth + Lights + Armillary Rings) ---
    const menuDesk = new THREE.Mesh(
      new THREE.CylinderGeometry(7.5, 7.8, 0.35, 64),
      new THREE.MeshPhysicalMaterial({ color: '#4B2D18', map: pbrMaps.woodDiffuse, roughnessMap: pbrMaps.woodRoughness, clearcoat: 0.6, roughness: 0.38 })
    );
    menuDesk.position.set(0.5, -0.18, 0);
    menuDesk.receiveShadow = true;
    menuGroup.add(menuDesk);

    const globePedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.35, 0.25, 48),
      new THREE.MeshStandardMaterial({ color: '#D4AF37', metalness: 0.95, roughness: 0.20, envMapIntensity: 1.7 })
    );
    globePedestal.position.set(0.65, 0.14, 0);
    menuGroup.add(globePedestal);

    const globePivot = new THREE.Group();
    globePivot.position.set(0.65, 2.25, 0);
    menuGroup.add(globePivot);

    const earthMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.42, 64, 48),
      new THREE.MeshPhysicalMaterial({
        map: pbrMaps.earthMap,
        normalMap: pbrMaps.earthNormal,
        normalScale: new THREE.Vector2(1.4, 1.4),
        emissiveMap: pbrMaps.earthLights,
        emissive: new THREE.Color('#F3D078'),
        emissiveIntensity: 1.45,
        roughness: 0.35,
        metalness: 0.22,
        clearcoat: 0.45,
        envMapIntensity: 1.3,
      })
    );
    earthMesh.castShadow = true;
    globePivot.add(earthMesh);

    const ringMat = new THREE.MeshStandardMaterial({ color: '#D4AF37', metalness: 0.96, roughness: 0.16, envMapIntensity: 1.8 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.032, 16, 80), ringMat);
    ring1.rotation.set(Math.PI * 0.12, Math.PI * 0.15, 0);
    globePivot.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.022, 14, 80), ringMat);
    ring2.rotation.set(Math.PI * 0.52, 0, Math.PI * 0.08);
    globePivot.add(ring2);

    // City Beacon Nodes on Globe
    const beaconGeo = new THREE.SphereGeometry(0.045, 16, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#F3E5AB' });
    [
      [-6.2, 106.8],
      [-8.6, 121.0],
      [35.7, 139.7],
      [47.4, 8.5],
      [40.7, -74.0],
    ].forEach(([lat, lon]) => {
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon + 180);
      const b = new THREE.Mesh(beaconGeo, beaconMat);
      b.position.set(
        -1.45 * Math.sin(phi) * Math.cos(theta),
        1.45 * Math.cos(phi),
        1.45 * Math.sin(phi) * Math.sin(theta)
      );
      earthMesh.add(b);
    });

    // --- STAGE 2: LOBBY 4 PAWNS ON TACTICAL WORLD DISC ---
    const lobbyMapDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 6.0, 0.2, 64),
      new THREE.MeshPhysicalMaterial({
        map: pbrMaps.earthMap,
        emissiveMap: pbrMaps.earthLights,
        emissive: new THREE.Color('#D4AF37'),
        emissiveIntensity: 1.2,
        roughness: 0.25,
        metalness: 0.4,
        clearcoat: 0.8,
      })
    );
    lobbyMapDisc.position.set(0, -0.1, 0);
    lobbyGroup.add(lobbyMapDisc);

    const lobbyPawnHolder = new THREE.Group();
    lobbyGroup.add(lobbyPawnHolder);

    // --- STAGE 3: FULL 3D LUXURY BOARD + DICE + PAWNS + BUILDINGS ---
    gltf.load('/models/luxury_board_table.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, animatedWaters);
      boardGroup.add(res.scene);
    });

    // 40 Crisp Tile Labels + Ownership Bezel Glow Bars
    const ownerMarkers: Record<number, THREE.Mesh> = {};
    CLIENT_TILES.forEach((t) => {
      const pose = tileWorldPose(t.index);
      const lbl = makeTileLabelPlane(t.short, t.price);
      const radial = new THREE.Vector3(-Math.sin(pose.rotY), 0, -Math.cos(pose.rotY)).multiplyScalar(pose.corner ? 0 : -0.18);
      lbl.position.set(pose.pos.x + radial.x, 0.23, pose.pos.z + radial.z);
      lbl.rotation.z = pose.rotY;
      boardGroup.add(lbl);

      if (t.price > 0) {
        const mk = new THREE.Mesh(
          new THREE.BoxGeometry(0.86, 0.03, 0.14),
          new THREE.MeshStandardMaterial({ color: '#1E293B', metalness: 0.7, roughness: 0.25 })
        );
        const outer = new THREE.Vector3(Math.sin(pose.rotY), 0, Math.cos(pose.rotY)).multiplyScalar(0.85);
        mk.position.set(pose.pos.x + outer.x, 0.215, pose.pos.z + outer.z);
        mk.rotation.y = pose.rotY;
        mk.visible = false;
        boardGroup.add(mk);
        ownerMarkers[t.index] = mk;
      }
    });

    gltf.load('/models/chance_deck_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      res.scene.position.set(-2.35, 0.24, 2.35);
      res.scene.rotation.y = -Math.PI * 0.25;
      boardGroup.add(res.scene);
    });

    let vaultDoorPivot: THREE.Object3D | null = null;
    gltf.load('/models/community_vault_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      res.scene.position.set(2.35, 0.24, -2.35);
      res.scene.rotation.y = -Math.PI * 0.25;
      vaultDoorPivot = res.scene.getObjectByName('VaultDoorPivot') ?? null;
      boardGroup.add(res.scene);
    });

    let chanceFlipCard: THREE.Object3D | null = null;
    gltf.load('/models/chance_card_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      chanceFlipCard = res.scene;
      chanceFlipCard.visible = false;
      boardGroup.add(chanceFlipCard);
    });

    // 2 Luxury 3D Dice
    const die1 = new THREE.Group();
    const die2 = new THREE.Group();
    die1.position.set(-0.75, 0.50, 0.2);
    die2.position.set(0.75, 0.50, -0.2);
    boardGroup.add(die1, die2);
    gltf.load('/models/dice_luxury.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      const dA = res.scene.clone(true);
      const dB = res.scene.clone(true);
      dA.scale.setScalar(0.62);
      dB.scale.setScalar(0.62);
      die1.add(dA);
      die2.add(dB);
    });

    // 4 Board Pawns + Lobby Showcase Pawns
    const pawnUrls = ['/models/pawn_eagle.glb', '/models/pawn_vessel.glb', '/models/pawn_obelisk.glb', '/models/pawn_locomotive.glb'];
    const boardPawns: THREE.Group[] = [];
    const boardPawnPositions: number[] = [0, 0, 0, 0];
    const slotOffsets = [
      new THREE.Vector3(-0.22, 0, -0.22),
      new THREE.Vector3(0.22, 0, -0.22),
      new THREE.Vector3(-0.22, 0, 0.22),
      new THREE.Vector3(0.22, 0, 0.22),
    ];

    pawnUrls.forEach((url, idx) => {
      const pHolder = new THREE.Group();
      const basePose = tileWorldPose(0);
      pHolder.position.copy(basePose.pos).add(slotOffsets[idx]);
      boardGroup.add(pHolder);
      boardPawns.push(pHolder);

      gltf.load(url, (res) => {
        enhanceGlbMaterials(res.scene, pbrMaps);
        const onBoard = res.scene.clone(true);
        onBoard.scale.setScalar(0.68);
        pHolder.add(onBoard);

        const pedGroup = new THREE.Group();
        const px = -3.3 + idx * 2.2;
        pedGroup.position.set(px, 0, 0);
        const ped = new THREE.Mesh(
          new THREE.CylinderGeometry(0.74, 0.88, 0.72, 48),
          new THREE.MeshPhysicalMaterial({ color: '#0B101B', roughness: 0.14, metalness: 0.2, clearcoat: 0.8 })
        );
        ped.position.y = 0.36;
        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.76, 0.76, 0.08, 48),
          new THREE.MeshStandardMaterial({ color: '#D4AF37', metalness: 0.95, roughness: 0.18, envMapIntensity: 1.7 })
        );
        rim.position.y = 0.74;
        const onPed = res.scene.clone(true);
        onPed.scale.setScalar(1.58);
        onPed.position.y = 0.78;
        pedGroup.add(ped, rim, onPed);
        lobbyPawnHolder.add(pedGroup);
      });
    });

    // Cached Property Building Prefabs
    const propModels: Record<string, THREE.Object3D> = {};
    const spawnedBuildings: Record<number, { levelKey: string; node: THREE.Object3D }> = {};
    [
      ['s1', '/models/prop_stage1_villa.glb'],
      ['s2', '/models/prop_stage2_estate.glb'],
      ['s3', '/models/prop_stage3_complex.glb'],
      ['s4_tropical', '/models/prop_stage4_tropical.glb'],
      ['s4_megacity', '/models/prop_stage4_megacity.glb'],
      ['s4_europe', '/models/prop_stage4_europe.glb'],
    ].forEach(([key, url]) => {
      gltf.load(url, (res) => {
        enhanceGlbMaterials(res.scene, pbrMaps);
        propModels[key] = res.scene;
      });
    });

    // --- STAGE 4: REGIONAL 3D DIORAMAS (ENCOUNTER) ---
    const dioramas: Record<string, THREE.Object3D> = {};
    [
      ['COASTAL_SAVANNA', '/models/diorama_coastal_savanna.glb'],
      ['MEGACITY', '/models/diorama_megacity.glb'],
      ['ALPINE', '/models/diorama_alpine.glb'],
    ].forEach(([key, url]) => {
      gltf.load(url, (res) => {
        enhanceGlbMaterials(res.scene, pbrMaps, animatedWaters);
        res.scene.scale.setScalar(1.22);
        res.scene.visible = false;
        encounterGroup.add(res.scene);
        dioramas[key] = res.scene;
      });
    });

    // --- STAGE 5: LIVE AUCTION CHAMBER + ANIMATED GAVEL ---
    const auctionFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.8, 0.3, 48),
      new THREE.MeshPhysicalMaterial({ color: '#0A0E17', roughness: 0.14, clearcoat: 0.85 })
    );
    auctionFloor.position.y = -0.15;
    auctionGroup.add(auctionFloor);
    let gavelPivot: THREE.Object3D | null = null;
    gltf.load('/models/prop_stage4_megacity.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      res.scene.scale.setScalar(1.45);
      res.scene.position.set(-0.6, 0, 0);
      auctionGroup.add(res.scene);
    });
    gltf.load('/models/auction_gavel_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      res.scene.scale.setScalar(1.35);
      res.scene.position.set(1.5, 0.0, 0.8);
      gavelPivot = res.scene.getObjectByName('GavelPivot') ?? null;
      auctionGroup.add(res.scene);
    });

    // --- STAGE 6: TRADE & LOAN CONTRACT LEDGER ---
    gltf.load('/models/loan_ledger_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      res.scene.scale.setScalar(1.45);
      tradeGroup.add(res.scene);
    });

    // --- STAGE 7: SOVEREIGN VAULT COSMETIC SHOWCASE ---
    const vaultPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 2.0, 0.35, 48),
      new THREE.MeshPhysicalMaterial({ color: '#0A0E17', roughness: 0.14, clearcoat: 0.85 })
    );
    vaultPedestal.position.set(0.6, 0.18, 0);
    vaultGroup.add(vaultPedestal);
    const vaultItemHolder = new THREE.Group();
    vaultItemHolder.position.set(0.6, 0.38, 0);
    vaultGroup.add(vaultItemHolder);
    const vaultItems: Record<string, THREE.Object3D> = {};
    [
      ['eagle', '/models/pawn_eagle.glb', 2.2],
      ['vessel', '/models/pawn_vessel.glb', 2.2],
      ['obelisk', '/models/pawn_obelisk.glb', 2.2],
      ['locomotive', '/models/pawn_locomotive.glb', 2.2],
      ['obsidian_gold', '/models/dice_luxury.glb', 1.65],
      ['walnut_obsidian', '/models/prop_stage4_megacity.glb', 1.3],
    ].forEach(([id, url, sc]) => {
      gltf.load(url as string, (res) => {
        enhanceGlbMaterials(res.scene, pbrMaps);
        res.scene.scale.setScalar(sc as number);
        if (id === 'obsidian_gold') res.scene.position.y = 1.05;
        res.scene.visible = id === stateRef.current.vaultInspectItem;
        vaultItemHolder.add(res.scene);
        vaultItems[id as string] = res.scene;
      });
    });

    // --- STAGE 8: ESPORTS TOURNAMENT TROPHY ---
    gltf.load('/models/trophy_dominion_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps);
      res.scene.scale.setScalar(1.45);
      res.scene.position.set(-0.3, 0, 0);
      tournamentGroup.add(res.scene);
    });

    let lastRollKey = '';
    let lastCardTitle = '';
    let lastBidAmount = 0;

    const moveCam = (pos: [number, number, number], look: [number, number, number]) => {
      controls.target.set(look[0], look[1], look[2]);
      gsap.to(camera.position, { x: pos[0], y: pos[1], z: pos[2], duration: 0.85, ease: 'power3.out' });
      gsap.to(controls.target, {
        x: look[0],
        y: look[1],
        z: look[2],
        duration: 0.85,
        ease: 'power3.out',
        onUpdate: () => camera.lookAt(controls.target),
      });
    };

    sceneApiRef.current = {
      applyScreenChange(s, preset, biome, inspect) {
        menuGroup.visible = s === 'MENU';
        lobbyGroup.visible = s === 'LOBBY';
        boardGroup.visible = s === 'BOARD';
        encounterGroup.visible = s === 'ENCOUNTER';
        auctionGroup.visible = s === 'AUCTION';
        tradeGroup.visible = s === 'TRADE';
        vaultGroup.visible = s === 'VAULT';
        tournamentGroup.visible = s === 'TOURNAMENT';
        controls.enabled = s === 'BOARD';

        if (s === 'MENU') moveCam([0, 3.7, 9.4], [-0.35, 2.35, 0]);
        else if (s === 'LOBBY') moveCam([0, 3.0, 9.2], [0, 1.35, 0]);
        else if (s === 'ENCOUNTER') {
          Object.entries(dioramas).forEach(([k, obj]) => {
            obj.visible = k === biome;
          });
          moveCam([2.4, 4.2, 8.2], [0.9, 1.35, 0]);
        } else if (s === 'AUCTION') moveCam([1.8, 3.1, 6.2], [0.2, 1.4, 0.2]);
        else if (s === 'TRADE') moveCam([0, 3.5, 4.6], [0, 0.2, 0]);
        else if (s === 'VAULT') {
          Object.entries(vaultItems).forEach(([id, obj]) => {
            obj.visible = id === inspect;
          });
          moveCam([0, 2.8, 6.5], [0.1, 1.35, 0]);
        } else if (s === 'TOURNAMENT') {
          moveCam([0, 2.6, 5.8], [-0.2, 1.5, 0]);
        } else if (s === 'BOARD') {
          const dist = 24.0;
          if (preset === 'TOP') moveCam([0, dist * 0.96, 2.0], [0, 0, 0.4]);
          else if (preset === 'CINE') moveCam([9.5, 8.2, 14.5], [0, 0.5, 0.4]);
          else {
            const yaw = THREE.MathUtils.degToRad(35);
            const pitch = THREE.MathUtils.degToRad(47);
            const h = Math.sin(pitch) * dist;
            const r = Math.cos(pitch) * dist;
            moveCam([Math.sin(yaw) * r, h, Math.cos(yaw) * r], [0, 0, 0.55]);
          }
        }
      },

      syncMatchObjects(ms) {
        if (!ms) return;
        // Animate Pawns on Board
        ms.players.forEach((p, idx) => {
          const holder = boardPawns[idx];
          if (!holder) return;
          holder.visible = !p.bankrupt;
          const prevPos = boardPawnPositions[idx];
          if (prevPos !== p.position) {
            boardPawnPositions[idx] = p.position;
            const dest = tileWorldPose(p.position).pos.add(slotOffsets[idx]);
            gsap.to(holder.position, { x: dest.x, z: dest.z, duration: 0.65, ease: 'power2.inOut' });
            gsap.timeline()
              .to(holder.position, { y: dest.y + 0.55, duration: 0.32, ease: 'power2.out' })
              .to(holder.position, { y: dest.y, duration: 0.33, ease: 'bounce.out' });
          }
        });

        // Animate 3D Tumbling Dice when new roll arrives
        const rollKey = `${ms.turnNumber}_${ms.currentTurnUid}_${ms.lastRoll.die1}_${ms.lastRoll.die2}`;
        if (ms.status === 'ACTIVE' && rollKey !== lastRollKey) {
          lastRollKey = rollKey;
          playDiceClatterAudio();
          const q1 = diceQuatForTop(ms.lastRoll.die1, (Math.random() - 0.5) * 0.45);
          const q2 = diceQuatForTop(ms.lastRoll.die2, (Math.random() - 0.5) * 0.45);
          gsap.fromTo(die1.position, { y: 2.3 }, { y: 0.5, duration: 0.65, ease: 'bounce.out' });
          gsap.fromTo(die2.position, { y: 2.6 }, { y: 0.5, duration: 0.72, ease: 'bounce.out' });
          gsap.to(die1.rotation, { x: '+=6.28', y: '+=4.5', duration: 0.45, onComplete: () => { die1.quaternion.copy(q1); } });
          gsap.to(die2.rotation, { x: '-=5.2', z: '+=6.28', duration: 0.5, onComplete: () => { die2.quaternion.copy(q2); } });
        }

        // Chance Card 3D Flip / Treasury Vault Open
        const cardKey = ms.lastLanding?.card ? `${ms.turnNumber}_${ms.lastLanding.card.title}` : '';
        if (ms.phase === 'CARD' && ms.lastLanding?.card?.kind === 'CHANCE' && cardKey !== lastCardTitle) {
          lastCardTitle = cardKey;
          if (chanceFlipCard) {
            chanceFlipCard.visible = true;
            chanceFlipCard.position.set(-2.35, 0.48, 2.35);
            chanceFlipCard.rotation.set(0, -Math.PI * 0.25, 0);
            gsap.to(chanceFlipCard.position, { x: 0, y: 2.7, z: 0.8, duration: 0.6, ease: 'power3.out' });
            gsap.to(chanceFlipCard.rotation, { x: 0.9, y: 0, z: Math.PI, duration: 0.7, ease: 'power3.out' });
          }
        } else if (ms.phase !== 'CARD' && chanceFlipCard) {
          chanceFlipCard.visible = false;
        }
        if (vaultDoorPivot) {
          const openVault = ms.phase === 'CARD' && ms.lastLanding?.card?.kind === 'TREASURY';
          gsap.to(vaultDoorPivot.rotation, { y: openVault ? -1.95 : 0, duration: 0.65, ease: 'power3.out' });
        }

        // Gavel strike when auction bid updates
        if (ms.activeAuction && ms.activeAuction.currentBid !== lastBidAmount) {
          lastBidAmount = ms.activeAuction.currentBid;
          if (gavelPivot) {
            gsap.timeline()
              .to(gavelPivot.rotation, { z: 0.45, duration: 0.14 })
              .to(gavelPivot.rotation, { z: -0.18, duration: 0.12, ease: 'power4.in' })
              .to(gavelPivot.rotation, { z: 0.0, duration: 0.2 });
          }
        }

        // Ownership strips & 3D Buildings (Stages 1-4)
        Object.entries(ms.board).forEach(([idxStr, own]) => {
          const tidx = Number(idxStr);
          const mk = ownerMarkers[tidx];
          const ownerPlayer = ms.players.find((p) => p.uid === own.ownerUid);
          if (mk) {
            mk.visible = Boolean(ownerPlayer);
            if (ownerPlayer) {
              const mat = mk.material as THREE.MeshStandardMaterial;
              mat.color.set(ownerPlayer.color);
              mat.emissive.set(ownerPlayer.color);
              mat.emissiveIntensity = own.mortgaged ? 0.1 : 0.7;
            }
          }

          const existing = spawnedBuildings[tidx];
          if (!ownerPlayer || own.level < 1) {
            if (existing) {
              boardGroup.remove(existing.node);
              delete spawnedBuildings[tidx];
            }
            return;
          }
          const targetKey = `${tidx}_${own.level}`;
          if (existing?.levelKey === targetKey) return;

          const tile = CLIENT_TILES[tidx];
          let prefabKey = `s${own.level}`;
          if (own.level >= 4) {
            prefabKey = tile.biome === 'COASTAL_SAVANNA' ? 's4_tropical' : tile.biome === 'ALPINE' ? 's4_europe' : 's4_megacity';
          }
          const prefab = propModels[prefabKey];
          if (!prefab) return;
          if (existing) boardGroup.remove(existing.node);
          const bNode = prefab.clone(true);
          const pose = tileWorldPose(tidx);
          const inward = new THREE.Vector3(-Math.sin(pose.rotY), 0, -Math.cos(pose.rotY)).multiplyScalar(0.56);
          bNode.position.set(pose.pos.x + inward.x, 0.22, pose.pos.z + inward.z);
          bNode.rotation.y = pose.rotY;
          bNode.scale.setScalar(own.level >= 4 ? 0.62 : 0.54);
          boardGroup.add(bNode);
          spawnedBuildings[tidx] = { levelKey: targetKey, node: bNode };
        });
      },
    };

    sceneApiRef.current.applyScreenChange(
      stateRef.current.screen,
      stateRef.current.cameraPreset,
      stateRef.current.encounterBiome,
      stateRef.current.vaultInspectItem
    );

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      if (menuGroup.visible) {
        earthMesh.rotation.y += dt * 0.16;
        ring1.rotation.z += dt * 0.08;
        ring2.rotation.x -= dt * 0.06;
      }
      if (lobbyGroup.visible) {
        lobbyPawnHolder.children.forEach((p, idx) => {
          p.rotation.y += dt * (0.45 + idx * 0.04);
        });
      }
      if (encounterGroup.visible) {
        encounterGroup.rotation.y += dt * 0.18;
      }
      if (vaultGroup.visible) {
        vaultItemHolder.rotation.y += dt * 0.55;
      }
      if (tournamentGroup.visible) {
        tournamentGroup.rotation.y += dt * 0.30;
      }
      for (const wm of animatedWaters) {
        if (wm.normalMap) {
          wm.normalMap.offset.x += dt * 0.04;
          wm.normalMap.offset.y += dt * 0.025;
        }
      }
      dustPoints.rotation.y += dt * 0.02;

      if (controls.enabled) controls.update();
      composer.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      composer.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    sceneApiRef.current?.applyScreenChange(screen, cameraPreset, encounterBiome, vaultInspectItem);
  }, [screen, cameraPreset, encounterBiome, vaultInspectItem]);

  useEffect(() => {
    sceneApiRef.current?.syncMatchObjects(matchState);
  }, [matchState]);

  return <div ref={containerRef} className="fixed inset-0 z-0" aria-label="Sivilize Dominion 3D Viewport" />;
};
