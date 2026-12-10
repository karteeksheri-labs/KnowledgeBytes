import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Box, Eye, Layers, Pause, Play, RotateCcw, Tag } from 'lucide-react';
import type { Hardware3DModelId, HardwareSubPart } from '@/types/course';
import { buildHardware3DModel } from './hardware3DBuilders';

interface Hardware3DStageProps {
  modelId: Hardware3DModelId;
  title: string;
  subParts: HardwareSubPart[];
  selectedPartId?: string;
  onSelectPart?: (partId: string) => void;
  height?: number;
}

export const Hardware3DStage: React.FC<Hardware3DStageProps> = ({
  modelId,
  title,
  subParts,
  selectedPartId: controlledPartId,
  onSelectPart,
  height = 360,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelPinRef = useRef<HTMLDivElement | null>(null);

  const [internalSelected, setInternalSelected] = useState<string>(subParts[0]?.id ?? '');
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isolateMode, setIsolateMode] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const activePartId = controlledPartId ?? internalSelected;
  const selectPart = (id: string) => {
    setInternalSelected(id);
    onSelectPart?.(id);
  };

  const explodedRef = useRef(exploded);
  explodedRef.current = exploded;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const isolateRef = useRef(isolateMode);
  isolateRef.current = isolateMode;
  const showLabelsRef = useRef(showLabels);
  showLabelsRef.current = showLabels;
  const activePartRef = useRef(activePartId);
  activePartRef.current = activePartId;

  const resetCameraRef = useRef<() => void>(() => {});

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(320, container.clientWidth || 640);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio HDR reflections for realistic metallic sheen on copper, nickel, gold & platters
    let pmrem: THREE.PMREMGenerator | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;
    try {
      pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      roomEnv.dispose();
    } catch {
      // Fallback safely to studio directional lights
    }

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const defaultPos =
      modelId === 'full-pc' ? new THREE.Vector3(6.6, 3.2, 6.4) : new THREE.Vector3(4.2, 2.7, 4.4);
    camera.position.copy(defaultPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.2;
    controls.maxDistance = 15;

    resetCameraRef.current = () => {
      camera.position.copy(defaultPos);
      controls.target.set(0, 0, 0);
      controls.update();
    };

    // Balanced 3-point studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.3);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fillLight.position.set(-7, 4, -5);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.5);
    rimLight.position.set(0, -4, 6);
    scene.add(rimLight);

    // Subtle studio floor shadow disc
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = modelId === 'full-pc' ? -2.32 : -1.75;
    scene.add(floor);

    const modelGroup = buildHardware3DModel(modelId);
    scene.add(modelGroup);

    // Clone materials per mesh and preserve original PBR state so X-Ray/Selection toggles cleanly
    modelGroup.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.material) {
        const cloned = (mesh.material as THREE.Material).clone();
        mesh.material = cloned;
        if (cloned instanceof THREE.MeshStandardMaterial) {
          mesh.userData.origOpacity = cloned.opacity;
          mesh.userData.origTransparent = cloned.transparent;
          mesh.userData.origDepthWrite = cloned.depthWrite;
          mesh.userData.origEmissive = cloned.emissive.getHex();
          mesh.userData.origEmissiveIntensity = cloned.emissiveIntensity;
        }
      }
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(modelGroup.children, true);
      // Raycast straight through tempered glass panel to pick real internal parts behind it
      const hit =
        hits.find((h) => !h.object.userData?.isGlassPanel && h.object.userData?.partId) ?? hits[0];
      const partId = hit?.object.userData?.partId as string | undefined;
      if (partId) selectPart(partId);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let explodeProgress = 0;
    const partBox = new THREE.Box3();
    const partCenter = new THREE.Vector3();
    const meshBox = new THREE.Box3();
    const projVec = new THREE.Vector3();
    let tick = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      tick += 0.06;
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.1;
      controls.update();

      const targetExplode = explodedRef.current ? 1 : 0;
      explodeProgress += (targetExplode - explodeProgress) * 0.1;

      const selectedId = activePartRef.current;
      const isIsolating = isolateRef.current;
      const pulse = 0.16 + Math.sin(tick) * 0.06;
      partBox.makeEmpty();

      modelGroup.traverse((obj) => {
        if (obj.userData?.basePos && obj.userData?.explodeOffset) {
          const base = obj.userData.basePos as THREE.Vector3;
          const off = obj.userData.explodeOffset as THREE.Vector3;
          obj.position.set(
            base.x + off.x * explodeProgress,
            base.y + off.y * explodeProgress,
            base.z + off.z * explodeProgress
          );
        }

        // Spin cooling fans & HDD magnetic platters continuously
        const spinAxis = obj.userData?.spinAxis as 'x' | 'y' | 'z' | undefined;
        if (spinAxis) {
          const speed = (obj.userData.spinSpeed as number | undefined) ?? 0.09;
          obj.rotation[spinAxis] += speed;
        }

        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) {
          const isSelected = mesh.userData?.partId === selectedId;
          const origEmissive = (mesh.userData.origEmissive as number | undefined) ?? 0x000000;
          const origEmInt = (mesh.userData.origEmissiveIntensity as number | undefined) ?? 0;
          const origOpacity = (mesh.userData.origOpacity as number | undefined) ?? 1;
          const origTransp = (mesh.userData.origTransparent as boolean | undefined) ?? false;
          const origDepthWrite = (mesh.userData.origDepthWrite as boolean | undefined) ?? true;

          if (isSelected) {
            // Subtle selection rim highlight without washing out PCB/metal textures
            mesh.material.emissive.setHex(origEmissive !== 0 ? origEmissive : 0x2563eb);
            mesh.material.emissiveIntensity = Math.max(origEmInt, pulse);
            mesh.material.opacity = origOpacity;
            mesh.material.transparent = origTransp;
            mesh.material.depthWrite = origDepthWrite;

            if (!mesh.userData.isGlassPanel) {
              meshBox.setFromObject(mesh);
              partBox.union(meshBox);
            }
          } else {
            mesh.material.emissive.setHex(origEmissive);
            mesh.material.emissiveIntensity = origEmInt;
            if (isIsolating) {
              mesh.material.transparent = true;
              mesh.material.opacity = mesh.userData.isGlassPanel ? 0.05 : 0.14;
              mesh.material.depthWrite = false;
            } else {
              mesh.material.transparent = origTransp;
              mesh.material.opacity = origOpacity;
              mesh.material.depthWrite = origDepthWrite;
            }
          }
        }
      });

      // Project floating 3D callout pin over selected component
      const pinEl = labelPinRef.current;
      if (pinEl) {
        if (showLabelsRef.current && !partBox.isEmpty()) {
          partBox.getCenter(partCenter);
          projVec.copy(partCenter).project(camera);
          const cw = container.clientWidth || width;
          const sx = (projVec.x * 0.5 + 0.5) * cw;
          const sy = (-projVec.y * 0.5 + 0.5) * height;
          if (projVec.z < 1 && sx > 24 && sx < cw - 24 && sy > 20 && sy < height - 20) {
            pinEl.style.opacity = '1';
            pinEl.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -125%)`;
          } else {
            pinEl.style.opacity = '0';
          }
        } else {
          pinEl.style.opacity = '0';
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      envRT?.dispose();
      pmrem?.dispose();
      floor.geometry.dispose();
      floorMat.dispose();
      modelGroup.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, [modelId, height]);

  const activePart = subParts.find((p) => p.id === activePartId) ?? subParts[0];

  return (
    <section
      aria-label={`3D Hardware Model: ${title}`}
      className="my-6 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
    >
      {/* 3D Controls Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400">
            <Box className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{title}</h3>
              <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                CAD 3D STUDIO
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Drag to orbit 360° · Scroll to zoom · Click any real hardware part to inspect
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              exploded
                ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {exploded ? 'Collapse View' : 'Explode View'}
          </button>

          <button
            type="button"
            onClick={() => setIsolateMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              isolateMode
                ? 'border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
            }`}
            title="Ghost unselected parts to inspect buried components inside the case"
          >
            <Eye className="h-3.5 w-3.5" />
            {isolateMode ? 'X-Ray ON' : 'X-Ray Isolate'}
          </button>

          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
              showLabels
                ? 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            Pin
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoRotate ? 'Pause Spin' : 'Auto-Rotate'}
          </button>

          <button
            type="button"
            onClick={() => resetCameraRef.current()}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* WebGL Canvas or Graceful Fallback */}
      <div className="relative bg-lab-grid border-b border-[var(--border-subtle)] overflow-hidden">
        {webglUnavailable ? (
          <div
            style={{ height }}
            className="flex flex-col items-center justify-center p-6 text-center text-xs text-[var(--text-secondary)]"
          >
            <Box className="mb-2 h-8 w-8 text-[var(--accent-primary)] opacity-70" />
            <p className="font-semibold text-[var(--text-primary)]">
              Interactive 3D Inspector ({title})
            </p>
            <p className="mt-1 max-w-md">
              Select any hardware sub-part below to inspect what it does, where it sits, and its
              engineering significance.
            </p>
          </div>
        ) : (
          <>
            <div
              ref={containerRef}
              style={{ height }}
              className="w-full cursor-grab active:cursor-grabbing"
            />
            {activePart && (
              <div
                ref={labelPinRef}
                style={{ opacity: 0 }}
                className="pointer-events-none absolute top-0 left-0 z-10 flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-[var(--bg-surface)]/92 px-3 py-1 text-[11px] font-bold text-[var(--text-primary)] shadow-md backdrop-blur-sm transition-opacity duration-150 whitespace-nowrap"
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: activePart.colorHex }}
                />
                <span>{activePart.name.split('(')[0].trim()}</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sub-Part Pills + Detailed Inspector */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {subParts.map((part) => {
            const active = part.id === activePart?.id;
            return (
              <button
                key={part.id}
                type="button"
                onClick={() => selectPart(part.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: part.colorHex }}
                />
                {part.name}
              </button>
            );
          })}
        </div>

        {activePart && (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/35 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[var(--text-primary)]">
                {activePart.name}
              </h4>
              <span className="rounded-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-primary)]">
                {activePart.specs}
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 text-xs leading-relaxed">
              <div>
                <div className="font-bold text-[var(--text-primary)]">What It Does</div>
                <p className="mt-0.5 text-[var(--text-secondary)]">{activePart.role}</p>
              </div>
              <div>
                <div className="font-bold text-[var(--text-primary)]">Where It Lives</div>
                <p className="mt-0.5 text-[var(--text-secondary)]">{activePart.where}</p>
              </div>
              <div>
                <div className="font-bold text-[var(--text-primary)]">Why It Matters</div>
                <p className="mt-0.5 text-[var(--text-secondary)]">{activePart.significance}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
