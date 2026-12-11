import { lessonFactory } from '../visualLesson';
import { databaseActivities } from './activities';

const lesson = lessonFactory(databaseActivities, 'Database Internals');

export const isolationLesson = lesson('db-versions', 3, 'Advanced', {
  id: 'db-isolation',
  title: 'Transaction isolation anomalies',
  subtitle: 'Run the same schedule at two isolation levels and compare what each transaction observes.',
  intuition: 'Two doctors each see a colleague on call and mark themselves off. If both decisions are based on the same old roster, the shift can end up uncovered.',
  model: 'A stable snapshot controls what a transaction reads. Serializable isolation also protects against committed outcomes that could not arise from any serial order.',
  analogy: {
    title: 'Two Doctors Taking Themselves Off-Call After Reading the Same Snapshot Roster',
    story: 'Under **Snapshot Isolation** (`REPEATABLE READ`), Alice checks the clipboard (`2 doctors on call`) and signs herself OFF (`row A`), while Bob concurrently sees the same clipboard (`2 doctors on call`) and signs himself OFF (`row B`). Because they edited *different rows*, neither triggers a row lock conflict—leaving ZERO doctors on call (**Write Skew**)! Only **Serializable (SSI)** detects that cross-row read-write dependency cycle and aborts one doctor.',
    mapping: [
      { realWorld: 'Seeing a colleague’s scribbled draft before erase', concept: 'Dirty Read (Prevented Above Read Uncommitted)' },
      { realWorld: 'Row count shifting mid-query after commit', concept: 'Phantom Read Under Read Committed' },
      { realWorld: 'Both editing separate rows off stale shared invariant', concept: 'Write Skew Anomaly Under Snapshot Isolation' },
    ],
  },
  feynmanPrompt: 'Explain why PostgreSQL Repeatable Read (Snapshot Isolation) prevents Phantoms yet still permits Write Skew, and how SSI detects Write Skew without locking reads.',
  terms: {
    'Dirty read': 'Reading another transaction’s uncommitted change.',
    'Nonrepeatable read': 'Reading the same row twice and seeing a different committed value.',
    'Phantom read': 'Running the same predicate twice and seeing the matching row set change due to another transaction.',
    'Write skew': 'Concurrent transactions read an overlapping condition and change separate rows, jointly violating an invariant.',
    Serializable: 'Isolation that guarantees successful transactions have an outcome equivalent to some serial execution.',
    'Serialization failure': 'An abort used to prevent an invalid concurrent outcome. The application can retry the whole transaction.',
    'Snapshot isolation': 'Reading from a transaction-level snapshot, with conflict rules for concurrent writes. PostgreSQL Repeatable Read implements this model.',
  },
  takeaways: [
    'PostgreSQL Read Committed can show nonrepeatable reads and phantoms. Its Repeatable Read prevents both in the shown schedules.',
    'A stable snapshot can still allow write skew. The modeled Serializable schedule aborts one writer.',
    'The dirty-read scenario uses a generic Read Uncommitted model. PostgreSQL maps that level to Read Committed.',
  ],
  deepDive: [
    'Compare the exact same schedule',
    'A dirty read exposes an uncommitted value, even if the writer later rolls it back. A nonrepeatable read compares the same row before and after a commit. A phantom compares the set matching a predicate, so an inserted row changes the second result.',
    'For write skew, each transaction observes two doctors on call and updates a different doctor. Both can commit under snapshot isolation, leaving zero on call. Serializable isolation instead requires the outcome of some serial order. This example picks B as the aborted transaction. A real engine can choose another victim, and retry must re-evaluate the on-call condition.',
  ],
  extraSections: [
    {
      id: 'db-isolation-ssi-vs-2pl',
      title: 'How PostgreSQL Prevents Write Skew With Serializable Snapshot Isolation (SSI)',
      paragraphs: [
        'Traditional Strict 2PL stops Write Skew by holding shared read/predicate range locks until commit—blocking concurrent readers and writers! PostgreSQL **SSI** instead lets transactions run fast on MVCC snapshots while tracking lightweight **SIREAD predicate locks** (`rw-antidependency` edges where `T1` read data later modified by `T2`).',
        'Whenever two consecutive dangerous `rw-antidependencies` form a pivot structure (`T1 →rw T2 →rw T3`), Postgres aborts one transaction with `SQLSTATE 40001 (could not serialize access)`—guaranteeing exact serial equivalence!',
      ],
      callout: {
        kind: 'insight',
        title: 'Two Practical Fixes for Write Skew',
        body: 'Either (1) run the transaction at `ISOLATION LEVEL SERIALIZABLE` with an app retry loop on `40001`, or (2) lock a shared parent anchor row (`SELECT ... FROM shifts WHERE shift_id = ? FOR UPDATE`) to serialize writers explicitly.',
      },
    },
  ],
  codeBlueprints: [
    {
      title: 'Stop Write Skew Using PostgreSQL Serializable Isolation',
      language: 'SQL',
      caption: 'SSI detects the dangerous cross-row read/write cycle between Dr. A and Dr. B and aborts one cleanly with SQLSTATE 40001.',
      code: `BEGIN ISOLATION LEVEL SERIALIZABLE;
  SELECT count(*) FROM doctors WHERE on_call = true; -- Sees 2
  -- Application verifies >= 2 remain before marking self off:
  UPDATE doctors SET on_call = false WHERE id = 'dr_alice';
COMMIT; -- Concurrent Dr. Bob receives: ERROR: could not serialize access (40001)`,
    },
    {
      title: 'Alternative Guard: Explicit Parent Anchor Lock Under Read Committed',
      language: 'SQL',
      caption: 'Lock the parent shift schedule row (`FOR UPDATE`) so concurrent updates serialize on one common row.',
      code: `BEGIN;
  SELECT id FROM schedules WHERE shift_date = '2026-12-11' FOR UPDATE;
  -- Only one transaction at a time inspects on_call count and updates a doctor
  UPDATE doctors SET on_call = false WHERE id = 'dr_alice';
COMMIT;`,
    },
  ],
  prediction: ['Can a stable snapshot alone prevent the modeled write skew?', ['Yes, because both snapshots agree', 'No, the two transactions modify different rows', 'Only when reading a row twice'], 1, 'The two writes do not conflict on a single row, although they jointly violate the rule.'],
  approaches: [
    ['Read Committed', 'Each statement sees a fresh committed view', 'Successive statements can see changes', 'Independent reads'],
    ['Repeatable Read', 'Stable snapshot for a multi-statement transaction', 'Can allow write skew', 'Consistent reporting'],
    ['Serializable', 'Successful outcomes agree with a serial order', 'Transactions may need retries', 'Cross-row invariants'],
  ],
  cases: [
    ['On-call scheduling', 'Cross-row staffing rule', 'Test the invariant under concurrent updates and retry a serialization failure from the beginning.'],
    ['Reporting', 'Stable predicate results', 'Use one snapshot when several statements must count and list the same committed rows.'],
  ],
  questions: [
    ['The same query returns one extra row after another transaction commits. What is that?', 'A phantom read', 'A dirty read', 'A page split', 'The set matching the same predicate has changed.'],
    ['What does PostgreSQL do with Read Uncommitted?', 'It behaves like Read Committed', 'It always reads uncommitted writes', 'It upgrades to Serializable', 'Its weakest implemented level is Read Committed.'],
    ['Why does the lab’s Serializable run abort a writer?', 'Both commits would violate every serial ordering', 'Both use the same index', 'Repeatable reads require rolling back every write', 'With a serial order, the second doctor would see only one doctor still on call.'],
  ],
});

export const btreeLesson = lesson('db-planning', 6, 'Intermediate', {
  id: 'db-btree',
  title: 'B-tree indexes & page splits',
  subtitle: 'Trace point lookups, scan across sibling leaves, and insert a key into a full page.',
  intuition: 'Navigate an ordered catalog by its divider keys, then turn to the next page to keep reading in order.',
  model: 'A database B-tree groups ordered keys into pages. Internal separator keys steer the search. Neighboring leaves support ordered scans and an overfull leaf can split.',
  analogy: {
    title: 'An Encyclopedia Volume Index + Turning Next-Page Arrows Across Leaves',
    story: 'To look up `"Mango"`, the shelf spine (`Root Page`) splits `A–L` left and `M–Z` right—skipping 99% of books in 1 glance! Inside the `M` volume, consecutive leaves link right-neighbor pointers (`Sibling Link`) so range queries (`BETWEEN "Mango" AND "Orange"`) turn pages linearly without climbing back to the root.',
    mapping: [
      { realWorld: 'Branch directory guiding A–L left / M–Z right', concept: 'Internal Separator Keys (B+Tree Routing)' },
      { realWorld: 'Sorted bottom pages linked side-to-side', concept: 'Doubly-Linked Leaf Sibling Chain' },
      { realWorld: 'Moving half of an overfull binder into a new binder', concept: 'Leaf Page Split + Parent Key Promotion' },
    ],
  },
  feynmanPrompt: 'Contrast classic B-Trees with B+Trees (data pointers only in leaves), calculate why 4 levels index billions of rows, and explain why `fillfactor < 100` reduces splits.',
  terms: {
    'B-tree index': 'A balanced multiway search structure stored as pages.',
    'Root page': 'The top page used to start tree navigation.',
    'Leaf page': 'A bottom-level page containing searchable index entries.',
    'Separator key': 'An internal key used to pick a child range.',
    'Sibling link': 'A link to a neighboring page at the same level.',
    'Page split': 'Moving entries from an overfull page into two pages and updating routing.',
    Fanout: 'The number of child pointers an internal page can hold.',
  },
  takeaways: [
    'An equality lookup descends to one target leaf in this example.',
    'A range scan can descend once and then walk leaves in order.',
    'The three-key page capacity is illustrative. Real capacity depends on page size and the stored entries.',
  ],
  deepDive: [
    'Read the root, then the leaves',
    'Separator 40 sends values below 40 left and values at least 40 right. Searching for 50 follows the right branch. Scanning from 25 to 55 begins left, yields 30, and follows a sibling link to yield 40 and 50.',
    'Adding 35 to the full left leaf produces a sorted overflow candidate. Splitting it leaves [10, 20] on one page and [30, 35] on a new page. The lab copies 30 into the parent for routing. Production engines account for occupied bytes and can split higher levels too.',
  ],
  extraSections: [
    {
      id: 'db-btree-fanout-lehmanyao',
      title: 'Why Fanout Beats Binary Trees & Lehman–Yao B-Link Concurrency',
      paragraphs: [
        'Each 8 KiB PostgreSQL B-Tree page holds ~300–500 routing keys (`Fanout ≈ 400`). Just **4 tree levels** cover `400³ × 200 ≈ 12.8 billion` rows—and keeping the tiny top 2 levels pinned in the RAM buffer pool means nearly every B-Tree lookup finishes in 0–1 physical SSD reads!',
        'Real PostgreSQL uses the **Lehman–Yao B-link tree**: every page stores a **High Key** plus right-sibling link so concurrent readers chasing a concurrent page split simply walk right to the newly split sibling without needing heavy top-down write locks!',
      ],
      callout: {
        kind: 'formula',
        title: 'B+Tree Height vs. Capacity Bound',
        body: 'Max Keys at Height h with Fanout F ≈ F^h   |   F = 400: Depth 3 = 64M keys · Depth 4 = 25.6B keys!',
      },
    },
  ],
  codeBlueprints: [
    {
      title: 'Inspect Real PostgreSQL B-Tree Depth & Root/Leaf Pages (`pageinspect`)',
      language: 'SQL',
      caption: 'Examine physical B-tree levels, high keys, and leaf occupancy using PostgreSQL’s built-in pageinspect extension.',
      code: `CREATE EXTENSION IF NOT EXISTS pageinspect;

-- Check tree height (level) and total blocks
SELECT root, level, tree_level FROM bt_metap('idx_orders_created_at');

-- Inspect separator keys + child block pointers on an internal/leaf page
SELECT itemoffset, ctid, data FROM bt_page_items('idx_orders_created_at', 1) LIMIT 10;`,
    },
    {
      title: 'Create a Covering Index (`INCLUDE`) for Index-Only Scans',
      language: 'SQL',
      caption: 'Store payload column `total_cents` inside B-tree leaves so selective lookups avoid heap table fetches.',
      code: `CREATE INDEX idx_orders_user_covering
ON orders (user_id, created_at DESC)
INCLUDE (total_cents)
WITH (fillfactor = 90);`,
    },
  ],
  prediction: ['Which path finds the first possible entry for a range starting at 25?', ['Go left at separator 40', 'Go right at separator 40', 'Visit every leaf first'], 0, 'The lower bound is below the first root separator.'],
  approaches: [
    ['Point lookup', 'Touches few index pages for a selective key', 'An index entry may still require a table lookup', 'Equality predicates'],
    ['Ordered range scan', 'Walks adjacent index entries in key order', 'Large ranges can touch many pages', 'Bounded ranges'],
  ],
  cases: [
    ['Account service', 'Unique key lookup', 'An account identifier directs the search to the leaf containing its index entry.'],
    ['Event store', 'Time-window query', 'An ordered timestamp index can provide the matching range without sorting those entries first.'],
  ],
  questions: [
    ['Which page contains the entry for 50 before any insert?', 'The right leaf', 'The left leaf', 'The root', 'The lower bound of the right leaf is 40.'],
    ['Why follow a sibling link during a range scan?', 'To continue with the next ordered entries', 'To restart from the root', 'To discard every matched row', 'The requested range can extend beyond the starting page.'],
    ['What happens to key 30 after the modeled split?', 'It remains in a leaf and becomes a root separator', 'It is removed from the index', 'It becomes the only key in the right leaf', 'A copied separator guides routing while the leaf keeps the searchable entry.'],
  ],
});

export const bufferLesson = lesson('db-durability', 9, 'Intermediate', {
  id: 'db-buffers',
  title: 'Buffer pools, eviction & dirty pages',
  subtitle: 'Step through a three-frame cache and see why a dirty victim can wait for WAL.',
  intuition: 'A database keeps frequently used pages in memory. Clearing a slot that contains unsaved changes takes additional work.',
  model: 'A buffer pool maps persistent pages to in-memory frames. On a miss it can reuse an available frame or replace a victim. A dirty victim needs writeback, which must respect WAL ordering.',
  analogy: {
    title: 'Sticky-Note Slots on an Accountant’s Desk With Carbon-Copy Safe Receipt Rule',
    story: 'Three pages fit on your desk (`Buffer Pool`). Clean reference pages can be tossed immediately when a new request arrives; modified (`Dirty`) pages hold unsaved edits and CANNOT replace a slot until their change notes (`WAL`) reach the fireproof safe (`WAL Sync Before Data Write`)!',
    mapping: [
      { realWorld: 'Pinned page currently in active hand', concept: 'Buffer Frame Pin (`refcount > 0`, Un-evictable)' },
      { realWorld: 'Page scribbled with un-flushed edits', concept: 'Dirty Page Requiring WAL-First Writeback' },
      { realWorld: 'Clock hand skipping recently referenced pages', concept: 'Clock-Sweep / LRU-K Approximation' },
    ],
  },
  feynmanPrompt: 'Explain why database engines implement their own Buffer Pool instead of relying solely on the OS page cache, and state the WAL-Before-Dirty-Page invariant.',
  terms: {
    'Buffer pool': 'Database-managed memory that caches pages.',
    'Buffer frame': 'One slot in memory for a cached page.',
    'Buffer hit': 'Finding the requested page already in the pool.',
    'Buffer miss': 'Finding no cached copy and needing to obtain the page.',
    LRU: 'Least recently used replacement, which favors keeping pages touched more recently.',
    FIFO: 'First in, first out replacement, which uses load arrival order.',
    Writeback: 'Persisting a modified cached page.',
    Pin: 'A reference that keeps a frame from being repurposed while it is in use.',
  },
  takeaways: [
    'A hit updates recency in LRU. FIFO retains the original load order.',
    'A clean victim can be discarded. A modified victim must be safely written back before reusing its frame.',
    'A miss in the database buffer pool does not necessarily imply physical storage I/O. The OS may cache the page.',
  ],
  deepDive: [
    'Trace a hit, an eviction, and a retry',
    'With requests A, B, C, A, D, A and three frames, LRU keeps A when D arrives because A was recently accessed. FIFO removes A because it was loaded first. Both policies use the same request stream and frame budget.',
    'In the write trace, A becomes dirty. The toy engine chooses A on the first request for D and defers the fetch until the relevant WAL is synced. Retrying D writes A back and reuses the frame. The model uses exact LRU or FIFO and has no concurrent pins. Real engines can choose other victims, write dirty pages in the background, and use different replacement policies.',
  ],
  extraSections: [
    {
      id: 'db-buffers-clock-double-buffer',
      title: 'Clock-Sweep Eviction, LRU-K Scan Resistance & Double-Buffering',
      paragraphs: [
        'Exact LRU forces every single page hit to mutate a global mutex-protected linked list—becoming a severe multi-core bottleneck! PostgreSQL uses **Clock-Sweep** (`usage_count` 0..5, pinned + ring-buffered bulk sequential scans so `SELECT COUNT(*)` never wipes hot B-Tree pages!), while InnoDB uses midpoint-insertion LRU and DuckDB/SQL Server use **LRU-K**.',
        'Why not rely solely on the OS page cache? Because an OS can silently write dirty kernel pages out-of-order *before* the database’s WAL record hits disk—violating the fundamental `pageLSN ≤ flushedLSN` crash-recovery rule! Databases therefore control eviction directly (often via `O_DIRECT` in InnoDB/RocksDB to avoid OS double-buffering).',
      ],
      callout: {
        kind: 'warning',
        title: 'Checkpoints & `bgwriter` Prevent Stalled Foreground Queries',
        body: 'If foreground query threads constantly evict dirty pages synchronously, p99 latency spikes violently—tune `shared_buffers`, background checkpointer spread, and dirty page ratios so clean victims remain ready.',
      },
    },
  ],
  codeBlueprints: [
    {
      title: 'Measure Buffer Pool Hit Ratio & Shared Buffers Hit Efficiency',
      language: 'SQL',
      caption: 'Verify how often PostgreSQL serves data blocks from shared_buffers vs OS/disk reads (`idx_blks_hit`).',
      code: `SELECT datname,
       round(100.0 * blks_hit / NULLIF(blks_hit + blks_read, 0), 2) AS buffer_hit_pct
FROM pg_stat_database
WHERE datname = current_database();`,
    },
    {
      title: 'Pin-Aware Clock-Sweep Victim Selection (TypeScript)',
      language: 'TypeScript',
      caption: 'Skip pinned frames (`pins > 0`), decrement `usageCount`, and select the first unpinned `0` victim.',
      code: `interface Frame { pageId: string; pins: number; usage: number; dirty: boolean }

export function selectClockVictim(pool: Frame[], hand: number): { idx: number; nextHand: number } {
  for (let steps = 0; steps < pool.length * 6; steps++) {
    const idx = (hand + steps) % pool.length;
    const f = pool[idx];
    if (f.pins > 0) continue; // Cannot evict a frame currently pinned by a query
    if (f.usage === 0) return { idx, nextHand: (idx + 1) % pool.length };
    f.usage--;
  }
  throw new Error('All buffer frames are pinned!');
}`,
    },
  ],
  prediction: ['A was loaded first but accessed most recently. Which modeled policy can evict it next?', ['LRU', 'FIFO', 'Neither'], 1, 'FIFO uses load order, so the hit on A does not move it back in the queue.'],
  approaches: [
    ['LRU', 'Recent hits keep active pages in the pool', 'Exact recency tracking can be costly', 'Workloads with temporal locality'],
    ['FIFO', 'Simple insertion-order bookkeeping', 'Can evict a recently accessed page', 'A baseline for policy comparison'],
  ],
  cases: [
    ['Transactional workload', 'Hot index pages', 'Repeated point queries can reuse the same root and leaf pages across requests.'],
    ['Write-heavy service', 'Dirty page pressure', 'Background writeback can reduce the amount of work a foreground request must perform when it needs a frame.'],
  ],
  questions: [
    ['Which pool policy changes A’s recency on a hit?', 'LRU', 'FIFO', 'Both use the same arrival order', 'LRU records recent use, while FIFO retains insertion order.'],
    ['What must be durable before the dirty page is persisted?', 'The WAL records describing its changes', 'Every future transaction', 'A second copy of every index', 'The write-ahead rule lets recovery account for the persisted change.'],
    ['Why might a pool miss avoid physical disk I/O?', 'The operating system can already cache the page', 'The same frame can hold every page', 'The query always skips the page', 'The database buffer pool and the OS page cache are separate layers.'],
  ],
});
