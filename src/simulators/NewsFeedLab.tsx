import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Megaphone, RefreshCw, Sparkles, Users } from 'lucide-react';

type FanoutMode = 'push' | 'pull' | 'hybrid';

export const NewsFeedLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<FanoutMode>('push');
  const [authorType, setAuthorType] = useState<'normal' | 'celebrity'>('normal');
  const [queueMutations, setQueueMutations] = useState(0);
  const [readLatencyMs, setReadLatencyMs] = useState(4);
  const [feedItems, setFeedItems] = useState<string[]>([
    'Alice posted: "Just deployed v2.4!"',
  ]);
  const [statusText, setStatusText] = useState(
    'Publish posts as a Normal User (250 followers) vs. Celebrity (10M followers) across Push, Pull, and Hybrid modes.'
  );

  const publishPost = () => {
    const isCeleb = authorType === 'celebrity';
    const followers = isCeleb ? 10_000_000 : 250;
    const label = isCeleb
      ? '⭐ Celebrity (@taylorswift) posted: "New tour dates!"'
      : 'Alice (@alice, 250 followers) posted: "System design notes"';

    setFeedItems((prev) => [label, ...prev].slice(0, 6));

    if (mode === 'push') {
      setQueueMutations((q) => q + followers);
      setReadLatencyMs(4);
      if (isCeleb) completeExperiment(lesson.slug, 'exp-feed-2');
      else completeExperiment(lesson.slug, 'exp-feed-1');
      setStatusText(
        isCeleb
          ? 'CELEBRITY QUEUE STORM! Pure Fan-out-on-Write queued 10,000,000 Redis timeline writes!'
          : 'Fan-out-on-Write pushed post_id to 250 Redis timelines in 12ms. Reads stay ~4ms.'
      );
    } else if (mode === 'pull') {
      setQueueMutations((q) => q + 1);
      setReadLatencyMs(240);
      setStatusText(
        'Fan-out-on-Read wrote only 1 Post DB row, but followers now pay ~240ms scatter-gather on read.'
      );
    } else {
      // Hybrid
      completeExperiment(lesson.slug, 'exp-feed-3');
      if (isCeleb) {
        setQueueMutations((q) => q + 1);
        setReadLatencyMs(18);
        setStatusText(
          'HYBRID WIN: Celebrity post skipped the 10M push queue (1 DB/cache write); followers merge it cleanly on read (~18ms)!'
        );
      } else {
        setQueueMutations((q) => q + 250);
        setReadLatencyMs(4);
        setStatusText(
          'HYBRID PUSH: Normal user pushed to 250 Redis timelines immediately.'
        );
      }
    }
  };

  const readTimeline = () => {
    if (mode === 'push') {
      setReadLatencyMs(4);
      setStatusText('Read Feed (Push): Single Redis LRANGE call returned timeline in 4ms.');
    } else if (mode === 'pull') {
      setReadLatencyMs(240);
      setStatusText('Read Feed (Pull): Fan-out queried 450 followed authors in DB & k-way merged in 240ms.');
    } else {
      setReadLatencyMs(18);
      setStatusText('Read Feed (Hybrid): Fetched pre-pushed Redis timeline + merged 3 followed celebrities in 18ms.');
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Social News Feed Fan-Out Simulator"
      subtitle="Experience the 10M-follower Celebrity Problem and compare Push, Pull, and Hybrid timelines"
      experiments={lesson.experiments}
      presets={[
        { id: 'push', label: 'Fan-out on Write (Push)' },
        { id: 'pull', label: 'Fan-out on Read (Pull)' },
        { id: 'hybrid', label: 'Hybrid (Production)' },
      ]}
      activePreset={mode}
      onSelectPreset={(id) => setMode(id as FanoutMode)}
      onReset={() => {
        setQueueMutations(0);
        setReadLatencyMs(4);
        setFeedItems(['Alice posted: "Just deployed v2.4!"']);
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Total Write Queue Ops',
          value:
            queueMutations >= 1_000_000
              ? `${(queueMutations / 1_000_000).toFixed(1)}M`
              : queueMutations.toLocaleString(),
          tone: queueMutations >= 1_000_000 ? 'bad' : 'good',
        },
        {
          label: 'Follower Read Latency',
          value: `${readLatencyMs} ms`,
          tone: readLatencyMs > 100 ? 'warn' : 'good',
        },
        { label: 'Active Strategy', value: mode.toUpperCase() },
        { label: 'Author Profile', value: authorType === 'celebrity' ? '10M Followers' : '250 Followers' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAuthorType('normal')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                authorType === 'normal'
                  ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Users className="h-3.5 w-3.5" /> Normal User (250)
            </button>
            <button
              type="button"
              onClick={() => setAuthorType('celebrity')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                authorType === 'celebrity'
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> Celebrity (10M Followers)
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={publishPost}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Megaphone className="h-3.5 w-3.5" /> Publish Post
            </button>
            <button
              type="button"
              onClick={readTimeline}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Load Follower Feed
            </button>
          </div>
        </div>

        <TopologyCanvas
          height={165}
          viewBoxHeight={165}
          ariaLabel="News Feed fan-out topology"
          nodes={[
            {
              id: 'author',
              x: 100,
              y: 82,
              label: authorType === 'celebrity' ? 'Celebrity (10M)' : 'Normal (250)',
              sublabel: 'Publishes Post',
              status: authorType === 'celebrity' && mode === 'push' ? 'error' : 'accent',
            },
            {
              id: 'worker',
              x: 365,
              y: 45,
              label: 'Fan-out Workers',
              sublabel: mode === 'pull' ? 'Bypassed' : `${queueMutations.toLocaleString()} ops`,
              status: mode === 'push' && authorType === 'celebrity' ? 'error' : 'healthy',
            },
            {
              id: 'celeb-cache',
              x: 365,
              y: 125,
              label: 'Post Cache (Pull)',
              sublabel: 'O(1) Write',
              status: 'healthy',
            },
            {
              id: 'reader',
              x: 635,
              y: 82,
              label: 'Follower Feed',
              sublabel: `${readLatencyMs}ms read`,
              status: readLatencyMs > 100 ? 'warn' : 'healthy',
            },
          ]}
          edges={[
            {
              from: 'author',
              to: 'worker',
              active: mode === 'push' || (mode === 'hybrid' && authorType === 'normal'),
              dashed: mode === 'pull' || (mode === 'hybrid' && authorType === 'celebrity'),
              tone: mode === 'push' && authorType === 'celebrity' ? 'error' : 'success',
            },
            {
              from: 'author',
              to: 'celeb-cache',
              active: mode === 'pull' || (mode === 'hybrid' && authorType === 'celebrity'),
            },
            { from: 'worker', to: 'reader', active: mode !== 'pull', tone: 'success' },
            {
              from: 'celeb-cache',
              to: 'reader',
              active: mode === 'pull' || mode === 'hybrid',
              tone: mode === 'pull' ? 'warn' : 'normal',
            },
          ]}
        />

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Follower Bob’s Merged Home Timeline (IDs Hydrated from Post Cache)
          </div>
          <div className="space-y-1.5">
            {feedItems.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 px-3 py-2 text-xs font-medium"
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </LabShell>
  );
};
