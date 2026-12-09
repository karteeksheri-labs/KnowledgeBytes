import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { ArrowRight, Link2, MousePointerClick } from 'lucide-react';

const BASE62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

function encodeBase62(num: number): string {
  if (num === 0) return '0';
  let n = num;
  let out = '';
  while (n > 0) {
    out = BASE62[n % 62] + out;
    n = Math.floor(n / 62);
  }
  return out.padStart(6, '0');
}

export const UrlShortenerLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [longUrl, setLongUrl] = useState('https://engineering.kb.dev/articles/raft-consensus-deep-dive');
  const [redirectCode, setRedirectCode] = useState<'301' | '302'>('302');
  const [redisEnabled, setRedisEnabled] = useState(true);
  const [counter, setCounter] = useState(14_820_510);
  const [shortCode, setShortCode] = useState(() => encodeBase62(14_820_510));
  const [cacheWarm, setCacheWarm] = useState(true);
  const [browserCached301, setBrowserCached301] = useState(false);
  const [analyticsCount, setAnalyticsCount] = useState(0);
  const [dbReads, setDbReads] = useState(0);
  const [lastLatency, setLastLatency] = useState(2);
  const [statusText, setStatusText] = useState(
    'Mint a Base62 link and simulate user clicks to compare 301 vs. 302 and Redis hit rates.'
  );

  const shortenUrl = () => {
    const nextId = counter + Math.floor(Math.random() * 75) + 1;
    const code = encodeBase62(nextId);
    setCounter(nextId);
    setShortCode(code);
    setCacheWarm(redisEnabled);
    setBrowserCached301(false);
    completeExperiment(lesson.slug, 'exp-url-1');
    setStatusText(
      `WRITE PATH: Snowflake/Counter #${nextId} → Base62 "${code}" → Saved to DB & ${
        redisEnabled ? 'warmed Redis cache' : 'skipped cache'
      }.`
    );
  };

  const simulateClicks = (clicks: number) => {
    let tracked = 0;
    let dbHits = 0;
    let lat = 2;

    for (let i = 0; i < clicks; i++) {
      if (redirectCode === '301' && (browserCached301 || i > 0)) {
        // Browser skips server completely after first 301
        lat = 0;
        continue;
      }
      tracked += 1;
      if (redirectCode === '301') setBrowserCached301(true);

      if (redisEnabled && cacheWarm) {
        lat = 2;
      } else {
        dbHits += 1;
        lat = 28;
        if (redisEnabled) setCacheWarm(true);
      }
    }

    setAnalyticsCount((c) => c + tracked);
    setDbReads((d) => d + dbHits);
    setLastLatency(lat);

    if (redisEnabled && dbHits === 0 && clicks >= 1) {
      completeExperiment(lesson.slug, 'exp-url-3');
    }
    if (redirectCode === '301' && clicks > 1) {
      completeExperiment(lesson.slug, 'exp-url-2');
      setStatusText(
        `HTTP 301 RESULT: Sent ${clicks} clicks, but browser cached 301 after click #1 → Analytics only saw ${tracked}!`
      );
    } else {
      setStatusText(
        `HTTP ${redirectCode} READ PATH: ${clicks} clicks served in ~${lat}ms (${dbHits} DB reads, +${tracked} async Kafka analytics events).`
      );
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="URL Shortener (TinyURL) Architecture Workbench"
      subtitle="Trace Base62 ID allocation, Redis read-path caching, 301 vs. 302 redirects, and async click telemetry"
      experiments={lesson.experiments}
      presets={[
        { id: '302', label: 'HTTP 302 (Analytics)' },
        { id: '301', label: 'HTTP 301 (Browser Cache)' },
      ]}
      activePreset={redirectCode}
      onSelectPreset={(id) => {
        setRedirectCode(id as '301' | '302');
        setBrowserCached301(false);
      }}
      onReset={() => {
        setAnalyticsCount(0);
        setDbReads(0);
        setBrowserCached301(false);
        setCacheWarm(true);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Short Code', value: `kb.sh/${shortCode}` },
        { label: 'Redirect Latency', value: `${lastLatency} ms`, tone: lastLatency > 15 ? 'warn' : 'good' },
        { label: 'Tracked Clicks (Kafka)', value: String(analyticsCount) },
        { label: 'Origin DB Reads', value: String(dbReads), tone: dbReads > 3 ? 'warn' : 'good' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <input
            type="text"
            value={longUrl}
            onChange={(e) => setLongUrl(e.target.value)}
            className="flex-1 min-w-[220px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs"
            aria-label="Long URL input"
          />
          <button
            type="button"
            onClick={shortenUrl}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <Link2 className="h-3.5 w-3.5" /> Shorten URL
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => simulateClicks(1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold cursor-pointer"
            >
              <MousePointerClick className="h-3.5 w-3.5" /> Resolve 1 Click
            </button>
            <button
              type="button"
              onClick={() => simulateClicks(5)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
            >
              Simulate 5 Repeat User Clicks
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setRedisEnabled((v) => !v);
              setCacheWarm(false);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              redisEnabled
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-600'
            }`}
          >
            Redis Read Cache: {redisEnabled ? 'ENABLED' : 'BYPASSED'}
          </button>
        </div>

        <TopologyCanvas
          height={165}
          viewBoxHeight={165}
          ariaLabel="URL Shortener write and read path topology"
          nodes={[
            { id: 'client', x: 95, y: 82, label: 'Browser', sublabel: `GET /${shortCode}`, status: 'accent' },
            {
              id: 'redis',
              x: 310,
              y: 42,
              label: 'Redis Read Cache',
              sublabel: redisEnabled ? (cacheWarm ? 'HIT 1.8ms' : 'COLD MISS') : 'BYPASSED',
              status: redisEnabled && cacheWarm ? 'healthy' : 'warn',
            },
            { id: 'db', x: 525, y: 42, label: 'KV Store (Base62)', sublabel: `#${counter}`, status: 'healthy' },
            {
              id: 'kafka',
              x: 525,
              y: 125,
              label: 'Kafka Analytics',
              sublabel: `${analyticsCount} events`,
              status: 'accent',
            },
          ]}
          edges={[
            { from: 'client', to: 'redis', active: redisEnabled, dashed: !redisEnabled, tone: 'success' },
            {
              from: 'redis',
              to: 'db',
              active: !redisEnabled || !cacheWarm,
              dashed: redisEnabled && cacheWarm,
              label: 'Miss',
            },
            {
              from: 'client',
              to: 'kafka',
              active: analyticsCount > 0,
              label: `Async ${redirectCode}`,
              tone: 'normal',
            },
          ]}
        />

        {/* Visual Pipeline */}
        <div className="grid gap-2.5 sm:grid-cols-4 text-xs">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="font-mono text-[10px] font-bold text-[var(--text-muted)]">1. CLIENT</div>
            <div className="mt-1 font-bold">GET /{shortCode}</div>
            <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
              {browserCached301 ? '301 Cached in Browser' : 'Hits Edge Gateway'}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="font-mono text-[10px] font-bold text-[var(--text-muted)]">2. REDIS KV</div>
            <div className="mt-1 font-bold flex items-center gap-1">
              {redisEnabled ? (cacheWarm ? 'HIT (1.8ms)' : 'COLD MISS') : 'DISABLED'}
              <ArrowRight className="h-3 w-3 text-[var(--text-muted)]" />
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">100:1 Read Offload</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="font-mono text-[10px] font-bold text-[var(--text-muted)]">3. KV STORE</div>
            <div className="mt-1 font-bold">Base62 #{counter}</div>
            <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Collision-free Key</div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
            <div className="font-mono text-[10px] font-bold text-[var(--text-muted)]">4. KAFKA STREAM</div>
            <div className="mt-1 font-bold">Async Click Log</div>
            <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Non-blocking {redirectCode}</div>
          </div>
        </div>
      </div>
    </LabShell>
  );
};
