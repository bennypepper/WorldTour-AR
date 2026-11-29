"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Moon, Pause, Play, RotateCcw, Sun, Sunset } from "lucide-react";
import { buildLandmarkModel } from "@/lib/three/factory";
import type { BuiltLandmark } from "@/lib/three/materials";
import type { Landmark, LightingMode, Locale } from "@/types/worldtour";
import { STRINGS } from "@/lib/i18n";

interface LandmarkViewport3DProps {
  landmark: Landmark;
  locale: Locale;
  lighting: LightingMode;
  onLightingChange: (mode: LightingMode) => void;
  activeHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  className?: string;
}

const BACKDROPS: Record<LightingMode, string> = {
  day: "linear-gradient(180deg, #E8F3F7 0%, #F4F7F5 55%, #EBEAE3 100%)",
  sunset: "linear-gradient(180deg, #3D3559 0%, #B85D53 52%, #F1B17E 100%)",
  night: "linear-gradient(180deg, #0D1B2E 0%, #172F4B 58%, #203C54 100%)",
};

export function LandmarkViewport3D({
  landmark,
  locale,
  lighting,
  onLightingChange,
  activeHotspotId,
  onSelectHotspot,
  className = "",
}: LandmarkViewport3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pinElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const [webglError, setWebglError] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);

  const autoRotateRef = useRef(true);
  const lightingRef = useRef<LightingMode>(lighting);
  const landmarkRef = useRef<Landmark>(landmark);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const lastPinchDistRef = useRef<number | null>(null);
  const hasFramedRef = useRef(false);

  // Orbit spherical state with Box3 auto-fitted defaults
  const orbitRef = useRef({
    theta: 0.45,
    phi: 1.12,
    radius: 4.5,
    lookY: 0.9,
    defaultTheta: 0.45,
    defaultPhi: 1.12,
    defaultRadius: 4.5,
    minRadius: 2.4,
    maxRadius: 7.4,
    targetTheta: 0.45,
    targetPhi: 1.12,
    targetRadius: 4.5,
    targetLookY: 0.9,
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    renderer: THREE.WebGLRenderer | null;
    pmremTarget: THREE.WebGLRenderTarget | null;
    rootHolder: THREE.Group | null;
    built: BuiltLandmark | null;
    keyLight: THREE.DirectionalLight | null;
    fillLight: THREE.DirectionalLight | null;
    hemiLight: THREE.HemisphereLight | null;
    rimLight: THREE.DirectionalLight | null;
  }>({
    scene: null,
    camera: null,
    renderer: null,
    pmremTarget: null,
    rootHolder: null,
    built: null,
    keyLight: null,
    fillLight: null,
    hemiLight: null,
    rimLight: null,
  });

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    lightingRef.current = lighting;
    const { keyLight, fillLight, hemiLight, rimLight, built, scene } = sceneRefs.current;
    if (keyLight && fillLight && hemiLight && rimLight) {
      if (lighting === "day") {
        keyLight.color.setHex(0xfffaf0);
        keyLight.intensity = 2.25;
        keyLight.position.set(4.5, 7.5, 4.5);
        fillLight.color.setHex(0xeaf5ff);
        fillLight.intensity = 0.55;
        fillLight.position.set(-4.0, 4.0, 4.0);
        hemiLight.color.setHex(0xe8f6ff);
        hemiLight.groundColor.setHex(0x8d8274);
        hemiLight.intensity = 1.0;
        rimLight.color.setHex(0x9bd6eb);
        rimLight.intensity = 0.55;
        if (scene) scene.environmentIntensity = 0.72;
      } else if (lighting === "sunset") {
        keyLight.color.setHex(0xff9c63);
        keyLight.intensity = 2.45;
        keyLight.position.set(-5.0, 3.8, 4.2);
        fillLight.color.setHex(0xffc99e);
        fillLight.intensity = 0.6;
        fillLight.position.set(3.5, 3.0, 3.5);
        hemiLight.color.setHex(0xffb899);
        hemiLight.groundColor.setHex(0x3a2b42);
        hemiLight.intensity = 0.85;
        rimLight.color.setHex(0x8a72c4);
        rimLight.intensity = 0.8;
        if (scene) scene.environmentIntensity = 0.52;
      } else {
        // Front-angled cool moonlight + warm architectural uplight bounce so dark roofs remain crisp
        keyLight.color.setHex(0xaed0ff);
        keyLight.intensity = 1.35;
        keyLight.position.set(3.4, 6.2, 4.2);
        fillLight.color.setHex(0xffc57a);
        fillLight.intensity = 0.75;
        fillLight.position.set(-2.5, 1.8, 3.2);
        hemiLight.color.setHex(0x4b6fa3);
        hemiLight.groundColor.setHex(0x1f2f40);
        hemiLight.intensity = 0.78;
        rimLight.color.setHex(0x88b8ff);
        rimLight.intensity = 0.9;
        if (scene) scene.environmentIntensity = 0.36;
      }
    }
    if (built) {
      built.setLighting(lighting);
    }
  }, [lighting]);

  // Initialize Three.js WebGL renderer + PMREM studio environment once
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglError(true));
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();

    // Procedural PMREM studio skylight so PBR glass skyscrapers, brass & water reflect realistically
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 45);

    const hemiLight = new THREE.HemisphereLight(0xe8f6ff, 0x8d8274, 1.0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.25);
    keyLight.position.set(4.5, 7.5, 4.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 5.4;
    keyLight.shadow.camera.bottom = -3.8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeaf5ff, 0.55);
    fillLight.position.set(-4.0, 4.0, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x9bd6eb, 0.55);
    rimLight.position.set(-4.5, 3.5, -4.5);
    scene.add(rimLight);

    const rootHolder = new THREE.Group();
    scene.add(rootHolder);

    sceneRefs.current = {
      scene,
      camera,
      renderer,
      pmremTarget: envTarget,
      rootHolder,
      built: null,
      keyLight,
      fillLight,
      hemiLight,
      rimLight,
    };

    let stageWidth = 1;
    let stageHeight = 1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      stageWidth = Math.max(rect.width, 1);
      stageHeight = Math.max(rect.height, 1);
      camera.aspect = stageWidth / stageHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(stageWidth, stageHeight, false);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglError(true);
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    const camToPin = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (document.hidden) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const orb = orbitRef.current;

      if (autoRotateRef.current && activePointersRef.current.size === 0) {
        orb.targetTheta += dt * 0.25;
      }

      orb.theta += (orb.targetTheta - orb.theta) * 0.12;
      orb.phi += (orb.targetPhi - orb.phi) * 0.12;
      orb.radius += (orb.targetRadius - orb.radius) * 0.12;
      orb.lookY += (orb.targetLookY - orb.lookY) * 0.14;

      camera.position.set(
        orb.radius * Math.sin(orb.phi) * Math.sin(orb.theta),
        orb.lookY + orb.radius * Math.cos(orb.phi),
        orb.radius * Math.sin(orb.phi) * Math.cos(orb.theta)
      );
      camera.lookAt(0, orb.lookY, 0);

      if (rootHolder.scale.x < 0.999) {
        const nextScale = rootHolder.scale.x + (1 - rootHolder.scale.x) * 0.16;
        rootHolder.scale.setScalar(nextScale);
      }

      if (sceneRefs.current.built) {
        sceneRefs.current.built.update(elapsed, lightingRef.current);
      }

      renderer.render(scene, camera);

      // Direct DOM ref transform updates for 60fps pins with ZERO React re-renders
      const curScale = rootHolder.scale.x;
      camera.getWorldDirection(camDir);
      const camHorizDist = Math.hypot(camera.position.x, camera.position.z) || 1;

      for (const hs of landmarkRef.current.hotspots) {
        const el = pinElsRef.current.get(hs.id);
        if (!el) continue;

        const px = hs.position[0] * curScale;
        const py = hs.position[1] * curScale;
        const pz = hs.position[2] * curScale;
        projVec.set(px, py, pz);
        camToPin.copy(projVec).sub(camera.position).normalize();
        const inFront = camToPin.dot(camDir) > 0;

        projVec.project(camera);
        const x = (projVec.x * 0.5 + 0.5) * stageWidth;
        const y = (-projVec.y * 0.5 + 0.5) * stageHeight;
        const inBounds =
          inFront &&
          projVec.z < 1 &&
          x > 18 &&
          x < stageWidth - 18 &&
          y > 46 &&
          y < stageHeight - 40;

        if (!inBounds) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        } else {
          // Softly dim pins that sit on the far horizontal side of the monument
          const backDepth = -(px * camera.position.x + pz * camera.position.z) / camHorizDist;
          const isBackSide = backDepth > 0.35;
          el.style.opacity = isBackSide ? "0.45" : "1";
          el.style.pointerEvents = "auto";
          el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        }
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      if (sceneRefs.current.built) {
        sceneRefs.current.built.dispose();
        sceneRefs.current.built = null;
      }
      if (sceneRefs.current.pmremTarget) {
        sceneRefs.current.pmremTarget.dispose();
        sceneRefs.current.pmremTarget = null;
      }
      renderer.dispose();
    };
  }, []);

  // Swap 3D Landmark Model & auto-fit camera Box3 framing so ZERO models ever clip
  useEffect(() => {
    landmarkRef.current = landmark;
    const { rootHolder, camera } = sceneRefs.current;
    if (!rootHolder || !camera) return;

    if (sceneRefs.current.built) {
      rootHolder.remove(sceneRefs.current.built.group);
      sceneRefs.current.built.dispose();
      sceneRefs.current.built = null;
    }

    const built = buildLandmarkModel(landmark.slug);
    built.setLighting(lightingRef.current);

    const applyBoxFraming = (resetAngle: boolean) => {
      const prevScale = rootHolder.scale.x;
      rootHolder.scale.setScalar(1);
      rootHolder.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(built.group);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const halfFovRad = THREE.MathUtils.degToRad(camera.fov * 0.5);
      const heightFit = (size.y * 0.58) / Math.tan(halfFovRad);
      const widthRadius = Math.max(size.x, size.z) * 0.56;
      const horizFit = widthRadius / Math.tan(halfFovRad);
      const idealRadius = Math.max(3.75, Math.min(11.5, Math.max(heightFit, horizFit) * 1.18));

      const idealTheta = landmark.defaultTheta ?? 0.42;
      const idealPhi = size.y > 3.2 ? 1.24 : size.y > 2.0 ? 1.18 : 1.08;
      const idealLookY = Math.max(0.45, center.y * 0.96);

      const orb = orbitRef.current;
      orb.defaultTheta = idealTheta;
      orb.defaultPhi = idealPhi;
      orb.defaultRadius = idealRadius;
      orb.minRadius = Math.max(2.4, idealRadius * 0.42);
      orb.maxRadius = Math.max(7.4, idealRadius * 1.55);
      if (resetAngle) {
        orb.targetTheta = idealTheta;
      }
      orb.targetPhi = idealPhi;
      orb.targetRadius = idealRadius;
      orb.targetLookY = idealLookY;

      // Snap immediately on very first render so initial tall landmarks never start mid-zoom
      if (!hasFramedRef.current) {
        hasFramedRef.current = true;
        orb.theta = idealTheta;
        orb.phi = idealPhi;
        orb.radius = idealRadius;
        orb.lookY = idealLookY;
      }

      rootHolder.scale.setScalar(prevScale);
    };

    built.group.userData.onBoundsUpdated = () => applyBoxFraming(false);

    rootHolder.add(built.group);
    applyBoxFraming(true);
    rootHolder.scale.setScalar(0.2);
    sceneRefs.current.built = built;
  }, [landmark]);

  // Multi-pointer orbit + real two-finger pinch-to-zoom handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!hasInteracted) setHasInteracted(true);
    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      lastPinchDistRef.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pointers = activePointersRef.current;
    const prev = pointers.get(e.pointerId);
    if (!prev) return;

    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const orb = orbitRef.current;
    if (pointers.size === 2) {
      const pts = Array.from(pointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDistRef.current !== null && lastPinchDistRef.current > 0) {
        const delta = lastPinchDistRef.current - dist;
        orb.targetRadius = Math.max(
          orb.minRadius,
          Math.min(orb.maxRadius, orb.targetRadius + delta * 0.012)
        );
      }
      lastPinchDistRef.current = dist;
    } else if (pointers.size === 1) {
      orb.targetTheta -= dx * 0.0085;
      orb.targetPhi = Math.max(0.35, Math.min(1.48, orb.targetPhi - dy * 0.007));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      lastPinchDistRef.current = null;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const orb = orbitRef.current;
    orb.targetRadius = Math.max(
      orb.minRadius,
      Math.min(orb.maxRadius, orb.targetRadius + e.deltaY * 0.0028)
    );
  };

  const handleResetView = () => {
    const orb = orbitRef.current;
    orb.targetTheta = orb.defaultTheta;
    orb.targetPhi = orb.defaultPhi;
    orb.targetRadius = orb.defaultRadius;
  };

  const t = STRINGS[locale];
  const activeHotspot = landmark.hotspots.find((h) => h.id === activeHotspotId);
  const isDarkHud = lighting === "night" || lighting === "sunset";

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden select-none ${className}`}
      style={{ background: BACKDROPS[lighting] }}
    >
      {webglError ? (
        <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-6 text-center">
          <img
            src={landmark.markerImage}
            alt={landmark.name[locale]}
            className="mb-4 h-40 w-40 rounded-xl border border-[var(--border)] object-cover"
          />
          <p className="text-sm font-semibold text-[var(--ink)]">
            {landmark.name[locale]}
          </p>
          <p className="mt-1 max-w-xs text-xs text-[var(--ink-muted)]">
            WebGL preview unavailable in this browser context.
          </p>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
          aria-label={`Interactive 3D model of ${landmark.name[locale]}`}
          className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
        />
      )}

      {/* Ref-Driven 60fps 3D Hotspot Callout Pins (Adaptive Contrast in Day vs Sunset/Night) */}
      {!webglError &&
        landmark.hotspots.map((hs, idx) => (
          <button
            key={`${landmark.slug}-${hs.id}`}
            ref={(el) => {
              if (el) pinElsRef.current.set(hs.id, el);
              else pinElsRef.current.delete(hs.id);
            }}
            type="button"
            onClick={() =>
              onSelectHotspot(activeHotspotId === hs.id ? null : hs.id)
            }
            style={{ opacity: 0 }}
            className={`tabular-nums absolute top-0 left-0 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors ${
              activeHotspotId === hs.id
                ? "border-white bg-[var(--brand-vermilion)] text-white"
                : isDarkHud
                  ? "border-[#0E3A4A]/50 bg-white text-[#0E3A4A] hover:bg-[var(--brand-vermilion)] hover:text-white"
                  : "border-white/95 bg-[#0E3A4A] text-white hover:bg-[var(--brand-vermilion)]"
            }`}
            aria-label={`${hs.title[locale]} (${idx + 1})`}
          >
            {idx + 1}
          </button>
        ))}

      {/* Top-Left Lighting Mode Switcher (Adapts to Light/Dark Stage) */}
      <div
        className={`absolute top-3.5 left-3.5 z-20 flex items-center gap-0.5 rounded-full border p-1 backdrop-blur-md transition-colors ${
          isDarkHud
            ? "border-white/15 bg-[#0B1F2A]/72"
            : "border-[#0E3A4A]/12 bg-white/85"
        }`}
      >
        {(
          [
            { id: "day", icon: Sun, label: t.lighting.day },
            { id: "sunset", icon: Sunset, label: t.lighting.sunset },
            { id: "night", icon: Moon, label: t.lighting.night },
          ] as const
        ).map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => onLightingChange(id)}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
              lighting === id
                ? isDarkHud
                  ? "bg-white text-[#0E3A4A]"
                  : "bg-[#0E3A4A] text-white"
                : isDarkHud
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-[#0E3A4A]/80 hover:bg-[#0E3A4A]/6 hover:text-[#0E3A4A]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Top-Right Camera Controls (Adaptive Light/Dark Glass) */}
      <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAutoRotate((v) => !v)}
          title={t.explore.autoRotate}
          aria-label={t.explore.autoRotate}
          className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
            isDarkHud
              ? "border-white/15 bg-[#0B1F2A]/72 text-white/90 hover:bg-[#0B1F2A]/90"
              : "border-[#0E3A4A]/12 bg-white/85 text-[#0E3A4A] hover:bg-white"
          }`}
        >
          {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={handleResetView}
          title={t.explore.resetView}
          aria-label={t.explore.resetView}
          className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors ${
            isDarkHud
              ? "border-white/15 bg-[#0B1F2A]/72 text-white/90 hover:bg-[#0B1F2A]/90"
              : "border-[#0E3A4A]/12 bg-white/85 text-[#0E3A4A] hover:bg-white"
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Mobile-Only Adaptive Hotspot Caption (On Desktop, details expand cleanly inside the Right Inspector) */}
      {activeHotspot && (
        <div
          className={`absolute right-3 bottom-9 left-3 z-20 rounded-xl border p-3 backdrop-blur-md lg:hidden ${
            isDarkHud
              ? "border-white/15 bg-[#0B1F2A]/88 text-white"
              : "border-[#0E3A4A]/12 bg-white/95 text-[#0E3A4A]"
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-bold">{activeHotspot.title[locale]}</p>
            <button
              type="button"
              onClick={() => onSelectHotspot(null)}
              aria-label={t.quiz.close}
              className={`rounded px-1.5 py-0.5 text-xs font-semibold ${
                isDarkHud
                  ? "text-white/70 hover:bg-white/10"
                  : "text-[#526B75] hover:bg-black/5"
              }`}
            >
              ×
            </button>
          </div>
          <p
            className={`mt-1 text-xs leading-relaxed ${
              isDarkHud ? "text-white/80" : "text-[#526B75]"
            }`}
          >
            {activeHotspot.detail[locale]}
          </p>
        </div>
      )}

      {/* Quiet Bottom Metadata & Auto-Fading Orbit Hint */}
      <div className="pointer-events-none absolute right-3.5 bottom-3.5 left-3.5 z-10 flex items-center justify-between gap-2">
        <span
          className={`tabular-nums hidden font-mono text-[11px] font-medium tracking-tight sm:inline ${
            isDarkHud ? "text-white/65" : "text-[#0E3A4A]/60"
          }`}
        >
          {landmark.coordinates}
        </span>
        <span
          className={`mx-auto text-[11px] font-medium transition-opacity duration-500 sm:mx-0 ${
            hasInteracted ? "opacity-0" : "opacity-100"
          } ${isDarkHud ? "text-white/65" : "text-[#0E3A4A]/60"}`}
        >
          {t.explore.dragHint}
        </span>
      </div>
    </div>
  );
}
