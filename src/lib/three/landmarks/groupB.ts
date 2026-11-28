import * as THREE from "three";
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
 * 05 — CHICHEN ITZA / EL CASTILLO (Yucatán, Mexico)
 * HYBRID: Decimated Draco+WebP `chichen-itza.glb` (real stepped staircases, Maya masonry & triple-bay temple) on Yucatán palm plinth.
 */
export function buildChichenItza(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x6e8f4e,
    rimColor: 0x3b1f3e,
  });
  group.add(plinth);

  const mounted = mountNormalizedGlb({
    url: "/models/chichen-itza.glb",
    parent: group,
    targetMaxDim: 1.72,
    baseY: 0.025,
    roughnessFloor: 0.78,
  });

  // Subtle warm temple summit braziers glowing at sunset/night
  const brazierMat = new THREE.MeshStandardMaterial({
    color: 0xffb347,
    emissive: new THREE.Color(0xff6b1a),
    emissiveIntensity: 0.15,
  });
  nightMats.push({
    material: brazierMat,
    dayIntensity: 0.15,
    sunsetIntensity: 1.1,
    nightIntensity: 2.3,
  });
  for (const dx of [-0.16, 0.16]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), brazierMat);
    b.position.set(dx, 0.07, 0.88);
    group.add(b);
  }

  for (const [x, z] of [
    [0.92, 0.78],
    [-0.92, 0.78],
    [0.92, -0.78],
    [-0.92, -0.78],
  ]) {
    const p = createMiniTree("palm", 0.72);
    p.position.set(x, 0.02, z);
    group.add(p);
  }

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
 * 06 — MOUNT FUJI (Honshu, Japan)
 * Upgraded Procedural: cone shifted back (r=0.86, z=-0.20) so Lake Kawaguchi & curved-kasagi Torii sit cleanly in front.
 */
export function buildMountFuji(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x6d8e6b,
    rimColor: 0x3b2d54,
  });
  group.add(plinth);

  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const r = 0.86 * Math.pow(1 - t * 0.82, 1.55);
    const y = t * 1.24;
    points.push(new THREE.Vector2(r, y));
  }
  points.push(new THREE.Vector2(0.07, 1.16));
  points.push(new THREE.Vector2(0.0, 1.14));

  const volcanoGeo = new THREE.LatheGeometry(points, 40);
  const pos = volcanoGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const lowColor = new THREE.Color(0x525d7d);
  const midColor = new THREE.Color(0x7c7fa3);
  const snowColor = new THREE.Color(0xfbfcff);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const snowLine = 0.78 + Math.sin(angle * 7) * 0.06 + Math.cos(angle * 11) * 0.028;

    if (y > snowLine) {
      const blend = Math.min(1, (y - snowLine) / 0.11);
      tmp.copy(midColor).lerp(snowColor, blend);
    } else {
      const t = Math.min(1, y / snowLine);
      tmp.copy(lowColor).lerp(midColor, t);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  volcanoGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const volcano = new THREE.Mesh(
    volcanoGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.82,
      metalness: 0.04,
    })
  );
  volcano.position.set(0, 0.02, -0.2);
  volcano.castShadow = true;
  volcano.receiveShadow = true;
  group.add(volcano);

  // Clean Lake Kawaguchi in front of foothills (zero skirt overlap!)
  const lake = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 32),
    new THREE.MeshStandardMaterial({
      color: 0x4ca6c4,
      roughness: 0.1,
      metalness: 0.38,
    })
  );
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(0, 0.032, 0.74);
  group.add(lake);

  // Iconic Vermilion Shinto Torii Gate with curved upturned kasagi lintel
  const toriiMat = new THREE.MeshStandardMaterial({ color: 0xde3b26, roughness: 0.45 });
  const toriiDark = new THREE.MeshStandardMaterial({ color: 0x1c1d22, roughness: 0.5 });
  const torii = new THREE.Group();
  for (const dx of [-0.1, 0.1]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.019, 0.27, 8), toriiMat);
    pillar.position.set(dx, 0.135, 0);
    torii.add(pillar);
  }
  const nuki = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.022), toriiMat);
  nuki.position.y = 0.21;
  torii.add(nuki);
  const kasagi = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.026, 0.036), toriiDark);
  kasagi.position.y = 0.27;
  torii.add(kasagi);
  for (const sx of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.022, 0.034), toriiDark);
    tip.position.set(sx * 0.18, 0.282, 0);
    tip.rotation.z = sx * 0.22;
    torii.add(tip);
  }
  torii.position.set(0, 0.025, 0.9);
  group.add(torii);

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xffe49e,
    emissive: new THREE.Color(0xffb84d),
    emissiveIntensity: 0.12,
  });
  nightMats.push({
    material: lampMat,
    dayIntensity: 0.12,
    sunsetIntensity: 0.85,
    nightIntensity: 2.2,
  });
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.04), lampMat);
  lamp.position.set(0.24, 0.09, 0.86);
  group.add(lamp);

  for (const [x, z, s] of [
    [-0.64, 0.64, 0.95],
    [-0.86, 0.3, 0.82],
    [0.64, 0.62, 0.92],
    [0.86, 0.26, 0.78],
  ] as [number, number, number][]) {
    const sakura = createMiniTree("sakura", s);
    sakura.position.set(x, 0.02, z);
    group.add(sakura);
  }

  // Multi-puff orbiting clouds
  const cloudRing = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    transparent: true,
    opacity: 0.74,
  });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const cluster = new THREE.Group();
    for (let k = -1; k <= 1; k++) {
      const c = new THREE.Mesh(
        new THREE.SphereGeometry(k === 0 ? 0.095 : 0.07, 10, 10),
        cloudMat
      );
      c.scale.set(1.3, 0.6, 0.95);
      c.position.set(k * 0.08, k === 0 ? 0.02 : 0, 0);
      cluster.add(c);
    }
    cluster.position.set(Math.cos(a) * 0.68, 0.88 + (i % 2) * 0.14, Math.sin(a) * 0.68 - 0.2);
    cloudRing.add(cluster);
  }
  group.add(cloudRing);

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: (elapsed) => {
      cloudRing.rotation.y = elapsed * 0.14;
    },
    dispose: () => disposeGroup(group),
  };
}

/**
 * 07 — GREAT PYRAMID OF GIZA (Giza, Egypt)
 * Upgraded Procedural: flush gold pyramidion capstone (exact geometric slope match, zero overhang), companion pyramids & crescent dunes.
 */
export function buildGreatPyramid(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0xe6c385,
    rimColor: 0x5c2f14,
  });
  group.add(plinth);

  const stoneTex = createStoneTexture("#DFB46C", "rgba(130,85,30,0.34)", 26);
  const limestoneMat = new THREE.MeshStandardMaterial({
    color: 0xe5bc77,
    map: stoneTex,
    roughness: 0.85,
  });

  // Main Great Pyramid frustum + flush gilded capstone (exact slope match: baseR=0.95, totalH=1.28, split at y=1.08)
  const totalH = 1.28;
  const capH = 0.22;
  const bodyH = totalH - capH;
  const baseR = 0.95;
  const splitR = baseR * (capH / totalH);

  const mainBody = new THREE.Mesh(
    new THREE.CylinderGeometry(splitR, baseR, bodyH, 4),
    limestoneMat
  );
  mainBody.rotation.y = Math.PI / 4;
  mainBody.position.set(0.08, 0.02 + bodyH / 2, 0.04);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf4c44e,
    emissive: new THREE.Color(0xd99b26),
    emissiveIntensity: 0.12,
    roughness: 0.22,
    metalness: 0.84,
  });
  nightMats.push({
    material: goldMat,
    dayIntensity: 0.12,
    sunsetIntensity: 0.48,
    nightIntensity: 0.8,
  });
  const cap = new THREE.Mesh(new THREE.ConeGeometry(splitR, capH, 4), goldMat);
  cap.rotation.y = Math.PI / 4;
  cap.position.set(0.08, 0.02 + bodyH + capH / 2, 0.04);
  cap.castShadow = true;
  group.add(cap);

  // Companion Queen's Pyramids
  const small1 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.48, 4), limestoneMat);
  small1.rotation.y = Math.PI / 4;
  small1.position.set(-0.68, 0.26, -0.42);
  small1.castShadow = true;
  group.add(small1);

  const small2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 4), limestoneMat);
  small2.rotation.y = Math.PI / 4;
  small2.position.set(-0.78, 0.19, 0.16);
  small2.castShadow = true;
  group.add(small2);

  // Sculpted angular barchan desert ridges
  const duneMat = new THREE.MeshStandardMaterial({
    color: 0xdcb46e,
    roughness: 0.9,
    flatShading: true,
  });
  for (const [x, z, r, rot] of [
    [0.72, -0.56, 0.34, 0.4],
    [-0.34, 0.78, 0.3, -0.6],
    [0.54, 0.72, 0.22, 0.9],
  ]) {
    const dune = new THREE.Mesh(new THREE.ConeGeometry(r, 0.14, 5), duneMat);
    dune.scale.set(1.5, 1, 0.75);
    dune.rotation.y = rot;
    dune.position.set(x, 0.08, z);
    group.add(dune);
  }

  for (const [x, z] of [
    [-0.56, 0.76],
    [-0.4, 0.86],
  ]) {
    const palm = createMiniTree("palm", 0.62);
    palm.position.set(x, 0.02, z);
    group.add(palm);
  }

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: () => {},
    dispose: () => disposeGroup(group),
  };
}

/**
 * 08 — STATUE OF LIBERTY (New York, USA)
 * HYBRID: Optimized sculpted Draco+WebP `statue-of-liberty.glb` mounted atop our custom 11-point Fort Wood star bastion + granite pedestal + animated torch beacon!
 */
export function buildStatueOfLiberty(): BuiltLandmark {
  const group = new THREE.Group();
  const nightMats: NightMatEntry[] = [];

  const { group: plinth } = createDioramaPlinth({
    topColor: 0x2a7691,
    rimColor: 0x14453d,
    isWater: true,
  });
  group.add(plinth);

  const graniteMat = new THREE.MeshStandardMaterial({ color: 0xc9bfa8, roughness: 0.82 });
  const darkGraniteMat = new THREE.MeshStandardMaterial({ color: 0xa1957d, roughness: 0.86 });

  // 11-pointed Star Fort Wood Bastion
  const starShape = new THREE.Shape();
  const spikes = 11;
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? 0.72 : 0.52;
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const fortGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.16, bevelEnabled: false });
  fortGeo.rotateX(-Math.PI / 2);
  const fort = new THREE.Mesh(fortGeo, darkGraniteMat);
  fort.position.y = 0.02;
  fort.castShadow = true;
  group.add(fort);

  // Classical Tiered Granite Pedestal
  const ped1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.2, 0.54), graniteMat);
  ped1.position.y = 0.28;
  ped1.castShadow = true;
  group.add(ped1);

  const ped2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.34, 0.4), graniteMat);
  ped2.position.y = 0.55;
  ped2.castShadow = true;
  group.add(ped2);

  const pedCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.46), darkGraniteMat);
  pedCap.position.y = 0.74;
  group.add(pedCap);

  // Mount sculpted Lady Liberty Draco+WebP .glb hero cleanly atop pedestal
  const mounted = mountNormalizedGlb({
    url: "/models/statue-of-liberty.glb",
    parent: group,
    targetHeight: 1.48,
    baseY: 0.765,
    roughnessFloor: 0.48,
  });

  // Subtle animated golden torchlight halo
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xffc34d,
    emissive: new THREE.Color(0xff771a),
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.82,
  });
  nightMats.push({
    material: flameMat,
    dayIntensity: 0.9,
    sunsetIntensity: 1.7,
    nightIntensity: 2.8,
  });
  const torchGlow = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), flameMat);
  torchGlow.position.set(0.11, 2.2, 0.04);
  group.add(torchGlow);

  return {
    group,
    setLighting: (mode) => applyNightMaterials(nightMats, mode),
    update: (elapsed, mode) => {
      const flicker = 0.88 + 0.16 * Math.sin(elapsed * 9.5) + 0.08 * Math.cos(elapsed * 15.1);
      torchGlow.scale.setScalar(flicker);
      flameMat.emissiveIntensity =
        (mode === "night" ? 2.5 : mode === "sunset" ? 1.6 : 0.85) * flicker;
    },
    dispose: () => {
      mounted.cancel();
      disposeGroup(group);
    },
  };
}
