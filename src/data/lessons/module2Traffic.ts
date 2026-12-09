import type { ConceptLesson } from '@/types/course';

export const module2Lessons: ConceptLesson[] = [
  {
    id: 'sd-05',
    slug: 'load-balancing-algorithms',
    moduleId: 'traffic',
    order: 5,
    title: 'Load Balancing Algorithms & Health Checks',
    subtitle: 'Distributing heterogeneous traffic across backend pools while routing cleanly around slow or dead nodes.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'load-balancer',
    tags: ['L4 vs L7', 'Round Robin', 'Least Connections', 'P2C', 'Health Checks'],
    mentalModel:
      'Blind rotation (Round Robin) fails when requests have unequal cost or servers have unequal speed; Least Connections and Power of Two Choices sense real-time queue depth.',
    keyTakeaways: [
      'L4 Load Balancers route by TCP/UDP IP+Port at ultra-high speed; L7 Load Balancers inspect HTTP paths, headers, and cookies.',
      'Round Robin breaks down on heterogeneous request durations (e.g., slow report queries piling up on one server).',
      'Active health checks probe /healthz periodically; passive checks trip immediately on consecutive 5xx responses.',
    ],
    experiments: [
      {
        id: 'exp-lb-1',
        title: 'Expose Round Robin Queue Pileup',
        instruction: 'Choose the "Mixed Slow/Fast Traffic" preset under Round Robin.',
        observation: 'Slow requests accumulate on servers evenly by count, ignoring that one node is already overloaded.',
      },
      {
        id: 'exp-lb-2',
        title: 'Switch to Least Connections / P2C',
        instruction: 'Switch algorithm to Least Connections (or P2C) under the same mixed traffic.',
        observation: 'New fast requests automatically avoid the busy node, lowering p95 queue depth.',
      },
      {
        id: 'exp-lb-3',
        title: 'Inject a Node Failure',
        instruction: 'Click "Kill Node 2" while traffic is flowing.',
        observation: 'Active health checks mark Node 2 UNHEALTHY and drain traffic cleanly to surviving nodes.',
      },
    ],
    sections: [
      {
        id: 'l4-vs-l7',
        title: 'Layer 4 vs. Layer 7 Load Balancing',
        paragraphs: [
          'An L4 Load Balancer operates at the transport layer (TCP/UDP). It forwards packets based solely on source/destination IP and port without terminating TLS or reading HTTP bodies. This makes L4 blazingly fast (millions of PPS per core).',
          'An L7 Load Balancer terminates TLS and inspects HTTP semantics—routing /api/video to GPU nodes, stripping headers, enforcing rate limits, or performing canary splits.',
        ],
      },
      {
        id: 'balancing-algorithms',
        title: 'Choosing the Right Distribution Strategy',
        paragraphs: [
          'Round Robin cycles through healthy backends sequentially. Weighted Round Robin adjusts proportions for heterogeneous hardware (e.g., an 8-core box gets 2x traffic vs. a 4-core box).',
          'Least Connections tracks active in-flight requests per backend and picks the least busy node. Power of Two Choices (P2C)—used by NGINX, Envoy, and Linkerd—samples 2 random nodes and picks the one with fewer connections, achieving near-optimal balance with O(1) overhead and no herd stampede.',
        ],
        callout: {
          kind: 'insight',
          title: 'Beware the "Fast-Fail" Blackhole',
          body: 'In Least Connections, a broken node immediately returning 500 Internal Server Error in 1ms has 0 active connections—attracting 100% of traffic unless passive outlier detection ejects it!',
        },
      },
    ],
    tradeOffs: [
      {
        approach: 'Round Robin / Weighted RR',
        pros: 'Zero state tracking, predictable, works well for uniform fast requests.',
        cons: 'Blind to slow requests or degraded noisy-neighbor VMs.',
        bestFor: 'Uniform stateless microservice endpoints.',
      },
      {
        approach: 'Least Connections / P2C',
        pros: 'Adapts dynamically to variable request durations and node slowdowns.',
        cons: 'Needs active/passive outlier detection so fast-failing nodes don’t attract traffic.',
        bestFor: 'APIs with mixed fast/heavy queries, WebSockets, gRPC pools.',
      },
    ],
    productionCases: [
      {
        company: 'Envoy Proxy',
        system: 'Power of Two Choices + Outlier Detection',
        detail: 'Uses P2C for O(1) lock-free load balancing paired with consecutive-5xx passive ejection.',
      },
      {
        company: 'Cloudflare',
        system: 'Unimog (L4) + Pingora (L7)',
        detail: 'Terminates packets at L4 in eBPF/XDP before passing HTTP traffic to Rust-based L7 proxies.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why can Least Connections accidentally send almost all traffic to a broken server?',
        options: [
          'Broken servers have higher CPU priority',
          'A server failing immediately with HTTP 500 in 0.5ms always looks like it has 0 active connections',
          'Least Connections disables DNS caching',
          'TCP resets force Round Robin fallback',
        ],
        correctIndex: 1,
        explanation: 'Fast errors complete immediately, keeping active connection count near 0. Health checks / outlier detection must eject failing nodes.',
      },
      {
        id: 'q2',
        prompt: 'Which capability requires a Layer 7 (HTTP) load balancer rather than Layer 4?',
        options: [
          'Forwarding packets by destination IP and port',
          'Routing /images/* to one pool and /api/* to another based on URL path',
          'Handling UDP packets',
          'Working with IPv4 addresses',
        ],
        correctIndex: 1,
        explanation: 'Inspecting HTTP paths, headers, or cookies requires terminating TLS and parsing Layer 7.',
      },
      {
        id: 'q3',
        prompt: 'Why is Power of Two Choices (P2C) favored in distributed proxy fleets?',
        options: [
          'It always pings all 1,000 servers before picking',
          'Sampling 2 random nodes and picking the less loaded one avoids global locking and herd behavior',
          'It encrypts data twice for security',
          'It guarantees strict global FIFO ordering',
        ],
        correctIndex: 1,
        explanation: 'P2C achieves dramatic tail-latency improvement over random/RR while staying O(1) even across multiple independent LB instances.',
      },
    ],
  },
  {
    id: 'sd-06',
    slug: 'rate-limiting-backpressure',
    moduleId: 'traffic',
    order: 6,
    title: 'Rate Limiting & Backpressure',
    subtitle: 'Protecting shared infrastructure from abusive bots, noisy tenants, and accidental retry floods.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'rate-limiter',
    tags: ['Token Bucket', 'Leaky Bucket', 'Fixed Window', 'Sliding Window', 'HTTP 429'],
    mentalModel:
      'Rate limiting turns unbounded traffic spikes into predictable shapes: Token Bucket allows controlled bursts; Leaky Bucket smooths output into a metronome.',
    keyTakeaways: [
      'Token Bucket refills tokens at a steady rate up to a burst capacity—ideal for user-facing APIs.',
      'Fixed Window Counters suffer a 2x boundary spike bug at the edge between two consecutive windows.',
      'Sliding Window Counter estimates weighted overlap across adjacent windows with O(1) memory per key.',
    ],
    experiments: [
      {
        id: 'exp-rl-1',
        title: 'Trigger the Fixed Window 2x Boundary Bug',
        instruction: 'Select "Fixed Window", click "Send Burst (8)", wait for the window bar to flip, and immediately click "Send Burst (8)" again.',
        observation: '16 requests pass inside ~1 second despite a 8-req/5s limit—the classic boundary exploit.',
      },
      {
        id: 'exp-rl-2',
        title: 'Verify Sliding Window Protection',
        instruction: 'Switch to "Sliding Window" and repeat the exact boundary burst.',
        observation: 'Weighted previous-window count blocks the second burst cleanly with HTTP 429.',
      },
      {
        id: 'exp-rl-3',
        title: 'Compare Token Bucket vs. Leaky Bucket',
        instruction: 'Click "Send Burst (8)" on Token Bucket, then switch to Leaky Bucket and observe queue drain.',
        observation: 'Token Bucket admits the burst immediately if tokens are saved; Leaky Bucket meters outflow steadily.',
      },
    ],
    sections: [
      {
        id: 'four-algorithms',
        title: 'Comparing the 4 Classic Rate-Limiting Algorithms',
        paragraphs: [
          'Token Bucket maintains a counter of tokens (up to bucket capacity) refilled at rate R/sec. Every request consumes 1 token. If tokens >= 1, it passes immediately—allowing short legitimate bursts while enforcing long-term average rate R.',
          'Leaky Bucket acts as a bounded FIFO queue drained at a constant rate. Bursts fill the queue and overflow drops with 429, guaranteeing downstream databases never see spiky arrival rates.',
          'Fixed Window Counter increments a Redis counter keyed by `user:minute`. It is trivial (`INCR` + `EXPIRE`), but allows 2x the limit across a minute boundary. Sliding Window Counter blends the previous window’s count linearly by overlap percentage to stop boundary bursts in O(1) space.',
        ],
        callout: {
          kind: 'formula',
          title: 'Sliding Window Counter Formula',
          body: 'count = prevWindowCount * (1 - elapsedInWindow / windowSize) + currWindowCount',
        },
      },
      {
        id: 'distributed-redis',
        title: 'Distributed Enforcement & Backpressure Headers',
        paragraphs: [
          'In a fleet of 50 API gateways, local in-memory counters let each user hit 50x the limit. Store counters centrally in Redis using atomic Lua scripts to avoid read-modify-write race conditions.',
          'Always return HTTP 429 Too Many Requests with X-RateLimit-Remaining and Retry-After headers so well-behaved SDKs back off instead of hammering harder.',
        ],
      },
    ],
    codeBlueprint: {
      title: 'Atomic Redis Lua Token Bucket Limiter',
      language: 'lua',
      caption: 'Executes check, refill, and decrement in a single atomic Redis round-trip with zero race conditions across API gateways.',
      code: `-- KEYS[1] = "rl:user:42", ARGV = {capacity, refill_rate_per_sec, now_sec}
local bucket = redis.call("HMGET", KEYS[1], "tokens", "ts")
local tokens = tonumber(bucket[1]) or tonumber(ARGV[1])
local last_ts = tonumber(bucket[2]) or tonumber(ARGV[3])

local delta = math.max(0, tonumber(ARGV[3]) - last_ts)
tokens = math.min(tonumber(ARGV[1]), tokens + delta * tonumber(ARGV[2]))

if tokens < 1 then return {0, tokens} end
tokens = tokens - 1
redis.call("HMSET", KEYS[1], "tokens", tokens, "ts", ARGV[3])
redis.call("EXPIRE", KEYS[1], 60)
return {1, tokens}`,
    },
    tradeOffs: [
      {
        approach: 'Token Bucket',
        pros: 'Permits natural short bursts, tiny memory footprint (2 numbers/key).',
        cons: 'Downstream still receives bursts up to bucket capacity.',
        bestFor: 'Public REST/GraphQL APIs (Stripe, GitHub, AWS API Gateway).',
      },
      {
        approach: 'Leaky Bucket',
        pros: 'Smooths bursty ingress into constant downstream outflow rate.',
        cons: 'Adds queuing latency; old queued items can starve fresh requests.',
        bestFor: 'Protecting fragile legacy databases or payment processors.',
      },
      {
        approach: 'Sliding Window Counter',
        pros: 'Eliminates Fixed Window 2x boundary spikes using only 2 Redis keys.',
        cons: 'Approximation assumes even distribution in previous window.',
        bestFor: 'Distributed high-scale per-tenant quotas.',
      },
    ],
    productionCases: [
      {
        company: 'Stripe',
        system: '4-Tier Rate Limiters',
        detail: 'Combines concurrent request limiters, Token Bucket rate limiters, and fleet load shedding in Redis to isolate noisy merchants.',
      },
      {
        company: 'Cloudflare',
        system: 'Sliding Window Edge Counters',
        detail: 'Tracks per-IP and per-rule sliding window counters across edge nodes with eventual gossip synchronization.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the signature flaw of the Fixed Window Counter algorithm?',
        options: [
          'It requires O(N) memory per request timestamp',
          'A client can send 2x the allowed limit straddling a window boundary',
          'It cannot return HTTP 429',
          'It blocks all traffic during refill',
        ],
        correctIndex: 1,
        explanation: 'Sending max requests at 00:59 and max again at 01:00 doubles the effective rate within a 2-second span.',
      },
      {
        id: 'q2',
        prompt: 'Why should distributed Redis rate limiting use Lua scripts (or Redis Functions)?',
        options: [
          'Lua encrypts TCP payloads automatically',
          'To execute check-and-decrement atomically without race conditions between multiple API gateways',
          'Because Redis does not support integers',
          'To bypass TTL expiration',
        ],
        correctIndex: 1,
        explanation: 'Separate GET and SET calls from concurrent gateways race and over-admit traffic; Lua executes atomically on Redis’s single thread.',
      },
      {
        id: 'q3',
        prompt: 'Which algorithm guarantees a smooth, steady outflow rate to a fragile downstream service?',
        options: ['Fixed Window', 'Leaky Bucket', 'IP Hash', 'Random Drop'],
        correctIndex: 1,
        explanation: 'Leaky Bucket drains a bounded queue at a fixed rate regardless of how bursty incoming arrivals are.',
      },
    ],
  },
  {
    id: 'sd-07',
    slug: 'api-gateways-circuit-breakers',
    moduleId: 'traffic',
    order: 7,
    title: 'API Gateways, Circuit Breakers & Retry Storms',
    subtitle: 'Preventing one slow dependency from cascading into a full-fleet outage via timeouts, jitter, and circuit breaking.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'circuit-breaker',
    tags: ['Circuit Breaker', 'Exponential Backoff', 'Jitter', 'API Gateway', 'Bulkhead'],
    mentalModel:
      'A Circuit Breaker fails fast in 1ms instead of hanging 30s on a dying dependency—saving caller thread pools and giving the downstream service breathing room to recover.',
    keyTakeaways: [
      'Circuit Breakers transition through Closed → Open (fail fast) → Half-Open (canary probe) states.',
      'Naive immediate retries multiply traffic during partial outages, turning a blip into a Retry Storm.',
      'Always pair bounded retries with Exponential Backoff + Full Jitter and strict per-hop timeouts.',
    ],
    experiments: [
      {
        id: 'exp-cb-1',
        title: 'Trip the Circuit Breaker',
        instruction: 'Raise Downstream Failure Rate to 70% and watch consecutive failures accumulate.',
        observation: 'Once the threshold trips, the breaker enters OPEN state and short-circuits requests immediately with fallback responses.',
      },
      {
        id: 'exp-cb-2',
        title: 'Watch Half-Open Recovery',
        instruction: 'Drop Downstream Failure Rate back to 0% and wait for the cooldown timer.',
        observation: 'The breaker enters HALF-OPEN, lets canary probes succeed, and cleanly closes again.',
      },
      {
        id: 'exp-cb-3',
        title: 'Simulate a Retry Storm vs. Jitter',
        instruction: 'Toggle Retry Mode between "Aggressive Immediate Retry" and "Backoff + Jitter" under 50% faults.',
        observation: 'Immediate retries amplify downstream load 3x–4x; Backoff + Jitter keeps downstream load bounded.',
      },
    ],
    sections: [
      {
        id: 'fsm-states',
        title: 'The Circuit Breaker State Machine',
        paragraphs: [
          'In the Closed state, requests flow normally to the downstream dependency while a sliding window tracks failure and timeout rates. If failures cross a threshold (e.g., >50% over 10 requests), the breaker trips to Open.',
          'While Open, every incoming call fails instantaneously (or serves a cached/degraded fallback) without touching the network—preserving caller threads and letting the struggling database recover. After a cooldown period, it moves to Half-Open and permits a few probe calls: if they succeed, it resets to Closed; if they fail, it re-opens.',
        ],
      },
      {
        id: 'retry-storms-bulkheads',
        title: 'Avoiding Retry Storms & Using Bulkheads',
        paragraphs: [
          'If 10,000 clients fail at t=0 and all retry at t=1s, t=2s, t=4s, synchronized spikes crush the recovering server. Adding random Jitter spreads retry attempts smoothly over time.',
          'Pair Circuit Breakers with Bulkheads: isolate connection/thread pools per downstream dependency so slowness in Recommendations never starves Checkout.',
        ],
        callout: {
          kind: 'warning',
          title: 'Never Retry Non-Idempotent Writes Blindly',
          body: 'Retrying a POST /charge request after a timeout without an Idempotency-Key can double-charge the user.',
        },
      },
    ],
    tradeOffs: [
      {
        approach: 'Fail-Fast Circuit Breaker + Fallback',
        pros: 'Protects caller thread pools, cuts tail latency during outages, aids recovery.',
        cons: 'Needs careful threshold tuning to avoid false trips on low-QPS endpoints.',
        bestFor: 'Non-critical enrichments (recommendations, avatars, analytics).',
      },
      {
        approach: 'Exponential Backoff + Full Jitter',
        pros: 'Spreads recovery load smoothly and avoids synchronized retry waves.',
        cons: 'Increases end-to-end latency for retried requests; requires idempotency.',
        bestFor: 'Async workers, webhooks, transient network blips.',
      },
    ],
    productionCases: [
      {
        company: 'Netflix',
        system: 'Hystrix / Resilience4j Patterns',
        detail: 'Pioneered thread-pool bulkheads and circuit breakers so if personalized artwork fails, the homepage falls back to static posters seamlessly.',
      },
      {
        company: 'AWS',
        system: 'Full Jitter Backoff',
        detail: 'Published classic benchmarks showing sleep = random(0, min(cap, base * 2^attempt)) dramatically reduces cluster contention over plain exponential backoff.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What happens while a Circuit Breaker is in the OPEN state?',
        options: [
          'Requests wait 60 seconds before failing',
          'Calls fail fast locally (or return fallback) without hitting the downstream service',
          'All traffic is redirected to DNS Root servers',
          'Retries are multiplied by 5x',
        ],
        correctIndex: 1,
        explanation: 'Short-circuiting protects caller resources and gives the overloaded downstream service relief to recover.',
      },
      {
        id: 'q2',
        prompt: 'Why is "Jitter" essential when using exponential backoff?',
        options: [
          'It compresses JSON headers',
          'It randomizes retry delays so thousands of clients do not wake up at the exact same millisecond',
          'It disables TLS verification',
          'It guarantees strong consistency',
        ],
        correctIndex: 1,
        explanation: 'Without jitter, synchronized clients create thundering herd spikes at 1s, 2s, 4s intervals.',
      },
      {
        id: 'q3',
        prompt: 'What is the Half-Open state used for?',
        options: [
          'Encrypting half of the payload',
          'Allowing a small number of probe requests to test whether the downstream service has recovered',
          'Splitting database writes across two regions',
          'Serving stale data forever',
        ],
        correctIndex: 1,
        explanation: 'Half-Open cautiously tests recovery before restoring full traffic in Closed state.',
      },
    ],
  },
];
