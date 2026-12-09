import type { ConceptLesson } from '@/types/course';

export const module3Lessons: ConceptLesson[] = [
  {
    id: 'sd-08',
    slug: 'btrees-vs-lsm-trees',
    moduleId: 'storage',
    order: 8,
    title: 'Database Indexing: B-Trees vs. LSM-Trees',
    subtitle: 'Inside disk storage engines: random in-place page updates vs. sequential append-only compaction.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'storage-engine',
    tags: ['B-Tree', 'LSM-Tree', 'SSTable', 'MemTable', 'Compaction', 'WAL'],
    mentalModel:
      'B-Trees optimize for predictable reads via sorted in-place disk pages; LSM-Trees optimize for high write throughput by buffering writes in RAM and flushing sequentially.',
    keyTakeaways: [
      'B-Trees (PostgreSQL, MySQL InnoDB) update fixed-size 4KB–16KB pages in-place; reads traverse O(log_B N) hops.',
      'LSM-Trees (RocksDB, Cassandra, LevelDB) append to WAL + sorted RAM MemTable, then flush immutable SSTables sequentially.',
      'Bloom filters let LSM-Trees skip SSTables that definitely do not contain a queried key.',
    ],
    experiments: [
      {
        id: 'exp-se-1',
        title: 'Trigger a B-Tree Page Split',
        instruction: 'Insert sequential or random keys into the B-Tree until a leaf overflows (max 3 keys).',
        observation: 'The leaf splits into two nodes and promotes its median key up to the parent page.',
      },
      {
        id: 'exp-se-2',
        title: 'Observe MemTable Flush & Compaction',
        instruction: 'Insert 16+ keys in the LSM-Tree pane.',
        observation: 'Every 4 writes flush the MemTable into an immutable SSTable; at 4 SSTables, compaction merges & deduplicates them.',
      },
      {
        id: 'exp-se-3',
        title: 'Compare Read vs. Write Amplification',
        instruction: 'Compare the Write Amplification and Point-Lookup Disk Pages metrics across both engines.',
        observation: 'LSM wins write throughput; B-Tree keeps point-lookup page hops steady and predictable.',
      },
    ],
    sections: [
      {
        id: 'btree-mechanics',
        title: 'B-Trees & B+Trees: Read-Optimized In-Place Pages',
        paragraphs: [
          'A B+Tree stores sorted keys in fixed-size blocks (typically 8KB–16KB) matching OS/SSD page sizes. Internal nodes hold routing keys; leaf pages hold full rows or row pointers linked doubly for fast range scans (`WHERE age BETWEEN 20 AND 30`).',
          'High branching factors (hundreds of keys per page) mean a 4-level B-Tree indexes billions of rows. However, random writes cause random 16KB page rewrites and occasional page splits—producing Write Amplification and page fragmentation.',
        ],
      },
      {
        id: 'lsm-mechanics',
        title: 'LSM-Trees: Sequential Writes & Background Compaction',
        paragraphs: [
          'Log-Structured Merge-Trees convert random writes into sequential appends. Writes hit an append-only Write-Ahead Log (WAL) for crash durability and an in-memory balanced tree (MemTable). When full, the MemTable is frozen and flushed sequentially to disk as an immutable Sorted String Table (SSTable).',
          'Because older SSTables may hold stale or deleted (tombstone) versions of keys, background Compaction merges SSTables periodically. Point lookups might check multiple SSTables unless accelerated by per-SSTable Bloom Filters in RAM.',
        ],
        callout: {
          kind: 'insight',
          title: 'RUM Conjecture (Read, Update, Memory)',
          body: 'No storage engine minimizes Read amplification, Write amplification, and Space amplification simultaneously—B-Trees favor Reads, LSM-Trees favor Writes & Space compression.',
        },
      },
    ],
    tradeOffs: [
      {
        approach: 'B+Tree (PostgreSQL, MySQL)',
        pros: 'Fast predictable point & range reads, no background compaction spikes, clean ACID locking.',
        cons: 'Higher write amplification on random inserts, page fragmentation over time.',
        bestFor: 'OLTP workloads, read-heavy apps, transactional relational systems.',
      },
      {
        approach: 'LSM-Tree (Cassandra, RocksDB, Pebble)',
        pros: 'Blazing sequential write ingestion, better compression ratios (no empty page slack).',
        cons: 'Compaction storms can spike p99 read/write latency; reads may touch multiple SSTables.',
        bestFor: 'Time-series metrics, write-heavy event logs, distributed KV stores.',
      },
    ],
    productionCases: [
      {
        company: 'Meta / RocksDB',
        system: 'Embedded LSM-Tree Engine',
        detail: 'Powers MyRocks, CockroachDB (Pebble variant), and Kafka Streams state stores where SSD wear and high write throughput matter.',
      },
      {
        company: 'PostgreSQL',
        system: '8KB B-Tree Pages + Heap',
        detail: 'Maintains rock-solid predictable p99 OLTP queries via buffer pool caching and B-Tree index pages.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why are LSM-Trees significantly faster for heavy random write workloads?',
        options: [
          'They skip writing to disk entirely',
          'Writes append sequentially to a WAL and sorted MemTable in RAM, deferring disk merges to background compaction',
          'They store keys unsorted without indexes',
          'They lock the entire database per write',
        ],
        correctIndex: 1,
        explanation: 'Converting random writes into RAM inserts + sequential WAL/SSTable flushes eliminates random in-place disk seeks/rewrites.',
      },
      {
        id: 'q2',
        prompt: 'What role does a Bloom Filter play in an LSM-Tree?',
        options: [
          'Compresses values inside the WAL',
          'Quickly proves in RAM that a key is definitely NOT in an SSTable, avoiding unnecessary disk reads',
          'Balances B-Tree leaf nodes',
          'Encrypts SSTable files',
        ],
        correctIndex: 1,
        explanation: 'A Bloom Filter gives zero false negatives, letting the engine skip SSTables that do not contain the key.',
      },
      {
        id: 'q3',
        prompt: 'How does an LSM-Tree delete a key from immutable SSTables?',
        options: [
          'Overwrites the old SSTable byte-by-byte in place',
          'Writes a special "Tombstone" marker; the key is physically purged during later Compaction',
          'Deletes the entire SSTable file immediately',
          'Deletes are forbidden in LSM-Trees',
        ],
        correctIndex: 1,
        explanation: 'Because SSTables are immutable, deletes append a tombstone record that suppresses older versions until compaction reclaims space.',
      },
    ],
  },
  {
    id: 'sd-09',
    slug: 'caching-strategies-eviction',
    moduleId: 'storage',
    order: 9,
    title: 'Caching Strategies & Eviction Policies',
    subtitle: 'Read/write topologies, LRU vs. LFU eviction mechanics, and surviving thundering herd cache stampedes.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'caching',
    tags: ['Cache-Aside', 'Write-Through', 'Write-Back', 'LRU', 'LFU', 'Cache Stampede'],
    mentalModel:
      'A cache is a tiny, fast, volatile mirror of slow storage; choosing how writes sync and which cold key gets evicted determines both freshness and hit rate.',
    keyTakeaways: [
      'Cache-Aside puts the application in charge (read cache → miss → read DB → populate cache) and is resilient to cache crashes.',
      'Write-Through keeps cache & DB consistent on writes; Write-Back batches async DB writes for speed at the risk of data loss.',
      'Use Singleflight (request coalescing) + Bloom Filters to prevent Cache Stampedes and Cache Penetration.',
    ],
    experiments: [
      {
        id: 'exp-cache-1',
        title: 'Compare LRU vs. LFU on Scan Pollution',
        instruction: 'Select a cache capacity of 4, run a hot key twice (e.g. key A), then scan 4 one-off keys under LRU vs. LFU.',
        observation: 'LRU evicts the hot key due to recency; LFU preserves high-frequency keys across one-time scans.',
      },
      {
        id: 'exp-cache-2',
        title: 'Observe Write-Through vs. Write-Back Latency',
        instruction: 'Switch write policy to Write-Back and issue rapid writes, then simulate a cache node crash.',
        observation: 'Write-Back responds in sub-millisecond RAM speed, but dirty un-flushed writes are lost on crash.',
      },
      {
        id: 'exp-cache-3',
        title: 'Stop a Cache Stampede with Singleflight',
        instruction: 'Expire a hot key and trigger 10 concurrent requests with Singleflight OFF vs. ON.',
        observation: 'Singleflight collapses 10 simultaneous DB queries into 1 shared fetch.',
      },
    ],
    sections: [
      {
        id: 'read-write-topologies',
        title: 'Read & Write Caching Patterns',
        paragraphs: [
          'Cache-Aside (Lazy Loading) is the workhorse of web architectures: the app checks Redis; on a miss, it queries PostgreSQL and writes the result into Redis with a TTL. Only requested data enters the cache.',
          'In Write-Through, writes update the cache and DB synchronously—zero stale reads, slower writes. In Write-Back (Write-Behind), writes ack immediately in cache and flush asynchronously to DB in batches—enormous write throughput, but requires replication/AOF if losing dirty writes is unacceptable.',
        ],
      },
      {
        id: 'eviction-and-failure-modes',
        title: 'Eviction & Three Classic Cache Failure Modes',
        paragraphs: [
          'LRU (Least Recently Used) evicts the key untouched longest—great for temporal locality, weak against one-off full-table scans. LFU (Least Frequently Used) tracks access frequency so hot items survive scans. Modern systems (Caffeine, Redis 4+) use W-TinyLFU or approximated LFU.',
        ],
        bullets: [
          'Cache Stampede (Thundering Herd): Popular key expires and 5,000 requests hit DB simultaneously → Fix with Singleflight coalescing or jittered TTLs.',
          'Cache Penetration: Queries for non-existent IDs (user=-1) miss cache and DB every time → Fix by caching null placeholders or using a Bloom Filter.',
          'Cache Avalanche: Thousands of keys expire at the exact same second → Fix by adding random ±15% jitter to every TTL.',
        ],
      },
    ],
    tradeOffs: [
      {
        approach: 'Cache-Aside + TTL',
        pros: 'Simple, resilient if Redis restarts (falls back to DB), caches only hot keys.',
        cons: 'Brief stale window until TTL expires; first request pays cache-miss penalty.',
        bestFor: 'General-purpose web apps, user profiles, catalog reads.',
      },
      {
        approach: 'Write-Through',
        pros: 'Cache stays warm and strongly consistent with DB for cached keys.',
        cons: 'Every write pays 2 hops; rarely read writes waste cache RAM.',
        bestFor: 'Read-after-write critical configs and financial balances.',
      },
      {
        approach: 'Write-Back (Write-Behind)',
        pros: 'Ultra-fast writes and DB write coalescing.',
        cons: 'Risk of data loss if cache node dies before flush.',
        bestFor: 'View counters, analytics increments, IoT telemetry.',
      },
    ],
    productionCases: [
      {
        company: 'Meta',
        system: 'Memcache + Lease Tokens',
        detail: 'Uses lease tokens in Memcache to solve both thundering herds (only 1 client refills a miss) and stale sets during concurrent updates.',
      },
      {
        company: 'Go / Groupcache',
        system: 'Singleflight Request Coalescing',
        detail: 'Deduplicates concurrent in-flight misses for the exact same key inside one process so the DB sees 1 query instead of 1,000.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is "Cache Penetration" and how do you stop it?',
        options: [
          'Hot keys expiring simultaneously; fixed with consistent hashing',
          'Repeated requests for non-existent keys bypassing the cache to hit the DB; fixed with Bloom Filters or cached null values',
          'Cache eviction running out of CPU; fixed with LFU',
          'TCP packets bypassing TLS; fixed with L7 proxies',
        ],
        correctIndex: 1,
        explanation: 'Requests for IDs that do not exist never populate a standard cache, hitting the DB every time unless blocked by a Bloom Filter or short-TTL null sentinel.',
      },
      {
        id: 'q2',
        prompt: 'How do you prevent a Cache Avalanche when warming 100,000 keys at startup with a 1-hour TTL?',
        options: [
          'Use Fixed Window rate limiting',
          'Add random jitter (e.g., 3600s + random(0..300s)) to each key’s TTL',
          'Disable eviction completely',
          'Switch from Redis to PostgreSQL',
        ],
        correctIndex: 1,
        explanation: 'Jittering TTLs spreads expiration smoothly over minutes instead of triggering a simultaneous cliff.',
      },
      {
        id: 'q3',
        prompt: 'Why does Singleflight protect databases during a hot-key expiration?',
        options: [
          'It caches keys permanently with no TTL',
          'It groups concurrent duplicate miss calls for the same key into one DB fetch and shares the result',
          'It uses UDP instead of TCP',
          'It replicates writes across 3 regions',
        ],
        correctIndex: 1,
        explanation: 'Singleflight lets one caller fetch from the DB while concurrent callers await the same in-flight promise.',
      },
    ],
  },
  {
    id: 'sd-10',
    slug: 'sharding-consistent-hashing',
    moduleId: 'storage',
    order: 10,
    title: 'Sharding, Partitioning & Consistent Hashing',
    subtitle: 'Horizontal data partitioning without massive rehashing storms when cluster nodes scale or fail.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'consistent-hashing',
    tags: ['Sharding', 'Consistent Hashing', 'Virtual Nodes', 'Hot Partition', 'Rebalancing'],
    mentalModel:
      'Naive hash(key) % N reshuffles nearly 100% of keys when N changes; placing both servers and keys on a 360° hash ring moves only ~1/N keys when a node joins or leaves.',
    keyTakeaways: [
      'Modulo hashing (`hash(k) % N`) breaks horribly during cluster scaling because changing N moves almost every key.',
      'Consistent Hashing maps nodes and keys onto a ring [0, 2^32); each key walks clockwise to the first node.',
      'Virtual Nodes (vnodes) split each physical server into 100+ points around the ring, crushing skew and smoothing rebalancing.',
    ],
    experiments: [
      {
        id: 'exp-ch-1',
        title: 'See Skew With 1 Virtual Node',
        instruction: 'Set Virtual Nodes per server to 1 with 3 physical servers and 30 keys.',
        observation: 'Load distribution is uneven—one server can easily hold 50%+ of keys by pure hash luck.',
      },
      {
        id: 'exp-ch-2',
        title: 'Smooth Load With Virtual Nodes',
        instruction: 'Increase Virtual Nodes per server to 16 (or 32).',
        observation: 'Standard deviation drops sharply as each physical server claims small interleaved slices around the ring.',
      },
      {
        id: 'exp-ch-3',
        title: 'Measure Minimal Key Movement on Scale-Out',
        instruction: 'Add a 4th server (Node D) and check the "Keys Moved" counter.',
        observation: 'Only ~25% (1/N) of keys migrate to Node D; the other 75% stay put on their original nodes.',
      },
    ],
    sections: [
      {
        id: 'why-modulo-fails',
        title: 'Why `hash(key) % N` Fails at Scale',
        paragraphs: [
          'Suppose you shard a Redis cluster across 3 nodes using `hash(key) % 3`. When traffic grows and you add a 4th node, the formula becomes `hash(key) % 4`. Almost every single key maps to a different index—causing a catastrophic cache miss storm against your origin database.',
          'Consistent Hashing fixes this by decoupling ring position from cluster size N. Both servers and keys hash onto a fixed ring `0 .. 2^32 - 1`. To locate a key, find its angle on the ring and walk clockwise to the first server token.',
        ],
      },
      {
        id: 'virtual-nodes-and-hotspots',
        title: 'Virtual Nodes & Celebrity Hot Partitions',
        paragraphs: [
          'With only 3 or 4 physical nodes placed directly on a circle, random hashes leave wildly unequal arc lengths—and removing 1 node dumps its entire load onto a single clockwise neighbor.',
          'By assigning each physical server K virtual nodes (e.g., 150 vnodes), arc lengths average out cleanly and losing a node spreads its keys evenly across all remaining servers. Note: if a single key (like a celebrity user ID) gets 1M QPS, consistent hashing still sends it to 1 shard—requiring key salting (`celebrity_#0..9`) or local caching.',
        ],
        callout: {
          kind: 'formula',
          title: 'Key Movement Invariant',
          body: 'Adding or removing 1 node in an N-node consistent hash ring relocates only ~K/N keys on average.',
        },
      },
    ],
    codeBlueprint: {
      title: 'Consistent Hash Ring Lookup (Binary Search)',
      language: 'typescript',
      caption: 'O(log V) clockwise ring lookup over sorted virtual node tokens.',
      code: `function getTargetNode(key: string, sortedRing: { hash: number; nodeId: string }[]): string {
  const target = fnv1a32(key);
  let lo = 0, hi = sortedRing.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    if (sortedRing[mid].hash >= target) hi = mid - 1;
    else lo = mid + 1;
  }
  // Wrap past 2^32 - 1 back to index 0
  return sortedRing[lo % sortedRing.length].nodeId;
}`,
    },
    tradeOffs: [
      {
        approach: 'Hash Partitioning (Consistent Ring)',
        pros: 'Uniform spread across shards, minimal rebalancing (~1/N) on resize.',
        cons: 'Destroys range queries (`WHERE created_at > ...` must scatter-gather all shards).',
        bestFor: 'Distributed caches (Memcached/Redis), KV stores (DynamoDB/Cassandra).',
      },
      {
        approach: 'Range-Based Partitioning',
        pros: 'Super fast ordered range scans on a single shard.',
        cons: 'Sequential keys (timestamps/auto-IDs) create severe write hotspots on the newest shard.',
        bestFor: 'Analytics tables with composite shard keys `(tenant_id, timestamp)`.',
      },
    ],
    productionCases: [
      {
        company: 'Amazon DynamoDB / Cassandra',
        system: 'Token Ring with Vnodes',
        detail: 'Uses consistent hashing with virtual tokens (typically 16–256 vnodes/node) to distribute partitions and handle heterogeneous node capacities.',
      },
      {
        company: 'Discord',
        system: 'Consistent Hash Ring for Guilds',
        detail: 'Routes all WebSocket/state traffic for a given Discord server (guild_id) consistently to the owning Elixir process.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'In an 8-node consistent hash ring, roughly what fraction of keys move if 1 node crashes?',
        options: ['~87.5%', '~50%', '~12.5% (1/8)', '100%'],
        correctIndex: 2,
        explanation: 'Only keys owned by the failed node move to their next clockwise neighbors—roughly 1/N = 1/8 = 12.5%.',
      },
      {
        id: 'q2',
        prompt: 'What problem do Virtual Nodes (vnodes) solve in Consistent Hashing?',
        options: [
          'They allow SQL JOINs across shards',
          'They prevent uneven key distribution (skew) and spread failed node load across all surviving nodes',
          'They eliminate the need for network sockets',
          'They compress key strings',
        ],
        correctIndex: 1,
        explanation: 'Interleaving many virtual tokens per physical machine dramatically lowers variance and avoids overloading one neighbor on node loss.',
      },
      {
        id: 'q3',
        prompt: 'Why does pure hash partitioning struggle with range queries like `SELECT * WHERE id BETWEEN 100 AND 200`?',
        options: [
          'Hashing scatters sequential keys randomly across all shards, forcing a scatter-gather query',
          'Hash functions cannot accept integers',
          'B-Trees refuse hashed keys',
          'Consistent hashing only stores 360 keys',
        ],
        correctIndex: 0,
        explanation: 'Hashes intentionally destroy ordering, so adjacent IDs live on different shards.',
      },
    ],
  },
  {
    id: 'sd-11',
    slug: 'replication-quorums',
    moduleId: 'storage',
    order: 11,
    title: 'Replication: Single-Leader, Multi-Leader & Quorums',
    subtitle: 'Keeping copies of data durable across failures and understanding the W + R > N quorum guarantee.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'replication-quorum',
    tags: ['Replication', 'Quorum', 'W+R>N', 'Stale Read', 'Read Repair'],
    mentalModel:
      'Replication buys durability and read scale, but replication lag creates a window where followers lag the leader—unless read and write quorums overlap (W + R > N).',
    keyTakeaways: [
      'Single-Leader replication avoids write conflicts and scales reads via followers, though async followers can serve stale reads.',
      'In leaderless quorum stores (Dynamo/Cassandra), setting W + R > N guarantees the read set intersects at least one up-to-date replica.',
      'Read Repair heals lagging replicas lazily during reads when newer versions are spotted.',
    ],
    experiments: [
      {
        id: 'exp-rep-1',
        title: 'Observe a Stale Read (W + R <= N)',
        instruction: 'With N=3, set W=1 and R=1, add lag to Node 3, write a new value, then click "Read".',
        observation: 'Because W + R = 2 <= 3, the read can sample a lagging replica and return stale data!',
      },
      {
        id: 'exp-rep-2',
        title: 'Enforce Strong Overlap (W + R > N)',
        instruction: 'Set W=2 and R=2 (with N=3, so 2+2 > 3), write again, and click "Read".',
        observation: 'At least one replica in the read quorum overlaps the write quorum, returning the latest version every time.',
      },
      {
        id: 'exp-rep-3',
        title: 'Heal Lagging Nodes via Read Repair',
        instruction: 'Enable "Read Repair", run a Read with R=2 or R=3 after a lagged write.',
        observation: 'The coordinator spots the outdated replica and repairs its version asynchronously.',
      },
    ],
    sections: [
      {
        id: 'replication-topologies',
        title: 'Single-Leader, Multi-Leader & Leaderless',
        paragraphs: [
          'Single-Leader (PostgreSQL, MySQL): all writes go to one Primary, which streams WAL logs to Followers. Followers serve read-heavy traffic, but if replication is async, reading your own write from a follower can fail transiently (Replication Lag).',
          'Multi-Leader accepts writes in multiple regions for low local write latency, but concurrent edits to the same key require conflict resolution (LWW, CRDTs). Leaderless (Dynamo, Cassandra) lets any coordinator write to N replicas in parallel and count ACKs.',
        ],
      },
      {
        id: 'quorum-math',
        title: 'Tunable Consistency With W + R > N',
        paragraphs: [
          'Suppose a key is stored on N=3 replicas. A write is deemed successful after W replicas acknowledge it, and a read queries R replicas and picks the highest version.',
          'Whenever W + R > N (for instance, N=3, W=2, R=2), by the pigeonhole principle at least one replica in the R set holds the latest write. Want ultra-fast writes (W=1)? Pay with R=N. Want ultra-fast reads (R=1)? Pay with W=N.',
        ],
        callout: {
          kind: 'formula',
          title: 'Quorum Overlap Condition',
          body: 'W + R > N  ⇒  Read Quorum ∩ Write Quorum ≠ ∅  (Guarantees seeing the latest acknowledged write)',
        },
      },
    ],
    tradeOffs: [
      {
        approach: 'Single-Leader (Async Followers)',
        pros: 'Zero write conflicts, simple transactions, great read scaling.',
        cons: 'Write bottleneck on 1 leader; failover risk of losing un-replicated writes.',
        bestFor: 'Relational systems, e-commerce, strong single-row invariants.',
      },
      {
        approach: 'Leaderless Quorum (W+R>N)',
        pros: 'No single leader bottleneck, survives single-node outages seamlessly.',
        cons: 'No cross-key ACID transactions; concurrent writes need LWW or vector clocks.',
        bestFor: 'High-availability KV stores, shopping carts, time-series.',
      },
    ],
    productionCases: [
      {
        company: 'Apache Cassandra',
        system: 'Tunable QUORUM / LOCAL_QUORUM',
        detail: 'Allows per-query tuning between ONE, QUORUM, and ALL across RF=3 clusters, backed by Hinted Handoff and Read Repair.',
      },
      {
        company: 'GitHub / MySQL',
        system: 'Read-Your-Own-Write Pinning',
        detail: 'Pins a user’s session to the Primary for a few seconds right after a write so they never see stale follower views of their own PR comment.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'With N=5 replicas and W=2, what minimum R guarantees reading the latest write?',
        options: ['R = 2', 'R = 3', 'R = 4', 'R = 5'],
        correctIndex: 2,
        explanation: 'W + R > N ⇒ 2 + R > 5 ⇒ R >= 4.',
      },
      {
        id: 'q2',
        prompt: 'A user updates their bio and reloads the page, only to see their old bio for 2 seconds. What caused this?',
        options: [
          'Consistent hashing skew',
          'Read-after-write hit an async replica experiencing replication lag',
          'Token bucket depletion',
          'B-Tree compaction',
        ],
        correctIndex: 1,
        explanation: 'Async read replicas lag behind the primary; reading from a follower before the WAL arrives serves stale data.',
      },
      {
        id: 'q3',
        prompt: 'What does Read Repair do in a Dynamo-style leaderless store?',
        options: [
          'Rebuilds corrupted SSDs',
          'Detects replicas returning older versions during a quorum read and pushes the newest version to them',
          'Elects a new Raft leader',
          'Encrypts stale cache entries',
        ],
        correctIndex: 1,
        explanation: 'Read repair lazily synchronizes lagging replicas whenever a quorum read spots version divergence.',
      },
    ],
  },
];
