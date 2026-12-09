import type { ConceptLesson } from '@/types/course';

export const module5Lessons: ConceptLesson[] = [
  {
    id: 'sd-16',
    slug: 'design-url-shortener',
    moduleId: 'case-studies',
    order: 16,
    title: 'Case Study: Design a URL Shortener (TinyURL)',
    subtitle: 'Combining Base62 ID generation, Redis read caching, 301 vs. 302 redirects, and async click analytics.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'url-shortener',
    tags: ['Base62', 'Snowflake ID', '301 vs 302', 'Redis Cache', 'Case Study'],
    mentalModel:
      'A URL Shortener is an extreme 100:1 read-heavy KV store: writes mint compact collision-free Base62 keys; reads hit Redis in <2ms and fire click events asynchronously.',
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
    codeBlueprint: {
      title: 'Collision-Free Base62 Short Code Encoder',
      language: 'typescript',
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
    order: 17,
    title: 'Case Study: Design a Real-Time Chat System',
    subtitle: 'Persistent WebSocket connections, presence heartbeats, chat server routing, and offline push delivery.',
    difficulty: 'Advanced',
    estimatedMinutes: 13,
    simulatorId: 'chat-system',
    tags: ['WebSockets', 'Presence', 'Pub/Sub', 'Push Notifications', 'Case Study'],
    mentalModel:
      'Unlike stateless HTTP APIs, real-time chat holds stateful WebSocket connections across Chat Servers—requiring a routing registry (Redis Pub/Sub) and an offline Push fallback.',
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
    order: 18,
    title: 'Case Study: Design a Social News Feed',
    subtitle: 'Solving the Celebrity Fan-out dilemma with Fan-out-on-Write, Fan-out-on-Read, and Hybrid timelines.',
    difficulty: 'Advanced',
    estimatedMinutes: 13,
    simulatorId: 'news-feed',
    tags: ['Fan-out on Write', 'Fan-out on Read', 'Hybrid Feed', 'Celebrity Problem', 'Case Study'],
    mentalModel:
      'Normal users have ~200 followers (push their posts into followers’ precomputed Redis feeds); celebrities have 10M+ followers (let readers merge their posts at read time).',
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
];
