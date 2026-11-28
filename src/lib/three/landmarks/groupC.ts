import * as THREE from "three";
import {
  applyNightMaterials,
  createDioramaPlinth,
  createMiniTree,
  createStoneTexture,
  createWindowGridTexture,
  disposeGroup,
  type BuiltLandmark,
  type NightMatEntry,
} from "@/lib/three/materials";
import { mountNormalizedGlb } from "@/lib/three/glbHelper";

/**
 * 09 — GREAT WALL OF CHINA (Northern China)
 * Upgraded Procedural: continuous sculpted mountain ridge, slope-pitched battlements, upturned jade Ming watchtower eaves.
 */
export function buildGreatWall(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x3b7a4f,
    rimColor: 0x4f1c1a,
  });
  group.add(plinth);

  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x458056,
    roughness: 0.9,
    flatShading: true,
  });
  const ridgeA = new THREE.Mesh(new THREE.SphereGeometry(0.72, 12, 8), hillMat);
  ridgeA.scale.set(1.15, 0.42, 0.88);
  ridgeA.position.set(-0.34, 0.06, -0.06);
  group.add(ridgeA);
  const ridgeB = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), hillMat);
  ridgeB.scale.set(1.1, 0.46, 0.88);
  ridgeB.position.set(0.32, 0.08, 0.04);
  group.add(ridgeB);

  const stoneTex = createStoneTexture("#C9C3B8", "rgba(75,70,65,0.34)", 14);
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xd7d1c6,
    map: stoneTex,
    roughness: 0.85,
  });

  const getPos = (t: number) => {
    const x = -0.9 + t * 1.8;
    const z = Math.sin(t * Math.PI * 1.65) * 0.36;
    const y = 0.22 + Math.sin(t * Math.PI) * 0.38 + Math.cos(t * Math.PI * 2.0) * 0.05;
    return new THREE.Vector3(x, y, z);
  };

  // Pitch wall segments cleanly along the 3D ridge tangent (no awkward stair-stepping)
  const segCount = 16;
  for (let i = 0; i < segCount; i++) {
    const p0 = getPos(i / segCount);
    const p1 = getPos((i + 1) / segCount);
    const pm = new THREE.Vector3().addVectors(p0, p1).multiplyScalar(0.5);
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = dir.length() + 0.045;
    const yaw = Math.atan2(dir.x, dir.z);
    const horiz = Math.hypot(dir.x, dir.z);
    const pitch = -Math.atan2(dir.y, Math.max(horiz, 0.001));

    const segGroup = new THREE.Group();
    segGroup.position.copy(pm);
    segGroup.rotation.order = "YXZ";
    segGroup.rotation.y = yaw;
    segGroup.rotation.x = pitch;

    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, len), wallMat);
    wall.position.y = -0.02;
    wall.castShadow = true;
    segGroup.add(wall);

    for (const side of [-0.062, 0.062]) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.055, len * 0.56), wallMat);
      merlon.position.set(side, 0.145, 0);
      segGroup.add(merlon);
    }
    group.add(segGroup);
  }

  // Grand Ming Watchtower with flared upturned jade roofs
  const towerBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), wallMat);
  towerBase.position.set(0.06, 0.72, 0.04);
  towerBase.castShadow = true;
  group.add(towerBase);

  const redHallMat = new THREE.MeshStandardMaterial({ color: 0xc93129, roughness: 0.55 });
  const jadeRoofMat = new THREE.MeshStandardMaterial({
    color: 0x1d756c,
    roughness: 0.4,
    metalness: 0.16,
  });

  const pavilion = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.18, 0.27), redHallMat);
  pavilion.position.set(0.06, 0.98, 0.04);
  group.add(pavilion);

  // Concave flared Chinese pagoda roof via LatheGeometry (4-sided)
  const makeFlaredRoof = (baseW: number, h: number) => {
    const pts = [
      new THREE.Vector2(baseW * 1.12, 0),
      new THREE.Vector2(baseW * 0.85, h * 0.25),
      new THREE.Vector2(baseW * 0.46, h * 0.62),
      new THREE.Vector2(0.01, h),
    ];
    const geo = new THREE.LatheGeometry(pts, 4);
    geo.rotateY(Math.PI / 4);
    return new THREE.Mesh(geo, jadeRoofMat);
  };

  const roof1 = makeFlaredRoof(0.25, 0.13);
  roof1.position.set(0.06, 1.07, 0.04);
  group.add(roof1);

  const roof2 = makeFlaredRoof(0.17, 0.12);
  roof2.position.set(0.06, 1.19, 0.04);
  group.add(roof2);

  const fireMat = new THREE.MeshStandardMaterial({
    color: 0xffa62b,
    emissive: new THREE.Color(0xff5500),
    emissiveIntensity: 0.2,
  });
  nightMats.push({
    material: fireMat,
    dayIntensity: 0.2,
    sunsetIntensity: 1.0,
    nightIntensity: 2.5,
  });
  const beaconFire = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), fireMat);
  beaconFire.position.set(0.06, 1.33, 0.04);
  group.add(beaconFire);

  for (const [x, y, z] of [
    [-0.68, 0.1, 0.54],
    [0.72, 0.08, -0.46],
    [-0.12, 0.12, 0.72],
    [0.18, 0.1, -0.68],
  ]) {
    const t = createMiniTree("cypress", 0.75);
    t.position.set(x, y, z);
    group.add(t);
  }

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: (elapsed, mode) => {
      const s = 0.88 + 0.18 * Math.sin(elapsed * 8.4);
      beaconFire.scale.setScalar(mode === "day" ? 0.5 : s);
    },
    dispose: () => disposeGroup(group),
  };
}

/**
 * 10 — MOAI STATUES (Easter Island / Rapa Nui, Chile)
 * HYBRID: Authentic volcanic-tuff Draco+WebP `moai.glb` (3k tris!) mounted on our basalt Ahu platform + red scoria Pukao topknot.
 */
export function buildMoai(): BuiltLandmark {
  const group = new THREE.Group();

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x739c58,
    rimColor: 0x0f5675,
  });
  group.add(plinth);

  const ahuMat = new THREE.MeshStandardMaterial({
    color: 0x5c6469,
    roughness: 0.92,
    flatShading: true,
  });
  const ahu = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.22, 0.78), ahuMat);
  ahu.position.set(0, 0.12, -0.05);
  ahu.castShadow = true;
  ahu.receiveShadow = true;
  group.add(ahu);

  // Coastal basalt stepping stones around Ahu
  for (const [x, z, r] of [
    [-0.78, 0.42, 0.14],
    [0.76, 0.44, 0.13],
    [0.12, 0.62, 0.12],
    [-0.36, 0.58, 0.1],
  ]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), ahuMat);
    rock.scale.set(1.2, 0.5, 1.0);
    rock.position.set(x, 0.05, z);
    group.add(rock);
  }

  // Hero sculpted volcanic-tuff Moai + red scoria Pukao crown
  const mountedHero = mountNormalizedGlb({
    url: "/models/moai.glb",
    parent: group,
    targetHeight: 1.32,
    baseY: 0.22,
    roughnessFloor: 0.85,
  });

  const scoriaMat = new THREE.MeshStandardMaterial({ color: 0xa64433, roughness: 0.84 });
  const pukao = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.18, 16), scoriaMat);
  pukao.position.set(0, 1.51, -0.05);
  pukao.rotation.x = -0.08;
  pukao.castShadow = true;
  group.add(pukao);

  // Two smaller flanking companion Moai along the Ahu platform
  const mountedLeft = mountNormalizedGlb({
    url: "/models/moai.glb",
    parent: group,
    targetHeight: 0.84,
    baseY: 0.22,
    offsetX: -0.52,
    offsetZ: -0.1,
    rotationY: 0.16,
    roughnessFloor: 0.85,
  });
  const mountedRight = mountNormalizedGlb({
    url: "/models/moai.glb",
    parent: group,
    targetHeight: 0.9,
    baseY: 0.22,
    offsetX: 0.52,
    offsetZ: -0.1,
    rotationY: -0.16,
    roughnessFloor: 0.85,
  });

  return {
    group,
    setLighting: () => {},
    update: () => {},
    dispose: () => {
      mountedHero.cancel();
      mountedLeft.cancel();
      mountedRight.cancel();
      disposeGroup(group);
    },
  };
}

/**
 * 11 — SYDNEY OPERA HOUSE (Sydney, Australia)
 * Upgraded Procedural: solid sculpted thick-walled curved ceramic sail vaults resting firmly on Bennelong Point podium + recessed amber glass mouths!
 */
export function buildSydneyOperaHouse(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth, waterMesh } = createDioramaPlinth({
    topColor: 0x1979a9,
    rimColor: 0x0c345e,
    isWater: true,
  });
  group.add(plinth);

  const podiumMat = new THREE.MeshStandardMaterial({ color: 0xc8b29b, roughness: 0.8 });
  const podiumStepMat = new THREE.MeshStandardMaterial({ color: 0xb39a80, roughness: 0.84 });

  const podium = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.18, 1.12), podiumMat);
  podium.position.set(0, 0.11, 0);
  podium.castShadow = true;
  podium.receiveShadow = true;
  group.add(podium);

  // Stepped Harbour Monumental Forecourt Stairs
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.04, 0.26 - s * 0.06),
      podiumStepMat
    );
    step.position.set(-0.2, 0.04 + s * 0.04, 0.62 - s * 0.03);
    group.add(step);
  }

  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f1,
    roughness: 0.24,
    metalness: 0.06,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x261f1a,
    emissive: new THREE.Color(0xffb44c),
    emissiveIntensity: 0.14,
    roughness: 0.22,
    metalness: 0.45,
  });
  nightMats.push({
    material: glassMat,
    dayIntensity: 0.14,
    sunsetIntensity: 0.95,
    nightIntensity: 2.2,
  });

  const buildSolidSail = (width: number, height: number, depth: number, lean: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(-width * 0.48, 0);
    shape.quadraticCurveTo(-width * 0.32, height * 0.72, width * lean, height);
    shape.quadraticCurveTo(width * 0.42, height * 0.56, width * 0.46, 0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 16,
    });
    geo.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geo, shellMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const addVaultHall = (cx: number, cz: number, scale: number, dirX = 1) => {
    const hall = new THREE.Group();
    const sails = [
      { x: -0.34 * dirX, w: 0.34, h: 0.46, d: 0.32, lean: 0.28 * dirX },
      { x: -0.1 * dirX, w: 0.44, h: 0.64, d: 0.38, lean: 0.26 * dirX },
      { x: 0.16 * dirX, w: 0.5, h: 0.8, d: 0.42, lean: 0.24 * dirX },
      { x: 0.38 * dirX, w: 0.34, h: 0.48, d: 0.34, lean: -0.22 * dirX },
    ];
    for (const s of sails) {
      const sail = buildSolidSail(s.w, s.h, s.d, s.lean);
      sail.position.x = s.x;
      hall.add(sail);
    }

    // Contrasting dark-amber arched glass mouths visible on both the side & front of each shell vault
    const mouthFront = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 4), glassMat);
    mouthFront.position.set(0.26 * dirX, 0.18, 0.12);
    mouthFront.scale.set(0.85, 1.0, 0.9);
    hall.add(mouthFront);

    const mouthMid = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 4), glassMat);
    mouthMid.position.set(-0.02 * dirX, 0.15, 0.11);
    hall.add(mouthMid);

    hall.position.set(cx, 0.19, cz);
    hall.scale.setScalar(scale);
    group.add(hall);
  };

  // Concert Hall (rear-right), Joan Sutherland Theatre (front-left), Bennelong Pavilion (front-right)
  addVaultHall(0.06, -0.2, 1.04, 1);
  addVaultHall(-0.18, 0.24, 0.84, 1);
  addVaultHall(0.54, 0.26, 0.52, -1);

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: (elapsed) => {
      if (waterMesh) {
        waterMesh.position.y = 0.01 + Math.sin(elapsed * 2.0) * 0.005;
      }
    },
    dispose: () => disposeGroup(group),
  };
}

/**
 * 12 — PETRONAS TWIN TOWERS (Kuala Lumpur, Malaysia)
 * Upgraded Procedural: zero Z-fighting 8-point Rub el Hizb star towers, cylindrical corner lobes, PMREM gleaming steel & Skybridge.
 */
export function buildPetronasTowers(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x5f8f5c,
    rimColor: 0x101c5e,
  });
  group.add(plinth);

  const winTex = createWindowGridTexture("#95BCD9", "#EEF8FF", 12, 24);
  const facadeMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2fc,
    map: winTex.map,
    emissive: new THREE.Color(0xcceeff),
    emissiveMap: winTex.emissiveMap,
    emissiveIntensity: 0.1,
    roughness: 0.2,
    metalness: 0.68,
  });
  nightMats.push({
    material: facadeMat,
    dayIntensity: 0.1,
    sunsetIntensity: 0.55,
    nightIntensity: 1.55,
  });

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xeef3f7,
    roughness: 0.2,
    metalness: 0.85,
  });

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0x88d8ff),
    emissiveIntensity: 0.6,
  });

  const buildTower = (xOffset: number) => {
    const tower = new THREE.Group();
    const tiers = [
      { y: 0.48, h: 0.96, r: 0.23 },
      { y: 1.13, h: 0.34, r: 0.19 },
      { y: 1.42, h: 0.24, r: 0.155 },
      { y: 1.65, h: 0.21, r: 0.118 },
      { y: 1.84, h: 0.17, r: 0.082 },
    ];

    for (const t of tiers) {
      // Slight scale offset (0.996) eliminates coplanar Z-fighting cleanly
      const sq1 = new THREE.Mesh(new THREE.BoxGeometry(t.r * 1.46, t.h, t.r * 1.46), facadeMat);
      sq1.position.y = t.y;
      sq1.castShadow = true;
      tower.add(sq1);

      const sq2 = new THREE.Mesh(
        new THREE.BoxGeometry(t.r * 1.454, t.h * 0.996, t.r * 1.454),
        facadeMat
      );
      sq2.position.y = t.y;
      sq2.rotation.y = Math.PI / 4;
      sq2.castShadow = true;
      tower.add(sq2);

      // Authentic Rub el Hizb semicircular corner lobes
      const lobeGeo = new THREE.CylinderGeometry(t.r * 0.28, t.r * 0.28, t.h * 0.992, 10);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + Math.PI / 4;
        const lobe = new THREE.Mesh(lobeGeo, facadeMat);
        lobe.position.set(Math.cos(a) * t.r * 0.84, t.y, Math.sin(a) * t.r * 0.84);
        tower.add(lobe);
      }

      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(t.r * 1.08, t.r * 1.08, 0.022, 16),
        steelMat
      );
      ring.position.y = t.y + t.h / 2;
      tower.add(ring);
    }

    const pinnacle = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.34, 12), steelMat);
    pinnacle.position.y = 2.09;
    tower.add(pinnacle);

    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, 0.16, 8), steelMat);
    needle.position.y = 2.3;
    tower.add(needle);

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), beaconMat);
    orb.position.y = 2.4;
    tower.add(orb);

    tower.position.set(xOffset, 0.02, 0);
    group.add(tower);
  };

  buildTower(-0.42);
  buildTower(0.42);

  // Iconic Double-Decker Skybridge + Diagonal V-Struts
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.11), steelMat);
  bridge.position.set(0, 1.0, 0);
  bridge.castShadow = true;
  group.add(bridge);

  for (const dir of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 6), steelMat);
    leg.position.set(dir * 0.14, 0.8, 0);
    leg.rotation.z = dir * 0.56;
    group.add(leg);
  }

  const fountain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.025, 24),
    new THREE.MeshStandardMaterial({ color: 0x38a3c7, roughness: 0.14, metalness: 0.32 })
  );
  fountain.position.set(0, 0.03, 0.64);
  group.add(fountain);

  for (const [x, z] of [
    [-0.86, 0.46],
    [0.86, 0.46],
    [-0.86, -0.46],
    [0.86, -0.46],
  ]) {
    const tree = createMiniTree("round", 0.78);
    tree.position.set(x, 0.02, z);
    group.add(tree);
  }

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: (elapsed, mode) => {
      const pulse = 0.6 + 0.4 * Math.sin(elapsed * 3.2);
      beaconMat.emissiveIntensity = mode === "night" ? 1.0 + pulse * 1.8 : 0.3 + pulse * 0.4;
    },
    dispose: () => disposeGroup(group),
  };
}
