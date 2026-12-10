import { lessonFactory } from '../visualLesson';
import { databaseActivities } from './activities';

const lesson = lessonFactory(databaseActivities, 'Database Internals');

export const isolationLesson = lesson('db-versions', 3, 'Advanced', {
  id: 'db-isolation',
  title: 'Transaction isolation anomalies',
  subtitle: 'Run the same schedule at two isolation levels and compare what each transaction observes.',
  intuition: 'Two doctors each see a colleague on call and mark themselves off. If both decisions are based on the same old roster, the shift can end up uncovered.',
  model: 'A stable snapshot controls what a transaction reads. Serializable isolation also protects against committed outcomes that could not arise from any serial order.',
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
