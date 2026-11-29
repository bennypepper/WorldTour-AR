import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { disposeGroup } from "@/lib/three/materials";

let sharedLoader: GLTFLoader | null = null;

function getSharedGltfLoader(): GLTFLoader {
  if (!sharedLoader) {
    const draco = new DRACOLoader();
    draco.setDecoderPath("/vendor/draco/");
    draco.setDecoderConfig({ type: "wasm" });
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
    sharedLoader = loader;
  }
  return sharedLoader;
}

export interface LoadedGlbInfo {
  size: THREE.Vector3;
  box: THREE.Box3;
}

export interface MountGlbOptions {
  url: string;
  parent: THREE.Group;
  /** Desired height or max dimension in scene units */
  targetHeight?: number;
  targetMaxDim?: number;
  /** Y position where the bottom of the GLB bounding box should rest */
  baseY: number;
  /** Optional XZ offset */
  offsetX?: number;
  offsetZ?: number;
  /** Optional Y rotation in radians */
  rotationY?: number;
  /** Convert MeshBasicMaterial (e.g. KHR_materials_unlit) to real PBR MeshStandardMaterial */
  forceStandardPbr?: boolean;
  /** Optional roughness/metalness clamps for cleaner studio look */
  roughnessFloor?: number;
  roughnessCeil?: number;
  metalnessCeil?: number;
  /** Optional callback after the normalized GLB wrapper is attached to parent */
  onMeshLoaded?: (root: THREE.Group, info: LoadedGlbInfo) => void;
}

/**
 * Asynchronously mounts an optimized Draco+WebP .glb hero onto a custom procedural diorama plinth.
 * Safely cancels and disposes if the parent landmark is swapped before loading completes.
 */
export function mountNormalizedGlb(opts: MountGlbOptions): {
  cancel: () => void;
} {
  let cancelled = false;
  let loadedRoot: THREE.Group | null = null;

  // Skip network fetch inside jsdom unit tests
  if (typeof window === "undefined" || typeof fetch === "undefined") {
    return { cancel: () => {} };
  }

  const loader = getSharedGltfLoader();
  loader.load(
    opts.url,
    (gltf) => {
      if (cancelled) {
        disposeGroup(gltf.scene);
        return;
      }

      const root = gltf.scene;
      root.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        obj.castShadow = true;
        obj.receiveShadow = true;

        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        const upgraded = mats.map((mat) => {
          if (!mat) return mat;
          // Convert KHR_materials_unlit (MeshBasicMaterial) -> real light-reactive PBR
          if (opts.forceStandardPbr && mat instanceof THREE.MeshBasicMaterial) {
            const std = new THREE.MeshStandardMaterial({
              color: mat.color.clone(),
              map: mat.map,
              roughness: opts.roughnessFloor ?? 0.84,
              metalness: 0.04,
            });
            mat.dispose();
            return std;
          }
          if (mat instanceof THREE.MeshStandardMaterial) {
            if (opts.roughnessFloor !== undefined) {
              mat.roughness = Math.max(mat.roughness, opts.roughnessFloor);
            }
            if (opts.roughnessCeil !== undefined) {
              mat.roughness = Math.min(mat.roughness, opts.roughnessCeil);
            }
            if (opts.metalnessCeil !== undefined) {
              mat.metalness = Math.min(mat.metalness, opts.metalnessCeil);
            }
          }
          return mat;
        });
        obj.material = Array.isArray(obj.material) ? upgraded : upgraded[0];
      });

      // Normalize scale & ground bottom cleanly to baseY
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      let scale = 1;
      if (opts.targetHeight && size.y > 0.0001) {
        scale = opts.targetHeight / size.y;
      } else if (opts.targetMaxDim) {
        const maxD = Math.max(size.x, size.y, size.z, 0.0001);
        scale = opts.targetMaxDim / maxD;
      }

      const wrapper = new THREE.Group();
      root.scale.setScalar(scale);
      root.position.set(
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale
      );
      wrapper.add(root);
      wrapper.position.set(opts.offsetX ?? 0, opts.baseY, opts.offsetZ ?? 0);
      if (opts.rotationY) wrapper.rotation.y = opts.rotationY;

      loadedRoot = wrapper;
      opts.parent.add(wrapper);
      wrapper.updateMatrixWorld(true);
      const mountedBox = new THREE.Box3().setFromObject(wrapper);
      const mountedSize = new THREE.Vector3();
      mountedBox.getSize(mountedSize);
      opts.onMeshLoaded?.(wrapper, { size: mountedSize, box: mountedBox });
      if (typeof opts.parent.userData.onBoundsUpdated === "function") {
        (opts.parent.userData.onBoundsUpdated as () => void)();
      }
    },
    undefined,
    () => {
      // Silently tolerate offline/test-env load failure (plinth remains intact)
    }
  );

  return {
    cancel: () => {
      cancelled = true;
      if (loadedRoot) {
        opts.parent.remove(loadedRoot);
        disposeGroup(loadedRoot);
        loadedRoot = null;
      }
    },
  };
}
