import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Box, Layers, Pause, Play, RotateCcw } from 'lucide-react';

export type Ai3DSceneId = 'embeddings' | 'loss-landscape' | 'transformer-stack';

export interface Ai3DNodeInfo {
  id: string;
  label: string;
  plainEnglish: string;
  deepTechnical: string;
  lessonSlug: string;
  color: string;
}

export const AI_3D_SCENE_NODES: Record<Ai3DSceneId, Ai3DNodeInfo[]> = {
  embeddings: [
    {
      id: 'king',
      label: 'King [Royalty + Male]',
      plainEnglish: 'Sits high on the Royalty axis and on the Male side of the meaning galaxy.',
      deepTechnical: 'Dense embedding vector v_King ≈ [0.85, 0.90, 0.10]ᵀ normalized onto semantic hypersphere.',
      lessonSlug: 'embeddings-vector-space',
      color: '#a855f7',
    },
    {
      id: 'queen',
      label: 'Queen [Royalty + Female]',
      plainEnglish: 'Reachable directly by taking King − Man + Woman—meaning behaves like geometry!',
      deepTechnical: 'Linear offset v_King − v_Man + v_Woman aligns within cosine similarity > 0.98 of v_Queen.',
      lessonSlug: 'embeddings-vector-space',
      color: '#ec4899',
    },
    {
      id: 'paris-tokyo',
      label: 'Paris / Tokyo [Capital Cities]',
      plainEnglish: 'Capital cities form a tight parallel neighborhood sharing the "capital-of" vector arrow.',
      deepTechnical: 'Relational analogy direction Δ_cap ≈ v_Paris − v_France ≈ v_Tokyo − v_Japan.',
      lessonSlug: 'embeddings-vector-space',
      color: '#06b6d4',
    },
    {
      id: 'neural-cluster',
      label: 'Server / Laptop [Technology]',
      plainEnglish: 'Hardware and tech words cluster together far away from nature and royalty.',
      deepTechnical: 'Clustered orthogonal subspace minimizing intra-topic Euclidean distance.',
      lessonSlug: 'unsupervised-clustering-pca',
      color: '#10b981',
    },
  ],
  'loss-landscape': [
    {
      id: 'adam-ball',
      label: 'Adam Optimizer (Cyan Sphere)',
      plainEnglish: 'Adapts step size per slope so it glides smoothly into the deep green valley minimum.',
      deepTechnical: 'Tracks bias-corrected m̂_t and √v̂_t moments to precondition anisotropic Hessian ravines.',
      lessonSlug: 'loss-functions-gradient-descent',
      color: '#06b6d4',
    },
    {
      id: 'momentum-ball',
      label: 'Momentum (Amber Sphere)',
      plainEnglish: 'Builds rolling speed through gentle slopes and powers past tiny bumps.',
      deepTechnical: 'Exponential velocity accumulation v_t = β v_{t−1} − η ∇L dampens high-frequency ravine zigzags.',
      lessonSlug: 'loss-functions-gradient-descent',
      color: '#f59e0b',
    },
    {
      id: 'sgd-ball',
      label: 'Plain SGD (Rose Sphere)',
      plainEnglish: 'Feels only the current slope under its feet—simple, but bounces more in narrow canyons.',
      deepTechnical: 'First-order steepest descent θ ← θ − η g_t without curvature preconditioning.',
      lessonSlug: 'loss-functions-gradient-descent',
      color: '#f43f5e',
    },
  ],
  'transformer-stack': [
    {
      id: 'embed-layer',
      label: '1. Token + RoPE Embeddings',
      plainEnglish: 'Turns chopped subword pieces into numbered vectors stamped with word order.',
      deepTechnical: 'Lookup E[token_id] ∈ R^d_model with rotary relative phase offsets applied inside attention.',
      lessonSlug: 'tokenization-bpe-subwords',
      color: '#3b82f6',
    },
    {
      id: 'attn-layer',
      label: '2. Multi-Head Self-Attention',
      plainEnglish: 'Glowing arcs let every word ask all earlier words what context matters right now.',
      deepTechnical: 'Causal softmax(QKᵀ/√d_k)V across H heads with residual + RMSNorm highway.',
      lessonSlug: 'self-attention-transformers',
      color: '#8b5cf6',
    },
    {
      id: 'mlp-layer',
      label: '3. SwiGLU Feed-Forward MLP',
      plainEnglish: 'Processes gathered clues and recalls stored factual patterns inside each token.',
      deepTechnical: 'Gated position-wise FFN (Swish(xW₁) ⊙ xV)W₂ storing ~2/3 of Transformer parameters.',
      lessonSlug: 'neurons-activations-mlp',
      color: '#10b981',
    },
    {
      id: 'logits-layer',
      label: '4. Logits & Softmax Sampling',
      plainEnglish: 'Ranks every word in the dictionary and samples the next token using Temperature & Top-P.',
      deepTechnical: 'Unembedding head z = h_final W_Uᵀ followed by temperature-scaled softmax & nucleus cutoff.',
      lessonSlug: 'llm-next-token-sampling',
      color: '#f59e0b',
    },
  ],
};

interface Ai3DStageProps {
  sceneId: Ai3DSceneId;
  selectedNodeId?: string;
  onSelectNode?: (id: string) => void;
  height?: number;
}

export const Ai3DStage: React.FC<Ai3DStageProps> = ({
  sceneId,
  selectedNodeId,
  onSelectNode,
  height = 420,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const explodedRef = useRef(exploded);
  explodedRef.current = exploded;
  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;
  const resetCameraRef = useRef<() => void>(() => {});

  const nodes = AI_3D_SCENE_NODES[sceneId];
  const activeNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];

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
    const defaultPos = new THREE.Vector3(4.8, 3.3, 5.2);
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

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dir = new THREE.DirectionalLight(0xffffff, 1.1);
    dir.position.set(5, 8, 6);
    scene.add(dir);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const stackGroups: Array<{ group: THREE.Object3D; baseY: number; explodeOffset: number }> = [];
    const orbitSpheres: Array<{ mesh: THREE.Mesh; phase: number; radius: number }> = [];

    if (sceneId === 'embeddings') {
      const grid = new THREE.GridHelper(6, 12, 0x6366f1, 0x334155);
      grid.position.y = -1.4;
      rootGroup.add(grid);

      const pts: Array<{ pos: [number, number, number]; color: number; id: string }> = [
        { pos: [1.5, 1.3, 0.3], color: 0xa855f7, id: 'king' },
        { pos: [1.5, -0.7, 0.35], color: 0xec4899, id: 'queen' },
        { pos: [0.2, 1.2, 0.15], color: 0x8b5cf6, id: 'king' },
        { pos: [0.2, -0.8, 0.2], color: 0xf472b6, id: 'queen' },
        { pos: [-1.5, 0.5, 1.4], color: 0x06b6d4, id: 'paris-tokyo' },
        { pos: [-1.0, -0.4, 1.5], color: 0x22d3ee, id: 'paris-tokyo' },
        { pos: [0.9, 0.1, -1.5], color: 0x10b981, id: 'neural-cluster' },
        { pos: [1.2, 0.4, -1.2], color: 0x34d399, id: 'neural-cluster' },
      ];

      pts.forEach((p, idx) => {
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 24, 24),
          new THREE.MeshStandardMaterial({ color: p.color, emissive: p.color, emissiveIntensity: 0.35 })
        );
        mesh.position.set(...p.pos);
        mesh.userData = { nodeId: p.id };
        rootGroup.add(mesh);
        stackGroups.push({ group: mesh, baseY: p.pos[1], explodeOffset: (idx % 3 - 1) * 0.45 });
      });

      const lineMat = new THREE.LineBasicMaterial({ color: 0xec4899 });
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(1.5, 1.3, 0.3),
        new THREE.Vector3(1.5, -0.7, 0.35),
      ]);
      rootGroup.add(new THREE.Line(lineGeo, lineMat));
    } else if (sceneId === 'loss-landscape') {
      const geo = new THREE.PlaneGeometry(5.2, 5.2, 28, 28);
      geo.rotateX(-Math.PI / 2);
      const posAttr = geo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const y = 0.22 * x * x + 0.38 * z * z - 0.65 + 0.18 * Math.sin(x * 2) * Math.cos(z * 2);
        posAttr.setY(i, y);
      }
      geo.computeVertexNormals();
      const surf = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          color: 0x4f46e5,
          wireframe: true,
          transparent: true,
          opacity: 0.55,
        })
      );
      rootGroup.add(surf);

      [
        { color: 0x06b6d4, phase: 0, radius: 1.5, id: 'adam-ball' },
        { color: 0xf59e0b, phase: 1.8, radius: 1.7, id: 'momentum-ball' },
        { color: 0xf43f5e, phase: 3.4, radius: 2.0, id: 'sgd-ball' },
      ].forEach((b) => {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 20, 20),
          new THREE.MeshStandardMaterial({ color: b.color, emissive: b.color, emissiveIntensity: 0.45 })
        );
        sphere.userData = { nodeId: b.id };
        rootGroup.add(sphere);
        orbitSpheres.push({ mesh: sphere, phase: b.phase, radius: b.radius });
      });
    } else {
      const slabs = [
        { id: 'embed-layer', y: -1.2, color: 0x3b82f6 },
        { id: 'attn-layer', y: -0.4, color: 0x8b5cf6 },
        { id: 'mlp-layer', y: 0.4, color: 0x10b981 },
        { id: 'logits-layer', y: 1.2, color: 0xf59e0b },
      ];
      slabs.forEach((s, idx) => {
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(2.8, 0.28, 2.0),
          new THREE.MeshStandardMaterial({
            color: s.color,
            transparent: true,
            opacity: 0.82,
            roughness: 0.3,
          })
        );
        box.position.y = s.y;
        box.userData = { nodeId: s.id };
        rootGroup.add(box);
        stackGroups.push({ group: box, baseY: s.y, explodeOffset: (idx - 1.5) * 0.55 });
      });
    }

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (autoRotateRef.current) {
        rootGroup.rotation.y += 0.004;
      }
      const ex = explodedRef.current ? 1 : 0;
      stackGroups.forEach((item) => {
        const targetY = item.baseY + ex * item.explodeOffset;
        item.group.position.y += (targetY - item.group.position.y) * 0.1;
      });
      orbitSpheres.forEach((o) => {
        const r = Math.max(0.15, o.radius * (0.45 + 0.45 * Math.cos(t * 0.6 + o.phase) ** 2));
        const ang = t * 0.9 + o.phase;
        const x = r * Math.cos(ang);
        const z = r * Math.sin(ang);
        const y = 0.22 * x * x + 0.38 * z * z - 0.5;
        o.mesh.position.set(x, y, z);
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(320, container.clientWidth || 640);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [sceneId, height]);

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-4 py-2.5">
        <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--text-primary)]">
          <Box className="h-4 w-4 text-violet-500" />
          3D AI Universe Explorer · {sceneId.replace('-', ' ').toUpperCase()}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
              exploded
                ? 'bg-violet-600 text-white border-violet-600'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {exploded ? 'Collapse Layers' : 'Explode View'}
          </button>
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold cursor-pointer"
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoRotate ? 'Pause Spin' : 'Auto Spin'}
          </button>
          <button
            type="button"
            onClick={() => resetCameraRef.current()}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {webglUnavailable ? (
        <div className="bg-lab-grid p-6 text-center space-y-3" style={{ minHeight: height }}>
          <div className="font-mono text-xs font-bold text-violet-600 dark:text-violet-400">
            Interactive 3D Schematic Projection (Headless / Software Mode)
          </div>
          <p className="text-xs text-[var(--text-secondary)] max-w-lg mx-auto">
            Select any concept node below to inspect its 3D semantic, gradient, or Transformer role.
          </p>
          <div className="grid gap-2 sm:grid-cols-2 max-w-2xl mx-auto pt-2 text-left">
            {nodes.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => onSelectNode?.(node.id)}
                className={`rounded-xl border p-3 text-xs cursor-pointer transition-all ${
                  activeNode.id === node.id
                    ? 'border-violet-500 bg-violet-500/15'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                }`}
              >
                <div className="font-bold text-[var(--text-primary)]">{node.label}</div>
                <div className="mt-1 text-[var(--text-secondary)]">{node.plainEnglish}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="w-full bg-gradient-to-b from-slate-950 via-[#0d1324] to-slate-900"
          style={{ height }}
        />
      )}

      {/* Clickable 3D Node Legend */}
      <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 px-4 py-3">
        {nodes.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onSelectNode?.(n.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
              activeNode.id === n.id
                ? 'border-violet-600 bg-violet-600 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: n.color }} />
            {n.label}
          </button>
        ))}
      </div>
    </div>
  );
};
