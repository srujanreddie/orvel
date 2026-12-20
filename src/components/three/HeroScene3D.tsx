import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { HeroLightingMode } from '../../types/store';
import {
  buildBasaltPedestalGroup,
  buildGoldCroissantAssembly,
  buildGoldHuggiesAssembly,
  buildSkeletonWatchAssembly,
} from './proceduralJewelry';
import {
  afterSoftwareDraw,
  createSilkShaderMaterial,
  createStarSpriteTexture,
  createStudioEnvironment,
  detectSoftwareWebGL,
  isWebGLAvailable,
} from './webglUtils';

interface HeroScene3DProps {
  lightingMode: HeroLightingMode;
  scrollVelocityRef: React.MutableRefObject<number>;
  paused?: boolean;
}

export function HeroScene3D({
  lightingMode,
  scrollVelocityRef,
  paused = false,
}: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const lightingModeRef = useRef<HeroLightingMode>(lightingMode);
  const pausedRef = useRef<boolean>(paused);
  const wakeLoopRef = useRef<(() => void) | null>(null);
  const [webglSupported] = useState(() => isWebGLAvailable());

  useEffect(() => {
    lightingModeRef.current = lightingMode;
  }, [lightingMode]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) {
      wakeLoopRef.current?.();
    }
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglSupported) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let cachedRect = container.getBoundingClientRect();
    const width = Math.max(cachedRect.width, 320);
    const height = Math.max(cachedRect.height, 320);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0.35, 0.35, 6.2);

    // Lightweight Liquid Silk Shader Plane Backdrop
    const silkGeo = new THREE.PlaneGeometry(26, 16, 22, 14);
    const silkMat = createSilkShaderMaterial(lightingModeRef.current === 'obsidian');
    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.position.set(0, 0, -4.5);
    scene.add(silkMesh);

    // Balanced Luminous Luxury Studio Rig (studio HDRI softboxes handle specular reflections natively)
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#CEC7DF', 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFDF8', 2.0);
    keyLight.position.set(4.5, 5.5, 5.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#EFE9FC', 1.15);
    fillLight.position.set(-4.5, 1.8, 4.2);
    scene.add(fillLight);

    const bounceLight = new THREE.DirectionalLight('#FFF4E4', 0.9);
    bounceLight.position.set(0.5, -4.2, 3.8);
    scene.add(bounceLight);

    const rimLight = new THREE.DirectionalLight('#DED2F4', 1.25);
    rimLight.position.set(-4.2, 2.6, -3.6);
    scene.add(rimLight);

    const disposables: { dispose: () => void }[] = [silkGeo, silkMat, envTexture];

    // Hero Sculpture Group (shifted right on desktop, softly centered on mobile)
    const sculptureGroup = new THREE.Group();
    const isWide = width >= 960;
    sculptureGroup.position.set(isWide ? 1.45 : 0.25, isWide ? 0.15 : -0.1, 0);
    sculptureGroup.scale.setScalar(isWide ? 1 : 0.84);
    scene.add(sculptureGroup);

    // 1. Centerpiece: Solis Skeleton Mesh 18k Gold Watch (live ticking hands & oscillating balance)
    const skeletonWatch = buildSkeletonWatchAssembly(isSoftwareGl, false);
    skeletonWatch.root.position.set(0, 0.4, 0);
    skeletonWatch.root.rotation.set(0.14, -0.28, -0.04);
    skeletonWatch.root.scale.setScalar(0.76);
    sculptureGroup.add(skeletonWatch.root);
    disposables.push(...skeletonWatch.disposables);

    // 2. Orbital Accent: Sculpted Croissant 18k Gold Ring
    const croissantRing = buildGoldCroissantAssembly(isSoftwareGl, false);
    croissantRing.root.position.set(1.22, 0.74, 0.62);
    croissantRing.root.rotation.set(0.32, -0.52, -0.24);
    croissantRing.root.scale.setScalar(0.46);
    sculptureGroup.add(croissantRing.root);
    disposables.push(...croissantRing.disposables);

    // 3. Orbital Accent: Pave Gold Huggie Hoops
    const goldHuggies = buildGoldHuggiesAssembly(isSoftwareGl);
    goldHuggies.root.position.set(-1.16, -0.14, 0.56);
    goldHuggies.root.rotation.set(0.18, 0.42, 0.14);
    goldHuggies.root.scale.setScalar(0.44);
    sculptureGroup.add(goldHuggies.root);
    disposables.push(...goldHuggies.disposables);

    // 4. Dual Specular Gyroscopic Orbital Rings (18k Champagne Gold & Soft Lavender-Pearl)
    const orbitalGeo = new THREE.TorusGeometry(1.74, 0.016, 10, 72);
    const orbitalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5DFAC'),
      emissive: new THREE.Color('#E8C476'),
      emissiveIntensity: 0.75,
      metalness: 0.75,
      roughness: 0.16,
    });
    const orbitalMesh = new THREE.Mesh(orbitalGeo, orbitalMat);
    orbitalMesh.position.set(0, 0.34, 0);
    orbitalMesh.rotation.set(Math.PI / 2.6, 0.25, 0);
    sculptureGroup.add(orbitalMesh);

    const innerOrbitalGeo = new THREE.TorusGeometry(1.44, 0.012, 10, 72);
    const innerOrbitalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F3EEF9'),
      emissive: new THREE.Color('#BFAFE6'),
      emissiveIntensity: 0.65,
      metalness: 0.85,
      roughness: 0.15,
    });
    const innerOrbitalMesh = new THREE.Mesh(innerOrbitalGeo, innerOrbitalMat);
    innerOrbitalMesh.position.set(0, 0.34, 0);
    innerOrbitalMesh.rotation.set(-Math.PI / 3.2, -0.3, 0.4);
    sculptureGroup.add(innerOrbitalMesh);
    disposables.push(orbitalGeo, orbitalMat, innerOrbitalGeo, innerOrbitalMat);

    // 5. Displaced Dark Basalt Pedestal
    const basalt = buildBasaltPedestalGroup(disposables);
    basalt.position.set(0, -1.62, 0);
    sculptureGroup.add(basalt);

    // 6. Micro-Sparkle Particle Field
    const starCount = 40;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = (i / starCount) * Math.PI * 2;
      const radius = 1.6 + (i % 5) * 0.42;
      starPositions[i * 3] = Math.cos(theta) * radius;
      starPositions[i * 3 + 1] = ((i % 7) - 3) * 0.46;
      starPositions[i * 3 + 2] = Math.sin(theta) * radius * 0.7;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starTex = createStarSpriteTexture();
    const starMat = new THREE.PointsMaterial({
      color: '#FFFFFF',
      map: starTex,
      size: 0.11,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    sculptureGroup.add(stars);
    disposables.push(starGeo, starMat, starTex);

    // Pointer interaction state (rect cached to avoid layout thrashing on pointermove)
    const pointer = new THREE.Vector2(0, 0);
    let dragActive = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let targetDragRotY = 0;
    let targetDragRotX = 0;
    let currentDragRotY = 0;
    let currentDragRotX = 0;
    let currentDarkFactor = lightingModeRef.current === 'obsidian' ? 1 : 0;

    const refreshRect = () => {
      cachedRect = container.getBoundingClientRect();
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = ((e.clientX - cachedRect.left) / Math.max(1, cachedRect.width)) * 2 - 1;
      const ny = -((e.clientY - cachedRect.top) / Math.max(1, cachedRect.height)) * 2 + 1;
      pointer.set(nx, ny);
      if (dragActive) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        targetDragRotY += dx * 0.008;
        targetDragRotX = THREE.MathUtils.clamp(targetDragRotX + dy * 0.005, -0.55, 0.55);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      refreshRect();
      dragActive = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    };

    const onPointerUp = () => {
      dragActive = false;
    };

    container.addEventListener('pointerenter', refreshRect, { passive: true });
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      refreshRect();
      const w = Math.max(cachedRect.width, 320);
      const h = Math.max(cachedRect.height, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      sculptureGroup.position.x = w >= 960 ? 1.45 : 0;
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let loopActive = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const scheduleNext = () => {
      if (disposed || !isVisible || pausedRef.current) {
        loopActive = false;
        return;
      }
      if (isSoftwareGl) {
        frameId = afterSoftwareDraw(renderer, tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || !isVisible || pausedRef.current) {
        loopActive = false;
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const targetDark = lightingModeRef.current === 'obsidian' ? 1 : 0;
      currentDarkFactor = THREE.MathUtils.damp(currentDarkFactor, targetDark, 4.5, delta);

      const vel = Math.min(Math.abs(scrollVelocityRef.current), 30);
      silkMat.uniforms.uTime.value = elapsed;
      silkMat.uniforms.uMouse.value.lerp(pointer, 0.08);
      silkMat.uniforms.uScrollVelocity.value = THREE.MathUtils.damp(
        silkMat.uniforms.uScrollVelocity.value,
        vel * 0.08,
        6,
        delta,
      );
      silkMat.uniforms.uDarkFactor.value = currentDarkFactor;

      currentDragRotY = THREE.MathUtils.damp(currentDragRotY, targetDragRotY, 6, delta);
      currentDragRotX = THREE.MathUtils.damp(currentDragRotX, targetDragRotX, 6, delta);

      const targetGroupRotY = (isWide ? 0.05 : 0) + pointer.x * 0.32 + currentDragRotY;
      const targetGroupRotX = -pointer.y * 0.2 + currentDragRotX;
      sculptureGroup.rotation.y = THREE.MathUtils.damp(sculptureGroup.rotation.y, targetGroupRotY, 5, delta);
      sculptureGroup.rotation.x = THREE.MathUtils.damp(sculptureGroup.rotation.x, targetGroupRotX, 5, delta);

      // 1. Skeleton Watch Centerpiece
      skeletonWatch.onTick?.(new Date(), elapsed);
      skeletonWatch.root.position.y = 0.26 + Math.sin(elapsed * 1.15) * 0.09;
      skeletonWatch.root.position.x = Math.cos(elapsed * 0.75) * 0.03;
      skeletonWatch.root.rotation.y = -0.28 + Math.sin(elapsed * 0.55) * 0.18 + pointer.x * 0.15;
      skeletonWatch.root.rotation.x = 0.14 + Math.sin(elapsed * 0.85) * 0.06 - pointer.y * 0.1;

      // 2. Sculpted Croissant Gold Ring
      croissantRing.root.position.x = 1.18 + Math.sin(elapsed * 0.95) * 0.06;
      croissantRing.root.position.y = 0.72 + Math.cos(elapsed * 1.1) * 0.09;
      croissantRing.root.rotation.y = -0.52 + elapsed * 0.32;
      croissantRing.root.rotation.z = -0.24 + Math.sin(elapsed * 0.85) * 0.08;

      // 3. Pave Gold Huggies
      goldHuggies.root.position.x = -1.12 + Math.cos(elapsed * 0.85) * 0.05;
      goldHuggies.root.position.y = -0.18 + Math.sin(elapsed * 1.05) * 0.08;
      goldHuggies.root.rotation.y = 0.42 - elapsed * 0.25;

      // 4. Dual Gyroscopic Orbital Rings
      orbitalMesh.rotation.z = elapsed * 0.22;
      orbitalMesh.rotation.x = Math.PI / 2.6 + Math.sin(elapsed * 0.9) * 0.12;

      innerOrbitalMesh.rotation.z = -elapsed * 0.32;
      innerOrbitalMesh.rotation.y = -0.3 + Math.cos(elapsed * 1.1) * 0.15;

      // 5. Starfield drift
      stars.rotation.y = elapsed * 0.09;
      stars.position.y = Math.sin(elapsed * 0.7) * 0.06;

      hemi.intensity = THREE.MathUtils.lerp(1.25, 0.95, currentDarkFactor);
      keyLight.intensity = THREE.MathUtils.lerp(1.9, 2.2, currentDarkFactor);
      fillLight.intensity = THREE.MathUtils.lerp(1.15, 0.95, currentDarkFactor);

      renderer.render(scene, camera);
      scheduleNext();
    };

    const startLoop = () => {
      if (disposed || loopActive || !isVisible || pausedRef.current) return;
      loopActive = true;
      clock.getDelta();
      tick();
    };
    wakeLoopRef.current = startLoop;

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = entries[0]?.isIntersecting ?? true;
        isVisible = nextVisible;
        if (nextVisible) {
          startLoop();
        } else {
          loopActive = false;
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    startLoop();

    return () => {
      disposed = true;
      loopActive = false;
      wakeLoopRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      container.removeEventListener('pointerenter', refreshRect);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported, scrollVelocityRef]);

  if (!webglSupported) {
    return (
      <div
        data-testid="hero-3d-fallback"
        className={`w-full h-full flex items-center justify-center transition-colors duration-700 ${
          lightingMode === 'obsidian'
            ? 'bg-gradient-to-br from-[#14121B] via-[#211C30] to-[#14121B]'
            : 'bg-gradient-to-br from-[#F8F6FC] via-[#ECE6F5] to-[#DDD5EE]'
        }`}
      >
        <div className="w-56 h-56 rounded-3xl border border-[#C7B8EA]/40 rotate-12 flex items-center justify-center">
          <div className="w-32 h-32 rounded-2xl border border-[#D7D5E2]/60 -rotate-12" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      aria-label="Interactive 3D jewelry model"
      className="w-full h-full relative cursor-grab active:cursor-grabbing"
    />
  );
}
