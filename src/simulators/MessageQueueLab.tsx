import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { AlertTriangle, Layers, Send, ShieldCheck } from 'lucide-react';

interface QueueMsg {
  id: string;
  partition: number;
  poison?: boolean;
}

export const MessageQueueLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [partitions] = useState(3);
  const [consumers, setConsumers] = useState(3);
  const [idempotent, setIdempotent] = useState(true);
  const [topic, setTopic] = useState<QueueMsg[]>([
    { id: 'evt-101', partition: 0 },
    { id: 'evt-102', partition: 1 },
    { id: 'evt-103', partition: 2 },
  ]);
  const [dlq, setDlq] = useState<string[]>([]);
  const [processedIds, setProcessedIds] = useState<string[]>([]);
  const [ledgerEffects, setLedgerEffects] = useState(0);
  const [statusText, setStatusText] = useState(
    '3 partitions active. Scale consumers, inject poison events, or test duplicate ACK recovery.'
  );

  const produceBatch = () => {
    const start = Math.floor(Math.random() * 900) + 100;
    const batch: QueueMsg[] = [0, 1, 2].map((p, idx) => ({
      id: `evt-${start + idx}`,
      partition: p,
    }));
    setTopic((prev) => [...prev, ...batch]);
    setStatusText(`Produced 3 ordered events across Partitions P0–P2.`);
  };

  const injectPoison = () => {
    setTopic((prev) => [...prev, { id: `poison-${Date.now().toString().slice(-3)}`, partition: 1, poison: true }]);
    setStatusText('Injected malformed Poison Pill event into Partition P1.');
  };

  const consumeStep = () => {
    if (topic.length === 0) {
      setStatusText('All partitions drained (0 consumer lag).');
      return;
    }
    const activeWorkers = Math.min(partitions, consumers);
    const nextTopic = [...topic];
    const newlyProcessed: string[] = [];
    const newDlq: string[] = [];

    for (let p = 0; p < activeWorkers; p++) {
      const idx = nextTopic.findIndex((m) => m.partition === p);
      if (idx !== -1) {
        const [msg] = nextTopic.splice(idx, 1);
        if (msg.poison) {
          newDlq.push(msg.id);
        } else {
          newlyProcessed.push(msg.id);
        }
      }
    }

    setTopic(nextTopic);
    if (newDlq.length > 0) {
      setDlq((prev) => [...prev, ...newDlq]);
      completeExperiment(lesson.slug, 'exp-mq-2');
    }
    if (consumers > partitions) completeExperiment(lesson.slug, 'exp-mq-1');
    if (newlyProcessed.length > 0) {
      setProcessedIds((prev) => [...prev, ...newlyProcessed]);
      setLedgerEffects((e) => e + newlyProcessed.length);
    }
    setStatusText(
      `Processed [${newlyProcessed.join(', ') || 'none'}] across ${activeWorkers} active consumer(s).${
        newDlq.length > 0 ? ` Moved poison event [${newDlq.join(', ')}] to DLQ after max retries.` : ''
      }`
    );
  };

  const simulateDuplicateDelivery = () => {
    const dupId = 'evt-dup-42';
    const alreadySeen = processedIds.includes(dupId);
    if (!alreadySeen) {
      setProcessedIds((p) => [...p, dupId]);
      setLedgerEffects((e) => e + 1);
      setStatusText(`First delivery of ${dupId} applied (+1 ledger entry). Click again to drop ACK & redeliver!`);
      return;
    }
    if (idempotent) {
      completeExperiment(lesson.slug, 'exp-mq-3');
      setStatusText(`IDEMPOTENT DEDUP: Broker redelivered ${dupId}, consumer saw duplicate key and safely skipped!`);
    } else {
      setLedgerEffects((e) => e + 1);
      setStatusText(`DOUBLE CHARGE BUG! Without Idempotency Key, redelivering ${dupId} applied side-effect TWICE!`);
    }
  };

  const idleConsumers = Math.max(0, consumers - partitions);

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Partitioned Event Log, Consumer Groups & DLQ Lab"
      subtitle="Explore partition parallelism limits, Dead Letter Queues, and At-Least-Once idempotency"
      experiments={lesson.experiments}
      onReset={() => {
        setConsumers(3);
        setTopic([
          { id: 'evt-101', partition: 0 },
          { id: 'evt-102', partition: 1 },
          { id: 'evt-103', partition: 2 },
        ]);
        setDlq([]);
        setProcessedIds([]);
        setLedgerEffects(0);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Consumer Lag', value: `${topic.length} msgs`, tone: topic.length > 6 ? 'warn' : 'good' },
        { label: 'Active / Idle Consumers', value: `${Math.min(partitions, consumers)} / ${idleConsumers} idle` },
        { label: 'DLQ Count', value: String(dlq.length), tone: dlq.length > 0 ? 'warn' : 'default' },
        { label: 'Ledger Side-Effects', value: String(ledgerEffects) },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={produceBatch}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" /> Produce 3 Events
            </button>
            <button
              type="button"
              onClick={consumeStep}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" /> Consume 1 Tick
            </button>
            <button
              type="button"
              onClick={injectPoison}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
            >
              <AlertTriangle className="h-3.5 w-3.5" /> Inject Poison Event
            </button>
            <button
              type="button"
              onClick={simulateDuplicateDelivery}
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 cursor-pointer"
            >
              Simulate Duplicate ACK Drop
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <label className="flex items-center gap-1.5 font-semibold">
              Consumers:
              <select
                value={consumers}
                onChange={(e) => setConsumers(Number(e.target.value))}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono"
              >
                {[1, 2, 3, 4, 5].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setIdempotent((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold cursor-pointer ${
                idempotent
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-600'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Idempotency: {idempotent ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Partitions & Consumers View */}
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((p) => {
            const pMsgs = topic.filter((m) => m.partition === p);
            return (
              <div
                key={p}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
              >
                <div className="flex justify-between text-xs font-bold">
                  <span className="font-mono">Partition P{p}</span>
                  <span className="text-[var(--text-muted)]">{pMsgs.length} queued</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 min-h-[30px]">
                  {pMsgs.map((m) => (
                    <span
                      key={m.id}
                      className={`rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        m.poison
                          ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400'
                          : 'bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      }`}
                    >
                      {m.id}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
          <span>
            Consumer Group Instances:{' '}
            {Array.from({ length: consumers }).map((_, i) => (
              <span
                key={i}
                className={`mr-1.5 inline-block rounded px-2 py-0.5 font-mono text-[11px] font-bold ${
                  i < partitions
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-500/15 text-slate-500'
                }`}
              >
                C{i + 1} {i < partitions ? `(P${i})` : '(IDLE)'}
              </span>
            ))}
          </span>
          <span className="font-mono text-[var(--text-muted)]">
            DLQ: {dlq.length > 0 ? dlq.join(', ') : 'Empty'}
          </span>
        </div>
      </div>
    </LabShell>
  );
};
