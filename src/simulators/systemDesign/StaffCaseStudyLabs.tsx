import React, { useMemo, useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import {
  createInitialPaymentState,
  matchGeospatialDispatch,
  processPaymentLedgerTx,
  processTicketBookingAttempt,
  simulateLlmRagGateway,
  simulateVideoStreamingPipeline,
  type GeoDriver,
  type SeatRecord,
} from '@/simulators/engines/systemDesignEngines';
import { Bot, Car, CreditCard, Film, RefreshCw, Ticket } from 'lucide-react';

export const VideoStreamingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [bandwidthMbps, setBandwidthMbps] = useState(22);
  const [workers, setWorkers] = useState(12);
  const [abrEnabled, setAbrEnabled] = useState(true);

  const metrics = useMemo(
    () =>
      simulateVideoStreamingPipeline({
        bandwidthMbps,
        videoDurationMin: 20,
        parallelDagWorkers: workers,
        adaptiveBitrateEnabled: abrEnabled,
      }),
    [bandwidthMbps, workers, abrEnabled]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Video Transcoding DAG & Adaptive Bitrate (ABR) Lab"
      subtitle="Parallelize GOP chunk encoding across workers and adapt HLS/DASH quality to bandwidth drops"
      experiments={lesson.experiments}
      presets={[
        { id: 'abr-on', label: 'ABR Enabled (HLS/DASH)' },
        { id: 'abr-off', label: 'Locked 4K (No ABR)' },
      ]}
      activePreset={abrEnabled ? 'abr-on' : 'abr-off'}
      onSelectPreset={(id) => {
        const next = id === 'abr-on';
        setAbrEnabled(next);
        if (!next) completeExperiment(lesson.slug, 'exp-video-2');
        else completeExperiment(lesson.slug, 'exp-video-3');
      }}
      onReset={() => {
        setBandwidthMbps(22);
        setWorkers(12);
        setAbrEnabled(true);
      }}
      statusText={
        metrics.rebufferingRisk
          ? `STALL / REBUFFERING! Client bandwidth (${bandwidthMbps} Mbps) < ${metrics.requiredMbps} Mbps needed for ${metrics.selectedRendition}!`
          : `Smooth playback at ${metrics.selectedRendition} (${metrics.requiredMbps} Mbps). 20-min video transcoded in ${metrics.transcodeWallTimeSec}s across ${workers} DAG workers.`
      }
      telemetry={[
        { label: 'Active Rendition', value: metrics.selectedRendition, tone: metrics.rebufferingRisk ? 'bad' : 'good' },
        { label: 'Client Bandwidth', value: `${bandwidthMbps} Mbps` },
        { label: 'Transcode Time', value: `${metrics.transcodeWallTimeSec}s`, tone: workers >= 10 ? 'good' : 'warn' },
        { label: 'Playback Buffer', value: metrics.rebufferingRisk ? 'REBUFFERING' : 'SMOOTH', tone: metrics.rebufferingRisk ? 'bad' : 'good' },
      ]}
    >
      <div className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span className="inline-flex items-center gap-1.5"><Film className="h-3.5 w-3.5 text-rose-500" /> Viewer Network Speed</span>
            <span className="font-mono text-[var(--accent-primary)]">{bandwidthMbps} Mbps</span>
          </div>
          <input
            type="range"
            min={1}
            max={30}
            value={bandwidthMbps}
            onChange={(e) => {
              const bw = Number(e.target.value);
              setBandwidthMbps(bw);
              if (bw <= 5) completeExperiment(lesson.slug, 'exp-video-2');
            }}
            className="w-full accent-rose-600"
          />
        </label>
        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span>Parallel GOP Transcode Workers</span>
            <span className="font-mono text-[var(--accent-primary)]">{workers} workers</span>
          </div>
          <input
            type="range"
            min={1}
            max={24}
            value={workers}
            onChange={(e) => {
              setWorkers(Number(e.target.value));
              completeExperiment(lesson.slug, 'exp-video-1');
            }}
            className="w-full accent-blue-600"
          />
        </label>
      </div>
    </LabShell>
  );
};

export const PaymentsLedgerLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [enforceIdempotency, setEnforceIdempotency] = useState(false);
  const [paymentState, setPaymentState] = useState(createInitialPaymentState);
  const [keyInput, setKeyInput] = useState('idem_order_8821');
  const [statusText, setStatusText] = useState(
    'Fire a 3x mobile network retry storm with Idempotency-Key OFF vs. ON and inspect the double-entry ledger.'
  );

  const sendCharge = () => {
    const res = processPaymentLedgerTx(paymentState, {
      idempotencyKey: keyInput,
      enforceIdempotency,
      amountCents: 5000,
      feeCents: 175,
    });
    setPaymentState(res.state);
    setStatusText(res.note);
    if (!enforceIdempotency && res.state.chargeCount >= 2) {
      completeExperiment(lesson.slug, 'exp-pay-1');
    }
    if (enforceIdempotency && res.deduplicated) {
      completeExperiment(lesson.slug, 'exp-pay-2');
    }
    if (res.state.ledger.length > 0 && res.state.netImbalanceCents === 0) {
      completeExperiment(lesson.slug, 'exp-pay-3');
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Stripe-Style Payments & Double-Entry Ledger Lab"
      subtitle="Eliminate double-charges during network retries and verify zero-drift accounting invariants"
      experiments={lesson.experiments}
      presets={[
        { id: 'unsafe', label: 'No Idempotency Key' },
        { id: 'idempotent', label: 'Enforce Idempotency-Key' },
      ]}
      activePreset={enforceIdempotency ? 'idempotent' : 'unsafe'}
      onSelectPreset={(id) => setEnforceIdempotency(id === 'idempotent')}
      onReset={() => {
        setPaymentState(createInitialPaymentState());
        setKeyInput('idem_order_8821');
      }}
      statusText={statusText}
      telemetry={[
        {
          label: 'Total Charges Created',
          value: `${paymentState.chargeCount}×`,
          tone: !enforceIdempotency && paymentState.chargeCount > 1 ? 'bad' : 'good',
        },
        { label: 'Ledger Rows', value: `${paymentState.ledger.length}` },
        {
          label: 'Σ(Debits - Credits)',
          value: `$${(paymentState.netImbalanceCents / 100).toFixed(2)}`,
          tone: paymentState.netImbalanceCents === 0 ? 'good' : 'bad',
        },
        { label: 'Active Key', value: keyInput },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={sendCharge}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <CreditCard className="h-3.5 w-3.5" />
            POST /v1/charges ($50.00)
          </button>
          <button
            type="button"
            onClick={() => {
              setKeyInput(`idem_order_${Math.floor(1000 + Math.random() * 9000)}`);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            New Checkout Order Key
          </button>
        </div>

        {paymentState.ledger.length > 0 && (
          <div className="max-h-48 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 font-mono text-[10px] uppercase text-[var(--text-muted)]">
                <tr>
                  <th className="px-3 py-2">Account</th>
                  <th className="px-3 py-2">Debit (+)</th>
                  <th className="px-3 py-2">Credit (-)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono">
                {paymentState.ledger.slice(-6).map((row) => (
                  <tr key={row.id}>
                    <td className="px-3 py-1.5">{row.account}</td>
                    <td className="px-3 py-1.5 text-emerald-600 dark:text-emerald-400">
                      {row.debitCents > 0 ? `$${(row.debitCents / 100).toFixed(2)}` : '—'}
                    </td>
                    <td className="px-3 py-1.5 text-blue-600 dark:text-blue-400">
                      {row.creditCents > 0 ? `$${(row.creditCents / 100).toFixed(2)}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </LabShell>
  );
};

const INITIAL_DRIVERS: GeoDriver[] = [
  { id: 'D1', x: 1, y: 1, available: true },
  { id: 'D2', x: 4, y: 1, available: true },
  { id: 'D3', x: 2, y: 4, available: true },
  { id: 'D4', x: 5, y: 5, available: true },
];

export const UberDispatchLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [riderPos, setRiderPos] = useState({ x: 2, y: 2 });
  const [drivers, setDrivers] = useState<GeoDriver[]>(INITIAL_DRIVERS);
  const [atomicLock, setAtomicLock] = useState(true);
  const [concurrentRiders, setConcurrentRiders] = useState(1);

  const match = useMemo(
    () =>
      matchGeospatialDispatch({
        riderX: riderPos.x,
        riderY: riderPos.y,
        drivers,
        atomicDriverLock: atomicLock,
        simultaneousRiderRequests: concurrentRiders,
      }),
    [riderPos, drivers, atomicLock, concurrentRiders]
  );

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Geospatial H3 Grid & Atomic Ride Dispatch Lab"
      subtitle="Click any city cell to place a rider, expand k-ring search, and prevent concurrent double-dispatch"
      experiments={lesson.experiments}
      presets={[
        { id: 'atomic', label: 'Atomic Driver Lock (Safe)' },
        { id: 'race', label: '2 Riders Race (No Lock)' },
      ]}
      activePreset={atomicLock ? 'atomic' : 'race'}
      onSelectPreset={(id) => {
        const isSafe = id === 'atomic';
        setAtomicLock(isSafe);
        setConcurrentRiders(isSafe ? 1 : 2);
        if (!isSafe) completeExperiment(lesson.slug, 'exp-geo-3');
      }}
      onReset={() => {
        setRiderPos({ x: 2, y: 2 });
        setDrivers(INITIAL_DRIVERS);
        setAtomicLock(true);
        setConcurrentRiders(1);
      }}
      statusText={
        match.doubleDispatched
          ? `DOUBLE DISPATCH BUG! Both concurrent riders claimed ${match.matchedDriverId} simultaneously!`
          : match.matchedDriverId
          ? `Matched driver ${match.matchedDriverId} across ${match.cellsSearched} H3 cell(s) (ETA ~${match.etaMinutes} min).`
          : 'No available drivers in nearby cells.'
      }
      telemetry={[
        { label: 'Matched Driver', value: match.matchedDriverId ?? 'None', tone: match.doubleDispatched ? 'bad' : 'good' },
        { label: 'H3 Cells Scanned', value: `${match.cellsSearched} cells` },
        { label: 'Estimated ETA', value: `${match.etaMinutes} min` },
        { label: 'Dispatch Lock', value: match.doubleDispatched ? 'DOUBLE-BOOKED!' : 'EXCLUSIVE', tone: match.doubleDispatched ? 'bad' : 'good' },
      ]}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-[var(--text-secondary)]">Click any city grid cell to move the Rider pin:</span>
          <button
            type="button"
            onClick={() => {
              setDrivers((prev) =>
                prev.map((d) => ({
                  ...d,
                  x: Math.floor(Math.random() * 6),
                  y: Math.floor(Math.random() * 6),
                }))
              );
              completeExperiment(lesson.slug, 'exp-geo-2');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-bold cursor-pointer"
          >
            <Car className="h-3.5 w-3.5 text-emerald-500" />
            Stream Driver GPS Updates
          </button>
        </div>

        <div className="grid grid-cols-6 gap-1.5 max-w-md">
          {Array.from({ length: 36 }, (_, idx) => {
            const x = idx % 6;
            const y = Math.floor(idx / 6);
            const isRider = riderPos.x === x && riderPos.y === y;
            const driverHere = drivers.find((d) => d.x === x && d.y === y);
            const isMatched = driverHere && driverHere.id === match.matchedDriverId;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setRiderPos({ x, y });
                  completeExperiment(lesson.slug, 'exp-geo-1');
                }}
                className={`h-11 rounded-lg border text-[11px] font-mono font-bold cursor-pointer transition-colors ${
                  isRider
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : isMatched
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    : driverHere
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-blue-400'
                }`}
              >
                {isRider ? 'RIDER' : driverHere ? driverHere.id : `${x},${y}`}
              </button>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
};

const INITIAL_SEATS: SeatRecord[] = [
  { id: 'A1', status: 'available', owner: null, expiresAtTick: null, version: 1 },
  { id: 'A2', status: 'available', owner: null, expiresAtTick: null, version: 1 },
  { id: 'A3', status: 'available', owner: null, expiresAtTick: null, version: 1 },
  { id: 'A4', status: 'available', owner: null, expiresAtTick: null, version: 1 },
  { id: 'B1', status: 'available', owner: null, expiresAtTick: null, version: 1 },
  { id: 'B2', status: 'available', owner: null, expiresAtTick: null, version: 1 },
];

export const TicketmasterBookingLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [mode, setMode] = useState<'naive' | 'cas-lease'>('naive');
  const [seats, setSeats] = useState<SeatRecord[]>(INITIAL_SEATS);
  const [tick, setTick] = useState(1);
  const [statusText, setStatusText] = useState(
    'Click any seat to book as Alice, then simulate concurrent Bob traffic or advance time ticks to expire TTL holds.'
  );

  const bookSeat = (seatId: string, buyer: string) => {
    const res = processTicketBookingAttempt({
      seats,
      seatId,
      buyer,
      mode,
      currentTick: tick,
      leaseTicks: 4,
    });
    setSeats(res.seats);
    setStatusText(res.reason);
    if (mode === 'naive' && res.seats.some((s) => s.status === 'double-booked')) {
      completeExperiment(lesson.slug, 'exp-tix-1');
    } else if (mode === 'cas-lease' && res.ok) {
      completeExperiment(lesson.slug, 'exp-tix-2');
    }
  };

  const advanceClock = () => {
    const nextTick = tick + 5;
    setTick(nextTick);
    setSeats((prev) =>
      prev.map((s) =>
        s.status === 'held' && s.expiresAtTick !== null && nextTick >= s.expiresAtTick
          ? { ...s, status: 'available', owner: null, expiresAtTick: null }
          : s
      )
    );
    completeExperiment(lesson.slug, 'exp-tix-3');
    setStatusText(`Clock advanced to tick ${nextTick}: expired temporary holds returned cleanly to Available!`);
  };

  const doubleCount = seats.filter((s) => s.status === 'double-booked').length;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Flash-Sale Seat Booking & TTL Lease Lab"
      subtitle="Prevent double-selling under 100K concurrent fans using Virtual Queue + Redis TTL Holds + CAS"
      experiments={lesson.experiments}
      presets={[
        { id: 'naive', label: 'Naive Read-Then-Write' },
        { id: 'cas-lease', label: 'Atomic CAS + TTL Lease' },
      ]}
      activePreset={mode}
      onSelectPreset={(id) => setMode(id as 'naive' | 'cas-lease')}
      onReset={() => {
        setSeats(INITIAL_SEATS);
        setTick(1);
      }}
      statusText={statusText}
      telemetry={[
        { label: 'Clock Tick', value: `t=${tick}` },
        { label: 'Double-Booked', value: `${doubleCount}`, tone: doubleCount > 0 ? 'bad' : 'good' },
        { label: 'Held Seats', value: `${seats.filter((s) => s.status === 'held').length}` },
        { label: 'Mode', value: mode === 'naive' ? 'UNSAFE' : 'ATOMIC CAS', tone: mode === 'naive' ? 'warn' : 'good' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={() => {
              bookSeat('A1', 'Alice');
              bookSeat('A1', 'Bob');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <Ticket className="h-3.5 w-3.5" />
            Flash-Sale Race on Seat A1 (Alice + Bob)
          </button>
          <button
            type="button"
            onClick={advanceClock}
            className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300 cursor-pointer"
          >
            Advance Time (+5 ticks to Expire Holds)
          </button>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {seats.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => bookSeat(s.id, 'Fan')}
              className={`rounded-xl border p-3 text-center font-mono text-xs cursor-pointer ${
                s.status === 'double-booked'
                  ? 'border-rose-500 bg-rose-500/20 text-rose-700 dark:text-rose-300'
                  : s.status === 'held'
                  ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : s.status === 'sold'
                  ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                  : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              <div className="font-bold">{s.id}</div>
              <div className="text-[10px] mt-1">{s.status}</div>
              {s.owner && <div className="text-[9px] opacity-80 truncate">{s.owner}</div>}
            </button>
          ))}
        </div>
      </div>
    </LabShell>
  );
};

export const LlmRagGatewayLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [semanticCache, setSemanticCache] = useState(true);
  const [similarity, setSimilarity] = useState(0.95);
  const [remainingTpm, setRemainingTpm] = useState(4000);
  const [primaryDown, setPrimaryDown] = useState(false);
  const [lastOutcome, setLastOutcome] = useState(() =>
    simulateLlmRagGateway({
      similarityScore: 0.95,
      cacheThreshold: 0.92,
      semanticCacheEnabled: true,
      promptTokens: 1200,
      remainingTpmBudget: 4000,
      primaryModelDown: false,
    })
  );

  const sendPrompt = (sim: number, forcePrimaryDown = primaryDown) => {
    const res = simulateLlmRagGateway({
      similarityScore: sim,
      cacheThreshold: 0.92,
      semanticCacheEnabled: semanticCache,
      promptTokens: 1200,
      remainingTpmBudget: remainingTpm,
      primaryModelDown: forcePrimaryDown,
    });
    setLastOutcome(res);
    setRemainingTpm(res.remainingTpm);
    if (res.status === '200-cache') completeExperiment(lesson.slug, 'exp-llm-1');
    if (res.status === '429-tpm-limit') completeExperiment(lesson.slug, 'exp-llm-2');
    if (res.status === '200-fallback') completeExperiment(lesson.slug, 'exp-llm-3');
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Production AI / LLM & Hybrid RAG Gateway Lab"
      subtitle="Short-circuit repeat prompts with Redis Vector Semantic Cache, enforce TPM quotas, and fail over across models"
      experiments={lesson.experiments}
      presets={[
        { id: 'cache-hit', label: 'Semantic Cache ON' },
        { id: 'cache-off', label: 'Bypass Cache (Always LLM)' },
      ]}
      activePreset={semanticCache ? 'cache-hit' : 'cache-off'}
      onSelectPreset={(id) => setSemanticCache(id === 'cache-hit')}
      onReset={() => {
        setSemanticCache(true);
        setSimilarity(0.95);
        setRemainingTpm(4000);
        setPrimaryDown(false);
      }}
      statusText={`Routed to ${lastOutcome.providerUsed} (${lastOutcome.status}) · TTFT ${lastOutcome.ttftMs}ms · Cost $${lastOutcome.estimatedCostUsd}.`}
      telemetry={[
        {
          label: 'TTFT Latency',
          value: `${lastOutcome.ttftMs} ms`,
          tone: lastOutcome.ttftMs < 30 ? 'good' : lastOutcome.ttftMs > 220 ? 'warn' : 'default',
        },
        {
          label: 'TPM Budget Left',
          value: `${remainingTpm} tok`,
          tone: remainingTpm < 1200 ? 'bad' : 'good',
        },
        { label: 'Last Status', value: lastOutcome.status, tone: lastOutcome.status === '429-tpm-limit' ? 'bad' : 'good' },
        { label: 'Token Cost', value: `$${lastOutcome.estimatedCostUsd.toFixed(4)}` },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={() => sendPrompt(similarity)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Bot className="h-3.5 w-3.5" />
            Send 1,200-Token RAG Prompt (Sim={similarity})
          </button>
          <button
            type="button"
            onClick={() => sendPrompt(0.72)}
            className="rounded-lg border border-blue-500/40 bg-blue-500/10 px-3 py-2 text-xs font-bold text-blue-700 dark:text-blue-300 cursor-pointer"
          >
            Send Novel Prompt (Miss Cache, Drain TPM)
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !primaryDown;
              setPrimaryDown(next);
              if (next) sendPrompt(0.65, true);
            }}
            className={`rounded-lg px-3 py-2 text-xs font-bold cursor-pointer ${
              primaryDown ? 'bg-rose-600 text-white' : 'border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            {primaryDown ? 'Primary LLM DOWN (Fallback Active)' : 'Simulate Primary LLM Outage'}
          </button>
        </div>

        <TopologyCanvas
          height={155}
          viewBoxHeight={155}
          ariaLabel="LLM RAG Gateway topology"
          nodes={[
            { id: 'gw', x: 105, y: 78, label: 'AI Gateway', sublabel: `${remainingTpm} TPM left`, status: remainingTpm < 1200 ? 'warn' : 'accent' },
            { id: 'sem', x: 350, y: 38, label: 'Semantic Cache', sublabel: `cos >= 0.92`, status: lastOutcome.status === '200-cache' ? 'healthy' : 'accent' },
            { id: 'rag', x: 350, y: 118, label: 'Hybrid RAG Index', sublabel: 'BM25 + HNSW', status: 'healthy' },
            { id: 'llm', x: 635, y: 78, label: primaryDown ? 'Fallback Model' : 'Primary LLM (SSE)', sublabel: `${lastOutcome.ttftMs}ms TTFT`, status: primaryDown ? 'warn' : 'healthy' },
          ]}
          edges={[
            { from: 'gw', to: 'sem', active: semanticCache, tone: lastOutcome.status === '200-cache' ? 'success' : 'normal', label: 'Vector Check' },
            { from: 'gw', to: 'rag', active: lastOutcome.status !== '200-cache' && lastOutcome.status !== '429-tpm-limit', label: 'Top-K Chunks' },
            { from: 'rag', to: 'llm', active: lastOutcome.status === '200-rag-stream' || lastOutcome.status === '200-fallback', tone: primaryDown ? 'warn' : 'success', label: 'SSE Stream' },
          ]}
        />
      </div>
    </LabShell>
  );
};
