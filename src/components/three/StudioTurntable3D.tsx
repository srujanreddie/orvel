import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { GeometryPreset, MetalVariant } from '../../types/store';
import { buildGeometryForPreset, type ProceduralAssembly } from './proceduralJewelry';
import {
  afterSoftwareDraw,
  createContactShadowTexture,
  createEngravingTexture,
  createStudioEnvironment,
  detectSoftwareWebGL,
  isWebGLAvailable,
} from './webglUtils';

interface StudioTurntable3DProps {
  geometryPreset: GeometryPreset;
  activeMetal: MetalVariant;
  engravingText: string;
}

const _targetColor = new THREE.Color();

export function StudioTurntable3D({
  geometryPreset,
  activeMetal,
  engravingText,
}: StudioTurntable3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeMetalRef = useRef<MetalVariant>(activeMetal);
  const engravingTextRef = useRef<string>(engravingText);
  const assemblyRef = useRef<ProceduralAssembly | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const renderNowRef = useRef<(() => void) | null>(null);
  const [webglSupported] = useState(() => isWebGLAvailable());

  useEffect(() => {
    activeMetalRef.current = activeMetal;
    renderNowRef.current?.();
    requestRenderRef.current?.();
  }, [activeMetal]);

  useEffect(() => {
    engravingTextRef.current = engravingText;
    const assembly = assemblyRef.current;
    const renderer = rendererRef.current;
    const mesh = assembly?.engravingMesh;
    if (!mesh || !renderer) return;
    const mat = mesh.material as THREE.MeshPhysicalMaterial;
    const oldMap = mat.map;
    const nextTex = createEngravingTexture(
      engravingText,
      activeMetal.swatchHex,
      renderer.capabilities.getMaxAnisotropy(),
    );
    mat.map = nextTex;
    mat.color.set('#FFFFFF');
    mat.needsUpdate = true;
    oldMap?.dispose();
    renderNowRef.current?.();
    requestRenderRef.current?.();
  }, [engravingText, activeMetal.swatchHex]);

  // 1. Initialize WebGLRenderer, studio HDRI environment, lights & controls ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglSupported) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 280);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    rendererRef.current = renderer;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0.32, 0.36, 5.55);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 2.8;
    controls.maxDistance = 7.6;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.95;

    const hemi = new THREE.HemisphereLight('#FFFFFF', '#CEC6E0', 0.95);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight('#FFFDF8', 1.85);
    keyLight.position.set(3.8, 4.8, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#EFE9FC', 1.05);
    fillLight.position.set(-4.2, 1.4, 3.8);
    scene.add(fillLight);

    const bounceLight = new THREE.DirectionalLight('#FFF5E8', 0.95);
    bounceLight.position.set(0.5, -4.5, 3.5);
    scene.add(bounceLight);

    const rimLight = new THREE.DirectionalLight('#E2D8F6', 1.15);
    rimLight.position.set(-3.4, 2.8, -3.6);
    scene.add(rimLight);

    // Soft radial contact shadow plane on obsidian studio floor
    const floorShadowTex = createContactShadowTexture();
    const floorShadowGeo = new THREE.PlaneGeometry(3.6, 3.6);
    const floorShadowMat = new THREE.MeshBasicMaterial({
      map: floorShadowTex,
      transparent: true,
      depthWrite: false,
    });
    const floorShadow = new THREE.Mesh(floorShadowGeo, floorShadowMat);
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = -1.36;
    scene.add(floorShadow);

    const staticDisposables: { dispose: () => void }[] = [
      envTex,
      floorShadowTex,
      floorShadowGeo,
      floorShadowMat,
    ];

    let renderBusy = false;
    let renderDirty = false;
    let frameId = 0;
    let watchTickTimer = 0;
    let disposed = false;
    let isVisible = true;
    let loopActive = false;

    const lerpMetalState = (dt: number) => {
      const assembly = assemblyRef.current;
      if (!assembly) return false;
      const target = activeMetalRef.current;
      let settling = false;
      for (const mat of assembly.metalMaterials) {
        if (mat === assembly.engravingMesh?.material) {
          mat.metalness = 0.52;
          mat.roughness = 0.36;
          continue;
        }
        const tintFactor = Number(mat.userData.tintFactor ?? 1.0);
        const roughnessOffset = Number(mat.userData.roughnessOffset ?? 0);
        _targetColor.set(target.swatchHex).multiplyScalar(tintFactor);
        const targetRoughness = THREE.MathUtils.clamp(
          target.roughness + roughnessOffset,
          0.03,
          0.95,
        );

        mat.color.lerp(_targetColor, 1 - Math.exp(-7 * dt));
        mat.metalness = THREE.MathUtils.damp(mat.metalness, target.metalness, 7, dt);
        mat.roughness = THREE.MathUtils.damp(mat.roughness, targetRoughness, 7, dt);
        if (
          Math.abs(mat.roughness - targetRoughness) > 0.005 ||
          Math.abs(mat.metalness - target.metalness) > 0.005
        ) {
          settling = true;
        }
      }
      return settling;
    };

    const clock = new THREE.Clock();

    const renderNow = () => {
      if (disposed) return;
      controls.update();
      lerpMetalState(isSoftwareGl ? 1.0 : 0.032);
      assemblyRef.current?.onTick?.(new Date(), clock.getElapsedTime());
      renderer.render(scene, camera);
    };
    renderNowRef.current = renderNow;

    const requestRender = () => {
      if (disposed || !isVisible) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed || !isVisible) {
          renderBusy = false;
          return;
        }
        renderDirty = false;
        controls.update();
        const settling = lerpMetalState(isSoftwareGl ? 1.0 : 0.032);
        assemblyRef.current?.onTick?.(new Date(), clock.getElapsedTime());
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if ((renderDirty || settling) && isVisible) requestRender();
        };
        if (isSoftwareGl) {
          frameId = afterSoftwareDraw(renderer, done);
        } else {
          done();
        }
      });
    };
    requestRenderRef.current = requestRender;

    const onControlsChange = () => {
      if (isSoftwareGl || !loopActive) requestRender();
    };
    controls.addEventListener('change', onControlsChange);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    const continuousTick = () => {
      if (disposed || !isVisible) {
        loopActive = false;
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.05);
      controls.update();
      lerpMetalState(dt);
      assemblyRef.current?.onTick?.(new Date(), clock.getElapsedTime());
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(continuousTick);
    };

    const startViewportLoop = () => {
      if (disposed || !isVisible) return;
      if (isSoftwareGl) {
        requestRender();
        if (!watchTickTimer) {
          watchTickTimer = window.setInterval(() => {
            if (!disposed && isVisible && !renderBusy && assemblyRef.current?.onTick) {
              requestRender();
            }
          }, 1000);
        }
      } else if (!loopActive) {
        loopActive = true;
        clock.getDelta();
        continuousTick();
      }
    };

    const stopViewportLoop = () => {
      loopActive = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (watchTickTimer) {
        clearInterval(watchTickTimer);
        watchTickTimer = 0;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        isVisible = nextVisible;
        if (nextVisible) {
          startViewportLoop();
        } else {
          stopViewportLoop();
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    startViewportLoop();

    return () => {
      disposed = true;
      stopViewportLoop();
      requestRenderRef.current = null;
      renderNowRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
      observer.disconnect();
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      window.removeEventListener('resize', onResize);
      if (assemblyRef.current) {
        scene.remove(assemblyRef.current.root);
        assemblyRef.current.disposables.forEach((d) => d.dispose());
        assemblyRef.current = null;
      }
      staticDisposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported]);

  // 2. Swap ONLY the procedural jewelry assembly on product change without recreating WebGL context
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer || !webglSupported) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prev = assemblyRef.current;
    if (prev) {
      scene.remove(prev.root);
      prev.disposables.forEach((d) => d.dispose());
      assemblyRef.current = null;
    }

    const next = buildGeometryForPreset(geometryPreset, isSoftwareGl);
    assemblyRef.current = next;

    // Project engraving onto swapped preset if present
    if (next.engravingMesh) {
      const mat = next.engravingMesh.material as THREE.MeshPhysicalMaterial;
      const tex = createEngravingTexture(
        engravingTextRef.current,
        activeMetalRef.current.swatchHex,
        renderer.capabilities.getMaxAnisotropy(),
      );
      mat.map = tex;
      mat.color.set('#FFFFFF');
      mat.metalness = 0.52;
      mat.roughness = 0.36;
      mat.needsUpdate = true;
    }

    // Immediately snap metals to active swatch so switching products never flashes wrong alloy
    const target = activeMetalRef.current;
    for (const mat of next.metalMaterials) {
      if (mat === next.engravingMesh?.material) continue;
      const tintFactor = Number(mat.userData.tintFactor ?? 1.0);
      const roughnessOffset = Number(mat.userData.roughnessOffset ?? 0);
      mat.color.set(target.swatchHex).multiplyScalar(tintFactor);
      mat.metalness = target.metalness;
      mat.roughness = THREE.MathUtils.clamp(target.roughness + roughnessOffset, 0.03, 0.95);
    }

    next.onTick?.(new Date(), 0);
    scene.add(next.root);
    renderNowRef.current?.();
    requestRenderRef.current?.();
  }, [geometryPreset, webglSupported]);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#15121D] text-[#F8F6FC]">
        <span className="text-xs tracking-[0.22em] uppercase">3D View</span>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="studio-turntable-canvas"
      aria-label="Interactive 3D jewelry view"
      className="w-full h-full relative cursor-grab active:cursor-grabbing"
    />
  );
}
