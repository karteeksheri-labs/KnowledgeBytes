import type { ConceptLesson } from '@/types/course';

export const module4DataLessons: ConceptLesson[] = [
  {
    id: 'sd-22',
    slug: 'full-text-search-vector-indexes',
    moduleId: 'search-data',
    order: 14,
    title: 'Full-Text Search & Vector Indexes (Inverted, HNSW & Hybrid RRF)',
    subtitle: 'Combining exact BM25 keyword retrieval with semantic HNSW approximate nearest neighbors using Reciprocal Rank Fusion.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'search-indexing',
    tags: ['Inverted Index', 'BM25', 'HNSW', 'Vector Search', 'RRF', 'Embeddings'],
    beginnerSummary:
      'Keyword search flips text into a back-of-the-book Inverted Index for instant exact matches, while Vector search maps meaning onto 3D coordinates and uses HNSW graphs—and Hybrid RRF fuses both.',
    mentalModel:
      'Inverted indexes crush exact names, SKUs, and error codes (BM25); HNSW vector indexes capture semantic synonyms; Reciprocal Rank Fusion (RRF) merges their rankings cleanly without calibrating scores.',
    everydayAnalogy: {
      title: 'Cookbook Back-of-Book Index vs. Taste-Map Compass',
      story:
        'If you search for "cardamom", the back-of-the-book index (Inverted Index) jumps straight to Page 42! But if you ask for "warm cozy winter dessert", that exact phrase is nowhere in the book—a Taste-Map Compass (Vector HNSW) finds spiced apple pie nearby in flavor space. Combining both gives you exact hits AND smart synonyms.',
      mapping: [
        { realWorld: 'Alphabetical word → page numbers list', concept: 'Inverted Index (Lucene/BM25)' },
        { realWorld: 'Placing recipes on a flavor/texture map', concept: 'Dense Vector Embeddings' },
        { realWorld: 'Express highway skipping across map layers', concept: 'HNSW Multi-Layer Graph' },
        { realWorld: 'Blending two judges’ top-10 lists fairly', concept: 'Reciprocal Rank Fusion (RRF)' },
      ],
    },
    predictPrompt: {
      question:
        'A user searches your developer docs for exact error code `ERR_OOM_KILLED_137` vs. "container ran out of memory". Why do production search engines run BOTH BM25 and Vector search via RRF?',
      options: [
        'Because Vector embeddings cannot store numbers',
        'Vector models blur exact rare IDs/SKUs (where BM25 excels), while BM25 misses paraphrases/synonyms (where Vectors excel)!',
        'RRF halves disk usage',
      ],
      correctIndex: 1,
      reveal: 'Lexical BM25 nails exact identifiers/acronyms; semantic vectors bridge vocabulary gaps. Hybrid RRF captures both!',
    },
    architectureProfile: {
      readLatency: '5–25 ms (HNSW + BM25)',
      writeLatency: '100 ms – 1s (NRT segment refresh)',
      throughputCeiling: '10K+ QPS per sharded search node',
      stateFootprint: 'RAM-heavy HNSW graph (~1.5× raw vectors)',
      blastRadius: 'Unbounded `efSearch` spikes CPU/p99; oversized shards stall scatter-gather queries.',
      scaleBenchmark: 'HNSW Recall@10 >96% in <15ms on 10M vectors',
    },
    glossary: {
      'Inverted Index': 'Mapping from normalized term tokens to sorted lists of document IDs (postings lists) for fast lexical lookup.',
      'BM25': 'Probabilistic keyword ranking formula weighing term frequency (with saturation) and inverse document rarity.',
      'HNSW': 'Hierarchical Navigable Small World graph—multi-layer skip-list graph enabling O(log N) approximate nearest neighbor search.',
      'RRF (Reciprocal Rank Fusion)': 'Rank-aggregation formula `Σ 1 / (k + rank)` combining lexical and vector results without score normalization.',
    },
    feynmanPrompt:
      'Why does Hybrid Search (BM25 + HNSW + RRF) outperform either keyword-only or vector-only search in real products?',
    keyTakeaways: [
      'Inverted Indexes (Elasticsearch/OpenSearch/Lucene) tokenize text into immutable segments refreshed Near-Real-Time (every ~1s).',
      'HNSW builds layered proximity graphs in RAM where `efSearch` tunes the recall-vs-latency trade-off at query time.',
      'Reciprocal Rank Fusion (`1 / (60 + rank)`) combines uncalibrated BM25 and cosine similarity ranks reliably.',
    ],
    experiments: [
      {
        id: 'exp-search-1',
        title: 'See Exact Lexical BM25 Dominance',
        instruction: 'Select preset `Exact: "raft quorum"` and compare BM25 vs. Cosine columns.',
        observation: 'Exact keyword matches boost the Raft and Quorum docs straight to the top via the Inverted Index.',
      },
      {
        id: 'exp-search-2',
        title: 'See Semantic Recall & Tune efSearch',
        instruction: 'Select `Semantic: "AI answer caching"` and slide `efSearch` up past 96.',
        observation: 'Zero exact keywords match, yet Cosine Vector retrieval finds "RAG Gateway Token Caching" while Recall@10 climbs >96%.',
      },
      {
        id: 'exp-search-3',
        title: 'Fuse Signals With Hybrid RRF',
        instruction: 'Switch preset to `Hybrid RRF Fusion`.',
        observation: 'RRF balances lexical hits and semantic proximity into one coherent ranking table.',
      },
    ],
    sections: [
      {
        id: 'inverted-vs-hnsw',
        title: 'Inverted Indexes (BM25) vs. HNSW Vector Graphs',
        paragraphs: [
          'Traditional SQL `LIKE "%raft%"` scans every row O(N). An Inverted Index tokenizes, lowercases, and stems words into a dictionary pointing to sorted document ID postings lists. Intersecting two terms takes microseconds, and BM25 ranks documents higher when rare query terms appear.',
          'Dense embeddings (e.g., 1536-dim float32 vectors) place concepts into continuous geometry. Brute-force k-NN compares against all N vectors O(N×D). HNSW solves this by layering sparse "expressway" links at the top and dense neighborhood links at the bottom—walking greedily to near-exact neighbors in milliseconds.',
        ],
      },
      {
        id: 'hybrid-rrf',
        title: 'Why Hybrid RRF Beats Pure Vector Search',
        paragraphs: [
          'Because BM25 scores range `[0, 30+]` while cosine similarity stays `[-1, 1]`, raw score addition breaks. Reciprocal Rank Fusion ignores raw magnitudes and sums `1 / (k + rank)` across lists (commonly `k = 60`), promoting documents ranked well by either or both retrievers.',
        ],
        callout: {
          kind: 'formula',
          title: 'Reciprocal Rank Fusion (RRF)',
          body: 'RRF_score(doc) = 1 / (60 + rank_BM25) + 1 / (60 + rank_Vector)',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Hybrid BM25 + Vector Reciprocal Rank Fusion',
        language: 'TypeScript',
        caption: 'Fuses ranked document lists from Elasticsearch BM25 and Qdrant/pgvector HNSW without score calibration.',
        code: `export function reciprocalRankFusion(lists: string[][], k = 60): Array<{ id: string; score: number }> {
  const scores = new Map<string, number>();
  for (const rankedIds of lists) {
    rankedIds.forEach((docId, idx) => {
      const prev = scores.get(docId) ?? 0;
      scores.set(docId, prev + 1 / (k + idx + 1));
    });
  }
  return [...scores.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
}`,
      },
      {
        title: 'PostgreSQL pgvector HNSW + FTS Hybrid Query',
        language: 'sql',
        caption: 'Combine GIN full-text index and HNSW cosine index inside Postgres with an RRF CTE.',
        code: `WITH lex AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY ts_rank(tsv, plainto_tsquery(:q)) DESC) AS r
  FROM docs WHERE tsv @@ plainto_tsquery(:q) LIMIT 20
), vec AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY embedding <=> :q_vec) AS r
  FROM docs ORDER BY embedding <=> :q_vec LIMIT 20
)
SELECT COALESCE(lex.id, vec.id) AS id,
       COALESCE(1.0 / (60 + lex.r), 0) + COALESCE(1.0 / (60 + vec.r), 0) AS rrf
FROM lex FULL OUTER JOIN vec ON lex.id = vec.id
ORDER BY rrf DESC LIMIT 10;`,
      },
    ],
    tradeOffs: [
      {
        approach: 'BM25 Inverted Index',
        pros: 'Exact SKU/error-code precision, tiny disk/RAM footprint, fast filtering.',
        cons: 'Fails on synonyms/paraphrases ("car" vs "automobile") unless manually expanded.',
        bestFor: 'Logs, e-commerce SKUs, exact legal/code search.',
      },
      {
        approach: 'Hybrid BM25 + HNSW (RRF)',
        pros: 'Captures both exact identifiers and semantic intent with zero manual tuning.',
        cons: 'HNSW graphs consume large RAM (mitigate with Scalar/Product Quantization int8/binary).',
        bestFor: 'RAG knowledge bases, modern product search, support copilots.',
      },
    ],
    productionCases: [
      {
        company: 'Elasticsearch / OpenSearch',
        system: 'Lucene Segments + HNSW',
        detail: 'Maintains immutable inverted-index segments alongside per-segment HNSW graphs so pre-filtered vector queries stay fast.',
      },
      {
        company: 'Notion / Perplexity',
        system: 'Hybrid Lexical + Semantic Retrieval',
        detail: 'Combines BM25 keyword matching with dense embeddings and cross-encoder reranking to prevent missed proper nouns in RAG.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why does HNSW store graphs across multiple hierarchical layers?',
        options: [
          'To encrypt embeddings at rest',
          'Upper sparse layers act as expressways across the vector space before zooming into dense local neighbors',
          'To replace PostgreSQL B-Trees',
          'To delete duplicate documents automatically',
        ],
        correctIndex: 1,
        explanation: 'Multi-layer skip-list routing lets queries leap close to the target in logarithmic hops before refining locally.',
      },
      {
        id: 'q2',
        prompt: 'What problem does Reciprocal Rank Fusion (RRF) solve when combining BM25 and Vector Search?',
        options: [
          'It translates embeddings into SQL tables',
          'It merges results cleanly using rank positions (`1/(k+rank)`) because raw BM25 and cosine scales are incompatible',
          'It compresses 1536-dim vectors to 1 bit',
          'It eliminates the need for indexes',
        ],
        correctIndex: 1,
        explanation: 'RRF depends strictly on ordinal rank, avoiding brittle manual weights between unbounded BM25 and [-1,1] cosine scores.',
      },
      {
        id: 'q3',
        prompt: 'What happens when you increase the query-time `efSearch` knob in an HNSW index?',
        options: [
          'Recall improves toward 100%, while query latency increases',
          'Disk storage doubles immediately',
          'BM25 stops tokenizing text',
          'Latency drops to 0ms',
        ],
        correctIndex: 0,
        explanation: 'Larger `efSearch` explores a wider candidate beam during graph traversal, trading CPU milliseconds for higher recall.',
      },
    ],
  },
  {
    id: 'sd-23',
    slug: 'blob-storage-object-stores',
    moduleId: 'search-data',
    order: 15,
    title: 'Blob Storage, S3 Internals & Erasure Coding',
    subtitle: 'Decoupling data planes with Presigned URLs and achieving eleven-nines durability at 1.5x overhead.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'object-storage',
    tags: ['S3', 'Object Storage', 'Presigned URL', 'Multipart Upload', 'Erasure Coding'],
    beginnerSummary:
      'Never stream large files through your web API servers—hand browsers a signed direct-to-S3 ticket (Presigned URL), and store chunks with Erasure Coding so 3 disks can die safely at half the cost of 3× copies.',
    mentalModel:
      'Decouple the control plane (metadata + Presigned URLs) from the byte plane (direct client-to-S3 streaming), and use Reed-Solomon `(k+m)` Erasure Coding to slash replication bills.',
    everydayAnalogy: {
      title: 'Warehouse Loading Dock Pass + Sudoku Parity Tiles',
      story:
        'If customers bring giant sofas through the boutique front desk (API server), the lobby jams immediately. Instead, the receptionist hands them a signed Loading Dock Pass (Presigned URL) to drop sofas straight at the warehouse! Inside, instead of storing 3 whole backup sofas, Sudoku-style math tiles (Erasure Coding) let you rebuild any missing pieces from the others.',
      mapping: [
        { realWorld: 'Signed loading-dock pass from front desk', concept: 'Presigned S3 Upload URL' },
        { realWorld: 'Delivering heavy boxes straight to warehouse', concept: 'Control/Data Plane Separation' },
        { realWorld: 'Storing 3 identical sofas in 3 rooms', concept: '3× Replication (300% cost)' },
        { realWorld: '6 data + 3 math parity tiles surviving 3 losses', concept: 'Reed-Solomon 6+3 (150% cost)' },
      ],
    },
    predictPrompt: {
      question:
        'You need to survive up to 3 simultaneous disk/rack failures on 100 TB of user videos. How much raw disk space does 3× Replication need vs. Reed-Solomon (6 data + 3 parity) Erasure Coding?',
      options: [
        '300 TB vs 150 TB (and 3× only survives 2 losses, whereas 6+3 survives 3 losses!)',
        '150 TB vs 300 TB',
        'Both need 300 TB',
      ],
      correctIndex: 0,
      reveal: 'Reed-Solomon (6+3) needs only (6+3)/6 = 1.5× (150 TB) yet tolerates any 3 lost shards—beating 3× replication on BOTH cost and durability!',
    },
    architectureProfile: {
      readLatency: '15–60 ms TTFB (S3) · 8 ms (CloudFront)',
      writeLatency: 'Presigned direct streaming + metadata commit',
      throughputCeiling: '100+ Gbps per bucket prefix',
      stateFootprint: '1.5× raw bytes (Reed-Solomon 6+3)',
      blastRadius: 'Proxying large blobs through API servers OOM-crashes web fleets during traffic spikes.',
      scaleBenchmark: 'S3 durability: 99.999999999% (11 nines)',
    },
    glossary: {
      'Presigned URL': 'Time-limited HMAC-signed URL granting a client direct PUT/GET access to one S3 object without exposing AWS keys.',
      'Multipart Upload': 'Splitting large files into 5–50 MB parts uploaded concurrently and resumable on failure.',
      'Erasure Coding': 'Splitting data into `k` data + `m` parity shards via polynomial math so any `k` shards reconstruct the original object.',
      'Control vs Data Plane': 'Separating lightweight auth/metadata APIs from heavy multi-GB binary byte transfers.',
    },
    feynmanPrompt:
      'Explain why Presigned URLs protect API tiers and how Reed-Solomon (k+m) achieves higher durability at lower cost than 3× replication.',
    keyTakeaways: [
      'Never proxy large user uploads/downloads through Node/Python/Go web workers—issue short-lived Presigned URLs.',
      'Use Multipart Uploads (>100 MB) so mobile drops resume from the failed 10 MB chunk instead of restarting from 0%.',
      'Erasure Coding (`k` data + `m` parity) cuts storage bills from 3.0× down to 1.3×–1.5× for cold/warm petabyte blobs.',
    ],
    experiments: [
      {
        id: 'exp-blob-1',
        title: 'Relieve API Server RAM With Presigned URLs',
        instruction: 'Click "Proxy Through API Server" vs. "Direct Presigned S3 Upload".',
        observation: 'API Tier RAM drops from ~1,920 MB down to ~10 MB because binary streams bypass app workers entirely!',
      },
      {
        id: 'exp-blob-2',
        title: 'Halve Storage Bills With Reed-Solomon (6+3)',
        instruction: 'Switch preset from "3× Replication (300 TB)" to "Reed-Solomon 6+3 (150 TB)".',
        observation: 'Storage overhead drops from 3.0× to 1.5× while increasing tolerated shard failures from 2 to 3!',
      },
      {
        id: 'exp-blob-3',
        title: 'Survive Multi-Disk Failure',
        instruction: 'Click "Kill Disk Shard" 3 times under 6+3 Erasure Coding, then a 4th time.',
        observation: 'Up to 3 dead shards reconstruct cleanly from parity; losing a 4th (> m=3) causes DATA LOST.',
      },
    ],
    sections: [
      {
        id: 'presigned-and-multipart',
        title: 'Control vs. Data Plane: Presigned Multipart Uploads',
        paragraphs: [
          'If 500 users upload 100 MB videos through your REST API pods, each pod ties up sockets, buffers memory, and pays double network bandwidth (Ingress + Egress to S3).',
          'Instead, the client calls `POST /uploads/init` (200 bytes JSON). Your API authenticates the user, records a `PENDING` metadata row in Postgres, and returns an HMAC-signed S3 Presigned URL valid for 5 minutes. The browser uploads straight to S3, and an S3 event notification or completion callback marks the file `READY`.',
        ],
      },
      {
        id: 'erasure-coding-internals',
        title: 'Inside Object Stores: Metadata Partitioning & Erasure Coding',
        paragraphs: [
          'Object stores separate the Metadata Index (mapping `bucket/key` → shard placements on Paxos/Raft-replicated range servers) from immutable Chunk Servers storing 64 MB blocks.',
          'Hot small metadata benefits from 3× replication for microsecond reads, while multi-MB blobs use Reed-Solomon `(k, m)` Erasure Coding: split data into `k=6` chunks, compute `m=3` parity chunks, and spread all 9 across 9 failure domains. Any 6 of 9 recover the full object at just 1.5× disk cost.',
        ],
        callout: {
          kind: 'formula',
          title: 'Erasure Coding Overhead & Tolerance',
          body: 'Storage Factor = (k + m) / k  ·  Max Simultaneous Shard Failures Tolerated = m',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Issue Presigned S3 Upload URL (AWS SDK v3)',
        language: 'TypeScript',
        caption: 'Grant direct client upload permissions for 300 seconds with strict content-length and key prefix enforcement.',
        code: `import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function createUploadUrl(s3: S3Client, userId: string, fileId: string) {
  const cmd = new PutObjectCommand({
    Bucket: "kb-media-uploads",
    Key: \`users/\${userId}/\${fileId}.mp4\`,
    ContentType: "video/mp4",
  });
  return getSignedUrl(s3, cmd, { expiresIn: 300 });
}`,
      },
      {
        title: 'XOR Parity Erasure Coding Intuition (k=2, m=1)',
        language: 'Python',
        caption: 'Toy parity recovery showing how XOR recovers any single missing data chunk.',
        code: `d1, d2 = b"ABCD", b"WXYZ"
parity = bytes(a ^ b for a, b in zip(d1, d2))

# Suppose d2 is lost on a dead drive — recover d2 from d1 ^ parity:
recovered_d2 = bytes(a ^ b for a, b in zip(d1, parity))
assert recovered_d2 == d2`,
      },
    ],
    tradeOffs: [
      {
        approach: '3× Replication',
        pros: 'Zero CPU encode/decode overhead, instant read without reconstructing chunks.',
        cons: '200% storage overhead (300 TB for 100 TB raw).',
        bestFor: 'Hot small objects (<1 MB), metadata indexes, low-latency DB WALs.',
      },
      {
        approach: 'Reed-Solomon Erasure Coding (e.g., 6+3 or 10+4)',
        pros: '40%–50% cheaper disk footprint with higher fault tolerance.',
        cons: 'Higher CPU & cross-rack network rebuild cost on degraded reads.',
        bestFor: 'Images, videos, backups, Parquet data lakes (petabyte scale).',
      },
    ],
    productionCases: [
      {
        company: 'AWS S3 / Backblaze B2',
        system: 'Shard-Spread Reed-Solomon',
        detail: 'Distributes data and parity shards across independent power/network racks and Availability Zones to deliver 11 nines of durability.',
      },
      {
        company: 'Dropbox',
        system: 'Magic Pocket (Block + Erasure Coding)',
        detail: 'Deduplicates 4 MB content-addressed blocks and encodes cold extents with erasure coding across custom dense storage servers.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why should user file uploads go directly to S3 via Presigned URLs instead of streaming through web API servers?',
        options: [
          'S3 does not support HTTPS otherwise',
          'Bypassing API servers prevents socket/RAM exhaustion and eliminates double bandwidth charges',
          'Presigned URLs make files smaller automatically',
          'Browsers cannot send multipart forms to APIs',
        ],
        correctIndex: 1,
        explanation: 'Separating control plane (auth/URL signing) from data plane (binary upload) keeps API servers lightweight and stateless.',
      },
      {
        id: 'q2',
        prompt: 'A storage cluster uses (8 data + 4 parity) Reed-Solomon Erasure Coding. How many shards can fail simultaneously without losing data, and what is the storage multiplier?',
        options: [
          'Up to 4 shards; 1.5× storage',
          'Up to 8 shards; 1.5× storage',
          'Up to 4 shards; 3.0× storage',
          'Up to 2 shards; 1.25× storage',
        ],
        correctIndex: 0,
        explanation: 'Max tolerated losses = m = 4; overhead = (8+4)/8 = 1.5×.',
      },
      {
        id: 'q3',
        prompt: 'Why use Multipart Upload for a 4 GB video file?',
        options: [
          'It disables TLS checks',
          'Chunks upload in parallel and a dropped connection only retries the failed 10 MB part',
          'It converts MP4 to PNG',
          'It stores files inside cookies',
        ],
        correctIndex: 1,
        explanation: 'Multipart uploads give parallel throughput and part-level resumability.',
      },
    ],
  },
  {
    id: 'sd-25',
    slug: 'oltp-vs-olap-cdc-lakehouse',
    moduleId: 'search-data',
    order: 16,
    title: 'OLTP vs. OLAP, WAL CDC & Columnar Lakehouses',
    subtitle: 'Isolating transactional checkouts from analytical scans via Debezium CDC and columnar Parquet/ClickHouse stores.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'cdc-analytics',
    tags: ['OLTP', 'OLAP', 'Columnar Storage', 'Debezium', 'CDC', 'Parquet'],
    beginnerSummary:
      'Transactional databases (OLTP) store full rows together for fast order checkouts, whereas analytics warehouses (OLAP) group columns together for 10x faster aggregates fed via CDC.',
    mentalModel:
      'Never run heavy `GROUP BY` analytics directly against your checkout OLTP database; stream committed WAL changes via Debezium CDC into compressed columnar OLAP storage.',
    everydayAnalogy: {
      title: 'Cash Register Receipt Tape vs. Tax Spreadsheet Columns',
      story:
        'A cash register (OLTP) writes one full receipt row per shopper (time, name, items, tax, card) as fast as possible. At month-end, if you want to sum just the Tax column across 10 million receipts, reading every customer’s name and address wastes 90% of your effort! Flipping the notebook sideways so all Tax numbers sit together in one compressed column (OLAP) finishes 20× faster.',
      mapping: [
        { realWorld: 'Recording one shopper receipt at checkout', concept: 'Row-Oriented OLTP (Postgres)' },
        { realWorld: 'Notebook grouping all Tax values together', concept: 'Columnar OLAP (Parquet / ClickHouse)' },
        { realWorld: 'Carbon copy of cash-register tape', concept: 'WAL + Debezium CDC Stream' },
        { realWorld: '100 identical $0.00 taxes written as "100×$0"', concept: 'Run-Length Encoding (RLE)' },
      ],
    },
    predictPrompt: {
      question:
        'Your orders table has 24 wide columns (including JSON shipping addresses and notes), and an analyst runs `SELECT SUM(amount) FROM orders` on your live PostgreSQL Primary. What happens?',
      options: [
        'Postgres reads only the `amount` bytes from disk',
        'Postgres loads full 8 KB row-oriented heap pages (all 24 columns!), evicting hot checkout pages from RAM and spiking checkout p99!',
        'Postgres automatically converts the table to Parquet',
      ],
      correctIndex: 1,
      reveal: 'Row stores read whole row pages from disk and blow away the shared buffer pool—hurting live customer transactions!',
    },
    architectureProfile: {
      readLatency: '5 ms (OLTP point) · 80 ms (OLAP 100M scan)',
      writeLatency: '2 ms (OLTP) · 300–900 ms (CDC micro-batch)',
      throughputCeiling: '10×–50× scan speedup on columnar OLAP',
      stateFootprint: '3×–5× smaller in compressed Parquet',
      blastRadius: 'Running BI dashboards on OLTP Primary evicts buffer pool and stalls production writes.',
      scaleBenchmark: 'Querying 2 of 24 cols cuts I/O >20×',
    },
    glossary: {
      'OLTP': 'Online Transaction Processing—row-oriented databases optimized for high-concurrency point reads/writes and ACID.',
      'OLAP': 'Online Analytical Processing—columnar engines optimized for scanning millions of rows across a few columns.',
      'CDC (Change Data Capture)': 'Reading database WAL/binlog events continuously (e.g., via Debezium) to stream commits without polling SQL tables.',
      'Columnar Projection': 'Skipping unqueried columns on disk so `SUM(price)` never reads `description` or `address` blocks.',
    },
    feynmanPrompt:
      'Explain why columnar storage compresses better and scans faster for analytics, and why WAL CDC beats periodic `SELECT * WHERE updated_at > ?` polling.',
    keyTakeaways: [
      'Row stores excel at reading/writing whole entities (`WHERE order_id = 42`); Column stores excel at aggregating 2 columns over 100M rows.',
      'Columnar blocks pack identical data types together, unlocking massive Run-Length Encoding (RLE) & Dictionary compression.',
      'Log-based CDC (Debezium + Kafka) captures deletes and updates straight from the DB WAL with minimal primary CPU overhead.',
    ],
    experiments: [
      {
        id: 'exp-cdc-1',
        title: 'Observe OLTP Checkout Contention',
        instruction: 'Keep "Query OLTP Directly" selected and observe Checkout OLTP p99.',
        observation: 'Scanning all 24 columns across 12M row pages evicts hot pages and drives checkout p99 to 186ms+!',
      },
      {
        id: 'exp-cdc-2',
        title: 'Isolate Analytics With Debezium CDC',
        instruction: 'Switch preset to "Debezium CDC → Columnar OLAP".',
        observation: 'WAL streaming feeds Parquet/ClickHouse in ~395ms while OLTP checkout p99 snaps back down to 6ms.',
      },
      {
        id: 'exp-cdc-3',
        title: 'Measure Column Projection I/O Win',
        instruction: 'Lower Selected Columns from 12 down to 1.',
        observation: 'Scan reduction climbs sharply because columnar storage skips reading the other 23 columns completely.',
      },
    ],
    sections: [
      {
        id: 'row-vs-column',
        title: 'Row-Oriented OLTP vs. Column-Oriented OLAP',
        paragraphs: [
          'In PostgreSQL or MySQL, all 24 columns of row #1 sit next to each other on an 8 KB heap page. Fetching one user profile takes 1 disk seek. But summing `revenue` over 50M rows forces the CPU to haul all 24 columns off SSD into RAM.',
          'Columnar formats (Apache Parquet, Iceberg, ClickHouse) store all `revenue` values contiguously in one block, and all `country` values in another. Querying 2 columns reads only 2/24ths of data—and since neighboring column values share types and repeat (`US, US, US`), RLE and dictionary encoding shrink size 4×–10×.',
        ],
      },
      {
        id: 'cdc-over-polling',
        title: 'Why Log-Based CDC Beats SQL Polling ETL',
        paragraphs: [
          'Cron jobs running `SELECT * FROM orders WHERE updated_at > last_run` hammer the primary DB, miss hard `DELETE`s, and suffer clock-skew race conditions around in-flight transactions.',
          'Debezium attaches as a logical replication consumer to Postgres WAL / MySQL binlog, emitting immutable `before/after` change events into Kafka with sub-second lag, zero extra SQL queries, and full capture of deletes.',
        ],
        callout: {
          kind: 'insight',
          title: 'Open Table Formats (Iceberg / Delta Lake)',
          body: 'Modern Lakehouses layer Apache Iceberg over immutable S3 Parquet files to bring ACID snapshots, schema evolution, and time-travel SQL right onto cheap object storage.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Debezium Postgres WAL CDC Connector Config',
        language: 'json',
        caption: 'Streams committed row inserts/updates/deletes directly from Postgres logical replication slot to Kafka.',
        code: `{
  "name": "orders-pg-cdc",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "plugin.name": "pgoutput",
    "slot.name": "debezium_orders_slot",
    "table.include.list": "public.orders,public.payments",
    "topic.prefix": "cdc"
  }
}`,
      },
      {
        title: 'ClickHouse Materialized Columnar Projection',
        language: 'sql',
        caption: 'MergeTree columnar table sorted by (tenant_id, day) enabling sub-50ms dashboard rollups.',
        code: `CREATE TABLE orders_olap (
  tenant_id UInt32,
  created_day Date,
  country LowCardinality(String),
  amount_cents Int64
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(created_day)
ORDER BY (tenant_id, created_day);`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Read Replica SQL Analytics',
        pros: 'Zero new infrastructure; same SQL dialect as OLTP.',
        cons: 'Still row-oriented (slow scans across >50M rows); shares row-store bloat.',
        bestFor: 'Early-stage companies (<20M rows) needing simple BI.',
      },
      {
        approach: 'WAL CDC → Kafka → Columnar OLAP (ClickHouse/Iceberg)',
        pros: 'Complete workload isolation, 10×–50× faster aggregations, captures deletes cleanly.',
        cons: 'Eventual consistency (~0.5s–60s lag); extra CDC/streaming pipeline ops.',
        bestFor: 'High-scale SaaS dashboards, fraud analytics, financial reporting.',
      },
    ],
    productionCases: [
      {
        company: 'Uber / Netflix',
        system: 'Apache Iceberg + Flink CDC',
        detail: 'Streams petabytes of transactional changes from MySQL/Postgres via Kafka/Flink into Iceberg Parquet tables on S3.',
      },
      {
        company: 'Cloudflare',
        system: 'ClickHouse Analytics',
        detail: 'Ingests millions of HTTP telemetry events/sec into columnar MergeTree tables to render real-time customer traffic dashboards.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is a columnar store dramatically faster for `SELECT SUM(price) FROM sales` across 500M rows?',
        options: [
          'It disables ACID durability',
          'It reads and decompresses ONLY the `price` column blocks, skipping every other column on disk',
          'It stores everything in browser RAM',
          'It forces 2PC across shards',
        ],
        correctIndex: 1,
        explanation: 'Columnar projection avoids scanning irrelevant columns and enables SIMD vectorized aggregation over contiguous arrays.',
      },
      {
        id: 'q2',
        prompt: 'Why does Debezium WAL CDC outperform periodic `SELECT * WHERE updated_at > ?` cron jobs?',
        options: [
          'It runs zero heavy scan queries against OLTP tables and reliably captures hard DELETEs in commit order',
          'It deletes rows after reading them',
          'It eliminates Kafka partitions',
          'It converts integers to JSON strings',
        ],
        correctIndex: 0,
        explanation: 'Reading the sequential WAL replication stream avoids SQL query contention and never misses deletes or uncommitted-transaction races.',
      },
      {
        id: 'q3',
        prompt: 'What problem does Apache Iceberg / Delta Lake solve on top of raw S3 Parquet files?',
        options: [
          'Replacing HTTP with UDP',
          'Providing ACID snapshots, atomic manifest commits, and safe concurrent reads/writes over object storage',
          'Converting S3 into a Redis cache',
          'Running WebSockets inside SQL',
        ],
        correctIndex: 1,
        explanation: 'Table formats track versioned Parquet file manifests so writers never expose half-written directories to readers.',
      },
    ],
  },
];
