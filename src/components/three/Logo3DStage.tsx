'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { Camera, ChevronDown, ChevronUp, Pause, Play, RotateCcw } from 'lucide-react';
import { isLightColor } from '../../utils/colorMath';

export type LogoFinish3D = 'accent' | 'obsidian' | 'chrome' | 'glass';
export type CameraPreset3D = 'studio' | 'front' | 'top' | 'hero';

interface Logo3DStageProps {
  symbolSvg: string;
  accentColor: string;
  brandName: string;
}

const CAMERA_PRESETS: Record<
  CameraPreset3D,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  studio: { pos: [2.85, 1.85, 5.15], target: [0, -0.08, 0], label: '3/4' },
  front: { pos: [0, 0.42, 5.35], target: [0, -0.06, 0], label: 'Front' },
  top: { pos: [0, 5.6, 0.75], target: [0, 0.05, 0], label: 'Top' },
  hero: { pos: [-3.25, 1.05, 4.75], target: [0, -0.05, 0], label: 'Hero' },
};

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = String(
      dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) || ''
    );
    const isSoft = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return isSoft;
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 126);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function disposeObjectSubtree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}

function buildExtrudedSymbolGroup(
  svgString: string,
  extrudeDepth: number,
  material: THREE.Material
): THREE.Group {
  const wrapper = new THREE.Group();
  const normalizedSvg = svgString.replace(/currentColor/gi, '#111111');
  const loader = new SVGLoader();
  const parsed = loader.parse(normalizedSvg);
  const rawGroup = new THREE.Group();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: Math.max(4, extrudeDepth * 22),
    bevelEnabled: true,
    bevelThickness: 1.8,
    bevelSize: 1.1,
    bevelSegments: 3,
    curveSegments: 20,
  };

  for (const path of parsed.paths) {
    const style = (path.userData?.style || {}) as {
      fill?: string;
      stroke?: string;
      strokeWidth?: string;
    };
    const hasFill = style.fill && style.fill !== 'none';
    const hasStroke = style.stroke && style.stroke !== 'none';

    if (hasFill) {
      const shapes = path.toShapes();
      for (const shape of shapes) {
        const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
        const mesh = new THREE.Mesh(geom, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        rawGroup.add(mesh);
      }
    }

    if (hasStroke) {
      const strokeWidth = parseFloat(String(style.strokeWidth || '8')) || 8;
      const radius = Math.max(1.8, strokeWidth * 0.45);
      const zScale = Math.max(0.55, extrudeDepth * 1.15);

      for (const subPath of path.subPaths) {
        const pts2d = subPath.getSpacedPoints(48);
        if (pts2d.length < 2) continue;

        const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
        const curve = new THREE.CatmullRomCurve3(pts3d, false, 'catmullrom', 0.25);
        const tubeGeom = new THREE.TubeGeometry(curve, 64, radius, 14, false);
        const tubeMesh = new THREE.Mesh(tubeGeom, material);
        tubeMesh.scale.set(1, 1, zScale);
        tubeMesh.castShadow = true;
        tubeMesh.receiveShadow = true;
        rawGroup.add(tubeMesh);

        // Rounded sculptural endcaps for stroke paths
        const capGeomStart = new THREE.SphereGeometry(radius, 14, 12);
        const capStart = new THREE.Mesh(capGeomStart, material);
        capStart.position.copy(pts3d[0]);
        capStart.scale.set(1, 1, zScale);
        capStart.castShadow = true;
        rawGroup.add(capStart);

        const capGeomEnd = new THREE.SphereGeometry(radius, 14, 12);
        const capEnd = new THREE.Mesh(capGeomEnd, material);
        capEnd.position.copy(pts3d[pts3d.length - 1]);
        capEnd.scale.set(1, 1, zScale);
        capEnd.castShadow = true;
        rawGroup.add(capEnd);
      }
    }
  }

  // Fallback geometric monolith if empty SVG paths
  if (rawGroup.children.length === 0) {
    const box = new THREE.BoxGeometry(60, 60, Math.max(10, extrudeDepth * 20));
    rawGroup.add(new THREE.Mesh(box, material));
  }

  // Flip Y so SVG coordinates sit upright in Three.js world space, then center & normalize to ~1.75m height
  rawGroup.scale.y = -1;
  rawGroup.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(rawGroup);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  bounds.getSize(size);
  bounds.getCenter(center);

  const maxDim = Math.max(size.x, size.y, 1);
  const normScale = 1.75 / maxDim;

  rawGroup.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);
  rawGroup.scale.set(normScale, -normScale, normScale);
  wrapper.add(rawGroup);
  return wrapper;
}

export function Logo3DStage({ symbolSvg, accentColor, brandName }: Logo3DStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const [finish, setFinish] = useState<LogoFinish3D>('accent');
  const [preset, setPreset] = useState<CameraPreset3D>('studio');
  const [depth, setDepth] = useState<number>(0.65);
  const [exploded, setExploded] = useState<number>(0);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const stateRef = useRef({
    finish,
    depth,
    exploded,
    autoRotate,
    targetCamPos: new THREE.Vector3(...CAMERA_PRESETS.studio.pos),
    targetLookAt: new THREE.Vector3(...CAMERA_PRESETS.studio.target),
    camTweenActive: false,
  });

  const sceneApiRef = useRef<{
    requestRender: () => void;
    rebuildGeometry: () => void;
    applyFinish: (f: LogoFinish3D) => void;
    exportPng: () => void;
    resetView: () => void;
  } | null>(null);

  useEffect(() => {
    stateRef.current.autoRotate = autoRotate;
    sceneApiRef.current?.requestRender();
  }, [autoRotate]);

  useEffect(() => {
    stateRef.current.exploded = exploded;
    sceneApiRef.current?.requestRender();
  }, [exploded]);

  useEffect(() => {
    stateRef.current.depth = depth;
    sceneApiRef.current?.rebuildGeometry();
    sceneApiRef.current?.requestRender();
  }, [depth, symbolSvg]);

  useEffect(() => {
    stateRef.current.finish = finish;
    sceneApiRef.current?.applyFinish(finish);
    sceneApiRef.current?.requestRender();
  }, [finish, accentColor]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 760;
    const height = container.clientHeight || 430;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0E0F13');

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.88;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.studio.pos);

    const controls = new OrbitControls(camera, canvas);
    controls.target.set(...CAMERA_PRESETS.studio.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 2.2;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.52;
    controls.update();

    // Studio 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf6f7fb, 0x1a1c22, 0.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4.5, 6.2, 4.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -2.5;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcdd8ff, 0.85);
    fillLight.position.set(-4.5, 2.4, -2.5);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xffffff, 1.4, 14);
    rimLight.position.set(0, 3.4, -3.5);
    scene.add(rimLight);

    // Composite Studio Assembly (4 architectural parts)
    const studioAssembly = new THREE.Group();
    scene.add(studioAssembly);

    // Part 1: Ground contact shadow disc
    const shadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), shadowMat);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -0.58;
    studioAssembly.add(shadowDisc);

    // Part 2: Anodized aluminum pedestal base
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x22242c,
      roughness: 0.34,
      metalness: 0.74,
    });
    const plinthMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.26, 1.38, 0.16, 64),
      plinthMat
    );
    plinthMesh.position.y = -0.49;
    plinthMesh.receiveShadow = true;
    studioAssembly.add(plinthMesh);

    // Part 3: Precision registration collar ring
    const collarMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentColor),
      roughness: 0.24,
      metalness: 0.55,
    });
    const collarMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.26, 0.022, 16, 96),
      collarMat
    );
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.y = -0.40;
    studioAssembly.add(collarMesh);

    // Part 4: Extruded SVG Brand Mark Container
    const symbolHolder = new THREE.Group();
    symbolHolder.position.y = 0.62;
    studioAssembly.add(symbolHolder);

    const heroMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(accentColor),
      roughness: 0.24,
      metalness: 0.35,
      clearcoat: 0.55,
      clearcoatRoughness: 0.14,
    });

    const createHeroMesh = () => {
      disposeObjectSubtree(symbolHolder);
      symbolHolder.clear();
      const built = buildExtrudedSymbolGroup(symbolSvg, stateRef.current.depth, heroMaterial);
      symbolHolder.add(built);
    };

    const applyFinishMaterial = (f: LogoFinish3D) => {
      if (f === 'obsidian') {
        scene.background = new THREE.Color('#090A0D');
        heroMaterial.color.set('#141519');
        heroMaterial.metalness = 0.25;
        heroMaterial.roughness = 0.16;
        heroMaterial.clearcoat = 0.85;
        heroMaterial.transmission = 0;
        heroMaterial.opacity = 1;
        heroMaterial.transparent = false;
        plinthMat.color.set('#18191F');
        collarMat.color.set(accentColor);
      } else if (f === 'chrome') {
        scene.background = new THREE.Color('#D8DBE2');
        heroMaterial.color.set('#F2F4F8');
        heroMaterial.metalness = 0.96;
        heroMaterial.roughness = 0.08;
        heroMaterial.clearcoat = 0.35;
        heroMaterial.transmission = 0;
        heroMaterial.opacity = 1;
        heroMaterial.transparent = false;
        plinthMat.color.set('#1C1D22');
        collarMat.color.set('#D2D6E0');
      } else if (f === 'glass') {
        scene.background = new THREE.Color('#11141B');
        heroMaterial.color.set('#EBF4FF');
        heroMaterial.metalness = 0.02;
        heroMaterial.roughness = 0.08;
        heroMaterial.clearcoat = 1.0;
        heroMaterial.ior = 1.52;
        heroMaterial.thickness = 0.9;
        heroMaterial.transmission = isSoftwareGl ? 0 : 0.88;
        heroMaterial.opacity = isSoftwareGl ? 0.45 : 1;
        heroMaterial.transparent = true;
        plinthMat.color.set('#191B22');
        collarMat.color.set(accentColor);
      } else {
        // Brand Accent
        const lightAccent = isLightColor(accentColor);
        scene.background = new THREE.Color(lightAccent ? '#121417' : '#0E0F13');
        heroMaterial.color.set(accentColor);
        heroMaterial.metalness = 0.18;
        heroMaterial.roughness = 0.22;
        heroMaterial.clearcoat = 0.65;
        heroMaterial.transmission = 0;
        heroMaterial.opacity = 1;
        heroMaterial.transparent = false;
        plinthMat.color.set('#16171C');
        collarMat.color.set(accentColor);
      }
      heroMaterial.needsUpdate = true;
    };

    createHeroMesh();
    applyFinishMaterial(stateRef.current.finish);

    // Pre-allocated animation values (zero GC inside frame loop)
    let rafId = 0;
    let disposed = false;
    let dirty = true;
    let lastDrawMs = 0;
    let currentExplode = 0;
    let prevTimeMs = performance.now();

    const gl = renderer.getContext();
    const afterDraw = (cb: FrameRequestCallback) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(cb);
        return;
      }
      const gl2 = gl as WebGL2RenderingContext;
      const sync = gl2.fenceSync ? gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      const elapsed = performance.now() - lastDrawMs;
      const minWait = Math.max(0, 80 - elapsed);
      const poll = () => {
        if (disposed) return;
        if (sync && gl2.clientWaitSync) {
          const status = gl2.clientWaitSync(sync, 0, 0);
          if (status === gl2.TIMEOUT_EXPIRED) {
            setTimeout(poll, 16);
            return;
          }
          gl2.deleteSync(sync);
        }
        setTimeout(() => {
          if (!disposed) rafId = requestAnimationFrame(cb);
        }, minWait);
      };
      setTimeout(poll, 0);
    };

    const requestRender = () => {
      dirty = true;
      if (!rafId && !disposed) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onControlStart = () => {
      stateRef.current.camTweenActive = false;
      requestRender();
    };
    const onControlChange = () => {
      dirty = true;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
      cancelAnimationFrame(rafId);
      rafId = 0;
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const renderFrame = (nowMs: number) => {
      rafId = 0;
      if (disposed) return;

      const dt = Math.min((nowMs - prevTimeMs) / 1000, 0.05);
      prevTimeMs = nowMs;

      let needsNextFrame = false;

      if (stateRef.current.autoRotate) {
        studioAssembly.rotation.y += dt * 0.42;
        needsNextFrame = true;
      }

      if (Math.abs(currentExplode - stateRef.current.exploded) > 0.002) {
        currentExplode = THREE.MathUtils.damp(currentExplode, stateRef.current.exploded, 7, dt);
        symbolHolder.position.y = 0.62 + currentExplode * 0.38;
        collarMesh.position.y = -0.40 + currentExplode * 0.14;
        plinthMesh.position.y = -0.49 - currentExplode * 0.14;
        needsNextFrame = true;
      }

      if (stateRef.current.camTweenActive) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          stateRef.current.targetCamPos.x,
          6,
          dt
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          stateRef.current.targetCamPos.y,
          6,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          stateRef.current.targetCamPos.z,
          6,
          dt
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          stateRef.current.targetLookAt.x,
          6,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          stateRef.current.targetLookAt.y,
          6,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          stateRef.current.targetLookAt.z,
          6,
          dt
        );
        if (camera.position.distanceTo(stateRef.current.targetCamPos) < 0.015) {
          stateRef.current.camTweenActive = false;
        } else {
          needsNextFrame = true;
        }
      }

      const dampingChanged = controls.update();
      if (dampingChanged && !isSoftwareGl) {
        needsNextFrame = true;
      }

      if (dirty || needsNextFrame) {
        lastDrawMs = performance.now();
        renderer.render(scene, camera);
        dirty = false;
      }

      if (needsNextFrame) {
        afterDraw(renderFrame);
      }
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(240, Math.round(entry.contentRect.width));
      const nextH = Math.max(240, Math.round(entry.contentRect.height));
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    });
    resizeObserver.observe(container);

    sceneApiRef.current = {
      requestRender,
      rebuildGeometry: () => {
        createHeroMesh();
        requestRender();
      },
      applyFinish: applyFinishMaterial,
      exportPng: () => {
        renderer.render(scene, camera);
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = url;
        link.download = `${brandName.toLowerCase().replace(/\s+/g, '-')}-3d-mark.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
      },
      resetView: () => {
        studioAssembly.rotation.y = 0;
        stateRef.current.targetCamPos.set(...CAMERA_PRESETS.studio.pos);
        stateRef.current.targetLookAt.set(...CAMERA_PRESETS.studio.target);
        stateRef.current.camTweenActive = true;
        requestRender();
      },
    };

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      disposeObjectSubtree(studioAssembly);
      shadowTex.dispose();
      shadowMat.dispose();
      plinthMat.dispose();
      collarMat.dispose();
      heroMaterial.dispose();
      envTarget.dispose();
      renderer.dispose();
      canvas.remove();
      sceneApiRef.current = null;
    };
  }, [symbolSvg, accentColor, brandName]);

  const handleSelectPreset = (next: CameraPreset3D) => {
    setPreset(next);
    stateRef.current.targetCamPos.set(...CAMERA_PRESETS[next].pos);
    stateRef.current.targetLookAt.set(...CAMERA_PRESETS[next].target);
    stateRef.current.camTweenActive = true;
    sceneApiRef.current?.requestRender();
  };

  return (
    <div className="symbl-stage-3d bg-[#0E0F13] min-h-[430px] sm:min-h-[470px]">
      <div
        ref={mountRef}
        className="w-full h-[430px] sm:h-[470px] cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D render of ${brandName} symbol`}
      />

      {contextLost && (
        <div className="absolute inset-0 bg-[#0E0F13] text-white/80 flex items-center justify-center text-[13px]">
          Restoring WebGL stage...
        </div>
      )}

      {/* Collapsible Solid Studio Bottom Dock (zero backdrop-blur over WebGL) */}
      <div className="symbl-3d-hud absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[660px] px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'accent', label: 'Accent' },
                { id: 'obsidian', label: 'Obsidian' },
                { id: 'chrome', label: 'Chrome' },
                { id: 'glass', label: 'Glass' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                data-active={finish === item.id}
                onClick={() => setFinish(item.id)}
                className="px-2.5 py-1 text-[11.5px] font-medium text-white/80 hover:text-white border border-white/15 cursor-pointer transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-label={autoRotate ? 'Pause 3D orbit' : 'Play 3D orbit'}
              className="p-1.5 text-white/80 hover:text-white border border-white/15 cursor-pointer"
            >
              {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => sceneApiRef.current?.resetView()}
              aria-label="Reset camera"
              className="p-1.5 text-white/80 hover:text-white border border-white/15 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => sceneApiRef.current?.exportPng()}
              aria-label="Export 3D PNG"
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-medium bg-white text-[#0D0E11] hover:bg-[#EAEAEA] cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              PNG
            </button>
            <button
              type="button"
              onClick={() => setHudCollapsed((v) => !v)}
              aria-label={hudCollapsed ? 'Show 3D controls' : 'Collapse 3D controls'}
              className="p-1.5 text-white/75 hover:text-white border border-white/15 cursor-pointer"
            >
              {hudCollapsed ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {!hudCollapsed && (
          <div className="mt-2.5 pt-2.5 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              {(Object.keys(CAMERA_PRESETS) as CameraPreset3D[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  data-active={preset === key}
                  onClick={() => handleSelectPreset(key)}
                  className="px-2.5 py-1 text-[11px] font-mono-spec text-white/75 hover:text-white border border-white/12 cursor-pointer transition-colors"
                >
                  {CAMERA_PRESETS[key].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-[11.5px] text-white/80">
                <span>Depth</span>
                <input
                  type="range"
                  min={0.25}
                  max={1.35}
                  step={0.05}
                  value={depth}
                  onChange={(e) => setDepth(Number(e.target.value))}
                  className="w-20 accent-white cursor-pointer"
                />
                <span className="font-mono-spec text-[11px] text-white/90">
                  {depth.toFixed(2)}
                </span>
              </label>

              <label className="flex items-center gap-2 text-[11.5px] text-white/80">
                <span>Explode</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={exploded}
                  onChange={(e) => setExploded(Number(e.target.value))}
                  className="w-20 accent-white cursor-pointer"
                />
                <span className="font-mono-spec text-[11px] text-white/90">
                  {Math.round(exploded * 100)}%
                </span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
