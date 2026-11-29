import * as THREE from "three";
import type { LightingMode } from "@/types/worldtour";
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
 * HYBRID: Authentic Draco+WebP `great-wall.glb` mounted cleanly on a sculpted misty mountain-ridge diorama plinth with outer cypress pines & warm golden night beacon glow.
 */
export function buildGreatWall(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  let currentMode: LightingMode = "day";

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x4b7444,
    rimColor: 0x4f1c1a,
    radius: 1.32,
  });
  group.add(plinth);

  // Sculpted terraced mountain-ridge base plateau that seamlessly hugs the GLB terrain rim
  const slopeMat = new THREE.MeshStandardMaterial({
    color: 0x4e7346,
    roughness: 0.9,
    flatShading: true,
  });
  const cliffRockMat = new THREE.MeshStandardMaterial({
    color: 0x5c635d,
    roughness: 0.92,
    flatShading: true,
  });

  // Tapered mountain terrace platform (4-sided chamfered slope matching the 1.66 x 1.70 GLB footprint)
  const ridgeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.19, 1.26, 0.14, 4),
    slopeMat
  );
  ridgeBase.rotation.y = Math.PI / 4;
  ridgeBase.position.set(0, 0.08, 0);
  ridgeBase.receiveShadow = true;
  ridgeBase.castShadow = true;
  group.add(ridgeBase);

  // Rocky cliff foothills tucked strictly along the outer slopes (|x| or |z| > 0.88, zero wall collision)
  for (const [rx, rz, rr, ry] of [
    [-0.94, 0.12, 0.16, 0.07],
    [-0.9, -0.34, 0.14, 0.06],
    [0.95, -0.1, 0.15, 0.07],
    [0.9, 0.36, 0.13, 0.06],
    [0.14, 0.96, 0.15, 0.06],
    [-0.28, 0.94, 0.13, 0.05],
    [-0.12, -0.96, 0.15, 0.06],
  ]) {
    const crag = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), cliffRockMat);
    crag.scale.set(1.25, 0.52, 1.05);
    crag.position.set(rx, ry, rz);
    crag.rotation.y = rx * 1.9 + rz;
    crag.receiveShadow = true;
    group.add(crag);
  }

  // Mount cleaned Great Wall 3D model (wall sweeps front-right; baseY slightly sunk into plateau rim)
  const mounted = mountNormalizedGlb({
    url: "/models/great-wall.glb",
    parent: group,
    targetMaxDim: 1.7,
    baseY: 0.115,
    rotationY: 0,
    roughnessFloor: 0.84,
    onMeshLoaded: (root) => {
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (mat instanceof THREE.MeshStandardMaterial && mat.name === "wallbrick") {
            mat.emissive = new THREE.Color(0xffb156);
            nightMats.push({
              material: mat,
              dayIntensity: 0.0,
              sunsetIntensity: 0.08,
              nightIntensity: 0.24,
            });
          }
        }
      });
      applyNightMaterials(nightMats, currentMode);
    },
  });

  // Clustered highland cypress/pine trees placed STRICTLY outside the GLB tile footprint (zero collisions)
  for (const [x, z, s] of [
    [-0.98, -0.18, 0.68],
    [-0.95, 0.28, 0.6],
    [0.98, 0.16, 0.66],
    [0.95, -0.28, 0.58],
    [-0.22, 0.98, 0.62],
    [0.28, 0.96, 0.56],
    [0.18, -0.98, 0.64],
    [-0.3, -0.95, 0.56],
  ]) {
    const t = createMiniTree("cypress", s);
    t.position.set(x, 0.02, z);
    group.add(t);
  }

  // Warm golden Ming lantern & beacon uplight hovering subtly over the ridge at sunset/night (no colliding blocks)
  const ridgeLight = new THREE.PointLight(0xffb554, 0.0, 3.4, 1.4);
  ridgeLight.position.set(0.14, 0.82, 0.16);
  group.add(ridgeLight);

  const rimWarmLight = new THREE.PointLight(0xff9b3d, 0.0, 2.8, 1.5);
  rimWarmLight.position.set(-0.35, 0.72, -0.25);
  group.add(rimWarmLight);

  return {
    group,
    setLighting: (mode) => {
      currentMode = mode;
      applyNightMaterials(nightMats, mode);
      ridgeLight.intensity = mode === "night" ? 2.4 : mode === "sunset" ? 1.1 : 0.0;
      rimWarmLight.intensity = mode === "night" ? 1.5 : mode === "sunset" ? 0.6 : 0.0;
    },
    update: (elapsed, mode) => {
      if (mode === "night") {
        ridgeLight.intensity = 2.25 + 0.25 * Math.sin(elapsed * 2.6);
      }
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}

/**
 * 10 — MOAI STATUES (Easter Island / Rapa Nui, Chile)
 * HYBRID: Authentic volcanic-tuff Draco+WebP `moai.glb` (3k tris!) mounted cleanly on a stepped basalt Ahu ceremonial platform with coastal boulders & tussock grass.
 */
export function buildMoai(): BuiltLandmark {
  const group = new THREE.Group();

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x6f9653,
    rimColor: 0x0f5675,
  });
  group.add(plinth);

  const ahuStoneTex = createStoneTexture("#666D72", "rgba(32,37,42,0.45)", 8);
  const ahuMat = new THREE.MeshStandardMaterial({
    color: 0x676f74,
    map: ahuStoneTex,
    roughness: 0.92,
  });
  const basaltRockMat = new THREE.MeshStandardMaterial({
    color: 0x565d63,
    roughness: 0.94,
    flatShading: true,
  });
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x527a3e,
    roughness: 0.9,
    flatShading: true,
  });

  // Stepped basalt Ahu ceremonial platform (lower apron + upper fitted masonry altar)
  const ahuApron = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.92), basaltRockMat);
  ahuApron.position.set(0, 0.05, -0.05);
  ahuApron.castShadow = true;
  ahuApron.receiveShadow = true;
  group.add(ahuApron);

  const ahu = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 0.76), ahuMat);
  ahu.position.set(0, 0.15, -0.05);
  ahu.castShadow = true;
  ahu.receiveShadow = true;
  group.add(ahu);

  // Subtle carved basalt capstones along the front edge of the Ahu
  for (let i = -3; i <= 3; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.08), basaltRockMat);
    slab.position.set(i * 0.2, 0.225, 0.31);
    slab.receiveShadow = true;
    group.add(slab);
  }

  // Coastal volcanic tuff boulders around the Ahu apron (strictly clear of Moai bases)
  for (const [x, z, r, sy] of [
    [-0.84, 0.44, 0.14, 0.48],
    [0.82, 0.42, 0.13, 0.52],
    [0.14, 0.66, 0.12, 0.45],
    [-0.38, 0.62, 0.1, 0.42],
    [-0.74, -0.58, 0.13, 0.55],
    [0.72, -0.56, 0.12, 0.5],
  ]) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), basaltRockMat);
    rock.scale.set(1.22, sy, 1.02);
    rock.position.set(x, 0.04, z);
    rock.rotation.y = x * 2.1 + z;
    rock.castShadow = true;
    rock.receiveShadow = true;
    group.add(rock);
  }

  // Low Rapa Nui coastal grass tussocks along the outer meadow rim
  for (const [gx, gz, gs] of [
    [-0.94, 0.18, 0.9],
    [-0.64, 0.76, 0.85],
    [0.54, 0.72, 0.95],
    [0.92, -0.14, 0.85],
    [-0.18, -0.78, 0.9],
    [0.36, -0.74, 0.8],
  ]) {
    const tuft = new THREE.Group();
    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2 + gx;
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.095, 4), grassMat);
      blade.position.set(Math.cos(a) * 0.025, 0.045, Math.sin(a) * 0.025);
      blade.rotation.z = Math.cos(a) * 0.28;
      blade.rotation.x = Math.sin(a) * 0.28;
      tuft.add(blade);
    }
    tuft.position.set(gx, 0.02, gz);
    tuft.scale.setScalar(gs);
    group.add(tuft);
  }

  // Hero sculpted volcanic-tuff Moai standing cleanly on the Ahu (no awkward procedural top block)
  const mountedHero = mountNormalizedGlb({
    url: "/models/moai.glb",
    parent: group,
    targetHeight: 1.32,
    baseY: 0.22,
    roughnessFloor: 0.85,
  });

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
 * HYBRID: Cropped Draco+WebP `sydney-opera-house.glb` mounted on a refined Bennelong Point granite peninsula + shimmering Sydney Harbour water plinth + dramatic night sail uplighting!
 */
export function buildSydneyOperaHouse(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  let currentMode: LightingMode = "day";

  const { group: plinth, waterMesh } = createDioramaPlinth({
    topColor: 0x166d9b,
    rimColor: 0x0c345e,
    isWater: true,
    radius: 1.32,
  });
  group.add(plinth);

  // Shared Bennelong Point peninsula group so granite quay & mounted GLB align identically
  const peninsula = new THREE.Group();
  peninsula.rotation.y = -0.14;
  group.add(peninsula);

  const graniteTex = createStoneTexture("#C6B29C", "rgba(70,58,48,0.28)", 8);
  const graniteQuayMat = new THREE.MeshStandardMaterial({
    color: 0xcab69f,
    map: graniteTex,
    roughness: 0.78,
    metalness: 0.06,
  });
  const seawallMat = new THREE.MeshStandardMaterial({
    color: 0x8e7c6a,
    roughness: 0.86,
  });

  // Lower dark-granite harbour seawall apron + upper Bennelong Point concourse deck
  const seawall = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.06, 1.14), seawallMat);
  seawall.position.set(0, 0.03, 0);
  seawall.receiveShadow = true;
  peninsula.add(seawall);

  const quayDeck = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.05, 1.08), graniteQuayMat);
  quayDeck.position.set(0, 0.072, 0);
  quayDeck.castShadow = true;
  quayDeck.receiveShadow = true;
  peninsula.add(quayDeck);

  // Mount cleaned & cropped Sydney Opera House GLB on root group so Box3 auto-framing triggers on load
  const mounted = mountNormalizedGlb({
    url: "/models/sydney-opera-house.glb",
    parent: group,
    targetMaxDim: 1.98,
    baseY: 0.095,
    rotationY: -0.14,
    roughnessFloor: 0.22,
    onMeshLoaded: (root) => {
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
          const n = (mat.name || "").toUpperCase();
          if (n.includes("LIGHT") && !n.includes("POLE")) {
            mat.emissive = new THREE.Color(0xffd27d);
            nightMats.push({
              material: mat,
              dayIntensity: 0.15,
              sunsetIntensity: 1.4,
              nightIntensity: 2.8,
            });
          } else if (n.includes("GLASS")) {
            mat.emissive = new THREE.Color(0xffb44c);
            nightMats.push({
              material: mat,
              dayIntensity: 0.06,
              sunsetIntensity: 0.65,
              nightIntensity: 1.55,
            });
          } else if (n.includes("FINS") || n === "MATERIAL") {
            mat.emissive = new THREE.Color(0xfff1d6);
            nightMats.push({
              material: mat,
              dayIntensity: 0.0,
              sunsetIntensity: 0.07,
              nightIntensity: 0.16,
            });
          }
        }
      });
      applyNightMaterials(nightMats, currentMode);
    },
  });

  // Subtle animated Sydney Harbour shoreline shimmer rings
  const shimmerMatA = new THREE.MeshBasicMaterial({
    color: 0x9ce4ff,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
  });
  const shimmerA = new THREE.Mesh(new THREE.RingGeometry(1.06, 1.1, 56), shimmerMatA);
  shimmerA.rotation.x = -Math.PI / 2;
  shimmerA.scale.set(1.04, 0.72, 1);
  shimmerA.position.y = 0.029;
  peninsula.add(shimmerA);

  const shimmerMatB = new THREE.MeshBasicMaterial({
    color: 0xc2f0ff,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
  });
  const shimmerB = new THREE.Mesh(new THREE.RingGeometry(0.96, 0.99, 56), shimmerMatB);
  shimmerB.rotation.x = -Math.PI / 2;
  shimmerB.scale.set(1.08, 0.66, 1);
  shimmerB.position.y = 0.028;
  peninsula.add(shimmerB);

  // Dramatic warm architectural floodlights illuminating the iconic ribbed sails at sunset & night
  const uplightLeft = new THREE.PointLight(0xffd28a, 0.0, 3.4, 1.35);
  uplightLeft.position.set(-0.56, 0.42, 0.68);
  peninsula.add(uplightLeft);

  const uplightRight = new THREE.PointLight(0xffcb7d, 0.0, 3.4, 1.35);
  uplightRight.position.set(0.56, 0.42, 0.68);
  peninsula.add(uplightRight);

  const harbourRimLight = new THREE.PointLight(0x88ccff, 0.0, 3.2, 1.5);
  harbourRimLight.position.set(0, 0.62, -0.78);
  peninsula.add(harbourRimLight);

  return {
    group,
    setLighting: (mode) => {
      currentMode = mode;
      applyNightMaterials(nightMats, mode);
      const warm = mode === "night" ? 2.6 : mode === "sunset" ? 1.25 : 0.0;
      uplightLeft.intensity = warm;
      uplightRight.intensity = warm;
      harbourRimLight.intensity = mode === "night" ? 1.45 : mode === "sunset" ? 0.45 : 0.0;
      shimmerMatA.color.setHex(mode === "night" ? 0xffd594 : mode === "sunset" ? 0xffc694 : 0x9ce4ff);
      shimmerMatB.color.setHex(mode === "night" ? 0x8cc8ff : 0xc2f0ff);
    },
    update: (elapsed) => {
      if (waterMesh) {
        waterMesh.position.y = 0.01 + Math.sin(elapsed * 2.0) * 0.004;
      }
      const cA = (elapsed * 0.28) % 1;
      shimmerA.scale.set(1.0 + cA * 0.14, 0.66 + cA * 0.14, 1);
      shimmerMatA.opacity = (1 - cA) * 0.32;

      const cB = (elapsed * 0.28 + 0.5) % 1;
      shimmerB.scale.set(1.0 + cB * 0.14, 0.66 + cB * 0.14, 1);
      shimmerMatB.opacity = (1 - cB) * 0.26;
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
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
