import type { ConceptLesson } from '@/types/course';

export const module5Lessons: ConceptLesson[] = [
  {
    id: 'sd-16',
    slug: 'design-url-shortener',
    moduleId: 'case-studies',
    order: 25,
    title: 'Case Study: Design a URL Shortener (TinyURL)',
    subtitle: 'Combining Base62 ID generation, Redis read caching, 301 vs. 302 redirects, and async click analytics.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'url-shortener',
    tags: ['Base62', 'Snowflake ID', '301 vs 302', 'Redis Cache', 'Case Study'],
    beginnerSummary:
      'A URL shortener turns a long link into a tiny 7-character code using Base62 math, caches hot redirects in Redis for <2ms responses, and logs clicks asynchronously.',
    mentalModel:
      'A URL Shortener is an extreme 100:1 read-heavy KV store: writes mint compact collision-free Base62 keys; reads hit Redis in <2ms and fire click events asynchronously.',
    everydayAnalogy: {
      title: 'Valet Claim Ticket With a Redirect Board',
      story:
        'Instead of carrying your giant suitcase everywhere, a valet gives you a tiny 7-character claim tag (`a9F2xQ1`) mapped to Locker #482193. Whenever you hand back the tag, the desk checks a quick chalkboard (Redis) instead of walking to the basement warehouse, and drops a tally mark into a tip jar (Kafka) afterward.',
      mapping: [
        { realWorld: '7-character claim ticket', concept: 'Base62 Short Code (62^7 = 3.5T)' },
        { realWorld: 'Counter chalkboard by the door', concept: 'Redis Read-Through Cache' },
        { realWorld: 'Permanent sticker vs. checking desk every visit', concept: 'HTTP 301 vs. HTTP 302' },
        { realWorld: 'Tallying visitors asynchronously later', concept: 'Kafka Click-Stream Queue' },
      ],
    },
    predictPrompt: {
      question:
        'Bitly sells real-time click analytics to marketers. Why would returning HTTP 301 (Moved Permanently) instead of HTTP 302 (Found) break their click-count dashboard?',
      options: [
        'HTTP 301 cannot redirect across HTTPS',
        'Browsers cache 301 redirects permanently locally and bypass Bitly’s servers on repeat clicks!',
        '301 deletes the short URL from Redis',
      ],
      correctIndex: 1,
      reveal: 'Once a browser caches a 301 redirect, subsequent clicks jump straight to the destination URL without hitting your analytics endpoint!',
    },
    architectureProfile: {
      readLatency: '1–5 ms (Redis + Edge)',
      writeLatency: '8–15 ms (DB + Cache warm)',
      throughputCeiling: '100K+ redirects/sec',
      stateFootprint: '~500 B/link · ~3 TB / 5 yrs',
      blastRadius: '301 cache locks wrong destination in browsers; synchronous SQL click logging destroys p99.',
      scaleBenchmark: '62^7 = 3.52T codes · 100:1 read/write',
    },
    glossary: {
      'Base62 Encoding': 'Encoding 64-bit integers using `[0-9a-zA-Z]` to pack trillions of IDs into 7 URL-safe chars.',
      'HTTP 301 vs 302': '301 tells browsers to cache the redirect permanently; 302 forces revalidation through the shortener on each click.',
      'Range Lease Allocator': 'Pre-allocating contiguous counter ranges (e.g., 1M IDs) to API servers in RAM for zero-collision writes.',
      'Read/Write Ratio': 'Workload skew—100:1 means 100 redirects happen for every 1 newly shortened URL.',
    },
    feynmanPrompt:
      'Walk through the write path and read path of a URL shortener, explaining Base62 sizing, 301 vs 302, and async analytics.',
    keyTakeaways: [
      '7 characters of Base62 (`[0-9a-zA-Z]`) yield 62^7 ≈ 3.5 trillion unique short codes.',
      'Distributed Counter / Snowflake IDs encoded in Base62 eliminate random-hash collision checks completely.',
      'Use HTTP 301 (Permanent) to maximize browser caching and save origin hits; use HTTP 302 (Temporary) if you need accurate click analytics.',
    ],
    experiments: [
      {
        id: 'exp-url-1',
        title: 'Mint & Trace the Write Path',
        instruction: 'Enter a long URL and click "Shorten URL" using Snowflake/Counter Base62.',
        observation: 'Watch the ID generator allocate a unique integer, encode it to Base62, persist to DB, and warm cache.',
      },
      {
        id: 'exp-url-2',
        title: 'Compare HTTP 301 vs. 302 on Analytics',
        instruction: 'Toggle Redirect Status between 301 and 302, then click "Simulate 5 Repeat User Clicks".',
        observation: 'With 301, browsers cache locally after click #1 so Analytics under-counts; 302 hits your edge/service on every click.',
      },
      {
        id: 'exp-url-3',
        title: 'Verify Read Cache Hit Latency',
        instruction: 'Click "Resolve Short URL" twice in a row with Redis enabled vs. bypassed.',
        observation: 'Cache Hit skips the DB completely and buffers click telemetry via an async queue.',
      },
    ],
    sections: [
      {
        id: 'id-generation',
        title: 'Key Generation: Hash Truncation vs. Base62 Counter',
        paragraphs: [
          'Taking the first 7 chars of MD5/SHA-256 works, but invites collisions—requiring a DB lookup loop and retry on every collision. Instead, a distributed sequence allocator (like Redis/ZooKeeper range leases or 64-bit Snowflake IDs) assigns each write a unique integer and encodes it in Base62 (`0-9, a-z, A-Z`).',
          'Because 62^7 ≈ 3.52 trillion, even 100M new URLs/day lasts over 96 years without running out of 7-character codes.',
        ],
      },
      {
        id: 'read-path-301-302',
        title: '301 vs. 302 & Never Block Redirects on Analytics',
        paragraphs: [
          'HTTP 301 (Moved Permanently) tells browsers to cache the redirect permanently—great for slashing origin QPS, terrible if you sell click analytics or want to update destination URLs. HTTP 302 (Found) forces browsers back through your service every click.',
          'Crucially, never write analytics rows synchronously to SQL before returning the redirect! Emit an async event to Kafka/SQS and return the 302 header immediately.',
        ],
        callout: {
          kind: 'formula',
          title: 'Storage Sizing Sanity Check',
          body: '500 bytes/record × 100M writes/month × 12 × 5 years ≈ 3 TB total — easily fits on a single sharded KV cluster!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Collision-Free Base62 Short Code Encoder',
        language: 'TypeScript',
        caption: 'Converts a monotonically allocated distributed counter or Snowflake ID into a 7-character URL-safe slug.',
        code: `const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function encodeBase62(id: bigint): string {
  if (id === 0n) return "0000000";
  let n = id;
  let slug = "";
  while (n > 0n) {
    slug = ALPHABET[Number(n % 62n)] + slug;
    n /= 62n;
  }
  return slug.padStart(7, "0");
}`,
      },
      {
        title: 'Non-Blocking 302 Redirect + Async Click Stream',
        language: 'Go',
        caption: 'Serve redirect from Redis immediately and push click telemetry onto an async channel/Kafka producer.',
        code: `func handleRedirect(w http.ResponseWriter, r *http.Request) {
    code := strings.TrimPrefix(r.URL.Path, "/")
    longURL, err := lookupCacheThenDb(r.Context(), code)
    if err != nil { http.NotFound(w, r); return }
    select {
    case clickChan <- ClickEvent{Code: code, Ts: time.Now(), UA: r.UserAgent()}:
    default: // never block redirect if analytics buffer is momentarily full
    }
    http.Redirect(w, r, longURL, http.StatusFound) // 302 for analytics
}`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        'POST /api/v1/shorten takes a long_url (+ optional custom alias & expiry) and returns a 7-char short URL.',
        'GET /{short_code} redirects to the original URL with <10ms p99 latency.',
        'Optional: safe malware scanning, link expiration cleanup, and real-time click analytics.',
      ],
      nonFunctionalReqs: [
        '100:1 Read-to-Write ratio; High Availability (99.99%) on redirects.',
        'Redirect p99 < 15ms globally; strict non-collision guarantee for generated short codes.',
        'Unpredictable / non-enumerable codes if links point to private documents.',
      ],
      capacityMath: [
        '100M new URLs/month ≈ 38 writes/sec avg (~115 peak writes/sec).',
        '100:1 read skew ⇒ 10B redirects/month ≈ 3,850 reads/sec avg (~11,500 peak QPS).',
        'Storage: 100M/mo × 60 mos × 500 bytes = 3 TB over 5 years; hot 20% cache in Redis ≈ 20 GB RAM.',
      ],
      apiContracts: [
        'POST /v1/urls { long_url, custom_alias?, ttl_sec? } → 201 { short_url, code }',
        'GET /{code} → 302 Found · Location: https://... · Cache-Control: private, max-age=0',
      ],
      dataSchema: [
        'urls (code PK VARCHAR(12), long_url TEXT, user_id BIGINT, created_at, expires_at) — sharded by hash(code)',
        'Redis KV: `url:{code}` -> long_url (LRU/LFU eviction + 24h jittered TTL)',
      ],
      staffDeepDives: [
        'Anti-enumeration: XOR-scramble or Feistel-cipher sequential IDs before Base62 encoding so competitors cannot scrape `/0000001`, `/0000002`.',
        'Cache Penetration defense: Wrap DB lookups with a Bloom Filter or short-TTL `__404__` Redis sentinel against 404 crawler floods.',
        'Custom vanity domains & Safe Browsing: Async Kafka consumer scans new long URLs against phishing feeds without slowing down creation.',
      ],
    },
    tradeOffs: [
      {
        approach: 'Range-Based Distributed Counter + Base62',
        pros: 'Zero collisions, predictable short length, no DB existence check on write.',
        cons: 'Sequential IDs are slightly guessable unless XOR-scrambled or randomized.',
        bestFor: 'High-write URL shorteners and invite-code generators.',
      },
      {
        approach: 'Random Hash + Bloom Filter Check',
        pros: 'Non-guessable short codes.',
        cons: 'Extra DB/Bloom check and retry loop on collision.',
        bestFor: 'Private share links where predictability is a security risk.',
      },
    ],
    productionCases: [
      {
        company: 'Bitly',
        system: 'High-Throughput Redirect Infrastructure',
        detail: 'Uses HTTP 301/302 configurable redirects backed by heavily cached KV lookups and async Kafka click-stream pipelines.',
      },
      {
        company: 'Twitter / t.co',
        system: 'Link Wrapping & Safety Checks',
        detail: 'Shortens billions of tweeted links while running async malware/phishing checks on destination URLs.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why choose HTTP 302 over HTTP 301 for a commercial link shortener?',
        options: [
          '302 uses less bandwidth',
          '301 gets cached by browsers, bypassing your servers and breaking click-count analytics',
          '302 supports longer URLs',
          '301 is deprecated in HTTP/2',
        ],
        correctIndex: 1,
        explanation: 'Browsers cache 301 responses locally and skip hitting your server on future clicks, hiding analytics.',
      },
      {
        id: 'q2',
        prompt: 'How many unique 7-character codes does Base62 (`[0-9a-zA-Z]`) provide?',
        options: ['~3.5 million', '~62 million', '~3.5 trillion (62^7)', '~3.5 billion'],
        correctIndex: 2,
        explanation: '62^7 = 3,521,614,606,208 (~3.52 trillion).',
      },
      {
        id: 'q3',
        prompt: 'How should click analytics be recorded on a redirect request?',
        options: [
          'Synchronously inside a distributed 2PC transaction before sending headers',
          'Published asynchronously to a message queue/stream so redirect p99 stays sub-10ms',
          'Stored in browser localStorage',
          'Written to DNS TXT records',
        ],
        correctIndex: 1,
        explanation: 'Decoupling analytics via an async queue keeps the user redirect path blazingly fast.',
      },
    ],
  },
  {
    id: 'sd-17',
    slug: 'design-real-time-chat',
    moduleId: 'case-studies',
    order: 26,
    title: 'Case Study: Design a Real-Time Chat System',
    subtitle: 'Persistent WebSocket connections, presence heartbeats, chat server routing, and offline push delivery.',
    difficulty: 'Advanced',
    estimatedMinutes: 13,
    simulatorId: 'chat-system',
    tags: ['WebSockets', 'Presence', 'Pub/Sub', 'Push Notifications', 'Case Study'],
    beginnerSummary:
      'Chat apps keep persistent WebSocket pipes open to stateful gateway servers, route messages between users via Redis Pub/Sub, and fall back to mobile push notifications when offline.',
    mentalModel:
      'Unlike stateless HTTP APIs, real-time chat holds stateful WebSocket connections across Chat Servers—requiring a routing registry (Redis Pub/Sub) and an offline Push fallback.',
    everydayAnalogy: {
      title: 'Hotel Switchboard Operators + Walkie-Talkie Channels',
      story:
        'Each guest stays connected to one lobby switchboard operator (WebSocket gateway). When Alice on Switchboard 1 messages Bob on Switchboard 2, Operator 1 passes the slip across an internal intercom (Pub/Sub). If Bob left the hotel (Offline), the desk leaves a voicemail (APNs/FCM Push) and hands him missed slips via his bookmark ID when he returns.',
      mapping: [
        { realWorld: 'Open phone line to lobby operator', concept: 'Stateful WebSocket Gateway' },
        { realWorld: 'Internal intercom connecting operators', concept: 'Redis Pub/Sub / Message Bus' },
        { realWorld: 'Checking pulse every 30s with hourglass', concept: 'Presence Heartbeat + TTL' },
        { realWorld: 'Slip left at front desk when away', concept: 'Offline Push + Sync Cursor' },
      ],
    },
    predictPrompt: {
      question:
        'A user walks into a subway tunnel and loses cellular signal abruptly. Why shouldn’t a chat backend mark them "Online" until a TCP FIN/close packet arrives?',
      options: [
        'TCP packets travel faster underground',
        'Mobile radios drop silently without sending FIN packets, leaving half-open sockets unless heartbeats + TTL expire them!',
        'WebSockets automatically reconnect offline phones',
      ],
      correctIndex: 1,
      reveal: 'Silent mobile disconnects create zombie half-open sockets; periodic 30s heartbeats refreshing a 45s Redis TTL detect offline transitions reliably.',
    },
    architectureProfile: {
      readLatency: '<20 ms (WebSocket live push)',
      writeLatency: '5–15 ms (ScyllaDB/Cassandra append)',
      throughputCeiling: '250K+ open sockets / gateway node',
      stateFootprint: '~10 KB RAM per WebSocket + Snowflake history',
      blastRadius: 'Gateway node crash drops connected sockets simultaneously—clients need jittered reconnect backoff.',
      scaleBenchmark: 'Discord: trillions of msgs in ScyllaDB',
    },
    glossary: {
      'WebSocket': 'Full-duplex persistent TCP channel upgraded from an HTTP/1.1 handshake.',
      'Presence Heartbeat': 'Periodic client ping refreshing a short-TTL key in Redis to confirm live connectivity.',
      'Cursor Sync': 'Catching up on missed messages after reconnect via `WHERE channel_id = ? AND msg_id > last_seen_id`.',
      'Wide-Column Store': 'LSM-backed datastore (Cassandra/ScyllaDB) partitioned by `channel_id` and clustered by time-sorted ID.',
    },
    feynmanPrompt:
      'Trace how a message travels from Alice on Chat Server 1 to Bob on Chat Server 2 (or offline), and why Presence uses heartbeats + TTL.',
    keyTakeaways: [
      'WebSockets keep a persistent full-duplex TCP connection open, slashing header overhead and latency compared to HTTP polling.',
      'Because Alice and Bob may connect to different Chat Servers, servers relay messages via Redis Pub/Sub or a distributed message bus.',
      'Presence ("Online / Last Seen") relies on client heartbeats with short Redis TTLs, not single disconnect events that networks drop.',
    ],
    experiments: [
      {
        id: 'exp-chat-1',
        title: 'Compare Polling vs. WebSockets',
        instruction: 'Toggle transport to "Short Polling (2s)" and send a message, then switch to "WebSocket".',
        observation: 'Polling wastes empty HTTP requests every 2s and adds delivery delay; WebSocket delivers instantaneously.',
      },
      {
        id: 'exp-chat-2',
        title: 'Route Across Distinct Chat Servers',
        instruction: 'Keep Bob Online on Chat Server B and send a message from Alice (Chat Server A).',
        observation: 'Server A persists to Message Store, looks up Bob’s server via Pub/Sub Router, and pushes through Server B’s socket.',
      },
      {
        id: 'exp-chat-3',
        title: 'Trigger Offline Push Fallback',
        instruction: 'Toggle Bob to "Offline", send a message from Alice, then bring Bob back "Online".',
        observation: 'Server A routes to the Push Queue (APNs/FCM) immediately; on reconnect, Bob syncs missed messages via cursor ID.',
      },
    ],
    sections: [
      {
        id: 'transport-and-routing',
        title: 'Stateful WebSocket Gateways & Message Routing',
        paragraphs: [
          'HTTP Polling floods servers with empty responses; Long Polling still incurs repeated HTTP teardown/setup. WebSockets upgrade one HTTP handshake into a bidirectional TCP stream capable of pushing messages in <20ms.',
          'Because one server holds ~100K–500K open sockets, Alice lands on Chat Server 1 while Bob sits on Chat Server 2. A Service Discovery / Session Registry maps `user_id -> server_id` (or Redis Pub/Sub channel), enabling Server 1 to route messages straight to Server 2’s active socket.',
        ],
      },
      {
        id: 'presence-and-storage',
        title: 'Message Ordering, Storage & Presence Heartbeats',
        paragraphs: [
          'Chat storage is append-heavy and queried by `(channel_id, message_id)` ranges—making wide-column stores like Cassandra/ScyllaDB (used by Discord) or sharded KV stores ideal. Use Snowflake-style time-sortable IDs per conversation so messages sort cleanly without relying on wall-clock sync.',
          'Online presence cannot trust TCP `FIN` packets alone (phones enter tunnels silently). Clients send a heartbeat every 30s refreshing a 45s TTL key in Redis; when heartbeats stop, status flips gracefully to Offline.',
        ],
        callout: {
          kind: 'insight',
          title: 'Small Groups vs. Mega Channels',
          body: 'For 1:1 and small groups (<100), fan out to each member’s inbox/socket. For 10,000-member Slack/Discord channels, read from a single shared channel log.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Cassandra / ScyllaDB Chat Message Schema',
        language: 'sql',
        caption: 'Partition by channel_id + time bucket so mega-channels never create unbounded partitions; sort by Snowflake message_id.',
        code: `CREATE TABLE messages (
  channel_id   bigint,
  bucket       int,      -- e.g., 10-day window derived from Snowflake timestamp
  message_id   bigint,   -- 64-bit time-sortable Snowflake ID
  sender_id    bigint,
  body         text,
  PRIMARY KEY ((channel_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);`,
      },
      {
        title: 'Redis Presence Heartbeat & Cross-Gateway Relay',
        language: 'TypeScript',
        caption: 'Refresh 45s TTL on client heartbeat and publish messages to recipient’s subscribed gateway channel.',
        code: `async function onHeartbeat(userId: string, gatewayId: string, redis: RedisClient) {
  await redis.set(\`presence:\${userId}\`, gatewayId, { EX: 45 });
}
async function routeMessage(recipientId: string, payload: string, redis: RedisClient) {
  const gatewayId = await redis.get(\`presence:\${recipientId}\`);
  if (!gatewayId) return enqueuePushNotification(recipientId, payload);
  await redis.publish(\`gw:\${gatewayId}\`, JSON.stringify({ recipientId, payload }));
}`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        '1:1 and small-group real-time messaging with instant delivery (<50ms) and read/delivered receipts.',
        'Online/Offline presence indicators and multi-device message sync.',
        'Offline mobile push notifications (APNs / FCM) and persistent message history pagination.',
      ],
      nonFunctionalReqs: [
        '50M DAU, 20M concurrent WebSocket connections.',
        'Sub-50ms P99 message relay latency; zero lost acknowledged messages.',
        'Smooth graceful draining + jittered reconnect when gateway nodes deploy.',
      ],
      capacityMath: [
        '20M concurrent sockets / 200K sockets per tuned Linux/Elixir gateway ≈ 100 gateway nodes.',
        '50M DAU × 40 msgs/day = 2B msgs/day ≈ 23K write QPS avg (~70K peak QPS).',
        'Storage: 2B × 200 bytes/msg = 400 GB/day ≈ 146 TB/year.',
      ],
      apiContracts: [
        'WSS /v1/ws?token=jwt → Bidirectional frames: `SEND_MSG`, `ACK`, `HEARTBEAT`, `TYPING`',
        'GET /v1/channels/{id}/messages?before={snowflake_id}&limit=50',
      ],
      dataSchema: [
        'ScyllaDB `messages`: PRIMARY KEY ((channel_id, bucket), message_id DESC)',
        'Redis Presence: `presence:{user_id}` -> `gateway_id` (EX 45s) + `user_inbox_sync_cursor`',
      ],
      staffDeepDives: [
        'Thundering Herd on Gateway Deploy: When 200K clients disconnect together, use client exponential backoff + jitter + gateway connection admission queues.',
        'Causal Ordering & Idempotency: Client generates `client_nonce`; server assigns authoritative Snowflake `message_id` and deduplicates retries.',
        'Presence Fan-out Storm: Don’t broadcast presence flips to 5,000 friends blindly; fetch presence lazily for visible chat lists only.',
      ],
    },
    tradeOffs: [
      {
        approach: 'WebSockets + Pub/Sub Router',
        pros: 'True bidirectional low-latency push, minimal framing overhead after handshake.',
        cons: 'Stateful connections complicate rolling deploys (must drain sockets gracefully).',
        bestFor: '1:1 chat, collaborative docs, multiplayer presence.',
      },
      {
        approach: 'Server-Sent Events (SSE) + HTTP POST',
        pros: 'Simpler HTTP/2 multiplexing, auto-reconnect built into browsers.',
        cons: 'Unidirectional server→client only (client sends via separate POST).',
        bestFor: 'Live feeds, AI token streaming, notifications.',
      },
    ],
    productionCases: [
      {
        company: 'Discord',
        system: 'Elixir Gateways + ScyllaDB',
        detail: 'Migrated trillions of messages from MongoDB to Cassandra and then ScyllaDB to eliminate JVM GC tail-latency spikes.',
      },
      {
        company: 'WhatsApp',
        system: 'Erlang BEAM Actors',
        detail: 'Handled millions of concurrent TCP sockets per node using lightweight Erlang processes and store-and-forward offline queues.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why do chat systems use periodic heartbeats + Redis TTL instead of relying only on socket disconnect events for Presence?',
        options: [
          'WebSockets do not have close frames',
          'Mobile networks drop silently (airplane mode, dead zones) without sending TCP FIN/RST packets',
          'Redis cannot store strings longer than 1 byte',
          'Heartbeats encrypt message payloads',
        ],
        correctIndex: 1,
        explanation: 'Half-open TCP connections happen constantly on mobile networks; TTL expiry reliably detects silent disconnects.',
      },
      {
        id: 'q2',
        prompt: 'How does Chat Server A deliver a message to a user connected to Chat Server B?',
        options: [
          'It asks the user’s browser to reconnect to Server A',
          'Via an internal Pub/Sub router or RPC lookup mapping user_id to their active gateway server',
          'By sending an email',
          'Through DNS AAAA records',
        ],
        correctIndex: 1,
        explanation: 'Chat servers subscribe/route via an internal bus (like Redis Pub/Sub or Kafka) to reach the recipient’s connected gateway.',
      },
      {
        id: 'q3',
        prompt: 'Why is Cassandra/ScyllaDB often preferred over a single relational DB for chat message history?',
        options: [
          'It supports multi-table foreign keys better',
          'Partitioning by (channel_id) with time-sorted clustering keys handles massive append-heavy writes and fast recent-page scans',
          'It runs inside the browser',
          'It eliminates the need for backups',
        ],
        correctIndex: 1,
        explanation: 'Chat access patterns always fetch recent messages for a specific channel_id, fitting LSM wide-column partitioning cleanly.',
      },
    ],
  },
  {
    id: 'sd-18',
    slug: 'design-social-news-feed',
    moduleId: 'case-studies',
    order: 27,
    title: 'Case Study: Design a Social News Feed',
    subtitle: 'Solving the Celebrity Fan-out dilemma with Fan-out-on-Write, Fan-out-on-Read, and Hybrid timelines.',
    difficulty: 'Advanced',
    estimatedMinutes: 13,
    simulatorId: 'news-feed',
    tags: ['Fan-out on Write', 'Fan-out on Read', 'Hybrid Feed', 'Celebrity Problem', 'Case Study'],
    beginnerSummary:
      'Social feeds pre-build home timelines in Redis for regular users so feeds load in 4ms, while merging posts from mega-celebrities dynamically on read to avoid 10-million-write storms.',
    mentalModel:
      'Normal users have ~200 followers (push their posts into followers’ precomputed Redis feeds); celebrities have 10M+ followers (let readers merge their posts at read time).',
    everydayAnalogy: {
      title: 'Newspaper Home Delivery vs. Grabbing Breaking News at the Stand',
      story:
        'If your local neighborhood club writes a newsletter for 200 neighbors, dropping it in 200 mailboxes overnight (Fan-out-on-Write) means breakfast reading is instant! But if a global superstar tried stuffing 50 million mailboxes simultaneously, every postal truck in the country would gridlock—so fans simply pick up the superstar’s stack at the corner stand when they wake up.',
      mapping: [
        { realWorld: 'Delivering 200 newsletters overnight', concept: 'Fan-out-on-Write (Push)' },
        { realWorld: '50 million trucks jamming when superstar posts', concept: 'The Celebrity Problem' },
        { realWorld: 'Mailbox pre-filled + grabbing 2 celeb papers', concept: 'Hybrid Timeline Merge' },
        { realWorld: 'Mailing postcard ID instead of full encyclopedia', concept: 'Post-ID Timeline Hydration' },
      ],
    },
    predictPrompt: {
      question:
        'In a pure Fan-out-on-Write (Push) system, why should each user’s Redis timeline list store ONLY 8-byte `post_id`s rather than full JSON post objects?',
      options: [
        'Redis lists cannot hold JSON strings',
        'Duplicating 2 KB JSON across 1,000 followers wastes RAM 1,000× and breaks edits/deletes unless hydrated from a shared post cache',
        'post_ids skip network serialization',
      ],
      correctIndex: 1,
      reveal: 'Storing compact `(post_id, score)` pointers cuts Redis memory ~100× and ensures edits or deletes take effect instantly upon hydration!',
    },
    architectureProfile: {
      readLatency: '4 ms (Push) · 18 ms (Hybrid) · 240 ms (Pull)',
      writeLatency: '1 ms (Pull) · async fan-out queue (Push)',
      throughputCeiling: '200K+ timeline reads/sec',
      stateFootprint: '~8 KB Redis ZSET per active user (1K IDs)',
      blastRadius: 'Unbounded push fan-out on celebrity account causes multi-minute queue lag across all users.',
      scaleBenchmark: 'Hybrid threshold: >10K followers → Pull',
    },
    glossary: {
      'Fan-out-on-Write (Push)': 'Asynchronously copying a new `post_id` into every follower’s precomputed Redis timeline.',
      'Fan-out-on-Read (Pull)': 'Querying followed authors’ recent posts at read time and k-way merging them on the fly.',
      'Celebrity Problem': 'Write amplification cliff when an account with millions of followers posts under pure Push.',
      'Feed Hydration': 'Fetching full post text, author metadata, and media counts in batch from a shared cache after reading `post_id`s.',
    },
    feynmanPrompt:
      'Explain how Hybrid Fan-out combines Push and Pull to achieve fast reads without crashing queues on celebrity posts.',
    keyTakeaways: [
      'Fan-out-on-Write (Push) precomputes Redis timeline lists so reading your home feed is a single O(1) cache fetch.',
      'Push collapses when a celebrity with 10M followers posts—1 tweet triggers 10M async queue writes ("The Celebrity Problem").',
      'Hybrid Fan-out (used by X/Twitter & Instagram) pushes normal users’ posts and pulls/merges followed celebrities at read time.',
    ],
    experiments: [
      {
        id: 'exp-feed-1',
        title: 'Push Fast Reads for Normal Users',
        instruction: 'Select "Normal User (250 followers)" in Fan-out-on-Write mode and click "Publish Post".',
        observation: '250 background jobs populate follower Redis feeds in milliseconds; follower read latency stays <5ms.',
      },
      {
        id: 'exp-feed-2',
        title: 'Trigger the Celebrity Fan-Out Explosion',
        instruction: 'Select "Celebrity (10M followers)" in pure Fan-out-on-Write mode and click "Publish Post".',
        observation: 'The write queue explodes with 10,000,000 cache mutations, creating severe lag for everyone else!',
      },
      {
        id: 'exp-feed-3',
        title: 'Solve It With Hybrid Fan-Out',
        instruction: 'Switch to "Hybrid (Push Normal + Pull Celebrity)" and publish posts from both accounts.',
        observation: 'Normal posts push immediately; Celebrity post skips the 10M-write storm and merges cleanly on follower read.',
      },
    ],
    sections: [
      {
        id: 'push-vs-pull',
        title: 'Fan-out-on-Write (Push) vs. Fan-out-on-Read (Pull)',
        paragraphs: [
          'In Fan-out-on-Write (Push), when Alice posts, an async worker fetches her follower IDs and appends `post_id` to every follower’s precomputed Redis timeline list. When Bob opens the app, his feed is already built—one `LRANGE` call returns in 3ms. The downside? Inactive followers waste cache RAM, and 10M-follower accounts trigger massive queue backlogs.',
          'In Fan-out-on-Read (Pull), posting just writes once to the Post DB. When Bob opens the app, the server queries the recent posts of all 500 accounts he follows and k-way merges them on the fly. Writes are O(1), but reads trigger 500 DB/cache queries—causing awful p99 read latency.',
        ],
      },
      {
        id: 'hybrid-solution',
        title: 'The Production Hybrid Architecture',
        paragraphs: [
          'Real-world feeds combine both: push posts into Redis timelines for normal accounts (e.g., <10,000 followers), and tag high-follower Celebrity accounts as Pull-only. When Bob requests his feed, the Feed Service fetches his pre-pushed Redis timeline, pulls recent posts from the ~3–5 celebrities he follows, merges + ranks them, and returns page 1.',
          'Remember to store only `(post_id, author_id, score)` inside Redis timelines and hydrate full post bodies/media from a shared Post Cache so you don’t duplicate 1KB text payloads 10,000 times.',
        ],
        callout: {
          kind: 'insight',
          title: 'Hydration Saves 100x Memory',
          body: 'Storing only 8-byte post IDs in per-user timeline lists instead of full JSON post objects slashes Redis memory footprint dramatically.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Hybrid Feed Fan-Out & Merge Service',
        language: 'TypeScript',
        caption: 'Skip push workers for celebrity accounts (>10K followers) and merge them dynamically at read time.',
        code: `async function onPublishPost(post: Post) {
  await postDb.insert(post);
  await postCache.set(post.id, post);
  const followerCount = await graphSvc.getFollowerCount(post.authorId);
  if (followerCount > 10_000) {
    // Celebrity: O(1) write into celebrity recent ZSET
    await redis.zadd(\`celeb_posts:\${post.authorId}\`, post.snowflakeId, post.id);
    return;
  }
  await fanoutQueue.publish({ postId: post.id, authorId: post.authorId, ts: post.snowflakeId });
}`,
      },
      {
        title: 'Timeline Merge + Batch Hydration',
        language: 'Python',
        caption: 'Combine pre-pushed Redis timeline IDs with followed celebrities and hydrate once via MGET.',
        code: `def load_home_feed(user_id: str, limit: int = 30):
    pushed_ids = redis.zrevrange(f"timeline:{user_id}", 0, limit - 1)
    celeb_ids = graph_svc.followed_celebrities(user_id)
    pulled_ids = [pid for cid in celeb_ids for pid in redis.zrevrange(f"celeb_posts:{cid}", 0, 10)]
    top_ids = sorted(set(pushed_ids + pulled_ids), reverse=True)[:limit]
    return post_cache.mget_hydrated(top_ids)`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        'Publish posts (text, images, video links) and follow/unfollow creators.',
        'Render personalized Home Timeline sorted chronologically or by ML engagement rank.',
      ],
      nonFunctionalReqs: [
        'Home feed read p99 < 150ms (even for users following 1,000+ accounts + 20 celebrities).',
        'New posts visible to followers within <5 seconds (eventual consistency OK).',
      ],
      capacityMath: [
        '100M DAU opening feed 5×/day = 500M reads/day ≈ 5,800 QPS avg (~17.5K peak reads/sec).',
        '10M new posts/day ≈ 115 writes/sec avg; average 300 followers ⇒ ~34.5K Redis fan-out writes/sec.',
        'Redis Timeline RAM: 100M active users × 500 post_ids × 8B ≈ 400 GB across sharded Redis cluster.',
      ],
      apiContracts: [
        'POST /v1/posts { text, media_ids[] } → 201 { post_id }',
        'GET /v1/feed/home?cursor={snowflake_id}&limit=25 → 200 { items[], next_cursor }',
      ],
      dataSchema: [
        'Social Graph (`follows`: follower_id, followee_id) — sharded by follower_id + reverse index by followee_id',
        'Redis Timeline ZSET: `timeline:{user_id}` score=snowflake_id member=`post_id` (capped to 800 entries)',
      ],
      staffDeepDives: [
        'Inactive user RAM waste: Do not pre-build or retain Redis timelines for users inactive >30 days; rebuild lazily on login.',
        'Cursor pagination drift: Use Snowflake ID cursors (`score < cursor`) instead of `OFFSET` so newly pushed posts never shift page 2 items.',
        'ML Ranking pipeline: Fetch ~500 candidate IDs via Hybrid Fan-out, score with lightweight feature store + two-tower model, then hydrate top 25.',
      ],
    },
    tradeOffs: [
      {
        approach: 'Pure Fan-out-on-Write (Push)',
        pros: 'Sub-5ms home timeline reads; trivial pagination.',
        cons: 'Catastrophic write amplification for celebrities; wastes RAM on inactive users.',
        bestFor: 'Private friend networks with capped friend limits (e.g., 5,000 max).',
      },
      {
        approach: 'Pure Fan-out-on-Read (Pull)',
        pros: 'O(1) write cost, zero wasted cache on dormant users.',
        cons: 'Slow read-time scatter-gather across hundreds of followed authors.',
        bestFor: 'Low-read / extreme-write streams or small following counts.',
      },
      {
        approach: 'Hybrid (Push Normal + Pull Celebrity)',
        pros: 'Fast reads AND bounded write queues even with 100M-follower accounts.',
        cons: 'Slightly more complex read-merge code path.',
        bestFor: 'Twitter/X, Instagram, TikTok-style asymmetric follow graphs.',
      },
    ],
    productionCases: [
      {
        company: 'X (Twitter)',
        system: 'Hybrid Timeline Service',
        detail: 'Maintains precomputed Redis timelines for regular accounts while merging celebrity tweets dynamically at read time.',
      },
      {
        company: 'Instagram',
        system: 'Async Fan-out + ML Ranking',
        detail: 'Generates candidate post IDs via hybrid fan-out before passing the top ~500 candidates through a ranking model.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is "The Celebrity Problem" in a Fan-out-on-Write news feed?',
        options: [
          'Celebrities forget their passwords frequently',
          'One post from a user with 20M followers generates 20M timeline cache writes, overwhelming queues',
          'Celebrities cannot use HTTPS',
          'B-Trees reject posts longer than 280 characters',
        ],
        correctIndex: 1,
        explanation: 'Unbounded follower counts turn a single write into millions of asynchronous queue mutations and severe feed lag.',
      },
      {
        id: 'q2',
        prompt: 'How does the Hybrid approach fix the Celebrity Problem while keeping reads fast?',
        options: [
          'By blocking celebrities from posting',
          'Push normal users’ posts to follower timelines, and merge followed celebrity posts at read time',
          'By disabling Redis completely',
          'By running 2PC across all followers',
        ],
        correctIndex: 1,
        explanation: 'Only a few celebrities are followed by any given user, so pulling those few at read time is cheap while eliminating million-write storms.',
      },
      {
        id: 'q3',
        prompt: 'Why store only `post_id` (not full post text/images) inside each follower’s Redis timeline list?',
        options: [
          'Redis cannot store strings',
          'To avoid duplicating full post objects N times in RAM; full posts are hydrated from a shared post cache',
          'Because IDs do not need TTLs',
          'To enforce Consistent Hashing',
        ],
        correctIndex: 1,
        explanation: 'Storing compact IDs and hydrating once keeps Redis memory usage tiny and ensures post edits reflect everywhere immediately.',
      },
    ],
  },
  {
    id: 'sd-21',
    slug: 'design-video-streaming-pipeline',
    moduleId: 'case-studies',
    order: 28,
    title: 'Case Study: Design Video Streaming (YouTube / Netflix)',
    subtitle: 'Multipart presigned uploads, parallel GOP transcoding DAGs, and Adaptive Bitrate (ABR) HLS/DASH playback.',
    difficulty: 'Advanced',
    estimatedMinutes: 14,
    simulatorId: 'video-streaming',
    tags: ['HLS', 'DASH', 'ABR', 'Transcoding DAG', 'CDN', 'Case Study'],
    beginnerSummary:
      'Video platforms split huge uploads into small chunks, transcode them in parallel into 360p–4K versions, and let the player switch quality dynamically mid-stream as your Wi-Fi fluctuates.',
    mentalModel:
      'Never transcode a 2-hour movie on one CPU or stream one fixed 4K MP4: slice uploads into GOP segments, transcode in parallel DAGs, and let clients adapt bitrate every 4 seconds.',
    everydayAnalogy: {
      title: 'A Modular Meal Kit Translated Into 4 Portion Sizes',
      story:
        'Instead of baking one giant 20-pound wedding cake in one oven (monolithic transcode) and forcing bikes and trucks alike to haul the whole cake, you slice the video into 5-second bite-sized boxes, bake Small/Medium/Large/XL boxes on 20 ovens simultaneously, and let each delivery bike grab whichever box size fits current traffic.',
      mapping: [
        { realWorld: 'Slicing video into 5-second GOP chunks', concept: 'Keyframe / GOP Segmentation' },
        { realWorld: '20 ovens baking sizes simultaneously', concept: 'Parallel DAG Transcoding Workers' },
        { realWorld: 'Menu listing Small/Med/Large chunk URLs', concept: 'HLS .m3u8 Master Manifest' },
        { realWorld: 'Switching to 720p on slow subway Wi-Fi', concept: 'Adaptive Bitrate (ABR)' },
      ],
    },
    predictPrompt: {
      question:
        'A user starts watching a 4K stream on home Wi-Fi (25 Mbps), then steps onto an elevator where bandwidth drops to 3.5 Mbps. What happens if Adaptive Bitrate (ABR) is OFF vs. ON?',
      options: [
        'Both keep playing 4K seamlessly',
        'Without ABR, the player stalls and buffers endlessly; with ABR, the next 4s segment drops cleanly to 720p with zero stall!',
        'The CDN automatically deletes the 4K file',
      ],
      correctIndex: 1,
      reveal: 'Because HLS/DASH aligns keyframes across all bitrates, the player switches smoothly between 4K and 720p at any 4-second segment boundary!',
    },
    architectureProfile: {
      readLatency: '10–25 ms (CDN Edge segment fetch)',
      writeLatency: 'Async DAG transcode (~2–4× faster than realtime)',
      throughputCeiling: '100+ Tbps CDN egress',
      stateFootprint: '~3–5× raw size across bitrates & codecs',
      blastRadius: 'Unchunked transcode worker crash restarts 2-hour job from 0%; non-CDN playback saturates origin egress.',
      scaleBenchmark: 'Netflix OCA serves 95%+ traffic inside ISPs',
    },
    glossary: {
      'GOP (Group of Pictures)': 'Self-contained sequence of video frames starting with an I-frame so chunks transcode independently.',
      'HLS / MPEG-DASH': 'Manifest-driven HTTP streaming protocols slicing video into 2s–6s `.ts`/`.m4s` segments.',
      'ABR (Adaptive Bitrate)': 'Client player logic measuring throughput/buffer health and selecting the best resolution per chunk.',
      'Per-Title Encoding': 'Optimizing bitrate ladders per video complexity (cartoons need far fewer bits than action movies).',
    },
    feynmanPrompt:
      'Explain why GOP segmentation enables both parallel DAG transcoding and seamless mid-stream ABR quality switching.',
    keyTakeaways: [
      'Chunked presigned multipart uploads resume cleanly on flaky mobile networks without touching app server RAM.',
      'Splitting raw video on keyframe/GOP boundaries lets 20+ workers transcode `360p/720p/1080p/4K` in parallel.',
      'HLS/DASH `.m3u8`/`.mpd` manifests serve static CDN-cacheable segments so ABR players eliminate rebuffering.',
    ],
    experiments: [
      {
        id: 'exp-video-1',
        title: 'Speed Up Encoding With Parallel DAG Workers',
        instruction: 'Slide "Parallel GOP Transcode Workers" from 1 up to 16+.',
        observation: 'Wall-clock transcode time for a 20-minute video drops proportionally as chunks encode in parallel.',
      },
      {
        id: 'exp-video-2',
        title: 'Trigger a Rebuffering Stall Without ABR',
        instruction: 'Select "Locked 4K (No ABR)" and drop Viewer Network Speed to 4 Mbps.',
        observation: 'Playback buffer starves and enters REBUFFERING because 4K demands 18 Mbps.',
      },
      {
        id: 'exp-video-3',
        title: 'Restore Smooth Playback With ABR',
        instruction: 'Switch back to "ABR Enabled (HLS/DASH)" at 4 Mbps.',
        observation: 'Player dynamically steps down to 720p (3.5 Mbps) and stays SMOOTH with zero pauses.',
      },
    ],
    sections: [
      {
        id: 'upload-and-dag',
        title: 'Presigned Multipart Upload & Parallel DAG Transcoding',
        paragraphs: [
          'Creators upload multi-gigabyte raw MP4/MOV files directly to S3/GCS via Presigned Multipart URLs (5–50 MB parts). If Wi-Fi drops at 80%, only the uncompleted part retries.',
          'Once uploaded, an S3 event triggers a Transcoding Orchestrator. Instead of encoding sequentially on one machine, a splitter breaks the video at I-frame/GOP boundaries into 5-second segments, fans them out across stateless GPU/CPU workers for `AV1`/`H.264`/`VP9` ladders (`360p`..`4K`), and stitches `.m3u8` / `.mpd` manifests.',
        ],
      },
      {
        id: 'abr-and-cdn',
        title: 'Adaptive Bitrate (ABR) & Edge Segment Caching',
        paragraphs: [
          'Every encoded chunk is an immutable static HTTP object cached aggressively at CDN Edge PoPs (or ISP-embedded Open Connect appliances).',
          'The client player tracks buffer occupancy and download speed of each 4s chunk. If throughput dips, it picks the `720p` chunk URL from the manifest for the next segment; when Wi-Fi recovers, it upgrades smoothly back to `1080p` or `4K`.',
        ],
        callout: {
          kind: 'insight',
          title: 'Per-Title Encoding Saves 30%+ Bandwidth',
          body: 'Simple slide presentations look crisp at 720p 400 kbps, while confetti-heavy sports need 5 Mbps—tuning ladders per title cuts CDN bills dramatically.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'HLS Master Playlist Manifest (.m3u8)',
        language: 'plaintext',
        caption: 'Lists adaptive bitrate variants so players switch seamlessly across resolutions on any segment boundary.',
        code: `#EXTM3U
#EXT-X-VERSION:6
#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=640x360,CODECS="avc1.4d401e,mp4a.40.2"
360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=3500000,RESOLUTION=1280x720,CODECS="avc1.4d401f,mp4a.40.2"
720p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=18000000,RESOLUTION=3840x2160,CODECS="av01.0.12M.08,mp4a.40.2"
4k/index.m3u8`,
      },
      {
        title: 'Client ABR Rendition Selector',
        language: 'TypeScript',
        caption: 'Selects highest bitrate safely below 80% of measured throughput with emergency fallback when buffer runs low.',
        code: `export function selectAbrTier(measuredMbps: number, bufferSec: number, tiers: Array<{ name: string; mbps: number }>) {
  const safetyFactor = bufferSec < 6 ? 0.6 : 0.8;
  const budget = measuredMbps * safetyFactor;
  const eligible = tiers.filter((t) => t.mbps <= budget).sort((a, b) => b.mbps - a.mbps);
  return eligible[0] ?? tiers[0]; // drop to lowest rendition to avoid rebuffering
}`,
      },
    ],
    interviewBlueprint: {
      functionalReqs: [
        'Resumable multi-GB video uploads with upload progress and metadata tagging.',
        'Automated multi-resolution transcoding, thumbnail sprites, and smooth ABR playback.',
      ],
      nonFunctionalReqs: [
        'Video startup delay < 1.5s; rebuffering ratio < 0.5% across mobile/desktop.',
        '99.999999999% durability on raw uploaded masters; global CDN egress optimization.',
      ],
      capacityMath: [
        '500 hours uploaded/min (YouTube scale) or 5M daily uploads × 500 MB avg ≈ 2.5 PB/day raw.',
        'ABR ladder (360p/720p/1080p/4K + codecs) ≈ 3.5× storage overhead + Reed-Solomon 6+3 erasure coding.',
        '100M DAU watching 45 min/day at 4 Mbps avg ≈ 300+ Tbps aggregate peak CDN egress.',
      ],
      apiContracts: [
        'POST /v1/videos/init-upload → 200 { video_id, presigned_part_urls[], upload_id }',
        'GET /v1/videos/{id}/manifest.m3u8 → 200 HLS Master Playlist (CDN cached)',
      ],
      dataSchema: [
        'videos (video_id PK, creator_id, status ENUM[UPLOADING,TRANSCODING,READY], duration_ms, manifest_url)',
        'S3 Object Key: `segments/{video_id}/{codec}/{resolution}/seg_{0001..N}.m4s`',
      ],
      staffDeepDives: [
        'Content Deduplication & Per-Title Encoding: Compute perceptual VMAF scores on sample clips to avoid wasting bitrate on static slides.',
        'Popular vs. Long-Tail Caching: Pre-warm 4K popular uploads on ISP edge appliances; keep cold 2-view videos in cheaper regional S3/Glacier tiers.',
        'Live DRM & Watermarking: Use CENC (Widevine/FairPlay) license servers decoupled from static CDN segment delivery.',
      ],
    },
    tradeOffs: [
      {
        approach: 'Parallel GOP Chunk Transcoding (DAG)',
        pros: '10×–30× faster time-to-publish; failed chunk retries only 5s instead of 2 hours.',
        cons: 'Needs keyframe alignment & segment stitching logic.',
        bestFor: 'YouTube, Netflix, Vimeo, Loom production video pipelines.',
      },
      {
        approach: 'Monolithic Single-Worker FFmpeg',
        pros: 'Trivial implementation for short <30s clips.',
        cons: 'Slow linear encoding; OOM/crash loses entire progress.',
        bestFor: 'Small MVPs or short-form <15s social clips.',
      },
    ],
    productionCases: [
      {
        company: 'Netflix',
        system: 'Cosmos / Archer Parallel Encoding + OCA',
        detail: 'Splits movies into short shots encoded across thousands of spot instances using per-shot VMAF optimization, then pushes hot titles to ISP Open Connect boxes overnight.',
      },
      {
        company: 'YouTube',
        system: 'SVE (Scalable Video Processing)',
        detail: 'Processes hundreds of hours of uploads per minute via keyframe-split DAGs so 360p goes live within seconds while 4K finishes asynchronously.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why must all ABR renditions (`360p`, `720p`, `1080p`) align their keyframes / segment boundaries?',
        options: [
          'So S3 bills less per byte',
          'So the client player can switch cleanly from `1080p` segment #14 to `720p` segment #15 without visual corruption or stalls',
          'Because HTTP/2 forbids misaligned files',
          'To disable audio sync',
        ],
        correctIndex: 1,
        explanation: 'Aligned I-frames at segment starts let each chunk decode independently when switching quality mid-playback.',
      },
      {
        id: 'q2',
        prompt: 'How do large video platforms handle 10 GB browser uploads without running out of API server memory?',
        options: [
          'Base64 encode inside GraphQL',
          'Issue Presigned Multipart S3 URLs so chunks stream directly from browser to object storage',
          'Compress with Gzip inside Redis',
          'Store in browser cookies',
        ],
        correctIndex: 1,
        explanation: 'Presigned multipart URLs bypass app servers completely and support resuming individual failed chunks.',
      },
      {
        id: 'q3',
        prompt: 'What does a `.m3u8` HLS master playlist contain?',
        options: [
          'Raw H.264 binary video frames',
          'Metadata pointers to bitrate-specific sub-playlists so the player picks the right resolution for current bandwidth',
          'User credit card tokens',
          'SQL database schemas',
        ],
        correctIndex: 1,
        explanation: 'The master playlist advertises available resolution/bitrate streams; the player fetches whichever variant fits network conditions.',
      },
    ],
  },
];
