import React, { useEffect, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { ShieldCheck, ShieldOff, Zap } from 'lucide-react';

type BreakerState = 'CLOSED' | 'OPEN' | 'HALF-OPEN';
type RetryMode = 'aggressive' | 'jitter';

export const CircuitBreakerLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [breaker, setBreaker] = useState<BreakerState>('CLOSED');
  const [failureRatePct, setFailureRatePct] = useState(10);
  const [retryMode, setRetryMode] = useState<RetryMode>('jitter');
  const [isRunning, setIsRunning] = useState(true);
  const [consecutiveFails, setConsecutiveFails] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [downstreamLoad, setDownstreamLoad] = useState<number[]>([10, 12, 10, 11]);
  const [fallbackCount, setFallbackCount] = useState(0);
  const [statusText, setStatusText] = useState(
    'Circuit is CLOSED. Requests flow normally to downstream service.'
  );

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      if (breaker === 'OPEN') {
        setFallbackCount((c) => c + 1);
        setDownstreamLoad((d) => [...d.slice(-14), 0]);
        setCooldownLeft((sec) => {
          if (sec <= 1) {
            setBreaker('HALF-OPEN');
            setStatusText('Cooldown elapsed → Circuit moved to HALF-OPEN (testing canary probe)...');
            return 0;
          }
          return sec - 1;
        });
        return;
      }

      const failed = Math.random() * 100 < failureRatePct;
      const loadMultiplier = failed ? (retryMode === 'aggressive' ? 40 : 16) : 12;
      setDownstreamLoad((d) => [...d.slice(-14), loadMultiplier]);

      if (breaker === 'HALF-OPEN') {
        if (failed) {
          setBreaker('OPEN');
          setCooldownLeft(5);
          setStatusText('HALF-OPEN probe failed! Tripped back to OPEN for 5 ticks.');
        } else {
          setBreaker('CLOSED');
          setConsecutiveFails(0);
          completeExperiment(lesson.slug, 'exp-cb-2');
          setStatusText('HALF-OPEN canary succeeded! Circuit restored to CLOSED.');
        }
        return;
      }

      // CLOSED state
      if (failed) {
        if (retryMode === 'aggressive') completeExperiment(lesson.slug, 'exp-cb-3');
        setConsecutiveFails((prev) => {
          const nextF = prev + 1;
          if (nextF >= 4) {
            setBreaker('OPEN');
            setCooldownLeft(5);
            completeExperiment(lesson.slug, 'exp-cb-1');
            setStatusText(
              '4 consecutive failures! Circuit TRIPPED → OPEN (short-circuiting to fallback).'
            );
            return 0;
          }
          setStatusText(
            retryMode === 'aggressive'
              ? `Downstream error! Immediate retries hammering downstream (${nextF}/4 to trip).`
              : `Downstream error (${nextF}/4 to trip). Backoff + Jitter keeping load gentle.`
          );
          return nextF;
        });
      } else {
        setConsecutiveFails(0);
      }
    }, 650);

    return () => clearInterval(timer);
  }, [isRunning, breaker, failureRatePct, retryMode]);

  const latestLoad = downstreamLoad[downstreamLoad.length - 1] ?? 10;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Circuit Breaker & Retry Storm Simulator"
      subtitle="Inject downstream faults to watch Closed → Open → Half-Open transitions and compare retry strategies"
      experiments={lesson.experiments}
      presets={[
        { id: 'healthy', label: 'Healthy (5% Fault)' },
        { id: 'degraded', label: 'Outage (75% Fault)' },
      ]}
      activePreset={failureRatePct >= 50 ? 'degraded' : 'healthy'}
      onSelectPreset={(id) => setFailureRatePct(id === 'degraded' ? 75 : 5)}
      isRunning={isRunning}
      onToggleRun={() => setIsRunning((r) => !r)}
      onReset={() => {
        setBreaker('CLOSED');
        setFailureRatePct(10);
        setConsecutiveFails(0);
        setCooldownLeft(0);
        setFallbackCount(0);
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Circuit State',
          value: breaker,
          tone: breaker === 'CLOSED' ? 'good' : breaker === 'HALF-OPEN' ? 'warn' : 'bad',
        },
        {
          label: 'Downstream RPS Load',
          value: `${latestLoad} req/s`,
          tone: latestLoad >= 30 ? 'bad' : 'default',
          sparkline: downstreamLoad,
          sparklineMax: 45,
        },
        { label: 'Fallbacks Served', value: String(fallbackCount) },
        { label: 'Cooldown', value: breaker === 'OPEN' ? `${cooldownLeft}t` : 'Ready' },
      ]}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <label className="flex-1 min-w-[220px] space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-semibold">Downstream Failure Rate</span>
              <span className="font-mono font-bold text-rose-500">{failureRatePct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={failureRatePct}
              onChange={(e) => setFailureRatePct(Number(e.target.value))}
              className="w-full accent-rose-600"
            />
          </label>

          <button
            type="button"
            onClick={() => setRetryMode((m) => (m === 'aggressive' ? 'jitter' : 'aggressive'))}
            className={`rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              retryMode === 'aggressive'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            Retry Policy:{' '}
            {retryMode === 'aggressive' ? 'Aggressive Immediate Retry' : 'Exp. Backoff + Full Jitter'}
          </button>
        </div>

        {/* 3-State Machine Diagram */}
        <div className="grid gap-3 sm:grid-cols-3">
          {(['CLOSED', 'OPEN', 'HALF-OPEN'] as BreakerState[]).map((st) => {
            const active = breaker === st;
            return (
              <div
                key={st}
                className={`rounded-xl border-2 p-4 transition-all ${
                  active
                    ? st === 'CLOSED'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : st === 'OPEN'
                      ? 'border-rose-500 bg-rose-500/10'
                      : 'border-amber-500 bg-amber-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-55'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  {st === 'CLOSED' ? (
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  ) : st === 'OPEN' ? (
                    <ShieldOff className="h-4 w-4 text-rose-500" />
                  ) : (
                    <Zap className="h-4 w-4 text-amber-500" />
                  )}
                  {st}
                </div>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                  {st === 'CLOSED'
                    ? `Traffic passes normally (${consecutiveFails}/4 failures toward trip).`
                    : st === 'OPEN'
                    ? `Fail-fast fallback in 1ms! Cooldown: ${cooldownLeft} ticks.`
                    : 'Allowing 1 canary probe request to verify recovery.'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
};
