import * as THREE from "three";
import type { LightingMode } from "@/types/worldtour";
import {
  applyNightMaterials,
  createDioramaPlinth,
  createMiniTree,
  createStoneTexture,
  disposeGroup,
  type BuiltLandmark,
  type NightMatEntry,
} from "@/lib/three/materials";
import { mountNormalizedGlb } from "@/lib/three/glbHelper";

/**
 * 13 — LEANING TOWER OF PISA (Pisa, Italy)
 * Upgraded Procedural: tilted marble campanile with blind-arcade ground pilasters, 6 Romanesque galleries & visible bronze bells!
 */
export function buildLeaningTowerPisa(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x6f9e59,
    rimColor: 0x6e370f,
  });
  group.add(plinth);

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xf4eee0,
    roughness: 0.44,
    metalness: 0.06,
  });
  const warmMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xe3d6be,
    roughness: 0.56,
  });
  const coreShadowMat = new THREE.MeshStandardMaterial({
    color: 0x9c8e78,
    emissive: new THREE.Color(0xffca7a),
    emissiveIntensity: 0.04,
    roughness: 0.78,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x8a6d3b,
    roughness: 0.35,
    metalness: 0.78,
  });
  nightMats.push({
    material: coreShadowMat,
    dayIntensity: 0.04,
    sunsetIntensity: 0.28,
    nightIntensity: 0.78,
  });

  const tower = new THREE.Group();
  tower.position.set(-0.08, 0.02, 0);
  tower.rotation.z = -0.095;

  // Ground floor blind arcade + pilasters
  const baseFloor = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.365, 0.34, 24), marbleMat);
  baseFloor.position.y = 0.17;
  baseFloor.castShadow = true;
  tower.add(baseFloor);

  const pilasterGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.32, 6);
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2;
    const pil = new THREE.Mesh(pilasterGeo, warmMarbleMat);
    pil.position.set(Math.cos(a) * 0.36, 0.17, Math.sin(a) * 0.36);
    tower.add(pil);
  }

  // 6 Open Colonnaded Romanesque Galleries
  const tierH = 0.22;
  const colGeo = new THREE.CylinderGeometry(0.015, 0.016, tierH * 0.82, 6);
  for (let floor = 0; floor < 6; floor++) {
    const yBottom = 0.34 + floor * tierH;

    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.285, 0.285, tierH, 20),
      coreShadowMat
    );
    core.position.y = yBottom + tierH / 2;
    core.castShadow = true;
    tower.add(core);

    const cornice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.355, 0.355, 0.036, 24),
      warmMarbleMat
    );
    cornice.position.y = yBottom + tierH - 0.018;
    tower.add(cornice);

    const colCount = 16;
    for (let c = 0; c < colCount; c++) {
      const a = (c / colCount) * Math.PI * 2;
      const col = new THREE.Mesh(colGeo, marbleMat);
      col.position.set(Math.cos(a) * 0.33, yBottom + tierH * 0.45, Math.sin(a) * 0.33);
      tower.add(col);
    }
  }

  // 8th-Story Belfry Chamber with Visible Bronze Bells
  const belfryY = 0.34 + 6 * tierH;
  const belfryCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.26, 18),
    coreShadowMat
  );
  belfryCore.position.y = belfryY + 0.13;
  tower.add(belfryCore);

  const belfryCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.04, 20),
    marbleMat
  );
  belfryCap.position.y = belfryY + 0.27;
  tower.add(belfryCap);

  for (let c = 0; c < 10; c++) {
    const a = (c / 10) * Math.PI * 2;
    const col = new THREE.Mesh(colGeo, marbleMat);
    col.position.set(Math.cos(a) * 0.245, belfryY + 0.13, Math.sin(a) * 0.245);
    tower.add(col);
  }
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2 + 0.4;
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.055, 8), bronzeMat);
    bell.position.set(Math.cos(a) * 0.2, belfryY + 0.15, Math.sin(a) * 0.2);
    tower.add(bell);
  }

  group.add(tower);

  for (const [x, z] of [
    [-0.78, 0.56],
    [-0.86, 0.32],
    [0.78, -0.52],
    [0.64, -0.72],
  ]) {
    const cy = createMiniTree("cypress", 0.92);
    cy.position.set(x, 0.02, z);
    group.add(cy);
  }

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: () => {},
    dispose: () => disposeGroup(group),
  };
}

/**
 * 14 — GREAT SPHINX OF GIZA (Giza, Egypt)
 * HYBRID: Optimized Draco+WebP `great-sphinx.glb` (converted from KHR_materials_unlit -> real light-reactive PBR!) on Giza bedrock plinth + Dream Stele.
 */
export function buildGreatSphinx(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0xe3be7c,
    rimColor: 0x7a4e10,
  });
  group.add(plinth);

  const bedrockMat = new THREE.MeshStandardMaterial({ color: 0xc29552, roughness: 0.9 });
  const bedrock = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 1.76), bedrockMat);
  bedrock.position.set(0, 0.06, 0);
  bedrock.receiveShadow = true;
  group.add(bedrock);

  // Mount real sculpted Sphinx .glb aligned straight along +Z onto bedrock with forced PBR conversion
  const mounted = mountNormalizedGlb({
    url: "/models/great-sphinx.glb",
    parent: group,
    targetMaxDim: 1.68,
    baseY: 0.1,
    rotationY: -Math.PI / 4,
    forceStandardPbr: true,
    roughnessFloor: 0.82,
  });

  // Dream Stele of Thutmose IV tucked cleanly between the front paws
  const steleMat = new THREE.MeshStandardMaterial({
    color: 0x9c563f,
    emissive: new THREE.Color(0xd98045),
    emissiveIntensity: 0.06,
    roughness: 0.72,
  });
  nightMats.push({
    material: steleMat,
    dayIntensity: 0.06,
    sunsetIntensity: 0.35,
    nightIntensity: 0.75,
  });
  const stele = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.04), steleMat);
  stele.position.set(0, 0.21, 0.7);
  group.add(stele);

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: () => {},
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}

/**
 * 15 — TAJ MAHAL (Agra, India)
 * HYBRID: Museum-grade Draco+WebP `taj-mahal.glb` (intact arches, pietra dura inlays, minarets & onion dome) set in an iconic Charbagh Mughal reflecting-pool garden plinth with sunset-pink & moonlit marble lighting!
 */
export function buildTajMahal(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  const glbMarbleMats: THREE.MeshStandardMaterial[] = [];
  let currentMode: LightingMode = "day";

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x568750,
    rimColor: 0x6e2d18,
    radius: 1.32,
  });
  group.add(plinth);

  const sandstoneMat = new THREE.MeshStandardMaterial({
    color: 0xb05338,
    roughness: 0.82,
  });
  const marbleTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    roughness: 0.34,
    metalness: 0.05,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2b9ab8,
    roughness: 0.08,
    metalness: 0.46,
  });

  // Red-sandstone Mughal sub-terrace peeking cleanly beneath the white marble plinth
  const subTerrace = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.028, 1.56), sandstoneMat);
  subTerrace.position.set(0, 0.026, -0.2);
  subTerrace.receiveShadow = true;
  group.add(subTerrace);

  // Grand Charbagh Mughal Reflecting Pool & Sandstone Walkways (+Z foreground)
  for (const sx of [-0.21, 0.21]) {
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.62), sandstoneMat);
    walkway.position.set(sx, 0.024, 0.87);
    walkway.receiveShadow = true;
    group.add(walkway);

    // Raised white Makrana marble canal curbing
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.62), marbleTrimMat);
    curb.position.set(sx * 0.62, 0.032, 0.87);
    curb.receiveShadow = true;
    group.add(curb);
  }

  // Front end marble coping of the reflecting canal
  const endCurb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 0.026), marbleTrimMat);
  endCurb.position.set(0, 0.032, 1.17);
  group.add(endCurb);

  // Reflective turquoise Mughal water channel
  const pool = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.022, 0.6), waterMat);
  pool.position.set(0, 0.026, 0.86);
  pool.receiveShadow = true;
  group.add(pool);

  // Central square raised marble Hauz (lotus tank) mid-way along the reflecting pool
  const hauzFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.038, 0.24), marbleTrimMat);
  hauzFrame.position.set(0, 0.034, 0.86);
  hauzFrame.receiveShadow = true;
  group.add(hauzFrame);

  const hauzWater = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.042, 0.17), waterMat);
  hauzWater.position.set(0, 0.036, 0.86);
  group.add(hauzWater);

  // Cross-axis sandstone garden walks flanking the Hauz tank
  const crossWalk = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.014, 0.11), sandstoneMat);
  crossWalk.position.set(0, 0.022, 0.86);
  crossWalk.receiveShadow = true;
  group.add(crossWalk);

  // Subtle glowing marble water-jet pearls along the canal
  const jetMat = new THREE.MeshStandardMaterial({
    color: 0xe6faff,
    emissive: new THREE.Color(0x9be7ff),
    emissiveIntensity: 0.15,
    roughness: 0.2,
  });
  nightMats.push({
    material: jetMat,
    dayIntensity: 0.15,
    sunsetIntensity: 0.55,
    nightIntensity: 1.2,
  });
  const jets: THREE.Mesh[] = [];
  for (const jz of [0.68, 0.86, 1.04]) {
    const jet = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), jetMat);
    jet.position.set(0, 0.056, jz);
    group.add(jet);
    jets.push(jet);
  }

  // Manicured Mughal Cypress avenues strictly clear of the marble terrace & minarets
  for (const [cx, cz, cs] of [
    [-0.36, 0.68, 0.54],
    [0.36, 0.68, 0.54],
    [-0.36, 0.98, 0.58],
    [0.36, 0.98, 0.58],
    [-0.9, 0.14, 0.62],
    [0.9, 0.14, 0.62],
    [-0.86, -0.46, 0.58],
    [0.86, -0.46, 0.58],
  ]) {
    const cy = createMiniTree("cypress", cs);
    cy.position.set(cx, 0.02, cz);
    group.add(cy);
  }

  const applyMarbleMood = (mode: LightingMode) => {
    for (const mat of glbMarbleMats) {
      if (mode === "sunset") {
        mat.emissive.setHex(0xff9b7a);
        mat.emissiveIntensity = 0.09;
      } else if (mode === "night") {
        mat.emissive.setHex(0xf2dcad);
        mat.emissiveIntensity = 0.16;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0.0;
      }
    }
  };

  // Mount high-detail museum-grade Taj Mahal GLB onto the Agra terrace
  const mounted = mountNormalizedGlb({
    url: "/models/taj-mahal.glb",
    parent: group,
    targetMaxDim: 1.5,
    baseY: 0.036,
    offsetZ: -0.2,
    rotationY: 0,
    roughnessFloor: 0.32,
    onMeshLoaded: (root) => {
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (mat instanceof THREE.MeshStandardMaterial) {
            glbMarbleMats.push(mat);
          }
        }
      });
      applyMarbleMood(currentMode);
    },
  });

  // Warm golden Mughal facade floodlights + soft silver moonlight accent
  const uplightLeft = new THREE.PointLight(0xffcb82, 0.0, 3.4, 1.35);
  uplightLeft.position.set(-0.58, 0.34, 0.62);
  group.add(uplightLeft);

  const uplightRight = new THREE.PointLight(0xffcb82, 0.0, 3.4, 1.35);
  uplightRight.position.set(0.58, 0.34, 0.62);
  group.add(uplightRight);

  const moonRim = new THREE.PointLight(0x9cc8ff, 0.0, 3.4, 1.45);
  moonRim.position.set(0, 1.35, -0.95);
  group.add(moonRim);

  return {
    group,
    setLighting: (mode) => {
      currentMode = mode;
      applyNightMaterials(nightMats, mode);
      applyMarbleMood(mode);
      const warm = mode === "night" ? 2.2 : mode === "sunset" ? 1.15 : 0.0;
      uplightLeft.intensity = warm;
      uplightRight.intensity = warm;
      moonRim.intensity = mode === "night" ? 1.35 : mode === "sunset" ? 0.5 : 0.0;
    },
    update: (elapsed) => {
      for (let i = 0; i < jets.length; i++) {
        jets[i].position.y = 0.056 + Math.abs(Math.sin(elapsed * 3.4 + i * 1.1)) * 0.018;
      }
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}

/**
 * 16 — PURA ULUN DANU BERATAN (Bedugul, Bali, Indonesia)
 * HYBRID: PBR-converted Draco+WebP `ulun-danu-beratan.glb` (carved volcanic-stone Bedugul lakeside Stupa) on an atmospheric emerald Lake Beratan volcanic-crater water plinth with mossy basalt islet, floating lotuses & warm Balinese night lantern uplighting!
 */
export function buildUlunDanuBeratan(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  const glbStoneMats: THREE.MeshStandardMaterial[] = [];
  let currentMode: LightingMode = "day";

  const { group: plinth, waterMesh } = createDioramaPlinth({
    topColor: 0x126673,
    rimColor: 0x0b3640,
    isWater: true,
    radius: 1.32,
  });
  group.add(plinth);

  const basaltTex = createStoneTexture("#4C5450", "rgba(18,22,20,0.48)", 6);
  const basaltMat = new THREE.MeshStandardMaterial({
    color: 0x525a55,
    map: basaltTex,
    roughness: 0.9,
  });
  const carvedTrimMat = new THREE.MeshStandardMaterial({
    color: 0x7c7466,
    roughness: 0.86,
  });
  const mossTurfMat = new THREE.MeshStandardMaterial({
    color: 0x3e6f40,
    roughness: 0.9,
  });

  // Volcanic-crater basalt islet + lush Bedugul highland moss lawn
  const islandWall = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.93, 0.09, 32), basaltMat);
  islandWall.position.set(0, 0.045, -0.02);
  islandWall.castShadow = true;
  islandWall.receiveShadow = true;
  group.add(islandWall);

  const islandLawn = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.84, 0.03, 32), mossTurfMat);
  islandLawn.position.set(0, 0.095, -0.02);
  islandLawn.receiveShadow = true;
  group.add(islandLawn);

  // Carved Balinese stone parapet bollards around the islet rim (open at +Z entrance stair landing)
  const bollardCount = 16;
  for (let i = 0; i < bollardCount; i++) {
    const a = (i / bollardCount) * Math.PI * 2;
    const bx = Math.sin(a) * 0.82;
    const bz = -0.02 + Math.cos(a) * 0.82;
    // Leave wide front entrance opening along +Z for the stupa staircase & lake landing
    if (bz > 0.62 && Math.abs(bx) < 0.36) continue;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.055), carvedTrimMat);
    post.position.set(bx, 0.125, bz);
    post.rotation.y = a;
    post.castShadow = true;
    group.add(post);
  }

  // Stepped basalt waterfront landing pier connecting the +Z entrance stairs to Lake Beratan
  const pierUpper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.2), basaltMat);
  pierUpper.position.set(0, 0.06, 0.84);
  pierUpper.receiveShadow = true;
  group.add(pierUpper);

  const pierStep = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.12), basaltMat);
  pierStep.position.set(0, 0.034, 0.96);
  pierStep.receiveShadow = true;
  group.add(pierStep);

  const applyStoneMood = (mode: LightingMode) => {
    for (const mat of glbStoneMats) {
      if (mode === "sunset") {
        mat.emissive.setHex(0x52311a);
        mat.emissiveIntensity = 0.14;
      } else if (mode === "night") {
        mat.emissive.setHex(0x4a351c);
        mat.emissiveIntensity = 0.26;
      } else {
        mat.emissive.setHex(0x000000);
        mat.emissiveIntensity = 0.0;
      }
    }
  };

  // Mount PBR-converted volcanic-stone Bedugul Stupa GLB with +Z entrance stairs aligned to landing
  const mounted = mountNormalizedGlb({
    url: "/models/ulun-danu-beratan.glb",
    parent: group,
    targetHeight: 1.48,
    baseY: 0.105,
    offsetX: 0,
    offsetZ: -0.02,
    rotationY: 0,
    roughnessFloor: 0.82,
    onMeshLoaded: (root) => {
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (mat instanceof THREE.MeshStandardMaterial) {
            glbStoneMats.push(mat);
          }
        }
      });
      applyStoneMood(currentMode);
    },
  });

  // Low Bedugul tropical garden shrubs & frangipani blossoms tucked cleanly at outer diagonal rim corners
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x2e6638, roughness: 0.88, flatShading: true });
  const frangipaniMat = new THREE.MeshStandardMaterial({ color: 0xfff6d6, roughness: 0.6 });
  for (const [sx, sz] of [
    [-0.64, 0.44],
    [0.64, 0.44],
    [-0.64, -0.52],
    [0.64, -0.52],
  ]) {
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 1), shrubMat);
    bush.scale.set(1.2, 0.72, 1.1);
    bush.position.set(sx, 0.135, sz);
    bush.castShadow = true;
    group.add(bush);

    for (let f = 0; f < 3; f++) {
      const fa = f * 2.1 + sx;
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), frangipaniMat);
      bloom.position.set(sx + Math.cos(fa) * 0.05, 0.185, sz + Math.sin(fa) * 0.05);
      group.add(bloom);
    }
  }

  // Carved Balinese stone shrine lanterns flanking the entrance landing & rear garden (strictly clear of model)
  const lanternCoreMat = new THREE.MeshStandardMaterial({
    color: 0xffe296,
    emissive: new THREE.Color(0xff9c33),
    emissiveIntensity: 0.22,
    roughness: 0.3,
  });
  nightMats.push({
    material: lanternCoreMat,
    dayIntensity: 0.22,
    sunsetIntensity: 1.25,
    nightIntensity: 2.8,
  });

  for (const [lx, lz] of [
    [-0.34, 0.74],
    [0.34, 0.74],
    [-0.66, -0.34],
    [0.66, -0.34],
  ]) {
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.14, 6), carvedTrimMat);
    pedestal.position.set(lx, 0.17, lz);
    pedestal.castShadow = true;
    group.add(pedestal);

    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), lanternCoreMat);
    flame.position.set(lx, 0.26, lz);
    group.add(flame);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.054, 0.048, 4), basaltMat);
    cap.position.set(lx, 0.305, lz);
    cap.rotation.y = Math.PI / 4;
    group.add(cap);
  }

  // Warm golden Balinese temple uplights + cool Bedugul highland moon rim light
  const uplightLeft = new THREE.PointLight(0xffb85c, 0.0, 3.8, 1.3);
  uplightLeft.position.set(-0.52, 0.58, 0.74);
  group.add(uplightLeft);

  const uplightRight = new THREE.PointLight(0xffb452, 0.0, 3.8, 1.3);
  uplightRight.position.set(0.52, 0.58, 0.74);
  group.add(uplightRight);

  const spireRimLight = new THREE.PointLight(0x8ecaff, 0.0, 3.6, 1.4);
  spireRimLight.position.set(0, 1.42, -0.68);
  group.add(spireRimLight);

  // Dual animated concentric emerald lake ripple rings
  const rippleMatA = new THREE.MeshBasicMaterial({
    color: 0x8be6ea,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const rippleA = new THREE.Mesh(new THREE.RingGeometry(0.95, 0.985, 56), rippleMatA);
  rippleA.rotation.x = -Math.PI / 2;
  rippleA.position.set(0, 0.03, -0.02);
  group.add(rippleA);

  const rippleMatB = new THREE.MeshBasicMaterial({
    color: 0x72d4dc,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
  });
  const rippleB = new THREE.Mesh(new THREE.RingGeometry(0.95, 0.98, 56), rippleMatB);
  rippleB.rotation.x = -Math.PI / 2;
  rippleB.position.set(0, 0.029, -0.02);
  group.add(rippleB);

  // Floating Lake Beratan emerald lotus pads & pink/cream blossoms strictly out in the water
  const lotusPinkMat = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.55 });
  const lotusCreamMat = new THREE.MeshStandardMaterial({ color: 0xfff2d6, roughness: 0.55 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x2f7d47, roughness: 0.75 });
  for (const [x, z, pink] of [
    [0.86, 0.68, true],
    [-0.88, 0.66, true],
    [0.98, -0.44, false],
    [-0.96, -0.48, true],
    [0.18, -1.08, false],
  ] as [number, number, boolean][]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.012, 12), padMat);
    pad.position.set(x, 0.031, z);
    group.add(pad);

    const flower = new THREE.Mesh(
      new THREE.ConeGeometry(0.034, 0.044, 6),
      pink ? lotusPinkMat : lotusCreamMat
    );
    flower.position.set(x, 0.052, z);
    group.add(flower);
  }

  return {
    group,
    setLighting: (mode) => {
      currentMode = mode;
      applyNightMaterials(nightMats, mode);
      applyStoneMood(mode);
      const warm = mode === "night" ? 2.6 : mode === "sunset" ? 1.15 : 0.0;
      uplightLeft.intensity = warm;
      uplightRight.intensity = warm;
      spireRimLight.intensity = mode === "night" ? 1.55 : mode === "sunset" ? 0.55 : 0.0;
      rippleMatA.color.setHex(mode === "night" ? 0xffcb78 : 0x8be6ea);
    },
    update: (elapsed) => {
      const cA = (elapsed * 0.32) % 1;
      rippleA.scale.setScalar(0.98 + cA * 0.26);
      rippleMatA.opacity = (1 - cA) * 0.42;

      const cB = (elapsed * 0.32 + 0.5) % 1;
      rippleB.scale.setScalar(0.98 + cB * 0.26);
      rippleMatB.opacity = (1 - cB) * 0.34;

      if (waterMesh) {
        waterMesh.position.y = 0.01 + Math.sin(elapsed * 1.8) * 0.004;
      }
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}
