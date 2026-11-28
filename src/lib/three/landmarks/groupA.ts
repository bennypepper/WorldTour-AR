import * as THREE from "three";
import {
  applyNightMaterials,
  createClockDialTexture,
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
 * 01 — BURJ KHALIFA (Dubai, UAE)
 * Upgraded Procedural: brighter reflective glass (PMREM-ready), aluminum vertical mullions, spiral setbacks & fountain plaza.
 */
export function buildBurjKhalifa(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0xe6dcc8,
    rimColor: 0x162544,
  });
  group.add(plinth);

  const poolMat = new THREE.MeshStandardMaterial({
    color: 0x24a8cb,
    roughness: 0.12,
    metalness: 0.28,
  });
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.02, 48), poolMat);
  pool.position.y = 0.03;
  group.add(pool);

  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.62, 0.06, 24),
    new THREE.MeshStandardMaterial({ color: 0xede6d9, roughness: 0.7 })
  );
  island.position.y = 0.05;
  group.add(island);

  // Brighter sunlit silver-blue curtain wall so daylight reads gleaming instead of dark
  const winTex = createWindowGridTexture("#8BC1E2", "#FFF4C8", 10, 28);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe5f4ff,
    map: winTex.map,
    emissive: new THREE.Color(0xffe7a8),
    emissiveMap: winTex.emissiveMap,
    emissiveIntensity: 0.08,
    roughness: 0.2,
    metalness: 0.62,
  });
  nightMats.push({
    material: glassMat,
    dayIntensity: 0.08,
    sunsetIntensity: 0.5,
    nightIntensity: 1.45,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf0f5fa,
    roughness: 0.22,
    metalness: 0.82,
  });

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.185, 1.72, 6), glassMat);
  core.position.y = 0.92;
  core.castShadow = true;
  group.add(core);

  const wingHeights = [
    [0.4, 0.7, 1.0, 1.3, 1.56],
    [0.5, 0.8, 1.12, 1.4, 1.66],
    [0.6, 0.9, 1.22, 1.5, 1.74],
  ];

  for (let w = 0; w < 3; w++) {
    const angle = (w * Math.PI * 2) / 3 + Math.PI / 6;
    const tiers = wingHeights[w];
    tiers.forEach((h, idx) => {
      const dist = 0.285 - idx * 0.046;
      const radius = 0.108 - idx * 0.013;
      const cx = Math.cos(angle) * dist;
      const cz = Math.sin(angle) * dist;

      const tier = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.92, radius, h, 14),
        glassMat
      );
      tier.position.set(cx, h / 2 + 0.06, cz);
      tier.castShadow = true;
      group.add(tier);

      // Vertical silver-aluminum exterior mullion rib
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.014, h, 0.014), trimMat);
      fin.position.set(
        cx + Math.cos(angle) * radius * 0.96,
        h / 2 + 0.06,
        cz + Math.sin(angle) * radius * 0.96
      );
      group.add(fin);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.97, radius * 0.97, 0.02, 14),
        trimMat
      );
      cap.position.set(cx, h + 0.06, cz);
      group.add(cap);
    });
  }

  const upperTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.075, 0.3, 12), trimMat);
  upperTube.position.y = 1.92;
  group.add(upperTube);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.022, 0.32, 10), trimMat);
  spire.position.y = 2.2;
  group.add(spire);

  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xff5a36,
    emissive: new THREE.Color(0xff4220),
    emissiveIntensity: 0.6,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), beaconMat);
  beacon.position.y = 2.38;
  group.add(beacon);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    const palm = createMiniTree("palm", 0.72);
    palm.position.set(Math.cos(a) * 1.05, 0.02, Math.sin(a) * 1.05);
    group.add(palm);
  }

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: (elapsed, mode) => {
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.2);
      beaconMat.emissiveIntensity = mode === "night" ? 0.9 + pulse * 2.2 : 0.3 + pulse * 0.6;
    },
    dispose: () => disposeGroup(group),
  };
}

/**
 * 02 — BIG BEN / ELIZABETH TOWER (London, UK)
 * Upgraded Procedural: Thames water clipped cleanly inside plinth disc, Gothic lancet ribs, arched belfry louvers, corner pinnacles.
 */
export function buildBigBen(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x7c9a6e,
    rimColor: 0x1e355e,
  });
  group.add(plinth);

  // Thames river cleanly clipped to circular plinth chord (zero overhanging box!)
  const thamesShape = new THREE.Shape();
  const R = 1.21;
  const chordY = 0.58;
  const startAngle = Math.asin(chordY / R);
  const endAngle = Math.PI - startAngle;
  thamesShape.absarc(0, 0, R, startAngle, endAngle, false);
  thamesShape.closePath();
  const thamesGeo = new THREE.ShapeGeometry(thamesShape, 32);
  thamesGeo.rotateX(Math.PI / 2);
  const thames = new THREE.Mesh(
    thamesGeo,
    new THREE.MeshStandardMaterial({
      color: 0x2b6a8f,
      roughness: 0.16,
      metalness: 0.28,
      side: THREE.DoubleSide,
    })
  );
  thames.position.y = 0.032;
  group.add(thames);

  const stoneTex = createStoneTexture("#D9BD8B", "rgba(110,82,42,0.28)", 22);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xe8d0a4,
    map: stoneTex,
    roughness: 0.76,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: 0xb08e59,
    roughness: 0.82,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xdfb245,
    roughness: 0.3,
    metalness: 0.78,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    color: 0x324257,
    roughness: 0.5,
    metalness: 0.28,
  });

  // Adjacent Palace of Westminster wing
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.54, 0.42), stoneMat);
  wing.position.set(-0.5, 0.29, -0.05);
  wing.castShadow = true;
  group.add(wing);
  const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 4), slateMat);
  wingRoof.rotation.y = Math.PI / 4;
  wingRoof.scale.set(1.45, 1, 0.9);
  wingRoof.position.set(-0.5, 0.66, -0.05);
  group.add(wingRoof);

  // Main Tower Shaft
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.24, 0.46), stoneMat);
  shaft.position.set(0.08, 0.64, -0.05);
  shaft.castShadow = true;
  group.add(shaft);

  // Gothic corner buttresses + vertical lancet window ribs
  for (const dx of [-0.23, 0.23]) {
    for (const dz of [-0.23, 0.23]) {
      const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.058, 1.28, 0.058), darkStoneMat);
      buttress.position.set(0.08 + dx, 0.66, -0.05 + dz);
      group.add(buttress);
    }
  }
  for (const m of [-0.11, 0, 0.11]) {
    const mullionF = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1.12, 0.48), darkStoneMat);
    mullionF.position.set(0.08 + m, 0.64, -0.05);
    group.add(mullionF);
    const mullionS = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.12, 0.022), darkStoneMat);
    mullionS.position.set(0.08, 0.64, -0.05 + m);
    group.add(mullionS);
  }

  // Overhanging Clock Room housing
  const clockBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.56), stoneMat);
  clockBox.position.set(0.08, 1.44, -0.05);
  clockBox.castShadow = true;
  group.add(clockBox);

  for (const y of [1.22, 1.66]) {
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.038, 0.6), goldMat);
    trim.position.set(0.08, y, -0.05);
    group.add(trim);
  }

  // 4 Gothic corner pinnacles at clock gallery
  for (const dx of [-0.26, 0.26]) {
    for (const dz of [-0.26, 0.26]) {
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 4), goldMat);
      pin.position.set(0.08 + dx, 1.77, -0.05 + dz);
      group.add(pin);
    }
  }

  // 4 Illuminated Clock Dials + Animated Hands
  const dialTex = createClockDialTexture();
  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    emissive: new THREE.Color(0xffe7aa),
    emissiveMap: dialTex,
    emissiveIntensity: 0.16,
    roughness: 0.3,
  });
  nightMats.push({
    material: dialMat,
    dayIntensity: 0.16,
    sunsetIntensity: 0.65,
    nightIntensity: 1.4,
  });

  const handMat = new THREE.MeshStandardMaterial({ color: 0x16222b, roughness: 0.4 });
  const minuteHands: THREE.Object3D[] = [];

  const faces: { pos: [number, number, number]; rotY: number }[] = [
    { pos: [0.08, 1.44, 0.235], rotY: 0 },
    { pos: [0.08, 1.44, -0.335], rotY: Math.PI },
    { pos: [0.365, 1.44, -0.05], rotY: Math.PI / 2 },
    { pos: [-0.205, 1.44, -0.05], rotY: -Math.PI / 2 },
  ];

  for (const f of faces) {
    const faceGroup = new THREE.Group();
    faceGroup.position.set(...f.pos);
    faceGroup.rotation.y = f.rotY;

    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.35), dialMat);
    faceGroup.add(dial);

    const hourPivot = new THREE.Group();
    hourPivot.position.z = 0.008;
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.095, 0.006), handMat);
    hourHand.position.y = 0.04;
    hourPivot.add(hourHand);
    hourPivot.rotation.z = -Math.PI * 0.35;
    faceGroup.add(hourPivot);

    const minPivot = new THREE.Group();
    minPivot.position.z = 0.012;
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.135, 0.006), handMat);
    minHand.position.y = 0.06;
    minPivot.add(minHand);
    faceGroup.add(minPivot);
    minuteHands.push(minPivot);

    group.add(faceGroup);
  }

  // Open Arched Belfry + Steep Gothic Spire Roof
  const belfryCore = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), darkStoneMat);
  belfryCore.position.set(0.08, 1.79, -0.05);
  group.add(belfryCore);
  for (const dx of [-0.18, 0.18]) {
    for (const dz of [-0.18, 0.18]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 6), stoneMat);
      col.position.set(0.08 + dx, 1.79, -0.05 + dz);
      group.add(col);
    }
  }

  const spireRoof = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.5, 4), slateMat);
  spireRoof.rotation.y = Math.PI / 4;
  spireRoof.position.set(0.08, 2.13, -0.05);
  spireRoof.castShadow = true;
  group.add(spireRoof);

  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: new THREE.Color(0xffc95c),
    emissiveIntensity: 0.3,
  });
  nightMats.push({
    material: lanternMat,
    dayIntensity: 0.3,
    sunsetIntensity: 1.0,
    nightIntensity: 2.3,
  });
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.09, 8), lanternMat);
  lantern.position.set(0.08, 2.24, -0.05);
  group.add(lantern);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.14, 8), goldMat);
  finial.position.set(0.08, 2.44, -0.05);
  group.add(finial);

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: (elapsed) => {
      for (const hand of minuteHands) {
        hand.rotation.z = -elapsed * 0.45;
      }
    },
    dispose: () => disposeGroup(group),
  };
}

/**
 * 03 — EIFFEL TOWER (Paris, France)
 * Upgraded Procedural: full lower+upper lattice X-truss bracing, open truss-frame observation decks, twinkling night lights.
 */
export function buildEiffelTower(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x739c68,
    rimColor: 0x3b2c2a,
  });
  group.add(plinth);

  const pathMat = new THREE.MeshStandardMaterial({ color: 0xe6d9c3, roughness: 0.9 });
  const pathA = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.025, 0.34), pathMat);
  pathA.position.y = 0.024;
  group.add(pathA);
  const pathB = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.025, 2.05), pathMat);
  pathB.position.y = 0.024;
  group.add(pathB);

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x99735a,
    roughness: 0.48,
    metalness: 0.56,
  });
  const darkIronMat = new THREE.MeshStandardMaterial({
    color: 0x6b4d3c,
    roughness: 0.55,
    metalness: 0.5,
  });

  const addStrut = (
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    r1: number,
    r2: number,
    mat: THREE.Material = ironMat
  ) => {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(r2, r1, len, 6);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(p1).add(p2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    group.add(mesh);
  };

  // Smooth multi-station parabolic leg curve
  const levels = [
    { y: 0.04, half: 0.52, thick: 0.052 },
    { y: 0.32, half: 0.41, thick: 0.044 },
    { y: 0.54, half: 0.32, thick: 0.038 },
    { y: 1.04, half: 0.18, thick: 0.03 },
    { y: 1.5, half: 0.105, thick: 0.024 },
    { y: 1.94, half: 0.064, thick: 0.02 },
  ];

  const corners = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];

  for (let l = 0; l < levels.length - 1; l++) {
    const a = levels[l];
    const b = levels[l + 1];
    for (let c = 0; c < 4; c++) {
      const [sx, sz] = corners[c];
      const p1 = new THREE.Vector3(sx * a.half, a.y, sz * a.half);
      const p2 = new THREE.Vector3(sx * b.half, b.y, sz * b.half);
      addStrut(p1, p2, a.thick, b.thick, ironMat);

      // Diagonal X-truss lattice across ALL upper & mid segments (incl. lower piers)
      if (l >= 1) {
        const [nx, nz] = corners[(c + 1) % 4];
        const q1 = new THREE.Vector3(nx * a.half, a.y, nz * a.half);
        const q2 = new THREE.Vector3(nx * b.half, b.y, nz * b.half);
        addStrut(p1, q2, 0.011, 0.011, darkIronMat);
        addStrut(q1, p2, 0.011, 0.011, darkIronMat);
      }
    }
  }

  // 4 Decorative Base Arches
  for (let side = 0; side < 4; side++) {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.024, 8, 24, Math.PI),
      darkIronMat
    );
    const angle = (side * Math.PI) / 2;
    arch.rotation.y = angle;
    arch.position.set(Math.sin(angle) * 0.4, 0.14, Math.cos(angle) * 0.4);
    group.add(arch);
  }

  // Open Frame Observation Decks (4 hollow gallery beams instead of opaque dark slabs)
  const addOpenDeck = (y: number, span: number, h: number, thick: number) => {
    const half = span / 2;
    const beamX = new THREE.BoxGeometry(span, h, thick);
    const beamZ = new THREE.BoxGeometry(thick, h, span);
    for (const s of [-1, 1]) {
      const bx = new THREE.Mesh(beamX, darkIronMat);
      bx.position.set(0, y, s * half);
      bx.castShadow = true;
      group.add(bx);
      const bz = new THREE.Mesh(beamZ, darkIronMat);
      bz.position.set(s * half, y, 0);
      bz.castShadow = true;
      group.add(bz);
    }
    const floor = new THREE.Mesh(new THREE.BoxGeometry(span * 0.92, 0.02, span * 0.92), ironMat);
    floor.position.y = y - h * 0.35;
    group.add(floor);
  };

  addOpenDeck(0.55, 0.72, 0.075, 0.055);
  addOpenDeck(1.05, 0.44, 0.065, 0.045);
  addOpenDeck(1.96, 0.2, 0.075, 0.032);

  const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.072, 0.11, 12), ironMat);
  cupola.position.y = 2.05;
  group.add(cupola);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.02, 0.28, 8), ironMat);
  spire.position.y = 2.24;
  group.add(spire);

  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffd27d,
    emissive: new THREE.Color(0xffb84d),
    emissiveIntensity: 0.0,
    transparent: true,
    opacity: 0.9,
  });
  nightMats.push({
    material: glowMat,
    dayIntensity: 0.0,
    sunsetIntensity: 0.65,
    nightIntensity: 2.2,
  });

  const sparkleMeshes: THREE.Mesh[] = [];
  const sparkleGeo = new THREE.SphereGeometry(0.014, 6, 6);
  for (let i = 0; i < 24; i++) {
    const t = (i + 0.5) / 24;
    const y = 0.16 + t * 1.78;
    const r = 0.45 * (1 - t) * (1 - t * 0.45) + 0.07;
    const ang = i * 2.39996;
    const sp = new THREE.Mesh(sparkleGeo, glowMat);
    sp.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
    group.add(sp);
    sparkleMeshes.push(sp);
  }

  for (const [x, z] of [
    [0.78, 0.72],
    [-0.78, 0.72],
    [0.78, -0.72],
    [-0.78, -0.72],
  ]) {
    const t = createMiniTree("round", 0.8);
    t.position.set(x, 0.02, z);
    group.add(t);
  }

  return {
    group,
    setLighting: (mode) => {
      applyNightMaterials(nightMats, mode);
      const visible = mode !== "day";
      for (const s of sparkleMeshes) s.visible = visible;
    },
    update: (elapsed, mode) => {
      if (mode === "day") return;
      sparkleMeshes.forEach((s, idx) => {
        const twinkle = 0.65 + 0.55 * Math.sin(elapsed * 5.2 + idx * 1.7);
        s.scale.setScalar(twinkle);
      });
    },
    dispose: () => disposeGroup(group),
  };
}

/**
 * 04 — CHRIST THE REDEEMER (Rio de Janeiro, Brazil)
 * HYBRID: Optimized sculpted Draco+WebP `christ-the-redeemer.glb` (68 KB!) mounted atop custom Corcovado peak + Tijuca jungle + clouds.
 */
export function buildChristTheRedeemer(): BuiltLandmark {
  const group = new THREE.Group();

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x3b6e44,
    rimColor: 0x263829,
  });
  group.add(plinth);

  // Sculpted Mount Corcovado craggy granite peak
  const peakMat = new THREE.MeshStandardMaterial({
    color: 0x6f7976,
    roughness: 0.9,
    flatShading: true,
  });
  const peak = new THREE.Mesh(new THREE.ConeGeometry(1.04, 0.64, 10), peakMat);
  peak.position.y = 0.33;
  peak.castShadow = true;
  peak.receiveShadow = true;
  group.add(peak);

  const terrace = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, 0.12, 16),
    new THREE.MeshStandardMaterial({ color: 0xc2bcb0, roughness: 0.82 })
  );
  terrace.position.y = 0.62;
  terrace.receiveShadow = true;
  group.add(terrace);

  // Mount optimized sculpted Christ the Redeemer .glb (68 KB Draco + WebP)
  const mounted = mountNormalizedGlb({
    url: "/models/christ-the-redeemer.glb",
    parent: group,
    targetHeight: 1.32,
    baseY: 0.67,
    roughnessFloor: 0.55,
  });

  // Lush Tijuca tropical trees around the slope
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const t = createMiniTree("round", 0.78 + (i % 3) * 0.14);
    t.position.set(Math.cos(a) * 0.88, 0.06 + (i % 2) * 0.07, Math.sin(a) * 0.88);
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
    puff.position.set(Math.cos(angle) * 0.88, 1.05 + c * 0.2, Math.sin(angle) * 0.88);
    cloudGroup.add(puff);
  }
  group.add(cloudGroup);

  return {
    group,
    setLighting: () => {},
    update: (elapsed) => {
      cloudGroup.rotation.y = elapsed * 0.12;
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}
