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
import {
  formatShortPrice,
  getArenaTiles,
  GROUP_HEX,
  type ArenaTier,
  type ColorGroup,
  type DioramaType,
} from '../../api/_lib/tiles';
import type { ScreenView } from '../lib/types';
import {
  createRealisticDieMesh,
  playDiceHitSound,
  playPawnStepSound,
  simulateDiceRoll,
  type SimulatedDiceRoll,
} from './dicePhysics';
import { enhanceGlbMaterials, loadAllPbrTextures } from './materialEnhancer';
import { buildAllDioramas } from './realisticDioramas';

export type CameraPreset = 'ISOMETRIC' | 'TOP' | 'CINE';

interface Props {
  screen: ScreenView;
  arena: ArenaTier;
  matchState: MatchState | null;
  cameraPreset: CameraPreset;
  encounterDiorama: DioramaType;
  vaultInspectItem: string;
  onWebglStatus?: (ok: boolean) => void;
  onTurnAnimationComplete?: (moveSeq: number) => void;
  onAnimationStatus?: (msg: string) => void;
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
  return { pos: new THREE.Vector3(x, 0.215, z), rotY, corner };
}

function makeTileLabelPlane(shortName: string, price: number, currency: 'IDR' | 'USD'): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 192);
    ctx.fillStyle = '#181615';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortName, 128, price > 0 ? 74 : 96, 232);
    if (price > 0) {
      ctx.fillStyle = '#9A3412';
      ctx.font = '700 23px "JetBrains Mono", monospace';
      ctx.fillText(formatShortPrice(price, currency), 128, 124, 232);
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

export const DominionStageCanvas: React.FC<Props> = ({
  screen,
  arena,
  matchState,
  cameraPreset,
  encounterDiorama,
  vaultInspectItem,
  onWebglStatus,
  onTurnAnimationComplete,
  onAnimationStatus,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({ screen, arena, matchState, cameraPreset, encounterDiorama, vaultInspectItem });
  stateRef.current = { screen, arena, matchState, cameraPreset, encounterDiorama, vaultInspectItem };

  const callbacksRef = useRef({ onTurnAnimationComplete, onAnimationStatus });
  callbacksRef.current = { onTurnAnimationComplete, onAnimationStatus };

  const sceneApiRef = useRef<{
    applyScreenChange: (s: ScreenView, preset: CameraPreset, diorama: DioramaType, inspect: string) => void;
    rebuildBoardLabels: (a: ArenaTier) => void;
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
    renderer.toneMappingExposure = 1.04;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const galleryBgColor = new THREE.Color('#EAE4D7');
    scene.background = galleryBgColor;
    scene.fog = new THREE.FogExp2('#EAE4D7', 0.0085);

    const camera = new THREE.PerspectiveCamera(
      37,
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
      0.08,
      0.30,
      0.92
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    // Natural daylight gallery + sunny pure sky HDRIs
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnvTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = roomEnvTex;

    let studioHdr: THREE.DataTexture | null = null;
    let skyHdr: THREE.DataTexture | null = null;

    const hdrLoader = new RGBELoader();
    hdrLoader.load('/textures/studio_small_09_1k.hdr', (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      studioHdr = hdr;
      if (stateRef.current.screen !== 'ENCOUNTER') {
        scene.environment = hdr;
        scene.background = galleryBgColor;
      }
    });
    hdrLoader.load('/textures/kloppenheim_06_puresky_1k.hdr', (hdr) => {
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      skyHdr = hdr;
      if (stateRef.current.screen === 'ENCOUNTER') {
        scene.environment = hdr;
        scene.background = hdr;
        scene.backgroundBlurriness = 0.16;
        scene.backgroundIntensity = 0.92;
      }
    });

    const keyLight = new THREE.DirectionalLight('#FFF6E6', 2.35);
    keyLight.position.set(11, 18, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 48;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight('#DCECFB', '#C9B99F', 0.92);
    scene.add(hemiLight);

    const fillLight = new THREE.DirectionalLight('#DAE8F5', 0.55);
    fillLight.position.set(-12, 8, -10);
    scene.add(fillLight);

    const pbrMaps = loadAllPbrTextures();
    const animatedWaters: THREE.MeshStandardMaterial[] = [];
    const gltf = new GLTFLoader();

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

    // --- STAGE 1: ARCHITECTURAL TEAK & GLOBE HUB ---
    const menuDesk = new THREE.Mesh(
      new THREE.CylinderGeometry(8.2, 8.6, 0.35, 64),
      new THREE.MeshPhysicalMaterial({
        color: '#B58963',
        map: pbrMaps.woodDiffuse,
        roughnessMap: pbrMaps.woodRoughness,
        bumpMap: pbrMaps.woodBump,
        bumpScale: 0.015,
        clearcoat: 0.4,
        roughness: 0.44,
      })
    );
    menuDesk.position.set(0.5, -0.18, 0);
    menuDesk.receiveShadow = true;
    menuGroup.add(menuDesk);

    const globePedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.12, 1.38, 0.26, 48),
      new THREE.MeshStandardMaterial({ color: '#B58E4C', metalness: 0.88, roughness: 0.25 })
    );
    globePedestal.position.set(0.65, 0.14, 0);
    globePedestal.castShadow = true;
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
        roughness: 0.42,
        metalness: 0.12,
        clearcoat: 0.35,
      })
    );
    earthMesh.castShadow = true;
    globePivot.add(earthMesh);

    const ringMat = new THREE.MeshStandardMaterial({ color: '#B58E4C', metalness: 0.9, roughness: 0.22 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.032, 16, 80), ringMat);
    ring1.rotation.set(Math.PI * 0.12, Math.PI * 0.15, 0);
    globePivot.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.022, 14, 80), ringMat);
    ring2.rotation.set(Math.PI * 0.52, 0, Math.PI * 0.08);
    globePivot.add(ring2);

    // Kupang & Jakarta & Labuan Bajo brass beacons
    const beaconGeo = new THREE.SphereGeometry(0.05, 16, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#9A3412' });
    [[-10.17, 123.60], [-8.49, 119.88], [-6.2, 106.8]].forEach(([lat, lon]) => {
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

    // --- STAGE 2: LOBBY 4 PAWNS ON TRAVERTINE PLINTH ---
    const lobbyMapDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(5.8, 6.0, 0.22, 64),
      new THREE.MeshPhysicalMaterial({
        map: pbrMaps.marbleDiff,
        roughnessMap: pbrMaps.marbleRough,
        color: '#EAE3D3',
        roughness: 0.45,
        clearcoat: 0.35,
      })
    );
    lobbyMapDisc.position.set(0, -0.1, 0);
    lobbyMapDisc.receiveShadow = true;
    lobbyGroup.add(lobbyMapDisc);

    const lobbyPawnHolder = new THREE.Group();
    lobbyGroup.add(lobbyPawnHolder);

    // --- STAGE 3: FULL 3D DAYLIGHT ARCHITECTURAL BOARD ---
    gltf.load('/models/luxury_board_table.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, animatedWaters, { daylightBoard: true });
      boardGroup.add(res.scene);
    });

    // Dynamic board tile labels, color bars, & ownership rings
    const tileLabelsGroup = new THREE.Group();
    boardGroup.add(tileLabelsGroup);
    const ownerMarkers: Record<number, THREE.Mesh> = {};

    const landingRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 32),
      new THREE.MeshBasicMaterial({ color: '#9A3412', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    landingRing.rotation.x = -Math.PI * 0.5;
    landingRing.position.y = 0.232;
    landingRing.visible = false;
    boardGroup.add(landingRing);

    const rebuildBoardLabels = (targetArena: ArenaTier) => {
      while (tileLabelsGroup.children.length > 0) {
        const c = tileLabelsGroup.children[0];
        tileLabelsGroup.remove(c);
      }
      Object.keys(ownerMarkers).forEach((k) => delete ownerMarkers[Number(k)]);

      const tiles = getArenaTiles(targetArena);
      tiles.forEach((t) => {
        const pose = tileWorldPose(t.index);
        const lbl = makeTileLabelPlane(t.short, t.price, t.currency);
        const radial = new THREE.Vector3(-Math.sin(pose.rotY), 0, -Math.cos(pose.rotY)).multiplyScalar(pose.corner ? 0 : -0.18);
        lbl.position.set(pose.pos.x + radial.x, 0.232, pose.pos.z + radial.z);
        lbl.rotation.z = pose.rotY;
        tileLabelsGroup.add(lbl);

        if (t.price > 0) {
          // Architectural color strip on outer tile header matching region group
          const groupColor = GROUP_HEX[t.group as ColorGroup] ?? '#9A3412';
          const hdrBar = new THREE.Mesh(
            new THREE.BoxGeometry(0.88, 0.026, 0.30),
            new THREE.MeshStandardMaterial({ color: groupColor, roughness: 0.38, metalness: 0.08 })
          );
          const hdrOffset = new THREE.Vector3(Math.sin(pose.rotY), 0, Math.cos(pose.rotY)).multiplyScalar(0.68);
          hdrBar.position.set(pose.pos.x + hdrOffset.x, 0.212, pose.pos.z + hdrOffset.z);
          hdrBar.rotation.y = pose.rotY;
          tileLabelsGroup.add(hdrBar);

          const mk = new THREE.Mesh(
            new THREE.BoxGeometry(0.88, 0.036, 0.14),
            new THREE.MeshStandardMaterial({ color: '#1C1917', metalness: 0.35, roughness: 0.25 })
          );
          const outer = new THREE.Vector3(Math.sin(pose.rotY), 0, Math.cos(pose.rotY)).multiplyScalar(0.87);
          mk.position.set(pose.pos.x + outer.x, 0.22, pose.pos.z + outer.z);
          mk.rotation.y = pose.rotY;
          mk.visible = false;
          tileLabelsGroup.add(mk);
          ownerMarkers[t.index] = mk;
        }
      });
    };
    rebuildBoardLabels(stateRef.current.arena);

    gltf.load('/models/chance_deck_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: true });
      res.scene.position.set(-2.35, 0.24, 2.35);
      res.scene.rotation.y = -Math.PI * 0.25;
      boardGroup.add(res.scene);
    });

    let vaultDoorPivot: THREE.Object3D | null = null;
    gltf.load('/models/community_vault_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: true });
      res.scene.position.set(2.35, 0.24, -2.35);
      res.scene.rotation.y = -Math.PI * 0.25;
      vaultDoorPivot = res.scene.getObjectByName('VaultDoorPivot') ?? null;
      boardGroup.add(res.scene);
    });

    let chanceFlipCard: THREE.Object3D | null = null;
    gltf.load('/models/chance_card_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: true });
      chanceFlipCard = res.scene;
      chanceFlipCard.visible = false;
      boardGroup.add(chanceFlipCard);
    });

    // Two Real Rigid-Body 3D Dice (Ivory & Dark Terracotta / Ebony Pips)
    const die1Root = new THREE.Group();
    const die2Root = new THREE.Group();
    const die1Visual = createRealisticDieMesh('#9A3412');
    const die2Visual = createRealisticDieMesh('#0F766E');
    die1Root.add(die1Visual);
    die2Root.add(die2Visual);
    die1Root.position.set(-0.75, 0.54, 0.15);
    die2Root.position.set(0.75, 0.54, -0.15);
    boardGroup.add(die1Root, die2Root);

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
        enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: false });
        const onBoard = res.scene.clone(true);
        onBoard.scale.setScalar(0.72);
        pHolder.add(onBoard);

        const pedGroup = new THREE.Group();
        const px = -3.3 + idx * 2.2;
        pedGroup.position.set(px, 0, 0);
        const ped = new THREE.Mesh(
          new THREE.CylinderGeometry(0.74, 0.88, 0.72, 48),
          new THREE.MeshPhysicalMaterial({ color: '#292522', roughness: 0.28, metalness: 0.12 })
        );
        ped.position.y = 0.36;
        ped.castShadow = true;
        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.76, 0.76, 0.08, 48),
          new THREE.MeshStandardMaterial({ color: '#B58E4C', metalness: 0.9, roughness: 0.22 })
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
        enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: false });
        propModels[key] = res.scene;
      });
    });

    // --- STAGE 4: 8 DISTINCT HIGH-REALISM REGIONAL DIORAMAS ---
    const dioramas = buildAllDioramas(pbrMaps, animatedWaters);
    Object.values(dioramas).forEach((dGroup) => {
      dGroup.visible = false;
      dGroup.scale.setScalar(1.18);
      encounterGroup.add(dGroup);
    });

    // --- STAGE 5: LIVE AUCTION CHAMBER ---
    const auctionFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 3.8, 0.3, 48),
      new THREE.MeshPhysicalMaterial({ color: '#EAE3D3', map: pbrMaps.marbleDiff, roughness: 0.35 })
    );
    auctionFloor.position.y = -0.15;
    auctionFloor.receiveShadow = true;
    auctionGroup.add(auctionFloor);
    let gavelPivot: THREE.Object3D | null = null;
    gltf.load('/models/prop_stage4_megacity.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: false });
      res.scene.scale.setScalar(1.45);
      res.scene.position.set(-0.6, 0, 0);
      auctionGroup.add(res.scene);
    });
    gltf.load('/models/auction_gavel_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: false });
      res.scene.scale.setScalar(1.35);
      res.scene.position.set(1.5, 0.0, 0.8);
      gavelPivot = res.scene.getObjectByName('GavelPivot') ?? null;
      auctionGroup.add(res.scene);
    });

    // --- STAGE 6: TRADE & LOAN LEDGER ---
    gltf.load('/models/loan_ledger_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: false });
      res.scene.scale.setScalar(1.45);
      tradeGroup.add(res.scene);
    });

    // --- STAGE 7: VAULT COSMETIC SHOWCASE ---
    const vaultPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 2.0, 0.35, 48),
      new THREE.MeshPhysicalMaterial({ color: '#EAE3D3', map: pbrMaps.marbleDiff, roughness: 0.32 })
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
      ['walnut_obsidian', '/models/prop_stage4_megacity.glb', 1.3],
    ].forEach(([id, url, sc]) => {
      gltf.load(url as string, (res) => {
        enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: false });
        res.scene.scale.setScalar(sc as number);
        res.scene.visible = id === stateRef.current.vaultInspectItem;
        vaultItemHolder.add(res.scene);
        vaultItems[id as string] = res.scene;
      });
    });
    const showcaseDie = createRealisticDieMesh('#9A3412');
    showcaseDie.scale.setScalar(1.85);
    showcaseDie.position.y = 1.05;
    showcaseDie.visible = stateRef.current.vaultInspectItem === 'obsidian_gold';
    vaultItemHolder.add(showcaseDie);
    vaultItems.obsidian_gold = showcaseDie;

    // --- STAGE 8: TOURNAMENT TROPHY ---
    gltf.load('/models/trophy_dominion_3d.glb', (res) => {
      enhanceGlbMaterials(res.scene, pbrMaps, undefined, { daylightBoard: false });
      res.scene.scale.setScalar(1.45);
      res.scene.position.set(-0.3, 0, 0);
      tournamentGroup.add(res.scene);
    });

    let lastHandledMoveSeq = -1;
    let initialSnapDone = false;
    let lastCardTitle = '';
    let lastBidAmount = 0;

    // Active dice playback state (played smoothly in RAF)
    let activeRollAnim: {
      sim: SimulatedDiceRoll;
      frameFloat: number;
      lastAudioIdx: number;
      done: boolean;
      onDone: () => void;
    } | null = null;

    let pawnWalkTimeline: gsap.core.Timeline | null = null;

    const getBoardCamCoords = (preset: CameraPreset): { pos: [number, number, number]; look: [number, number, number] } => {
      const dist = 23.5;
      if (preset === 'TOP') return { pos: [0, dist * 0.96, 1.8], look: [0, 0, 0.3] };
      if (preset === 'CINE') return { pos: [9.5, 8.2, 14.5], look: [0, 0.5, 0.4] };
      const yaw = THREE.MathUtils.degToRad(34);
      const pitch = THREE.MathUtils.degToRad(46);
      const h = Math.sin(pitch) * dist;
      const r = Math.cos(pitch) * dist;
      return { pos: [Math.sin(yaw) * r, h, Math.cos(yaw) * r], look: [0, 0, 0.4] };
    };

    const moveCam = (pos: [number, number, number], look: [number, number, number], dur = 0.8) => {
      gsap.to(camera.position, { x: pos[0], y: pos[1], z: pos[2], duration: dur, ease: 'power3.out' });
      gsap.to(controls.target, {
        x: look[0],
        y: look[1],
        z: look[2],
        duration: dur,
        ease: 'power3.out',
        onUpdate: () => camera.lookAt(controls.target),
      });
    };

    sceneApiRef.current = {
      rebuildBoardLabels(a) {
        rebuildBoardLabels(a);
      },

      applyScreenChange(s, preset, diorama, inspect) {
        menuGroup.visible = s === 'MENU';
        lobbyGroup.visible = s === 'LOBBY';
        boardGroup.visible = s === 'BOARD';
        encounterGroup.visible = s === 'ENCOUNTER';
        auctionGroup.visible = s === 'AUCTION';
        tradeGroup.visible = s === 'TRADE';
        vaultGroup.visible = s === 'VAULT';
        tournamentGroup.visible = s === 'TOURNAMENT';
        controls.enabled = s === 'BOARD';

        // Daylight sky HDRI for outdoor ENCOUNTER dioramas vs clean Warm Gallery Studio for Board/UI
        if (s === 'ENCOUNTER') {
          if (skyHdr) {
            scene.environment = skyHdr;
            scene.background = skyHdr;
            scene.backgroundBlurriness = 0.16;
            scene.backgroundIntensity = 0.92;
          }
          scene.fog = null;
        } else {
          scene.environment = studioHdr ?? roomEnvTex;
          scene.background = galleryBgColor;
          scene.backgroundBlurriness = 0;
          scene.backgroundIntensity = 1;
          scene.fog = new THREE.FogExp2('#EAE4D7', 0.0085);
        }

        if (s === 'MENU') moveCam([0, 3.7, 9.4], [-0.35, 2.35, 0]);
        else if (s === 'LOBBY') moveCam([0, 3.0, 9.2], [0, 1.35, 0]);
        else if (s === 'ENCOUNTER') {
          (Object.entries(dioramas) as Array<[DioramaType, THREE.Group]>).forEach(([k, obj]) => {
            obj.visible = k === diorama;
          });
          moveCam([2.4, 5.2, 8.2], [0.85, 1.15, 0]);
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
          const cam = getBoardCamCoords(preset);
          moveCam(cam.pos, cam.look);
        }
      },

      syncMatchObjects(ms) {
        if (!ms) return;
        const tiles = getArenaTiles(ms.arena);

        // First match snapshot: snap pawns cleanly without firing turn animation
        if (!initialSnapDone) {
          initialSnapDone = true;
          lastHandledMoveSeq = ms.moveSeq ?? 0;
          ms.players.forEach((p, idx) => {
            const holder = boardPawns[idx];
            if (!holder) return;
            holder.visible = !p.bankrupt;
            boardPawnPositions[idx] = p.position;
            const pose = tileWorldPose(p.position);
            holder.position.copy(pose.pos).add(slotOffsets[idx]);
            holder.rotation.y = pose.rotY;
          });
        }

        // Handle new turn move (real cannon-es dice throw -> step-by-step tile pawn walk)
        const move = ms.lastMove;
        if (ms.status === 'ACTIVE' && move && move.seq > lastHandledMoveSeq) {
          lastHandledMoveSeq = move.seq;
          const moverIdx = ms.players.findIndex((p) => p.uid === move.uid);
          const mover = ms.players[moverIdx];
          const holder = boardPawns[moverIdx];

          // Make sure non-moving pawns reflect their exact seat positions
          ms.players.forEach((p, idx) => {
            if (idx === moverIdx) return;
            const h = boardPawns[idx];
            if (!h) return;
            h.visible = !p.bankrupt;
            if (boardPawnPositions[idx] !== p.position) {
              boardPawnPositions[idx] = p.position;
              const pose = tileWorldPose(p.position);
              h.position.copy(pose.pos).add(slotOffsets[idx]);
              h.rotation.y = pose.rotY;
            }
          });

          if (pawnWalkTimeline) {
            pawnWalkTimeline.kill();
            pawnWalkTimeline = null;
          }

          const { die1, die2 } = ms.lastRoll;
          const sim = simulateDiceRoll(die1, die2, move.seq * 9173 + ms.turnNumber * 131);
          die1Visual.quaternion.copy(sim.offsetQ1);
          die2Visual.quaternion.copy(sim.offsetQ2);

          callbacksRef.current.onAnimationStatus?.(
            `${mover?.name ?? 'Pemain'} melempar dadu...`
          );

          // Gently frame center courtyard for dice roll
          moveCam([0, 12.2, 12.8], [0, 0.4, 0], 0.42);

          activeRollAnim = {
            sim,
            frameFloat: 0,
            lastAudioIdx: -1,
            done: false,
            onDone: () => {
              if (!holder || !mover) {
                callbacksRef.current.onTurnAnimationComplete?.(move.seq);
                return;
              }
              callbacksRef.current.onAnimationStatus?.(
                `${mover.name} melangkah ${move.steps} petak (${die1} + ${die2})...`
              );

              // Ensure start coordinate matches move.from before stepping
              const startPose = tileWorldPose(move.from);
              holder.position.copy(startPose.pos).add(slotOffsets[moverIdx]);
              holder.rotation.y = startPose.rotY;

              const tl = gsap.timeline({
                onComplete: () => {
                  pawnWalkTimeline = null;
                  // Handle Chance card teleport or Audit freeze after stepping to move.to
                  if (mover.position !== move.to) {
                    const finalPose = tileWorldPose(mover.position);
                    gsap.to(holder.position, {
                      x: finalPose.pos.x + slotOffsets[moverIdx].x,
                      z: finalPose.pos.z + slotOffsets[moverIdx].z,
                      duration: 0.45,
                      ease: 'power2.inOut',
                    });
                    holder.rotation.y = finalPose.rotY;
                  }
                  boardPawnPositions[moverIdx] = mover.position;

                  // Highlight landed tile with pulsing ring
                  const landPose = tileWorldPose(mover.position);
                  landingRing.position.set(landPose.pos.x, 0.232, landPose.pos.z);
                  landingRing.visible = true;

                  // Restore selected camera preset smoothly
                  const cam = getBoardCamCoords(stateRef.current.cameraPreset);
                  moveCam(cam.pos, cam.look, 0.55);

                  window.setTimeout(() => {
                    callbacksRef.current.onAnimationStatus?.('');
                    callbacksRef.current.onTurnAnimationComplete?.(move.seq);
                  }, 380);
                },
              });

              const totalSteps = Math.max(1, move.steps);
              for (let s = 1; s <= totalSteps; s++) {
                const tileIdx = (move.from + s) % 40;
                const nextPose = tileWorldPose(tileIdx);
                const dest = nextPose.pos.clone().add(slotOffsets[moverIdx]);
                const hopDur = 0.20;

                tl.to(
                  holder.position,
                  {
                    x: dest.x,
                    z: dest.z,
                    duration: hopDur,
                    ease: 'power1.inOut',
                    onStart: () => {
                      playPawnStepSound(s);
                      gsap.to(controls.target, {
                        x: dest.x * 0.42,
                        y: 0.25,
                        z: dest.z * 0.42,
                        duration: hopDur,
                        onUpdate: () => camera.lookAt(controls.target),
                      });
                    },
                  }
                );
                tl.to(
                  holder.position,
                  { y: dest.y + 0.44, duration: hopDur * 0.48, ease: 'power2.out' },
                  `<-0`
                );
                tl.to(
                  holder.position,
                  { y: dest.y, duration: hopDur * 0.52, ease: 'power2.in' },
                  `>-0`
                );
                tl.to(
                  holder.rotation,
                  { y: nextPose.rotY, duration: hopDur * 0.7, ease: 'sine.out' },
                  `<`
                );
              }
              pawnWalkTimeline = tl;
            },
          };
        } else if (!activeRollAnim && !pawnWalkTimeline) {
          // Idle sync when no roll animation is playing
          ms.players.forEach((p, idx) => {
            const holder = boardPawns[idx];
            if (!holder) return;
            holder.visible = !p.bankrupt;
            if (boardPawnPositions[idx] !== p.position) {
              boardPawnPositions[idx] = p.position;
              const pose = tileWorldPose(p.position);
              gsap.to(holder.position, {
                x: pose.pos.x + slotOffsets[idx].x,
                y: pose.pos.y,
                z: pose.pos.z + slotOffsets[idx].z,
                duration: 0.4,
                ease: 'power2.out',
              });
              holder.rotation.y = pose.rotY;
            }
          });
        }

        // Chance / Vault visual triggers
        const cardKey = ms.lastLanding?.card ? `${ms.turnNumber}_${ms.lastLanding.card.title}` : '';
        if (ms.phase === 'CARD' && ms.lastLanding?.card?.kind === 'CHANCE' && cardKey !== lastCardTitle) {
          lastCardTitle = cardKey;
          if (chanceFlipCard) {
            chanceFlipCard.visible = true;
            chanceFlipCard.position.set(-2.35, 0.48, 2.35);
            chanceFlipCard.rotation.set(0, -Math.PI * 0.25, 0);
            gsap.to(chanceFlipCard.position, { x: 0, y: 2.5, z: 0.8, duration: 0.6, ease: 'power3.out' });
            gsap.to(chanceFlipCard.rotation, { x: 0.9, y: 0, z: Math.PI, duration: 0.7, ease: 'power3.out' });
          }
        } else if (ms.phase !== 'CARD' && chanceFlipCard) {
          chanceFlipCard.visible = false;
        }
        if (vaultDoorPivot) {
          const openVault = ms.phase === 'CARD' && ms.lastLanding?.card?.kind === 'TREASURY';
          gsap.to(vaultDoorPivot.rotation, { y: openVault ? -1.95 : 0, duration: 0.65, ease: 'power3.out' });
        }

        if (ms.activeAuction && ms.activeAuction.currentBid !== lastBidAmount) {
          lastBidAmount = ms.activeAuction.currentBid;
          if (gavelPivot) {
            gsap.timeline()
              .to(gavelPivot.rotation, { z: 0.45, duration: 0.14 })
              .to(gavelPivot.rotation, { z: -0.18, duration: 0.12, ease: 'power4.in' })
              .to(gavelPivot.rotation, { z: 0.0, duration: 0.2 });
          }
        }

        // Ownership strips & 3D buildings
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
              mat.emissiveIntensity = own.mortgaged ? 0.05 : 0.25;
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

          const tile = tiles[tidx];
          let prefabKey = `s${own.level}`;
          if (own.level >= 4 && tile) {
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
      stateRef.current.encounterDiorama,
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

      if (activeRollAnim && !activeRollAnim.done) {
        const frames = activeRollAnim.sim.frames;
        activeRollAnim.frameFloat += dt * 60;
        const idx = Math.min(frames.length - 1, Math.floor(activeRollAnim.frameFloat));
        const f = frames[idx];
        die1Root.position.copy(f.p1);
        die1Root.quaternion.copy(f.q1);
        die2Root.position.copy(f.p2);
        die2Root.quaternion.copy(f.q2);
        if (idx > activeRollAnim.lastAudioIdx && f.impactStrength > 1.4) {
          activeRollAnim.lastAudioIdx = idx + 3;
          playDiceHitSound(f.impactStrength);
        }
        if (idx >= frames.length - 1) {
          activeRollAnim.done = true;
          const finishCb = activeRollAnim.onDone;
          activeRollAnim = null;
          finishCb();
        }
      }

      if (menuGroup.visible) {
        earthMesh.rotation.y += dt * 0.14;
        ring1.rotation.z += dt * 0.06;
        ring2.rotation.x -= dt * 0.05;
      }
      if (lobbyGroup.visible) {
        lobbyPawnHolder.children.forEach((p, idx) => {
          p.rotation.y += dt * (0.45 + idx * 0.04);
        });
      }
      if (encounterGroup.visible) {
        encounterGroup.rotation.y += dt * 0.12;
      }
      if (vaultGroup.visible) {
        vaultItemHolder.rotation.y += dt * 0.55;
      }
      if (tournamentGroup.visible) {
        tournamentGroup.rotation.y += dt * 0.28;
      }
      if (landingRing.visible) {
        const pulse = 1 + Math.sin(clock.elapsedTime * 4.5) * 0.08;
        landingRing.scale.set(pulse, pulse, 1);
      }
      for (const wm of animatedWaters) {
        if (wm.normalMap) {
          wm.normalMap.offset.x += dt * 0.04;
          wm.normalMap.offset.y += dt * 0.025;
        }
      }

      if (controls.enabled) controls.update();
      composer.render();
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if (pawnWalkTimeline) pawnWalkTimeline.kill();
      controls.dispose();
      composer.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    sceneApiRef.current?.rebuildBoardLabels(arena);
  }, [arena]);

  useEffect(() => {
    sceneApiRef.current?.applyScreenChange(screen, cameraPreset, encounterDiorama, vaultInspectItem);
  }, [screen, cameraPreset, encounterDiorama, vaultInspectItem]);

  useEffect(() => {
    sceneApiRef.current?.syncMatchObjects(matchState);
  }, [matchState]);

  return <div ref={containerRef} className="fixed inset-0 z-0" aria-label="Sivilize Dominion 3D Viewport" />;
};
