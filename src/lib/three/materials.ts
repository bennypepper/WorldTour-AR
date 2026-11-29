import * as THREE from "three";
import type { LightingMode } from "@/types/worldtour";

export interface BuiltLandmark {
  group: THREE.Group;
  /** Called each frame with elapsed time in seconds */
  update: (elapsed: number, lighting: LightingMode) => void;
  /** Called whenever lighting mode switches */
  setLighting: (mode: LightingMode) => void;
  /** Disposes all geometries, materials, and procedural textures */
  dispose: () => void;
}

export type NightMatEntry = {
  material: THREE.MeshStandardMaterial;
  dayIntensity: number;
  sunsetIntensity: number;
  nightIntensity: number;
};

/**
 * Generates a subtle architectural window grid texture for skyscrapers.
 */
export function createWindowGridTexture(
  baseHex: string,
  litHex: string,
  cols = 12,
  rows = 24
): { map: THREE.CanvasTexture; emissiveMap: THREE.CanvasTexture } {
  const w = 256;
  const h = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cctx = colorCanvas.getContext("2d");

  const emCanvas = document.createElement("canvas");
  emCanvas.width = w;
  emCanvas.height = h;
  const ectx = emCanvas.getContext("2d");

  if (cctx && ectx) {
    cctx.fillStyle = baseHex;
    cctx.fillRect(0, 0, w, h);
    ectx.fillStyle = "#000000";
    ectx.fillRect(0, 0, w, h);

    const cw = w / cols;
    const rh = h / rows;

    // Deterministic pseudo-random pattern so SSR/hydration/snapshots are stable
    let seed = 4217;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = c * cw + cw * 0.16;
        const py = r * rh + rh * 0.2;
        const pw = cw * 0.68;
        const ph = rh * 0.56;

        cctx.fillStyle = "rgba(255,255,255,0.22)";
        cctx.fillRect(px, py, pw, ph);

        if (rand() > 0.36) {
          ectx.fillStyle = litHex;
          ectx.fillRect(px, py, pw, ph);
        }
      }
      // Subtle horizontal mullion band
      cctx.fillStyle = "rgba(15,23,42,0.22)";
      cctx.fillRect(0, r * rh, w, 2);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  return { map, emissiveMap };
}

/**
 * Generates a crisp high-contrast Big Ben clock dial texture.
 */
export function createClockDialTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.fillStyle = "#1F2937";
    ctx.fillRect(0, 0, size, size);

    // Outer gilt ring
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.fillStyle = "#D4A843";
    ctx.fill();

    // Cream opal glass dial
    ctx.beginPath();
    ctx.arc(cx, cy, 104, 0, Math.PI * 2);
    ctx.fillStyle = "#FFF8E7";
    ctx.fill();

    // Inner decorative ring
    ctx.beginPath();
    ctx.arc(cx, cy, 72, 0, Math.PI * 2);
    ctx.strokeStyle = "#B88A2E";
    ctx.lineWidth = 4;
    ctx.stroke();

    // 12 hour markers
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = "#18292F";
      ctx.fillRect(-3.5, -96, 7, 20);
    }
    ctx.restore();

    // Center boss
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#18292F";
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates subtle stone / limestone masonry courses texture.
 */
export function createStoneTexture(
  baseHex: string,
  lineHex: string,
  rows = 18
): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);

    const rh = h / rows;
    ctx.strokeStyle = lineHex;
    ctx.lineWidth = 1.4;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();

      const offset = (r % 2) * 16;
      for (let x = offset; x < w; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + rh);
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a museum-grade circular architectural diorama plinth.
 */
export function createDioramaPlinth(options: {
  topColor: number;
  rimColor?: number;
  radius?: number;
  height?: number;
  isWater?: boolean;
}): { group: THREE.Group; waterMesh?: THREE.Mesh } {
  const {
    topColor,
    rimColor = 0x263842,
    radius = 1.28,
    height = 0.14,
    isWater = false,
  } = options;

  const group = new THREE.Group();

  // Dark museum wooden/slate base cylinder
  const baseGeo = new THREE.CylinderGeometry(radius, radius * 1.04, height, 48);
  const baseMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    roughness: 0.65,
    metalness: 0.12,
  });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -height / 2;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Subtle brass inlay ring around the plinth edge
  const ringGeo = new THREE.TorusGeometry(radius * 1.005, 0.016, 12, 64);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xd4a853,
    roughness: 0.35,
    metalness: 0.72,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.01;
  group.add(ring);

  // Top terrain or water disk
  const topGeo = new THREE.CylinderGeometry(radius * 0.96, radius * 0.96, 0.03, 48);
  const topMat = isWater
    ? new THREE.MeshStandardMaterial({
        color: topColor,
        roughness: 0.14,
        metalness: 0.32,
        transparent: true,
        opacity: 0.92,
      })
    : new THREE.MeshStandardMaterial({
        color: topColor,
        roughness: 0.88,
        metalness: 0.02,
      });
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.position.y = 0.01;
  topMesh.receiveShadow = true;
  group.add(topMesh);

  return { group, waterMesh: isWater ? topMesh : undefined };
}

/**
 * Adds a stylized miniature tree (cypress, palm, or sakura) to ground the diorama scale.
 */
export function createMiniTree(
  style: "cypress" | "round" | "sakura" | "palm",
  scale = 1
): THREE.Group {
  const tree = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x6b4c35,
    roughness: 0.9,
  });

  if (style === "cypress") {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.02, 0.08, 6),
      trunkMat
    );
    trunk.position.y = 0.04;
    tree.add(trunk);

    const foliage = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.28, 8),
      new THREE.MeshStandardMaterial({ color: 0x2c5e3b, roughness: 0.85 })
    );
    foliage.position.y = 0.2;
    foliage.castShadow = true;
    tree.add(foliage);
  } else if (style === "sakura") {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.024, 0.14, 6),
      trunkMat
    );
    trunk.position.y = 0.07;
    tree.add(trunk);

    const pinkMat = new THREE.MeshStandardMaterial({
      color: 0xf4a8c4,
      roughness: 0.8,
    });
    const puffs: [number, number, number, number][] = [
      [0, 0.19, 0, 0.09],
      [-0.06, 0.16, 0.03, 0.065],
      [0.06, 0.17, -0.02, 0.07],
    ];
    for (const [x, y, z, r] of puffs) {
      const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), pinkMat);
      p.position.set(x, y, z);
      p.castShadow = true;
      tree.add(p);
    }
  } else if (style === "palm") {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.024, 0.22, 6),
      trunkMat
    );
    trunk.position.y = 0.11;
    trunk.rotation.z = 0.08;
    tree.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x3b8c52,
      roughness: 0.78,
    });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(
        new THREE.ConeGeometry(0.026, 0.15, 4),
        leafMat
      );
      frond.position.set(Math.cos(angle) * 0.05, 0.22, Math.sin(angle) * 0.05);
      frond.rotation.z = -Math.PI * 0.42;
      frond.rotation.y = -angle;
      tree.add(frond);
    }
  } else {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.024, 0.11, 6),
      trunkMat
    );
    trunk.position.y = 0.055;
    tree.add(trunk);

    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.095, 1),
      new THREE.MeshStandardMaterial({ color: 0x3a7a47, roughness: 0.85 })
    );
    crown.position.y = 0.16;
    crown.castShadow = true;
    tree.add(crown);
  }

  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Recursively disposes all GPU resources inside a Three.js Group.
 */
export function disposeGroup(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.Line) {
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        materials.add(m);
        for (const val of Object.values(m)) {
          if (val instanceof THREE.Texture) {
            textures.add(val);
          }
        }
      }
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}

/**
 * Helper to apply lighting-mode emissive intensity changes uniformly.
 */
export function applyNightMaterials(
  entries: NightMatEntry[],
  mode: LightingMode
): void {
  for (const e of entries) {
    e.material.emissiveIntensity =
      mode === "night"
        ? e.nightIntensity
        : mode === "sunset"
          ? e.sunsetIntensity
          : e.dayIntensity;
  }
}
