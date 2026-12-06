import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import {
  computeExplodedLayerOffsets,
  getOrreryCameraPose,
  getOrreryFinishConfig,
  getPleiadesStars3D,
  type OrreryCameraPreset,
  type OrreryFinish,
} from '../lib/orreryModel';

// Pre-allocated module-level math scratch objects (zero per-frame GC)
const _scratchPos = new THREE.Vector3();
const _scratchTarget = new THREE.Vector3();
const _scratchMatrix = new THREE.Matrix4();
const _scratchQuat = new THREE.Quaternion();
const _scratchScale = new THREE.Vector3();
const _scratchEuler = new THREE.Euler();
const _scratchColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) ?? '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createHalftoneReliefTextures(maxAniso: number): {
  bumpMap: THREE.CanvasTexture;
  albedoMap: THREE.CanvasTexture;
} {
  const width = 512;
  const height = 256;

  // Linear grayscale micro-relief halftone bump map
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d');
  if (bCtx) {
    bCtx.fillStyle = '#303030';
    bCtx.fillRect(0, 0, width, height);
    for (let y = 8; y < height; y += 12) {
      const lat = Math.abs((y / height) * 2 - 1);
      const r = Math.max(1.2, (1 - lat * 0.65) * 3.1);
      for (let x = 8; x < width; x += 12) {
        const offset = (Math.floor(y / 12) % 2) * 6;
        bCtx.fillStyle = '#d4d4d4';
        bCtx.beginPath();
        bCtx.arc((x + offset) % width, y, r, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
    // Engraved meridian latitudes
    bCtx.strokeStyle = '#909090';
    bCtx.lineWidth = 1;
    for (let y = 32; y < height; y += 32) {
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(width, y);
      bCtx.stroke();
    }
  }
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = maxAniso;

  // sRGB subtle anodized brushed obsidian-starlight albedo map
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const aCtx = albedoCanvas.getContext('2d');
  if (aCtx) {
    const grad = aCtx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#c8d0e0');
    grad.addColorStop(0.5, '#f2eee4');
    grad.addColorStop(1, '#c8d0e0');
    aCtx.fillStyle = grad;
    aCtx.fillRect(0, 0, width, height);
    aCtx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let y = 8; y < height; y += 12) {
      for (let x = 8; x < width; x += 12) {
        const offset = (Math.floor(y / 12) % 2) * 6;
        aCtx.beginPath();
        aCtx.arc((x + offset) % width, y, 2.2, 0, Math.PI * 2);
        aCtx.fill();
      }
    }
  }
  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.anisotropy = maxAniso;

  return { bumpMap, albedoMap };
}

function createAstrolabeDialTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d8ccb4';
    ctx.fillRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;
    ctx.strokeStyle = '#3a342a';
    for (let deg = 0; deg < 360; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 30 === 0;
      const r1 = major ? size * 0.36 : size * 0.41;
      const r2 = size * 0.48;
      ctx.lineWidth = major ? 2.4 : 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
      ctx.lineTo(cx + Math.cos(rad) * r2, cy + Math.sin(rad) * r2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.04,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(239, 229, 207, 0.16)');
    grad.addColorStop(0.45, 'rgba(120, 150, 210, 0.06)');
    grad.addColorStop(1, 'rgba(5, 5, 7, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildFourPointStarGeometry(outerR: number, innerR: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const radius = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: depth * 0.45,
    bevelThickness: depth * 0.45,
  });
  geo.center();
  return geo;
}

interface ThreeOrreryViewportProps {
  className?: string;
}

export function ThreeOrreryViewport({ className = '' }: ThreeOrreryViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [finish, setFinish] = useState<OrreryFinish>('obsidian');
  const [cameraPreset, setCameraPreset] = useState<OrreryCameraPreset>('hero');
  const [explode, setExplode] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [webglError, setWebglError] = useState<boolean>(false);

  // Store mutable control targets in refs so React UI updates never tear down WebGL
  const finishRef = useRef<OrreryFinish>(finish);
  const explodeRef = useRef<number>(explode);
  const presetTriggerRef = useRef<{ preset: OrreryCameraPreset; nonce: number }>({
    preset: 'hero',
    nonce: 0,
  });

  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  useEffect(() => {
    explodeRef.current = explode;
  }, [explode]);

  const handleSelectCameraPreset = (nextPreset: OrreryCameraPreset) => {
    setCameraPreset(nextPreset);
    presetTriggerRef.current = {
      preset: nextPreset,
      nonce: presetTriggerRef.current.nonce + 1,
    };
  };

  useEffect(() => {
    const container = containerRef.current;
    const mount = mountRef.current;
    if (!container || !mount) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x06070b, 1);

    const initialW = Math.max(320, container.clientWidth || 640);
    const initialH = Math.max(320, container.clientHeight || 520);
    renderer.setSize(initialW, initialH);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06070b);
    scene.fog = new THREE.FogExp2(0x06070b, 0.042);

    // Mandatory procedural studio environment reflections on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, initialW / initialH, 0.1, 80);
    const heroPose = getOrreryCameraPose('hero');
    camera.position.set(...heroPose.position);
    camera.lookAt(...heroPose.target);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI - 0.25;

    // 3-point warm/cool studio lighting rig (identical intensities across GPU/software GL)
    const hemiLight = new THREE.HemisphereLight(0xb8d2ff, 0x0d0f18, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    keyLight.position.set(5.5, 6.5, 5.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc2daff, 1.35);
    rimLight.position.set(-5.5, -2.5, -4.5);
    scene.add(rimLight);

    const corePointLight = new THREE.PointLight(0xffe9c2, 2.8, 7.5, 1.8);
    corePointLight.position.set(0, 0.1, 0.35);
    scene.add(corePointLight);

    // Procedural high-anisotropy surface maps
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { bumpMap, albedoMap } = createHalftoneReliefTextures(maxAniso);
    const dialTexture = createAstrolabeDialTexture(maxAniso);
    const shadowTexture = createContactShadowTexture();

    // Shared PBR materials updated smoothly when finish changes
    const initialCfg = getOrreryFinishConfig(finishRef.current);

    const coreMat = new THREE.MeshStandardMaterial({
      color: initialCfg.coreColor,
      map: albedoMap,
      bumpMap,
      bumpScale: 0.032,
      roughness: initialCfg.coreRoughness,
      metalness: initialCfg.coreMetalness,
      envMapIntensity: 1.0,
    });

    const ringMat = new THREE.MeshPhysicalMaterial({
      color: initialCfg.ringColor,
      roughness: initialCfg.ringRoughness,
      metalness: initialCfg.ringMetalness,
      clearcoat: 0.65,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.35,
    });

    const dialBandMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: dialTexture,
      roughness: 0.42,
      metalness: 0.68,
      envMapIntensity: 1.15,
    });

    const gimbalMat = new THREE.MeshPhysicalMaterial({
      color: initialCfg.gimbalColor,
      roughness: initialCfg.gimbalRoughness,
      metalness: initialCfg.gimbalMetalness,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.25,
    });

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xdce8ff,
      roughness: 0.05,
      metalness: 0.04,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.08 : 0.24,
      ior: 1.5,
      thickness: 0.7,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: false,
      envMapIntensity: 1.4,
    });

    const primaryStarMat = new THREE.MeshStandardMaterial({
      color: initialCfg.starCoreColor,
      emissive: initialCfg.starCoreColor,
      emissiveIntensity: 1.65,
      roughness: 0.12,
      metalness: 0.6,
    });

    const sisterStarMat = new THREE.MeshStandardMaterial({
      color: initialCfg.starAccentColor,
      emissive: initialCfg.starAccentColor,
      emissiveIntensity: 1.15,
      roughness: 0.18,
      metalness: 0.55,
    });

    // === Composite 11-Part Alcyone Celestial Orrery Group ===
    const orreryRoot = new THREE.Group();
    orreryRoot.position.y = 0.28;
    scene.add(orreryRoot);

    const disposables: { dispose: () => void }[] = [
      bumpMap,
      albedoMap,
      dialTexture,
      shadowTexture,
      coreMat,
      ringMat,
      dialBandMat,
      gimbalMat,
      crystalMat,
      primaryStarMat,
      sisterStarMat,
    ];

    // Part 1: Halftone-etched Celestial Core Sphere (open hemisphere cutaway feel via inner dark sphere)
    const coreGeo = new THREE.SphereGeometry(1.02, 48, 36);
    disposables.push(coreGeo);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.castShadow = !isSoftwareGl;
    coreMesh.receiveShadow = !isSoftwareGl;
    orreryRoot.add(coreMesh);

    // Part 2: Tapered LatheGeometry Polar Axis Spindle + Machined Pole Caps
    const spindlePoints = [
      new THREE.Vector2(0.001, -1.72),
      new THREE.Vector2(0.055, -1.58),
      new THREE.Vector2(0.025, -1.25),
      new THREE.Vector2(0.072, -1.04),
      new THREE.Vector2(0.032, 0.0),
      new THREE.Vector2(0.072, 1.04),
      new THREE.Vector2(0.025, 1.25),
      new THREE.Vector2(0.055, 1.58),
      new THREE.Vector2(0.001, 1.72),
    ];
    const spindleGeo = new THREE.LatheGeometry(spindlePoints, 28);
    disposables.push(spindleGeo);
    const spindleMesh = new THREE.Mesh(spindleGeo, ringMat);
    spindleMesh.rotation.z = -0.22;
    orreryRoot.add(spindleMesh);

    // Part 3: Inner Beveled Equatorial Astrolabe Ring (ExtrudeGeometry + Engraved Dial)
    const equatorialGroup = new THREE.Group();
    equatorialGroup.rotation.x = Math.PI / 2 - 0.12;
    orreryRoot.add(equatorialGroup);

    const eqShape = new THREE.Shape();
    eqShape.absarc(0, 0, 1.54, 0, Math.PI * 2, false);
    const eqHole = new THREE.Path();
    eqHole.absarc(0, 0, 1.32, 0, Math.PI * 2, true);
    eqShape.holes.push(eqHole);
    const eqRingGeo = new THREE.ExtrudeGeometry(eqShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      curveSegments: 64,
    });
    eqRingGeo.center();
    disposables.push(eqRingGeo);
    const eqRingMesh = new THREE.Mesh(eqRingGeo, dialBandMat);
    equatorialGroup.add(eqRingMesh);

    // 4 Cardinal Astrolabe Index Pins on Equatorial Ring
    const pinGeo = new THREE.CylinderGeometry(0.026, 0.036, 0.14, 12);
    disposables.push(pinGeo);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const pin = new THREE.Mesh(pinGeo, ringMat);
      pin.position.set(Math.cos(a) * 1.43, Math.sin(a) * 1.43, 0);
      pin.rotation.z = a - Math.PI / 2;
      equatorialGroup.add(pin);
    }

    // Part 4: Primary Inclined Alcyone Orbital Ring Assembly (3 concentric machined rings)
    const inclinedRingGroup = new THREE.Group();
    inclinedRingGroup.rotation.set(Math.PI / 2 + 0.34, 0.12, -0.36);
    orreryRoot.add(inclinedRingGroup);

    const innerRimGeo = new THREE.TorusGeometry(1.94, 0.038, 20, 96);
    const midTrackGeo = new THREE.TorusGeometry(2.14, 0.022, 16, 96);
    const outerBezelGeo = new THREE.TorusGeometry(2.34, 0.016, 16, 96);
    disposables.push(innerRimGeo, midTrackGeo, outerBezelGeo);

    const innerRimMesh = new THREE.Mesh(innerRimGeo, ringMat);
    const midTrackMesh = new THREE.Mesh(midTrackGeo, gimbalMat);
    const outerBezelMesh = new THREE.Mesh(outerBezelGeo, ringMat);
    inclinedRingGroup.add(innerRimMesh, midTrackMesh, outerBezelMesh);

    // Part 5: Outer Counter-Rotating Declination Meridian Gimbal + 4 Trunnion Clamps
    const outerGimbalGroup = new THREE.Group();
    outerGimbalGroup.rotation.set(0.18, 0.42, 0.16);
    orreryRoot.add(outerGimbalGroup);

    const declRingGeo = new THREE.TorusGeometry(1.78, 0.028, 18, 96);
    disposables.push(declRingGeo);
    const declRingMesh = new THREE.Mesh(declRingGeo, gimbalMat);
    outerGimbalGroup.add(declRingMesh);

    const clampGeo = new THREE.BoxGeometry(0.11, 0.075, 0.085);
    disposables.push(clampGeo);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const clamp = new THREE.Mesh(clampGeo, ringMat);
      clamp.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0);
      clamp.rotation.z = a;
      outerGimbalGroup.add(clamp);
    }

    // Part 6: Smooth Optical Crystal Containment Shell
    const crystalGeo = new THREE.SphereGeometry(1.26, 48, 32);
    disposables.push(crystalGeo);
    const crystalShell = new THREE.Mesh(crystalGeo, crystalMat);
    crystalShell.renderOrder = 6;
    orreryRoot.add(crystalShell);

    // Part 7: Seven Sisters Pleiades Diffraction-Star Cluster (razor-sharp crossed 4-point blades)
    const starsGroup = new THREE.Group();
    orreryRoot.add(starsGroup);

    const primaryStarGeo = buildFourPointStarGeometry(0.36, 0.052, 0.022);
    const sisterStarGeo = buildFourPointStarGeometry(0.21, 0.036, 0.016);
    disposables.push(primaryStarGeo, sisterStarGeo);

    const pleiadesSpec = getPleiadesStars3D();
    const starNodes: { group: THREE.Group; base: THREE.Vector3; isPrimary: boolean }[] = [];

    for (const s of pleiadesSpec) {
      const starNode = new THREE.Group();
      const mat = s.isPrimary ? primaryStarMat : sisterStarMat;
      const geo = s.isPrimary ? primaryStarGeo : sisterStarGeo;

      // Two orthogonally crossed star blades create a crisp 3D optical diffraction spike from every angle
      const bladeA = new THREE.Mesh(geo, mat);
      const bladeB = new THREE.Mesh(geo, mat);
      bladeB.rotation.y = Math.PI / 2;
      starNode.add(bladeA, bladeB);

      const base = new THREE.Vector3(s.x * 1.48, s.y * 1.48, s.z * 1.48 + (s.isPrimary ? 0.92 : 0.65));
      starNode.position.copy(base);
      starNode.scale.setScalar(s.scale);
      starsGroup.add(starNode);
      starNodes.push({ group: starNode, base, isPrimary: s.isPrimary });
    }

    // Part 8: InstancedMesh Orbital Halftone Star-Dust Halo (180 faceted octahedrons)
    const dustCount = 180;
    const dustGeo = new THREE.OctahedronGeometry(0.026, 0);
    const dustMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.72,
      emissive: 0x2a2418,
      emissiveIntensity: 0.35,
    });
    disposables.push(dustGeo, dustMat);

    const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    dustMesh.frustumCulled = false;

    const dustAngles = new Float32Array(dustCount);
    const dustRadii = new Float32Array(dustCount);
    const dustHeights = new Float32Array(dustCount);
    const dustSpeeds = new Float32Array(dustCount);
    const dustScales = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const t = i / dustCount;
      const hashA = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      const randA = hashA - Math.floor(hashA);
      const hashB = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const randB = hashB - Math.floor(hashB);

      dustAngles[i] = t * Math.PI * 2 + randA * 0.4;
      dustRadii[i] = 1.88 + randB * 0.85;
      dustHeights[i] = (randA - 0.5) * 0.34;
      dustSpeeds[i] = 0.08 + randB * 0.16;
      dustScales[i] = 0.75 + randA * 0.65;

      _scratchColor.setHex(i % 2 === 0 ? initialCfg.dustTintA : initialCfg.dustTintB);
      dustMesh.setColorAt(i, _scratchColor);
    }
    if (dustMesh.instanceColor) dustMesh.instanceColor.needsUpdate = true;
    inclinedRingGroup.add(dustMesh);

    // Part 9: Soft Contact Grounding Disc
    const groundGeo = new THREE.PlaneGeometry(7.2, 7.2);
    const groundMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    });
    disposables.push(groundGeo, groundMat);
    const groundDisc = new THREE.Mesh(groundGeo, groundMat);
    groundDisc.rotation.x = -Math.PI / 2;
    groundDisc.position.y = -2.32;
    scene.add(groundDisc);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track scripted camera preset transitions and cancel immediately when user drags
    let activePresetNonce = 0;
    let transitioningCamera = false;
    let targetCamPos = new THREE.Vector3(...heroPose.position);
    let targetCamLook = new THREE.Vector3(...heroPose.target);

    const onControlStart = () => {
      transitioningCamera = false;
    };
    controls.addEventListener('start', onControlStart);

    // Smoothly track finish application
    let appliedFinish: OrreryFinish = finishRef.current;
    let currentExplode = 0;

    // Pause completely when viewport is scrolled off-screen
    let isVisible = true;
    let destroyed = false;
    let frameHandle = 0;
    let lastTimestamp = performance.now();
    let elapsed = 0;

    const applyFinishMaterials = (nextFinish: OrreryFinish) => {
      const cfg = getOrreryFinishConfig(nextFinish);
      coreMat.color.setHex(cfg.coreColor);
      coreMat.roughness = cfg.coreRoughness;
      coreMat.metalness = cfg.coreMetalness;

      ringMat.color.setHex(cfg.ringColor);
      ringMat.roughness = cfg.ringRoughness;
      ringMat.metalness = cfg.ringMetalness;

      gimbalMat.color.setHex(cfg.gimbalColor);
      gimbalMat.roughness = cfg.gimbalRoughness;
      gimbalMat.metalness = cfg.gimbalMetalness;

      primaryStarMat.color.setHex(cfg.starCoreColor);
      primaryStarMat.emissive.setHex(cfg.starCoreColor);
      sisterStarMat.color.setHex(cfg.starAccentColor);
      sisterStarMat.emissive.setHex(cfg.starAccentColor);

      for (let i = 0; i < dustCount; i++) {
        _scratchColor.setHex(i % 2 === 0 ? cfg.dustTintA : cfg.dustTintB);
        dustMesh.setColorAt(i, _scratchColor);
      }
      if (dustMesh.instanceColor) dustMesh.instanceColor.needsUpdate = true;
      appliedFinish = nextFinish;
    };

    const scheduleAfterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (destroyed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameHandle = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameHandle = window.setTimeout(cb, 80);
          }
        };
        frameHandle = window.setTimeout(poll, 5);
      } else {
        frameHandle = window.setTimeout(cb, 90);
      }
    };

    const tick = () => {
      if (destroyed) return;
      if (!isVisible) {
        frameHandle = 0;
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      if (!prefersReducedMotion) {
        elapsed += dt;
      }

      // Sync material finish
      if (finishRef.current !== appliedFinish) {
        applyFinishMaterials(finishRef.current);
      }

      // Check camera preset requests
      if (presetTriggerRef.current.nonce !== activePresetNonce) {
        activePresetNonce = presetTriggerRef.current.nonce;
        const pose = getOrreryCameraPose(presetTriggerRef.current.preset);
        targetCamPos.set(...pose.position);
        targetCamLook.set(...pose.target);
        transitioningCamera = true;
      }

      if (transitioningCamera) {
        const dampFactor = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(targetCamPos, dampFactor);
        controls.target.lerp(targetCamLook, dampFactor);
        if (
          camera.position.distanceToSquared(targetCamPos) < 0.0008 &&
          controls.target.distanceToSquared(targetCamLook) < 0.0008
        ) {
          camera.position.copy(targetCamPos);
          controls.target.copy(targetCamLook);
          transitioningCamera = false;
        }
      }

      // Smoothly damp exploded view separation
      currentExplode = THREE.MathUtils.damp(currentExplode, explodeRef.current, 6.0, dt);
      const offsets = computeExplodedLayerOffsets(currentExplode);

      // Kinetic celestial rotation
      orreryRoot.rotation.y = elapsed * 0.14;
      coreMesh.rotation.y = -elapsed * 0.1;
      equatorialGroup.rotation.z = elapsed * 0.22;
      equatorialGroup.position.y = offsets.equatorialRingY;
      outerGimbalGroup.rotation.x = 0.18 + elapsed * 0.18;
      outerGimbalGroup.rotation.z = 0.16 - elapsed * 0.12;
      outerGimbalGroup.scale.setScalar(offsets.outerGimbalScale);
      crystalShell.rotation.y = -elapsed * 0.08;
      crystalShell.scale.setScalar(offsets.crystalShellScale);
      spindleMesh.scale.set(1, 1 + offsets.spindleExtendY * 0.45, 1);

      // Gentle Pleiades star breathing + exploded spread
      for (let i = 0; i < starNodes.length; i++) {
        const node = starNodes[i];
        node.group.position.copy(node.base).multiplyScalar(offsets.starSpreadScale);
        node.group.rotation.z = elapsed * (node.isPrimary ? 0.35 : -0.45 + i * 0.06);
        node.group.rotation.y = elapsed * 0.24;
      }

      // Update orbiting instanced star dust (zero allocations)
      const dustSpread = 1 + currentExplode * 0.18;
      for (let i = 0; i < dustCount; i++) {
        const angle = dustAngles[i] + elapsed * dustSpeeds[i];
        const r = dustRadii[i] * dustSpread;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        const z = dustHeights[i] * (1 + currentExplode * 0.9);
        _scratchPos.set(x, y, z);
        _scratchEuler.set(elapsed * 0.5 + i, elapsed * 0.3, 0);
        _scratchQuat.setFromEuler(_scratchEuler);
        const s = dustScales[i];
        _scratchScale.set(s, s, s);
        _scratchMatrix.compose(_scratchPos, _scratchQuat, _scratchScale);
        dustMesh.setMatrixAt(i, _scratchMatrix);
      }
      dustMesh.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        scheduleAfterDraw(tick);
      } else {
        frameHandle = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (destroyed || frameHandle !== 0) return;
      lastTimestamp = performance.now();
      tick();
    };

    const stopLoop = () => {
      if (frameHandle !== 0) {
        window.cancelAnimationFrame(frameHandle);
        window.clearTimeout(frameHandle);
        frameHandle = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isVisible = visible;
        if (visible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      if (destroyed) return;
      const w = Math.max(320, container.clientWidth);
      const h = Math.max(320, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
    };
    const onContextRestored = () => {
      startLoop();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    startLoop();

    return () => {
      destroyed = true;
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      envTarget.dispose();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
    };
  }, []);

  const finishes: OrreryFinish[] = ['obsidian', 'champagne', 'cryo'];
  const presets: OrreryCameraPreset[] = ['hero', 'polar', 'edge'];

  return (
    <div
      ref={containerRef}
      data-testid="alcyone-orrery-viewport"
      data-finish={finish}
      data-camera-preset={cameraPreset}
      data-explode={explode.toFixed(2)}
      className={`relative h-[460px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#06070B] sm:h-[540px] ${className}`}
    >
      {/* Dedicated isolated WebGL mount node */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        role="img"
        aria-label="Interactive 3D Alcyone Celestial Orrery. Drag to orbit around the Pleiades monolith."
      />

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#06070B] p-8 text-center">
          <p className="font-mono text-xs text-[#949BA8]">
            3D Orrery requires WebGL support.
          </p>
        </div>
      )}

      {/* Minimal unobtrusive top-left title coordinate (solid backing, zero backdrop-blur) */}
      <div className="pointer-events-none absolute left-4 top-4 z-10">
        <p className="font-mono text-[10px] tracking-[0.14em] text-[#EFE5CF]">
          Alcyone Orrery · 360° Interactive WebGL
        </p>
        <p className="mt-0.5 text-[11px] text-[#8E96A6]">
          Drag sculpture to orbit · Adjust layers below
        </p>
      </div>

      {/* Collapsible Unified Bottom Control Dock (zero viewport center occlusion, solid dark surface) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex flex-col items-center px-3">
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          aria-expanded={!dockCollapsed}
          aria-label={dockCollapsed ? 'Show 3D Orrery controls' : 'Hide 3D Orrery controls'}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#0B0C11] px-2.5 py-1 font-mono text-[10px] text-[#949BA8] transition-colors hover:border-white/25 hover:text-[#F4F5F8] cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3 w-3" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div
            role="toolbar"
            aria-label="3D Orrery controls"
            className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 rounded-full border border-white/12 bg-[#0A0B10]/95 px-3 py-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.7)] sm:flex-nowrap"
          >
            {/* Exploded View Slider */}
            <label className="flex items-center gap-1.5 text-[11px] text-[#B8C0CE] shrink-0">
              <span className="font-mono text-[10px] text-[#8E96A6]">Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                aria-label="Exploded view separation"
                className="alcyone-range w-14 sm:w-16"
              />
            </label>

            <span className="hidden h-3.5 w-px bg-white/12 sm:block shrink-0" aria-hidden="true" />

            {/* Material Finish Selector */}
            <div className="flex items-center gap-0.5 shrink-0" role="group" aria-label="Material finish">
              {finishes.map((id) => {
                const cfg = getOrreryFinishConfig(id);
                const active = finish === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFinish(id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#F4F5F8] text-[#050507]'
                        : 'text-[#949BA8] hover:bg-white/[0.06] hover:text-[#F4F5F8]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full border border-black/30"
                      style={{ backgroundColor: cfg.swatch }}
                      aria-hidden="true"
                    />
                    <span>{cfg.label}</span>
                  </button>
                );
              })}
            </div>

            <span className="hidden h-3.5 w-px bg-white/12 sm:block shrink-0" aria-hidden="true" />

            {/* Camera Angle Presets */}
            <div className="flex items-center gap-0.5 shrink-0" role="group" aria-label="Camera angle">
              {presets.map((id) => {
                const pose = getOrreryCameraPose(id);
                const active = cameraPreset === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectCameraPreset(id)}
                    aria-pressed={active}
                    className={`rounded-full px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white/14 text-[#EFE5CF]'
                        : 'text-[#949BA8] hover:text-[#F4F5F8]'
                    }`}
                  >
                    {pose.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setExplode(0);
                  setFinish('obsidian');
                  handleSelectCameraPreset('hero');
                }}
                aria-label="Reset 3D Orrery view"
                title="Reset view"
                className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#949BA8] transition-colors hover:border-white/25 hover:text-[#F4F5F8] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
