import React, { useEffect, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import type { ConceptLesson } from '@/types/course';
import { Globe, ShieldAlert, Zap } from 'lucide-react';

type RoutingMode = 'geodns' | 'anycast';

export const DnsRoutingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const [mode, setMode] = useState<RoutingMode>('geodns');
  const [ttl, setTtl] = useState(60);
  const [cacheRemaining, setCacheRemaining] = useState(0);
  const [euDown, setEuDown] = useState(false);
  const [activeHop, setActiveHop] = useState<number>(0);
  const [lastLatency, setLastLatency] = useState(0);
  const [lookups, setLookups] = useState(0);
  const [cacheHits, setCacheHits] = useState(0);
  const [statusText, setStatusText] = useState('DNS cache is cold. Click "Resolve api.kb.dev" to trace the lookup.');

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
      setStatusText(
        `Anycast IP 198.51.100.1 routed via BGP to ${target} in ${lat}ms${euDown ? ' — instant BGP failover!' : '.'}`
      );
      return;
    }

    if (cacheRemaining > 0) {
      setCacheHits((h) => h + 1);
      setActiveHop(1);
      setLastLatency(2);
      if (euDown) {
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
      setStatusText(
        euDown
          ? `Cold DNS Lookup (48ms): Health-checked Authoritative NS avoided dead EU-West and returned US-East IP.`
          : `Cold DNS Lookup (48ms): Root → .dev TLD → Authoritative NS returned EU-West IP (cached for ${ttl}s).`
      );
    }, 540);
  };

  const hops = [
    { id: 1, title: 'Recursive Resolver', sub: 'ISP / 1.1.1.1 Cache' },
    { id: 2, title: 'Root Nameserver (.)', sub: 'Points to .dev TLD' },
    { id: 3, title: '.dev TLD Server', sub: 'Points to kb.dev NS' },
    { id: 4, title: 'Authoritative NS', sub: 'Returns A Record IP' },
  ];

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
        { label: 'Last Resolution', value: `${lastLatency} ms`, tone: euDown && mode === 'geodns' && cacheRemaining > 0 ? 'bad' : 'good' },
        { label: 'TTL Remaining', value: mode === 'anycast' ? 'BGP Live' : `${cacheRemaining}s` },
        { label: 'Cache Hit Ratio', value: lookups > 0 ? `${Math.round((cacheHits / lookups) * 100)}%` : '0%' },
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
          <div className="grid gap-3 sm:grid-cols-4">
            {hops.map((hop) => {
              const hit = activeHop >= hop.id;
              return (
                <div
                  key={hop.id}
                  className={`rounded-xl border p-3.5 transition-all ${
                    hit
                      ? 'border-blue-500 bg-blue-500/10 shadow-xs'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-75'
                  }`}
                >
                  <div className="font-mono text-[10px] font-bold text-[var(--accent-primary)]">
                    HOP {hop.id}
                  </div>
                  <div className="mt-1 text-xs font-bold text-[var(--text-primary)]">{hop.title}</div>
                  <div className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{hop.sub}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div
              className={`rounded-xl border p-4 ${
                euDown
                  ? 'border-rose-500/50 bg-rose-500/10 opacity-60'
                  : 'border-emerald-500/50 bg-emerald-500/10'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <Globe className="h-4 w-4" />
                EU-West Edge PoP · IP 198.51.100.1
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {euDown
                  ? 'BGP Route Withdrawn — routers automatically stop sending packets here.'
                  : 'Announcing Anycast prefix via BGP (11ms RTT for EU users).'}
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/50 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-2 text-xs font-bold">
                <Globe className="h-4 w-4" />
                US-East Edge PoP · IP 198.51.100.1 (Same IP!)
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {euDown
                  ? 'Absorbing rerouted EU packets seamlessly without waiting for DNS TTL expiry.'
                  : 'Serving North America traffic directly.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </LabShell>
  );
};
