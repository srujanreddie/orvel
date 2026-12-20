import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { computeScrollChapterState } from '../../utils/storeLogic';
import {
  buildBasaltPedestalGroup,
  buildChronoWatchAssembly,
  buildHerringboneChainAssembly,
} from './proceduralJewelry';
import {
  afterSoftwareDraw,
  createStudioEnvironment,
  detectSoftwareWebGL,
  isWebGLAvailable,
} from './webglUtils';

interface ScrollStoryCanvas3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0, 0);

export function ScrollStoryCanvas3D({ scrollProgressRef }: ScrollStoryCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglSupported] = useState(() => isWebGLAvailable());

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !webglSupported) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, -2.35, 4.2);

    const hemi = new THREE.HemisphereLight('#FFFFFF', '#CEC7DF', 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFDF8', 1.9);
    keyLight.position.set(4, 5, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#EFE9FC', 1.05);
    fillLight.position.set(-4.2, 1.5, 3.8);
    scene.add(fillLight);

    const bounceLight = new THREE.DirectionalLight('#FFF4E4', 0.9);
    bounceLight.position.set(0.5, -4, 3.5);
    scene.add(bounceLight);

    const sweepLight = new THREE.PointLight('#F5E6C4', 1.8, 16);
    sweepLight.position.set(-3, 2, 2);
    scene.add(sweepLight);

    const disposables: { dispose: () => void }[] = [envTex];

    // Chapter 01 Subject: Basalt + Mineral Wireframe Halo
    const basalt = buildBasaltPedestalGroup(disposables);
    basalt.position.set(0, -2.95, 0);
    scene.add(basalt);

    const wireGeo = new THREE.IcosahedronGeometry(1.38, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: '#C7B8EA',
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.position.set(0, -2.85, 0);
    scene.add(wireMesh);
    disposables.push(wireGeo, wireMat);

    // Chapter 02 Subject: Liquid-Drape Herringbone 18k Gold Chain
    const herringbone = buildHerringboneChainAssembly(isSoftwareGl, false);
    herringbone.root.position.set(0, 0.0, 0.15);
    herringbone.root.scale.setScalar(0.84);
    scene.add(herringbone.root);
    disposables.push(...herringbone.disposables);

    // Chapter 03 Subject: Sovereign Chronograph 18k Gold Watch (live ticking hands)
    const chronoWatch = buildChronoWatchAssembly(isSoftwareGl, false);
    chronoWatch.root.position.set(0, 3.35, 0);
    chronoWatch.root.scale.setScalar(0.68);
    scene.add(chronoWatch.root);
    disposables.push(...chronoWatch.disposables);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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
      if (disposed || !isVisible) {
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
      if (disposed || !isVisible) {
        loopActive = false;
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const state = computeScrollChapterState(scrollProgressRef.current);

      // Show only the active chapter geometry so GPU never shades hidden high-detail models
      const ch0 = state.chapterIndex === 0;
      const ch1 = state.chapterIndex === 1;
      const ch2 = state.chapterIndex === 2;
      basalt.visible = ch0;
      wireMesh.visible = ch0;
      herringbone.root.visible = ch1;
      chronoWatch.root.visible = ch2;

      if (ch0) {
        _targetCamPos.set(Math.sin(elapsed * 0.25) * 0.4, -2.45, 4.2);
        _targetLookAt.set(0, -2.85, 0);
        wireMat.opacity = 0.08 + state.basaltFocus * 0.34;
        wireMesh.rotation.y = elapsed * 0.14;
      } else if (ch1) {
        const orbitAngle = (state.clampedProgress - 0.33) * 4.2;
        _targetCamPos.set(Math.sin(orbitAngle) * 3.65, 0.22, Math.cos(orbitAngle) * 3.65);
        _targetLookAt.set(0, 0.0, 0.15);
        herringbone.root.rotation.y = 0.2 + elapsed * 0.24 + state.clampedProgress * 1.8;
      } else {
        _targetCamPos.set(1.25, 3.85, 4.15);
        _targetLookAt.set(0, 3.35, 0);
        chronoWatch.onTick?.(new Date(), elapsed);
        chronoWatch.root.rotation.y = Math.sin(elapsed * 0.45) * 0.28;
        chronoWatch.root.rotation.x = 0.08 + state.crystalExplode * 0.12;
      }

      camera.position.lerp(_targetCamPos, 1 - Math.exp(-5.5 * delta));
      _currentLookAt.lerp(_targetLookAt, 1 - Math.exp(-5.5 * delta));
      camera.lookAt(_currentLookAt);

      sweepLight.position.set(
        Math.sin(elapsed * 0.9 + state.clampedProgress * 6) * 3.4,
        _targetLookAt.y + 1.5,
        2.2,
      );

      renderer.render(scene, camera);
      scheduleNext();
    };

    const startLoop = () => {
      if (disposed || loopActive || !isVisible) return;
      loopActive = true;
      clock.getDelta();
      tick();
    };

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
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported, scrollProgressRef]);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex items-center justify-center rounded-3xl bg-[#14121B] text-[#F8F6FC] p-8">
        <p className="font-display text-2xl">Stone · Silver · Crystal</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="story-3d-canvas"
      aria-label="Interactive 3D jewelry craft model"
      className="w-full h-full relative"
    />
  );
}
