import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface ScaleStage {
  id: string;
  label: string;
  dau: string;
  qps: string;
  p99: string;
  sla: string;
  nodes: string[];
  summary: string;
  lessonSlug: string;
  lessonLabel: string;
}

const SCALE_STAGES: ScaleStage[] = [
  {
    id: '1k',
    label: '1K DAU · MVP',
    dau: '1K DAU',
    qps: '~1 QPS',
    p99: '45 ms',
    sla: '99.5% (SPOF)',
    nodes: ['Client', 'Single App VM', 'Single Postgres'],
    summary: 'Everything runs on one vertical box. Zero network hops between app and DB, but any reboot or hardware fault causes total downtime.',
    lessonSlug: 'vertical-horizontal-scaling',
    lessonLabel: 'Explore Vertical vs Horizontal Scaling',
  },
  {
    id: '500k',
    label: '500K DAU · Cached',
    dau: '500K DAU',
    qps: '~150 QPS',
    p99: '14 ms',
    sla: '99.9%',
    nodes: ['CDN Edge', 'L7 LB', 'Stateless Fleet', 'Redis Cache', 'Primary + Replica'],
    summary: 'Stateless API nodes behind a Load Balancer offload 90% of reads to Redis and static bytes to the Edge CDN.',
    lessonSlug: 'caching-strategies-eviction',
    lessonLabel: 'Explore Caching & Eviction',
  },
  {
    id: '10m',
    label: '10M DAU · Sharded',
    dau: '10M DAU',
    qps: '~12K QPS',
    p99: '18 ms',
    sla: '99.95%',
    nodes: ['Anycast + WAF', 'Rate Limiter', 'Consistent Hash Shards', 'Kafka Event Bus', 'OLAP Lakehouse'],
    summary: 'Writes partition across consistent-hash shards; heavy analytics, notifications, and CDC pipelines decouple asynchronously over Kafka.',
    lessonSlug: 'sharding-consistent-hashing',
    lessonLabel: 'Explore Consistent Hashing',
  },
  {
    id: '100m',
    label: '100M DAU · Cells',
    dau: '100M DAU',
    qps: '250K+ QPS',
    p99: '22 ms',
    sla: '99.995%',
    nodes: ['BGP Anycast PoPs', 'Cell Router', 'Isolated Region Cells', 'Multi-Raft / Spanner', 'OTel Tail Trace'],
    summary: 'Cellular isolation caps noisy-neighbor blast radius to 1 cell while Multi-Region routing + hedged RPCs protect global p99 tail latency.',
    lessonSlug: 'multi-region-cell-deployments',
    lessonLabel: 'Explore Multi-Region & Cells',
  },
];

export default function SystemDesignPreview() {
  const [stageIdx, setStageIdx] = useState(1);
  const stage = SCALE_STAGES[stageIdx];

  return (
    <div className="grid h-full items-center gap-5 rounded-2xl border border-[var(--border-subtle)] bg-lab-grid p-5 sm:p-6 md:grid-cols-[0.9fr_1.35fr]">
      <div className="space-y-2">
        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Interactive Architecture Evolution
        </div>
        <h2 className="font-editorial text-3xl text-[var(--text-primary)]">
          From 1 server to global cells
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          {stage.summary}
        </p>
      </div>

      <div className="min-w-0 space-y-3">
        <div role="group" aria-label="Architecture scale stages" className="flex flex-wrap gap-1.5">
          {SCALE_STAGES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={idx === stageIdx}
              onClick={() => setStageIdx(idx)}
              className={`cursor-pointer rounded-md border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-semibold transition-colors ${
                stageIdx === idx
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {stage.nodes.map((node, idx) => (
              <React.Fragment key={node}>
                <span className="rounded-lg border border-blue-500/30 bg-blue-500/[0.07] px-2.5 py-1.5 font-mono text-[11px] font-bold text-[var(--text-primary)]">
                  {node}
                </span>
                {idx < stage.nodes.length - 1 && (
                  <span className="font-mono text-xs text-[var(--text-muted)]">→</span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px]">
            <div>
              <div className="text-[10px] text-[var(--text-muted)]">CAPACITY</div>
              <div className="font-bold text-[var(--text-primary)]">{stage.qps}</div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--text-muted)]">READ p99</div>
              <div className="font-bold text-emerald-600 dark:text-emerald-400">{stage.p99}</div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--text-muted)]">AVAILABILITY</div>
              <div className="font-bold text-blue-600 dark:text-blue-400">{stage.sla}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[var(--text-secondary)]">
            Tier · {stage.dau}
          </span>
          <Link
            to={`/courses/system-design/lessons/${stage.lessonSlug}`}
            className="inline-flex items-center gap-1 font-bold text-[var(--accent-primary)] hover:underline"
          >
            {stage.lessonLabel} <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
