import { lessonFactory } from '../visualLesson';
import { databaseActivities } from './activities';
const lesson = lessonFactory(databaseActivities, 'Database Internals');

export const concurrencyLessons = [
  lesson('db-versions', 1, 'Foundational', {
    id:'db-mvcc', title:'MVCC, row versions & snapshots', subtitle:'Read the same row before and after a concurrent transaction commits.',
    intuition:'A reader can hold a view of an earlier balance while a writer prepares the next one.',
    model:'Multiversion concurrency control keeps row versions and uses a snapshot to decide which version a reader may see.',
    analogy: {
      title: 'Wikipedia Page History Snapshots for Simultaneous Readers & Editors',
      story: 'While an editor drafts Revision #42 of a Wikipedia article, readers already viewing the page keep reading consistent Revision #41 without locking the editor out—because readers never block writers and writers never block plain readers under MVCC!',
      mapping: [
        { realWorld: 'Stored Revision #41 and Revision #42 rows', concept: 'Physical Tuple Versions (xmin, xmax)' },
        { realWorld: 'Page-load timestamp freezing your visible edit', concept: 'Transaction Snapshot' },
        { realWorld: 'Refreshing vs staying pinned to first view', concept: 'Read Committed vs Repeatable Read' },
      ],
    },
    feynmanPrompt: 'Explain how PostgreSQL `xmin` and `xmax` implement non-blocking MVCC readers, and contrast statement-level vs transaction-level snapshots.',
    terms:{ MVCC:'Multiversion concurrency control, using different versions of a row to support concurrent transactions.',
      Snapshot:'A visibility view used to decide which transactions’ effects can be read.',
      Tuple:'A stored row version in PostgreSQL terminology.',
      'Read committed':'In PostgreSQL, each statement reads from a fresh snapshot of committed data plus its own changes.',
      'Repeatable read':'In PostgreSQL, subsequent queries in the transaction retain the snapshot established by its first relevant statement.',
      Rollback:'Discarding the logical effects of a transaction that did not commit.' },
    takeaways:['A new row version can exist before other transactions can see it.', 'A stable snapshot can continue to read an older, committed balance.'],
    deepDive:['Two readers can see different versions','The original balance is 100. A second transaction writes 120. Until commit, a plain read in the first transaction sees 100. After commit, a fresh read-committed statement sees 120 while the repeatable-read transaction still sees 100.','The trace follows ordinary SELECT visibility. Explicit locking reads and writers have additional rules. Repeatable read gives a stable snapshot, while serializable isolation can also reject transactions whose interactions would violate serial execution.'],
    extraSections:[
      {
        id:'db-mvcc-xmin-xmax-hot',
        title:'Inside PostgreSQL Tuples: `xmin`, `xmax` & Append-Only Updates',
        paragraphs:[
          'Every PostgreSQL heap tuple stores hidden system headers `xmin` (creating transaction XID) and `xmax` (deleting/updating transaction XID, `0` if live). An `UPDATE` does NOT overwrite bytes in place: it sets `xmax = current_xid` on the old tuple and appends a brand-new tuple with `xmin = current_xid`!',
          'When a reader evaluates a **Snapshot** `[xmin_active, xmax_next, xip_list]`, a tuple version is visible only if its `xmin` committed before the snapshot AND its `xmax` is either `0`, uncommitted, or committed after the snapshot. MySQL InnoDB achieves the same snapshot isolation by rewriting the latest row in place and keeping older undo log chains.',
        ],
        callout:{
          kind:'insight',
          title:'Non-Blocking Readers & Writers',
          body:'Because MVCC retains multiple committed tuple versions, plain `SELECT` queries never take conflicting row locks against `UPDATE` writers—and never block waiting for writers to finish!',
        },
      },
    ],
    prediction:['The writer commits while a repeatable-read transaction is open. Which balance does that reader see next?', ['100','120','Nothing until the writer disconnects'],0,'The original snapshot predates the commit.'],
    approaches:[['Statement snapshots','See newly committed rows on subsequent statements','Successive reads may differ','Independent short reads'],['Transaction snapshot','Stable view across statements','Can retain older versions longer','Consistent multi-query reports']],
    cases:[['Account updates','Concurrent inquiry','An ordinary inquiry can read the last committed balance while the writer is open.'],['Reporting','Multi-statement export','One snapshot keeps the totals and detail queries on the same visibility view.']],
    questions:[
      ['What makes a pending update invisible to another transaction in this trace?','Snapshot visibility','The index fanout','The row’s physical position','The writer has not committed a visible version.'],
      ['After the writer aborts, which balance remains visible?','100','120','220','The pending version never becomes committed.'],
      ['When does PostgreSQL take a fresh read-committed snapshot?','At the start of a new statement','Only after restarting the database','Only at the first transaction in a session','Read committed works at statement granularity.'],
    ],
    codeBlueprints:[
      {title:'Hold a snapshot in session A',language:'SQL',caption:'Run the same SELECT again after session B commits a change to the row.',code:'BEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT balance FROM accounts WHERE id = 1;\n-- Session B updates account 1 and commits.\nSELECT balance FROM accounts WHERE id = 1;\nCOMMIT;'},
      {title:'Inspect Live MVCC Tuple Versions (`xmin`, `xmax`, `ctid`)',language:'SQL',caption:'View physical heap page tuple locations and creating/expiring transaction IDs directly in PostgreSQL.',code:'SELECT ctid, xmin, xmax, balance\nFROM accounts\nWHERE id = 1;'},
    ],
  }),
  lesson('db-versions', 2, 'Intermediate', {
    id:'db-vacuum', title:'Vacuum & the visibility horizon', subtitle:'Build a version chain and release an old snapshot to reclaim space.',
    intuition:'Old revisions can be cleared only after the readers relying on them finish.',
    model:'The cleanup horizon protects any row version that may still be needed. Vacuum can reuse storage once versions fall outside that horizon.',
    analogy: {
      title: 'Hotel Archivist Waiting for the Slowest Tourist Before Shredding Old Schedules',
      story: 'Even though 100 price updates happened today, if one analyst kept an interactive `BEGIN REPEATABLE READ` report open since Monday morning (`idle in transaction`), the database cannot shred ANY obsolete row versions created since Monday—causing heap tables to bloat on disk (`n_dead_tup`) until that stale snapshot closes!',
      mapping: [
        { realWorld: 'Stale Monday report holding the archive gate open', concept: 'Pinned Cleanup Horizon (Oldest Snapshot XID)' },
        { realWorld: 'Superseded paper price drafts piling up', concept: 'Dead Tuples / MVCC Bloat' },
        { realWorld: 'Marking freed drawer space reusable vs shrinking building', concept: 'VACUUM vs VACUUM FULL' },
      ],
    },
    feynmanPrompt: 'Explain how an `idle in transaction` session pins PostgreSQL’s vacuum horizon, why HOT updates reduce index bloat, and why XID wraparound matters.',
    terms:{Vacuum:'Maintenance that reclaims space occupied by dead tuples and performs related cleanup.',
      'Dead tuple':'An obsolete row version that no relevant snapshot needs once it is safe to remove.',
      Horizon:'A visibility boundary used when deciding how far version cleanup can proceed.',
      Bloat:'Extra physical space from accumulated obsolete data or inefficient reuse.',
      Autovacuum:'PostgreSQL’s background maintenance that initiates vacuum and analyze work.',
      'Space reuse':'Returning freed slots to the storage engine for later writes.'},
    takeaways:['Long-lived snapshots can hold back reclamation.', 'Vacuum freeing space for reuse differs from shrinking a data file.'],
    deepDive:['Count what stays live','After six committed updates, the toy heap contains the original V0 and six successors. A reader with the original snapshot still reads V0. The model conservatively retains every successor while that reader pins the horizon.','When the reader exits, all six superseded versions are reclaimable. Real engines track visibility across many transactions and other consumers of historical data. Vacuum effectiveness also depends on how quickly updates create new versions.'],
    extraSections:[
      {
        id:'db-vacuum-hot-wraparound',
        title:'HOT Updates, Transaction ID Wraparound & `VACUUM` vs. `VACUUM FULL`',
        paragraphs:[
          'Regular `VACUUM` runs concurrently without blocking reads or writes: it scans heap pages, marks dead tuples past the oldest active `xmin` horizon as reusable inside the Free Space Map, updates the Visibility Map (unlocking **Index-Only Scans**), and freezes old XIDs so 32-bit transaction counters never wrap around (`FREEZE`).',
          'Note two traps: `VACUUM` does not normally shrink OS file size (unlike locking `VACUUM FULL`), and long-running read replicas with `hot_standby_feedback = on` or forgotten `idle in transaction` clients pin the horizon across every hot table.',
        ],
        callout:{
          kind:'warning',
          title:'Protect Production Against `idle in transaction` Horizon Bloat',
          body:'Configure `idle_in_transaction_session_timeout` in PostgreSQL so an abandoned developer psql terminal cannot freeze Autovacuum cleanup for days!',
        },
      },
    ],
    codeBlueprints:[
      {title:'Diagnose Table Bloat, Dead Tuples & Long Snapshot Blockers',language:'SQL',caption:'Find tables accumulating dead tuples and inspect active sessions holding back the XID cleanup horizon.',code:'SELECT relname, n_live_tup, n_dead_tup, last_autovacuum\nFROM pg_stat_user_tables\nORDER BY n_dead_tup DESC LIMIT 10;\n\nSELECT pid, state, backend_xmin, now() - xact_start AS age\nFROM pg_stat_activity\nWHERE backend_xmin IS NOT NULL ORDER BY age DESC;'},
      {title:'Guard Production Horizon With Session Timeouts',language:'SQL',caption:'Abort forgotten open transactions automatically before they cause table bloat or XID wraparound alarms.',code:'ALTER DATABASE app_prod SET idle_in_transaction_session_timeout = \'5min\';'},
    ],
    prediction:['Which action moves the cleanup horizon in this simulation?', ['Finishing the old reader','Reading the latest row','Adding a second index'],0,'The oldest remaining snapshot determines the modeled retention boundary.'],
    approaches:[['Short snapshot lifetime','Lets cleanup advance sooner','Requires chunking long work','Online request paths'],['Long stable snapshot','Consistent view for long reads','May retain obsolete versions','Exports and audits']],
    cases:[['Reporting replica','Long report','A long visibility requirement can delay reclaim in systems that honor it upstream.'],['Event processing','Hot row churn','Repeated updates create obsolete physical versions faster than background cleanup may reclaim them.']],
    questions:[
      ['Six committed updates create how many versions including V0?','Seven','Six','Twelve','One original and six successors are present.'],
      ['What is the live value after vacuum in this model?','The most recent committed version','The first obsolete version','An empty row','Cleanup preserves the logically current value.'],
      ['What follows when the old snapshot exits?','The horizon can advance','Every file must shrink immediately','Commit order reverses','Reclamation can consider versions previously protected by that snapshot.'],
    ],
  }),
  lesson('db-locking', 4, 'Foundational', {
    id:'db-locks', title:'Row locks & compatibility', subtitle:'Step through shared locks, conflicting updates, and release at commit.',
    intuition:'Two readers can reserve a row for reading, but an exclusive update must wait for incompatible reservations to clear.',
    model:'A lock manager grants compatible modes on the same object. An incompatible request waits until conflicting holders release their locks.',
    analogy: {
      title: 'Shared Library Viewing Passes vs. Exclusive Editing Desk',
      story: 'Multiple students can read a rare manuscript simultaneously (`SELECT ... FOR SHARE`), promising nobody deletes it under them. The moment one scholar requests the Exclusive Edit Stamp (`UPDATE` or `FOR UPDATE`), they wait until current readers leave—and new arrivals queue fairly behind them rather than starving the writer!',
      mapping: [
        { realWorld: 'Coexisting read reservations', concept: 'Compatible Shared Locks (FOR SHARE)' },
        { realWorld: 'Single-writer exclusive reservation', concept: 'Exclusive Lock (UPDATE / FOR UPDATE)' },
        { realWorld: 'Line at the counter holding conflicting turns', concept: 'FIFO Lock Wait Queue (Two-Phase Locking)' },
      ],
    },
    feynmanPrompt: 'Distinguish ordinary MVCC snapshot reads from locking reads (`FOR UPDATE`), and explain why `SKIP LOCKED` dramatically speeds up SQL job queues.',
    terms:{ 'Row lock':'A transaction lock that coordinates incompatible operations on one row.',
      'Shared lock':'A lock mode that can coexist with equivalent shared holders in this lab.',
      'Exclusive lock':'A mode that excludes conflicting holders. The lab represents this as UPDATE.',
      Compatibility:'The rule determining which lock modes can coexist on one object.',
      'Lock queue':'Pending requests that could not be granted immediately.',
      Contention:'Competition for an object that forces some transactions to wait.' },
    takeaways:['Shared locking reads differ from ordinary snapshot reads.', 'Keep transactions short when they hold contended locks.'],
    deepDive:['Grant or enqueue','In the lab two SHARE requests can hold the same row. If A instead holds UPDATE, B’s SHARE or UPDATE request queues. At A’s commit the row is released, and the next compatible waiter receives it.','PostgreSQL has additional row lock modes such as FOR KEY SHARE and FOR NO KEY UPDATE. Plain SELECT uses MVCC for row visibility and does not request the conflicting row modes shown here. A table-level lock can still affect whether a query can run.'],
    extraSections:[
      {
        id:'db-locks-modes-skiplocked',
        title:'PostgreSQL Row Lock Matrix & High-Concurrency `SKIP LOCKED`',
        paragraphs:[
          'Note an important PostgreSQL optimization: updating a non-indexed non-key column only acquires `FOR NO KEY UPDATE`, which remains **compatible** with `FOR KEY SHARE` taken by child foreign-key checks—avoiding gratuitous lock stalls across related tables!',
          'When workers claim jobs from a SQL queue table, ordinary `FOR UPDATE` piles 50 workers onto Row #1 waiting serially. Adding `FOR UPDATE SKIP LOCKED LIMIT 1` lets every worker leap cleanly past already-locked rows to grab an available job without waiting!',
        ],
        callout:{
          kind:'warning',
          title:'Even Non-Conflicting Readers Block `ALTER TABLE` (`ACCESS EXCLUSIVE`)',
          body:'A long analytics `SELECT` holds a weak `ACCESS SHARE` table lock, which lets updates pass—yet forces an `ALTER TABLE` (`ACCESS EXCLUSIVE`) into the lock queue, blocking EVERY subsequent query behind the waiting migration unless you set `lock_timeout`!',
        },
      },
    ],
    codeBlueprints:[
      {title:'Lock-Free Concurrent SQL Worker Claim With `SKIP LOCKED`',language:'SQL',caption:'Workers claim independent queued jobs immediately without stalling behind locked rows.',code:'BEGIN;\n  SELECT id, payload FROM jobs\n  WHERE status = \'queued\'\n  ORDER BY created_at\n  FOR UPDATE SKIP LOCKED\n  LIMIT 1;\n  -- Process / mark running, then COMMIT;\nCOMMIT;'},
      {title:'Protect Production Migrations With `lock_timeout`',language:'SQL',caption:'Fail DDL migrations fast instead of building a catastrophic query pileup behind `ACCESS EXCLUSIVE`.',code:'SET lock_timeout = \'2s\';\nALTER TABLE orders ADD COLUMN promo_code TEXT;'},
    ],
    prediction:['A holds UPDATE on R. Can B acquire SHARE on R in this model?', ['Yes, immediately','It waits for A to release R','Only after a checkpoint'],1,'The requested mode conflicts with the current holder.'],
    approaches:[['Ordinary snapshot read','Avoids a conflicting row lock','Does not reserve the row for future changes','Read-only queries'],['Locking read','Coordinates later operations on the selected row','Can block other transactions','Read-modify-write flows']],
    cases:[['Inventory','Reservation','Locking a product row coordinates competing stock adjustments.'],['Job queue','Claiming work','Workers can use a locking selection policy appropriate for their queue semantics.']],
    questions:[
      ['Can two SHARE requests coexist in this lab?','Yes','Only if one is aborted','Only on different rows','The shared modes are compatible.'],
      ['What lets the waiting writer take the lock in the configured trace?','The current holder commits','A newer tuple gets a larger ID','The next select estimates more rows','Commit releases A’s row lock.'],
      ['Which database object is contested here?','One row','The WAL file','The CPU scheduler','The example models a lock on row R.'],
    ],
  }),
  lesson('db-locking', 5, 'Intermediate', {
    id:'db-deadlock', title:'Deadlocks & transaction retries', subtitle:'Find a wait cycle, avoid it with consistent row order, or release it by rolling back a victim.',
    intuition:'Two transactions can each hold the one row the other needs next.',
    model:'A wait-for edge points from a blocked transaction to the holder it needs. In this single-owner example, a cycle requires intervention.',
    analogy: {
      title: 'Two Cars Locking Horns on Opposite Ends of a One-Lane Bridge',
      story: 'Transaction A locks Row X and reaches for Row Y; Transaction B locks Row Y and reaches for Row X. Neither can ever finish! Either enforce a rule ("always lock lower account ID first") or let the traffic cop (`deadlock_timeout = 1s`) tow one car (`ROLLBACK victim`) so the other drives through and the victim retries cleanly.',
      mapping: [
        { realWorld: 'Car B stalled behind Car A’s bumper', concept: 'Wait-For Directed Edge (B → A)' },
        { realWorld: 'Both cars blocking each other on the bridge', concept: 'Cycle in Wait-For Graph' },
        { realWorld: 'Towing one car so traffic resumes', concept: 'Victim Rollback + App Transaction Retry' },
      ],
    },
    feynmanPrompt: 'Explain how PostgreSQL’s Wait-For Graph deadlock detector works lazily (`deadlock_timeout`), and why locking rows in primary-key order prevents two-row deadlocks.',
    terms:{ Deadlock:'A circular wait in which the participating transactions cannot proceed.',
      'Wait-for graph':'A directed graph of blocked transactions and the holders they depend on.',
      Victim:'A transaction chosen to roll back to break a deadlock.',
      'Lock ordering':'A common ordering for taking multiple locks.',
      Retry:'Re-executing the relevant transaction after a recoverable failure.' },
    takeaways:['A blocking edge alone can resolve when its holder completes.', 'A consistent acquisition order prevents the specific two-row cycle shown.'],
    deepDive:['Follow the arrows','A holds X and asks for Y. B holds Y and asks for X. Each transaction needs the other to release its row, so neither can reach commit. In the recovery scenario the lock manager rolls B back and A acquires Y.','When both transactions request X first, the waiter holds neither conflicting resource. The transaction holding X can acquire Y and complete. An application handling a deadlock retry must preserve transaction boundaries and take care with side effects outside the database.'],
    extraSections:[
      {
        id:'db-deadlock-detector-retry',
        title:'Lazy Deadlock Detection (`deadlock_timeout`) & Safe Retry Loops',
        paragraphs:[
          'Checking a global Wait-For Graph on every lock wait would hurt throughput when most locks clear in microseconds. PostgreSQL waits `deadlock_timeout` (default `1s`) *before* launching cycle detection: if a waiter is still blocked after 1s, it traverses `A → B → ... → A` and aborts one victim (`SQLSTATE 40P01`).',
          'Never place external side effects (sending an email or charging Stripe) *inside* a transaction that might retry on deadlock or serialization failure (`40001`), and always use **consistent key sorting** (`WHERE id = ANY(...) ORDER BY id FOR UPDATE`) for multi-row updates.',
        ],
        callout:{
          kind:'insight',
          title:'Sort Keys in Single `FOR UPDATE` Queries Too!',
          body:'Even `UPDATE accounts SET ... WHERE id IN (10, 5)` can lock Row 10 then 5 in one session and 5 then 10 in another—lock explicitly via `SELECT ... ORDER BY id FOR UPDATE` first!',
        },
      },
    ],
    codeBlueprints:[
      {title:'Prevent Deadlocks by Acquiring Row Locks in Primary-Key Order (SQL)',language:'SQL',caption:'Sorting locked rows ascending eliminates circular waits across concurrent multi-row transfers.',code:'BEGIN;\n  -- Lock both rows in deterministic ascending id order BEFORE updating balances\n  SELECT id FROM accounts WHERE id IN (:from_id, :to_id) ORDER BY id FOR UPDATE;\n  UPDATE accounts SET balance = balance - :amt WHERE id = :from_id;\n  UPDATE accounts SET balance = balance + :amt WHERE id = :to_id;\nCOMMIT;'},
      {title:'Retry Serializable / Deadlock Failures Cleanly (`40P01` / `40001`)',language:'TypeScript',caption:'Re-execute the entire database transaction from `BEGIN` with jittered backoff on SQLSTATE `40P01` or `40001`.',code:`export async function runWithTxRetry<T>(runTx: () => Promise<T>, maxTries = 4): Promise<T> {
  for (let i = 0; i < maxTries; i++) {
    try { return await runTx(); }
    catch (err: any) {
      if ((err?.code === '40P01' || err?.code === '40001') && i < maxTries - 1) {
        await new Promise((r) => setTimeout(r, 10 + Math.random() * 25 * 2 ** i));
        continue;
      }
      throw err;
    }
  }
  throw new Error('Exhausted transaction retries');
}`},
    ],
    prediction:['One arrow points from B to A and A is still running. Is this a deadlock?', ['Yes','No, A can still complete','Yes, after any wait'],1,'A cycle requires another dependency leading back to B.'],
    approaches:[['Consistent row order','Prevents this circular wait','All paths must use the order','Transfers and batch updates'],['Abort and retry','Restores progress after a cycle','Wastes work and needs retry handling','Unavoidable dynamic dependencies']],
    cases:[['Transfers','Two account rows','Sorting account IDs before locking prevents opposing lock orders.'],['Batch writer','Transaction retry','A deadlock victim can roll back and retry the complete unit of work.']],
    questions:[
      ['What does an edge A → B mean?','A waits for a lock held by B','A owns every row','B has already rolled back','Edges point from waiters to holders.'],
      ['What releases the victim’s locks?','Rolling back its transaction','Taking another snapshot','Reading the optimizer statistics','Rollback ends the transaction and releases the locks shown.'],
      ['Which strategy avoids the modeled cycle?','Take X before Y in both transactions','Take opposite orders','Add a third wait edge','The common ordering lets the first holder finish.'],
    ],
  }),
];
