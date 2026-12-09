import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Box, Layers, Pause, Play, RotateCcw } from 'lucide-react';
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
  const [internalSelected, setInternalSelected] = useState<string>(subParts[0]?.id ?? '');
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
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
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const defaultPos = modelId === 'full-pc' ? new THREE.Vector3(6.2, 3.6, 6.2) : new THREE.Vector3(4.2, 2.8, 4.4);
    camera.position.copy(defaultPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.4;
    controls.maxDistance = 14;

    resetCameraRef.current = () => {
      camera.position.copy(defaultPos);
      controls.target.set(0, 0, 0);
      controls.update();
    };

    // Studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.75);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const modelGroup = buildHardware3DModel(modelId);
    scene.add(modelGroup);

    // Clone materials per mesh so individual sub-part highlight glows work cleanly
    modelGroup.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.material) {
        mesh.material = (mesh.material as THREE.Material).clone();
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
      if (moved > 6) return; // Ignore orbit drag releases
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(modelGroup.children, true);
      if (hits.length > 0) {
        const partId = hits[0].object.userData?.partId as string | undefined;
        if (partId) selectPart(partId);
      }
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

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.4;
      controls.update();

      const targetExplode = explodedRef.current ? 1 : 0;
      explodeProgress += (targetExplode - explodeProgress) * 0.1;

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
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) {
          const isSelected = mesh.userData?.partId === activePartRef.current;
          mesh.material.emissive.setHex(isSelected ? 0x2563eb : 0x000000);
          mesh.material.emissiveIntensity = isSelected ? 0.45 : 0;
        }
      });

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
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
                INTERACTIVE 3D
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Drag to rotate 360° · Scroll to zoom · Click any 3D sub-part to inspect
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
      <div className="relative bg-lab-grid border-b border-[var(--border-subtle)]">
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
          <div ref={containerRef} style={{ height }} className="w-full cursor-grab active:cursor-grabbing" />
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
