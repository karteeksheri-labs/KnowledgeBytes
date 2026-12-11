import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, Sparkles } from 'lucide-react';
import { AI_3D_SCENE_NODES, Ai3DStage, type Ai3DSceneId } from '@/components/ai/Ai3DStage';
import { useLearning } from '@/context/LearningContext';

const SCENES: Array<{ id: Ai3DSceneId; label: string; subtitle: string }> = [
  {
    id: 'embeddings',
    label: '1. 3D Embedding Galaxy',
    subtitle: 'See how concepts cluster in meaning space (`King − Man + Woman ≈ Queen`).',
  },
  {
    id: 'loss-landscape',
    label: '2. 3D Loss Landscape',
    subtitle: 'Watch SGD, Momentum, and Adam descend curved hills and valleys.',
  },
  {
    id: 'transformer-stack',
    label: '3. 3D Transformer Stack',
    subtitle: 'Explode the 4 core layers from Tokens → Attention → MLP → Logits.',
  },
];

export const AiExplorer3DPage: React.FC = () => {
  const { getEffectiveDepth, setTrackLearningDepth } = useLearning();
  const [sceneId, setSceneId] = useState<Ai3DSceneId>('embeddings');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(AI_3D_SCENE_NODES.embeddings[0].id);

  const depth = getEffectiveDepth('artificial-intelligence', 'beginner');
  const isEveryone = depth === 'beginner';
  const nodes = AI_3D_SCENE_NODES[sceneId];
  const activeNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];

  return (
    <div className="kb-shell py-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-violet-600 dark:text-violet-400">
            <Box className="h-3.5 w-3.5" /> 3D AI LATENT &amp; NEURAL SPACE EXPLORER
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Inside Artificial Intelligence: Interactive 3D Worlds
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Orbit the 3D Semantic Embedding Galaxy, watch optimizers descend a 3D Loss Landscape, or explode a 3D Transformer stack.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5 text-xs font-bold">
            <button
              type="button"
              onClick={() => setTrackLearningDepth('beginner', 'artificial-intelligence')}
              className={`rounded-md px-2.5 py-1 cursor-pointer ${
                isEveryone ? 'bg-emerald-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              🌱 Everyone
            </button>
            <button
              type="button"
              onClick={() => setTrackLearningDepth('full', 'artificial-intelligence')}
              className={`rounded-md px-2.5 py-1 cursor-pointer ${
                !isEveryone ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
              }`}
            >
              🔬 Go Deeper
            </button>
          </div>
          <Link
            to={`/courses/artificial-intelligence/lessons/${activeNode.lessonSlug}`}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-violet-700"
          >
            Open Matching Lab <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {SCENES.map((sc) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => {
              setSceneId(sc.id);
              setSelectedNodeId(AI_3D_SCENE_NODES[sc.id][0].id);
            }}
            className={`rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer transition-colors ${
              sceneId === sc.id
                ? 'bg-violet-600 text-white border-violet-600'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(360px,0.85fr)] items-start">
        <Ai3DStage
          sceneId={sceneId}
          selectedNodeId={activeNode.id}
          onSelectNode={setSelectedNodeId}
          height={480}
        />

        <aside className="xl:sticky xl:top-20 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-violet-600 dark:text-violet-400">
            <Sparkles className="h-4 w-4" /> SELECTED 3D CONCEPT
          </div>
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{activeNode.label}</h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{activeNode.plainEnglish}</p>
          {!isEveryone && (
            <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3.5 font-mono text-xs leading-relaxed text-violet-700 dark:text-violet-300">
              <strong>Deep Technical Mechanism:</strong> {activeNode.deepTechnical}
            </div>
          )}
          <div className="border-t border-[var(--border-subtle)] pt-3">
            <Link
              to={`/courses/artificial-intelligence/lessons/${activeNode.lessonSlug}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-700"
            >
              Launch Interactive Lab for This Concept <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};
