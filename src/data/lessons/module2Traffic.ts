import type { ConceptLesson } from '@/types/course';

export const module2Lessons: ConceptLesson[] = [
  {
    id: 'sd-19',
    slug: 'api-protocols-rest-graphql-grpc',
    moduleId: 'traffic',
    order: 5,
    title: 'API Protocols: REST, GraphQL, gRPC & Streaming',
    subtitle: 'Choosing wire formats and transport semantics between mobile edge clients and internal service meshes.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'api-protocols',
    tags: ['REST', 'GraphQL', 'gRPC', 'Protobuf', 'HTTP/2', 'SSE'],
    beginnerSummary:
      'REST is great for public web endpoints, GraphQL lets mobile apps ask for exact fields in one trip, and gRPC sends tiny binary packets between internal microservices at lightning speed.',
    mentalModel:
      'Pick REST for cacheable resource URLs, GraphQL as a client-tailored BFF aggregator, gRPC + Protobuf for high-throughput internal RPCs, and SSE/WebSockets for server push.',
    everydayAnalogy: {
      title: 'Fixed Combo Meals vs. Custom Salad Bar vs. Pneumatic Tube',
      story:
        'REST is ordering fixed combo meals (you get fries even if you only wanted a burger, or make 3 trips for burger, drink, and dessert). GraphQL is a custom bowl where you pick exact toppings in one trip. gRPC is a vacuum-sealed pneumatic tube shipping compressed binary capsules between kitchen stations.',
      mapping: [
        { realWorld: 'Ordering 3 separate fixed combo meals', concept: 'REST N+1 Overfetching' },
        { realWorld: 'Exact custom bowl in 1 pickup', concept: 'GraphQL Single-Query BFF' },
        { realWorld: 'Compressed pneumatic kitchen capsule', concept: 'gRPC Protobuf Binary' },
        { realWorld: 'Live ticker board updating itself', concept: 'SSE Server Push' },
      ],
    },
    predictPrompt: {
      question:
        'A mobile screen needs a user’s name plus their 10 latest order titles. A naive REST layout fetches `/user` then 10 `/orders/:id` calls over HTTP/1.1. Why does gRPC or GraphQL dramatically improve 4G mobile load time?',
      options: [
        'Because JSON cannot carry numbers',
        'Eliminating sequential RTT round-trips and trimming unused payload bytes dominates mobile latency',
        'Because GraphQL skips TLS encryption',
      ],
      correctIndex: 1,
      reveal: 'On a 70ms mobile RTT, 5 sequential round-trips burn 350ms on network physics alone before the UI even parses JSON!',
    },
    architectureProfile: {
      readLatency: '1× RTT (GraphQL/gRPC) vs 3–6× RTT (REST N+1)',
      writeLatency: '1× RTT · ~0.3ms Protobuf parse',
      throughputCeiling: '2–5× higher RPS on gRPC vs JSON',
      stateFootprint: 'Stateless HTTP/2 frames (SSE keeps stream)',
      blastRadius: 'Unbounded GraphQL nested queries can DoS resolvers without query depth/cost limits.',
      scaleBenchmark: 'Protobuf trims wire bytes ~60% vs JSON',
    },
    glossary: {
      'Protobuf': 'Language-neutral binary serialization schema using numeric field tags instead of repeated JSON keys.',
      'HTTP/2 Multiplexing': 'Sending many concurrent request/response streams over a single TCP connection without head-of-line blocking at HTTP layer.',
      'Overfetching': 'Returning large JSON payloads containing fields the calling screen never renders.',
      'DataLoader': 'Per-request batching & caching pattern that solves N+1 database queries inside GraphQL resolvers.',
    },
    feynmanPrompt:
      'When would you choose REST vs. GraphQL vs. gRPC in a modern multi-tier backend, and why?',
    keyTakeaways: [
      'REST excels at HTTP caching (CDNs, ETags) and simple public developer APIs.',
      'GraphQL shines as a Backend-for-Frontend (BFF) eliminating mobile overfetching, provided depth/complexity limits and DataLoader batching are enforced.',
      'gRPC leverages HTTP/2 multiplexing + Protobuf binary schemas for fast, strongly typed microservice-to-microservice RPCs.',
    ],
    experiments: [
      {
        id: 'exp-proto-1',
        title: 'Expose REST N+1 Mobile Waterfall',
        instruction: 'Select "REST (HTTP/1.1 JSON)" and slide Nested Cards to 12+ items.',
        observation: 'Sequential round-trips multiply total latency while ~72% of transferred JSON bytes are discarded.',
      },
      {
        id: 'exp-proto-2',
        title: 'Collapse Trips With GraphQL',
        instruction: 'Switch preset to "GraphQL".',
        observation: 'Round trips drop to 1 RTT and Overfetch Waste falls to 0% via exact field selection.',
      },
      {
        id: 'exp-proto-3',
        title: 'Compress Wire Bytes With gRPC',
        instruction: 'Switch preset to "gRPC (Protobuf)".',
        observation: 'Binary Protobuf over HTTP/2 cuts wire payload by >60% and slashes serialization CPU.',
      },
    ],
    sections: [
      {
        id: 'protocol-tradeoffs',
        title: 'REST vs. GraphQL vs. gRPC',
        paragraphs: [
          'REST maps resources to HTTP verbs (`GET /orders/42`) and pairs naturally with CDN caching via URLs and `ETag`s. Its weakness shows up on mobile screens aggregating 5 different resources—either forcing multiple round-trips or bloated custom endpoints.',
          'GraphQL exposes a typed schema so clients ask for exact nested fields in one POST request. However, without `DataLoader` batching, nested resolvers trigger N+1 SQL queries, and arbitrary query depth requires cost-based rate limiting.',
          'gRPC replaces verbose text JSON with compact Protobuf binary frames over persistent multiplexed HTTP/2 connections—ideal for internal service meshes and bidirectional streaming, though browsers need gRPC-Web proxies.',
        ],
        callout: {
          kind: 'insight',
          title: 'The Modern Production Combo',
          body: 'Use REST or GraphQL at the public edge/BFF for clients, and gRPC + Protobuf inside the datacenter between microservices.',
        },
      },
      {
        id: 'schema-evolution-and-safety',
        title: 'Schema Evolution, Field Tags & GraphQL Cost Guardrails',
        paragraphs: [
          'In gRPC/Protobuf, every field carries a numeric tag (`= 1`, `= 2`) on the wire instead of JSON key strings. Never reuse a deleted field number (mark it `reserved 4;`)—otherwise older clients misread newly added fields of a different type.',
          'For public GraphQL endpoints, defend against maliciously deep queries (`user.friends.friends...`) by pairing **Persisted Queries** (clients send a pre-registered SHA-256 query ID so CDNs can even cache GET requests) with explicit **query depth & complexity budgets**.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Internal Microservice Contract (Protobuf)',
        language: 'protobuf',
        caption: 'Strongly typed binary schema compiled into Go, Rust, Python, and TypeScript clients.',
        code: `syntax = "proto3";
package feed.v1;

service FeedService {
  rpc GetTimeline (TimelineRequest) returns (TimelineResponse);
}
message TimelineRequest {
  string user_id = 1;
  int32 limit = 2;
}
message TimelineResponse {
  repeated string post_ids = 1;
  string next_cursor = 2;
}`,
      },
      {
        title: 'GraphQL N+1 Fix With DataLoader',
        language: 'TypeScript',
        caption: 'Coalesces 50 per-item author lookups within one event-loop tick into a single SQL IN query.',
        code: `const authorLoader = new DataLoader<string, User>(async (userIds) => {
  const rows = await db.users.findMany({ where: { id: { in: [...userIds] } } });
  const byId = new Map(rows.map((u) => [u.id, u]));
  return userIds.map((id) => byId.get(id)!);
});`,
      },
    ],
    tradeOffs: [
      {
        approach: 'REST (HTTP/JSON)',
        pros: 'Universal tooling, native CDN GET caching, easy debugging with curl.',
        cons: 'Overfetching/underfetching on rich UIs; verbose JSON parsing CPU.',
        bestFor: 'Public APIs, webhooks, CDN-cacheable catalog endpoints.',
      },
      {
        approach: 'GraphQL (BFF)',
        pros: 'Zero overfetching, single round-trip per screen, strongly typed schema.',
        cons: 'Harder HTTP caching; needs query depth limits & DataLoader.',
        bestFor: 'Mobile/web Backend-for-Frontend aggregation layers.',
      },
      {
        approach: 'gRPC (HTTP/2 + Protobuf)',
        pros: 'Tiny binary payloads, streaming, codegen contracts, multiplexed connections.',
        cons: 'Not human-readable in network tabs; browsers require Envoy/gRPC-Web proxy.',
        bestFor: 'High-QPS internal microservice meshes.',
      },
    ],
    productionCases: [
      {
        company: 'Meta / GitHub',
        system: 'GraphQL Edge API',
        detail: 'Uses GraphQL with cost-based rate limiting and DataLoader batching so mobile clients fetch complex social/repo graphs in 1 RTT.',
      },
      {
        company: 'Google / Uber',
        system: 'gRPC Service Mesh',
        detail: 'Runs millions of internal RPCs/sec over HTTP/2 + Protobuf with deadline propagation across every microservice hop.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is gRPC significantly faster and smaller on the wire than REST JSON between microservices?',
        options: [
          'It disables TCP congestion control',
          'It uses compact binary Protobuf encoding over persistent multiplexed HTTP/2 streams',
          'It stores responses inside DNS',
          'It removes all authentication checks',
        ],
        correctIndex: 1,
        explanation: 'Protobuf uses compact numeric field tags instead of repeated JSON key names, and HTTP/2 multiplexes concurrent RPCs over one TCP connection.',
      },
      {
        id: 'q2',
        prompt: 'What common backend pitfall happens when GraphQL resolvers fetch child records one-by-one without DataLoader?',
        options: [
          'BGP route flapping',
          'N+1 SQL query explosion',
          'DNS TTL clamping',
          'Split-brain consensus',
        ],
        correctIndex: 1,
        explanation: 'Resolving 20 posts each querying `SELECT * FROM users WHERE id = ?` triggers 21 DB round-trips unless batched via DataLoader.',
      },
      {
        id: 'q3',
        prompt: 'Which protocol is ideal for unidirectional real-time AI token streaming from server to browser?',
        options: ['Server-Sent Events (SSE)', 'UDP Multicast', 'FTP', 'SNMP'],
        correctIndex: 0,
        explanation: 'SSE streams UTF-8 text chunks over standard HTTP with automatic browser reconnection.',
      },
    ],
  },
  {
    id: 'sd-20',
    slug: 'auth-oauth2-jwt-zero-trust',
    moduleId: 'traffic',
    order: 6,
    title: 'Auth, OAuth2, JWTs & Zero-Trust mTLS',
    subtitle: 'Designing authentication that balances zero-hop JWT speed against instant revocation and service-mesh security.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'auth-security',
    tags: ['OAuth2', 'OIDC', 'JWT', 'Refresh Rotation', 'mTLS', 'Zero Trust'],
    beginnerSummary:
      'Long-lived stateless JWTs cannot easily be logged out early; production systems pair 5-minute access JWTs with rotating refresh tokens and mTLS certificates between internal services.',
    mentalModel:
      'Stateless JWTs verify locally in microseconds but cannot revoke early without a lookup; short-lived JWTs + rotating refresh tokens + mTLS combine speed, instant breach containment, and zero-trust internal identity.',
    everydayAnalogy: {
      title: 'Concert Wristband vs. Hotel Keycard + VIP Escort',
      story:
        'A 24-hour stateless JWT is a paper concert wristband—security checks it at the door in 1 second without calling headquarters, which means if someone steals your wristband, you cannot cancel it until tomorrow! A 5-minute wristband that requires tapping a central desk (Rotating Refresh Token) stops thieves almost immediately.',
      mapping: [
        { realWorld: '24-hour paper wristband checked locally', concept: 'Long-Lived Stateless JWT' },
        { realWorld: 'Checking guest list at front desk every door', concept: 'Opaque Redis Session' },
        { realWorld: '5-minute pass + single-use renewal voucher', concept: 'Short JWT + Refresh Rotation' },
        { realWorld: 'Both guards verifying each other’s badge', concept: 'Mutual TLS (mTLS)' },
      ],
    },
    predictPrompt: {
      question:
        'Your backend issues 60-minute stateless JWTs with no Redis blocklist. A user clicks "Log Out Everywhere" because their laptop was stolen. What happens if the thief sends that JWT 2 minutes later?',
      options: [
        'It fails immediately because the user logged out',
        'It STILL succeeds for the remaining 58 minutes until the JWT exp timestamp passes!',
        'The browser deletes the thief’s token automatically',
      ],
      correctIndex: 1,
      reveal: 'Because stateless JWTs are verified purely via cryptographic signature without hitting a database, servers cannot tell the user logged out until expiry!',
    },
    architectureProfile: {
      readLatency: '0.05 ms (JWT verify) · 0.6 ms (Redis session)',
      writeLatency: '2–5 ms (Refresh rotation / revoke)',
      throughputCeiling: '500K+ auth checks/sec',
      stateFootprint: '0 bytes (JWT) · ~256B/session (Redis)',
      blastRadius: 'Leaked JWT signing private key lets attackers forge any user identity until key rotation.',
      scaleBenchmark: '5-min Access JWT + JWKS cached at edge',
    },
    glossary: {
      'JWKS (JSON Web Key Set)': 'Public endpoint exposing rotating public keys so gateways verify JWT signatures locally.',
      'Refresh Token Rotation': 'Issuing a brand-new refresh token on every use; reusing an old one signals theft and revokes the entire token family.',
      'OAuth2 PKCE': 'Proof Key for Code Exchange preventing authorization code interception on mobile/SPA apps.',
      'mTLS (Mutual TLS)': 'Two-way TLS where both client microservice and server microservice verify cryptographic identity certificates.',
    },
    feynmanPrompt:
      'Explain why Refresh Token Reuse Detection catches stolen tokens and why internal microservices still need mTLS behind a firewall.',
    keyTakeaways: [
      'Never issue long-lived stateless JWTs without a revocation plan—keep access JWTs to 5–15 minutes.',
      'Refresh Token Rotation invalidates the entire session family the moment a previously used refresh token is replayed.',
      'Zero-Trust mTLS (via Envoy/Istio/SPIFFE) prevents lateral movement if an attacker compromises one internal container.',
    ],
    experiments: [
      {
        id: 'exp-auth-1',
        title: 'Expose Stateless JWT Revocation Lag',
        instruction: 'Keep "Stateless JWT (60m)" selected and click "Revoke User Session".',
        observation: 'Despite revocation, the decision stays 200 ALLOWED for up to 3,600s!',
      },
      {
        id: 'exp-auth-2',
        title: 'Compare Instant Redis Session Revocation',
        instruction: 'Switch to "Opaque Redis Session" and revoke the user.',
        observation: 'Gateway checks Redis and rejects the token immediately with 401 DENIED.',
      },
      {
        id: 'exp-auth-3',
        title: 'Trigger Stolen Refresh Replay Protection',
        instruction: 'Click "Simulate Stolen Refresh Replay".',
        observation: 'Reuse detection identifies the replay and kills the entire token family instantly.',
      },
    ],
    sections: [
      {
        id: 'jwt-vs-sessions',
        title: 'Stateless JWTs vs. Redis Sessions vs. Hybrid',
        paragraphs: [
          'Opaque session IDs stored in Redis allow instant revocation (simply `DEL sess:abc`) and keep sensitive claims off the client, at the cost of one fast Redis hop at the API gateway.',
          'Stateless JWTs sign user claims (`sub`, `role`, `exp`) with RS256/EdDSA so any edge node verifies them locally via cached JWKS keys. The sweet spot is the Hybrid pattern: a 5-minute stateless access JWT paired with an opaque rotating refresh token stored server-side.',
        ],
      },
      {
        id: 'zero-trust-mtls',
        title: 'Zero-Trust Internal Networks With mTLS',
        paragraphs: [
          'Traditional "castle-and-moat" architectures trust any packet inside the VPC. In Zero-Trust architectures, every microservice authenticates every caller via Mutual TLS (mTLS) backed by short-lived SPIFFE X.509 certificates rotated automatically by a service mesh (Istio/Envoy).',
        ],
        callout: {
          kind: 'warning',
          title: 'Never Store Sensitive Secrets in JWT Payloads',
          body: 'Standard JWTs are Base64-encoded, NOT encrypted! Anyone holding the token can decode its JSON claims trivially.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Refresh Token Reuse Detection',
        language: 'TypeScript',
        caption: 'If a previously rotated refresh token reappears, immediately revoke the entire session family.',
        code: `async function rotateRefreshToken(presentedId: string, store: RefreshStore) {
  const rec = await store.findById(presentedId);
  if (!rec) throw new Error("401 Invalid Token");
  if (rec.used) {
    // Theft detected! Legitimate user or attacker already rotated this token.
    await store.revokeFamily(rec.familyId);
    throw new Error("401 Refresh Replay Detected — Session Revoked");
  }
  await store.markUsed(presentedId);
  return store.issueNextInFamily(rec.familyId, rec.userId);
}`,
      },
      {
        title: 'EdDSA / RS256 JWKS Verification',
        language: 'Go',
        caption: 'Verify short-lived JWT signatures locally using cached public keys without hitting Auth DB.',
        code: `token, err := jwt.Parse(bearerToken, jwksCache.Keyfunc,
    jwt.WithValidMethods([]string{"EdDSA", "RS256"}),
    jwt.WithIssuer("https://auth.kb.dev"),
    jwt.WithExpirationRequired(),
)
if err != nil || !token.Valid {
    http.Error(w, "unauthorized", http.StatusUnauthorized)
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Opaque Session ID in Redis',
        pros: 'Instant global logout, tiny cookie size, zero exposed claims.',
        cons: 'Every API gateway request pays 1 Redis network hop.',
        bestFor: 'Web apps behind a unified API gateway, banking dashboards.',
      },
      {
        approach: 'Short-Lived JWT + Rotating Refresh',
        pros: 'Zero-hop local edge verification; replay detection kills stolen sessions.',
        cons: 'Residual 5-minute revocation window unless paired with a small deny-list.',
        bestFor: 'Distributed microservices, mobile apps, multi-region APIs.',
      },
    ],
    productionCases: [
      {
        company: 'Auth0 / Okta',
        system: 'Refresh Token Rotation',
        detail: 'Enforces automatic family invalidation on refresh token reuse so SPAs and mobile apps stay secure without storing client secrets.',
      },
      {
        company: 'Google BeyondCorp / Istio',
        system: 'SPIFFE mTLS Service Identity',
        detail: 'Eliminates static API keys between internal microservices by issuing 24-hour workload X.509 certificates automatically.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the primary limitation of pure long-lived stateless JWTs?',
        options: [
          'They cannot carry user IDs',
          'A stolen or logged-out JWT stays valid until its exp timestamp unless you add server-side state',
          'They only work over WebSockets',
          'They require 2PC locks',
        ],
        correctIndex: 1,
        explanation: 'Without checking a central store or revocation list, servers accept any validly signed, unexpired JWT.',
      },
      {
        id: 'q2',
        prompt: 'What should the auth server do if a refresh token marked `used = true` is presented again?',
        options: [
          'Issue a new access token normally',
          'Invalidate the entire token family immediately to lock out both attacker and compromised session',
          'Extend its TTL by 30 days',
          'Return HTTP 200 OK',
        ],
        correctIndex: 1,
        explanation: 'Reuse of a rotated refresh token proves token theft occurred, so revoking the entire family contains the breach.',
      },
      {
        id: 'q3',
        prompt: 'What does mTLS add beyond standard server-side HTTPS/TLS?',
        options: [
          'Compresses HTML assets',
          'Both the calling service and receiving service present and verify cryptographic certificates',
          'Replaces DNS entirely',
          'Eliminates timeouts',
        ],
        correctIndex: 1,
        explanation: 'Mutual TLS enforces bidirectional workload identity inside Zero-Trust meshes.',
      },
    ],
  },
  {
    id: 'sd-05',
    slug: 'load-balancing-algorithms',
    moduleId: 'traffic',
    order: 7,
    title: 'Load Balancing Algorithms & Health Checks',
    subtitle: 'Distributing heterogeneous traffic across backend pools while routing cleanly around slow or dead nodes.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'load-balancer',
    tags: ['L4 vs L7', 'Round Robin', 'Least Connections', 'P2C', 'Health Checks'],
    beginnerSummary:
      'A Load Balancer acts like a smart traffic cop in front of your servers—picking the least-busy healthy machine and automatically skipping servers that start crashing.',
    mentalModel:
      'Blind rotation (Round Robin) fails when requests have unequal cost or servers have unequal speed; Least Connections and Power of Two Choices sense real-time queue depth.',
    everydayAnalogy: {
      title: 'Grocery Store Checkout Lanes',
      story:
        'Round Robin sends shoppers to lanes 1, 2, 3, 1, 2, 3 blindly—even if Lane 2 has two customers with overflowing carts! Least Connections peeks at the shortest line, while Power of Two Choices glances at just 2 random lanes and picks the shorter one—nearly optimal without scanning the whole store.',
      mapping: [
        { realWorld: 'Sending shoppers 1, 2, 3 in strict turns', concept: 'Round Robin' },
        { realWorld: 'Checking every lane length first', concept: 'Least Connections' },
        { realWorld: 'Glancing at 2 random lanes & picking shorter', concept: 'Power of Two Choices (P2C)' },
        { realWorld: 'Closing a lane whose register keeps jamming', concept: 'Outlier Ejection' },
      ],
    },
    predictPrompt: {
      question:
        'Server #3 suffers a bug and starts returning HTTP 500 in 0.2ms while healthy servers take 40ms. Under pure Least Connections (with no outlier ejection), what happens?',
      options: [
        'Server #3 receives almost zero traffic',
        'Server #3 always has ~0 active connections and sucks in almost 100% of traffic (Fast-Fail Blackhole)!',
        'The Load Balancer disables TLS',
      ],
      correctIndex: 1,
      reveal: 'Because errors return immediately, the broken node looks idle! Passive outlier detection must eject nodes returning consecutive 5xx errors.',
    },
    architectureProfile: {
      readLatency: '+0.1 ms (L4) · +0.8 ms (L7 TLS)',
      writeLatency: '+0.1–1 ms proxy hop',
      throughputCeiling: '10M+ PPS (L4 eBPF/Maglev)',
      stateFootprint: 'Connection table / P2C counters',
      blastRadius: 'Fast-fail blackhole or misconfigured health check can drop an entire healthy fleet.',
      scaleBenchmark: 'Envoy P2C cuts p99 queue depth >40%',
    },
    glossary: {
      'L4 Load Balancer': 'Routes TCP/UDP packets using IP + Port without terminating TLS or reading HTTP headers.',
      'L7 Load Balancer': 'Terminates TLS and parses HTTP paths, headers, and cookies for smart routing.',
      'Power of Two Choices (P2C)': 'O(1) algorithm picking 2 random backends and routing to the one with fewer active connections.',
      'Outlier Detection': 'Passive health check that temporarily ejects a node after consecutive 5xx errors or timeouts.',
    },
    feynmanPrompt:
      'Explain why Power of Two Choices outperforms Round Robin on mixed workloads, and how to prevent the Fast-Fail Blackhole bug.',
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
    codeBlueprints: [
      {
        title: 'Power of Two Choices (P2C) Selector',
        language: 'TypeScript',
        caption: 'O(1) lock-free selection sampling 2 healthy nodes and picking lower active load.',
        code: `export function pickBackendP2C(nodes: Array<{ id: string; active: number; healthy: boolean }>) {
  const healthy = nodes.filter((n) => n.healthy);
  if (healthy.length === 0) return null;
  if (healthy.length === 1) return healthy[0];
  const i = Math.floor(Math.random() * healthy.length);
  let j = Math.floor(Math.random() * (healthy.length - 1));
  if (j >= i) j += 1;
  return healthy[i].active <= healthy[j].active ? healthy[i] : healthy[j];
}`,
      },
      {
        title: 'Envoy Outlier Detection + Least Request Config',
        language: 'yaml',
        caption: 'Pairs P2C load balancing with passive 5xx ejection so failing nodes cannot blackhole traffic.',
        code: `lb_policy: LEAST_REQUEST
least_request_lb_config:
  choice_count: 2
outlier_detection:
  consecutive_5xx: 5
  interval: 5s
  base_ejection_time: 30s
  max_ejection_percent: 50`,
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
    order: 8,
    title: 'Rate Limiting & Backpressure',
    subtitle: 'Protecting shared infrastructure from abusive bots, noisy tenants, and accidental retry floods.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'rate-limiter',
    tags: ['Token Bucket', 'Leaky Bucket', 'Fixed Window', 'Sliding Window', 'HTTP 429'],
    beginnerSummary:
      'Rate limiting acts like a bouncer counting requests per user in Redis so one buggy script or abusive bot cannot starve everyone else.',
    mentalModel:
      'Rate limiting turns unbounded traffic spikes into predictable shapes: Token Bucket allows controlled bursts; Leaky Bucket smooths output into a metronome.',
    everydayAnalogy: {
      title: 'Arcade Token Jar vs. Amusement Park Turnstile',
      story:
        'A Token Bucket drops tokens into your jar every second up to a max cap—saving tokens lets you burst 5 rides in a row, then wait for refills. A Leaky Bucket is a turnstile that clicks once per second regardless of how fast crowds push, turning away overflow at the gate.',
      mapping: [
        { realWorld: 'Jar refilling steadily up to max cap', concept: 'Token Bucket' },
        { realWorld: 'Turnstile draining at fixed speed', concept: 'Leaky Bucket' },
        { realWorld: 'Resetting counter sharply at :00 every minute', concept: 'Fixed Window Boundary Bug' },
        { realWorld: 'Bouncer saying "Try again in 12s"', concept: 'HTTP 429 + Retry-After' },
      ],
    },
    predictPrompt: {
      question:
        'An API allows 100 requests per minute using a Fixed Window Counter (`minute_bucket`). A user sends 100 requests at 12:00:59 and 100 more at 12:01:01. How many requests succeed in those 2 seconds?',
      options: ['100 requests', '200 requests (2× the allowed rate!)', '0 requests'],
      correctIndex: 1,
      reveal: 'Straddling the minute boundary resets the counter at 12:01:00, letting 2× the limit slip through in 2 seconds!',
    },
    architectureProfile: {
      readLatency: '0.4 ms (Redis Lua check)',
      writeLatency: '0.4 ms (atomic INCR/HMSET)',
      throughputCeiling: '200K+ checks/sec per Redis shard',
      stateFootprint: '~64 bytes per active rate-limit key',
      blastRadius: 'Local-only counters allow N× quota bypass; Redis outage should fail-open or fall back locally.',
      scaleBenchmark: 'Sliding Window Counter: O(1) 2 keys/tenant',
    },
    glossary: {
      'Token Bucket': 'Algorithm granting bursts up to bucket capacity while enforcing steady long-term refill rate.',
      'Sliding Window Counter': 'O(1) hybrid estimator weighting previous window count by elapsed overlap percentage.',
      'HTTP 429': 'Standard status code Too Many Requests paired with Retry-After header.',
      'Load Shedding': 'Dropping low-priority requests early at the edge when fleet CPU/latency crosses threshold.',
    },
    feynmanPrompt:
      'Why does Fixed Window allow 2x boundary spikes, and why must Redis rate limiters use atomic Lua scripts?',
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
    codeBlueprints: [
      {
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
      {
        title: 'HTTP 429 Response With Backpressure Headers',
        language: 'TypeScript',
        caption: 'Tell well-behaved clients how long to sleep instead of triggering blind retry loops.',
        code: `if (!allowed) {
  return new Response(JSON.stringify({ error: "rate_limit_exceeded" }), {
    status: 429,
    headers: {
      "X-RateLimit-Remaining": "0",
      "Retry-After": String(Math.ceil(retryAfterSeconds)),
    },
  });
}`,
      },
    ],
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
    order: 9,
    title: 'API Gateways, Circuit Breakers & Retry Storms',
    subtitle: 'Preventing one slow dependency from cascading into a full-fleet outage via timeouts, jitter, and circuit breaking.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'circuit-breaker',
    tags: ['Circuit Breaker', 'Exponential Backoff', 'Jitter', 'API Gateway', 'Bulkhead'],
    beginnerSummary:
      'When a downstream service gets slow or crashes, a Circuit Breaker trips open and returns a safe fallback in 1ms instead of hanging threads for 30 seconds.',
    mentalModel:
      'A Circuit Breaker fails fast in 1ms instead of hanging 30s on a dying dependency—saving caller thread pools and giving the downstream service breathing room to recover.',
    everydayAnalogy: {
      title: 'Home Electrical Breaker + Ship Watertight Bulkheads',
      story:
        'When a toaster shorts out, the electrical breaker trips instantly instead of melting the wires inside your house walls. Meanwhile, watertight bulkheads on a ship seal off a flooded compartment so the whole vessel does not sink.',
      mapping: [
        { realWorld: 'Breaker tripping when current spikes', concept: 'Circuit Breaker OPEN State' },
        { realWorld: 'Flipping breaker cautiously to test repair', concept: 'HALF-OPEN Canary Probe' },
        { realWorld: 'Watertight ship compartments', concept: 'Bulkhead Pool Isolation' },
        { realWorld: 'Waiting staggered random times to re-enter', concept: 'Exponential Backoff + Jitter' },
      ],
    },
    predictPrompt: {
      question:
        '10,000 clients time out at t=0 and retry with pure exponential backoff (`1s, 2s, 4s`) without random jitter. What happens at t=1.000s and t=2.000s?',
      options: [
        'Load spreads evenly across every millisecond',
        'All 10,000 clients wake up at the exact same millisecond, creating synchronized thundering-herd spikes!',
        'The retries cancel themselves automatically',
      ],
      correctIndex: 1,
      reveal: 'Without random jitter, deterministic backoff locks clients in step—crushing a recovering server with synchronized waves!',
    },
    architectureProfile: {
      readLatency: '<1 ms (Open fallback) vs 30s timeout hang',
      writeLatency: '1–5 ms gateway proxy + auth',
      throughputCeiling: 'Protects worker threads from exhaustion',
      stateFootprint: 'Per-dependency sliding window counters',
      blastRadius: 'Missing timeouts/bulkheads turn a 1% slow dependency into a 100% cascading fleet outage.',
      scaleBenchmark: 'Full Jitter cuts retry contention >70%',
    },
    glossary: {
      'Circuit Breaker': 'State machine (Closed → Open → Half-Open) that short-circuits calls to failing dependencies.',
      'Full Jitter': 'Choosing random sleep in `[0, min(cap, base * 2^attempt)]` to desynchronize retries.',
      'Bulkhead Pattern': 'Isolating connection/thread pools per downstream dependency so one slow service cannot starve others.',
      'Retry Amplification': 'Multiplying load when multiple microservice layers each retry 3× (3 × 3 × 3 = 27× requests!).',
    },
    feynmanPrompt:
      'Trace the 3 states of a Circuit Breaker and explain why multi-layer retries without jitter cause cascading outages.',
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
    codeBlueprints: [
      {
        title: 'Exponential Backoff With Full Jitter',
        language: 'TypeScript',
        caption: 'Spreads retry attempts uniformly over [0, cap] to eliminate synchronized thundering herds.',
        code: `export async function retryWithFullJitter<T>(fn: () => Promise<T>, maxAttempts = 4): Promise<T> {
  const baseMs = 50, capMs = 2000;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === maxAttempts - 1) throw err;
      const maxDelay = Math.min(capMs, baseMs * 2 ** attempt);
      const sleepMs = Math.random() * maxDelay; // Full Jitter
      await new Promise((r) => setTimeout(r, sleepMs));
    }
  }
  throw new Error("unreachable");
}`,
      },
      {
        title: 'Circuit Breaker State Machine',
        language: 'Go',
        caption: 'Mutex-guarded circuit breaker admitting a single canary probe in HalfOpen state.',
        code: `type State int
const ( Closed State = iota; Open; HalfOpen )

type Breaker struct {
    mu            sync.Mutex
    state         State
    openUntil     time.Time
    probeInFlight bool
}

func (cb *Breaker) Allow() bool {
    cb.mu.Lock()
    defer cb.mu.Unlock()
    if cb.state == Open && time.Now().After(cb.openUntil) {
        cb.state = HalfOpen
        cb.probeInFlight = false
    }
    if cb.state == HalfOpen {
        if cb.probeInFlight { return false } // serialize canary probes
        cb.probeInFlight = true
        return true
    }
    return cb.state == Closed
}`,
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
