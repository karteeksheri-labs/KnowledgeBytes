import type { ConceptLesson } from '@/types/course';

export const module6SreLessons: ConceptLesson[] = [
  {
    id: 'sd-26',
    slug: 'slos-error-budgets-tail-latency',
    moduleId: 'sre-resilience',
    order: 22,
    title: 'SLOs, Error Budgets & Tail-Latency Engineering',
    subtitle: 'Quantifying reliability mathematically, balancing feature velocity with error budgets, and slashing p99 via hedged RPCs.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'slo-hedging',
    tags: ['SLI', 'SLO', 'Error Budget', 'Composite SLA', 'Hedged Requests', 'p99'],
    beginnerSummary:
      'An SLO is the reliability promise you make to users (like 99.9% uptime = 43 minutes allowed downtime per month). If your service depends on 5 serial systems, their failure risks multiply!',
    mentalModel:
      '100% uptime is the wrong target; Error Budgets align Product and SRE around tolerable failure, while Hedged Requests trade +5% extra RPCs to rescue fan-out p99 latency.',
    everydayAnalogy: {
      title: 'Monthly Caffeine Allowance & Calling a Backup Cab',
      story:
        'An Error Budget is like a monthly cheat-day allowance: if 99.9% uptime gives you 43.2 minutes of outage per month and you have burned 0 minutes, ship new features aggressively! If you burn 45 minutes on a bad deploy, freeze risky launches. And Hedged Requests are like ordering a backup rideshare if the first driver hasn’t moved in 4 minutes—cancelling whichever arrives second.',
      mapping: [
        { realWorld: '43.2 allowed outage minutes per 30 days', concept: '99.9% Monthly Error Budget' },
        { realWorld: 'Freezing risky releases when allowance hits 0', concept: 'Error Budget Policy' },
        { realWorld: '5 flights connecting in sequence', concept: 'Composite Serial SLA (A^5)' },
        { realWorld: 'Dispatching backup cab after 4-min stall', concept: 'Hedged RPC Request' },
      ],
    },
    predictPrompt: {
      question:
        'A checkout endpoint calls 5 independent internal services synchronously in sequence. Each individual service hits 99.9% availability. What is the composite availability of checkout?',
      options: [
        '99.9% (same as each service)',
        '~99.5% (5× more downtime: 0.999^5 ≈ 0.9950!)',
        '99.999%',
      ],
      correctIndex: 1,
      reveal: 'Serial dependencies multiply failure probabilities! Five 99.9% services yield 99.5% composite availability—turning 43 min/mo budget into 216 min/mo of failure.',
    },
    architectureProfile: {
      readLatency: '48 ms (hedged) vs 230 ms (unhedged p99)',
      writeLatency: 'Do NOT hedge non-idempotent writes!',
      throughputCeiling: '+2%–5% extra read RPC overhead',
      stateFootprint: 'Time-series SLI histograms (HDR/Prometheus)',
      blastRadius: 'Ignoring composite SLA math overpromises external SLAs; hedging writes causes duplicate mutations.',
      scaleBenchmark: '99.9% = 43.2m/mo · 99.99% = 4.32m/mo',
    },
    glossary: {
      'SLI (Service Level Indicator)': 'Measured metric of user experience (e.g., % of good requests < 200ms).',
      'SLO (Service Level Objective)': 'Internal reliability target for an SLI over a rolling window (e.g., 99.9% over 30d).',
      'Error Budget': '`100% - SLO`: allowable unreliability window balancing feature velocity and stability.',
      'Burn Rate': 'Speed at which Error Budget is consumed (`1×` exhausts budget in 30 days; `14.4×` burns 2% in 1 hour).',
    },
    feynmanPrompt:
      'Distinguish SLI, SLO, and SLA, explain why composite serial SLAs shrink rapidly, and state when hedged requests are safe.',
    keyTakeaways: [
      'SLI is what you measure, SLO is your internal target, SLA is the external contract with financial penalties.',
      'Serial dependencies reduce availability (`A^N`); parallel fan-outs amplify tail latency (`1 - (1-p)^N`).',
      'Multi-window Burn Rate alerts wake on-call only when Error Budget is truly threatened, eliminating noisy threshold pages.',
    ],
    experiments: [
      {
        id: 'exp-slo-1',
        title: 'Watch Serial Dependencies Erode Composite SLA',
        instruction: 'Slide "Serial Critical Dependencies" from 1 up to 10.',
        observation: 'Composite SLA drops from 99.9% down to 99.0%—ten times more downtime than any single component!',
      },
      {
        id: 'exp-slo-2',
        title: 'Exhaust the 30-Day Error Budget',
        instruction: 'Slide "Outage Minutes Used" past 43.2 minutes.',
        observation: 'Budget Burn crosses 1.0× (RED), triggering an engineering release freeze until reliability stabilizes.',
      },
      {
        id: 'exp-slo-3',
        title: 'Cut Fan-Out Tail Latency With Hedged RPCs',
        instruction: 'Set Parallel Fan-Out RPCs to 25 and toggle "Hedged Requests (p95 Backup)".',
        observation: 'Tail-exceed probability plummets from ~22% down to ~3% and effective p99 drops from 255ms to ~58ms!',
      },
    ],
    sections: [
      {
        id: 'sli-slo-budget',
        title: 'SLIs, SLOs, SLAs & Multi-Window Burn Rates',
        paragraphs: [
          'A single-minute spike to 2% errors rarely warrants waking an engineer at 3 AM. Google SRE defines Multi-Window Burn-Rate Alerts: page immediately only when burn rate is high enough (e.g., `14.4×` over 1h AND 5m) to consume 2% of the entire monthly Error Budget in 1 hour.',
          'Crucially, your internal SLO should always be tighter than your external customer SLA (e.g., 99.95% SLO protecting a 99.9% SLA) so teams intervene before owing contractual credits.',
        ],
        callout: {
          kind: 'formula',
          title: 'The Rule of Nines (30-Day Month = 43,200 Minutes)',
          body: '99% = 7.2 hrs  ·  99.9% = 43.2 min  ·  99.95% = 21.6 min  ·  99.99% = 4.32 min  ·  99.999% = 26 sec',
        },
      },
      {
        id: 'tail-latency-hedging',
        title: 'Taming Tail Latency With Hedged & Tied Requests',
        paragraphs: [
          'In large fan-out architectures (search shards, recommendation scorers), waiting for the slowest 1% call breaks page p99. Hedging waits until the local p95 latency (say 45ms); if no reply arrived, it dispatches a duplicate read to another replica and uses whichever responds first.',
          'Because 95% of requests already finished before the timer fires, hedging adds only ~5% extra read traffic while cutting p99.9 latency in half. Never hedge non-idempotent mutations!',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Prometheus Multi-Window Burn-Rate Alert Rule',
        language: 'yaml',
        caption: 'Page on-call only when sustained high error burn threatens the 30-day 99.9% Error Budget.',
        code: `groups:
  - name: slo_burn_alerts
    rules:
      - alert: HighErrorBudgetBurnRate
        expr: |
          (job:http_errors:ratio_rate1h > 14.4 * 0.001)
          and
          (job:http_errors:ratio_rate5m > 14.4 * 0.001)
        labels: { severity: page }`,
      },
      {
        title: 'Cancellable Hedged Read Request',
        language: 'TypeScript',
        caption: 'Cancel the slower duplicate call via AbortController the instant the winner resolves.',
        code: `export async function hedgedFetch(urls: [string, string], p95DelayMs = 45): Promise<Response> {
  const c1 = new AbortController(), c2 = new AbortController();
  const p1 = fetch(urls[0], { signal: c1.signal });
  const p2 = new Promise<Response>((resolve, reject) => {
    const t = setTimeout(() => fetch(urls[1], { signal: c2.signal }).then(resolve, reject), p95DelayMs);
    p1.finally(() => clearTimeout(t));
  });
  const winner = await Promise.race([p1, p2]);
  c1.abort(); c2.abort();
  return winner;
}`,
      },
    ],
    tradeOffs: [
      {
        approach: '99.9% SLO + Feature Velocity',
        pros: '43.2 min/mo budget lets teams deploy continuously and innovate rapidly.',
        cons: 'Insufficient for mission-critical payment clearing or emergency 911 systems.',
        bestFor: 'Consumer SaaS, e-commerce catalogs, social feeds.',
      },
      {
        approach: '99.99%+ SLO + Multi-Region Active-Active',
        pros: 'Minimal user-visible downtime (<4.3 min/mo).',
        cons: 'Exponentially higher infra cost, slower release velocity, strict change freezes.',
        bestFor: 'Cloud control planes, payment processors, auth identity providers.',
      },
    ],
    productionCases: [
      {
        company: 'Google SRE',
        system: 'Error Budget Governance',
        detail: 'Halts non-emergency feature rollouts automatically whenever a service exhausts its rolling 28-day Error Budget, forcing investment into reliability automation.',
      },
      {
        company: 'Google Bigtable / Search',
        system: 'Hedged Reads',
        detail: 'Achieved 96% reduction in p99.9 read latency during GC pauses by sending hedged reads after the 95th-percentile delay.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Approximately how much total downtime does a 99.99% ("four nines") SLO allow in a 30-day month?',
        options: ['43.2 minutes', '4.32 minutes', '7.2 hours', '26 seconds'],
        correctIndex: 1,
        explanation: '0.0001 × 43,200 minutes = 4.32 minutes per month.',
      },
      {
        id: 'q2',
        prompt: 'If Service A calls Service B and Service C sequentially, and each has 99.9% availability, what is A’s max composite availability?',
        options: ['99.9%', '~99.7% (0.999^3)', '99.99%', '100%'],
        correctIndex: 1,
        explanation: 'Serial dependencies multiply availabilities: 0.999 × 0.999 × 0.999 ≈ 99.7%.',
      },
      {
        id: 'q3',
        prompt: 'Why should Hedged Requests fire after p95 delay rather than immediately at t=0?',
        options: [
          'Firing at t=0 doubles total system traffic (+100%), whereas waiting until p95 adds only ~5% extra load!',
          'HTTP forbids parallel requests at t=0',
          'p95 timers run in DNS',
          'It skips TLS handshakes',
        ],
        correctIndex: 0,
        explanation: '95% of requests complete before the hedge timer triggers, achieving huge tail gains for minimal extra load.',
      },
    ],
  },
  {
    id: 'sd-27',
    slug: 'distributed-tracing-observability',
    moduleId: 'sre-resilience',
    order: 23,
    title: 'Observability & Distributed Tracing (OpenTelemetry)',
    subtitle: 'Connecting Logs, Metrics, and Trace Spans with W3C TraceContext and capturing 100% of error traces via tail sampling.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'observability-tracing',
    tags: ['OpenTelemetry', 'Distributed Tracing', 'Span', 'Tail Sampling', 'Metrics', 'RED'],
    beginnerSummary:
      'Metrics tell you THAT your site got slow; Distributed Traces draw the exact timeline across every microservice to show WHICH database query or RPC caused the stall.',
    mentalModel:
      'Logs, Metrics, and Traces answer different questions: RED Metrics detect anomalies cheaply, Trace Spans expose the critical-path bottleneck, and Tail Sampling keeps 100% of errors without bankrupting storage.',
    everydayAnalogy: {
      title: 'Airport Security Checkpoint Stamp Card',
      story:
        'A dashboard metric says "average airport transit took 45 minutes" (useless when yours took 2 hours!). A Distributed Trace stamps one shared `trace_id` onto your boarding pass at Curbside, Security, Customs, and Gate—revealing instantly that 80% of your delay happened at one slow baggage scanner!',
      mapping: [
        { realWorld: 'Shared boarding pass ID across checkpoints', concept: 'W3C traceparent Header' },
        { realWorld: 'Timestamps entering/leaving Security', concept: 'Trace Span (start, duration)' },
        { realWorld: 'Keeping only broken trips after landing', concept: 'Tail-Based Error Sampling' },
        { realWorld: 'Airport board counting Rate/Errors/Duration', concept: 'RED Metrics Method' },
      ],
    },
    predictPrompt: {
      question:
        'At 100,000 QPS, saving every trace costs too much, so you turn on 1% random Head Sampling at the API Gateway. When a rare 0.05% checkout failure happens, what is the chance you actually captured its trace?',
      options: ['100%', 'Only 1% — 99 out of 100 failed checkouts vanish unsampled!', '50%'],
      correctIndex: 1,
      reveal: 'Head Sampling flips a coin BEFORE knowing whether the request will succeed or fail—losing 99% of debugging traces!',
    },
    architectureProfile: {
      readLatency: '0.02 ms overhead (async OTel export)',
      writeLatency: 'Buffered 15–30s in Tail Sampler RAM',
      throughputCeiling: '100K+ spans/sec per collector',
      stateFootprint: '1%–5% traces retained (100% errors)',
      blastRadius: 'High-cardinality Prometheus labels (`user_id`) OOM-crash metric TSDBs.',
      scaleBenchmark: 'W3C traceparent propagates 128-bit TraceID',
    },
    glossary: {
      'Span': 'Single named timed operation inside a distributed trace carrying `trace_id`, `span_id`, and `parent_span_id`.',
      'Head vs Tail Sampling': 'Head decides at entry (random 1%); Tail buffers spans briefly and keeps 100% of errors & slow outliers.',
      'High Cardinality': 'Metric labels with millions of unique values (e.g., `user_id`, `request_id`) that explode TSDB memory—belong in Traces/Logs, never Metrics.',
      'RED Method': 'Monitoring every microservice by Request Rate, Error Rate, and Duration histograms.',
    },
    feynmanPrompt:
      'Explain why `user_id` belongs in Trace attributes instead of Prometheus Metric labels, and why Tail Sampling beats Head Sampling.',
    keyTakeaways: [
      'Propagate W3C `traceparent` headers across HTTP, gRPC, and Kafka message headers so async flows link cleanly.',
      'Never put unbounded IDs (`user_id`, `order_id`) in Metric labels—high cardinality crashes Prometheus/TSDBs.',
      'Use Tail-Based Sampling in the OpenTelemetry Collector to keep 1% of healthy fast traces and 100% of error/p99 traces.',
    ],
    experiments: [
      {
        id: 'exp-otel-1',
        title: 'Spot an N+1 Waterfall Bottleneck',
        instruction: 'Keep "N+1 Sequential Bug" selected and inspect the span timeline.',
        observation: '5 sequential 28ms `inventory-db` spans consume ~71% of the 196ms checkout request.',
      },
      {
        id: 'exp-otel-2',
        title: 'Verify Batched Query Optimization',
        instruction: 'Switch preset to "Batched Query Fix".',
        observation: 'A single `WHERE id IN (1..5)` span cuts total checkout duration from 196ms down to 78ms!',
      },
      {
        id: 'exp-otel-3',
        title: 'Capture 100% of Errors With Tail Sampling',
        instruction: 'Switch sampling from "Head Sampling (1%)" to "Tail Sampling (100% Errors + Slow)".',
        observation: 'Error capture jumps from 1% to 100% because the collector decides after seeing the error span.',
      },
    ],
    sections: [
      {
        id: 'three-pillars-otel',
        title: 'Metrics, Logs & Traces Without Cardinality Explosions',
        paragraphs: [
          'Metrics aggregate counters and latency histograms (`http_request_duration_seconds_bucket`)—cheap to store and query for alerts, as long as labels stay low-cardinality (`service`, `status_code`, `region`). Putting `user_id` on a metric creates millions of time series and OOMs your TSDB.',
          'Traces capture individual request waterfalls across boundaries using OpenTelemetry’s W3C `traceparent` header (`00-<trace_id>-<parent_span_id>-01`). Structured JSON logs embed `trace_id` so clicking any spike on a Grafana dashboard jumps straight to the failing trace and its correlated logs.',
        ],
      },
      {
        id: 'head-vs-tail-sampling',
        title: 'Head Sampling vs. Tail-Based Sampling',
        paragraphs: [
          'At 100K RPS, storing 100% of spans costs more than running your product. Head Sampling picks 1% at the ingress gateway—simple, stateless, but drops 99% of rare bugs.',
          'Tail-Based Sampling routes all spans sharing a `trace_id` via consistent hashing to the same OTel Collector node, buffers them for ~15 seconds, and flushes to storage if ANY span had `status=ERROR` or `duration > 500ms`.',
        ],
        callout: {
          kind: 'warning',
          title: 'Propagate TraceContext Into Kafka Messages!',
          body: 'Tracing breaks across async queues unless producers inject `traceparent` into Kafka headers and consumers extract it as a span link.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'OpenTelemetry Span + W3C Header Propagation',
        language: 'TypeScript',
        caption: 'Wrap DB/RPC work in spans, record exceptions, and propagate W3C traceparent automatically.',
        code: `import { trace, SpanStatusCode } from "@opentelemetry/api";
const tracer = trace.getTracer("checkout-svc");

export async function fetchInventoryBatch(ids: string[]) {
  return tracer.startActiveSpan("inventory-db.batchGet", async (span) => {
    try {
      span.setAttribute("db.item_count", ids.length);
      return await db.query("SELECT * FROM items WHERE id = ANY($1)", [ids]);
    } catch (err) {
      span.recordException(err as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw err;
    } finally { span.end(); }
  });
}`,
      },
      {
        title: 'OTel Collector Tail-Sampling Policy',
        language: 'yaml',
        caption: 'Keep 100% of error and slow traces (>500ms) while sampling only 2% of healthy fast traffic.',
        code: `processors:
  tail_sampling:
    decision_wait: 15s
    policies:
      - name: errors-policy
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: slow-policy
        type: latency
        latency: { threshold_ms: 500 }
      - name: baseline-2pct
        type: probabilistic
        probabilistic: { sampling_percentage: 2 }`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Head-Based Sampling (1%)',
        pros: 'Stateless, zero collector memory overhead, trivial to scale.',
        cons: 'Discards 99% of rare production failures and p99.9 outliers.',
        bestFor: 'Ultra-high-volume low-margin endpoints where budget is minimal.',
      },
      {
        approach: 'Tail-Based Sampling',
        pros: 'Captures 100% of failing and slow traces while discarding noisy healthy baseline.',
        cons: 'Requires trace-ID-aware load balancing across stateful OTel Collectors.',
        bestFor: 'Checkout, payments, microservice debugging at scale.',
      },
    ],
    productionCases: [
      {
        company: 'Uber',
        system: 'Jaeger & OpenTelemetry',
        detail: 'Built Jaeger to trace multi-hop trip dispatch flows and pioneered adaptive tail sampling across thousands of Go/Java services.',
      },
      {
        company: 'Honeycomb',
        system: 'High-Cardinality Wide Events',
        detail: 'Promotes attaching 50+ structured attributes (`tenant_id`, `build_sha`, `cache_hit`) onto wide trace spans for arbitrary slice-and-dice debugging.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why should high-cardinality fields like `user_id` or `trace_id` NEVER be placed as Prometheus Metric labels?',
        options: [
          'Prometheus only accepts numbers as label values',
          'Each unique label combination creates a separate time series, rapidly exhausting TSDB RAM and disk',
          'It breaks HTTP/2 headers',
          'Metrics cannot store errors',
        ],
        correctIndex: 1,
        explanation: 'High-cardinality identifiers belong in structured Logs and Trace spans, not Metric label dimensions.',
      },
      {
        id: 'q2',
        prompt: 'What is the main advantage of Tail-Based Sampling over Head-Based Sampling?',
        options: [
          'It uses zero RAM on collectors',
          'It inspects the completed trace first so 100% of error and slow traces can be retained',
          'It eliminates the need for trace IDs',
          'It encrypts logs automatically',
        ],
        correctIndex: 1,
        explanation: 'Tail sampling defers the keep/drop decision until spans arrive so errors are never accidentally dropped.',
      },
      {
        id: 'q3',
        prompt: 'How do two spans across an HTTP or Kafka boundary stay linked inside the same waterfall?',
        options: [
          'Via wall-clock timestamp matching',
          'By propagating W3C `traceparent` (`trace_id` + `parent_span_id`) in headers',
          'By sharing the same Redis password',
          'Via DNS TXT records',
        ],
        correctIndex: 1,
        explanation: 'Explicit context propagation passes `trace_id` and `parent_span_id` across every network and queue hop.',
      },
    ],
  },
  {
    id: 'sd-28',
    slug: 'multi-region-cell-deployments',
    moduleId: 'sre-resilience',
    order: 24,
    title: 'Multi-Region Active-Active, Cell Architecture & Zero-Downtime Migrations',
    subtitle: 'Containing blast radius with isolated deployment cells, regional failover, and Expand-Contract schema changes.',
    difficulty: 'Advanced',
    estimatedMinutes: 13,
    simulatorId: 'multi-region-cells',
    tags: ['Cell Architecture', 'Multi-Region', 'Active-Active', 'RPO/RTO', 'Expand-Contract'],
    beginnerSummary:
      'Instead of putting all millions of customers inside one shared cluster where one bad tenant breaks everyone, Cell Architecture isolates small customer slices—and safe deployments use Expand-Contract migrations.',
    mentalModel:
      'Scale safely by stamping independent, bounded-size Cells (blast radius <= 1/C), routing across multiple regions for RPO/RTO targets, and evolving schemas via Expand → Dual-Write → Contract.',
    everydayAnalogy: {
      title: 'Watertight Submarines & Changing Tires While Driving? Swap Bridges Lane-by-Lane!',
      story:
        'A giant open-hull barge sinks completely from one pinhole (shared monolith). A fleet of 20 independent lifeboats (Cells) keeps 95% of passengers dry even if one boat hits a rock! And to replace an old bridge without stopping traffic (Expand-Contract), you build the new lane beside the old one, shift cars over, and tear down the old lane last.',
      mapping: [
        { realWorld: '20 self-contained lifeboats', concept: 'Cellular Architecture (1/C Blast Radius)' },
        { realWorld: 'Harbor master assigning ticket → boat', concept: 'Thin Stateless Cell Router' },
        { realWorld: 'Backup city taking over during blackout', concept: 'Multi-Region Active-Active Failover' },
        { realWorld: 'Build new lane → move cars → demo old lane', concept: 'Expand → Dual-Write → Contract' },
      ],
    },
    predictPrompt: {
      question:
        'You want to rename database column `zip` to `postal_code` with zero downtime during a rolling deploy where old v1 pods and new v2 pods run simultaneously. What happens if you run `ALTER TABLE RENAME COLUMN zip TO postal_code` directly?',
      options: [
        'Both v1 and v2 keep working smoothly',
        'Old v1 pods immediately crash with `column "zip" does not exist` until deploy finishes!',
        'Postgres automatically keeps both names forever',
      ],
      correctIndex: 1,
      reveal: 'Destructive renames/drops break running v1 code during rolling deploys! Always use Expand (add `postal_code`), Dual-Write/Backfill, deploy v2, then Contract (drop `zip`).',
    },
    architectureProfile: {
      readLatency: '12–30 ms (Nearest Geo Region)',
      writeLatency: '5 ms (Local Cell) · 60 ms (Global Consensus)',
      throughputCeiling: 'Unlimited by stamping more Cells',
      stateFootprint: 'Per-Cell isolated DB + Cache + Queues',
      blastRadius: 'Poison-pill bug or noisy tenant affects at most 1 Cell (e.g., 5%–10%), never 100%!',
      scaleBenchmark: 'AWS/Slack/Shopify isolate blast radius via Cells',
    },
    glossary: {
      'Cell-Based Architecture': 'Repeating full-stack deployment unit (Compute + DB + Cache) serving a fixed subset of tenants with zero shared cross-cell state.',
      'RPO (Recovery Point Objective)': 'Maximum acceptable data loss measured in time (e.g., RPO=0 means zero lost commits).',
      'RTO (Recovery Time Objective)': 'Maximum acceptable downtime duration before traffic restores to a healthy region.',
      'Expand-Contract Pattern': 'Backward-compatible multi-phase DB migration allowing v1 and v2 app binaries to coexist safely.',
    },
    feynmanPrompt:
      'Explain how Cell Architecture caps blast radius, contrast Active-Passive vs Active-Active RPO/RTO, and walk through the 4 steps of Expand-Contract.',
    keyTakeaways: [
      'A Cell shares nothing with neighboring cells—each cell is tested and capped at fixed max load so scaling adds cells, not single-cluster risk.',
      'Keep the Cell Router ultra-thin and stateless (`hash(tenant_id) -> cell_url`) so the router itself never becomes a complex bottleneck.',
      'Zero-downtime schema changes never rename/drop columns directly: Expand → Dual-Write + Backfill → Switch Reads → Contract.',
    ],
    experiments: [
      {
        id: 'exp-cell-1',
        title: 'Contain a Poison-Pill Outage With Cells',
        instruction: 'Switch from "Shared Monolith Fleet" to "Cellular Isolation (10 Cells)".',
        observation: 'Blast radius drops immediately from 100% of tenants down to just 10% (Cell #1) while 9 cells stay green!',
      },
      {
        id: 'exp-cell-2',
        title: 'Compare Active-Passive vs. Active-Active Failover',
        instruction: 'Click "Fail US-EAST-1 Region" and toggle Topology between Active-Passive and Active-Active.',
        observation: 'Active-Passive suffers ~15s RPO / 45s RTO promotion lag; Active-Active shifts in ~2s with 0 RPO.',
      },
      {
        id: 'exp-cell-3',
        title: 'Verify Safe Expand-Contract Migration',
        instruction: 'Toggle Migration between "Direct DROP COLUMN (Unsafe)" and "Expand → Dual-Write → Contract".',
        observation: 'Expand-Contract preserves rolling-deploy backward compatibility across v1 and v2 pods.',
      },
    ],
    sections: [
      {
        id: 'cell-isolation',
        title: 'Why Giant Clusters Fail & How Cells Fix It',
        paragraphs: [
          'Even with microservices, if 100M users share one massive Postgres cluster or one global Redis fleet, a single poison-pill query, bad deploy, or noisy enterprise customer causes a 100% global outage.',
          'Cell Architecture stamps out identical, self-contained Cells (each holding say 500K tenants with its own app fleet, cache, and database). Deployments roll out Canary → Cell 1 → Cells 2..5 → All Cells. Even a catastrophic failure hits only one cell.',
        ],
      },
      {
        id: 'multi-region-and-migrations',
        title: 'Multi-Region Topologies & Expand-Contract Migrations',
        paragraphs: [
          'Active-Passive runs live traffic in US-East and replicates asynchronously to EU-West (cheap, simple consistency, ~15–60s RTO failover). Active-Active serves writes in multiple regions simultaneously—slashing local latency and RTO, but requiring regional data pinning (EU users live in EU DB) or multi-region consensus/CRDTs.',
          'For zero-downtime DB changes: (1) Expand—add nullable `postal_code`; (2) Dual-Write—v1.5 writes both `zip` and `postal_code` and backfills old rows; (3) Switch reads to `postal_code` and deploy v2; (4) Contract—drop `zip` safely once zero v1 pods remain.',
        ],
        callout: {
          kind: 'warning',
          title: 'Beware Regional Failover Cold Caches',
          body: 'Failing over 100% of US-East traffic onto a cold EU-West database that lacks warm Redis caches will crash EU-West unless pre-warmed or sized for 2× load.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Stateless Tenant-to-Cell Router',
        language: 'TypeScript',
        caption: 'Ultra-thin edge routing mapping each tenant consistently to its isolated cell endpoint.',
        code: `const CELL_ENDPOINTS = ["https://cell-01.kb.internal", "https://cell-02.kb.internal", "https://cell-03.kb.internal"];

export function resolveCellOrigin(tenantId: string, overrides: Record<string, string>): string {
  if (overrides[tenantId]) return overrides[tenantId]; // VIP / migrated tenant pin
  const idx = fnv1a(tenantId) % CELL_ENDPOINTS.length;
  return CELL_ENDPOINTS[idx];
}`,
      },
      {
        title: '4-Step Expand-Contract SQL Migration',
        language: 'sql',
        caption: 'Rename a column safely across rolling v1/v2 Kubernetes deployments with zero downtime.',
        code: `-- Phase 1 (Expand): Backward compatible with v1
ALTER TABLE addresses ADD COLUMN postal_code VARCHAR(20);

-- Phase 2: App dual-writes both + background backfill batches
UPDATE addresses SET postal_code = zip WHERE postal_code IS NULL LIMIT 10000;

-- Phase 3: Deploy v2 reading/writing postal_code only
-- Phase 4 (Contract): Safe once zero v1 pods exist
ALTER TABLE addresses DROP COLUMN zip;`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Active-Passive Regional DR',
        pros: 'Single-region ACID writes, zero cross-region conflict merging, lower cost.',
        cons: 'Higher failover RTO (30s–5m); standby region hardware may sit idle unless running read replicas.',
        bestFor: 'Most B2B SaaS and strongly consistent regional workloads.',
      },
      {
        approach: 'Cell-Based Multi-Region Active-Active',
        pros: 'Bounded 1/C blast radius, sub-20ms global local latency, rapid failover.',
        cons: 'Complex tenant cell migration and cross-cell admin aggregation.',
        bestFor: 'Hyperscale cloud providers, Slack, Shopify, global FinTech.',
      },
    ],
    productionCases: [
      {
        company: 'AWS (Route 53 / S3 / Lambda)',
        system: 'Shuffle Sharding & Cell Isolation',
        detail: 'Isolates customer control-plane workloads into independent cells so noisy-neighbor or deployment faults stay strictly contained.',
      },
      {
        company: 'Shopify',
        system: 'Podded MySQL Cells',
        detail: 'Runs hundreds of isolated "Pods" (each hosting a slice of merchants with dedicated MySQL + Redis) to scale Black Friday traffic linearly.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the main purpose of Cell-Based Architecture?',
        options: [
          'Making SQL JOINs work across every customer globally',
          'Limiting deployment/noisy-neighbor blast radius to a single isolated 1/C slice of tenants',
          'Eliminating HTTPS encryption',
          'Running everything in one single database instance',
        ],
        correctIndex: 1,
        explanation: 'Cells cap blast radius and force systems to scale by adding bounded identical units rather than growing one giant fragile cluster.',
      },
      {
        id: 'q2',
        prompt: 'In the Expand-Contract database migration pattern, when is it finally safe to run `DROP COLUMN old_col`?',
        options: [
          'Before deploying v2 code',
          'Only after backfilling is complete AND zero running app instances read or write `old_col`',
          'Immediately in the same transaction as `ADD COLUMN new_col`',
          'Never—columns cannot be dropped in SQL',
        ],
        correctIndex: 1,
        explanation: 'Dropping while old pods are still live causes immediate SQL errors during rolling deployments.',
      },
      {
        id: 'q3',
        prompt: 'What does RPO = 0 mean in disaster recovery?',
        options: [
          'Zero seconds to restart the server',
          'Zero committed data is lost when a region fails (requires synchronous replication)',
          'Zero read replicas exist',
          'Zero retries allowed',
        ],
        correctIndex: 1,
        explanation: 'Recovery Point Objective (RPO) measures maximum acceptable data loss window; RPO=0 requires synchronous multi-zone/region commits.',
      },
    ],
  },
];
