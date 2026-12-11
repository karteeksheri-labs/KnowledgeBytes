import { lessonFactory } from '../visualLesson';
import { databaseActivities } from './activities';
const lesson = lessonFactory(databaseActivities, 'Database Internals');

export const planningLessons = [
  lesson('db-planning', 7, 'Intermediate', {
    id:'db-scans', title:'Selectivity, index scans & sequential scans', subtitle:'Change the estimated match rate and watch the preferred access path switch.',
    intuition:'Fetching a few records by address saves work. Fetching most of them in disk order can cost less.',
    model:'A cost-based optimizer estimates how many rows qualify, then compares the work of scanning the table with using an index and fetching matching rows.',
    analogy: {
      title: 'Checking 3 Words via Back-of-Book Index vs. Reading Whole Chapter Straight Through',
      story: 'Looking up 3 recipes in a 500-page cookbook via the index takes 3 jumps (fast!). Looking up 400 recipes via the index jumps back and forth randomly 400 times across the same pages—far slower than reading pages 1 to 500 straight in sequential order (`Sequential Scan`)!',
      mapping: [
        { realWorld: 'Fraction of rows matching WHERE filter', concept: 'Predicate Selectivity (0%–100%)' },
        { realWorld: 'Flipping back and forth across random pages', concept: 'Unclustered Index Heap Fetches' },
        { realWorld: 'Combining scattered hits into sorted page order', concept: 'Bitmap Heap Scan Bridge' },
      ],
    },
    feynmanPrompt: 'Explain why matching 25% of rows often favors a Sequential Scan or Bitmap Scan over an Index Scan, and how stale histogram/MCV statistics fool query planners.',
    terms:{ Selectivity:'The estimated fraction of rows satisfying a predicate.',
      'Cardinality estimate':'The planner’s predicted number of rows emitted by an operation.',
      'Sequential scan':'Reading the table and testing its rows in scan order.',
      'Index scan':'Traversing an index and retrieving qualifying entries and their rows as required.',
      'Heap locality':'The extent to which required table rows reside near one another.',
      EXPLAIN:'A command that displays the chosen plan and its estimates.',
      'EXPLAIN ANALYZE':'An invocation that executes the statement and reports actual execution measurements alongside estimates.' },
    takeaways:['Compare estimated and actual rows to locate estimation errors.', 'A predicate that matches most rows can favor scanning even when an index exists.'],
    deepDive:['Find the crossover','The sequential path costs 120 modeled units. The unclustered index costs 8 + 3 times the estimated percent of matches. At two percent the index costs 14. At 75 percent it costs 233. Lowering the per-percent heap cost from three to one changes the 75 percent choice.','These arbitrary units illustrate a trade-off. Real estimates account for statistics, cache behavior, access method, row processing and the relationship between key order and heap layout. PostgreSQL can also choose bitmap paths and index-only scans when applicable.'],
    extraSections:[
      {
        id:'db-scans-bitmap-stats',
        title:'Bitmap Heap Scans, Physical Correlation & Stale Planner Statistics',
        paragraphs:[
          'Between tiny <2% lookups (pure Index Scan) and >30% lookups (Sequential Scan), PostgreSQL uses a clever middle path: a **Bitmap Heap Scan** collects matching TIDs from the B-Tree into a page bitmap and reads each qualifying 8 KB heap page *once* in ascending physical block order—eliminating random seeks and repeated page visits!',
          'When `EXPLAIN ANALYZE` prints `rows=12` estimated vs `actual rows=185,000`, stale `ANALYZE` statistics or correlated multi-column predicates (`WHERE city = \'NYC\' AND state = \'NY\'`) are usually to blame—create **extended multi-column statistics** (`CREATE STATISTICS`) or re-run `ANALYZE`!',
        ],
        callout:{
          kind:'formula',
          title:'Selinger / PostgreSQL Cost Model Intuition',
          body: 'Seq Cost ≈ N_pages × seq_page_cost (1.0)   |   Index Cost ≈ Tree_Hops + Qualifying_Pages × random_page_cost (1.1–4.0 on SSD vs HDD)',
        },
      },
    ],
    prediction:['Why can a broad filter favor a sequential scan?', ['Most heap work is unavoidable','The index forbids broad queries','It always emits fewer matching rows'],0,'The indirect and potentially scattered fetches can cost more than reading the table in order.'],
    approaches:[['Sequential scan','Efficient coverage of many pages','Touches the entire table','Broad predicates'],['Index scan','Targets a small matching range','Scattered row fetches may add cost','Selective predicates']],
    cases:[['Customer search','Unique account lookup','A B-tree descends to a tiny matching key range.'],['Analytics','Majority-row filter','A sequential pass avoids visiting most table pages via separate lookups.']],
    questions:[
      ['Two percent of ten thousand rows gives what estimate?','200','2,000','20','Multiply ten thousand by 0.02.'],
      ['Which observation suggests stale or inadequate statistics?','A large gap between estimated and actual rows','An index has multiple levels','A query produces valid output','A cardinality estimate can be far from the data seen during execution.'],
      ['What does heap clustering change in the lab?','The cost of fetching matching rows','The number of index pages at the root','The number of table rows','Matching rows are cheaper to fetch when their physical locations are close.'],
    ],
    codeBlueprints:[
      {title:'Read a query plan',language:'SQL',caption:'Compare planner cardinality estimates (`rows=`) directly against `actual rows=` and buffer hits.',code:'EXPLAIN (ANALYZE, BUFFERS)\nSELECT id FROM orders WHERE state = \'open\';'},
      {title:'Inspect Column Selectivity Statistics & Correlated Multi-Column Histograms',language:'SQL',caption: 'Check Most Common Values (`most_common_vals`) and fix correlated filter misestimates.',code:'SELECT attname, n_distinct, correlation\nFROM pg_stats WHERE tablename = \'orders\';\n\nCREATE STATISTICS st_orders_region (dependencies) ON country, city FROM orders;\nANALYZE orders;'},
    ],
  }),
  lesson('db-planning', 8, 'Intermediate', {
    id:'db-joins', title:'Join algorithms & cost estimates', subtitle:'Compare indexed probes, a hash build, and a merge over ordered inputs.',
    intuition:'Two lists can be matched by repeated lookup, by building a directory, or by walking both lists in sorted order.',
    model:'Several physical join algorithms can implement one equality query. The planner compares their setup and per-row costs using estimated input sizes and ordering.',
    analogy: {
      title: 'Matching Two Wedding Guest Lists: Phonebook Lookup vs. Index Cards vs. Alphabetized Walk',
      story: 'Checking 5 VIP guests against a 10,000-name directory takes 5 quick index lookups (**Indexed Nested Loop**). Matching two messy 10,000-name lists puts the smaller list into a hash index box first and scans the bigger list once (**Hash Join**). If BOTH lists are already sorted alphabetically, walk two fingers down them together in 1 pass (**Merge Join**)!',
      mapping: [
        { realWorld: '5 quick index lookups for 5 VIP rows', concept: 'Indexed Nested Loop Join' },
        { realWorld: 'Hashing smaller table inside `work_mem`', concept: 'Grace Hash Join (Spills if > work_mem)' },
        { realWorld: 'Walking two already-alphabetized streams', concept: 'Sort-Merge Join' },
      ],
    },
    feynmanPrompt: 'Contrast Nested Loop, Hash Join, and Merge Join across memory (`work_mem`), non-equi joins (`<`), and presorted inputs.',
    terms:{ 'Nested loop':'Iterate the outer input and search the inner input for each outer row.',
      'Hash join':'Build a hash table on one input and probe it with keys from the other.',
      'Merge join':'Walk inputs ordered by join key and emit matches.',
      'Build side':'The input used to construct the hash table.',
      Spill:'Writing intermediate data to storage because execution exceeds its working memory.',
      'Plan node':'An operation in the physical execution tree.' },
    takeaways:['A small outer input can make indexed nested loops inexpensive.', 'Presorted inputs can avoid the sort cost for a merge join.'],
    deepDive:['Calculate setup and recurring cost','With warm indexed lookups, nested loops cost two units per outer row. Cold probes cost six. The hash path costs 100 units to build and one per outer row. At 45 rows in the cold scenario, nested loops cost 270 and hash join 145.','Merge costs 180 setup units in the unordered scenario and 40 with presorted inputs, plus one per outer row. This model leaves fixed inner-input work in the setup term. Real joins also depend on output multiplicity, memory limits, equality distributions and reusable ordering.'],
    extraSections:[
      {
        id:'db-joins-workmem-grace',
        title:'Grace Hash Join Disk Spills (`work_mem`) & Non-Equi Restrictions',
        paragraphs:[
          'A **Hash Join** puts the smaller relation (`Build Side`) inside a RAM hash table sized by `work_mem`. If misestimated cardinality causes a 500 MB build inside a `4 MB work_mem` budget, PostgreSQL switches to multi-batch **Grace Hash Join**: partitioning both inputs onto temporary disk files (`temp_bytes` in `EXPLAIN (ANALYZE, BUFFERS)`), spiking latency 10×!',
          'Note an important constraint: **Hash Join ONLY supports equality conditions** (`a.id = b.a_id`)! Range/inequality joins (`WHERE a.ts BETWEEN b.start AND b.end`) must use **Nested Loop** (with GiST/B-Tree index) or specialized Merge passes.',
        ],
        callout:{
          kind:'insight',
          title:'Let the Planner Pick the Smaller Build Side',
          body:'Remember `O(N_build)` RAM for Hash Join: keeping accurate `ANALYZE` row counts ensures the planner hashes the tiny 10K-row dimension table rather than spilling the 50M-row fact table!',
        },
      },
    ],
    codeBlueprints:[
      {title:'Inspect Physical Join Node, Memory Batches & Temp Spills',language:'SQL',caption:'Spot Hash Join `Batches: > 1` or `Disk Usage:` spills in EXPLAIN ANALYZE.',code:'EXPLAIN (ANALYZE, BUFFERS)\nSELECT o.id, c.tier\nFROM orders o JOIN customers c ON o.customer_id = c.id\nWHERE o.created_at >= NOW() - INTERVAL \'7 days\';'},
      {title:'Grace/In-Memory Hash Join Sketch (TypeScript)',language:'TypeScript',caption:'Build hash index over smaller relation, then stream-probe outer rows in O(|R| + |S|).',code:`export function hashJoin<T extends Record<string, any>, U extends Record<string, any>>(
  buildRows: T[], probeRows: U[], buildKey: keyof T, probeKey: keyof U
) {
  const buckets = new Map<unknown, T[]>();
  for (const r of buildRows) {
    const k = r[buildKey];
    (buckets.get(k) ?? buckets.set(k, []).get(k)!).push(r);
  }
  const out: Array<[T, U]> = [];
  for (const s of probeRows) for (const r of buckets.get(s[probeKey]) ?? []) out.push([r, s]);
  return out;
}`},
    ],
    prediction:['Which join gains most directly when both inputs arrive in join-key order?', ['Merge join','Hash join','Every join gains equally'],0,'The merge path can avoid sorting those inputs.'],
    approaches:[['Indexed nested loop','Low startup cost for a short outer stream','Repeated probes grow with outer rows','Selective lookups'],['Hash join','Efficient work for an equality join','Hash build may spill','Large unordered inputs'],['Merge join','Can take advantage of existing order','Sorting can dominate startup','Ordered streams']],
    cases:[['Order details','Selective order lookup','A short outer stream can probe line items through an index.'],['Warehouse query','Large equality join','A hash build on the smaller input supports many probes.']],
    questions:[
      ['Which join explicitly builds a keyed memory structure?','Hash join','Merge join','Indexed nested loop','The hash table maps join keys to candidate matches.'],
      ['What grows with each outer row in indexed nested loops?','The number of inner lookup probes','The number of columns in both tables','The number of durability flushes','The inner search runs for each outer row in this simple plan.'],
      ['What can force a hash join to use temporary storage?','A build larger than its memory budget','An already sorted input','A lower row count','Spilling allows partitions to be processed within budget.'],
    ],
  }),
];
