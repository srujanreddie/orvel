import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { GeometryPreset } from '../../types/store';
import {
  createBasaltBumpTexture,
  createBrushedMetalBumpTexture,
  createHerringboneTextures,
  createKnurlBumpTexture,
  createLeatherStrapTextures,
  createLinenBumpTexture,
  createMedallionReliefBumpTexture,
  createMilaneseMeshTextures,
  createTachymeterTexture,
  createWatchDialTexture,
} from './webglUtils';

export interface ProceduralAssembly {
  root: THREE.Group;
  metalMaterials: THREE.MeshPhysicalMaterial[];
  crystalMaterials: THREE.MeshPhysicalMaterial[];
  coreMesh?: THREE.Mesh;
  engravingMesh?: THREE.Mesh;
  outerShellGroup?: THREE.Group;
  onTick?: (now: Date, elapsedSeconds: number) => void;
  disposables: { dispose: () => void }[];
}

export function createMetalMaterial(
  colorHex = '#D7D5E2',
  metalness = 1.0,
  roughness = 0.08,
  options?: {
    anisotropy?: number;
    bumpMap?: THREE.Texture;
    bumpScale?: number;
    roughnessOffset?: number;
    tintFactor?: number;
    envMapIntensity?: number;
    clearcoat?: number;
  },
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(colorHex),
    metalness,
    roughness,
    clearcoat: options?.clearcoat ?? 0.08,
    clearcoatRoughness: 0.08,
    anisotropy: options?.anisotropy ?? 0.35,
    bumpMap: options?.bumpMap ?? null,
    bumpScale: options?.bumpScale ?? 0.015,
    envMapIntensity: options?.envMapIntensity ?? 1.45,
  });
  mat.userData.roughnessOffset = options?.roughnessOffset ?? 0;
  mat.userData.tintFactor = options?.tintFactor ?? 1.0;
  return mat;
}

export function createCrystalMaterial(
  isSoftwareGl: boolean,
  flatShading = true,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(isSoftwareGl ? '#D6DFF2' : '#EFF4FF'),
    metalness: isSoftwareGl ? 0.24 : 0.0,
    roughness: isSoftwareGl ? 0.05 : 0.03,
    transmission: isSoftwareGl ? 0 : 0.94,
    transparent: true,
    opacity: isSoftwareGl ? 0.82 : 1.0,
    thickness: 1.4,
    ior: 2.25,
    specularIntensity: 1.0,
    specularColor: new THREE.Color('#FFFFFF'),
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    attenuationColor: new THREE.Color('#DCD2FA'),
    attenuationDistance: 2.6,
    envMapIntensity: 2.75,
    flatShading,
  });
}

/**
 * Generates a realistic Round Brilliant Cut gemstone (16-fold table,
 * star-bezel crown, thin girdle, and faceted pavilion to culet).
 */
function createBrilliantGemGeometry(
  radius = 0.34,
  crownH = 0.14,
  pavilionH = 0.28,
  facets = 16,
): THREE.BufferGeometry {
  const tableR = radius * 0.56;
  const girdleTopY = 0.025;
  const girdleBotY = -0.025;
  const culetY = -pavilionH;
  const crownTopY = crownH;

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0, culetY),
    new THREE.Vector2(radius * 0.52, culetY * 0.52),
    new THREE.Vector2(radius, girdleBotY),
    new THREE.Vector2(radius, girdleTopY),
    new THREE.Vector2((radius + tableR) * 0.5, crownTopY * 0.68),
    new THREE.Vector2(tableR, crownTopY),
    new THREE.Vector2(0, crownTopY),
  ];

  const lathe = new THREE.LatheGeometry(profile, facets);
  const nonIndexed = lathe.toNonIndexed();
  lathe.dispose();
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

/**
 * Generates a crisp square Princess / Step-Cut Crystal with sharp bevelled corners
 * and stepped crown + deep pavilion tiers.
 */
function createStepCutGemGeometry(
  halfSize = 0.42,
  crownH = 0.22,
  pavilionH = 0.32,
  cornerRatio = 0.1,
): THREE.BufferGeometry {
  const chamfer = halfSize * cornerRatio;
  const octagonRing = (scale: number, y: number): THREE.Vector3[] => {
    const s = halfSize * scale;
    const c = (halfSize - chamfer) * scale;
    return [
      new THREE.Vector3(c, y, s),
      new THREE.Vector3(-c, y, s),
      new THREE.Vector3(-s, y, c),
      new THREE.Vector3(-s, y, -c),
      new THREE.Vector3(-c, y, -s),
      new THREE.Vector3(c, y, -s),
      new THREE.Vector3(s, y, -c),
      new THREE.Vector3(s, y, c),
    ];
  };

  const rings = [
    octagonRing(0.58, crownH),
    octagonRing(0.78, crownH * 0.58),
    octagonRing(0.95, crownH * 0.22),
    octagonRing(1.0, 0.025),
    octagonRing(1.0, -0.025),
    octagonRing(0.76, -pavilionH * 0.38),
    octagonRing(0.42, -pavilionH * 0.74),
  ];

  const culet = new THREE.Vector3(0, -pavilionH, 0);
  const tableCenter = new THREE.Vector3(0, crownH, 0);
  const positions: number[] = [];

  const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };

  const topRing = rings[0];
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8;
    pushTri(tableCenter, topRing[next], topRing[i]);
  }

  for (let r = 0; r < rings.length - 1; r++) {
    const upper = rings[r];
    const lower = rings[r + 1];
    for (let i = 0; i < 8; i++) {
      const next = (i + 1) % 8;
      pushTri(upper[i], upper[next], lower[next]);
      pushTri(upper[i], lower[next], lower[i]);
    }
  }

  const botRing = rings[rings.length - 1];
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8;
    pushTri(culet, botRing[i], botRing[next]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to place realistic interlocking chain links along a 3D curve using InstancedMesh.
 */
function buildChainInstancedMesh(
  curve: THREE.Curve<THREE.Vector3>,
  linkCount: number,
  linkGeometry: THREE.BufferGeometry,
  material: THREE.Material,
  alternateTwist = true,
): THREE.InstancedMesh {
  const instanced = new THREE.InstancedMesh(linkGeometry, material, linkCount);
  const dummy = new THREE.Object3D();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion();

  for (let i = 0; i < linkCount; i++) {
    const t = linkCount === 1 ? 0.5 : i / (linkCount - 1);
    const pos = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t).normalize();
    quat.setFromUnitVectors(up, tangent);

    dummy.position.copy(pos);
    dummy.quaternion.copy(quat);
    if (alternateTwist && i % 2 === 1) {
      dummy.rotateY(Math.PI / 2);
    }
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }

  instanced.instanceMatrix.needsUpdate = true;
  instanced.computeBoundingSphere();
  instanced.castShadow = true;
  return instanced;
}

export function buildBasaltPedestalGroup(disposables: { dispose: () => void }[]): THREE.Group {
  const group = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1.15, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const noise =
      Math.sin(x * 3.1 + y * 2.3) * 0.1 +
      Math.cos(z * 4.2 - x * 1.9) * 0.08 +
      Math.sin(y * 5.0) * 0.05;
    const scale = 1 + noise;
    pos.setXYZ(i, x * scale, y * 0.56 * scale, z * scale);
  }
  geo.computeVertexNormals();

  const bump = createBasaltBumpTexture();
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1B1923'),
    roughness: 0.9,
    metalness: 0.12,
    bumpMap: bump,
    bumpScale: 0.04,
  });

  const rock = new THREE.Mesh(geo, mat);
  rock.receiveShadow = true;
  rock.castShadow = true;
  group.add(rock);

  const collarGeo = new THREE.CylinderGeometry(1.18, 1.24, 0.06, 36);
  const collarMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2E2A3B'),
    roughness: 0.65,
    metalness: 0.45,
  });
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.y = -0.45;
  group.add(collar);

  const shadowGeo = new THREE.CircleGeometry(1.85, 36);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x09070e,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -0.5;
  group.add(shadowDisc);

  disposables.push(geo, bump, mat, collarGeo, collarMat, shadowGeo, shadowMat);
  return group;
}

/**
 * ORV-01: Carabiner Chain Necklace
 * Matches product photography: pure oval silver carabiner clasp with knurled screw-lock
 * gate and 925 hallmark spine (no shoulder gemstone), anchored horizontally between two
 * side jump rings and a full interlocking cable link chain.
 */
export function buildCarabinerAssembly(
  _isSoftwareGl: boolean,
  includeEngravingPlate = true,
  includeChain = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const knurlBump = createKnurlBumpTexture();

  const polishedMetal = createMetalMaterial('#D7D5E2', 1.0, 0.08, {
    roughnessOffset: 0,
    anisotropy: 0.35,
  });
  const brushedMetal = createMetalMaterial('#CFCCD9', 0.96, 0.3, {
    roughnessOffset: 0.22,
    anisotropy: 0.85,
    bumpMap: brushedBump,
    bumpScale: 0.014,
    envMapIntensity: 1.7,
  });
  const knurlCollarMat = createMetalMaterial('#B5B0C6', 0.94, 0.34, {
    roughnessOffset: 0.28,
    tintFactor: 0.86,
    bumpMap: knurlBump,
    bumpScale: 0.036,
    envMapIntensity: 1.55,
  });
  const pinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6F6A82'),
    metalness: 0.9,
    roughness: 0.24,
  });

  // Upright oval carabiner core sub-group
  const claspBodyGroup = new THREE.Group();

  const cCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, 0.45, 0),
    new THREE.Vector3(0.3, 0.76, 0),
    new THREE.Vector3(0, 0.9, 0),
    new THREE.Vector3(-0.34, 0.74, 0),
    new THREE.Vector3(-0.44, 0.34, 0),
    new THREE.Vector3(-0.44, -0.34, 0),
    new THREE.Vector3(-0.34, -0.74, 0),
    new THREE.Vector3(0, -0.9, 0),
    new THREE.Vector3(0.3, -0.76, 0),
    new THREE.Vector3(0.42, -0.45, 0),
  ]);
  const bodyGeo = new THREE.TubeGeometry(cCurve, 64, 0.11, 20, false);
  const bodyMesh = new THREE.Mesh(bodyGeo, polishedMetal);
  bodyMesh.castShadow = true;
  claspBodyGroup.add(bodyMesh);

  const capGeo = new THREE.SphereGeometry(0.11, 16, 16);
  const topCap = new THREE.Mesh(capGeo, polishedMetal);
  topCap.position.set(0.42, 0.45, 0);
  const botCap = new THREE.Mesh(capGeo, polishedMetal);
  botCap.position.set(0.42, -0.45, 0);
  claspBodyGroup.add(topCap, botCap);

  // Hinge joint collar + flush machined pin
  const hingeGeo = new THREE.CylinderGeometry(0.128, 0.128, 0.22, 24);
  const hingeMesh = new THREE.Mesh(hingeGeo, brushedMetal);
  hingeMesh.position.set(0.42, -0.45, 0);
  hingeMesh.rotation.x = Math.PI / 2;
  claspBodyGroup.add(hingeMesh);

  const rivetGeo = new THREE.CylinderGeometry(0.038, 0.038, 0.226, 16);
  const rivetMesh = new THREE.Mesh(rivetGeo, pinMat);
  rivetMesh.position.set(0.42, -0.45, 0);
  rivetMesh.rotation.x = Math.PI / 2;
  claspBodyGroup.add(rivetMesh);

  // Spring-lock gate rod + diamond-knurled threaded screw collar
  const gateShaftGeo = new THREE.CylinderGeometry(0.084, 0.084, 0.9, 24);
  const gateShaft = new THREE.Mesh(gateShaftGeo, polishedMetal);
  gateShaft.position.set(0.42, 0.0, 0);
  claspBodyGroup.add(gateShaft);

  const screwSleeveGeo = new THREE.CylinderGeometry(0.136, 0.136, 0.42, 28);
  const screwSleeve = new THREE.Mesh(screwSleeveGeo, knurlCollarMat);
  screwSleeve.position.set(0.42, 0.04, 0);
  claspBodyGroup.add(screwSleeve);

  const ringLipGeo = new THREE.TorusGeometry(0.128, 0.017, 12, 28);
  const ringLipTop = new THREE.Mesh(ringLipGeo, polishedMetal);
  ringLipTop.rotation.x = Math.PI / 2;
  ringLipTop.position.set(0.42, 0.25, 0);
  const ringLipBot = new THREE.Mesh(ringLipGeo, polishedMetal);
  ringLipBot.rotation.x = Math.PI / 2;
  ringLipBot.position.set(0.42, -0.17, 0);
  claspBodyGroup.add(ringLipTop, ringLipBot);

  if (includeChain) {
    // Rotate horizontally so knurled gate sits at the bottom and smooth spine sits at top,
    // matching the Carabiner Chain Necklace photos
    claspBodyGroup.rotation.z = -Math.PI / 2;
    claspBodyGroup.position.y = -0.34;
  }
  root.add(claspBodyGroup);

  const bailGeo = new THREE.TorusGeometry(0.145, 0.036, 14, 32);
  if (includeChain) {
    // Left and right end jump rings attaching cable chain to both ends of the carabiner
    const leftJump = new THREE.Mesh(bailGeo, polishedMetal);
    leftJump.position.set(-0.96, -0.34, 0);
    leftJump.rotation.x = Math.PI / 2;

    const rightJump = new THREE.Mesh(bailGeo, polishedMetal);
    rightJump.position.set(0.96, -0.34, 0);
    rightJump.rotation.x = Math.PI / 2;
    root.add(leftJump, rightJump);

    // Sweeping cable chain necklace loop arching cleanly upward from left & right ends
    const linkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, -0.26, 0.02),
      new THREE.Vector3(-1.26, 0.24, -0.06),
      new THREE.Vector3(-1.12, 0.84, -0.14),
      new THREE.Vector3(-0.62, 1.26, -0.2),
      new THREE.Vector3(0.0, 1.4, -0.24),
      new THREE.Vector3(0.62, 1.26, -0.2),
      new THREE.Vector3(1.12, 0.84, -0.14),
      new THREE.Vector3(1.26, 0.24, -0.06),
      new THREE.Vector3(1.05, -0.26, 0.02),
    ]);
    const ovalLinkGeo = new THREE.TorusGeometry(0.088, 0.025, 12, 24);
    ovalLinkGeo.scale(0.74, 1.18, 1);
    const chainMesh = buildChainInstancedMesh(linkCurve, 44, ovalLinkGeo, polishedMetal, true);
    root.add(chainMesh);
    disposables.push(ovalLinkGeo);
  } else {
    // Sculptural vertical carabiner anchor for Hero / ScrollStory
    const topAnchor = new THREE.Mesh(bailGeo, polishedMetal);
    topAnchor.position.set(0, 1.04, 0);
    topAnchor.rotation.y = Math.PI / 2;
    root.add(topAnchor);
  }

  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    // Flush hallmark bar integrated cleanly along the upper horizontal spine of the carabiner
    const plateGeo = new RoundedBoxGeometry(0.6, 0.16, 0.23, 3, 0.025);
    const plateMat = createMetalMaterial('#DFDCE8', 0.56, 0.34, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.05,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, includeChain ? 0.1 : -0.89, 0.01);
    root.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  if (includeChain) {
    root.position.y = -0.28;
    root.scale.setScalar(0.95);
  }

  disposables.push(
    brushedBump,
    knurlBump,
    polishedMetal,
    brushedMetal,
    knurlCollarMat,
    pinMat,
    bodyGeo,
    capGeo,
    hingeGeo,
    rivetGeo,
    gateShaftGeo,
    screwSleeveGeo,
    ringLipGeo,
    bailGeo,
  );

  return {
    root,
    metalMaterials: [polishedMetal, brushedMetal, knurlCollarMat],
    crystalMaterials: [],
    engravingMesh,
    disposables,
  };
}

/**
 * ORV-02: Crystal Cube Pendant
 * Matches product photography: clean frameless softly chamfered clear crystal cube
 * suspended directly by a delicate silver top bail on a fine cable/box chain, with no
 * bulky metal corner cage or bottom bar glued under the crystal.
 */
export function buildCrystalCubeAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
  includeChain = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const polishedMetal = createMetalMaterial('#D7D5E2', 1.0, 0.06, {
    roughnessOffset: 0,
  });
  const crystalMat = createCrystalMaterial(isSoftwareGl, false);

  // 1. Clean chamfered clear crystal ice-cube outer shell (supports ScrollStory exploded reveal)
  const outerShellGroup = new THREE.Group();
  const cubeGeo = new RoundedBoxGeometry(0.88, 0.88, 0.88, 4, 0.12);
  const cubeMesh = new THREE.Mesh(cubeGeo, crystalMat);
  cubeMesh.castShadow = true;
  outerShellGroup.add(cubeMesh);

  // Subtle top wire-pin cap embedded at the crystal crown
  const pinCapGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.065, 20);
  const pinCapMesh = new THREE.Mesh(pinCapGeo, polishedMetal);
  pinCapMesh.position.set(0, 0.45, 0);
  outerShellGroup.add(pinCapMesh);
  root.add(outerShellGroup);

  // 2. Inner faceted brilliant reflection core (glows subtly inside & reveals in ScrollStory)
  const coreGeo = createBrilliantGemGeometry(0.24, 0.12, 0.18, 12);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F2EDFF'),
    emissive: new THREE.Color('#C7B8EA'),
    emissiveIntensity: 0.72,
    metalness: 0.28,
    roughness: 0.08,
    clearcoat: 1.0,
    flatShading: true,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.rotation.x = Math.PI / 2;
  root.add(coreMesh);

  // 3. Delicate silver jump ring bail at top center of cube
  const bailGeo = new THREE.TorusGeometry(0.145, 0.032, 16, 36);
  const bailMesh = new THREE.Mesh(bailGeo, polishedMetal);
  bailMesh.position.set(0, 0.6, 0);
  bailMesh.rotation.y = Math.PI / 2;
  root.add(bailMesh);

  let engravingMesh: THREE.Mesh | undefined;

  if (includeChain) {
    // Delicate fine silver cable chain sweeping gracefully upward around the neck
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.04, 0.7, 0.0),
      new THREE.Vector3(-0.46, 1.18, -0.08),
      new THREE.Vector3(-0.82, 1.48, -0.2),
      new THREE.Vector3(-0.44, 1.62, -0.32),
      new THREE.Vector3(0.0, 1.64, -0.36),
      new THREE.Vector3(0.44, 1.62, -0.32),
      new THREE.Vector3(0.82, 1.48, -0.2),
      new THREE.Vector3(0.46, 1.18, -0.08),
      new THREE.Vector3(0.04, 0.7, 0.0),
    ]);
    const fineLinkGeo = new THREE.TorusGeometry(0.042, 0.014, 10, 18);
    fineLinkGeo.scale(0.76, 1.25, 1);
    const chainMesh = buildChainInstancedMesh(chainCurve, 74, fineLinkGeo, polishedMetal, true);
    root.add(chainMesh);
    disposables.push(fineLinkGeo);

    if (includeEngravingPlate) {
      // Inline rear clasp hallmark bar positioned cleanly at the top neck clasp
      const plateGeo = new RoundedBoxGeometry(0.56, 0.15, 0.08, 3, 0.02);
      const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
        roughnessOffset: 0.24,
        envMapIntensity: 1.0,
      });
      engravingMesh = new THREE.Mesh(plateGeo, plateMat);
      engravingMesh.position.set(0, 1.64, -0.36);
      root.add(engravingMesh);
      disposables.push(plateGeo, plateMat);
    }

    root.position.y = -0.38;
    root.scale.setScalar(0.95);
  }

  disposables.push(
    polishedMetal,
    crystalMat,
    coreMat,
    cubeGeo,
    pinCapGeo,
    coreGeo,
    bailGeo,
  );

  return {
    root,
    metalMaterials: [polishedMetal],
    crystalMaterials: [crystalMat],
    coreMesh,
    engravingMesh,
    outerShellGroup,
    disposables,
  };
}

/**
 * ORV-03: Orbit Crystal Ring
 * Matches product photography: sculpted brushed circular flat-top signet ring
 * with a polished comfort-fit shank and ONE small flush-set (gypsy-set) center
 * crystal stone recessed smoothly into the brushed disc face.
 */
export function buildOrbitRingAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const polishedMetal = createMetalMaterial('#D7D5E2', 1.0, 0.07, {
    roughnessOffset: 0,
  });
  const brushedMetal = createMetalMaterial('#CAC6D8', 0.96, 0.34, {
    roughnessOffset: 0.26,
    anisotropy: 0.9,
    bumpMap: brushedBump,
    bumpScale: 0.015,
    envMapIntensity: 1.7,
  });
  const crystalMat = createCrystalMaterial(isSoftwareGl, true);

  const ringGroup = new THREE.Group();

  // 1. Ergonomic comfort-fit ring band tapering into the integrated oval/round signet face
  const innerR = 0.76;
  const outerR = 0.94;
  const halfW = 0.24;
  const bandProfile: THREE.Vector2[] = [
    new THREE.Vector2(innerR + 0.03, -halfW),
    new THREE.Vector2(outerR - 0.04, -halfW),
    new THREE.Vector2(outerR, -halfW * 0.7),
    new THREE.Vector2(outerR, halfW * 0.7),
    new THREE.Vector2(outerR - 0.04, halfW),
    new THREE.Vector2(innerR + 0.03, halfW),
    new THREE.Vector2(innerR, halfW * 0.55),
    new THREE.Vector2(innerR - 0.015, 0),
    new THREE.Vector2(innerR, -halfW * 0.55),
    new THREE.Vector2(innerR + 0.03, -halfW),
  ];
  const bandGeo = new THREE.LatheGeometry(bandProfile, 64);
  const bandMesh = new THREE.Mesh(bandGeo, polishedMetal);
  bandMesh.castShadow = true;
  ringGroup.add(bandMesh);

  // 2. Integrated tapered circular signet head blending smoothly into the shank (+Z)
  const shoulderGeo = new THREE.CylinderGeometry(0.32, 0.25, 0.2, 48);
  const shoulder = new THREE.Mesh(shoulderGeo, polishedMetal);
  shoulder.rotation.x = Math.PI / 2;
  shoulder.position.set(0, 0, outerR - 0.03);
  ringGroup.add(shoulder);

  // 3. Flat satin-brushed circular signet face disc
  const faceGeo = new THREE.CylinderGeometry(0.3, 0.315, 0.036, 48);
  const faceMesh = new THREE.Mesh(faceGeo, brushedMetal);
  faceMesh.rotation.x = Math.PI / 2;
  faceMesh.position.set(0, 0, outerR + 0.07);
  ringGroup.add(faceMesh);

  // Subtle chamfered rim surrounding the brushed signet table
  const edgeRimGeo = new THREE.TorusGeometry(0.305, 0.02, 14, 48);
  const edgeRim = new THREE.Mesh(edgeRimGeo, polishedMetal);
  edgeRim.position.set(0, 0, outerR + 0.082);
  ringGroup.add(edgeRim);

  // 4. Micro recessed inner bezel + ONE small flush-set Round Brilliant center stone
  const flushCollarGeo = new THREE.TorusGeometry(0.085, 0.015, 12, 32);
  const flushCollar = new THREE.Mesh(flushCollarGeo, polishedMetal);
  flushCollar.position.set(0, 0, outerR + 0.092);
  ringGroup.add(flushCollar);

  const gemGeo = createBrilliantGemGeometry(0.08, 0.024, 0.08, 16);
  const coreMesh = new THREE.Mesh(gemGeo, crystalMat);
  coreMesh.rotation.x = Math.PI / 2;
  coreMesh.position.set(0, 0, outerR + 0.084);
  ringGroup.add(coreMesh);

  // 5. Inner/lower hallmark engraving bar flush on bottom outer shank
  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.46, 0.14, 0.045, 3, 0.016);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -outerR + 0.01);
    engravingMesh.rotation.y = Math.PI;
    ringGroup.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  ringGroup.rotation.set(-0.56, 0.44, 0.14);
  ringGroup.scale.setScalar(1.0);
  root.add(ringGroup);

  disposables.push(
    brushedBump,
    polishedMetal,
    brushedMetal,
    crystalMat,
    bandGeo,
    shoulderGeo,
    faceGeo,
    edgeRimGeo,
    flushCollarGeo,
    gemGeo,
  );

  return {
    root,
    metalMaterials: [polishedMetal, brushedMetal],
    crystalMaterials: [crystalMat],
    coreMesh,
    engravingMesh,
    disposables,
  };
}

/**
 * Helper to build a dainty sharp-cornered Princess/Square-cut stud earring with
 * 4 slender corner claw prongs, open gallery basket, tapered post, and butterfly clutch.
 */
function buildSingleStudEarring(
  polishedMetal: THREE.MeshPhysicalMaterial,
  brushedMetal: THREE.MeshPhysicalMaterial,
  crystalMat: THREE.MeshPhysicalMaterial,
  disposables: { dispose: () => void }[],
): THREE.Group {
  const stud = new THREE.Group();

  // Sharp-cornered square Princess-cut crystal matching natural_stud_earrings photo
  const gemGeo = createStepCutGemGeometry(0.37, 0.16, 0.24, 0.08);
  const gem = new THREE.Mesh(gemGeo, crystalMat);
  gem.position.y = 0.08;
  stud.add(gem);

  // Slim two-tier open square basket collet
  const upperRailGeo = new RoundedBoxGeometry(0.7, 0.055, 0.7, 2, 0.016);
  const upperRail = new THREE.Mesh(upperRailGeo, brushedMetal);
  upperRail.position.y = 0.01;

  const lowerRailGeo = new RoundedBoxGeometry(0.42, 0.05, 0.42, 2, 0.016);
  const lowerRail = new THREE.Mesh(lowerRailGeo, polishedMetal);
  lowerRail.position.y = -0.17;
  stud.add(upperRail, lowerRail);

  // Four slim curved corner claw prongs
  const tipGeo = new THREE.SphereGeometry(0.036, 12, 12);
  const prongAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
  const prongGeos: THREE.TubeGeometry[] = [];
  for (const ang of prongAngles) {
    const cx = Math.cos(ang);
    const cz = Math.sin(ang);
    const pCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx * 0.27, -0.19, cz * 0.27),
      new THREE.Vector3(cx * 0.48, 0.02, cz * 0.48),
      new THREE.Vector3(cx * 0.46, 0.19, cz * 0.46),
      new THREE.Vector3(cx * 0.39, 0.21, cz * 0.39),
    ]);
    const pGeo = new THREE.TubeGeometry(pCurve, 20, 0.028, 12, false);
    prongGeos.push(pGeo);
    const prong = new THREE.Mesh(pGeo, polishedMetal);
    const tip = new THREE.Mesh(tipGeo, polishedMetal);
    tip.position.set(cx * 0.39, 0.21, cz * 0.39);
    stud.add(prong, tip);
  }

  // Tapered ear post + rounded tip
  const postGeo = new THREE.CylinderGeometry(0.03, 0.026, 0.68, 16);
  const post = new THREE.Mesh(postGeo, polishedMetal);
  post.position.y = -0.52;
  stud.add(post);

  const postTipGeo = new THREE.SphereGeometry(0.028, 12, 12);
  const postTip = new THREE.Mesh(postTipGeo, polishedMetal);
  postTip.position.y = -0.86;
  stud.add(postTip);

  // Proportional double-scroll butterfly ear back
  const clutchDiscGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.024, 24);
  const clutchDisc = new THREE.Mesh(clutchDiscGeo, brushedMetal);
  clutchDisc.position.y = -0.58;
  stud.add(clutchDisc);

  const scrollCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.025, -0.58, 0),
    new THREE.Vector3(0.14, -0.58, 0),
    new THREE.Vector3(0.19, -0.66, 0),
    new THREE.Vector3(0.13, -0.73, 0),
    new THREE.Vector3(0.07, -0.68, 0),
  ]);
  const scrollGeo = new THREE.TubeGeometry(scrollCurve, 24, 0.02, 10, false);
  const scrollLeft = new THREE.Mesh(scrollGeo, polishedMetal);
  const scrollRight = new THREE.Mesh(scrollGeo, polishedMetal);
  scrollRight.scale.x = -1;
  stud.add(scrollLeft, scrollRight);

  disposables.push(
    gemGeo,
    upperRailGeo,
    lowerRailGeo,
    tipGeo,
    postGeo,
    postTipGeo,
    clutchDiscGeo,
    scrollGeo,
    ...prongGeos,
  );

  return stud;
}

/**
 * ORV-04: Square Cut Stud Earrings
 */
export function buildFacetStudAssembly(isSoftwareGl: boolean): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const polishedMetal = createMetalMaterial('#D7D5E2', 1.0, 0.07, {
    roughnessOffset: 0,
  });
  const brushedMetal = createMetalMaterial('#C7C3D6', 0.95, 0.3, {
    roughnessOffset: 0.23,
    anisotropy: 0.85,
    bumpMap: brushedBump,
    bumpScale: 0.014,
  });
  const crystalMat = createCrystalMaterial(isSoftwareGl, true);

  const leftStud = buildSingleStudEarring(polishedMetal, brushedMetal, crystalMat, disposables);
  leftStud.position.set(-0.54, 0.14, 0.18);
  leftStud.rotation.set(0.78, 0.3, -0.14);

  const rightStud = buildSingleStudEarring(polishedMetal, brushedMetal, crystalMat, disposables);
  rightStud.position.set(0.56, -0.08, -0.08);
  rightStud.rotation.set(0.3, -0.68, 0.44);

  root.add(leftStud, rightStud);
  disposables.push(brushedBump, polishedMetal, brushedMetal, crystalMat);

  return {
    root,
    metalMaterials: [polishedMetal, brushedMetal],
    crystalMaterials: [crystalMat],
    coreMesh: leftStud.children[0] as THREE.Mesh,
    disposables,
  };
}

/**
 * ORV-05: Brushed Metal Cuff
 * Matches product photography: wide monolithic satin-brushed solid metal cuff
 * with clean softly beveled edges and rounded terminal ends (no gemstones or side pipes).
 */
export function buildBrushedCuffAssembly(
  _isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const brushedMetal = createMetalMaterial('#D3D0DE', 0.96, 0.34, {
    roughnessOffset: 0.26,
    anisotropy: 0.9,
    bumpMap: brushedBump,
    bumpScale: 0.018,
    envMapIntensity: 1.75,
  });

  const cuffGroup = new THREE.Group();
  const arcAngle = Math.PI * 1.56;
  const startAngle = -arcAngle / 2;
  const rx = 1.06;
  const rz = 0.84;
  const cuffWidth = 0.62;
  const thickness = 0.11;

  const outerPts: THREE.Vector2[] = [];
  const innerPts: THREE.Vector2[] = [];
  const steps = 96;
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (i / steps) * arcAngle;
    outerPts.push(new THREE.Vector2(Math.cos(a) * rx, Math.sin(a) * rz));
    innerPts.push(new THREE.Vector2(Math.cos(a) * (rx - thickness), Math.sin(a) * (rz - thickness)));
  }
  const shape = new THREE.Shape();
  shape.moveTo(outerPts[0].x, outerPts[0].y);
  for (let i = 1; i < outerPts.length; i++) {
    shape.lineTo(outerPts[i].x, outerPts[i].y);
  }
  for (let i = innerPts.length - 1; i >= 0; i--) {
    shape.lineTo(innerPts[i].x, innerPts[i].y);
  }
  shape.closePath();

  const bandGeo = new THREE.ExtrudeGeometry(shape, {
    depth: cuffWidth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 4,
  });
  bandGeo.translate(0, 0, -cuffWidth / 2);
  bandGeo.rotateX(Math.PI / 2);
  const bandMesh = new THREE.Mesh(bandGeo, brushedMetal);
  bandMesh.castShadow = true;
  cuffGroup.add(bandMesh);

  // Forged rounded terminal caps cleanly closing both wrist opening ends
  const capGeo = new THREE.CapsuleGeometry(0.056, cuffWidth - 0.04, 8, 16);
  for (const endAngle of [startAngle, startAngle + arcAngle]) {
    const cap = new THREE.Mesh(capGeo, brushedMetal);
    cap.position.set(
      Math.cos(endAngle) * (rx - thickness * 0.5),
      0,
      -Math.sin(endAngle) * (rz - thickness * 0.5),
    );
    cuffGroup.add(cap);
  }

  // Flush inner-spine engraving plaque seated along solid back wall (+X)
  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.62, 0.21, 0.06, 3, 0.02);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(rx - 0.1, 0, 0);
    engravingMesh.rotation.y = -Math.PI / 2;
    cuffGroup.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  cuffGroup.rotation.set(0.46, 0.62, -0.18);
  cuffGroup.scale.setScalar(0.96);
  root.add(cuffGroup);

  disposables.push(brushedBump, brushedMetal, bandGeo, capGeo);

  return {
    root,
    metalMaterials: [brushedMetal],
    crystalMaterials: [],
    engravingMesh,
    disposables,
  };
}

/**
 * ORV-06: Chain & Ring Gift Set
 * Matches product photography & description: pairs the horizontal Carabiner Chain Necklace
 * and brushed Orbit Signet Ring resting together on a warm woven linen drawstring pouch pad.
 */
export function buildChainRingSetAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const linenBump = createLinenBumpTexture();

  // 1. Warm cream/oatmeal woven linen travel pouch pad matching natural_gift_set photo
  const pouchGeo = new RoundedBoxGeometry(2.65, 0.16, 2.15, 5, 0.075);
  const pouchMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E3DBC9'),
    roughness: 0.94,
    metalness: 0.02,
    bumpMap: linenBump,
    bumpScale: 0.018,
  });
  const pouchMesh = new THREE.Mesh(pouchGeo, pouchMat);
  pouchMesh.position.set(0, -0.62, 0);
  pouchMesh.receiveShadow = true;
  pouchMesh.castShadow = true;
  root.add(pouchMesh);

  // Cotton drawstring cord loops resting cleanly beside top edges of pouch
  const cordMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CFC4AE'),
    roughness: 0.9,
    metalness: 0.02,
  });
  const cordGeo = new THREE.TorusGeometry(0.18, 0.022, 10, 24);
  const leftCord = new THREE.Mesh(cordGeo, cordMat);
  leftCord.rotation.x = Math.PI / 2;
  leftCord.position.set(-1.38, -0.6, -0.45);
  const rightCord = new THREE.Mesh(cordGeo, cordMat);
  rightCord.rotation.x = Math.PI / 2;
  rightCord.position.set(1.38, -0.6, -0.45);
  root.add(leftCord, rightCord);

  // 2. Carabiner Chain Necklace nestled cleanly on left half of pouch
  const necklace = buildCarabinerAssembly(isSoftwareGl, includeEngravingPlate, true);
  necklace.root.position.set(-0.46, -0.18, 0.06);
  necklace.root.rotation.set(-0.92, 0.12, 0.18);
  necklace.root.scale.setScalar(0.68);
  root.add(necklace.root);

  // 3. Flush-set Orbit Crystal Signet Ring resting upright on right half of pouch
  const ring = buildOrbitRingAssembly(isSoftwareGl, false);
  ring.root.position.set(0.68, 0.0, 0.28);
  ring.root.rotation.set(0.12, -0.42, 0.06);
  ring.root.scale.setScalar(0.56);
  root.add(ring.root);

  // Present at an elevated luxury tabletop camera angle
  root.rotation.set(0.32, 0.0, 0);
  root.position.set(0, 0.18, 0);
  root.scale.setScalar(0.92);

  disposables.push(
    ...necklace.disposables,
    ...ring.disposables,
    linenBump,
    pouchGeo,
    pouchMat,
    cordMat,
    cordGeo,
  );

  return {
    root,
    metalMaterials: [...necklace.metalMaterials, ...ring.metalMaterials],
    crystalMaterials: [...necklace.crystalMaterials, ...ring.crystalMaterials],
    coreMesh: ring.coreMesh ?? necklace.coreMesh,
    engravingMesh: necklace.engravingMesh,
    disposables,
  };
}

/**
 * Creates a real 3D faceted V-ridged Dauphine hand geometry whose left and right bevels
 * reflect studio light asymmetrically like authentic Swiss luxury watch hands.
 */
function createDauphineHandGeometry(
  length: number,
  tail: number,
  halfWidth: number,
  ridgeHeight: number,
): THREE.BufferGeometry {
  const tip = [0, length, 0];
  const base = [0, -tail, 0];
  const right = [halfWidth, 0, 0];
  const left = [-halfWidth, 0, 0];
  const peak = [0, 0, ridgeHeight];
  const back = [0, 0, -0.002];

  const pos = new Float32Array([
    // Right upper facet
    ...tip, ...peak, ...right,
    // Left upper facet
    ...tip, ...left, ...peak,
    // Right lower counterweight facet
    ...right, ...peak, ...base,
    // Left lower counterweight facet
    ...base, ...peak, ...left,
    // Underside closure
    ...tip, ...right, ...back,
    ...tip, ...back, ...left,
    ...right, ...base, ...back,
    ...left, ...back, ...base,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const uvs = new Float32Array((pos.length / 3) * 2);
  for (let i = 0; i < pos.length / 3; i++) {
    uvs[i * 2] = pos[i * 3] / (halfWidth * 2 + 0.001) + 0.5;
    uvs[i * 2 + 1] = pos[i * 3 + 1] / (length + tail + 0.001) + 0.2;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Shared helper for faceted 3D luxury watch hands & live ticking mechanism.
 */
function createWatchHandsRig(
  handMat: THREE.Material,
  secondMat: THREE.Material,
  scale = 1,
  disposables: { dispose: () => void }[],
  includeSeconds = true,
) {
  const rig = new THREE.Group();

  const hourPivot = new THREE.Group();
  const minPivot = new THREE.Group();
  const secPivot = new THREE.Group();

  const hourGeo = createDauphineHandGeometry(0.45 * scale, 0.09 * scale, 0.042 * scale, 0.018);
  const hourMesh = new THREE.Mesh(hourGeo, handMat);
  hourMesh.position.z = 0.01;
  hourMesh.castShadow = true;
  hourPivot.add(hourMesh);

  const minGeo = createDauphineHandGeometry(0.66 * scale, 0.11 * scale, 0.032 * scale, 0.016);
  const minMesh = new THREE.Mesh(minGeo, handMat);
  minMesh.position.z = 0.028;
  minMesh.castShadow = true;
  minPivot.add(minMesh);

  rig.add(hourPivot, minPivot);
  disposables.push(hourGeo, minGeo);

  if (includeSeconds) {
    const secGeo = createDauphineHandGeometry(0.72 * scale, 0.18 * scale, 0.012 * scale, 0.008);
    const secMesh = new THREE.Mesh(secGeo, secondMat);
    secMesh.position.z = 0.045;
    const counterRingGeo = new THREE.TorusGeometry(0.03 * scale, 0.007 * scale, 10, 20);
    const counterMesh = new THREE.Mesh(counterRingGeo, secondMat);
    counterMesh.position.set(0, -0.15 * scale, 0.046);
    secPivot.add(secMesh, counterMesh);
    rig.add(secPivot);
    disposables.push(secGeo, counterRingGeo);
  }

  // Stepped center pinion boss + jewel rivet
  const capGeo = new THREE.CylinderGeometry(0.038 * scale, 0.046 * scale, 0.044, 24);
  const capMesh = new THREE.Mesh(capGeo, handMat);
  capMesh.rotation.x = Math.PI / 2;
  capMesh.position.z = 0.032;
  const pinGeo = new THREE.CylinderGeometry(0.014 * scale, 0.014 * scale, 0.056, 16);
  const pinMesh = new THREE.Mesh(pinGeo, secondMat);
  pinMesh.rotation.x = Math.PI / 2;
  pinMesh.position.z = 0.034;
  rig.add(capMesh, pinMesh);
  disposables.push(capGeo, pinGeo);

  const updateTime = (now: Date) => {
    const ms = now.getMilliseconds();
    const sec = now.getSeconds() + ms / 1000;
    const min = now.getMinutes() + sec / 60;
    const hr = (now.getHours() % 12) + min / 60;
    hourPivot.rotation.z = -(hr / 12) * Math.PI * 2;
    minPivot.rotation.z = -(min / 60) * Math.PI * 2;
    if (includeSeconds) {
      secPivot.rotation.z = -(sec / 60) * Math.PI * 2;
    }
  };

  updateTime(new Date());
  return { rig, updateTime };
}

/**
 * Creates a contoured horological lug geometry curving smoothly toward the wrist.
 */
function createSculptedLugGeometry(
  width = 0.14,
  length = 0.34,
  thickness = 0.15,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, thickness * 0.55);
  shape.quadraticCurveTo(length * 0.55, thickness * 0.52, length, thickness * 0.05);
  shape.lineTo(length, -thickness * 0.35);
  shape.quadraticCurveTo(length * 0.5, -thickness * 0.25, 0, -thickness * 0.45);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 3,
  });
  // Orient so local +Y points away from watch center and local +Z faces dial side
  geo.translate(0, 0, -width / 2);
  geo.rotateY(-Math.PI / 2);
  geo.rotateZ(-Math.PI / 2);
  geo.rotateY(Math.PI);
  return geo;
}

/**
 * Creates a fluted horological winding crown with 20 machined perimeter ridges.
 */
function createFlutedCrownGroup(
  radius: number,
  depth: number,
  bodyMat: THREE.Material,
  fluteMat: THREE.Material,
  disposables: { dispose: () => void }[],
): THREE.Group {
  const crown = new THREE.Group();
  const coreGeo = new THREE.CylinderGeometry(radius * 0.94, radius * 0.94, depth, 24);
  const core = new THREE.Mesh(coreGeo, bodyMat);
  core.rotation.z = Math.PI / 2;
  crown.add(core);

  const capGeo = new THREE.SphereGeometry(radius * 0.94, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const cap = new THREE.Mesh(capGeo, bodyMat);
  cap.rotation.z = -Math.PI / 2;
  cap.scale.set(1, 0.32, 1);
  cap.position.x = depth * 0.48;
  crown.add(cap);

  const fluteGeo = new THREE.CapsuleGeometry(radius * 0.11, depth * 0.72, 4, 8);
  const flutes = new THREE.InstancedMesh(fluteGeo, fluteMat, 18);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    dummy.position.set(0, Math.cos(a) * radius * 0.93, Math.sin(a) * radius * 0.93);
    dummy.rotation.set(0, 0, Math.PI / 2);
    dummy.updateMatrix();
    flutes.setMatrixAt(i, dummy.matrix);
  }
  flutes.instanceMatrix.needsUpdate = true;
  flutes.computeBoundingSphere();
  crown.add(flutes);

  disposables.push(coreGeo, capGeo, fluteGeo);
  return crown;
}

/**
 * Helper to generate a smooth swept & tapered curved strap ribbon BufferGeometry
 * with rounded cushion cross-section and clean UVs for leather or Milanese textures.
 */
function createSweptWristRibbonGeometry(
  dirY: 1 | -1,
  startWidth: number,
  endWidth: number,
  thickness: number,
  startR = 0.86,
  arcLen = 1.05,
  wristRadius = 1.48,
): THREE.BufferGeometry {
  const segsU = 26;
  const segsV = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segsU; i++) {
    const t = i / segsU;
    const w = THREE.MathUtils.lerp(startWidth, endWidth, t) * 0.5;
    const th = THREE.MathUtils.lerp(thickness, thickness * 0.76, t) * 0.5;

    // Smooth wrist curve curving gracefully backward in -Z
    const ang = t * arcLen;
    const cy = dirY * (startR + Math.sin(ang) * wristRadius);
    const cz = -0.055 - (1 - Math.cos(ang)) * wristRadius;

    // Outward wrist normal in YZ plane
    const ny = dirY * Math.sin(ang);
    const nz = Math.cos(ang);

    for (let j = 0; j <= segsV; j++) {
      const s = j / segsV;
      const phi = s * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      // Padded cushion rectangle with rounded edges
      const signX = Math.sign(cosP);
      const signT = Math.sign(sinP);
      const lx = signX * Math.pow(Math.abs(cosP), 0.55) * w;
      const lt = signT * Math.pow(Math.abs(sinP), 0.72) * th;

      positions.push(lx, cy + ny * lt, cz + nz * lt);
      // Map front half [0..PI] cleanly across texture width [0..1]
      const u = phi <= Math.PI ? 1 - phi / Math.PI : (phi - Math.PI) / Math.PI;
      uvs.push(u, t * 1.4);
    }
  }

  const rowLen = segsV + 1;
  for (let i = 0; i < segsU; i++) {
    for (let j = 0; j < segsV; j++) {
      const a = i * rowLen + j;
      const b = (i + 1) * rowLen + j;
      const c = (i + 1) * rowLen + (j + 1);
      const d = i * rowLen + (j + 1);
      if (dirY === 1) {
        indices.push(a, d, c, a, c, b);
      } else {
        indices.push(a, b, c, a, c, d);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth continuous tapered leather strap with spring bars, keepers, and sculpted pin buckle.
 */
function createCurvedLeatherStrap(
  strapMat: THREE.Material,
  metalMat: THREE.Material,
  strapWidth: number,
  disposables: { dispose: () => void }[],
): THREE.Group {
  const group = new THREE.Group();

  const topStrapGeo = createSweptWristRibbonGeometry(1, strapWidth, strapWidth * 0.86, 0.088, 0.84, 0.92, 1.45);
  const botStrapGeo = createSweptWristRibbonGeometry(-1, strapWidth, strapWidth * 0.84, 0.088, 0.84, 1.02, 1.45);
  const topMesh = new THREE.Mesh(topStrapGeo, strapMat);
  const botMesh = new THREE.Mesh(botStrapGeo, strapMat);
  topMesh.castShadow = true;
  botMesh.castShadow = true;
  group.add(topMesh, botMesh);

  // Spring bar pins nestled cleanly inside lug ends
  const pinGeo = new THREE.CylinderGeometry(0.03, 0.03, strapWidth + 0.06, 16);
  for (const dirY of [1, -1]) {
    const pin = new THREE.Mesh(pinGeo, metalMat);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(0, dirY * 0.85, -0.055);
    group.add(pin);
  }

  // Sculpted beveled tang pin-buckle U-frame at lower strap tip
  const bw = strapWidth * 0.48;
  const buckleShape = new THREE.Shape();
  buckleShape.moveTo(-bw, -0.08);
  buckleShape.lineTo(bw, -0.08);
  buckleShape.lineTo(bw, 0.08);
  buckleShape.lineTo(-bw, 0.08);
  buckleShape.closePath();
  const buckleHole = new THREE.Path();
  buckleHole.moveTo(-bw + 0.065, -0.042);
  buckleHole.lineTo(bw - 0.065, -0.042);
  buckleHole.lineTo(bw - 0.065, 0.042);
  buckleHole.lineTo(-bw + 0.065, 0.042);
  buckleHole.closePath();
  buckleShape.holes.push(buckleHole);

  const buckleGeo = new THREE.ExtrudeGeometry(buckleShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  buckleGeo.center();
  const buckle = new THREE.Mesh(buckleGeo, metalMat);
  const endAng = 1.02;
  buckle.position.set(0, -(0.84 + Math.sin(endAng) * 1.45), -0.055 - (1 - Math.cos(endAng)) * 1.45);
  buckle.rotation.x = Math.PI / 2 - endAng;
  group.add(buckle);

  // Twin stitched leather keeper loops
  const keeperGeo = new RoundedBoxGeometry(strapWidth * 0.9, 0.08, 0.115, 2, 0.02);
  for (const ka of [0.76, 0.9]) {
    const keeper = new THREE.Mesh(keeperGeo, strapMat);
    keeper.position.set(0, -(0.84 + Math.sin(ka) * 1.45), -0.055 - (1 - Math.cos(ka)) * 1.45);
    keeper.rotation.x = -ka;
    group.add(keeper);
  }

  disposables.push(topStrapGeo, botStrapGeo, pinGeo, buckleGeo, keeperGeo);
  return group;
}

/**
 * Helper to create an authentic fitted metal watch bracelet (woven Milanese ribbon OR curved 3-link Oyster).
 */
function createMetalWatchBracelet(
  outerMat: THREE.Material,
  centerMat: THREE.Material,
  width: number,
  milanese: boolean,
  disposables: { dispose: () => void }[],
): THREE.Group {
  const group = new THREE.Group();

  // Solid polished end-bars anchoring cleanly between lugs
  const endBarGeo = new THREE.CylinderGeometry(0.052, 0.052, width, 20);
  for (const dirY of [1, -1]) {
    const bar = new THREE.Mesh(endBarGeo, centerMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, dirY * 0.87, -0.055);
    group.add(bar);
  }
  disposables.push(endBarGeo);

  if (milanese) {
    // Smooth woven Milanese steel/gold mesh ribbon flowing continuously around the wrist
    const topGeo = createSweptWristRibbonGeometry(1, width, width * 0.88, 0.052, 0.86, 1.0, 1.5);
    const botGeo = createSweptWristRibbonGeometry(-1, width, width * 0.88, 0.052, 0.86, 1.0, 1.5);
    const topMesh = new THREE.Mesh(topGeo, outerMat);
    const botMesh = new THREE.Mesh(botGeo, outerMat);
    topMesh.castShadow = true;
    botMesh.castShadow = true;
    group.add(topMesh, botMesh);
    disposables.push(topGeo, botGeo);
    return group;
  }

  // Smooth chamfered D-profile 3-link Oyster bracelet with tight continuous articulation
  const linkProf = new THREE.Shape();
  linkProf.moveTo(-0.098, -0.024);
  linkProf.quadraticCurveTo(0, 0.056, 0.098, -0.024);
  linkProf.lineTo(0.082, -0.054);
  linkProf.lineTo(-0.082, -0.054);
  linkProf.closePath();

  const buildSide = (dirY: 1 | -1) => {
    const side = new THREE.Group();
    const steps = 12;
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const ang = t * 1.12;
      const wr = 1.48;
      const y = dirY * (0.85 + Math.sin(ang) * wr);
      const z = -0.055 - (1 - Math.cos(ang)) * wr;
      const wScale = 1 - t * 0.16;

      const outerW = width * wScale * 0.31;
      const midW = width * wScale * 0.35;

      const geoOuter = new THREE.ExtrudeGeometry(linkProf, {
        depth: outerW,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.01,
        bevelSegments: 2,
      });
      geoOuter.translate(0, 0, -outerW / 2);
      geoOuter.rotateY(Math.PI / 2);

      const geoMid = new THREE.ExtrudeGeometry(linkProf, {
        depth: midW,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.012,
        bevelSegments: 2,
      });
      geoMid.translate(0, 0, -midW / 2);
      geoMid.rotateY(Math.PI / 2);

      const left = new THREE.Mesh(geoOuter, outerMat);
      const right = new THREE.Mesh(geoOuter, outerMat);
      const center = new THREE.Mesh(geoMid, centerMat);
      left.position.set(-midW * 0.5 - outerW * 0.5, y, z);
      right.position.set(midW * 0.5 + outerW * 0.5, y, z);
      center.position.set(0, y, z);
      const tilt = dirY * ang;
      left.rotation.x = tilt;
      right.rotation.x = tilt;
      center.rotation.x = tilt;
      left.castShadow = true;
      right.castShadow = true;
      center.castShadow = true;
      side.add(left, right, center);
      disposables.push(geoOuter, geoMid);
    }
    return side;
  };

  group.add(buildSide(1), buildSide(-1));
  return group;
}

/**
 * ORV-07: Meridian Gold Dress Watch
 */
export function buildDressWatchAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const knurlBump = createKnurlBumpTexture();
  const leatherTex = createLeatherStrapTextures('espresso');
  const dialTex = createWatchDialTexture('dress');

  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.09, {
    roughnessOffset: 0,
    anisotropy: 0.45,
  });
  const brushedGold = createMetalMaterial('#DCB565', 0.96, 0.28, {
    roughnessOffset: 0.19,
    anisotropy: 0.85,
    bumpMap: brushedBump,
    bumpScale: 0.012,
  });
  const crownGold = createMetalMaterial('#E0B968', 0.98, 0.2, {
    roughnessOffset: 0.14,
    bumpMap: knurlBump,
    bumpScale: 0.02,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    map: leatherTex.map,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.68,
    metalness: 0.04,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.026,
  });
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.32,
    metalness: 0.32,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F8FBFF'),
    metalness: 0,
    roughness: 0.03,
    transmission: isSoftwareGl ? 0 : 0.94,
    transparent: true,
    opacity: isSoftwareGl ? 0.12 : 1,
    ior: 1.76,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const watch = new THREE.Group();

  // Multi-stepped lathed 39mm dress case profile (recessed rehaut, convex flank, chamfered back)
  const caseProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.17),
    new THREE.Vector2(0.76, -0.17),
    new THREE.Vector2(0.86, -0.13),
    new THREE.Vector2(0.95, -0.05),
    new THREE.Vector2(0.94, 0.02),
    new THREE.Vector2(0.89, 0.085),
    new THREE.Vector2(0.83, 0.105),
    new THREE.Vector2(0.81, 0.02),
    new THREE.Vector2(0.0, 0.02),
  ];
  const caseGeo = new THREE.LatheGeometry(caseProfile, 64);
  caseGeo.rotateX(Math.PI / 2);
  const caseMesh = new THREE.Mesh(caseGeo, polishedGold);
  caseMesh.castShadow = true;
  watch.add(caseMesh);

  // Subtle mirror inner bezel ring
  const bezelGeo = new THREE.TorusGeometry(0.84, 0.042, 20, 64);
  const bezelMesh = new THREE.Mesh(bezelGeo, polishedGold);
  bezelMesh.position.z = 0.082;
  watch.add(bezelMesh);

  // 4 sculpted turndown lugs hugging the espresso strap cleanly into the bezel wall
  const lugGeo = createSculptedLugGeometry(0.13, 0.34, 0.135);
  const lugPlacements: [number, number, number][] = [
    [-0.41, 0.77, 0],
    [0.41, 0.77, 0],
    [-0.41, -0.77, Math.PI],
    [0.41, -0.77, Math.PI],
  ];
  for (const [lx, ly, rz] of lugPlacements) {
    const lug = new THREE.Mesh(lugGeo, brushedGold);
    lug.position.set(lx, ly, -0.02);
    lug.rotation.z = rz;
    lug.castShadow = true;
    watch.add(lug);
  }

  // Fluted 18-rib dress winding crown at 3 o'clock
  const crownStemGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.08, 16);
  const crownStem = new THREE.Mesh(crownStemGeo, polishedGold);
  crownStem.rotation.z = Math.PI / 2;
  crownStem.position.set(0.95, 0, -0.02);
  watch.add(crownStem);

  const crownHead = createFlutedCrownGroup(0.098, 0.075, polishedGold, crownGold, disposables);
  crownHead.position.set(1.0, 0, -0.02);
  watch.add(crownHead);

  // 1024px Champagne sunburst dial + beveled wedge baton hour markers
  const dialGeo = new THREE.CircleGeometry(0.81, 64);
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.position.z = 0.024;
  watch.add(dialMesh);

  const batonGeo = createDauphineHandGeometry(0.11, 0.01, 0.018, 0.016);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const baton = new THREE.Mesh(batonGeo, polishedGold);
    const r = 0.72;
    baton.position.set(Math.sin(ang) * r, Math.cos(ang) * r, 0.028);
    baton.rotation.z = -ang + Math.PI;
    if (i % 3 === 0) baton.scale.set(1.3, 1.15, 1.2);
    watch.add(baton);
  }

  // Faceted Dauphine live ticking hands
  const hands = createWatchHandsRig(polishedGold, brushedGold, 1.0, disposables, true);
  hands.rig.position.z = 0.038;
  watch.add(hands.rig);

  // Domed sapphire crystal
  const glassGeo = new THREE.CylinderGeometry(0.825, 0.825, 0.018, 48);
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.rotation.x = Math.PI / 2;
  glassMesh.position.z = 0.125;
  glassMesh.renderOrder = 4;
  watch.add(glassMesh);

  // Smooth tapered stitched alligator strap
  const strap = createCurvedLeatherStrap(leatherMat, polishedGold, 0.74, disposables);
  watch.add(strap);

  // Rear caseback engraving bar
  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.7, 0.22, 0.04, 3, 0.015);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -0.175);
    engravingMesh.rotation.y = Math.PI;
    watch.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  watch.rotation.set(-0.22, 0.3, -0.05);
  watch.scale.setScalar(0.92);
  root.add(watch);

  disposables.push(
    brushedBump,
    knurlBump,
    leatherTex.map,
    leatherTex.bumpMap,
    dialTex,
    polishedGold,
    brushedGold,
    crownGold,
    leatherMat,
    dialMat,
    glassMat,
    caseGeo,
    bezelGeo,
    lugGeo,
    crownStemGeo,
    dialGeo,
    batonGeo,
    glassGeo,
  );

  return {
    root,
    metalMaterials: [polishedGold, brushedGold, crownGold],
    crystalMaterials: [],
    engravingMesh,
    onTick: (now) => hands.updateTime(now),
    disposables,
  };
}

/**
 * ORV-08: Sovereign Chronograph Watch
 */
export function buildChronoWatchAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const knurlBump = createKnurlBumpTexture();
  const dialTex = createWatchDialTexture('chrono');
  const tachTex = createTachymeterTexture();

  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
    anisotropy: 0.38,
  });
  const brushedGold = createMetalMaterial('#D7AF5F', 0.96, 0.3, {
    roughnessOffset: 0.21,
    anisotropy: 0.9,
    bumpMap: brushedBump,
    bumpScale: 0.015,
  });
  const crownGold = createMetalMaterial('#DFB868', 0.98, 0.22, {
    roughnessOffset: 0.16,
    bumpMap: knurlBump,
    bumpScale: 0.022,
  });
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.26,
    metalness: 0.22,
  });
  const tachMat = new THREE.MeshStandardMaterial({
    map: tachTex,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.18,
    metalness: 0.28,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F8FBFF'),
    metalness: 0,
    roughness: 0.03,
    transmission: isSoftwareGl ? 0 : 0.94,
    transparent: true,
    opacity: isSoftwareGl ? 0.12 : 1,
    ior: 1.76,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const watch = new THREE.Group();

  // Multi-stepped sport chronograph case profile
  const caseProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.2),
    new THREE.Vector2(0.84, -0.2),
    new THREE.Vector2(0.96, -0.14),
    new THREE.Vector2(1.01, -0.05),
    new THREE.Vector2(1.0, 0.03),
    new THREE.Vector2(0.97, 0.095),
    new THREE.Vector2(0.79, 0.095),
    new THREE.Vector2(0.78, 0.02),
    new THREE.Vector2(0.0, 0.02),
  ];
  const caseGeo = new THREE.LatheGeometry(caseProfile, 64);
  caseGeo.rotateX(Math.PI / 2);
  const caseMesh = new THREE.Mesh(caseGeo, brushedGold);
  caseMesh.castShadow = true;
  watch.add(caseMesh);

  // Outer polished bezel rim + engraved 1024px tachymeter ceramic-gold scale insert
  const outerBezelGeo = new THREE.TorusGeometry(0.945, 0.04, 18, 64);
  const outerBezel = new THREE.Mesh(outerBezelGeo, polishedGold);
  outerBezel.position.z = 0.088;
  watch.add(outerBezel);

  const tachInsertGeo = new THREE.RingGeometry(0.785, 0.928, 64);
  const tachInsert = new THREE.Mesh(tachInsertGeo, tachMat);
  tachInsert.position.z = 0.102;
  watch.add(tachInsert);

  // 4 sculpted sport lugs tucked seamlessly into case shoulder
  const lugGeo = createSculptedLugGeometry(0.15, 0.32, 0.16);
  for (const [lx, ly, rz] of [
    [-0.44, 0.82, 0],
    [0.44, 0.82, 0],
    [-0.44, -0.82, Math.PI],
    [0.44, -0.82, Math.PI],
  ] as [number, number, number][]) {
    const lug = new THREE.Mesh(lugGeo, brushedGold);
    lug.position.set(lx, ly, -0.02);
    lug.rotation.z = rz;
    lug.castShadow = true;
    watch.add(lug);
  }

  // Fluted chronograph winding crown + stepped screw-down mushroom pushers at 2 & 4 o'clock
  const crown = createFlutedCrownGroup(0.105, 0.095, polishedGold, crownGold, disposables);
  crown.position.set(1.06, 0, -0.03);
  watch.add(crown);

  const pusherCollarGeo = new THREE.CylinderGeometry(0.056, 0.062, 0.08, 18);
  const pusherCapGeo = new THREE.CylinderGeometry(0.072, 0.066, 0.055, 20);
  for (const ang of [Math.PI / 6.2, -Math.PI / 6.2]) {
    const collar = new THREE.Mesh(pusherCollarGeo, brushedGold);
    collar.position.set(Math.cos(ang) * 1.03, Math.sin(ang) * 1.03, -0.03);
    collar.rotation.z = ang - Math.PI / 2;

    const cap = new THREE.Mesh(pusherCapGeo, polishedGold);
    cap.position.set(Math.cos(ang) * 1.09, Math.sin(ang) * 1.09, -0.03);
    cap.rotation.z = ang - Math.PI / 2;
    watch.add(collar, cap);
  }

  // 1024px midnight navy dial + 12 faceted wedge gold indices
  const dialGeo = new THREE.CircleGeometry(0.79, 64);
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.position.z = 0.024;
  watch.add(dialMesh);

  const batonGeo = createDauphineHandGeometry(0.1, 0.01, 0.02, 0.016);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const baton = new THREE.Mesh(batonGeo, polishedGold);
    const r = 0.7;
    baton.position.set(Math.sin(ang) * r, Math.cos(ang) * r, 0.028);
    baton.rotation.z = -ang + Math.PI;
    watch.add(baton);
  }

  // Sub-dial hands + center pinion caps at 3, 6, 9 o'clock
  const subHandGeo = createDauphineHandGeometry(0.125, 0.025, 0.012, 0.008);
  const subCapGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.018, 12);
  const subCenters: [number, number][] = [
    [-0.272, -0.018],
    [0, -0.282],
    [0.272, -0.018],
  ];
  const subPivots: THREE.Group[] = [];
  for (const [sx, sy] of subCenters) {
    const sp = new THREE.Group();
    sp.position.set(sx, sy, 0.028);
    const sh = new THREE.Mesh(subHandGeo, polishedGold);
    const sc = new THREE.Mesh(subCapGeo, polishedGold);
    sc.rotation.x = Math.PI / 2;
    sc.position.z = 0.006;
    sp.add(sh, sc);
    watch.add(sp);
    subPivots.push(sp);
  }

  // Main faceted Dauphine live ticking hands
  const hands = createWatchHandsRig(polishedGold, polishedGold, 0.96, disposables, true);
  hands.rig.position.z = 0.042;
  watch.add(hands.rig);

  // Sapphire crystal
  const glassGeo = new THREE.CylinderGeometry(0.79, 0.79, 0.018, 48);
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.rotation.x = Math.PI / 2;
  glassMesh.position.z = 0.125;
  glassMesh.renderOrder = 4;
  watch.add(glassMesh);

  // Smooth chamfered D-profile 3-link Oyster bracelet
  const bracelet = createMetalWatchBracelet(
    brushedGold,
    polishedGold,
    0.82,
    false,
    disposables,
  );
  watch.add(bracelet);

  // Rear caseback engraving bar
  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.74, 0.24, 0.045, 3, 0.016);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -0.21);
    engravingMesh.rotation.y = Math.PI;
    watch.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  watch.rotation.set(-0.22, 0.3, -0.04);
  watch.scale.setScalar(0.9);
  root.add(watch);

  disposables.push(
    brushedBump,
    knurlBump,
    dialTex,
    tachTex,
    polishedGold,
    brushedGold,
    crownGold,
    dialMat,
    tachMat,
    glassMat,
    caseGeo,
    outerBezelGeo,
    tachInsertGeo,
    lugGeo,
    pusherCollarGeo,
    pusherCapGeo,
    dialGeo,
    batonGeo,
    subHandGeo,
    subCapGeo,
    glassGeo,
  );

  return {
    root,
    metalMaterials: [polishedGold, brushedGold, crownGold],
    crystalMaterials: [],
    engravingMesh,
    onTick: (now) => {
      hands.updateTime(now);
      const sec = now.getSeconds() + now.getMilliseconds() / 1000;
      subPivots[1].rotation.z = -(sec / 60) * Math.PI * 2;
      subPivots[0].rotation.z = -((now.getMinutes() % 30) / 30) * Math.PI * 2;
      subPivots[2].rotation.z = -((now.getHours() % 12) / 12) * Math.PI * 2;
    },
    disposables,
  };
}

/**
 * ORV-09: Atelier Rectangular Tank Watch
 * Gently cambered Art-Deco curved brancard rails hugging the wrist, stepped inner dial bezel,
 * 1024px silvered flinqué Roman dial, faceted blued-steel sword hands, sapphire cabochon crown,
 * and smooth tapered black alligator calfskin strap with subtle saddle stitching.
 */
export function buildTankWatchAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const leatherTex = createLeatherStrapTextures('obsidian');
  const dialTex = createWatchDialTexture('tank');

  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
  });
  const brushedGold = createMetalMaterial('#D9B262', 0.96, 0.28, {
    roughnessOffset: 0.2,
    anisotropy: 0.85,
    bumpMap: brushedBump,
    bumpScale: 0.012,
  });
  const blackLeatherMat = new THREE.MeshStandardMaterial({
    map: leatherTex.map,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.65,
    metalness: 0.05,
    bumpMap: leatherTex.bumpMap,
    bumpScale: 0.025,
  });
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    color: new THREE.Color('#FFFFFF'),
    roughness: 0.36,
    metalness: 0.12,
  });
  const bluedSteelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#193678'),
    metalness: 0.88,
    roughness: 0.14,
    clearcoat: 1.0,
    envMapIntensity: 2.2,
  });
  const sapphireCabMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1C4CC8'),
    metalness: 0.08,
    roughness: 0.04,
    clearcoat: 1.0,
    envMapIntensity: 2.5,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F8FBFF'),
    metalness: 0,
    roughness: 0.03,
    transmission: isSoftwareGl ? 0 : 0.94,
    transparent: true,
    opacity: isSoftwareGl ? 0.12 : 1,
    ior: 1.76,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const watch = new THREE.Group();

  // Rectangular case body (recessed back and bezel frame)
  const baseGeo = new RoundedBoxGeometry(1.16, 1.5, 0.15, 3, 0.03);
  const baseMesh = new THREE.Mesh(baseGeo, brushedGold);
  baseMesh.position.z = -0.075;
  baseMesh.castShadow = true;
  watch.add(baseMesh);

  // Sculpted cambered Art-Deco side brancards curving delicately downward at the lug tips
  const brancardProf = new THREE.Shape();
  brancardProf.moveTo(-0.94, -0.14);
  brancardProf.quadraticCurveTo(0, 0.02, 0.94, -0.14);
  brancardProf.quadraticCurveTo(0.96, 0.06, 0.82, 0.095);
  brancardProf.quadraticCurveTo(0, 0.115, -0.82, 0.095);
  brancardProf.quadraticCurveTo(-0.96, 0.06, -0.94, -0.14);
  brancardProf.closePath();

  const brancardGeo = new THREE.ExtrudeGeometry(brancardProf, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  brancardGeo.translate(0, 0, -0.08);
  brancardGeo.rotateY(Math.PI / 2);
  brancardGeo.rotateX(Math.PI / 2);

  const leftBrancard = new THREE.Mesh(brancardGeo, polishedGold);
  leftBrancard.position.set(-0.54, 0, 0);
  leftBrancard.castShadow = true;
  const rightBrancard = new THREE.Mesh(brancardGeo, polishedGold);
  rightBrancard.position.set(0.54, 0, 0);
  rightBrancard.castShadow = true;
  watch.add(leftBrancard, rightBrancard);

  // Beveled top & bottom stepped inner bezel bars
  const railGeo = new RoundedBoxGeometry(0.96, 0.12, 0.14, 3, 0.025);
  const topRail = new THREE.Mesh(railGeo, polishedGold);
  topRail.position.set(0, 0.71, 0.005);
  const botRail = new THREE.Mesh(railGeo, polishedGold);
  botRail.position.set(0, -0.71, 0.005);
  watch.add(topRail, botRail);

  // Stepped inner gold dial frame lip
  const innerRimGeo = new RoundedBoxGeometry(0.92, 1.32, 0.03, 2, 0.01);
  const innerRim = new THREE.Mesh(innerRimGeo, brushedGold);
  innerRim.position.z = 0.002;
  watch.add(innerRim);

  // Faceted octagonal beaded gold crown + deep royal blue sapphire cabochon
  const crown = createFlutedCrownGroup(0.088, 0.08, polishedGold, polishedGold, disposables);
  crown.position.set(0.67, 0, -0.015);
  watch.add(crown);

  const cabGeo = new THREE.SphereGeometry(0.068, 20, 16);
  const cab = new THREE.Mesh(cabGeo, sapphireCabMat);
  cab.scale.set(0.75, 1, 1);
  cab.position.set(0.74, 0, -0.015);
  watch.add(cab);

  // 1024px Ivory flinqué Roman dial
  const dialGeo = new THREE.PlaneGeometry(0.88, 1.26);
  const dialMesh = new THREE.Mesh(dialGeo, dialMat);
  dialMesh.position.z = 0.022;
  watch.add(dialMesh);

  // Faceted blued-steel Tank sword hands
  const hands = createWatchHandsRig(bluedSteelMat, bluedSteelMat, 0.78, disposables, false);
  hands.rig.position.z = 0.034;
  watch.add(hands.rig);

  // Beveled rectangular sapphire crystal
  const glassGeo = new RoundedBoxGeometry(0.9, 1.28, 0.022, 2, 0.008);
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.z = 0.1;
  glassMesh.renderOrder = 4;
  watch.add(glassMesh);

  // Smooth tapered black calfskin strap
  const strap = createCurvedLeatherStrap(blackLeatherMat, polishedGold, 0.82, disposables);
  watch.add(strap);

  // Rear caseback engraving plate
  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.7, 0.22, 0.04, 3, 0.014);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -0.155);
    engravingMesh.rotation.y = Math.PI;
    watch.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  watch.rotation.set(-0.2, 0.3, -0.05);
  watch.scale.setScalar(0.94);
  root.add(watch);

  disposables.push(
    brushedBump,
    leatherTex.map,
    leatherTex.bumpMap,
    dialTex,
    polishedGold,
    brushedGold,
    blackLeatherMat,
    dialMat,
    bluedSteelMat,
    sapphireCabMat,
    glassMat,
    baseGeo,
    brancardGeo,
    railGeo,
    innerRimGeo,
    cabGeo,
    dialGeo,
    glassGeo,
  );

  return {
    root,
    metalMaterials: [polishedGold, brushedGold],
    crystalMaterials: [],
    engravingMesh,
    onTick: (now) => hands.updateTime(now),
    disposables,
  };
}

/**
 * Helper to create an authentic pierced spoked mechanical watch gear with raised hub & rim bevel.
 */
function createGearMesh(
  radius: number,
  teeth: number,
  thickness: number,
  mat: THREE.Material,
  disposables: { dispose: () => void }[],
): THREE.Mesh {
  const shape = new THREE.Shape();
  const outerR = radius + 0.022;
  const innerR = radius * 0.9;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.32) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.56) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.86) / teeth) * Math.PI * 2;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();

  // 5 pierced sector windows leaving 5 crisp mechanical spokes
  const spokes = 5;
  const rInHole = radius * 0.28;
  const rOutHole = radius * 0.72;
  for (let s = 0; s < spokes; s++) {
    const aStart = (s / spokes) * Math.PI * 2 + 0.14;
    const aEnd = ((s + 1) / spokes) * Math.PI * 2 - 0.14;
    const hole = new THREE.Path();
    hole.moveTo(Math.cos(aStart) * rInHole, Math.sin(aStart) * rInHole);
    hole.absarc(0, 0, rOutHole, aStart, aEnd, false);
    hole.lineTo(Math.cos(aEnd) * rInHole, Math.sin(aEnd) * rInHole);
    hole.absarc(0, 0, rInHole, aEnd, aStart, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  disposables.push(geo);
  return mesh;
}

/**
 * ORV-10: Solis Skeleton Mesh Watch
 * Open-worked exhibition mechanical movement with 5-spoked gear train, mainspring barrel,
 * ruby chaton bearings, sculpted beveled skeleton bridges, miniature steel bridge screws,
 * oscillating sprung balance wheel, faceted Dauphine hands, and woven Milanese gold mesh bracelet.
 */
export function buildSkeletonWatchAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const milaneseTex = createMilaneseMeshTextures();

  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
  });
  const brushedGold = createMetalMaterial('#D9B262', 0.96, 0.28, {
    roughnessOffset: 0.2,
    anisotropy: 0.85,
    bumpMap: brushedBump,
    bumpScale: 0.013,
  });
  const milaneseGold = createMetalMaterial('#DEC075', 0.96, 0.24, {
    roughnessOffset: 0.16,
    anisotropy: 0.5,
    bumpMap: milaneseTex.bumpMap,
    bumpScale: 0.038,
  });
  milaneseGold.map = milaneseTex.map;

  const cavityMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#191526'),
    roughness: 0.54,
    metalness: 0.36,
    bumpMap: brushedBump,
    bumpScale: 0.01,
  });
  const steelGearMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#D5D2E0'),
    metalness: 0.94,
    roughness: 0.16,
  });
  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C4184E'),
    metalness: 0.1,
    roughness: 0.06,
    clearcoat: 1.0,
    envMapIntensity: 2.2,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F8FBFF'),
    metalness: 0,
    roughness: 0.03,
    transmission: isSoftwareGl ? 0 : 0.94,
    transparent: true,
    opacity: isSoftwareGl ? 0.12 : 1,
    ior: 1.76,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const watch = new THREE.Group();

  // Stepped lathed open-worked exhibition case (recessed floor at z = -0.045 exposing dark cavity)
  const caseProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.19),
    new THREE.Vector2(0.84, -0.19),
    new THREE.Vector2(0.95, -0.12),
    new THREE.Vector2(0.97, -0.02),
    new THREE.Vector2(0.92, 0.085),
    new THREE.Vector2(0.84, 0.105),
    new THREE.Vector2(0.82, -0.045),
    new THREE.Vector2(0.0, -0.045),
  ];
  const caseGeo = new THREE.LatheGeometry(caseProfile, 64);
  caseGeo.rotateX(Math.PI / 2);
  const caseMesh = new THREE.Mesh(caseGeo, brushedGold);
  caseMesh.castShadow = true;
  watch.add(caseMesh);

  const bezelGeo = new THREE.TorusGeometry(0.88, 0.048, 20, 64);
  const bezel = new THREE.Mesh(bezelGeo, polishedGold);
  bezel.position.z = 0.082;
  watch.add(bezel);

  // Dark ruthenium recessed mainplate contrasting crisply behind the open-worked brass & steel calibre
  const cavityGeo = new THREE.CircleGeometry(0.815, 48);
  const cavity = new THREE.Mesh(cavityGeo, cavityMat);
  cavity.position.z = -0.012;
  watch.add(cavity);

  const chapterGeo = new THREE.RingGeometry(0.68, 0.82, 64);
  const chapterMesh = new THREE.Mesh(chapterGeo, brushedGold);
  chapterMesh.position.z = 0.068;
  watch.add(chapterMesh);

  // 12 Faceted baton markers along chapter ring
  const batonGeo = createDauphineHandGeometry(0.095, 0.01, 0.018, 0.014);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const b = new THREE.Mesh(batonGeo, polishedGold);
    b.position.set(Math.sin(ang) * 0.75, Math.cos(ang) * 0.75, 0.072);
    b.rotation.z = -ang + Math.PI;
    watch.add(b);
  }

  // Exposed pierced spoked skeleton gears + steel arbors + crimson ruby bearings
  const gear1 = createGearMesh(0.27, 24, 0.02, steelGearMat, disposables);
  gear1.position.set(-0.24, 0.24, 0.012);
  const gear2 = createGearMesh(0.21, 20, 0.02, polishedGold, disposables);
  gear2.position.set(0.25, 0.16, 0.018);
  const gear3 = createGearMesh(0.18, 18, 0.02, steelGearMat, disposables);
  gear3.position.set(0.0, 0.0, 0.024);
  watch.add(gear1, gear2, gear3);

  // Exposed oscillating sprung balance wheel at 6 o'clock with rim inertia weights & hairspring
  const balanceGroup = new THREE.Group();
  balanceGroup.position.set(0, -0.34, 0.036);
  const balRimGeo = new THREE.TorusGeometry(0.22, 0.022, 14, 40);
  const balRim = new THREE.Mesh(balRimGeo, polishedGold);
  const balSpokeGeo = new THREE.BoxGeometry(0.42, 0.018, 0.012);
  const spokeA = new THREE.Mesh(balSpokeGeo, polishedGold);
  const spokeB = new THREE.Mesh(balSpokeGeo, polishedGold);
  spokeB.rotation.z = Math.PI / 2;
  const hairspringGeo = new THREE.TorusGeometry(0.11, 0.006, 8, 28);
  const hairspring = new THREE.Mesh(hairspringGeo, steelGearMat);
  const rubyJewelGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.028, 16);
  const ruby = new THREE.Mesh(rubyJewelGeo, rubyMat);
  ruby.rotation.x = Math.PI / 2;
  balanceGroup.add(balRim, spokeA, spokeB, hairspring, ruby);
  watch.add(balanceGroup);

  // Sculpted organic curved skeleton bridges + miniature steel bridge screws
  const upperArchShape = new THREE.Shape();
  upperArchShape.moveTo(-0.62, 0.22);
  upperArchShape.quadraticCurveTo(0, 0.44, 0.62, 0.22);
  upperArchShape.lineTo(0.56, 0.13);
  upperArchShape.quadraticCurveTo(0, 0.31, -0.56, 0.13);
  upperArchShape.closePath();

  const upperArchGeo = new THREE.ExtrudeGeometry(upperArchShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  const upperArch = new THREE.Mesh(upperArchGeo, brushedGold);
  upperArch.position.z = 0.044;
  watch.add(upperArch);

  // Center bridge arm & cantilevered balance cock leaving balance wheel completely clear
  const bridgeBarGeo = new RoundedBoxGeometry(0.085, 0.56, 0.022, 2, 0.008);
  const mainBridge = new THREE.Mesh(bridgeBarGeo, brushedGold);
  mainBridge.position.set(0, 0.36, 0.046);
  const cockArmGeo = new RoundedBoxGeometry(0.46, 0.056, 0.02, 2, 0.008);
  const cockArm = new THREE.Mesh(cockArmGeo, brushedGold);
  cockArm.position.set(-0.22, -0.34, 0.06);
  const cockCapGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.022, 20);
  const cockCap = new THREE.Mesh(cockCapGeo, polishedGold);
  cockCap.rotation.x = Math.PI / 2;
  cockCap.position.set(0, -0.34, 0.06);
  watch.add(mainBridge, cockArm, cockCap);

  // Miniature blued-steel / silver bridge screws & jewel chatons
  const screwGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.012, 12);
  for (const [sx, sy, sz] of [
    [-0.5, 0.21, 0.072],
    [0.5, 0.21, 0.072],
    [0, 0.56, 0.07],
    [-0.4, -0.34, 0.07],
  ] as [number, number, number][]) {
    const screw = new THREE.Mesh(screwGeo, steelGearMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(sx, sy, sz);
    watch.add(screw);
  }
  const chatonRuby1 = new THREE.Mesh(rubyJewelGeo, rubyMat);
  chatonRuby1.rotation.x = Math.PI / 2;
  chatonRuby1.position.set(-0.24, 0.24, 0.036);
  const chatonRuby2 = new THREE.Mesh(rubyJewelGeo, rubyMat);
  chatonRuby2.rotation.x = Math.PI / 2;
  chatonRuby2.position.set(0.25, 0.16, 0.042);
  watch.add(chatonRuby1, chatonRuby2);

  // Sculpted lugs + fluted crown
  const lugGeo = createSculptedLugGeometry(0.145, 0.34, 0.15);
  for (const [lx, ly, rz] of [
    [-0.44, 0.84, 0],
    [0.44, 0.84, 0],
    [-0.44, -0.84, Math.PI],
    [0.44, -0.84, Math.PI],
  ] as [number, number, number][]) {
    const lug = new THREE.Mesh(lugGeo, brushedGold);
    lug.position.set(lx, ly, -0.02);
    lug.rotation.z = rz;
    lug.castShadow = true;
    watch.add(lug);
  }
  const crown = createFlutedCrownGroup(0.098, 0.082, polishedGold, brushedGold, disposables);
  crown.position.set(1.01, 0, -0.025);
  watch.add(crown);

  // Live ticking faceted Dauphine hands
  const hands = createWatchHandsRig(polishedGold, steelGearMat, 0.96, disposables, true);
  hands.rig.position.z = 0.082;
  watch.add(hands.rig);

  // Sapphire crystal
  const glassGeo = new THREE.CylinderGeometry(0.83, 0.83, 0.018, 48);
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.rotation.x = Math.PI / 2;
  glass.position.z = 0.138;
  glass.renderOrder = 4;
  watch.add(glass);

  // Smooth continuous woven Milanese gold mesh bracelet
  const bracelet = createMetalWatchBracelet(
    milaneseGold,
    polishedGold,
    0.76,
    true,
    disposables,
  );
  watch.add(bracelet);

  // Rear caseback engraving plate
  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.72, 0.23, 0.045, 3, 0.016);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -0.2);
    engravingMesh.rotation.y = Math.PI;
    watch.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  watch.rotation.set(-0.22, 0.3, -0.04);
  watch.scale.setScalar(0.92);
  root.add(watch);

  disposables.push(
    brushedBump,
    milaneseTex.map,
    milaneseTex.bumpMap,
    polishedGold,
    brushedGold,
    milaneseGold,
    cavityMat,
    steelGearMat,
    rubyMat,
    glassMat,
    caseGeo,
    bezelGeo,
    cavityGeo,
    chapterGeo,
    batonGeo,
    balRimGeo,
    balSpokeGeo,
    hairspringGeo,
    rubyJewelGeo,
    upperArchGeo,
    bridgeBarGeo,
    cockArmGeo,
    cockCapGeo,
    screwGeo,
    lugGeo,
    glassGeo,
  );

  return {
    root,
    metalMaterials: [polishedGold, brushedGold, milaneseGold],
    crystalMaterials: [],
    engravingMesh,
    onTick: (now, elapsed) => {
      hands.updateTime(now);
      balanceGroup.rotation.z = Math.sin(elapsed * Math.PI * 3.4) * 0.72;
      gear1.rotation.z = elapsed * 0.28;
      gear2.rotation.z = -elapsed * 0.36;
      gear3.rotation.z = elapsed * 0.42;
    },
    disposables,
  };
}

/**
 * Shared sculpted 3D trigger lobster clasp assembly for chains and bracelets.
 */
function createLobsterClaspGroup(
  metalMat: THREE.Material,
  disposables: { dispose: () => void }[],
): THREE.Group {
  const clasp = new THREE.Group();

  const bodyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0, 0),
    new THREE.Vector3(-0.02, 0.085, 0),
    new THREE.Vector3(0.09, 0.065, 0),
    new THREE.Vector3(0.11, -0.025, 0),
    new THREE.Vector3(0.04, -0.065, 0),
  ]);
  const bodyGeo = new THREE.TubeGeometry(bodyCurve, 24, 0.026, 12, false);
  const body = new THREE.Mesh(bodyGeo, metalMat);

  const leverGeo = new RoundedBoxGeometry(0.048, 0.032, 0.022, 2, 0.006);
  const lever = new THREE.Mesh(leverGeo, metalMat);
  lever.position.set(-0.025, 0.098, 0);
  lever.rotation.z = -0.3;

  const swivelGeo = new THREE.TorusGeometry(0.038, 0.012, 10, 20);
  const swivel = new THREE.Mesh(swivelGeo, metalMat);
  swivel.position.set(-0.1, 0, 0);
  swivel.rotation.y = Math.PI / 2;

  clasp.add(body, lever, swivel);
  disposables.push(bodyGeo, leverGeo, swivelGeo);
  return clasp;
}

/**
 * ORV-11: Herringbone 18k Gold Chain
 * Continuous liquid-drape flat herringbone collar ribbon with etched diamond-cut V-chevron
 * facets, beveled rounded-flat profile, tapered trapezoid end-tabs, and rear lobster clasp.
 */
export function buildHerringboneChainAssembly(
  _isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const hbTex = createHerringboneTextures();
  const polishedGold = createMetalMaterial('#E8C476', 0.96, 0.14, {
    roughnessOffset: 0.05,
    anisotropy: 0.45,
    bumpMap: hbTex.bumpMap,
    bumpScale: 0.022,
  });
  polishedGold.map = hbTex.map;

  const claspGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
    anisotropy: 0,
  });

  // Smooth collarbone curve starting & ending cleanly at rear nape clasp gap (a = PI ± 0.16)
  const curvePts: THREE.Vector3[] = [];
  const startA = Math.PI + 0.16;
  const endA = Math.PI * 3 - 0.16;
  const countPts = 48;
  for (let i = 0; i <= countPts; i++) {
    const a = startA + (i / countPts) * (endA - startA);
    const x = Math.sin(a) * 1.12;
    const y = -Math.cos(a) * 0.96;
    const z = Math.cos(a) * 0.34;
    curvePts.push(new THREE.Vector3(x, y, z));
  }
  const neckCurve = new THREE.CatmullRomCurve3(curvePts, false);

  // Build watertight beveled-flat liquid herringbone ribbon BufferGeometry along neckCurve
  const segsU = 180;
  const segsV = 18;
  const halfW = 0.115;
  const halfTh = 0.022;
  const collarNormal = new THREE.Vector3(0, 0.33, 0.944).normalize();

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segsU; i++) {
    const t = i / segsU;
    const p = neckCurve.getPointAt(t);
    const tangent = neckCurve.getTangentAt(t).normalize();
    const radialOut = new THREE.Vector3().crossVectors(tangent, collarNormal).normalize();

    for (let j = 0; j <= segsV; j++) {
      const s = j / segsV;
      const phi = s * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const rx = Math.sign(cosP) * Math.pow(Math.abs(cosP), 0.52) * halfW;
      const rt = Math.sign(sinP) * Math.pow(Math.abs(sinP), 0.72) * halfTh;

      positions.push(
        p.x + radialOut.x * rx + collarNormal.x * rt,
        p.y + radialOut.y * rx + collarNormal.y * rt,
        p.z + radialOut.z * rx + collarNormal.z * rt,
      );
      const uCoord = phi <= Math.PI ? phi / Math.PI : 1 - (phi - Math.PI) / Math.PI;
      uvs.push(uCoord, t * 4.2);
    }
  }

  const rowLen = segsV + 1;
  for (let i = 0; i < segsU; i++) {
    for (let j = 0; j < segsV; j++) {
      const a = i * rowLen + j;
      const b = (i + 1) * rowLen + j;
      const c = (i + 1) * rowLen + (j + 1);
      const d = i * rowLen + (j + 1);
      indices.push(a, b, c, a, c, d);
    }
  }

  const ribbonGeo = new THREE.BufferGeometry();
  ribbonGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  ribbonGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  ribbonGeo.setIndex(indices);
  ribbonGeo.computeVertexNormals();

  const ribbonMesh = new THREE.Mesh(ribbonGeo, polishedGold);
  ribbonMesh.castShadow = true;
  root.add(ribbonMesh);

  // Tapered trapezoid end-tabs & trigger lobster clasp at nape (y ≈ +0.95, z ≈ -0.335)
  const capGeo = new RoundedBoxGeometry(0.16, 0.25, 0.056, 2, 0.012);
  const pLeft = neckCurve.getPointAt(0);
  const pRight = neckCurve.getPointAt(1);
  const leftEnd = new THREE.Mesh(capGeo, claspGold);
  leftEnd.position.copy(pLeft);
  leftEnd.rotation.set(-0.33, 0, -0.15);

  const rightEnd = new THREE.Mesh(capGeo, claspGold);
  rightEnd.position.copy(pRight);
  rightEnd.rotation.set(-0.33, 0, 0.15);

  const jumpGeo = new THREE.TorusGeometry(0.044, 0.013, 10, 20);
  const jump = new THREE.Mesh(jumpGeo, claspGold);
  jump.position.set(-0.09, 0.955, -0.338);

  const clasp = createLobsterClaspGroup(claspGold, disposables);
  clasp.position.set(0.03, 0.955, -0.338);
  root.add(leftEnd, rightEnd, jump, clasp);

  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.42, 0.12, 0.04, 3, 0.015);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0.96, -0.37);
    root.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  root.rotation.set(0.38, 0.2, 0);
  root.position.set(0, 0.04, 0);
  root.scale.setScalar(0.96);

  disposables.push(hbTex.map, hbTex.bumpMap, polishedGold, claspGold, ribbonGeo, capGeo, jumpGeo);

  return {
    root,
    metalMaterials: [polishedGold, claspGold],
    crystalMaterials: [],
    engravingMesh,
    disposables,
  };
}

/**
 * Helper to build one architectural bevel-edged 18k gold huggie hoop with micro-prong pavé channel.
 */
function buildSingleHuggieHoop(
  polishedGold: THREE.MeshPhysicalMaterial,
  crystalMat: THREE.MeshPhysicalMaterial,
  disposables: { dispose: () => void }[],
): THREE.Group {
  const hoop = new THREE.Group();

  // Architectural beveled flat-sided C-hoop arc with top ear-post opening centered at +Y (PI/2)
  const outerR = 0.65;
  const innerR = 0.42;
  const startA = Math.PI * 0.62;
  const endA = Math.PI * 2.38;
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, startA, endA, false);
  shape.absarc(0, 0, innerR, endA, startA, true);
  shape.closePath();

  const ringGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.026,
    bevelSegments: 3,
    curveSegments: 48,
  });
  ringGeo.translate(0, 0, -0.12);
  const ring = new THREE.Mesh(ringGeo, polishedGold);
  ring.castShadow = true;
  hoop.add(ring);

  // Curved snap ear-post bridging the top opening (+Y) cleanly
  const postCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.46, 0),
    new THREE.Vector3(0, 0.56, 0),
    new THREE.Vector3(0.22, 0.46, 0),
  ]);
  const postGeo = new THREE.TubeGeometry(postCurve, 20, 0.028, 12, false);
  const post = new THREE.Mesh(postGeo, polishedGold);
  hoop.add(post);

  // Lower barrel hinge joint seated cleanly at bottom solid spine (-Y)
  const hingeGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.28, 20);
  const hinge = new THREE.Mesh(hingeGeo, polishedGold);
  hinge.rotation.x = Math.PI / 2;
  hinge.position.set(0, -0.535, 0);
  hoop.add(hinge);

  // Channel-set brilliant pavé stones + flanking gold micro-prongs along front arc (+X)
  const gemGeo = createBrilliantGemGeometry(0.064, 0.028, 0.048, 14);
  const prongGeo = new THREE.SphereGeometry(0.024, 10, 10);
  const pavCount = 9;
  for (let i = 0; i < pavCount; i++) {
    const a = -0.82 + (i / (pavCount - 1)) * 1.64;
    const gx = Math.cos(a) * 0.665;
    const gy = Math.sin(a) * 0.665;
    const gem = new THREE.Mesh(gemGeo, crystalMat);
    gem.position.set(gx, gy, 0.0);
    gem.rotation.z = a - Math.PI / 2;
    hoop.add(gem);

    for (const pz of [-0.075, 0.075]) {
      const prong = new THREE.Mesh(prongGeo, polishedGold);
      prong.position.set(Math.cos(a) * 0.675, Math.sin(a) * 0.675, pz);
      hoop.add(prong);
    }
  }

  disposables.push(ringGeo, postGeo, hingeGeo, gemGeo, prongGeo);
  return hoop;
}

/**
 * ORV-12: Pavé Gold Huggie Hoops
 */
export function buildGoldHuggiesAssembly(isSoftwareGl: boolean): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
    anisotropy: 0,
  });
  const crystalMat = createCrystalMaterial(isSoftwareGl, true);

  const leftHoop = buildSingleHuggieHoop(polishedGold, crystalMat, disposables);
  leftHoop.position.set(-0.56, 0.06, 0.14);
  leftHoop.rotation.set(0.14, -0.62, -0.05);

  const rightHoop = buildSingleHuggieHoop(polishedGold, crystalMat, disposables);
  rightHoop.position.set(0.56, -0.06, -0.08);
  rightHoop.rotation.set(0.18, -0.92, 0.07);

  root.add(leftHoop, rightHoop);
  disposables.push(polishedGold, crystalMat);

  return {
    root,
    metalMaterials: [polishedGold],
    crystalMaterials: [crystalMat],
    coreMesh: leftHoop.children[3] as THREE.Mesh,
    disposables,
  };
}

/**
 * Generates an organic cathedral signet ring BufferGeometry whose slim comfort-fit shank
 * sweeps smoothly upward into wide flared shoulders supporting the signet bezel head.
 */
function createLoftedSignetBandGeometry(): THREE.BufferGeometry {
  const segsU = 112;
  const segsV = 36;
  const r0 = 0.83;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < segsU; i++) {
    const u = (i / segsU) * Math.PI * 2;
    // Periodic C2-smooth cathedral swell peaked at u = 0 (+Z) and tapering cleanly to shank at u = PI (-Z)
    const crown = Math.pow(0.5 + 0.5 * Math.cos(u), 2.2);

    const halfW = 0.135 + 0.24 * crown;
    const rOut = 0.11 + 0.135 * crown;
    const rIn = 0.11;

    const su = Math.sin(u);
    const cu = Math.cos(u);

    for (let j = 0; j < segsV; j++) {
      const phi = (j / segsV) * Math.PI * 2;
      const cv = Math.cos(phi);
      const sv = Math.sin(phi);

      const radialLocal = cv >= 0 ? Math.pow(cv, 0.78) * rOut : cv * rIn;
      const yLocal = Math.sign(sv) * Math.pow(Math.abs(sv), 0.72) * halfW;

      const rad = r0 + radialLocal;
      positions.push(su * rad, yLocal, cu * rad);
      uvs.push(i / segsU, j / segsV);
    }
  }

  for (let i = 0; i < segsU; i++) {
    const nextI = (i + 1) % segsU;
    for (let j = 0; j < segsV; j++) {
      const nextJ = (j + 1) % segsV;
      const a = i * segsV + j;
      const b = nextI * segsV + j;
      const c = nextI * segsV + nextJ;
      const d = i * segsV + nextJ;
      indices.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * ORV-13: Baguette Gold Signet Ring
 * Seamless cathedral-shoulder lofted 18k gold signet ring flowing organically into a
 * chamfered octagonal brushed table and recessed step-cut baguette diamond.
 */
export function buildGoldSignetAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const brushedBump = createBrushedMetalBumpTexture();
  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
    anisotropy: 0,
  });
  const brushedGold = createMetalMaterial('#D9B262', 0.96, 0.32, {
    roughnessOffset: 0.24,
    anisotropy: 0.6,
    bumpMap: brushedBump,
    bumpScale: 0.015,
  });
  const crystalMat = createCrystalMaterial(isSoftwareGl, true);

  const ring = new THREE.Group();

  // Organic cathedral-lofted shank flaring naturally into the signet crown
  const bandGeo = createLoftedSignetBandGeometry();
  const band = new THREE.Mesh(bandGeo, polishedGold);
  band.castShadow = true;
  ring.add(band);

  // Octagonal chamfered bezel head embedded cleanly into the flared cathedral crown (+Z)
  const octShape = new THREE.Shape();
  const octR = 0.375;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const ox = Math.cos(a) * octR;
    const oy = Math.sin(a) * octR * 0.92;
    if (i === 0) octShape.moveTo(ox, oy);
    else octShape.lineTo(ox, oy);
  }
  octShape.closePath();

  const tableGeo = new THREE.ExtrudeGeometry(octShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  const tableMesh = new THREE.Mesh(tableGeo, brushedGold);
  tableMesh.position.set(0, 0, 0.95);
  ring.add(tableMesh);

  // Recessed baguette bezel frame & flush step-cut emerald/baguette crystal
  const bagCollarGeo = new RoundedBoxGeometry(0.58, 0.26, 0.04, 2, 0.012);
  const bagCollar = new THREE.Mesh(bagCollarGeo, polishedGold);
  bagCollar.position.set(0, 0, 1.075);
  ring.add(bagCollar);

  const bagGeo = createStepCutGemGeometry(0.22, 0.048, 0.14, 0.06);
  bagGeo.scale(1.24, 1.0, 0.54);
  const bag = new THREE.Mesh(bagGeo, crystalMat);
  bag.rotation.x = Math.PI / 2;
  bag.position.set(0, 0, 1.095);
  ring.add(bag);

  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.4, 0.12, 0.036, 3, 0.014);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -0.94);
    engravingMesh.rotation.y = Math.PI;
    ring.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  ring.rotation.set(-0.56, 0.42, 0.12);
  root.add(ring);

  disposables.push(
    brushedBump,
    polishedGold,
    brushedGold,
    crystalMat,
    bandGeo,
    tableGeo,
    bagCollarGeo,
    bagGeo,
  );

  return {
    root,
    metalMaterials: [polishedGold, brushedGold],
    crystalMaterials: [crystalMat],
    coreMesh: bag,
    engravingMesh,
    disposables,
  };
}

/**
 * ORV-14: Twisted Rope Gold Bracelet
 * Authentic 4-strand French diamond-cut braided 18k gold rope chain around an ergonomic
 * wrist oval, capped with fluted end cones, soldered jump rings, and trigger lobster clasp.
 */
export function buildGoldRopeBraceletAssembly(
  _isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
    anisotropy: 0,
  });
  const satinGold = createMetalMaterial('#DCB565', 0.96, 0.2, {
    roughnessOffset: 0.12,
    anisotropy: 0,
  });

  const bracelet = new THREE.Group();

  const buildHelixStrand = (phase: number, mat: THREE.Material, radiusScale: number) => {
    const pts: THREE.Vector3[] = [];
    const total = 240;
    const twists = 32;
    const startA = 0.22;
    const endA = Math.PI * 2 - 0.22;
    for (let i = 0; i <= total; i++) {
      const t = i / total;
      const a = startA + t * (endA - startA);
      const rx = 1.08;
      const rz = 0.85;
      const bx = Math.cos(a) * rx;
      const bz = Math.sin(a) * rz;
      const rNormX = Math.cos(a);
      const rNormZ = Math.sin(a);
      const hAng = t * Math.PI * 2 * twists + phase;
      const orbitR = 0.046 * radiusScale;
      const offsetR = Math.cos(hAng) * orbitR;
      const offsetY = Math.sin(hAng) * orbitR;
      pts.push(new THREE.Vector3(bx + rNormX * offsetR, offsetY, bz + rNormZ * offsetR));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false);
    const geo = new THREE.TubeGeometry(curve, 240, 0.044, 14, false);
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  };

  bracelet.add(
    buildHelixStrand(0, polishedGold, 1.0),
    buildHelixStrand(Math.PI, polishedGold, 1.0),
    buildHelixStrand(Math.PI * 0.5, satinGold, 0.72),
    buildHelixStrand(Math.PI * 1.5, satinGold, 0.72),
  );

  // Tapered end cones aligned tangent to oval ends, soldered jump ring, and lobster clasp
  const endCapGeo = new THREE.CylinderGeometry(0.082, 0.054, 0.14, 24);
  for (const [zPos, rotY] of [
    [0.185, -0.22],
    [-0.185, 0.22],
  ] as [number, number][]) {
    const cap = new THREE.Mesh(endCapGeo, polishedGold);
    cap.position.set(1.055, 0, zPos);
    cap.rotation.set(Math.PI / 2, rotY, 0);
    bracelet.add(cap);
  }
  const jumpGeo = new THREE.TorusGeometry(0.05, 0.015, 12, 24);
  const jump = new THREE.Mesh(jumpGeo, polishedGold);
  jump.position.set(1.07, 0, -0.095);
  jump.rotation.y = Math.PI / 2;
  bracelet.add(jump);

  const clasp = createLobsterClaspGroup(polishedGold, disposables);
  clasp.position.set(1.07, 0, 0.025);
  clasp.rotation.y = Math.PI / 2;
  bracelet.add(clasp);

  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.4, 0.12, 0.036, 3, 0.014);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(-1.14, 0, 0);
    engravingMesh.rotation.y = -Math.PI / 2;
    bracelet.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  bracelet.rotation.set(0.52, -0.58, 0.16);
  bracelet.scale.setScalar(0.95);
  root.add(bracelet);

  disposables.push(polishedGold, satinGold, endCapGeo, jumpGeo);

  return {
    root,
    metalMaterials: [polishedGold, satinGold],
    crystalMaterials: [],
    engravingMesh,
    disposables,
  };
}

/**
 * ORV-15: Solitaire Medallion Pendant
 * Antique hammered & sunburst coin medallion with 48 instanced milgrain perimeter beads,
 * sculpted 8-point faceted compass star relief, 4-prong center diamond, fluted bail, and cable chain.
 */
export function buildGoldMedallionAssembly(
  isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const reliefBump = createMedallionReliefBumpTexture();
  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
  });
  const coinGold = createMetalMaterial('#D9B262', 0.96, 0.32, {
    roughnessOffset: 0.24,
    bumpMap: reliefBump,
    bumpScale: 0.026,
  });
  const crystalMat = createCrystalMaterial(isSoftwareGl, true);

  // Coin medallion disc with engraved sunburst & hammered relief
  const coinGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.075, 64);
  const coin = new THREE.Mesh(coinGeo, coinGold);
  coin.rotation.x = Math.PI / 2;
  coin.castShadow = true;
  root.add(coin);

  // Stepped polished bezel rim + 48 instanced milgrain beads around perimeter
  const coinRimGeo = new THREE.TorusGeometry(0.55, 0.046, 18, 64);
  const coinRim = new THREE.Mesh(coinRimGeo, polishedGold);
  coinRim.position.z = 0.018;
  root.add(coinRim);

  const beadGeo = new THREE.SphereGeometry(0.018, 10, 10);
  const beadCount = 48;
  const milgrain = new THREE.InstancedMesh(beadGeo, polishedGold, beadCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < beadCount; i++) {
    const a = (i / beadCount) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.485, Math.sin(a) * 0.485, 0.038);
    dummy.updateMatrix();
    milgrain.setMatrixAt(i, dummy.matrix);
  }
  milgrain.instanceMatrix.needsUpdate = true;
  milgrain.computeBoundingSphere();
  root.add(milgrain);

  // 8-point sculpted North Star compass relief + 4-prong center diamond setting
  const starGeo = new THREE.OctahedronGeometry(0.27, 0);
  starGeo.scale(0.26, 1.0, 0.14);
  for (let i = 0; i < 4; i++) {
    const ray = new THREE.Mesh(starGeo, polishedGold);
    ray.rotation.z = (i * Math.PI) / 4;
    ray.position.z = 0.042;
    if (i % 2 === 1) ray.scale.setScalar(0.68);
    root.add(ray);
  }

  const colletGeo = new THREE.TorusGeometry(0.095, 0.016, 12, 28);
  const collet = new THREE.Mesh(colletGeo, polishedGold);
  collet.position.z = 0.058;
  root.add(collet);

  const gemGeo = createBrilliantGemGeometry(0.09, 0.034, 0.065, 16);
  const gem = new THREE.Mesh(gemGeo, crystalMat);
  gem.rotation.x = Math.PI / 2;
  gem.position.z = 0.058;
  root.add(gem);

  // Fluted oval pendant bail & jump ring
  const bailGeo = new THREE.TorusGeometry(0.135, 0.036, 16, 36);
  bailGeo.scale(0.76, 1.18, 1);
  const bail = new THREE.Mesh(bailGeo, polishedGold);
  bail.position.set(0, 0.69, 0);
  bail.rotation.y = Math.PI / 2;
  root.add(bail);

  // Draped gold cable chain
  const chainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.04, 0.81, 0.0),
    new THREE.Vector3(-0.46, 1.24, -0.08),
    new THREE.Vector3(-0.82, 1.52, -0.2),
    new THREE.Vector3(-0.44, 1.66, -0.32),
    new THREE.Vector3(0.0, 1.68, -0.36),
    new THREE.Vector3(0.44, 1.66, -0.32),
    new THREE.Vector3(0.82, 1.52, -0.2),
    new THREE.Vector3(0.46, 1.24, -0.08),
    new THREE.Vector3(0.04, 0.81, 0.0),
  ]);
  const fineLinkGeo = new THREE.TorusGeometry(0.044, 0.015, 10, 18);
  fineLinkGeo.scale(0.76, 1.25, 1);
  const chainMesh = buildChainInstancedMesh(chainCurve, 74, fineLinkGeo, polishedGold, true);
  root.add(chainMesh);

  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.44, 0.13, 0.03, 3, 0.012);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -0.042);
    engravingMesh.rotation.y = Math.PI;
    root.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  root.position.y = -0.38;
  root.scale.setScalar(0.95);

  disposables.push(
    reliefBump,
    polishedGold,
    coinGold,
    crystalMat,
    coinGeo,
    coinRimGeo,
    beadGeo,
    starGeo,
    colletGeo,
    gemGeo,
    bailGeo,
    fineLinkGeo,
  );

  return {
    root,
    metalMaterials: [polishedGold, coinGold],
    crystalMaterials: [crystalMat],
    coreMesh: gem,
    engravingMesh,
    disposables,
  };
}

/**
 * Generates a single watertight continuous parametric pleated croissant dome ring BufferGeometry.
 * Seamless closed inner comfort-fit bore with organic diagonal croissant folds swelling across the top arch.
 */
function createParametricCroissantRingGeometry(): THREE.BufferGeometry {
  const segsU = 160;
  const segsV = 44;
  const r0 = 0.83;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i < segsU; i++) {
    const u = (i / segsU) * Math.PI * 2;
    // Periodic C2-smooth dome envelope peaked at u = 0 (+Z) and smoothly flush at shank u = PI (-Z)
    const domeMask = Math.pow(0.5 + 0.5 * Math.cos(u), 1.9);

    const halfW = 0.12 + 0.275 * domeMask;
    const rOutBase = 0.105 + 0.145 * domeMask;
    const rIn = 0.105;

    const su = Math.sin(u);
    const cu = Math.cos(u);

    for (let j = 0; j < segsV; j++) {
      const phi = (j / segsV) * Math.PI * 2;
      const cv = Math.cos(phi);
      const sv = Math.sin(phi);

      const outerMask = Math.pow(Math.max(0, cv), 0.72) * domeMask;
      // Integer harmonic V-pinched diagonal crescent ribs wrap 360 deg with crisp sculpted folds
      const phase = 6 * u + 0.72 * sv;
      const rib = Math.pow(Math.abs(Math.sin(phase)), 0.54);

      const rOut = rOutBase + rib * 0.15 * outerMask;
      const radialLocal = cv >= 0 ? Math.pow(cv, 0.88) * rOut : cv * rIn;
      const yLocal = Math.sign(sv) * Math.pow(Math.abs(sv), 0.82) * (halfW + rib * 0.032 * outerMask);

      const rad = r0 + radialLocal;
      positions.push(su * rad, yLocal, cu * rad);
      uvs.push(i / segsU, j / segsV);
    }
  }

  for (let i = 0; i < segsU; i++) {
    const nextI = (i + 1) % segsU;
    for (let j = 0; j < segsV; j++) {
      const nextJ = (j + 1) % segsV;
      const a = i * segsV + j;
      const b = nextI * segsV + j;
      const c = nextI * segsV + nextJ;
      const d = i * segsV + nextJ;
      indices.push(a, b, c, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * ORV-16: Sculpted Croissant Gold Ring
 * Seamless watertight sculpted crescent dome ring with continuous diagonal croissant pleats.
 */
export function buildGoldCroissantAssembly(
  _isSoftwareGl: boolean,
  includeEngravingPlate = true,
): ProceduralAssembly {
  const root = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const polishedGold = createMetalMaterial('#E8C476', 1.0, 0.08, {
    roughnessOffset: 0,
    anisotropy: 0,
  });

  const ring = new THREE.Group();
  const ringGeo = createParametricCroissantRingGeometry();
  const ringMesh = new THREE.Mesh(ringGeo, polishedGold);
  ringMesh.castShadow = true;
  ring.add(ringMesh);

  let engravingMesh: THREE.Mesh | undefined;
  if (includeEngravingPlate) {
    const plateGeo = new RoundedBoxGeometry(0.38, 0.11, 0.036, 3, 0.012);
    const plateMat = createMetalMaterial('#DFDCE8', 0.54, 0.35, {
      roughnessOffset: 0.24,
      envMapIntensity: 1.0,
    });
    engravingMesh = new THREE.Mesh(plateGeo, plateMat);
    engravingMesh.position.set(0, 0, -0.94);
    engravingMesh.rotation.y = Math.PI;
    ring.add(engravingMesh);
    disposables.push(plateGeo, plateMat);
  }

  ring.rotation.set(-0.56, 0.44, 0.12);
  root.add(ring);

  disposables.push(polishedGold, ringGeo);

  return {
    root,
    metalMaterials: [polishedGold],
    crystalMaterials: [],
    engravingMesh,
    disposables,
  };
}

export function buildGeometryForPreset(
  preset: GeometryPreset,
  isSoftwareGl: boolean,
): ProceduralAssembly {
  switch (preset) {
    case 'carabiner-chain':
      return buildCarabinerAssembly(isSoftwareGl, true, true);
    case 'crystal-cube':
      return buildCrystalCubeAssembly(isSoftwareGl, true, true);
    case 'orbit-ring':
      return buildOrbitRingAssembly(isSoftwareGl, true);
    case 'facet-stud':
      return buildFacetStudAssembly(isSoftwareGl);
    case 'brushed-cuff':
      return buildBrushedCuffAssembly(isSoftwareGl, true);
    case 'chain-ring-set':
      return buildChainRingSetAssembly(isSoftwareGl, true);
    case 'watch-dress':
      return buildDressWatchAssembly(isSoftwareGl, true);
    case 'watch-chrono':
      return buildChronoWatchAssembly(isSoftwareGl, true);
    case 'watch-tank':
      return buildTankWatchAssembly(isSoftwareGl, true);
    case 'watch-skeleton':
      return buildSkeletonWatchAssembly(isSoftwareGl, true);
    case 'gold-herringbone':
      return buildHerringboneChainAssembly(isSoftwareGl, true);
    case 'gold-huggies':
      return buildGoldHuggiesAssembly(isSoftwareGl);
    case 'gold-signet':
      return buildGoldSignetAssembly(isSoftwareGl, true);
    case 'gold-rope-bracelet':
      return buildGoldRopeBraceletAssembly(isSoftwareGl, true);
    case 'gold-medallion':
      return buildGoldMedallionAssembly(isSoftwareGl, true);
    case 'gold-croissant-ring':
      return buildGoldCroissantAssembly(isSoftwareGl, true);
  }
}
