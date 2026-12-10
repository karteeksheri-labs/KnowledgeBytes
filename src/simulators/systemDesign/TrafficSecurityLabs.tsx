import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  computeProtocolMetrics,
  evaluateAuthFlow,
  type ApiProtocolMode,
  type AuthMode,
} from '@/simulators/engines/systemDesignEngines';
import { KeyRound, RefreshCw, ShieldAlert, ShieldCheck } from 'lucide-react';

export const ApiProtocolsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<ApiProtocolMode>('rest');
  const [entities, setEntities] = useState(12);
  const [rttMs, setRttMs] = useState(65);
  const [statusText, setStatusText] = useState(
    'Compare REST HTTP/1.1 N+1 waterfalls against GraphQL field selection, gRPC Protobuf binary, and SSE server push.'
  );

  const metrics = useMemo(
    () => computeProtocolMetrics(mode, entities, rttMs),
    [mode, entities, rttMs]
  );

  const handleSelectMode = (nextMode: ApiProtocolMode) => {
    setMode(nextMode);
    if (nextMode === 'rest') {
      completeExperiment(lesson.slug, 'exp-proto-1');
      setStatusText(
        `REST HTTP/1.1 fetched ${metrics.roundTrips} sequential trips and overfetched ~72% unused JSON fields.`
      );
    } else if (nextMode === 'graphql') {
      completeExperiment(lesson.slug, 'exp-proto-2');
      setStatusText(
        'GraphQL collapsed the N+1 mobile screen waterfall into 1 round-trip with 0% overfetching!'
      );
    } else if (nextMode === 'grpc') {
      completeExperiment(lesson.slug, 'exp-proto-3');
      setStatusText(
        'gRPC multiplexed Protobuf binary over HTTP/2 — cutting wire payload by >60% and serialization CPU.'
      );
    } else {
      setStatusText('SSE streams server events continuously over a single persistent HTTP/2 stream.');
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="API Protocol & Wire-Format Benchmark Lab"
      subtitle="Trace round-trip waterfalls, JSON overfetching, and Protobuf HTTP/2 multiplexing"
      experiments={lesson.experiments}
      presets={[
        { id: 'rest', label: 'REST (HTTP/1.1 JSON)' },
        { id: 'graphql', label: 'GraphQL' },
        { id: 'grpc', label: 'gRPC (Protobuf)' },
        { id: 'sse', label: 'SSE Stream' },
      ]}
      activePreset={mode}
      onSelectPreset={(id) => handleSelectMode(id as ApiProtocolMode)}
      onReset={() => {
        setMode('rest');
        setEntities(12);
        setRttMs(65);
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Total Latency',
          value: `${metrics.totalLatencyMs} ms`,
          tone: metrics.totalLatencyMs > 250 ? 'bad' : metrics.totalLatencyMs < 90 ? 'good' : 'warn',
        },
        {
          label: 'Wire Payload',
          value: `${(metrics.payloadBytes / 1024).toFixed(2)} KB`,
          tone: mode === 'grpc' ? 'good' : 'default',
        },
        {
          label: 'Round Trips',
          value: `${metrics.roundTrips} RTT`,
          tone: metrics.roundTrips > 1 ? 'warn' : 'good',
        },
        {
          label: 'Overfetch Waste',
          value: `${metrics.overfetchPercent}%`,
          tone: metrics.overfetchPercent > 0 ? 'warn' : 'good',
        },
      ]}
    >
      <div className="space-y-4">
        <div className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-xs">
            <div className="flex justify-between font-semibold">
              <span>Nested Cards on Mobile Screen</span>
              <span className="font-mono text-[var(--accent-primary)]">{entities} items</span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              value={entities}
              onChange={(e) => {
                const next = Number(e.target.value);
                setEntities(next);
                if (mode === 'rest' && next >= 12) completeExperiment(lesson.slug, 'exp-proto-1');
              }}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="space-y-1.5 text-xs">
            <div className="flex justify-between font-semibold">
              <span>Network RTT (Mobile 4G / Cross-Region)</span>
              <span className="font-mono text-[var(--accent-primary)]">{rttMs} ms</span>
            </div>
            <input
              type="range"
              min={10}
              max={180}
              value={rttMs}
              onChange={(e) => setRttMs(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>
        </div>

        <TopologyCanvas
          height={155}
          viewBoxHeight={155}
          ariaLabel="API protocol transport topology"
          nodes={[
            {
              id: 'client',
              x: 110,
              y: 78,
              label: mode === 'grpc' ? 'Microservice Client' : 'Mobile App',
              sublabel: mode === 'grpc' ? 'Protobuf Binary' : 'JSON Client',
              status: 'accent',
            },
            {
              id: 'gateway',
              x: 380,
              y: 78,
              label: mode === 'graphql' ? 'GraphQL BFF' : mode === 'grpc' ? 'HTTP/2 Envoy' : 'API Gateway',
              sublabel: `${metrics.roundTrips} RTT · ${metrics.serializationMs}ms parse`,
              status: metrics.totalLatencyMs > 250 ? 'warn' : 'healthy',
            },
            {
              id: 'services',
              x: 650,
              y: 78,
              label: 'User + Feed + Ads',
              sublabel: `${(metrics.payloadBytes / 1024).toFixed(1)} KB payload`,
              status: 'healthy',
            },
          ]}
          edges={[
            {
              from: 'client',
              to: 'gateway',
              active: true,
              label: mode === 'sse' ? 'Server Push Stream' : `${metrics.roundTrips} round trip(s)`,
              tone: metrics.roundTrips > 2 ? 'warn' : 'success',
              bidirectional: mode === 'grpc',
            },
            {
              from: 'gateway',
              to: 'services',
              active: true,
              label: mode === 'graphql' ? 'Batched DataLoader' : mode === 'grpc' ? 'gRPC Multiplexed' : 'Sequential Calls',
              tone: mode === 'rest' ? 'warn' : 'success',
            },
          ]}
        />
      </div>
    </LabShell>
  );
};

export const AuthSecurityLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<AuthMode>('jwt-stateless');
  const [tokenRevoked, setTokenRevoked] = useState(false);
  const [secondsSinceIssue, setSecondsSinceIssue] = useState(120);
  const [refreshReused, setRefreshReused] = useState(false);
  const [mtlsEnabled, setMtlsEnabled] = useState(true);
  const [internalHopUnsigned, setInternalHopUnsigned] = useState(false);
  const [statusText, setStatusText] = useState(
    'Simulate user logout/revocation, refresh token theft replay, and internal Zero-Trust mTLS enforcement.'
  );

  const outcome = useMemo(
    () =>
      evaluateAuthFlow({
        mode,
        tokenRevoked,
        secondsSinceIssue,
        refreshReused,
        mtlsEnabled,
        internalHopUnsigned,
      }),
    [mode, tokenRevoked, secondsSinceIssue, refreshReused, mtlsEnabled, internalHopUnsigned]
  );

  const revokeNow = () => {
    setTokenRevoked(true);
    if (mode === 'jwt-stateless') {
      completeExperiment(lesson.slug, 'exp-auth-1');
      setStatusText('Revoked user session — notice Stateless JWT STILL passes until 3600s expiry!');
    } else if (mode === 'session-redis') {
      completeExperiment(lesson.slug, 'exp-auth-2');
      setStatusText('Redis session deleted — gateway rejected request immediately!');
    } else {
      setStatusText('Revoked refresh family; short access JWT bounds residual exposure.');
    }
  };

  const triggerReplay = () => {
    setMode('short-jwt-refresh');
    setRefreshReused(true);
    completeExperiment(lesson.slug, 'exp-auth-3');
    setStatusText('Attacker replayed a rotated refresh token — family invalidated automatically!');
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="OAuth2, JWT Revocation & Zero-Trust mTLS Lab"
      subtitle="Compare stateless JWT revocation windows, Redis sessions, refresh rotation, and service mTLS"
      experiments={lesson.experiments}
      presets={[
        { id: 'jwt-stateless', label: 'Stateless JWT (60m)' },
        { id: 'session-redis', label: 'Opaque Redis Session' },
        { id: 'short-jwt-refresh', label: '5m JWT + Rotating Refresh' },
      ]}
      activePreset={mode}
      onSelectPreset={(id) => {
        setMode(id as AuthMode);
        setRefreshReused(false);
        if (id === 'session-redis' && tokenRevoked) {
          completeExperiment(lesson.slug, 'exp-auth-2');
        }
      }}
      onReset={() => {
        setMode('jwt-stateless');
        setTokenRevoked(false);
        setSecondsSinceIssue(120);
        setRefreshReused(false);
        setMtlsEnabled(true);
        setInternalHopUnsigned(false);
      }}
      statusText={outcome.reason || statusText}
      telemetry={[
        {
          label: 'Request Decision',
          value: outcome.allowed ? '200 ALLOWED' : '401/403 DENIED',
          tone:
            outcome.allowed && tokenRevoked
              ? 'bad'
              : !outcome.allowed
              ? 'warn'
              : 'good',
        },
        {
          label: 'Redis Lookups / Req',
          value: `${outcome.dbOrRedisHits}`,
          tone: outcome.dbOrRedisHits === 0 ? 'good' : 'default',
        },
        {
          label: 'Revocation Window',
          value: `${outcome.revocationLagSeconds}s`,
          tone: outcome.revocationLagSeconds > 600 ? 'bad' : 'good',
        },
        {
          label: 'Replay Alert',
          value: outcome.replayAlertTriggered ? 'FAMILY KILLED' : 'Normal',
          tone: outcome.replayAlertTriggered ? 'warn' : 'good',
        },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={revokeNow}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
              tokenRevoked
                ? 'bg-rose-600 text-white'
                : 'border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {tokenRevoked ? 'User Revoked / Logged Out' : 'Revoke User Session'}
          </button>

          <button
            type="button"
            onClick={triggerReplay}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Simulate Stolen Refresh Replay
          </button>

          <button
            type="button"
            onClick={() => setMtlsEnabled((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              mtlsEnabled
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            mTLS Zero-Trust: {mtlsEnabled ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setInternalHopUnsigned((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
              internalHopUnsigned
                ? 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {internalHopUnsigned ? 'Spoofed Internal Call' : 'Valid Service Cert'}
          </button>
        </div>

        <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          <div className="flex justify-between font-semibold mb-1.5">
            <span>Elapsed Time Since Token Issued</span>
            <span className="font-mono text-[var(--accent-primary)]">{secondsSinceIssue}s</span>
          </div>
          <input
            type="range"
            min={0}
            max={4000}
            step={60}
            value={secondsSinceIssue}
            onChange={(e) => setSecondsSinceIssue(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </label>

        <TopologyCanvas
          height={155}
          viewBoxHeight={155}
          ariaLabel="Auth and zero-trust mTLS topology"
          nodes={[
            {
              id: 'user',
              x: 100,
              y: 78,
              label: 'Client Browser',
              sublabel: tokenRevoked ? 'Token Revoked!' : 'Bearer Token',
              status: tokenRevoked ? 'warn' : 'accent',
            },
            {
              id: 'gateway',
              x: 315,
              y: 78,
              label: 'API Gateway',
              sublabel: mode === 'session-redis' ? 'Checks Redis' : 'Verifies JWKS',
              status: outcome.allowed && tokenRevoked ? 'error' : outcome.allowed ? 'healthy' : 'warn',
            },
            {
              id: 'redis',
              x: 315,
              y: 138,
              label: 'Session / Family Store',
              sublabel: mode === 'jwt-stateless' ? 'Bypassed (0 hops)' : 'Active Store',
              status: mode === 'jwt-stateless' ? 'offline' : 'healthy',
            },
            {
              id: 'billing',
              x: 615,
              y: 78,
              label: 'Billing Service',
              sublabel: mtlsEnabled ? 'SPIFFE mTLS Mesh' : 'Plain HTTP',
              status: internalHopUnsigned && mtlsEnabled ? 'error' : 'healthy',
            },
          ]}
          edges={[
            {
              from: 'user',
              to: 'gateway',
              active: true,
              tone: outcome.allowed && tokenRevoked ? 'error' : outcome.allowed ? 'success' : 'warn',
              label: outcome.allowed ? 'Allowed' : 'Blocked 401',
            },
            {
              from: 'gateway',
              to: 'redis',
              active: mode !== 'jwt-stateless',
              dashed: mode === 'jwt-stateless',
            },
            {
              from: 'gateway',
              to: 'billing',
              active: outcome.allowed,
              tone: internalHopUnsigned && mtlsEnabled ? 'error' : 'success',
              label: mtlsEnabled ? 'mTLS Verified' : 'No Mesh Auth',
            },
          ]}
        />
      </div>
    </LabShell>
  );
};
