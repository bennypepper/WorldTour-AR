import * as THREE from "three";
import {
  applyNightMaterials,
  createDioramaPlinth,
  createMiniTree,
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
 * Upgraded Procedural: 4-sided Pishtaq & recessed iwan arches (+Z/-Z/+X/-X — zero blank white walls!), chamfered corners, open 4-column Chhatri kiosks!
 */
export function buildTajMahal(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x5c8c58,
    rimColor: 0x6b2f16,
  });
  group.add(plinth);

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f2,
    emissive: new THREE.Color(0xffe7d1),
    emissiveIntensity: 0.02,
    roughness: 0.3,
    metalness: 0.06,
  });
  const archShadowMat = new THREE.MeshStandardMaterial({
    color: 0x455259,
    emissive: new THREE.Color(0xffc978),
    emissiveIntensity: 0.04,
    roughness: 0.7,
  });
  nightMats.push({
    material: archShadowMat,
    dayIntensity: 0.04,
    sunsetIntensity: 0.4,
    nightIntensity: 1.0,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdcb045,
    roughness: 0.26,
    metalness: 0.84,
  });

  // Charbagh reflecting pool
  const pool = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.024, 0.82),
    new THREE.MeshStandardMaterial({ color: 0x2f99b8, roughness: 0.1, metalness: 0.38 })
  );
  pool.position.set(0, 0.026, 0.72);
  group.add(pool);

  const terrace = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 1.18), marbleMat);
  terrace.position.set(0, 0.09, -0.14);
  terrace.castShadow = true;
  terrace.receiveShadow = true;
  group.add(terrace);

  // Main Sanctuary Chamfered Octagonal Core
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.76), marbleMat);
  body.position.set(0, 0.44, -0.14);
  body.castShadow = true;
  group.add(body);

  // Grand Pishtaq + Central Iwan + 2 Flanking Stacked Arched Niches on ALL FOUR FACES!
  for (let side = 0; side < 4; side++) {
    const face = new THREE.Group();
    face.position.set(0, 0.44, -0.14);
    face.rotation.y = (side * Math.PI) / 2;

    const pishtaq = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.64, 0.05), marbleMat);
    pishtaq.position.set(0, 0.04, 0.385);
    face.add(pishtaq);

    const iwan = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.4, 0.06), archShadowMat);
    iwan.position.set(0, -0.06, 0.388);
    face.add(iwan);

    // Flanking two-story Mughal arched niches
    for (const dx of [-0.27, 0.27]) {
      for (const dy of [-0.14, 0.09]) {
        const niche = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.03), archShadowMat);
        niche.position.set(dx, dy, 0.382);
        face.add(niche);
      }
    }
    group.add(face);
  }

  // Double-Onion Marble Dome
  const domePts = [
    new THREE.Vector2(0.23, 0),
    new THREE.Vector2(0.26, 0.09),
    new THREE.Vector2(0.28, 0.2),
    new THREE.Vector2(0.24, 0.32),
    new THREE.Vector2(0.14, 0.42),
    new THREE.Vector2(0.03, 0.5),
    new THREE.Vector2(0.0, 0.54),
  ];
  const domeGeo = new THREE.LatheGeometry(domePts, 28);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.16, 24), marbleMat);
  drum.position.set(0, 0.8, -0.14);
  group.add(drum);

  const mainDome = new THREE.Mesh(domeGeo, marbleMat);
  mainDome.position.set(0, 0.87, -0.14);
  mainDome.castShadow = true;
  group.add(mainDome);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.022, 0.18, 8), goldMat);
  finial.position.set(0, 1.48, -0.14);
  group.add(finial);

  // 4 Open Columned Chhatri Kiosks
  const kColGeo = new THREE.CylinderGeometry(0.011, 0.012, 0.14, 6);
  for (const [dx, dz] of [
    [-0.25, -0.25],
    [0.25, -0.25],
    [-0.25, 0.25],
    [0.25, 0.25],
  ]) {
    for (let c = 0; c < 4; c++) {
      const a = (c * Math.PI) / 2 + Math.PI / 4;
      const col = new THREE.Mesh(kColGeo, marbleMat);
      col.position.set(dx + Math.cos(a) * 0.055, 0.79, -0.14 + dz + Math.sin(a) * 0.055);
      group.add(col);
    }
    const kDome = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), marbleMat);
    kDome.position.set(dx, 0.89, -0.14 + dz);
    group.add(kDome);
  }

  // 4 Subtle Outward-Leaning Corner Minarets
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const min = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.056, 0.88, 12), marbleMat);
    shaft.position.y = 0.44;
    shaft.castShadow = true;
    min.add(shaft);

    for (const by of [0.28, 0.56, 0.84]) {
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.024, 12), marbleMat);
      balc.position.y = by;
      min.add(balc);
    }
    const topDome = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), marbleMat);
    topDome.position.y = 0.92;
    min.add(topDome);

    min.position.set(sx * 0.62, 0.16, -0.14 + sz * 0.52);
    min.rotation.z = -sx * 0.03;
    min.rotation.x = sz * 0.03;
    group.add(min);
  }

  for (const dz of [0.56, 0.76, 0.94]) {
    for (const sx of [-0.26, 0.26]) {
      const cy = createMiniTree("cypress", 0.56);
      cy.position.set(sx, 0.02, dz);
      group.add(cy);
    }
  }

  return {
    group,
    setLighting: (mode) => {
      applyNightMaterials(nightMats, mode);
      if (mode === "sunset") {
        marbleMat.color.setHex(0xffdfd3);
        marbleMat.emissive.setHex(0xff9b7a);
        marbleMat.emissiveIntensity = 0.08;
      } else if (mode === "night") {
        marbleMat.color.setHex(0xf2efe4);
        marbleMat.emissive.setHex(0xe8d5a8);
        marbleMat.emissiveIntensity = 0.18;
      } else {
        marbleMat.color.setHex(0xfbf8f2);
        marbleMat.emissiveIntensity = 0.02;
      }
    },
    update: () => {},
    dispose: () => disposeGroup(group),
  };
}

/**
 * 16 — PURA ULUN DANU BERATAN (Bedugul, Bali, Indonesia)
 * Upgraded Procedural: concave upturned Balinese Meru eaves on all 11 tiers, visible warm red-gold pillars, stepped Candi Bentar causeway, slate-charcoal ijuk + warm night temple uplight!
 */
export function buildUlunDanuBeratan(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth, waterMesh } = createDioramaPlinth({
    topColor: 0x1a7e8c,
    rimColor: 0x0e424c,
    isWater: true,
  });
  group.add(plinth);

  // Volcanic lakeside island mound with stone retaining wall
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(0.74, 0.84, 0.11, 24),
    new THREE.MeshStandardMaterial({ color: 0x4c7a47, roughness: 0.88 })
  );
  island.position.set(-0.04, 0.06, -0.06);
  island.receiveShadow = true;
  group.add(island);

  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xc99a70, roughness: 0.8 });
  const brickMat = new THREE.MeshStandardMaterial({ color: 0xbc5638, roughness: 0.78 });
  // Slate-charcoal ijuk with subtle sheen so all 11 pagoda tiers stay clearly legible at Night!
  const ijukMat = new THREE.MeshStandardMaterial({
    color: 0x343b42,
    roughness: 0.74,
    metalness: 0.1,
  });
  const eaveTrimMat = new THREE.MeshStandardMaterial({
    color: 0x99653a,
    emissive: new THREE.Color(0xff9b42),
    emissiveIntensity: 0.03,
    roughness: 0.65,
  });
  nightMats.push({
    material: eaveTrimMat,
    dayIntensity: 0.03,
    sunsetIntensity: 0.2,
    nightIntensity: 0.55,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe3b84c,
    roughness: 0.25,
    metalness: 0.84,
  });

  // Concave flared Balinese pagoda roof tier
  const createMeruRoof = (w: number, h: number) => {
    const pts = [
      new THREE.Vector2(w * 1.12, 0),
      new THREE.Vector2(w * 0.82, h * 0.28),
      new THREE.Vector2(w * 0.45, h * 0.65),
      new THREE.Vector2(0.012, h),
    ];
    const geo = new THREE.LatheGeometry(pts, 4);
    geo.rotateY(Math.PI / 4);
    return new THREE.Mesh(geo, ijukMat);
  };

  const addMeru = (cx: number, cz: number, tiers: number, baseScale: number) => {
    const meru = new THREE.Group();

    const base = new THREE.Mesh(
      new THREE.BoxGeometry(0.46 * baseScale, 0.22 * baseScale, 0.46 * baseScale),
      sandstoneMat
    );
    base.position.y = 0.11 * baseScale;
    base.castShadow = true;
    meru.add(base);

    const chamber = new THREE.Mesh(
      new THREE.BoxGeometry(0.28 * baseScale, 0.2 * baseScale, 0.28 * baseScale),
      brickMat
    );
    chamber.position.y = 0.29 * baseScale;
    meru.add(chamber);

    let currentY = 0.39 * baseScale;
    for (let t = 0; t < tiers; t++) {
      const ratio = 1 - (t / tiers) * 0.7;
      const w = 0.4 * baseScale * ratio;
      const h = (0.145 - t * 0.004) * baseScale;

      // Visible warm timber/gold shrine collar under each roof eave
      const collar = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.72, 0.022 * baseScale, w * 0.72),
        eaveTrimMat
      );
      collar.position.y = currentY + 0.01 * baseScale;
      meru.add(collar);

      const roof = createMeruRoof(w, h);
      roof.position.y = currentY;
      roof.castShadow = true;
      meru.add(roof);
      currentY += h * 0.74;
    }

    const finial = new THREE.Mesh(
      new THREE.ConeGeometry(0.028 * baseScale, 0.13 * baseScale, 8),
      goldMat
    );
    finial.position.y = currentY + 0.05 * baseScale;
    meru.add(finial);

    meru.position.set(cx, 0.11, cz);
    group.add(meru);
  };

  addMeru(-0.14, -0.14, 11, 1.0);
  addMeru(-0.56, 0.22, 3, 0.62);

  // Stepped sandstone causeway leading through the Candi Bentar split gate
  const causeway = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.56), sandstoneMat);
  causeway.position.set(0.26, 0.12, 0.22);
  causeway.rotation.y = -0.58;
  group.add(causeway);

  // Authentic Split Balinese Gate (Candi Bentar)
  const gateGroup = new THREE.Group();
  for (const sx of [-1, 1]) {
    for (let step = 0; step < 4; step++) {
      const w = 0.11 - step * 0.018;
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.11, 0.12 - step * 0.014),
        brickMat
      );
      tower.position.set(sx * (0.12 + step * 0.008), 0.06 + step * 0.1, 0);
      tower.castShadow = true;
      gateGroup.add(tower);
    }
  }
  gateGroup.position.set(0.38, 0.11, 0.34);
  gateGroup.rotation.y = -0.58;
  group.add(gateGroup);

  // Warm Balinese shrine lanterns + actual temple uplight PointLight for dramatic night glow
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffd782,
    emissive: new THREE.Color(0xff9933),
    emissiveIntensity: 0.25,
  });
  nightMats.push({
    material: lanternMat,
    dayIntensity: 0.25,
    sunsetIntensity: 1.1,
    nightIntensity: 2.5,
  });
  for (const [lx, lz] of [
    [0.22, 0.44],
    [0.5, 0.2],
  ]) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), lanternMat);
    l.position.set(lx, 0.24, lz);
    group.add(l);
  }

  const templeUplight = new THREE.PointLight(0xffb454, 0.0, 3.2, 1.5);
  templeUplight.position.set(0.22, 0.45, 0.32);
  group.add(templeUplight);

  // Animated concentric lake water ripple rings
  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0x9ce8f0,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
  });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.86, 0.9, 48), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.032;
  group.add(ripple);

  const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.6 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x3b8c52, roughness: 0.75 });
  for (const [x, z] of [
    [0.74, 0.64],
    [-0.78, 0.68],
    [0.86, -0.44],
  ]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.01, 12), padMat);
    pad.position.set(x, 0.032, z);
    group.add(pad);
    const flower = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.04, 6), lotusMat);
    flower.position.set(x, 0.05, z);
    group.add(flower);
  }

  return {
    group,
    setLighting: (mode) => {
      applyNightMaterials(nightMats, mode);
      templeUplight.intensity = mode === "night" ? 2.4 : mode === "sunset" ? 0.9 : 0.0;
    },
    update: (elapsed) => {
      const cycle = (elapsed * 0.35) % 1;
      ripple.scale.setScalar(0.95 + cycle * 0.28);
      rippleMat.opacity = (1 - cycle) * 0.48;
      if (waterMesh) {
        waterMesh.position.y = 0.01 + Math.sin(elapsed * 1.8) * 0.004;
      }
    },
    dispose: () => disposeGroup(group),
  };
}
