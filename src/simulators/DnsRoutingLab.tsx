import React, { useEffect, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { ShieldAlert, Zap } from 'lucide-react';

type RoutingMode = 'geodns' | 'anycast';

export const DnsRoutingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<RoutingMode>('geodns');
  const [ttl, setTtl] = useState(60);
  const [cacheRemaining, setCacheRemaining] = useState(0);
  const [euDown, setEuDown] = useState(false);
  const [activeHop, setActiveHop] = useState<number>(0);
  const [lastLatency, setLastLatency] = useState(0);
  const [lookups, setLookups] = useState(0);
  const [cacheHits, setCacheHits] = useState(0);
  const [statusText, setStatusText] = useState(
    'DNS cache is cold. Click "Resolve api.kb.dev" to trace the lookup.'
  );

  useEffect(() => {
    if (cacheRemaining <= 0) return;
    const t = setInterval(() => {
      setCacheRemaining((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [cacheRemaining]);

  const resolveDns = () => {
    setLookups((l) => l + 1);

    if (mode === 'anycast') {
      setActiveHop(4);
      const target = euDown ? 'US-East PoP (BGP Rerouted)' : 'EU-West PoP (Nearest Anycast)';
      const lat = euDown ? 68 : 11;
      setLastLatency(lat);
      if (euDown) completeExperiment(lesson.slug, 'exp-dns-3');
      setStatusText(
        `Anycast IP 198.51.100.1 routed via BGP to ${target} in ${lat}ms${
          euDown ? ' — instant BGP failover!' : '.'
        }`
      );
      return;
    }

    if (cacheRemaining > 0) {
      setCacheHits((h) => h + 1);
      setActiveHop(1);
      setLastLatency(2);
      completeExperiment(lesson.slug, 'exp-dns-2');
      if (euDown) {
        completeExperiment(lesson.slug, 'exp-dns-3');
        setStatusText(
          `CACHE HIT (${cacheRemaining}s TTL left): Client received stale EU-West IP 203.0.113.5 and TIMED OUT because EU-West is down!`
        );
      } else {
        setStatusText(`CACHE HIT (${cacheRemaining}s TTL left): Recursive Resolver answered in 2ms.`);
      }
      return;
    }

    // Cold hierarchical lookup animation
    setActiveHop(1);
    setTimeout(() => setActiveHop(2), 180);
    setTimeout(() => setActiveHop(3), 360);
    setTimeout(() => {
      setActiveHop(4);
      setCacheRemaining(ttl);
      setLastLatency(euDown ? 92 : 48);
      completeExperiment(lesson.slug, 'exp-dns-1');
      setStatusText(
        euDown
          ? 'Cold DNS Lookup (48ms): Health-checked Authoritative NS avoided dead EU-West and returned US-East IP.'
          : `Cold DNS Lookup (48ms): Root → .dev TLD → Authoritative NS returned EU-West IP (cached for ${ttl}s).`
      );
    }, 540);
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="DNS Resolution & Anycast Failover Tracer"
      subtitle="Trace recursive tree walks, watch TTL cache expiry, and compare GeoDNS stale caches against BGP Anycast"
      experiments={lesson.experiments}
      presets={[
        { id: 'geodns', label: 'GeoDNS (TTL Cached)' },
        { id: 'anycast', label: 'BGP Anycast IP' },
      ]}
      activePreset={mode}
      onSelectPreset={(id) => {
        setMode(id as RoutingMode);
        setActiveHop(0);
      }}
      onReset={() => {
        setMode('geodns');
        setTtl(60);
        setCacheRemaining(0);
        setEuDown(false);
        setActiveHop(0);
        setLookups(0);
        setCacheHits(0);
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Last Resolution',
          value: `${lastLatency} ms`,
          tone: euDown && mode === 'geodns' && cacheRemaining > 0 ? 'bad' : 'good',
        },
        { label: 'TTL Remaining', value: mode === 'anycast' ? 'BGP Live' : `${cacheRemaining}s` },
        {
          label: 'Cache Hit Ratio',
          value: lookups > 0 ? `${Math.round((cacheHits / lookups) * 100)}%` : '0%',
        },
        { label: 'EU-West Origin', value: euDown ? 'OFFLINE' : 'HEALTHY', tone: euDown ? 'bad' : 'good' },
      ]}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={resolveDns}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-90 cursor-pointer"
            >
              <Zap className="h-3.5 w-3.5" />
              Resolve api.kb.dev
            </button>

            <button
              type="button"
              onClick={() => setCacheRemaining(0)}
              disabled={mode === 'anycast'}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
            >
              Clear DNS Cache
            </button>

            <button
              type="button"
              onClick={() => setEuDown((d) => !d)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                euDown
                  ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              {euDown ? 'Restore EU-West DC' : 'Fail EU-West DC'}
            </button>
          </div>

          {mode === 'geodns' && (
            <label className="flex items-center gap-3 text-xs">
              <span className="font-semibold">Record TTL:</span>
              <input
                type="range"
                min={5}
                max={300}
                step={5}
                value={ttl}
                onChange={(e) => setTtl(Number(e.target.value))}
                className="w-28 accent-blue-600"
              />
              <span className="font-mono font-bold">{ttl}s</span>
            </label>
          )}
        </div>

        {mode === 'geodns' ? (
          <TopologyCanvas
            height={190}
            viewBoxHeight={190}
            ariaLabel="Hierarchical DNS resolution diagram"
            nodes={[
              {
                id: 'stub',
                x: 80,
                y: 110,
                label: 'Browser Client',
                sublabel: 'api.kb.dev',
                status: 'accent',
              },
              {
                id: 'resolver',
                x: 260,
                y: 110,
                label: 'Recursive Resolver',
                sublabel: cacheRemaining > 0 ? `Cached (${cacheRemaining}s)` : 'Cache Cold',
                status: activeHop >= 1 ? 'healthy' : 'accent',
              },
              {
                id: 'root',
                x: 470,
                y: 42,
                label: 'Root NS (.)',
                sublabel: '→ .dev TLD',
                status: activeHop >= 2 ? 'healthy' : 'accent',
              },
              {
                id: 'tld',
                x: 650,
                y: 42,
                label: '.dev TLD Server',
                sublabel: '→ kb.dev NS',
                status: activeHop >= 3 ? 'healthy' : 'accent',
              },
              {
                id: 'auth',
                x: 560,
                y: 148,
                label: 'Authoritative NS',
                sublabel: euDown ? 'IP: US-East' : 'IP: EU-West',
                status: activeHop >= 4 ? 'healthy' : 'accent',
              },
            ]}
            edges={[
              {
                from: 'stub',
                to: 'resolver',
                label: '1. Query',
                active: activeHop >= 1,
                bidirectional: true,
              },
              {
                from: 'resolver',
                to: 'root',
                label: '2. Root',
                active: activeHop >= 2,
              },
              {
                from: 'root',
                to: 'tld',
                label: '3. TLD',
                active: activeHop >= 3,
              },
              {
                from: 'tld',
                to: 'auth',
                label: '4. Auth IP',
                active: activeHop >= 4,
                tone: 'success',
              },
            ]}
          />
        ) : (
          <TopologyCanvas
            height={190}
            viewBoxHeight={190}
            ariaLabel="BGP Anycast global routing topology"
            nodes={[
              {
                id: 'eu-user',
                x: 110,
                y: 95,
                label: 'Tokyo / EU User',
                sublabel: '198.51.100.1',
                status: 'accent',
              },
              {
                id: 'eu-pop',
                x: 420,
                y: 50,
                label: 'EU-West Edge PoP',
                sublabel: euDown ? 'BGP Withdrawn' : '198.51.100.1 (11ms)',
                status: euDown ? 'offline' : 'healthy',
              },
              {
                id: 'us-pop',
                x: 420,
                y: 145,
                label: 'US-East Edge PoP',
                sublabel: '198.51.100.1 (68ms)',
                status: 'healthy',
                badge: euDown ? 'FAILOVER' : undefined,
              },
            ]}
            edges={[
              {
                from: 'eu-user',
                to: 'eu-pop',
                label: euDown ? 'Route Withdrawn' : 'Shortest BGP Path',
                active: !euDown,
                dashed: euDown,
                tone: euDown ? 'error' : 'success',
              },
              {
                from: 'eu-user',
                to: 'us-pop',
                label: euDown ? 'Instant BGP Reroute' : 'Backup BGP',
                active: euDown,
                dashed: !euDown,
                tone: euDown ? 'success' : 'normal',
              },
            ]}
          />
        )}
      </div>
    </LabShell>
  );
};
