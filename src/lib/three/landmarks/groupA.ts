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
import type { LightingMode } from "@/types/worldtour";

/**
 * 01 — BURJ KHALIFA (Dubai, UAE)
 * HYBRID: Optimized Draco+WebP `burj-khalifa.glb` (74 KB) mounted at dramatic soaring height (4.45 units)
 * atop a custom Downtown Dubai diorama with tiered travertine island, turquoise Burj Lake,
 * choreographed animated Dubai Fountain arcs, waterfront pavilions, date palms, and night uplighting.
 */
export function buildBurjKhalifa(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  let currentMode: LightingMode = "day";

  const { group: plinth } = createDioramaPlinth({
    topColor: 0xe8dfd0,
    rimColor: 0x142442,
    radius: 1.32,
  });
  group.add(plinth);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xf0e9dc,
    roughness: 0.68,
    metalness: 0.04,
  });
  const warmStoneMat = new THREE.MeshStandardMaterial({
    color: 0xdccfb9,
    roughness: 0.74,
    metalness: 0.04,
  });
  const trimMetalMat = new THREE.MeshStandardMaterial({
    color: 0xd9e3ee,
    roughness: 0.28,
    metalness: 0.75,
  });

  // Turquoise Burj Lake / Dubai Fountain Lagoon
  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x1ea8cc,
    roughness: 0.11,
    metalness: 0.3,
    emissive: new THREE.Color(0x0a5670),
    emissiveIntensity: 0.04,
  });
  nightMats.push({
    material: poolMat,
    dayIntensity: 0.04,
    sunsetIntensity: 0.18,
    nightIntensity: 0.42,
  });
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.024, 56), poolMat);
  pool.position.y = 0.032;
  pool.receiveShadow = true;
  group.add(pool);

  // Crisp travertine lakeside promenade curb ring
  const lakeCurb = new THREE.Mesh(new THREE.TorusGeometry(1.065, 0.017, 10, 64), warmStoneMat);
  lakeCurb.rotation.x = Math.PI / 2;
  lakeCurb.position.y = 0.042;
  group.add(lakeCurb);

  // Tiered circular travertine & marble island podium supporting the Y-shaped tower footprint (r <= 0.412)
  const lowerIsland = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.60, 0.046, 36),
    warmStoneMat
  );
  lowerIsland.position.y = 0.05;
  lowerIsland.receiveShadow = true;
  group.add(lowerIsland);

  const upperIsland = new THREE.Mesh(
    new THREE.CylinderGeometry(0.49, 0.53, 0.026, 36),
    stoneMat
  );
  upperIsland.position.y = 0.078;
  upperIsland.receiveShadow = true;
  group.add(upperIsland);

  // Sleek pedestrian promenade bridges crossing the Burj Lake
  for (const angle of [0.95, Math.PI + 0.95]) {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.022, 0.11), stoneMat);
    bridge.position.set(Math.cos(angle) * 0.81, 0.056, Math.sin(angle) * 0.81);
    bridge.rotation.y = -angle;
    bridge.receiveShadow = true;
    group.add(bridge);
  }

  // Animated Dubai Fountain Choreographed Water Arcs (strictly inside open lagoon r = 0.76..0.88)
  const fountainJetMat = new THREE.MeshStandardMaterial({
    color: 0xe6f9ff,
    emissive: new THREE.Color(0x88e6ff),
    emissiveIntensity: 0.18,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.84,
  });
  nightMats.push({
    material: fountainJetMat,
    dayIntensity: 0.18,
    sunsetIntensity: 0.75,
    nightIntensity: 1.85,
  });

  const nozzleRingMat = new THREE.MeshStandardMaterial({
    color: 0xbef2ff,
    emissive: new THREE.Color(0x52d1ff),
    emissiveIntensity: 0.12,
    roughness: 0.25,
  });
  nightMats.push({
    material: nozzleRingMat,
    dayIntensity: 0.12,
    sunsetIntensity: 0.7,
    nightIntensity: 1.6,
  });

  const fountainPlumes: { mesh: THREE.Mesh; baseH: number; phase: number }[] = [];
  const plumeGeo = new THREE.CylinderGeometry(0.006, 0.022, 1, 8);
  const nozzleGeo = new THREE.TorusGeometry(0.032, 0.006, 6, 16);

  // Inner choreographed fountain ring (12 jets, skipping bridge sectors)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.18;
    // Keep clear of pedestrian bridges at 0.95 and 4.09 rad
    const d1 = Math.abs(Math.atan2(Math.sin(a - 0.95), Math.cos(a - 0.95)));
    const d2 = Math.abs(Math.atan2(Math.sin(a - (Math.PI + 0.95)), Math.cos(a - (Math.PI + 0.95))));
    if (d1 < 0.26 || d2 < 0.26) continue;

    const r = i % 2 === 0 ? 0.76 : 0.86;
    const fx = Math.cos(a) * r;
    const fz = Math.sin(a) * r;

    const nozzle = new THREE.Mesh(nozzleGeo, nozzleRingMat);
    nozzle.rotation.x = Math.PI / 2;
    nozzle.position.set(fx, 0.046, fz);
    group.add(nozzle);

    const baseH = i % 2 === 0 ? 0.26 : 0.19;
    const plume = new THREE.Mesh(plumeGeo, fountainJetMat);
    plume.scale.set(1, baseH, 1);
    plume.position.set(fx, 0.045 + baseH * 0.5, fz);
    // Subtle inward arc tilt toward tower plaza
    plume.rotation.z = Math.cos(a) * 0.14;
    plume.rotation.x = -Math.sin(a) * 0.14;
    group.add(plume);
    fountainPlumes.push({ mesh: plume, baseH, phase: i * 0.55 });
  }

  // Subtle modern Downtown Dubai waterfront pavilions strictly on outer promenade (r = 1.13)
  const pavGlassMat = new THREE.MeshStandardMaterial({
    color: 0x5c8fb0,
    emissive: new THREE.Color(0xffe09e),
    emissiveIntensity: 0.12,
    roughness: 0.22,
    metalness: 0.45,
  });
  nightMats.push({
    material: pavGlassMat,
    dayIntensity: 0.12,
    sunsetIntensity: 0.72,
    nightIntensity: 1.65,
  });

  for (const angle of [2.82, 5.96]) {
    const pav = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.072, 0.22), pavGlassMat);
    body.position.y = 0.062;
    body.castShadow = true;
    pav.add(body);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.014, 0.255), stoneMat);
    canopy.position.y = 0.104;
    canopy.castShadow = true;
    pav.add(canopy);
    pav.position.set(Math.cos(angle) * 1.135, 0, Math.sin(angle) * 1.135);
    pav.rotation.y = -angle;
    group.add(pav);
  }

  // Landscaped date palms inside travertine planters along outer promenade (clear of bridges & pavilions)
  const planterGeo = new THREE.CylinderGeometry(0.055, 0.062, 0.032, 12);
  for (const a of [0.22, 1.68, 2.25, 3.40, 4.78, 5.38]) {
    const px = Math.cos(a) * 1.145;
    const pz = Math.sin(a) * 1.145;
    const planter = new THREE.Mesh(planterGeo, warmStoneMat);
    planter.position.set(px, 0.04, pz);
    group.add(planter);

    const palm = createMiniTree("palm", 0.64);
    palm.position.set(px, 0.048, pz);
    group.add(palm);
  }

  // Illuminated waterfront promenade bollard lights
  const bollardGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: new THREE.Color(0xffd278),
    emissiveIntensity: 0.15,
    roughness: 0.25,
  });
  nightMats.push({
    material: bollardGlowMat,
    dayIntensity: 0.15,
    sunsetIntensity: 0.9,
    nightIntensity: 2.1,
  });
  const bollardGeo = new THREE.CylinderGeometry(0.011, 0.013, 0.055, 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.08;
    const b = new THREE.Mesh(bollardGeo, bollardGlowMat);
    b.position.set(Math.cos(a) * 1.08, 0.055, Math.sin(a) * 1.08);
    group.add(b);
  }

  // Pulsing Red Aircraft Warning Beacon at spire tip (placed upfront so Box3 framing locks immediately)
  const TOWER_BASE_Y = 0.088;
  const TOWER_HEIGHT = 4.45;
  const SPIRE_TOP_Y = TOWER_BASE_Y + TOWER_HEIGHT; // 4.538

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff5a36,
    emissive: new THREE.Color(0xff3818),
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), beaconMat);
  beacon.position.set(0, SPIRE_TOP_Y + 0.014, 0);
  group.add(beacon);

  // Architectural Night Facade Uplights (off in Day, glowing dramatically in Sunset/Night)
  const uplightWarm = new THREE.PointLight(0xffdfb0, 0, 5.2, 1.35);
  uplightWarm.position.set(0.62, 0.85, 0.62);
  group.add(uplightWarm);

  const uplightCool = new THREE.PointLight(0x9ed8ff, 0, 5.8, 1.3);
  uplightCool.position.set(-0.55, 2.35, 0.55);
  group.add(uplightCool);

  // Subtle decorative base collar ring for visual polish around tower entrance
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.008, 8, 48), trimMetalMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.092;
  group.add(baseRing);

  // Mount optimized Draco+WebP Burj Khalifa .glb (74 KB) at dramatic soaring height
  const mounted = mountNormalizedGlb({
    url: "/models/burj-khalifa.glb",
    parent: group,
    targetHeight: TOWER_HEIGHT,
    baseY: TOWER_BASE_Y,
    rotationY: 0.42,
    roughnessFloor: 0.18,
    metalnessCeil: 0.72,
    onMeshLoaded: (wrapper, info) => {
      // Lock beacon cleanly onto exact spire needle apex
      beacon.position.y = info.box.max.y + 0.014;

      // Wire material-aware architectural night illumination onto the GLB's PBR glass, metal & concrete
      wrapper.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
          const name = (mat.name || "").toLowerCase();
          const isGlass = name.includes("windo");
          const isConcrete = name.includes("concrete");

          if (isGlass) {
            mat.color.lerp(new THREE.Color(0xeaf5ff), 0.14);
            mat.emissive.setHex(0xffe4b5);
            if (mat.map && !mat.emissiveMap) mat.emissiveMap = mat.map;
            nightMats.push({
              material: mat,
              dayIntensity: 0.04,
              sunsetIntensity: 0.36,
              nightIntensity: 0.92,
            });
          } else if (isConcrete) {
            mat.emissive.setHex(0xffdfb0);
            if (mat.map && !mat.emissiveMap) mat.emissiveMap = mat.map;
            nightMats.push({
              material: mat,
              dayIntensity: 0.0,
              sunsetIntensity: 0.12,
              nightIntensity: 0.24,
            });
          } else {
            // Sleek silver spire & aluminum mullions — subtle cool architectural rim glow at night
            mat.emissive.setHex(0xa8d4ff);
            nightMats.push({
              material: mat,
              dayIntensity: 0.0,
              sunsetIntensity: 0.1,
              nightIntensity: 0.24,
            });
          }
        }
      });
      applyNightMaterials(nightMats, currentMode);
    },
  });

  const applyLights = (mode: LightingMode) => {
    currentMode = mode;
    applyNightMaterials(nightMats, mode);
    uplightWarm.intensity = mode === "night" ? 3.2 : mode === "sunset" ? 1.4 : 0;
    uplightCool.intensity = mode === "night" ? 2.6 : mode === "sunset" ? 0.9 : 0;
  };

  return {
    group,
    setLighting: applyLights,
    update: (elapsed, mode) => {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
      beaconMat.emissiveIntensity = mode === "night" ? 1.1 + pulse * 2.4 : 0.35 + pulse * 0.65;

      // Choreographed Dubai Fountain wave motion
      for (const f of fountainPlumes) {
        const wave = 0.62 + 0.46 * Math.sin(elapsed * 2.6 + f.phase);
        const h = f.baseH * wave;
        f.mesh.scale.y = h;
        f.mesh.position.y = 0.045 + h * 0.5;
      }
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}

/**
 * 02 — BIG BEN / ELIZABETH TOWER (London, UK)
 * HYBRID: Optimized Draco+WebP `big-ben.glb` (90 KB, 21.5k tris — razor-sharp Gothic Revival
 * Elizabeth Tower with 4 golden clock dials, properly seated dormered slate spire, zero colliding
 * side wing!) mounted atop a custom River Thames & Victoria Embankment diorama with Victorian lamps.
 */
export function buildBigBen(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  let currentMode: LightingMode = "day";

  const TZ = -0.06;
  const TERRACE_Y = 0.062;
  const TOWER_HEIGHT = 2.72;

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x6f8f63,
    rimColor: 0x1e355e,
  });
  group.add(plinth);

  // River Thames cleanly clipped to circular plinth chord (+Z front edge)
  const thamesShape = new THREE.Shape();
  const R = 1.215;
  const chordZ = 0.58;
  const startAngle = Math.asin(chordZ / R);
  const endAngle = Math.PI - startAngle;
  thamesShape.absarc(0, 0, R, startAngle, endAngle, false);
  thamesShape.closePath();
  const thamesGeo = new THREE.ShapeGeometry(thamesShape, 36);
  thamesGeo.rotateX(Math.PI / 2);
  const thamesMat = new THREE.MeshStandardMaterial({
    color: 0x25658a,
    roughness: 0.14,
    metalness: 0.32,
    side: THREE.DoubleSide,
  });
  const thames = new THREE.Mesh(thamesGeo, thamesMat);
  thames.position.y = 0.032;
  group.add(thames);

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xe3cfa7,
    roughness: 0.76,
  });
  const trimStoneMat = new THREE.MeshStandardMaterial({
    color: 0xcab082,
    roughness: 0.8,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x222c38,
    roughness: 0.45,
    metalness: 0.65,
  });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff3cf,
    emissive: new THREE.Color(0xffcf6e),
    emissiveIntensity: 0.2,
    roughness: 0.2,
  });
  nightMats.push({
    material: lampGlowMat,
    dayIntensity: 0.2,
    sunsetIntensity: 0.95,
    nightIntensity: 2.3,
  });

  // Victoria Embankment stone wall + coping + 4 Victorian lamp posts (strictly inside plinth)
  const embankment = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.072, 0.056), trimStoneMat);
  embankment.position.set(0, 0.061, 0.555);
  embankment.receiveShadow = true;
  group.add(embankment);

  const coping = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.018, 0.078), stoneMat);
  coping.position.set(0, 0.104, 0.555);
  group.add(coping);

  for (const lx of [-0.74, -0.26, 0.26, 0.74]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.14, 6), ironMat);
    post.position.set(lx, 0.18, 0.535);
    group.add(post);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), lampGlowMat);
    globe.position.set(lx, 0.26, 0.535);
    group.add(globe);
  }

  // Tiered Westminster Limestone Plaza Terrace beneath Elizabeth Tower (zero overhanging/colliding side wings!)
  const outerPlaza = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.036, 0.86), trimStoneMat);
  outerPlaza.position.set(0, 0.042, TZ);
  outerPlaza.receiveShadow = true;
  group.add(outerPlaza);

  const innerPlaza = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.018, 0.68), stoneMat);
  innerPlaza.position.set(0, 0.061, TZ);
  innerPlaza.receiveShadow = true;
  group.add(innerPlaza);

  // Subtle paved walkway connecting the Westminster plaza to Victoria Embankment
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.24), stoneMat);
  walkway.position.set(0, 0.036, 0.44);
  walkway.receiveShadow = true;
  group.add(walkway);

  // Architectural Night Uplight & Warm Ayrton Lantern Glow
  const facadeUplight = new THREE.PointLight(0xffd488, 0, 3.8, 1.45);
  facadeUplight.position.set(0.42, 0.95, 0.52);
  group.add(facadeUplight);

  const ayrtonLight = new THREE.PointLight(0xffcf68, 0, 2.2, 1.5);
  ayrtonLight.position.set(0, TERRACE_Y + TOWER_HEIGHT * 0.8, TZ + 0.18);
  group.add(ayrtonLight);

  // Mount optimized Draco+WebP Elizabeth Tower .glb (90 KB, 21.5k tris)
  const mounted = mountNormalizedGlb({
    url: "/models/big-ben.glb",
    parent: group,
    targetHeight: TOWER_HEIGHT,
    baseY: TERRACE_Y,
    offsetX: 0,
    offsetZ: TZ,
    roughnessFloor: 0.48,
    metalnessCeil: 0.35,
    onMeshLoaded: (wrapper) => {
      wrapper.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
          // Use diffuse map as emissiveMap so bright cream clock dials & golden tracery glow warmly at night
          mat.emissive.setHex(0xffe0a3);
          if (mat.map && !mat.emissiveMap) {
            mat.emissiveMap = mat.map;
          }
          nightMats.push({
            material: mat,
            dayIntensity: 0.0,
            sunsetIntensity: 0.22,
            nightIntensity: 0.62,
          });
        }
      });
      applyNightMaterials(nightMats, currentMode);
    },
  });

  // Manicured Parliament Square Plane Trees (strictly clear of plaza & embankment)
  for (const [x, z, s] of [
    [-0.78, -0.34, 0.82],
    [0.78, -0.34, 0.8],
    [-0.74, 0.2, 0.74],
    [0.74, 0.2, 0.76],
  ] as const) {
    const tree = createMiniTree("round", s);
    tree.position.set(x, 0.025, z);
    group.add(tree);
  }

  const applyLights = (mode: LightingMode) => {
    currentMode = mode;
    applyNightMaterials(nightMats, mode);
    facadeUplight.intensity = mode === "night" ? 2.8 : mode === "sunset" ? 1.2 : 0;
    ayrtonLight.intensity = mode === "night" ? 1.8 : mode === "sunset" ? 0.7 : 0;
  };

  return {
    group,
    setLighting: applyLights,
    update: (elapsed, mode) => {
      if (mode === "night") {
        const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.2);
        ayrtonLight.intensity = 1.65 + pulse * 0.65;
      }
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}

/**
 * 03 — EIFFEL TOWER (Paris, France)
 * HYBRID: Optimized Draco+WebP `eiffel-tower.glb` (296 KB, authentic lattice silhouette & arches)
 * mounted atop a manicured Champ de Mars Parisian plaza with gravel cross-paths, garden trees,
 * warm brass lamps, golden night facade illumination, and iconic hourly twinkling sparkles.
 */
export function buildEiffelTower(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  let currentMode: LightingMode = "day";

  const TOWER_BASE_Y = 0.046;
  const TOWER_HEIGHT = 2.75;

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x6f9662,
    rimColor: 0x3b2c2a,
  });
  group.add(plinth);

  const gravelMat = new THREE.MeshStandardMaterial({ color: 0xe6d9c3, roughness: 0.9 });
  const trimStoneMat = new THREE.MeshStandardMaterial({ color: 0xd4c3a8, roughness: 0.85 });

  // Central Champ de Mars gravel esplanade beneath the four piers (footprint ~1.19 x 1.19)
  const centerPad = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.024, 1.32), trimStoneMat);
  centerPad.position.y = 0.032;
  centerPad.receiveShadow = true;
  group.add(centerPad);

  const pathA = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.022, 0.34), gravelMat);
  pathA.position.y = 0.028;
  pathA.receiveShadow = true;
  group.add(pathA);

  const pathB = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.022, 2.14), gravelMat);
  pathB.position.y = 0.028;
  pathB.receiveShadow = true;
  group.add(pathB);

  // Warm golden Champ de Mars lamp globes around outer esplanade corners
  const ironLampMat = new THREE.MeshStandardMaterial({
    color: 0x262a2e,
    roughness: 0.45,
    metalness: 0.6,
  });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: new THREE.Color(0xffc966),
    emissiveIntensity: 0.18,
    roughness: 0.2,
  });
  nightMats.push({
    material: lampGlowMat,
    dayIntensity: 0.18,
    sunsetIntensity: 0.95,
    nightIntensity: 2.2,
  });

  for (const [lx, lz] of [
    [0.72, 0.72],
    [-0.72, 0.72],
    [0.72, -0.72],
    [-0.72, -0.72],
  ] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.014, 0.15, 6), ironLampMat);
    post.position.set(lx, 0.115, lz);
    group.add(post);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), lampGlowMat);
    globe.position.set(lx, 0.2, lz);
    group.add(globe);
  }

  // Twinkling Parisian night sparkles positioned cleanly along the tower taper
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffe29c,
    emissive: new THREE.Color(0xffbd4a),
    emissiveIntensity: 0.0,
    transparent: true,
    opacity: 0.92,
  });
  nightMats.push({
    material: glowMat,
    dayIntensity: 0.0,
    sunsetIntensity: 0.7,
    nightIntensity: 2.3,
  });

  const sparkleMeshes: THREE.Mesh[] = [];
  const sparkleGeo = new THREE.SphereGeometry(0.015, 6, 6);
  for (let i = 0; i < 24; i++) {
    const t = (i + 0.5) / 24;
    const y = TOWER_BASE_Y + 0.18 + t * (TOWER_HEIGHT * 0.78);
    const r = 0.5 * (1 - t) * (1 - t * 0.52) + 0.065;
    const ang = i * 2.39996;
    const sp = new THREE.Mesh(sparkleGeo, glowMat);
    sp.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    sp.visible = false;
    group.add(sp);
    sparkleMeshes.push(sp);
  }

  // Warm golden night floodlights illuminating the wrought-iron lattice
  const uplightA = new THREE.PointLight(0xffcb70, 0, 4.4, 1.35);
  uplightA.position.set(0.56, 0.9, 0.56);
  group.add(uplightA);

  const uplightB = new THREE.PointLight(0xffd78c, 0, 3.8, 1.4);
  uplightB.position.set(-0.48, 1.85, -0.48);
  group.add(uplightB);

  // Mount optimized Draco+WebP Eiffel Tower .glb (296 KB)
  const mounted = mountNormalizedGlb({
    url: "/models/eiffel-tower.glb",
    parent: group,
    targetHeight: TOWER_HEIGHT,
    baseY: TOWER_BASE_Y,
    roughnessFloor: 0.44,
    metalnessCeil: 0.55,
    onMeshLoaded: (wrapper) => {
      wrapper.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
          const name = (mat.name || "").toLowerCase();
          if (name.includes("concrete")) {
            mat.emissive.setHex(0xffe1a8);
            nightMats.push({
              material: mat,
              dayIntensity: 0.0,
              sunsetIntensity: 0.12,
              nightIntensity: 0.28,
            });
          } else {
            // Iconic Eiffel warm bronze-iron hue + Parisian golden night floodlit glow
            mat.color.lerp(new THREE.Color(0x9b7a5e), 0.35);
            mat.emissive.setHex(0xffc966);
            nightMats.push({
              material: mat,
              dayIntensity: 0.0,
              sunsetIntensity: 0.24,
              nightIntensity: 0.62,
            });
          }
        }
      });
      applyNightMaterials(nightMats, currentMode);
    },
  });

  // Manicured Champ de Mars trees placed cleanly outside the central esplanade
  for (const [x, z, s] of [
    [0.92, 0.52, 0.76],
    [-0.92, 0.52, 0.74],
    [0.92, -0.52, 0.74],
    [-0.92, -0.52, 0.78],
    [0.52, 0.92, 0.72],
    [-0.52, 0.92, 0.74],
    [0.52, -0.92, 0.72],
    [-0.52, -0.92, 0.72],
  ] as const) {
    const t = createMiniTree("round", s);
    t.position.set(x, 0.025, z);
    group.add(t);
  }

  return {
    group,
    setLighting: (mode) => {
      currentMode = mode;
      applyNightMaterials(nightMats, mode);
      const visible = mode !== "day";
      for (const s of sparkleMeshes) s.visible = visible;
      uplightA.intensity = mode === "night" ? 3.0 : mode === "sunset" ? 1.3 : 0;
      uplightB.intensity = mode === "night" ? 2.2 : mode === "sunset" ? 0.8 : 0;
    },
    update: (elapsed, mode) => {
      if (mode === "day") return;
      sparkleMeshes.forEach((s, idx) => {
        const twinkle = 0.65 + 0.55 * Math.sin(elapsed * 5.2 + idx * 1.7);
        s.scale.setScalar(twinkle);
      });
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}

/**
 * 04 — CHRIST THE REDEEMER (Rio de Janeiro, Brazil)
 * HYBRID: Optimized sculpted Draco+WebP `christ-the-redeemer.glb` (66 KB) mounted cleanly on a
 * solid truncated Mount Corcovado granite peak (zero floating overhang!) with stepped stone summit
 * terrace, balustrade parapet, Tijuca tropical rainforest, drifting clouds, and night floodlights.
 */
export function buildChristTheRedeemer(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];
  let currentMode: LightingMode = "day";

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x3b6e44,
    rimColor: 0x263829,
  });
  group.add(plinth);

  // Solid truncated granite Mount Corcovado peak (top radius 0.55 > terrace bottom 0.47 = ZERO overhang!)
  const peakMat = new THREE.MeshStandardMaterial({
    color: 0x6f7976,
    roughness: 0.9,
    flatShading: true,
  });
  const peakDarkMat = new THREE.MeshStandardMaterial({
    color: 0x5c6663,
    roughness: 0.92,
    flatShading: true,
  });

  const mainPeak = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.96, 0.54, 12), peakMat);
  mainPeak.position.y = 0.29; // base y=0.02, solid flat summit plateau y=0.56 (radius 0.54)
  mainPeak.castShadow = true;
  mainPeak.receiveShadow = true;
  group.add(mainPeak);

  // Sculpted granite buttress outcrops around the lower slopes for organic Corcovado profile
  for (const [angle, dist, rTop, rBot, h] of [
    [0.45, 0.48, 0.14, 0.36, 0.38],
    [1.75, 0.46, 0.16, 0.38, 0.34],
    [3.05, 0.50, 0.14, 0.35, 0.36],
    [4.45, 0.48, 0.15, 0.37, 0.33],
    [5.60, 0.46, 0.14, 0.34, 0.32],
  ] as const) {
    const crag = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, h, 7),
      peakDarkMat
    );
    crag.position.set(Math.cos(angle) * dist, 0.02 + h * 0.5, Math.sin(angle) * dist);
    crag.rotation.y = angle;
    crag.castShadow = true;
    crag.receiveShadow = true;
    group.add(crag);
  }

  // Properly seated Corcovado stone viewing deck (bottom r=0.47 sits squarely inside granite plateau r=0.54!)
  const terraceStoneMat = new THREE.MeshStandardMaterial({ color: 0xc9c2b6, roughness: 0.8 });
  const parapetMat = new THREE.MeshStandardMaterial({ color: 0xdad4c8, roughness: 0.76 });

  const terrace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.41, 0.47, 0.1, 20),
    terraceStoneMat
  );
  terrace.position.y = 0.59; // y=0.54..0.64, embedded 0.02 into peak top y=0.56
  terrace.castShadow = true;
  terrace.receiveShadow = true;
  group.add(terrace);

  // Crisp stone parapet rim around the observation deck
  const parapet = new THREE.Mesh(new THREE.TorusGeometry(0.405, 0.015, 8, 28), parapetMat);
  parapet.rotation.x = Math.PI / 2;
  parapet.position.y = 0.648;
  group.add(parapet);

  // Stepped stone entrance stairway projecting cleanly along the +Z granite slope up to the viewing deck
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.22 - s * 0.01, 0.06, 0.14),
      terraceStoneMat
    );
    step.position.set(0, 0.33 + s * 0.062, 0.74 - s * 0.068);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // Warm Rio de Janeiro night floodlights on the statue
  const statueUplight = new THREE.PointLight(0xffe1a6, 0, 3.8, 1.4);
  statueUplight.position.set(0.38, 1.15, 0.52);
  group.add(statueUplight);

  // Mount optimized sculpted Christ the Redeemer .glb (66 KB Draco + WebP)
  const mounted = mountNormalizedGlb({
    url: "/models/christ-the-redeemer.glb",
    parent: group,
    targetHeight: 1.34,
    baseY: 0.635,
    roughnessFloor: 0.55,
    onMeshLoaded: (wrapper) => {
      wrapper.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
          mat.emissive.setHex(0xffe3b3);
          if (mat.map && !mat.emissiveMap) mat.emissiveMap = mat.map;
          nightMats.push({
            material: mat,
            dayIntensity: 0.0,
            sunsetIntensity: 0.18,
            nightIntensity: 0.45,
          });
        }
      });
      applyNightMaterials(nightMats, currentMode);
    },
  });

  // Lush Tijuca tropical trees standing cleanly on the outer jungle base (outside granite mountain foot)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.16;
    const distFromFront = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)));
    if (distFromFront < 0.28) continue;
    const t = createMiniTree("round", 0.72 + (i % 3) * 0.14);
    t.position.set(Math.cos(a) * 1.05, 0.025, Math.sin(a) * 1.05);
    group.add(t);
  }

  // Gently drifting Rio clouds
  const cloudGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    transparent: true,
    opacity: 0.76,
  });
  for (let c = 0; c < 3; c++) {
    const puff = new THREE.Group();
    const angle = (c / 3) * Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.075 + (k === 1 ? 0.025 : 0), 10, 10),
        cloudMat
      );
      s.position.set((k - 1) * 0.075, k === 1 ? 0.02 : 0, 0);
      puff.add(s);
    }
    puff.position.set(Math.cos(angle) * 0.88, 1.08 + c * 0.2, Math.sin(angle) * 0.88);
    cloudGroup.add(puff);
  }
  group.add(cloudGroup);

  return {
    group,
    setLighting: (mode) => {
      currentMode = mode;
      applyNightMaterials(nightMats, mode);
      statueUplight.intensity = mode === "night" ? 2.8 : mode === "sunset" ? 1.1 : 0;
    },
    update: (elapsed) => {
      cloudGroup.rotation.y = elapsed * 0.12;
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}
