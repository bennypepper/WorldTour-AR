"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  Award,
  BookOpen,
  Box,
  Camera,
  CameraOff,
  CheckCircle2,
  HelpCircle,
  Images,
  Loader2,
  Moon,
  RefreshCw,
  Sun,
  Sunset,
  X,
} from "lucide-react";
import { getLandmarkByTargetIndex } from "@/data/landmarks";
import { buildLandmarkModel } from "@/lib/three/factory";
import type { BuiltLandmark } from "@/lib/three/materials";
import { soundscape } from "@/lib/audio";
import { STRINGS } from "@/lib/i18n";
import type { Landmark, LightingMode, Locale, PassportState } from "@/types/worldtour";

interface MindARController {
  inputWidth: number;
  inputHeight: number;
  getProjectionMatrix: () => number[];
  addImageTargets: (src: string) => Promise<{ dimensions: [number, number][] }>;
  dummyRun: (video: HTMLVideoElement) => Promise<void>;
  processVideo: (video: HTMLVideoElement) => void;
  stopProcessVideo: () => void;
  dispose?: () => void;
}

interface MindARModule {
  Controller: new (opts: {
    inputWidth: number;
    inputHeight: number;
    maxTrack: number;
    filterMinCF: number;
    filterBeta: number;
    warmupTolerance: number;
    missTolerance: number;
    onUpdate: (data: {
      type: string;
      targetIndex: number;
      worldMatrix: number[] | null;
    }) => void;
  }) => MindARController;
}

interface ARCameraViewProps {
  locale: Locale;
  lighting: LightingMode;
  onLightingChange: (mode: LightingMode) => void;
  passport: PassportState;
  onMarkerDetected: (landmark: Landmark) => void;
  onOpenTrivia: (landmark: Landmark) => void;
  onSwitchTo3D: (slug?: string) => void;
  onOpenMarkers: () => void;
  onOpenGuide?: () => void;
}

type ARStatus =
  | "idle"
  | "loading"
  | "scanning"
  | "tracking"
  | "error-permission"
  | "error-nocamera"
  | "error-targets";

const INVISIBLE_MATRIX = new THREE.Matrix4().set(
  0, 0, 0, 0,
  0, 0, 0, 0,
  0, 0, 0, 0,
  0, 0, 0, 1
);

export function ARCameraView({
  locale,
  lighting,
  onLightingChange,
  passport,
  onMarkerDetected,
  onOpenTrivia,
  onSwitchTo3D,
  onOpenMarkers,
  onOpenGuide,
}: ARCameraViewProps) {
  const t = STRINGS[locale];
  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [status, setStatus] = useState<ARStatus>("idle");
  const [detected, setDetected] = useState<Landmark | null>(null);
  const [showInfoDrawer, setShowInfoDrawer] = useState(false);
  const [snapshotToast, setSnapshotToast] = useState(false);

  const lightingRef = useRef<LightingMode>(lighting);
  const spinAngleRef = useRef(0);
  const dragXRef = useRef<number | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  // Monotonic cancellation token prevents async startSession() leaks on Stop/unmount
  const sessionTokenRef = useRef(0);

  const runtimeRef = useRef<{
    controller: MindARController | null;
    stream: MediaStream | null;
    renderer: THREE.WebGLRenderer | null;
    pmremTarget: THREE.WebGLRenderTarget | null;
    rafId: number;
    activeTargetIdx: number | null;
    activeBuilt: BuiltLandmark | null;
    anchors: Map<
      number,
      { group: THREE.Group; holder: THREE.Group; spinner: THREE.Group; scaleProgress: number }
    >;
    onResize: (() => void) | null;
    onContextLost: ((ev: Event) => void) | null;
  }>({
    controller: null,
    stream: null,
    renderer: null,
    pmremTarget: null,
    rafId: 0,
    activeTargetIdx: null,
    activeBuilt: null,
    anchors: new Map(),
    onResize: null,
    onContextLost: null,
  });

  useEffect(() => {
    lightingRef.current = lighting;
    if (runtimeRef.current.activeBuilt) {
      runtimeRef.current.activeBuilt.setLighting(lighting);
    }
  }, [lighting]);

  const stopSession = useCallback(() => {
    // Invalidate any in-flight startSession() awaits immediately
    sessionTokenRef.current += 1;

    const rt = runtimeRef.current;
    if (rt.rafId) {
      window.cancelAnimationFrame(rt.rafId);
      rt.rafId = 0;
    }
    if (rt.onResize) {
      window.removeEventListener("resize", rt.onResize);
      rt.onResize = null;
    }
    if (rt.onContextLost && canvasRef.current) {
      canvasRef.current.removeEventListener("webglcontextlost", rt.onContextLost);
      rt.onContextLost = null;
    }
    if (rt.controller) {
      try {
        rt.controller.stopProcessVideo();
      } catch {
        // ignore stop race
      }
      try {
        rt.controller.dispose?.();
      } catch {
        // ignore dispose race
      }
      rt.controller = null;
    }
    if (rt.stream) {
      rt.stream.getTracks().forEach((track) => track.stop());
      rt.stream = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (rt.activeBuilt) {
      rt.activeBuilt.dispose();
      rt.activeBuilt = null;
    }
    rt.activeTargetIdx = null;
    rt.anchors.clear();
    if (rt.pmremTarget) {
      rt.pmremTarget.dispose();
      rt.pmremTarget = null;
    }
    if (rt.renderer) {
      rt.renderer.dispose();
      rt.renderer = null;
    }
    setDetected(null);
    setShowInfoDrawer(false);
    setStatus("idle");
  }, []);

  useEffect(() => {
    return () => {
      stopSession();
    };
  }, [stopSession]);

  const startSession = useCallback(async () => {
    if (!stageRef.current || !videoRef.current || !canvasRef.current) return;
    stopSession();
    const token = sessionTokenRef.current;
    const isCancelled = () => sessionTokenRef.current !== token;

    setStatus("loading");

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("error-nocamera");
      return;
    }

    // 1. Request rear camera first, gracefully falling back to any camera on laptops
    let stream: MediaStream;
    try {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          throw err;
        }
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: true,
        });
      }
    } catch (err) {
      if (isCancelled()) return;
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        setStatus("error-permission");
      } else {
        setStatus("error-nocamera");
      }
      return;
    }

    if (isCancelled() || !videoRef.current || !canvasRef.current || !stageRef.current) {
      stream.getTracks().forEach((tr) => tr.stop());
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const container = stageRef.current;

    runtimeRef.current.stream = stream;
    video.srcObject = stream;

    await new Promise<void>((resolve) => {
      if (video.readyState >= 1) {
        resolve();
      } else {
        video.addEventListener("loadedmetadata", () => resolve(), { once: true });
      }
    });

    if (isCancelled()) {
      stream.getTracks().forEach((tr) => tr.stop());
      return;
    }

    try {
      await video.play();
    } catch {
      if (!isCancelled()) {
        stopSession();
        setStatus("error-nocamera");
      }
      return;
    }

    if (isCancelled()) return;

    // CRITICAL: MindAR InputLoader calls drawImage(video, 0, 0, video.width, video.height).
    // HTMLVideoElement.width/height default to 0 unless explicitly set from videoWidth/videoHeight!
    const inputW = video.videoWidth || 640;
    const inputH = video.videoHeight || 480;
    video.width = inputW;
    video.height = inputH;
    video.setAttribute("width", String(inputW));
    video.setAttribute("height", String(inputH));

    // 2. Load self-hosted MindAR browser ESM controller
    let mindar: MindARModule;
    try {
      const vendorPath = "/vendor/mindar/mindar-image.prod.js";
      mindar = (await import(/* webpackIgnore: true */ vendorPath)) as MindARModule;
    } catch {
      if (!isCancelled()) {
        stopSession();
        setStatus("error-targets");
      }
      return;
    }

    if (isCancelled()) return;

    // 3. Setup modern Three.js renderer with PMREM environment overlaid on camera feed
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      if (!isCancelled()) {
        stopSession();
        setStatus("error-nocamera");
      }
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    runtimeRef.current.renderer = renderer;

    const handleContextLost = (ev: Event) => {
      ev.preventDefault();
      stopSession();
      setStatus("error-nocamera");
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);
    runtimeRef.current.onContextLost = handleContextLost;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();
    runtimeRef.current.pmremTarget = envTarget;

    const camera = new THREE.PerspectiveCamera();

    const hemi = new THREE.HemisphereLight(0xeef8ff, 0x7c7062, 1.35);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfffaf0, 2.2);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xa3d8ee, 0.75);
    rim.position.set(-3, -2, 3);
    scene.add(rim);

    let postMatrices: THREE.Matrix4[] = [];
    const anchors = runtimeRef.current.anchors;

    // Single-active-model GPU cache: evicts previous landmark GPU buffers on target switch
    const activateLandmarkOnAnchor = (targetIndex: number) => {
      let anchor = anchors.get(targetIndex);
      if (!anchor) {
        const group = new THREE.Group();
        group.visible = false;
        group.matrixAutoUpdate = false;

        const holder = new THREE.Group();
        holder.rotation.x = Math.PI / 2;
        holder.scale.setScalar(0.34);
        group.add(holder);

        // Separate inner spinner so yaw rotation stays upright perpendicular to the marker plane
        const spinner = new THREE.Group();
        holder.add(spinner);

        scene.add(group);
        anchor = { group, holder, spinner, scaleProgress: 0.08 };
        anchors.set(targetIndex, anchor);
      }

      if (runtimeRef.current.activeTargetIdx !== targetIndex) {
        if (runtimeRef.current.activeBuilt) {
          const prevAnchor =
            runtimeRef.current.activeTargetIdx !== null
              ? anchors.get(runtimeRef.current.activeTargetIdx)
              : null;
          if (prevAnchor) {
            prevAnchor.spinner.remove(runtimeRef.current.activeBuilt.group);
          }
          runtimeRef.current.activeBuilt.dispose();
          runtimeRef.current.activeBuilt = null;
        }

        const landmark = getLandmarkByTargetIndex(targetIndex);
        if (landmark) {
          const built = buildLandmarkModel(landmark.slug);
          built.setLighting(lightingRef.current);
          anchor.spinner.add(built.group);
          runtimeRef.current.activeBuilt = built;
        }
        runtimeRef.current.activeTargetIdx = targetIndex;
      }

      return anchor;
    };

    const controller = new mindar.Controller({
      inputWidth: inputW,
      inputHeight: inputH,
      maxTrack: 1,
      filterMinCF: 0.001,
      filterBeta: 0.01,
      warmupTolerance: 2,
      missTolerance: 10,
      onUpdate: (data) => {
        if (isCancelled() || data.type !== "updateMatrix") return;
        const { targetIndex, worldMatrix } = data;
        const anchor =
          worldMatrix !== null
            ? activateLandmarkOnAnchor(targetIndex)
            : anchors.get(targetIndex);
        if (!anchor) return;

        if (worldMatrix !== null && worldMatrix.length === 16) {
          const mat = new THREE.Matrix4().fromArray(worldMatrix);
          if (postMatrices[targetIndex]) {
            mat.multiply(postMatrices[targetIndex]);
          }
          anchor.group.matrix.copy(mat);
          // CRITICAL: Required when matrixAutoUpdate is false so Three.js updates matrixWorld & children!
          anchor.group.matrixWorldNeedsUpdate = true;

          if (!anchor.group.visible) {
            anchor.group.visible = true;
            anchor.scaleProgress = 0.08;
            const lm = getLandmarkByTargetIndex(targetIndex);
            if (lm) {
              setDetected(lm);
              setStatus("tracking");
              onMarkerDetected(lm);
              soundscape.play("discover");
            }
          }
        } else if (anchor.group.visible) {
          anchor.group.visible = false;
          anchor.group.matrix.copy(INVISIBLE_MATRIX);
          anchor.group.matrixWorldNeedsUpdate = true;
          if (runtimeRef.current.activeTargetIdx === targetIndex) {
            setStatus("scanning");
          }
        }
      },
    });
    runtimeRef.current.controller = controller;

    // 4. Load compiled 16-marker MindAR database
    try {
      const { dimensions } = await controller.addImageTargets("/targets/worldtour.mind");
      if (isCancelled()) {
        controller.dispose?.();
        return;
      }
      postMatrices = dimensions.map(([mw, mh]) => {
        const m = new THREE.Matrix4();
        m.compose(
          new THREE.Vector3(mw / 2, mw / 2 + (mh - mw) / 2, 0),
          new THREE.Quaternion(),
          new THREE.Vector3(mw, mw, mw)
        );
        return m;
      });
    } catch {
      if (!isCancelled()) {
        stopSession();
        setStatus("error-targets");
      }
      return;
    }

    const syncViewport = () => {
      const cw = Math.max(container.clientWidth, 1);
      const ch = Math.max(container.clientHeight, 1);
      const vw = video.videoWidth || 640;
      const vh = video.videoHeight || 480;

      const videoRatio = vw / vh;
      const containerRatio = cw / ch;
      let displayW = cw;
      let displayH = ch;
      if (videoRatio > containerRatio) {
        displayH = ch;
        displayW = ch * videoRatio;
      } else {
        displayW = cw;
        displayH = cw / videoRatio;
      }

      const proj = controller.getProjectionMatrix();
      const inputRatio = controller.inputWidth / controller.inputHeight;
      const videoDisplayH =
        inputRatio > containerRatio ? ch : (cw / controller.inputWidth) * controller.inputHeight;
      const fovAdjust = ch / Math.max(videoDisplayH, 1);
      const fov = (2 * Math.atan((1 / proj[5]) * fovAdjust) * 180) / Math.PI;
      const near = proj[14] / (proj[10] - 1.0);
      const far = proj[14] / (proj[10] + 1.0);

      camera.fov = fov;
      camera.near = Math.max(0.01, near);
      camera.far = Math.max(100, far);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();

      video.style.width = `${displayW}px`;
      video.style.height = `${displayH}px`;
      video.style.left = `${-(displayW - cw) / 2}px`;
      video.style.top = `${-(displayH - ch) / 2}px`;

      renderer.setSize(cw, ch, false);
    };

    syncViewport();
    window.addEventListener("resize", syncViewport);
    runtimeRef.current.onResize = syncViewport;

    await controller.dummyRun(video);
    if (isCancelled()) return;

    controller.processVideo(video);
    setStatus("scanning");

    const clock = new THREE.Clock();
    const renderLoop = () => {
      if (isCancelled()) return;
      runtimeRef.current.rafId = window.requestAnimationFrame(renderLoop);
      const elapsed = clock.elapsedTime;
      anchors.forEach((anchor, idx) => {
        if (!anchor.group.visible) {
          return;
        }
        if (anchor.scaleProgress < 1) {
          anchor.scaleProgress = Math.min(1, anchor.scaleProgress + 0.08);
          const eased = 1 + 0.14 * Math.sin(anchor.scaleProgress * Math.PI);
          anchor.holder.scale.setScalar(0.34 * anchor.scaleProgress * eased);
        } else {
          anchor.holder.scale.setScalar(0.34);
        }
        anchor.spinner.rotation.y = spinAngleRef.current + elapsed * 0.25;
        if (runtimeRef.current.activeTargetIdx === idx && runtimeRef.current.activeBuilt) {
          runtimeRef.current.activeBuilt.update(elapsed, lightingRef.current);
        }
      });
      renderer.render(scene, camera);
    };
    renderLoop();
  }, [onMarkerDetected, stopSession]);

  const handleSnapshot = () => {
    const video = videoRef.current;
    const glCanvas = canvasRef.current;
    if (!video || !glCanvas) return;

    const out = document.createElement("canvas");
    out.width = glCanvas.width || 1280;
    out.height = glCanvas.height || 720;
    const ctx = out.getContext("2d");
    if (!ctx) return;

    const vr = (video.videoWidth || 16) / (video.videoHeight || 9);
    const cr = out.width / out.height;
    let dw = out.width;
    let dh = out.height;
    let dx = 0;
    let dy = 0;
    if (vr > cr) {
      dh = out.height;
      dw = dh * vr;
      dx = -(dw - out.width) / 2;
    } else {
      dw = out.width;
      dh = dw / vr;
      dy = -(dh - out.height) / 2;
    }

    ctx.drawImage(video, dx, dy, dw, dh);
    ctx.drawImage(glCanvas, 0, 0, out.width, out.height);

    // Dynamic width watermark pill measured from actual text width
    const label = `WorldTour AR · ${detected ? detected.name[locale] : "Live AR"}`;
    const fontSize = Math.max(14, Math.min(20, Math.round(out.width * 0.022)));
    ctx.font = `700 ${fontSize}px sans-serif`;
    const maxPillW = Math.max(180, out.width - 48);
    const measuredW = ctx.measureText(label).width;
    const pillW = Math.min(maxPillW, measuredW + 40);
    const pillH = fontSize + 28;

    ctx.fillStyle = "rgba(22, 44, 70, 0.86)";
    ctx.beginPath();
    ctx.roundRect(24, out.height - pillH - 24, pillW, pillH, 12);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(label, 44, out.height - 24 - Math.round((pillH - fontSize) / 2) - 2, pillW - 40);

    const link = document.createElement("a");
    link.download = `WorldTour-AR-${detected?.slug ?? "snapshot"}.png`;
    link.href = out.toDataURL("image/png");
    link.click();

    soundscape.play("tap");
    setSnapshotToast(true);
    window.setTimeout(() => setSnapshotToast(false), 2200);
  };

  const isRunning =
    status === "loading" || status === "scanning" || status === "tracking";

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div
        ref={stageRef}
        onPointerDown={(e) => {
          if (e.target !== stageRef.current && e.target !== canvasRef.current) return;
          activePointerIdRef.current = e.pointerId;
          dragXRef.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (activePointerIdRef.current !== e.pointerId || dragXRef.current === null) return;
          const dx = e.clientX - dragXRef.current;
          dragXRef.current = e.clientX;
          spinAngleRef.current += dx * 0.012;
        }}
        onPointerUp={(e) => {
          if (activePointerIdRef.current === e.pointerId) {
            activePointerIdRef.current = null;
            dragXRef.current = null;
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
          }
        }}
        onPointerCancel={(e) => {
          if (activePointerIdRef.current === e.pointerId) {
            activePointerIdRef.current = null;
            dragXRef.current = null;
          }
        }}
        className={`relative h-[70vh] min-h-[460px] w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[#0A222D] ${
          isRunning ? "touch-none" : ""
        }`}
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`pointer-events-none absolute max-w-none object-cover ${
            isRunning ? "opacity-100" : "opacity-0"
          }`}
        />
        <canvas
          ref={canvasRef}
          className={`pointer-events-none absolute inset-0 h-full w-full ${
            isRunning ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Idle / Pre-Camera Welcome State */}
        {status === "idle" && (
          <div className="relative z-10 flex h-full flex-col items-center justify-center p-6 text-center text-white">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/8 text-[var(--brand-vermilion)]">
              <Camera className="h-7 w-7" />
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {t.ar.title}
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#B6CCD4]">
              {t.ar.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void startSession()}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-vermilion)] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--brand-vermilion-dark)]"
              >
                <Camera className="h-4 w-4" />
                {t.ar.startCamera}
              </button>
              <button
                type="button"
                onClick={onOpenMarkers}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                <Images className="h-4 w-4" />
                {t.ar.openMarkers}
              </button>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
              {onOpenGuide && (
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-white hover:underline"
                >
                  <HelpCircle className="h-3.5 w-3.5 text-[#F69B84]" />
                  {t.markers.howToTitle}
                </button>
              )}
              <button
                type="button"
                onClick={() => onSwitchTo3D()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7AD3E0] hover:underline"
              >
                <Box className="h-3.5 w-3.5" />
                {t.ar.switchTo3D}
              </button>
            </div>
          </div>
        )}

        {/* Loading State with Safe Cancel Action */}
        {status === "loading" && (
          <div className="relative z-20 flex h-full flex-col items-center justify-center bg-[#0A222D]/90 p-6 text-center text-white">
            <Loader2 className="h-10 w-10 animate-spin text-[var(--brand-vermilion)]" />
            <p className="mt-4 text-sm font-semibold">{t.ar.initializing}</p>
            <button
              type="button"
              onClick={stopSession}
              className="mt-5 rounded-xl border border-white/20 bg-white/8 px-4 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              {t.ar.cancelLoading}
            </button>
          </div>
        )}

        {/* Error States */}
        {(status === "error-permission" ||
          status === "error-nocamera" ||
          status === "error-targets") && (
          <div className="relative z-20 flex h-full flex-col items-center justify-center p-6 text-center text-white">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
              <CameraOff className="h-7 w-7" />
            </div>
            <h2 className="font-display text-2xl font-bold">
              {status === "error-permission"
                ? t.ar.permissionDeniedTitle
                : status === "error-nocamera"
                  ? t.ar.noCameraTitle
                  : t.ar.targetsMissingTitle}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#B6CCD4]">
              {status === "error-permission"
                ? t.ar.permissionDeniedBody
                : status === "error-nocamera"
                  ? t.ar.noCameraBody
                  : t.ar.targetsMissingBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => void startSession()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/8 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15"
              >
                <RefreshCw className="h-4 w-4" />
                {t.ar.retryCamera}
              </button>
              <button
                type="button"
                onClick={() => onSwitchTo3D()}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-vermilion)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-vermilion-dark)]"
              >
                <Box className="h-4 w-4" />
                {t.ar.switchTo3D}
              </button>
            </div>
          </div>
        )}

        {/* Live AR HUD Overlay */}
        {(status === "scanning" || status === "tracking") && (
          <>
            <div className="absolute top-3.5 right-3.5 left-3.5 z-20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0B1F2A]/75 p-1 backdrop-blur-md">
                {(
                  [
                    { id: "day", icon: Sun },
                    { id: "sunset", icon: Sunset },
                    { id: "night", icon: Moon },
                  ] as const
                ).map(({ id, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onLightingChange(id)}
                    aria-label={t.lighting[id]}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors ${
                      lighting === id
                        ? "bg-[var(--brand-vermilion)]"
                        : "hover:bg-white/15"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSnapshot}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold whitespace-nowrap text-[var(--ink)] hover:bg-[#EDF1F2] sm:px-3.5 sm:text-xs"
                >
                  <Camera className="h-3.5 w-3.5 shrink-0" />
                  {t.ar.takeSnapshot}
                </button>
                <button
                  type="button"
                  onClick={stopSession}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B1F2A]/75 px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-white backdrop-blur-md hover:bg-[#0B1F2A] sm:px-3.5 sm:text-xs"
                >
                  <CameraOff className="h-3.5 w-3.5 shrink-0" />
                  {t.ar.stopCamera}
                </button>
              </div>
            </div>

            {/* Signature White L-Corner Viewfinder Reticle (Matches Original Mobile Showcase) */}
            {status === "scanning" && (
              <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center p-6">
                <div className="relative h-52 w-52 sm:h-64 sm:w-64">
                  <span className="absolute top-0 left-0 h-10 w-10 rounded-tl-2xl border-t-[3.5px] border-l-[3.5px] border-white/95" />
                  <span className="absolute top-0 right-0 h-10 w-10 rounded-tr-2xl border-t-[3.5px] border-r-[3.5px] border-white/95" />
                  <span className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-2xl border-b-[3.5px] border-l-[3.5px] border-white/95" />
                  <span className="absolute right-0 bottom-0 h-10 w-10 rounded-br-2xl border-r-[3.5px] border-b-[3.5px] border-white/95" />
                </div>
                <div className="mt-6 rounded-xl border border-white/15 bg-[#0B1F2A]/78 px-4 py-2 text-center text-xs font-semibold text-white backdrop-blur-md">
                  {t.ar.scanningPrompt}
                </div>
                <p className="mt-2 rounded-full border border-white/12 bg-[#0B1F2A]/65 px-3.5 py-1 text-[11px] text-white/85 backdrop-blur-sm">
                  {t.ar.lightingTip}
                </p>
              </div>
            )}

            {snapshotToast && (
              <div className="absolute top-16 left-1/2 z-30 -translate-x-1/2 rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white">
                {t.ar.snapshotSaved}
              </div>
            )}

            {detected && (
              <div className="absolute right-3.5 bottom-3.5 left-3.5 z-20 mx-auto max-w-lg rounded-2xl border border-[var(--border)] bg-white/96 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--brand-teal)]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.ar.detectedBanner(detected.name[locale])}</span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {detected.city[locale]}, {detected.country[locale]} —{" "}
                      {detected.yearBuilt[locale]}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowInfoDrawer((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--ink)]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      {t.ar.openInfo}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTrivia(detected)}
                      className="animate-cta-pulse inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-vermilion)] px-3.5 py-2 text-xs font-bold text-white hover:bg-[var(--brand-vermilion-dark)]"
                    >
                      <Award className="h-3.5 w-3.5" />
                      {passport.stamps[detected.slug]?.goldSeal
                        ? t.explore.goldMastered
                        : t.ar.claimStamp}
                    </button>
                  </div>
                </div>

                {showInfoDrawer && (
                  <div className="mt-3 border-t border-[var(--border)] pt-3 text-left">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs leading-relaxed text-[var(--ink)]">
                        {detected.description[locale]}
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowInfoDrawer(false)}
                        aria-label={t.ar.closeInfo}
                        className="rounded p-1 text-[var(--ink-muted)] hover:bg-black/5"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-2.5 rounded-xl bg-[var(--surface-tint)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--ink)]">
                      <strong className="text-[var(--brand-teal)]">
                        {t.explore.funFactTitle}:
                      </strong>{" "}
                      {detected.funFact[locale]}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
