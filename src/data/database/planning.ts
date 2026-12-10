import { lessonFactory } from '../visualLesson';
import { databaseActivities } from './activities';
const lesson = lessonFactory(databaseActivities, 'Database Internals');

export const planningLessons = [
  lesson('db-planning', 5, 'Intermediate', {
    id:'db-scans', title:'Selectivity, index scans & sequential scans', subtitle:'Change the estimated match rate and watch the preferred access path switch.',
    intuition:'Fetching a few records by address saves work. Fetching most of them in disk order can cost less.',
    model:'A cost-based optimizer estimates how many rows qualify, then compares the work of scanning the table with using an index and fetching matching rows.',
    terms:{ Selectivity:'The estimated fraction of rows satisfying a predicate.',
      'Cardinality estimate':'The planner’s predicted number of rows emitted by an operation.',
      'Sequential scan':'Reading the table and testing its rows in scan order.',
      'Index scan':'Traversing an index and retrieving qualifying entries and their rows as required.',
      'Heap locality':'The extent to which required table rows reside near one another.',
      EXPLAIN:'A command that displays the chosen plan and its estimates.',
      'EXPLAIN ANALYZE':'An invocation that executes the statement and reports actual execution measurements alongside estimates.' },
    takeaways:['Compare estimated and actual rows to locate estimation errors.', 'A predicate that matches most rows can favor scanning even when an index exists.'],
    deepDive:['Find the crossover','The sequential path costs 120 modeled units. The unclustered index costs 8 + 3 times the estimated percent of matches. At two percent the index costs 14. At 75 percent it costs 233. Lowering the per-percent heap cost from three to one changes the 75 percent choice.','These arbitrary units illustrate a trade-off. Real estimates account for statistics, cache behavior, access method, row processing and the relationship between key order and heap layout. PostgreSQL can also choose bitmap paths and index-only scans when applicable.'],
    prediction:['Why can a broad filter favor a sequential scan?', ['Most heap work is unavoidable','The index forbids broad queries','It always emits fewer matching rows'],0,'The indirect and potentially scattered fetches can cost more than reading the table in order.'],
    approaches:[['Sequential scan','Efficient coverage of many pages','Touches the entire table','Broad predicates'],['Index scan','Targets a small matching range','Scattered row fetches may add cost','Selective predicates']],
    cases:[['Customer search','Unique account lookup','A B-tree descends to a tiny matching key range.'],['Analytics','Majority-row filter','A sequential pass avoids visiting most table pages via separate lookups.']],
    questions:[
      ['Two percent of ten thousand rows gives what estimate?','200','2,000','20','Multiply ten thousand by 0.02.'],
      ['Which observation suggests stale or inadequate statistics?','A large gap between estimated and actual rows','An index has multiple levels','A query produces valid output','A cardinality estimate can be far from the data seen during execution.'],
      ['What does heap clustering change in the lab?','The cost of fetching matching rows','The number of index pages at the root','The number of table rows','Matching rows are cheaper to fetch when their physical locations are close.'],
    ],
    code:{title:'Read a query plan',language:'SQL',caption:'Use a read-only query to compare the estimated row count with the actual output.',code:'EXPLAIN (ANALYZE, BUFFERS)\nSELECT id FROM orders WHERE state = \'open\';'},
  }),
  lesson('db-planning', 6, 'Intermediate', {
    id:'db-joins', title:'Join algorithms & cost estimates', subtitle:'Compare indexed probes, a hash build, and a merge over ordered inputs.',
    intuition:'Two lists can be matched by repeated lookup, by building a directory, or by walking both lists in sorted order.',
    model:'Several physical join algorithms can implement one equality query. The planner compares their setup and per-row costs using estimated input sizes and ordering.',
    terms:{ 'Nested loop':'Iterate the outer input and search the inner input for each outer row.',
      'Hash join':'Build a hash table on one input and probe it with keys from the other.',
      'Merge join':'Walk inputs ordered by join key and emit matches.',
      'Build side':'The input used to construct the hash table.',
      Spill:'Writing intermediate data to storage because execution exceeds its working memory.',
      'Plan node':'An operation in the physical execution tree.' },
    takeaways:['A small outer input can make indexed nested loops inexpensive.', 'Presorted inputs can avoid the sort cost for a merge join.'],
    deepDive:['Calculate setup and recurring cost','With warm indexed lookups, nested loops cost two units per outer row. Cold probes cost six. The hash path costs 100 units to build and one per outer row. At 45 rows in the cold scenario, nested loops cost 270 and hash join 145.','Merge costs 180 setup units in the unordered scenario and 40 with presorted inputs, plus one per outer row. This model leaves fixed inner-input work in the setup term. Real joins also depend on output multiplicity, memory limits, equality distributions and reusable ordering.'],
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
