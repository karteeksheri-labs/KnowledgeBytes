import type { ConceptLesson } from '@/types/course';

export const module1Lessons: ConceptLesson[] = [
  {
    id: 'sd-01',
    slug: 'latency-throughput-estimation',
    moduleId: 'foundations',
    order: 1,
    title: 'Latency, Throughput & Back-of-the-Envelope Estimation',
    subtitle: 'Order-of-magnitude math and latency budgets that drive architectural choices before writing code.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'estimation',
    tags: ['QPS', 'Latency', 'Capacity Planning', 'p99', 'Little’s Law'],
    beginnerSummary:
      'Before choosing databases or servers, engineers convert daily user counts into requests per second (QPS) and check how fast memory, disks, and networks actually move.',
    mentalModel:
      'Architecture begins with physics and unit conversions: 1M requests/day is ~12 QPS, RAM is 100x faster than SSD, and cross-continent light speed bounds every synchronous call.',
    everydayAnalogy: {
      title: 'Coffee Shop Window vs. Cross-Town Courier',
      story:
        'Latency is how long one coffee takes to hand over; throughput is how many cups the whole espresso bar ships per minute. Grabbing pre-brewed cold brew from the counter (RAM) takes seconds, whereas driving across town to roast beans (cross-ocean DB call) stalls the entire line.',
      mapping: [
        { realWorld: 'Time to hand 1 customer their cup', concept: 'Latency (ms)' },
        { realWorld: 'Total cups served per minute', concept: 'Throughput (QPS)' },
        { realWorld: 'Pre-poured pitcher on the counter', concept: 'In-Memory Cache (RAM)' },
        { realWorld: 'Slowest 1 in 100 rush-hour orders', concept: 'p99 Tail Latency' },
      ],
    },
    predictPrompt: {
      question:
        'A web page triggers 20 independent microservice RPCs in parallel. Each individual RPC succeeds quickly 99% of the time (p99 = 500ms). Roughly how often will the page wait on at least one 500ms slow call?',
      options: ['1% of page loads', '~18% of page loads', '20% of page loads exactly'],
      correctIndex: 1,
      reveal: '1 - 0.99^20 ≈ 18.2%! Parallel fan-out amplifies rare p99 tail latency into an everyday user problem.',
    },
    architectureProfile: {
      readLatency: '0.1 ms (RAM) – 150 ms (WAN)',
      writeLatency: '0.5 ms (WAL) – 15 ms (Sync)',
      throughputCeiling: '10K–100K QPS / node',
      stateFootprint: '~86,400 sec/day baseline',
      blastRadius: 'Underestimating 3x peak bursts or 50% cache drops causes cascading origin DB saturation.',
      scaleBenchmark: '100M req/day ≈ 1,157 avg QPS · 3,500 peak QPS',
    },
    glossary: {
      'QPS (Queries Per Second)': 'Rate of incoming requests processed per second; daily requests / 86,400.',
      'p99 Tail Latency': 'The latency threshold faster than 99% of requests and slower than the worst 1%.',
      'Little’s Law': 'L = λ × W: average concurrent requests equals arrival rate multiplied by response latency.',
      'Hedged Request': 'Sending a duplicate backup RPC if the first call exceeds p95 delay to shave tail latency.',
    },
    feynmanPrompt:
      'Explain why designing for average QPS and average latency fails during peak hours and multi-service fan-out.',
    keyTakeaways: [
      '86,400 seconds/day (~10^5) makes QPS estimation fast mental math: 100M req/day ≈ 1,157 avg QPS.',
      'Design for Peak QPS (typically 2x–3x average) and p99 tail latency, not comfortable averages.',
      'Caching reduces origin database QPS dramatically: jumping from 0% to 90% hit rate cuts origin reads 10x.',
    ],
    experiments: [
      {
        id: 'exp-est-1',
        title: 'Observe the 90% Cache Cliff',
        instruction: 'Select the "Social Feed" preset and slide Cache Hit Rate from 90% down to 50%.',
        observation: 'Origin QPS jumps 5x immediately even though total user traffic stayed identical.',
      },
      {
        id: 'exp-est-2',
        title: 'Write-Heavy Storage Explosion',
        instruction: 'Increase Payload Size to 64 KB and drop Read Ratio to 30% (write-heavy).',
        observation: 'Notice how Daily Storage & 5-year retention scale into Petabytes while egress spikes.',
      },
      {
        id: 'exp-est-3',
        title: 'Cross-Region Tax',
        instruction: 'Compare the latency waterfall bars between L1 Cache, Redis RAM, NVMe SSD, and Cross-Ocean RTT.',
        observation: 'One uncached cross-continental DB round-trip (~150ms) dwarfs 1,000,000 RAM reads.',
      },
    ],
    sections: [
      {
        id: 'latency-vs-throughput',
        title: 'Latency vs. Throughput (And Why Averages Lie)',
        paragraphs: [
          'Latency is the time it takes a single request to travel end-to-end and receive a response. Throughput is how many requests the system processes per unit time (QPS or MB/s). Adding more servers raises throughput horizontally, but cannot reduce the speed-of-light latency of a single sequential call.',
          'User experience is governed by tail latency—p95 and p99—rather than the mean. If a web page fans out to 20 microservice calls in parallel and each has a 1% chance of taking 500ms, the probability that the page waits for at least one slow call is 1 - 0.99^20 ≈ 18.2%.',
        ],
        callout: {
          kind: 'formula',
          title: 'Quick Reference Numbers Every Engineer Needs',
          body: '1 day = 86,400s (~10^5s) · L1 cache ≈ 1ns · RAM ≈ 100ns · NVMe SSD ≈ 100µs · Same-AZ RPC ≈ 0.5ms · Cross-US RTT ≈ 70ms · Cross-Ocean RTT ≈ 150ms',
        },
      },
      {
        id: 'estimation-playbook',
        title: 'The 4-Step Capacity Estimation Playbook',
        paragraphs: [
          'Start with Daily Active Users (DAU) and average actions per user. Convert daily total into Average QPS (divide by 86,400) and multiply by a peak factor (2.5x–3x for diurnal spikes).',
          'Next, split Read QPS vs. Write QPS. Multiply Read QPS by (1 - cacheHitRate) to find true Origin Database QPS. Finally, multiply Daily Writes by payload size to forecast storage growth and bandwidth.',
        ],
        bullets: [
          'Throughput bottleneck? Scale horizontally or add read replicas.',
          'Latency bottleneck? Move data closer (CDN/cache), batch calls, or make work async.',
          'Storage bottleneck? Compress payloads, tier cold data to object storage, or shard.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Back-of-the-Envelope Capacity Estimator',
        language: 'TypeScript',
        caption: 'Convert DAU, read/write split, and cache hit ratio into peak origin QPS and 5-year storage.',
        code: `export function estimateCapacity(dau: number, reqPerUser: number, cacheHit: number, kbPerWrite: number) {
  const dailyReqs = dau * reqPerUser;
  const avgQps = dailyReqs / 86_400;
  const peakQps = avgQps * 3;
  const originReadQps = peakQps * 0.8 * (1 - cacheHit);
  const writeQps = peakQps * 0.2;
  const fiveYearTb = (dailyReqs * 0.2 * kbPerWrite * 365 * 5) / 1e9;
  return { avgQps, peakQps, originQps: originReadQps + writeQps, fiveYearTb };
}`,
      },
      {
        title: 'Hedged Parallel RPC Helper',
        language: 'Go',
        caption: 'Fire a hedged backup request after p95 delay to prevent one slow node from hurting user p99.',
        code: `func hedgedGet(ctx context.Context, primary, backup func(context.Context) (string, error)) (string, error) {
    ch := make(chan string, 2)
    go func() { if v, err := primary(ctx); err == nil { ch <- v } }()
    select {
    case v := <-ch:
        return v, nil
    case <-time.After(15 * time.Millisecond): // p95 threshold
        go func() { if v, err := backup(ctx); err == nil { ch <- v } }()
        return <-ch, nil
    }
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Conservative Over-Provisioning',
        pros: 'Handles sudden 5x viral spikes without paging on-call.',
        cons: 'Higher idle cloud spend on compute and memory.',
        bestFor: 'Checkout flows, auth gateways, and launch events.',
      },
      {
        approach: 'Elastic Auto-Scaling (Tight Margins)',
        pros: 'Minimizes cloud cost during off-peak trough hours.',
        cons: 'Cold-start lag (30s–180s) can cause cascading timeouts on sharp spikes.',
        bestFor: 'Predictable diurnal traffic and batch worker pools.',
      },
    ],
    productionCases: [
      {
        company: 'Google (Jeff Dean)',
        system: 'Tail at Scale',
        detail: 'Uses hedged requests—sending a backup RPC after p95 delay—to cut p99.9 tail latency by over 50% at minimal extra cost.',
      },
      {
        company: 'Discord',
        system: 'Read-State & Message Estimation',
        detail: 'Models per-guild fan-out budgets explicitly in Go/Elixir so hot servers do not saturate gateway bandwidth.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'An app serves 86.4M requests per day with a 3x peak-to-average ratio and an 80% cache hit rate. Roughly what is Peak Origin QPS?',
        options: ['1,000 QPS', '600 QPS', '3,000 QPS', '200 QPS'],
        correctIndex: 1,
        explanation: 'Avg QPS = 86.4M / 86,400 = 1,000 QPS. Peak QPS = 3,000 QPS. With 80% served from cache, 20% hits origin: 3,000 * 0.20 = 600 QPS.',
      },
      {
        id: 'q2',
        prompt: 'Why does a page making 30 parallel backend calls suffer heavily from p99 latency?',
        options: [
          'Tail latencies sum linearly across parallel calls',
          'The page waits for the slowest of the 30 calls, multiplying tail probability (~26%)',
          'Parallel calls force TCP to downgrade to HTTP/1.1',
          'p99 only applies to disk writes, not reads',
        ],
        correctIndex: 1,
        explanation: '1 - 0.99^30 ≈ 26%. Even if 99% of individual RPCs are fast, fanning out across 30 calls makes hitting at least one slow call very likely.',
      },
      {
        id: 'q3',
        prompt: 'Which operation takes roughly 1,000x longer than an in-memory Redis lookup in the same AZ (~0.5ms)?',
        options: [
          'L1 CPU cache reference',
          'NVMe SSD sequential read',
          'Cross-continent HTTPS round-trip + TLS (~150–300ms)',
          'Mutex lock acquire/release',
        ],
        correctIndex: 2,
        explanation: 'A same-AZ Redis call is ~0.5ms; a cross-ocean round-trip with TLS handshake takes ~150–450ms (roughly 300x–900x slower).',
      },
    ],
  },
  {
    id: 'sd-02',
    slug: 'vertical-horizontal-scaling',
    moduleId: 'foundations',
    order: 2,
    title: 'Vertical vs. Horizontal Scaling & Stateless Design',
    subtitle: 'Why single beefy machines hit physical walls and how statelessness unlocks infinite horizontal scale.',
    difficulty: 'Foundational',
    estimatedMinutes: 9,
    simulatorId: 'scaling',
    tags: ['Vertical Scaling', 'Horizontal Scaling', 'Stateless', 'Session Store', 'SPOF'],
    beginnerSummary:
      'Vertical scaling buys one giant machine; horizontal scaling runs a fleet of smaller identical servers that share user state in an external store like Redis.',
    mentalModel:
      'Vertical scaling buys a bigger engine; horizontal scaling hitches more identical engines in parallel—which only works if none of them hoard local state.',
    everydayAnalogy: {
      title: 'One Giant Chef vs. A Line of Line-Cooks With a Shared Ticket Rail',
      story:
        'A single superstar chef (vertical) works fast without talking to anyone, until orders exceed two hands or the chef gets sick. Hiring ten cooks (horizontal) works only if orders live on a shared ticket rail (Redis) instead of inside one cook’s pocket.',
      mapping: [
        { realWorld: 'Hiring one faster chef', concept: 'Vertical Scaling (Scale Up)' },
        { realWorld: 'Adding 10 identical line cooks', concept: 'Horizontal Scaling (Scale Out)' },
        { realWorld: 'Keeping receipts in a personal pocket', concept: 'Stateful Local RAM Session' },
        { realWorld: 'Shared kitchen ticket rail', concept: 'External Redis Session Store' },
      ],
    },
    predictPrompt: {
      question:
        'You scale a login-protected Node/Python API from 1 server to 4 servers behind a Round-Robin Load Balancer, but keep sessions in process memory. What happens when a user logs in and clicks Profile?',
      options: [
        'Everything speeds up 4x automatically',
        '~75% of follow-up requests hit a different server that has never heard of them (401 errors)',
        'The Load Balancer copies RAM between servers automatically',
      ],
      correctIndex: 1,
      reveal: 'Three out of four servers lack that user’s in-memory session! Stateless app tiers must externalize state to Redis or signed tokens.',
    },
    architectureProfile: {
      readLatency: '0.2 ms (local) · 1 ms (Redis)',
      writeLatency: '1–3 ms (shared session)',
      throughputCeiling: 'Linear with stateless replicas',
      stateFootprint: '0 bytes local / ~1 KB per session in Redis',
      blastRadius: 'Vertical SPOF causes 100% outage; stateless fleet loses at most in-flight requests on 1 node.',
      scaleBenchmark: '100 stateless pods × 2K QPS = 200K QPS',
    },
    glossary: {
      'Vertical Scaling': 'Adding CPU, RAM, or faster NVMe to a single server instance (scale up).',
      'Horizontal Scaling': 'Adding more parallel server instances behind a Load Balancer (scale out).',
      'Stateless Service': 'A service that retains no user/session state across requests in local RAM or disk.',
      'SPOF (Single Point of Failure)': 'Any component whose failure takes down the entire system.',
    },
    feynmanPrompt:
      'Why does storing login sessions in local server RAM break horizontal scaling, and how does Redis or JWT solve it?',
    keyTakeaways: [
      'Vertical scaling (scale up) is simple and avoids distributed locks, but hits hardware ceilings and creates a Single Point of Failure (SPOF).',
      'Horizontal scaling (scale out) provides redundancy and linear capacity, provided app servers remain stateless.',
      'Externalize user sessions and ephemeral state into Redis or signed JWTs so any server can handle any request.',
    ],
    experiments: [
      {
        id: 'exp-scale-1',
        title: 'Hit the Vertical Ceiling',
        instruction: 'Switch to Vertical mode and push incoming traffic past 6,000 RPS.',
        observation: 'CPU hits 100%, requests queue up, latency spikes vertically, and a single crash causes 100% downtime.',
      },
      {
        id: 'exp-scale-2',
        title: 'The Stateful Round-Robin Bug',
        instruction: 'Switch to Horizontal mode with "Local In-Memory Sessions" enabled and send traffic.',
        observation: 'Users logged into Server A get routed to Server B and suffer random 401 session misses.',
      },
      {
        id: 'exp-scale-3',
        title: 'Externalize State & Survive Node Loss',
        instruction: 'Enable "Shared Redis Session Store", add nodes to 4 replicas, then kill one server.',
        observation: 'Traffic shifts seamlessly to remaining nodes with zero lost sessions.',
      },
    ],
    sections: [
      {
        id: 'scale-up-vs-out',
        title: 'Scaling Up vs. Scaling Out',
        paragraphs: [
          'Vertical scaling means upgrading CPU, RAM, or NVMe on a single machine. Zero code changes are needed, inter-thread communication stays in RAM, and transactions stay ACID without distributed coordination. Yet cost grows super-linearly for top-tier hardware, upgrades require downtime, and one bad kernel panic takes down everything.',
          'Horizontal scaling runs many commodity instances behind a Load Balancer. When traffic doubles, you add instances; when one dies, health checks route traffic around it automatically.',
        ],
      },
      {
        id: 'stateless-rule',
        title: 'The Golden Rule: Keep App Tiers Stateless',
        paragraphs: [
          'If an application node stores user login sessions, shopping carts, or uploaded files on local disk/RAM, subsequent requests from the same user fail unless pinned via sticky sessions—which breaks even load balancing and loses data whenever a node scales down.',
          'Push state down to specialized stores: Redis for sessions, PostgreSQL/DynamoDB for durable records, and S3/Object Storage for blobs.',
        ],
        callout: {
          kind: 'insight',
          title: 'Sticky Sessions Are a Crutch, Not a Cure',
          body: 'Using LB sticky sessions temporarily hides local state bugs, but rolling deploys and node crashes still wipe those users’ sessions.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Stateless Externalized Redis Session Middleware',
        language: 'TypeScript',
        caption: 'Any horizontal replica validates the session cookie against a shared Redis store.',
        code: `export async function authMiddleware(req: Request, redis: RedisClient) {
  const sid = req.headers.get("cookie")?.match(/sid=([^;]+)/)?.[1];
  if (!sid) throw new Error("401 Unauthorized");
  const sessionJson = await redis.get(\`sess:\${sid}\`);
  if (!sessionJson) throw new Error("401 Session Expired");
  return JSON.parse(sessionJson) as { userId: string; role: string };
}`,
      },
      {
        title: 'Graceful Pod Drain on SIGTERM',
        language: 'Go',
        caption: 'Stateless replicas drain in-flight HTTP calls cleanly during rolling deploys or scale-in.',
        code: `stop := make(chan os.Signal, 1)
signal.Notify(stop, syscall.SIGTERM, syscall.SIGINT)
<-stop
ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
defer cancel()
_ = httpServer.Shutdown(ctx) // LB shifts traffic away while active requests finish`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Vertical Scaling (Scale Up)',
        pros: 'Zero distributed complexity, lowest intra-process latency, simple ops.',
        cons: 'Hard hardware ceiling, single point of failure, maintenance downtime.',
        bestFor: 'Early-stage startups, primary OLTP databases, in-memory analytics.',
      },
      {
        approach: 'Horizontal Scaling (Stateless Fleet)',
        pros: 'High availability, elastic auto-scaling, rolling zero-downtime deploys.',
        cons: 'Requires load balancer, externalized state store, and network hops.',
        bestFor: 'Web/API tiers, microservices, worker pools, read replicas.',
      },
    ],
    productionCases: [
      {
        company: 'Stack Overflow',
        system: 'Scale-Up Champions',
        detail: 'Famously served hundreds of millions of monthly pageviews on just a handful of massive bare-metal SQL & IIS machines before adding horizontal tiers.',
      },
      {
        company: 'Netflix',
        system: 'Stateless Microservices on AWS',
        detail: 'Runs tens of thousands of stateless EC2/container instances tested continuously by Chaos Monkey terminating random nodes.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What breaks first when you horizontally scale an app that stores login sessions in process memory?',
        options: [
          'DNS stops resolving the domain',
          'Round-robin load balancing sends authenticated users to nodes that lack their session',
          'TCP ports run out on port 443',
          'Redis runs out of disk space',
        ],
        correctIndex: 1,
        explanation: 'Because each instance has its own isolated RAM, requests routed to another instance appear unauthenticated unless state is shared externally.',
      },
      {
        id: 'q2',
        prompt: 'Which component is typically scaled vertically the longest before sharding?',
        options: [
          'Static image servers',
          'Stateless REST API workers',
          'Primary relational OLTP database',
          'CDN edge nodes',
        ],
        correctIndex: 2,
        explanation: 'Sharding a relational database introduces cross-shard joins and distributed transactions, so teams usually scale the primary DB vertically + add read replicas first.',
      },
      {
        id: 'q3',
        prompt: 'What is the cleanest way to make an API tier stateless for horizontal scaling?',
        options: [
          'Store sessions in local /tmp files',
          'Externalize session state to Redis or use signed stateless tokens (JWT)',
          'Use a single huge VM instead',
          'Disable HTTPS keep-alive',
        ],
        correctIndex: 1,
        explanation: 'Both a shared Redis session store and cryptographically signed tokens let any backend instance verify requests independently.',
      },
    ],
  },
  {
    id: 'sd-03',
    slug: 'dns-anycast-routing',
    moduleId: 'foundations',
    order: 3,
    title: 'DNS, Anycast & Global Request Routing',
    subtitle: 'How a human hostname becomes a packet arriving at the nearest healthy datacenter in milliseconds.',
    difficulty: 'Foundational',
    estimatedMinutes: 9,
    simulatorId: 'dns-routing',
    tags: ['DNS', 'TTL', 'GeoDNS', 'Anycast', 'BGP', 'Failover'],
    beginnerSummary:
      'DNS translates readable domain names like api.app.com into server IPs and caches the answer for a TTL duration; Anycast lets dozens of global datacenters share one IP so routers pick the closest path.',
    mentalModel:
      'DNS is the internet’s distributed, TTL-cached phonebook; Anycast lets multiple datacenters share the exact same IP so BGP physics routes users to the closest one.',
    everydayAnalogy: {
      title: 'Cached Phonebook vs. Global 911 Emergency Number',
      story:
        'GeoDNS is like calling directory assistance (DNS) to get the local pizza shop’s phone number and writing it on a sticky note (TTL cache)—if that shop closes, your sticky note keeps dialing a dead line until it expires. Anycast is like dialing 911: everyone calls the exact same number, and the phone network automatically routes you to the closest open dispatch center.',
      mapping: [
        { realWorld: 'Sticky note valid for 5 minutes', concept: 'DNS TTL Cache' },
        { realWorld: 'Directory assistance giving local IP', concept: 'GeoDNS Routing' },
        { realWorld: 'One universal 911 number routed locally', concept: 'BGP Anycast IP' },
        { realWorld: 'Postal carrier switching closed roads', concept: 'BGP Route Convergence' },
      ],
    },
    predictPrompt: {
      question:
        'You set your DNS A-record TTL to 300 seconds, and your EU datacenter goes dark. After updating DNS to point EU users to US-East, how soon do all users stop hitting the dead EU IP?',
      options: [
        'Immediately in <1 second',
        'Up to 300+ seconds (some ISP resolvers even clamp TTLs higher)',
        'Only after users reboot their routers',
      ],
      correctIndex: 1,
      reveal: 'Clients and ISP recursive resolvers cache the old IP for up to the full TTL—making pure DNS slow for emergency failover.',
    },
    architectureProfile: {
      readLatency: '2 ms (cached) · 35–90 ms (cold)',
      writeLatency: '30–300s propagation (GeoDNS)',
      throughputCeiling: '10M+ RPS at Anycast Edge',
      stateFootprint: 'Tiny DNS zone records',
      blastRadius: 'DNS misconfiguration or expired zone kills 100% of external discovery globally.',
      scaleBenchmark: 'Cloudflare 1.1.1.1: 300+ Anycast cities',
    },
    glossary: {
      'Recursive Resolver': 'DNS server (ISP, 1.1.1.1, 8.8.8.8) that walks Root → TLD → Authoritative on a cache miss.',
      'TTL (Time-To-Live)': 'Seconds a DNS record may be cached before querying the authoritative nameserver again.',
      'GeoDNS': 'Returning different IP addresses per DNS query based on the requester’s geographic region.',
      'BGP Anycast': 'Announcing the identical IP prefix from multiple global PoPs so Internet routers pick the nearest one.',
    },
    feynmanPrompt:
      'Contrast how GeoDNS and BGP Anycast route a Tokyo user to a nearby server and survive a regional outage.',
    keyTakeaways: [
      'A cold DNS lookup traverses Stub → Recursive Resolver → Root → TLD → Authoritative Name Server.',
      'TTL trades lookup latency/load against failover speed: long TTLs cache aggressively but delay emergency IP swaps.',
      'Anycast announces one IP from dozens of global PoPs via BGP, delivering instant network-layer proximity and DDoS absorption.',
    ],
    experiments: [
      {
        id: 'exp-dns-1',
        title: 'Trace a Cold Hierarchical Lookup',
        instruction: 'Clear DNS cache and click "Resolve api.kb.dev" from Tokyo.',
        observation: 'Watch the 4-hop chain (Resolver → Root → .dev TLD → Authoritative NS) populate the cache.',
      },
      {
        id: 'exp-dns-2',
        title: 'See TTL Caching in Action',
        instruction: 'Click "Resolve" a second time before the TTL countdown hits zero.',
        observation: 'The recursive resolver answers in ~2ms from cache without touching Root or Authoritative servers.',
      },
      {
        id: 'exp-dns-3',
        title: 'Compare GeoDNS Failover vs. Anycast',
        instruction: 'Set TTL to 300s, fail the EU-West datacenter, then compare GeoDNS (stale cache) vs Anycast BGP reroute.',
        observation: 'Clients with cached GeoDNS records keep hitting the dead IP until TTL expires, while Anycast shifts traffic in seconds.',
      },
    ],
    sections: [
      {
        id: 'dns-hierarchy',
        title: 'How Recursive DNS Resolution Works',
        paragraphs: [
          'When your browser requests api.kb.dev, it first checks its local OS/browser cache, then asks a Recursive Resolver (ISP, 1.1.1.1, or 8.8.8.8). On a cache miss, the resolver walks the tree: Root servers point to .dev TLD servers, which point to kb.dev’s Authoritative Name Server, which returns the A/AAAA IP record.',
          'Every record carries a Time-To-Live (TTL) in seconds. Higher TTLs (e.g., 3600s) reduce authoritative DNS cost and user latency, while low TTLs (30s–60s) enable faster DNS-based failover.',
        ],
      },
      {
        id: 'geodns-vs-anycast',
        title: 'GeoDNS vs. BGP Anycast',
        paragraphs: [
          'GeoDNS inspects the resolver’s IP location and returns different A records per region (e.g., Tokyo users get ap-northeast-1 IP). It is simple to configure, but if an origin dies, users hold stale IPs until TTL expires—and some ISPs ignore ultra-low TTLs.',
          'Anycast assigns the exact same IP address to edge routers in 50+ cities worldwide using BGP (Border Gateway Protocol). Internet routers automatically forward packets along the shortest AS-path. If one edge PoP fails, BGP withdraws its route and traffic shifts globally in seconds.',
        ],
        callout: {
          kind: 'warning',
          title: 'DNS Is Not Instant Failover',
          body: 'Never rely solely on DNS record updates for sub-second failover. Combine Anycast edges or active health-checked Load Balancers.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Health-Checked Latency GeoDNS Policy (Terraform)',
        language: 'hcl',
        caption: 'Route users to nearest healthy region with 60s TTL and automated health check failover.',
        code: `resource "aws_route53_record" "api_us" {
  zone_id        = aws_route53_zone.main.zone_id
  name           = "api.kb.dev"
  type           = "A"
  ttl            = 60
  set_identifier = "us-east-1"
  latency_routing_policy { region = "us-east-1" }
  health_check_id = aws_route53_health_check.us_east.id
  records        = ["198.51.100.10"]
}`,
      },
      {
        title: 'Recursive DNS Lookup Trace',
        language: 'bash',
        caption: 'Trace the exact Root → TLD → Authoritative delegation chain from any terminal.',
        code: `# Trace full delegation without using ISP cache
dig +trace api.kb.dev A

# Inspect remaining TTL at a specific resolver
dig @1.1.1.1 api.kb.dev +ttlid`,
      },
    ],
    tradeOffs: [
      {
        approach: 'GeoDNS (Latency-Based Records)',
        pros: 'Works with any cloud provider, easy weighted traffic splitting (canary %).',
        cons: 'Stale client/ISP TTL caches slow down failover; EDNS-Client-Subnet not always present.',
        bestFor: 'Multi-region active-active origin routing.',
      },
      {
        approach: 'BGP Anycast',
        pros: 'Sub-second route convergence, absorbs massive DDoS at edges, single IP.',
        cons: 'Requires owning IP blocks/ASN or using edge providers (Cloudflare, AWS Global Accelerator); route flaps can break stateful TCP.',
        bestFor: 'CDNs, DNS resolvers (1.1.1.1), global edge proxies.',
      },
    ],
    productionCases: [
      {
        company: 'Cloudflare',
        system: '1.1.1.1 & Global Anycast Edge',
        detail: 'Announces the same IP prefixes from 300+ cities via BGP Anycast so every user hits the nearest data center automatically.',
      },
      {
        company: 'AWS Route 53',
        system: 'Health-Checked Alias Routing',
        detail: 'Combines latency-based DNS answers with active health checks and 60s TTLs to steer traffic away from unhealthy ALBs.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'In what order does a cold recursive DNS lookup query servers?',
        options: [
          'Authoritative → TLD → Root',
          'Root → TLD → Authoritative',
          'TLD → Root → Authoritative',
          'Browser → Authoritative → Root',
        ],
        correctIndex: 1,
        explanation: 'A recursive resolver starts at the Root nameserver (.), follows the referral to the TLD (.dev), and finally queries the domain’s Authoritative nameserver.',
      },
      {
        id: 'q2',
        prompt: 'Why is reducing DNS TTL to 5 seconds not always sufficient for instant failover?',
        options: [
          'DNS only supports TCP packets',
          'Some ISP resolvers and client runtimes pin or clamp minimum TTLs higher than requested',
          'Anycast disables TTL completely',
          'TLS certificates expire when TTL is below 60s',
        ],
        correctIndex: 1,
        explanation: 'Many downstream resolvers and OS/JVM caches ignore very small TTLs or cache connections beyond DNS expiry.',
      },
      {
        id: 'q3',
        prompt: 'How does BGP Anycast route a user to the closest edge location?',
        options: [
          'By returning a different IP per country in DNS',
          'Multiple global PoPs announce the identical IP prefix via BGP, and routers pick the shortest path',
          'By embedding GPS coordinates in HTTP headers',
          'By running a traceroute on every request',
        ],
        correctIndex: 1,
        explanation: 'Anycast relies on BGP routing announcements from multiple locations sharing one IP address.',
      },
    ],
  },
  {
    id: 'sd-04',
    slug: 'cdns-edge-caching',
    moduleId: 'foundations',
    order: 4,
    title: 'CDNs, Edge Caching & Cache Invalidation',
    subtitle: 'Serving bytes from milliseconds away, shielding origins, and surviving cache invalidation storms.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'cdn-edge',
    tags: ['CDN', 'Edge Cache', 'Origin Shield', 'Cache-Control', 'Thundering Herd'],
    beginnerSummary:
      'A CDN keeps copies of images, videos, and pages in hundreds of neighborhood cities so users download them locally instead of crossing oceans to your main server.',
    mentalModel:
      'A CDN puts miniature read-through caches near users globally; an Origin Shield merges cache misses from 100 edges into 1 origin fetch.',
    everydayAnalogy: {
      title: 'Neighborhood Bookstores With a Regional Warehouse',
      story:
        'Instead of flying to the publisher’s factory (Origin) for every bestseller, local bookstores (Edge PoPs) keep copies on Main Street. If a new book drops and 100 stores run out at once, a Regional Warehouse (Origin Shield) handles one bulk order from the factory instead of 100 trucks crashing the loading dock.',
      mapping: [
        { realWorld: 'Local Main Street bookstore', concept: 'CDN Edge PoP' },
        { realWorld: 'Regional wholesale distributor', concept: 'Origin Shield (L2 Cache)' },
        { realWorld: 'Book publisher factory', concept: 'Origin Server / S3' },
        { realWorld: 'Lending yesterday’s paper while printing today’s', concept: 'stale-while-revalidate' },
      ],
    },
    predictPrompt: {
      question:
        'You click "Purge All Cache" on a CDN with 200 global PoPs right before a major product launch, with Origin Shield OFF. What happens to your origin server?',
      options: [
        'Only 1 PoP fetches the asset and broadcasts it to the other 199',
        'All 200 PoPs suffer simultaneous cache misses and stampede the origin at once',
        'The CDN blocks traffic until the purge settles',
      ],
      correctIndex: 1,
      reveal: 'Without an Origin Shield or request collapsing, every PoP independently fetches misses straight from your origin!',
    },
    architectureProfile: {
      readLatency: '8–18 ms (Edge Hit)',
      writeLatency: '150 ms (Surrogate-Key Purge)',
      throughputCeiling: '100+ Tbps globally',
      stateFootprint: 'SSD/NVMe edge PoP caches',
      blastRadius: 'Misconfigured Vary/Set-Cookie breaks cache hit ratio and floods origin with 100% traffic.',
      scaleBenchmark: '95%+ edge offload · 150ms Fastly purge',
    },
    glossary: {
      'PoP (Point of Presence)': 'Edge datacenter located near end-users that terminates TLS and serves cached responses.',
      'Origin Shield': 'Centralized intermediate caching tier that collapses duplicate misses across global PoPs.',
      'stale-while-revalidate': 'HTTP Cache-Control directive serving an expired copy instantly while refreshing asynchronously.',
      'Surrogate-Key': 'Logical tag attached to cached objects allowing instant grouped invalidation across all PoPs.',
    },
    feynmanPrompt:
      'Explain why Origin Shield + content-hashed URLs together eliminate both cold-miss stampedes and manual cache purges.',
    keyTakeaways: [
      'Pull CDNs fetch from origin on first miss and cache according to Cache-Control headers.',
      'Origin Shield acts as a regional L2 cache between global PoPs and your origin server, preventing N-PoP stampedes.',
      'stale-while-revalidate serves slightly expired content instantly while refreshing asynchronously in the background.',
    ],
    experiments: [
      {
        id: 'exp-cdn-1',
        title: 'Measure Edge Hit Latency Gain',
        instruction: 'Send user requests from Tokyo, London, and NYC with CDN disabled vs. enabled.',
        observation: 'Origin-only requests pay 150ms+ cross-region RTT; edge hits return in ~12ms while Origin RPS drops to near zero.',
      },
      {
        id: 'exp-cdn-2',
        title: 'Trigger a Global Thundering Herd',
        instruction: 'Click "Purge All Edge Cache" with Origin Shield OFF and fire a global burst.',
        observation: 'All regional PoPs miss simultaneously and hammer your origin server at once.',
      },
      {
        id: 'exp-cdn-3',
        title: 'Tame Misses with Origin Shield + SWR',
        instruction: 'Enable Origin Shield + stale-while-revalidate, purge again, and trigger traffic.',
        observation: 'Origin Shield collapses duplicate misses into a single origin fetch, protecting origin CPU.',
      },
    ],
    sections: [
      {
        id: 'pull-vs-push',
        title: 'Pull vs. Push CDNs & Cache-Control',
        paragraphs: [
          'In a Pull CDN (Cloudflare, CloudFront, Fastly), you point DNS at the CDN and upload nothing manually. When a user in Tokyo requests /hero.webp, the Tokyo PoP checks its local SSD/RAM cache. On a miss, it fetches from your origin, streams it to the user, and caches it for max-age seconds.',
          'Push CDNs require you to upload assets directly to edge storage—ideal for huge static video/game patches that are rarely updated and must never miss.',
        ],
        callout: {
          kind: 'formula',
          title: 'Modern Cache-Control Header Pattern',
          body: 'Cache-Control: public, max-age=60, stale-while-revalidate=300  (Serve cached for 60s; for next 300s serve stale instantly while refreshing async)',
        },
      },
      {
        id: 'invalidation-and-shield',
        title: 'Cache Invalidation & Origin Shielding',
        paragraphs: [
          'Two mechanisms keep URLs fresh without blowing away caches: (1) Content-hashed filenames (app.8f3a1c.js) with max-age=31536000, immutable—when code changes, the URL changes; (2) Surrogate-Key / Cache-Tag purges to invalidate specific product pages cleanly.',
          'Adding an Origin Shield (a centralized regional cache layer) ensures that if 200 edge PoPs experience a cold miss on the same viral file, only 1 request reaches your origin database or S3 bucket.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'CDN Edge + Origin Shield Headers',
        language: 'http',
        caption: 'Serve stale responses immediately for 5 minutes while refreshing asynchronously; shield origin with Surrogate-Key.',
        code: `HTTP/1.1 200 OK
Cache-Control: public, max-age=60, stale-while-revalidate=300, stale-if-error=86400
CDN-Cache-Control: max-age=600
Surrogate-Key: catalog-v2 product-4821
ETag: "8f3a1c92e4"`,
      },
      {
        title: 'Targeted Surrogate-Key Purge',
        language: 'TypeScript',
        caption: 'Invalidate only modified catalog items across all global PoPs without purging unrelated assets.',
        code: `export async function purgeProductCache(productId: string, apiToken: string) {
  await fetch("https://api.cdn.example.com/purge", {
    method: "POST",
    headers: { Authorization: \`Bearer \${apiToken}\`, "Content-Type": "application/json" },
    body: JSON.stringify({ tags: [\`product-\${productId}\`] }),
  });
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Immutable Content-Hashed URLs',
        pros: 'Infinite TTL (1 year), zero purge propagation lag, maximum hit rate.',
        cons: 'Only works for versioned assets (JS/CSS/images), not mutable API endpoints.',
        bestFor: 'Frontend bundles, avatars, media uploads.',
      },
      {
        approach: 'Short TTL + stale-while-revalidate',
        pros: 'Fast edge responses even during revalidation; shields origin spikes.',
        cons: 'Users may see briefly stale data during the SWR window.',
        bestFor: 'News homepages, product catalogs, public feeds.',
      },
    ],
    productionCases: [
      {
        company: 'Fastly / NYTimes',
        system: 'Instant Surrogate-Key Purge',
        detail: 'Purges specific breaking-news article caches across global PoPs in ~150ms when editors publish an update.',
      },
      {
        company: 'Netflix',
        system: 'Open Connect Appliances (OCA)',
        detail: 'Places custom video-caching servers directly inside ISP networks so 95%+ of streaming bytes never traverse the public internet backbone.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What problem does an Origin Shield directly solve?',
        options: [
          'Encrypting TLS traffic between browser and edge',
          'Collapsing simultaneous cache misses from dozens of edge PoPs into a single origin request',
          'Generating CSS bundles at build time',
          'Replacing DNS resolution entirely',
        ],
        correctIndex: 1,
        explanation: 'Without an Origin Shield, every edge PoP fetches misses directly from the origin. The shield acts as a shared L2 cache to coalesce those misses.',
      },
      {
        id: 'q2',
        prompt: 'What does Cache-Control: max-age=60, stale-while-revalidate=120 do at t=90s?',
        options: [
          'Blocks the user until the origin responds',
          'Returns HTTP 504 Gateway Timeout',
          'Serves the cached response immediately while asynchronously fetching a fresh copy',
          'Deletes the item from the CDN permanently',
        ],
        correctIndex: 2,
        explanation: 'Between 60s and 180s, the edge serves the stale copy immediately for low latency and refreshes it in the background.',
      },
      {
        id: 'q3',
        prompt: 'What is the safest caching strategy for compiled JS/CSS bundles?',
        options: [
          'max-age=0 on every request',
          'Content-hashed filenames (main.a92b.js) with max-age=31536000, immutable',
          'Purging the whole CDN manually after every deploy',
          'Disabling CDN compression',
        ],
        correctIndex: 1,
        explanation: 'Content hashing gives every version a unique URL, allowing safe year-long caching with zero stale-asset bugs.',
      },
    ],
  },
];
