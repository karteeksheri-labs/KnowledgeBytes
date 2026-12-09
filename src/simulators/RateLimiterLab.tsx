import React, { useEffect, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  advanceRateLimiterTick,
  createInitialRateLimiter,
  processRateLimiterRequest,
  type RateLimiterAlgorithm,
  type RateLimiterState,
} from './engines/rateLimiterEngine';
import { Send, Zap } from 'lucide-react';

interface ReqEvent {
  id: number;
  allowed: boolean;
  label: string;
}

export const RateLimiterLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [algo, setAlgo] = useState<RateLimiterAlgorithm>('token-bucket');
  const [state, setState] = useState<RateLimiterState>(() =>
    createInitialRateLimiter('token-bucket', 8, 2, 5)
  );
  const [nowSec, setNowSec] = useState(0);
  const [events, setEvents] = useState<ReqEvent[]>([]);
  const [statusText, setStatusText] = useState(
    'Capacity = 8 requests per 5s window (or 2 tokens/sec refill). Send single requests or bursts!'
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNowSec((t) => {
        const nextT = Number((t + 0.5).toFixed(1));
        setState((prev) => advanceRateLimiterTick(prev, 0.5, nextT));
        return nextT;
      });
    }, 500);
    return () => clearInterval(timer);
  }, []);

  const switchAlgo = (nextAlgo: RateLimiterAlgorithm) => {
    setAlgo(nextAlgo);
    setState(createInitialRateLimiter(nextAlgo, 8, 2, 5));
    setNowSec(0);
    setEvents([]);
    setStatusText(`Switched to ${nextAlgo.replace('-', ' ').toUpperCase()}.`);
  };

  const sendRequests = (count: number) => {
    setState((prev) => {
      let cur = prev;
      const newEvents: ReqEvent[] = [];
      let passCount = 0;
      let blockCount = 0;
      for (let i = 0; i < count; i++) {
        const res = processRateLimiterRequest(cur, nowSec);
        cur = res.state;
        if (res.allowed) passCount++;
        else blockCount++;
        newEvents.push({
          id: Date.now() + i + Math.random(),
          allowed: res.allowed,
          label: res.allowed ? '200 OK' : '429 LIMIT',
        });
      }
      setEvents((e) => [...newEvents, ...e].slice(0, 18));
      if (algo === 'fixed-window' && cur.accepted > cur.capacity) {
        completeExperiment(lesson.slug, 'exp-rl-1');
      }
      if (algo === 'sliding-window' && blockCount > 0) {
        completeExperiment(lesson.slug, 'exp-rl-2');
      }
      if ((algo === 'token-bucket' || algo === 'leaky-bucket') && count >= 8) {
        completeExperiment(lesson.slug, 'exp-rl-3');
      }
      setStatusText(
        `Sent ${count} req(s) at t=${nowSec}s → ${passCount} passed (200 OK), ${blockCount} throttled (429).`
      );
      return cur;
    });
  };

  const windowProgressPct = Math.round(((nowSec % state.windowSeconds) / state.windowSeconds) * 100);
  const elapsedInWin = nowSec - state.currentWindowStart;
  const slidingEstimate =
    state.previousWindowCount * Math.max(0, 1 - elapsedInWin / state.windowSeconds) +
    state.currentWindowCount;

  const meterPct =
    algo === 'token-bucket'
      ? Math.round((state.tokens / state.capacity) * 100)
      : algo === 'leaky-bucket'
      ? Math.round((state.queueLevel / state.capacity) * 100)
      : algo === 'fixed-window'
      ? Math.min(100, Math.round((state.currentWindowCount / state.capacity) * 100))
      : Math.min(100, Math.round((slidingEstimate / state.capacity) * 100));

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Rate Limiting & Backpressure Simulator"
      subtitle="Compare Token Bucket, Leaky Bucket, Fixed Window boundary bursts, and Sliding Window estimation"
      experiments={lesson.experiments}
      presets={[
        { id: 'token-bucket', label: 'Token Bucket' },
        { id: 'leaky-bucket', label: 'Leaky Bucket' },
        { id: 'fixed-window', label: 'Fixed Window' },
        { id: 'sliding-window', label: 'Sliding Window' },
      ]}
      activePreset={algo}
      onSelectPreset={(id) => switchAlgo(id as RateLimiterAlgorithm)}
      onReset={() => switchAlgo(algo)}
      statusText={statusText}
      telemetry={[
        { label: 'Accepted (200)', value: String(state.accepted), tone: 'good' },
        {
          label: 'Throttled (429)',
          value: String(state.rejected),
          tone: state.rejected > 0 ? 'warn' : 'default',
        },
        {
          label: algo === 'token-bucket' ? 'Tokens Ready' : 'Current Load',
          value:
            algo === 'token-bucket'
              ? `${state.tokens.toFixed(1)} / ${state.capacity}`
              : algo === 'leaky-bucket'
              ? `${state.queueLevel.toFixed(1)} / ${state.capacity}`
              : algo === 'fixed-window'
              ? `${state.currentWindowCount} / ${state.capacity}`
              : `${slidingEstimate.toFixed(1)} / ${state.capacity}`,
        },
        { label: 'Clock', value: `${nowSec.toFixed(1)}s` },
      ]}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => sendRequests(1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-bold hover:border-[var(--border-strong)] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Send 1 Request
            </button>
            <button
              type="button"
              onClick={() => sendRequests(8)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              Send Burst (8)
            </button>
          </div>

          {(algo === 'fixed-window' || algo === 'sliding-window') && (
            <div className="flex items-center gap-3 text-xs">
              <span className="text-[var(--text-secondary)]">5s Window Flip:</span>
              <div className="h-2.5 w-32 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full bg-indigo-500 transition-all duration-300"
                  style={{ width: `${windowProgressPct}%` }}
                />
              </div>
              <span className="font-mono font-bold">
                {(state.windowSeconds - (nowSec % state.windowSeconds)).toFixed(1)}s
              </span>
            </div>
          )}
        </div>

        {/* Visual Gauge + Recent Decision Log */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex justify-between text-xs font-semibold">
              <span>
                {algo === 'token-bucket'
                  ? 'Available Tokens in Bucket'
                  : algo === 'leaky-bucket'
                  ? 'Queue Fill Level (Drains at 2/s)'
                  : algo === 'fixed-window'
                  ? 'Current Window Counter'
                  : 'Weighted Sliding Estimate'}
              </span>
              <span className="font-mono">{meterPct}%</span>
            </div>
            <div className="mt-3 h-5 w-full overflow-hidden rounded-lg bg-[var(--bg-elevated)]">
              <div
                className={`h-full transition-all duration-200 ${
                  algo === 'token-bucket'
                    ? meterPct < 20
                      ? 'bg-rose-500'
                      : 'bg-emerald-500'
                    : meterPct >= 95
                    ? 'bg-rose-500'
                    : 'bg-blue-600'
                }`}
                style={{ width: `${meterPct}%` }}
              />
            </div>
            {algo === 'sliding-window' && (
              <p className="mt-2 text-[11px] font-mono text-[var(--text-muted)]">
                Prev Window: {state.previousWindowCount} · Curr Window: {state.currentWindowCount}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-2 text-xs font-bold text-[var(--text-muted)] uppercase">
              Recent Request Decisions
            </div>
            <div className="flex flex-wrap gap-1.5">
              {events.length === 0 ? (
                <span className="text-xs text-[var(--text-muted)]">
                  Click &ldquo;Send 1 Request&rdquo; or &ldquo;Send Burst (8)&rdquo; above.
                </span>
              ) : (
                events.map((ev) => (
                  <span
                    key={ev.id}
                    className={`rounded-md px-2 py-1 font-mono text-[11px] font-bold ${
                      ev.allowed
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {ev.label}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </LabShell>
  );
};
