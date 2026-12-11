import type { ConceptLesson } from '@/types/course';

export const module3Lessons: ConceptLesson[] = [
  {
    id: 'sd-08',
    slug: 'btrees-vs-lsm-trees',
    moduleId: 'storage',
    order: 10,
    title: 'Database Indexing: B-Trees vs. LSM-Trees',
    subtitle: 'Inside disk storage engines: random in-place page updates vs. sequential append-only compaction.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'storage-engine',
    tags: ['B-Tree', 'LSM-Tree', 'SSTable', 'MemTable', 'Compaction', 'WAL'],
    beginnerSummary:
      'B-Trees keep data sorted directly on disk pages for ultra-fast reads; LSM-Trees buffer writes in RAM and flush sequentially like a stack of notebooks for huge write speed.',
    mentalModel:
      'B-Trees optimize for predictable reads via sorted in-place disk pages; LSM-Trees optimize for high write throughput by buffering writes in RAM and flushing sequentially.',
    everydayAnalogy: {
      title: 'Library Card Catalog vs. Chronological Receipt Journal',
      story:
        'A B-Tree is a neatly alphabetized filing cabinet: finding any folder is instant, but squeezing new inserts into full drawers forces you to split and shuffle folders. An LSM-Tree scribbles every new receipt onto a scratchpad in order (fast!) and every night merges yesterday’s pads into clean sorted binders.',
      mapping: [
        { realWorld: 'Alphabetized drawer splitting when full', concept: 'B-Tree Page Split' },
        { realWorld: 'Fast scratchpad on your desk', concept: 'LSM MemTable (RAM)' },
        { realWorld: 'Nightly merging of sorted binders', concept: 'Background Compaction' },
        { realWorld: 'Sticker listing which letters are missing', concept: 'Bloom Filter' },
      ],
    },
    predictPrompt: {
      question:
        'In an LSM-Tree (like RocksDB or Cassandra), how is a key deleted when existing SSTable files on disk are strictly immutable?',
      options: [
        'It rewrites the entire SSTable file immediately on every DELETE',
        'It appends a special "Tombstone" marker; physical removal waits for background Compaction',
        'Deletes are forbidden in LSM-Trees',
      ],
      correctIndex: 1,
      reveal: 'Deletes are treated as writes! Writing a tombstone keeps the write path sequential and lets Compaction reclaim space later.',
    },
    architectureProfile: {
      readLatency: '0.2–2 ms (B-Tree) · 1–10 ms (LSM)',
      writeLatency: '1–5 ms (B-Tree) · 0.1–0.5 ms (LSM)',
      throughputCeiling: '100K+ writes/sec on LSM',
      stateFootprint: '1.5× B-Tree slack vs. 1.1× LSM',
      blastRadius: 'Unbounded LSM compaction storms can saturate NVMe IOPS and spike p99 read latency.',
      scaleBenchmark: '4-level B+Tree indexes 1B+ rows',
    },
    glossary: {
      'Write-Ahead Log (WAL)': 'Append-only crash recovery log written to disk before modifying in-memory pages.',
      'SSTable': 'Sorted String Table—an immutable on-disk file of sorted key-value pairs flushed from RAM.',
      'Compaction': 'Background merge of overlapping SSTables that drops overwritten values and tombstones.',
      'Write Amplification': 'Ratio of physical bytes written to SSD compared to logical bytes written by the app.',
    },
    feynmanPrompt:
      'Explain the RUM trade-off between B-Trees and LSM-Trees, and why Bloom Filters are critical for LSM read speed.',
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
    codeBlueprints: [
      {
        title: 'Minimal LSM MemTable + SSTable Flush',
        language: 'TypeScript',
        caption: 'Buffers sorted writes in memory + WAL, flushing sequentially when MemTable reaches threshold.',
        code: `class MiniLsmStore {
  private mem = new Map<string, string | null>(); // null = tombstone
  private sstables: Array<Map<string, string | null>> = [];

  put(key: string, val: string) {
    this.appendWal(key, val);
    this.mem.set(key, val);
    if (this.mem.size >= 1000) this.flushMemTable();
  }
  get(key: string): string | null {
    if (this.mem.has(key)) return this.mem.get(key)!;
    for (let i = this.sstables.length - 1; i >= 0; i--) {
      if (this.sstables[i].has(key)) return this.sstables[i].get(key)!;
    }
    return null;
  }
  private appendWal(_k: string, _v: string) {}
  private flushMemTable() { this.sstables.push(this.mem); this.mem = new Map(); }
}`,
      },
      {
        title: 'PostgreSQL B-Tree Index Tuning',
        language: 'sql',
        caption: 'Use fillfactor < 100 on update-heavy B-Tree indexes to leave headroom and reduce HOT page splits.',
        code: `CREATE INDEX idx_orders_status ON orders (tenant_id, created_at DESC)
WITH (fillfactor = 85);

-- Check B-Tree leaf bloat & page density
SELECT pg_size_pretty(pg_relation_size('idx_orders_status'));`,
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
    order: 11,
    title: 'Caching Strategies & Eviction Policies',
    subtitle: 'Read/write topologies, LRU vs. LFU eviction mechanics, and surviving thundering herd cache stampedes.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'caching',
    tags: ['Cache-Aside', 'Write-Through', 'Write-Back', 'LRU', 'LFU', 'Cache Stampede'],
    beginnerSummary:
      'Caching stores hot database answers in RAM so reads take <1ms instead of 15ms. Smart eviction (LRU/LFU) and request coalescing stop database meltdowns when keys expire.',
    mentalModel:
      'A cache is a tiny, fast, volatile mirror of slow storage; choosing how writes sync and which cold key gets evicted determines both freshness and hit rate.',
    everydayAnalogy: {
      title: 'A Chef’s Countertop Prep Bowl vs. Walking to the Pantry',
      story:
        'Your countertop holds only 4 bowls (RAM cache); the pantry holds everything (Database). If you toss out whichever bowl wasn’t touched last (LRU), a one-time guest asking for 4 exotic spices pushes salt and pepper off the counter! Counting how often ingredients are used (LFU) protects your everyday salt.',
      mapping: [
        { realWorld: 'Small countertop holding 4 bowls', concept: 'Bounded RAM Cache' },
        { realWorld: 'Evicting the least recently used bowl', concept: 'LRU Eviction' },
        { realWorld: 'Protecting everyday salt from 1-time spices', concept: 'LFU / W-TinyLFU' },
        { realWorld: '1 cook fetching eggs for 50 orders at once', concept: 'Singleflight Coalescing' },
      ],
    },
    predictPrompt: {
      question:
        'A hot profile key (accessed 10,000 times) expires at 12:00:00 while 1,500 users request that profile in the same millisecond. Without protection, how many queries hit the database?',
      options: ['Only 1 query', 'All 1,500 queries slam the DB at once (Cache Stampede)', 'Redis automatically freezes the requests for 60s'],
      correctIndex: 1,
      reveal: 'Every caller sees a cache miss simultaneously and runs the identical heavy SQL query—unless collapsed with Singleflight or Lease tokens!',
    },
    architectureProfile: {
      readLatency: '0.3–1 ms (Redis Hit)',
      writeLatency: '0.4 ms (Write-Back) · 8 ms (Write-Through)',
      throughputCeiling: '150K+ ops/sec per Redis shard',
      stateFootprint: 'Hot working set (5%–20% of DB)',
      blastRadius: 'Cache avalanche or stampede shifts 100% of read QPS onto origin DB, causing instant saturation.',
      scaleBenchmark: '95% hit rate cuts origin DB load 20×',
    },
    glossary: {
      'Cache-Aside': 'App checks cache first; on miss, reads DB and populates cache lazily.',
      'Singleflight': 'Coalesces concurrent identical cache-miss fetches into one origin DB call.',
      'Cache Penetration': 'Repeated lookups for keys that do not exist in cache or DB; stopped by Bloom Filters or null caching.',
      'Cache Avalanche': 'Mass simultaneous key expiration causing a sudden spike of DB traffic; mitigated with jittered TTLs.',
    },
    feynmanPrompt:
      'Explain the difference between Cache Stampede, Cache Penetration, and Cache Avalanche, and one fix for each.',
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
        callout: {
          kind: 'warning',
          title: 'Never Leave Cache-Aside Unbounded or Un-Jittered',
          body: 'Synchronized TTL expiration causes simultaneous cache-miss avalanches, and missing keys without negative caching/Bloom filters turn bots into direct database DoS vectors.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Singleflight Coalesced Cache-Aside With TTL Jitter',
        language: 'Go',
        caption: 'Collapse 1,000 concurrent cache misses into 1 DB query and add random TTL jitter.',
        code: `func GetProfile(ctx context.Context, userID string) (*Profile, error) {
    if cached, ok := redisGet(ctx, "prof:"+userID); ok {
        return cached, nil
    }
    v, err, _ := sfGroup.Do(userID, func() (any, error) {
        row, err := dbQueryProfile(ctx, userID)
        if err != nil { return nil, err }
        jitter := time.Duration(rand.Intn(120)) * time.Second
        redisSet(ctx, "prof:"+userID, row, 15*time.Minute+jitter)
        return row, nil
    })
    if err != nil { return nil, err }
    return v.(*Profile), nil
}`,
      },
      {
        title: 'Redis Cache-Aside With Null Sentinel',
        language: 'Python',
        caption: 'Prevent cache penetration by caching short-TTL "__NULL__" sentinels for missing IDs.',
        code: `def get_item(item_id: str):
    val = redis.get(f"item:{item_id}")
    if val == "__NULL__":
        return None
    if val is not None:
        return json.loads(val)
    row = db.fetch_item(item_id)
    if row is None:
        redis.setex(f"item:{item_id}", 60, "__NULL__")  # stop penetration
        return None
    redis.setex(f"item:{item_id}", 900 + random.randint(0, 120), json.dumps(row))
    return row`,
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
    order: 12,
    title: 'Sharding, Partitioning & Consistent Hashing',
    subtitle: 'Horizontal data partitioning without massive rehashing storms when cluster nodes scale or fail.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'consistent-hashing',
    tags: ['Sharding', 'Consistent Hashing', 'Virtual Nodes', 'Hot Partition', 'Rebalancing'],
    beginnerSummary:
      'When data grows too large for one database or cache, we split keys across servers. Consistent Hashing arranges servers on a circle so adding a new machine moves only ~1/N of keys.',
    mentalModel:
      'Naive hash(key) % N reshuffles nearly 100% of keys when N changes; placing both servers and keys on a 360° hash ring moves only ~1/N keys when a node joins or leaves.',
    everydayAnalogy: {
      title: 'Musical Chairs Around a Clock Face',
      story:
        'If 3 kids divide chores by counting `choreNumber % 3`, adding a 4th kid changes almost everyone’s assignments. Instead, assign each kid 50 random spots around a clock face: any new chore goes to the next kid clockwise, so adding a 4th kid only moves ~25% of chores.',
      mapping: [
        { realWorld: '12-hour circular clock face', concept: 'Hash Ring [0, 2^32)' },
        { realWorld: 'Each kid holding 50 clock spots', concept: 'Virtual Nodes (vnodes)' },
        { realWorld: 'Walking clockwise to first name', concept: 'Ring Binary Search Lookup' },
        { realWorld: '1 viral chore everyone wants', concept: 'Celebrity Hot Partition' },
      ],
    },
    predictPrompt: {
      question:
        'You shard 10 million cached keys across 4 Redis nodes using `hash(key) % 4`. When you add a 5th Redis node (`% 5`), roughly what percentage of keys map to a different node?',
      options: ['20% (1/5)', '~80% of all keys (massive cache miss storm!)', '0%'],
      correctIndex: 1,
      reveal: 'Modulo N shifts almost every remainder when N changes from 4 to 5—moving ~80% of keys and slamming your database!',
    },
    architectureProfile: {
      readLatency: '0.1 µs ring lookup + 0.5 ms shard hop',
      writeLatency: '0.5–3 ms single-shard write',
      throughputCeiling: 'Scales linearly with N shards',
      stateFootprint: 'O(V) virtual ring entries in client RAM',
      blastRadius: 'Single shard crash loses 1/N keys; celebrity key without salting still hot-spots 1 shard.',
      scaleBenchmark: '150 vnodes/node keeps skew < 5%',
    },
    glossary: {
      'Consistent Hashing': 'Partitioning scheme mapping both keys and nodes onto a ring so resizing moves only ~K/N keys.',
      'Virtual Nodes (Vnodes)': 'Mapping each physical server to many positions on the hash ring to smooth load distribution.',
      'Hot Partition': 'A single shard overloaded because one celebrity key receives disproportionate QPS.',
      'Key Salting': 'Appending a random suffix (key#0..9) to split a single hot key across multiple shards.',
    },
    feynmanPrompt:
      'Why does modulo hashing fail when clusters resize, and how do Virtual Nodes improve Consistent Hashing?',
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
    codeBlueprints: [
      {
        title: 'Consistent Hash Ring Lookup (Binary Search)',
        language: 'TypeScript',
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
      {
        title: 'Hot-Key Salting for Celebrity Partitioning',
        language: 'Python',
        caption: 'Spread high-write celebrity counters across 10 shards and aggregate on read.',
        code: `def increment_celebrity_counter(user_id: str, shard_client, salt_buckets=10):
    bucket = random.randrange(salt_buckets)
    salted_key = f"{user_id}#b{bucket}"
    shard_client.incr(salted_key)

def read_celebrity_counter(user_id: str, shard_client, salt_buckets=10) -> int:
    keys = [f"{user_id}#b{b}" for b in range(salt_buckets)]
    return sum(shard_client.mget_values(keys))`,
      },
    ],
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
    order: 13,
    title: 'Replication: Single-Leader, Multi-Leader & Quorums',
    subtitle: 'Keeping copies of data durable across failures and understanding the W + R > N quorum guarantee.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'replication-quorum',
    tags: ['Replication', 'Quorum', 'W+R>N', 'Stale Read', 'Read Repair'],
    beginnerSummary:
      'Storing copies of data on 3 machines protects against disk failures, and choosing how many copies must agree on reads (R) and writes (W) lets you trade speed for freshness.',
    mentalModel:
      'Replication buys durability and read scale, but replication lag creates a window where followers lag the leader—unless read and write quorums overlap (W + R > N).',
    everydayAnalogy: {
      title: 'Three Coaches Updating Playbooks',
      story:
        'Imagine 3 assistant coaches (N=3) tracking the latest play. If the head coach writes the new play on at least 2 clipboards (W=2) and any player checks at least 2 clipboards (R=2), they are mathematically guaranteed to see at least one clipboard with the new play!',
      mapping: [
        { realWorld: 'Total 3 clipboards in the locker room', concept: 'Replication Factor N = 3' },
        { realWorld: 'Updating at least 2 clipboards on write', concept: 'Write Quorum W = 2' },
        { realWorld: 'Checking 2 clipboards and picking newest', concept: 'Read Quorum R = 2' },
        { realWorld: 'Copying new play onto an outdated clipboard', concept: 'Read Repair' },
      ],
    },
    predictPrompt: {
      question:
        'In a leaderless database with N = 5 replicas, writes wait for W = 2 confirmations. What is the smallest read quorum R that guarantees seeing the newest write?',
      options: ['R = 2', 'R = 3', 'R = 4'],
      correctIndex: 2,
      reveal: 'W + R > N ⇒ 2 + R > 5 ⇒ R >= 4! With R = 3, the read could hit the 3 replicas that missed the write.',
    },
    architectureProfile: {
      readLatency: '1 ms (R=1) · 4–15 ms (Quorum)',
      writeLatency: '1 ms (async) · 5–20 ms (W=Quorum)',
      throughputCeiling: 'Reads scale with follower count',
      stateFootprint: 'N× storage (typically N = 3)',
      blastRadius: 'Async follower failure or lag causes stale reads; W+R<=N forfeits read-your-own-writes.',
      scaleBenchmark: 'N=3, W=2, R=2 tolerates 1 dead replica',
    },
    glossary: {
      'Replication Lag': 'Time delay between a Primary committing a write and an async Follower applying it.',
      'Quorum (W + R > N)': 'Pigeonhole condition ensuring read and write replica subsets overlap by at least one node.',
      'Read Repair': 'Mechanism where a coordinator detects an outdated replica during a read and pushes the newer value.',
      'Hinted Handoff': 'Temporary storage of missed writes on a neighbor node when a target replica is briefly offline.',
    },
    feynmanPrompt:
      'Prove intuitively why W + R > N guarantees fresh reads and describe one scenario where replication lag still surprises users.',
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
    codeBlueprints: [
      {
        title: 'Dynamo-Style Quorum Coordinator Read + Repair',
        language: 'TypeScript',
        caption: 'Queries R replicas in parallel, returns the highest version, and asynchronously repairs stale nodes.',
        code: `async function quorumRead(key: string, replicas: Replica[], R: number) {
  const responses = await Promise.all(replicas.slice(0, R).map((r) => r.get(key)));
  const latest = responses.reduce((a, b) => (b.version > a.version ? b : a));
  for (const resp of responses) {
    if (resp.version < latest.version) {
      void resp.replica.put(key, latest.value, latest.version); // async Read Repair
    }
  }
  return latest;
}`,
      },
      {
        title: 'Read-Your-Own-Writes Primary Pinning',
        language: 'Python',
        caption: 'Route a user’s reads to the Primary for 5s right after they perform a mutation.',
        code: `def read_profile(user_id: str, viewer_id: str):
    if redis.exists(f"ryw:{viewer_id}") and viewer_id == user_id:
        return primary_db.fetch_profile(user_id)
    return read_replica_db.fetch_profile(user_id)`,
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
