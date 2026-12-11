import { lessonFactory } from '../visualLesson';
import { databaseActivities } from './activities';
const lesson = lessonFactory(databaseActivities, 'Database Internals');

export const recoveryLessons = [
  lesson('db-durability', 10, 'Intermediate', {
    id:'db-wal', title:'Write-ahead logging & durable commit', subtitle:'Crash between a buffered log record, a durable commit, and a data-page write.',
    intuition:'Persist the instructions for a change before relying on the rewritten page.',
    model:'Write-ahead logging requires the corresponding log records to reach stable storage before a dirty page can be persisted. A synchronous commit waits for its log commit record to be durable.',
    analogy: {
      title: 'Mailing a Fireproof Carbon-Copy Contract Before Repainting the Office Ledger',
      story: 'Updating scattered 8 KB B-tree and heap data pages directly on every commit requires dozens of slow random disk seeks. Instead, a database scribbles a tiny sequential line in its fireproof **WAL** (`fsync` fast!) and immediately returns `COMMIT OK`—leaving dirty data pages safely in RAM to flush asynchronously in batches!',
      mapping: [
        { realWorld: 'Fireproof sequential journal sealed at commit', concept: 'WAL fsync() (Sequential I/O)' },
        { realWorld: 'Bundling 20 diners’ receipts into 1 vault trip', concept: 'Group Commit Batch Flush' },
        { realWorld: 'Leaving updated account book on desk briefly', concept: 'Buffered Dirty Heap Page (STEAL / NO-FORCE)' },
      ],
    },
    feynmanPrompt: 'Explain the STEAL / NO-FORCE buffer policy enabled by WAL, why `full_page_writes` prevents torn 8 KB pages, and what Group Commit speeds up.',
    terms:{ WAL:'Write-ahead log, an ordered log recording changes for recovery.',
      'Dirty page':'A buffered page containing modifications that may not be reflected on disk.',
      Flush:'Forcing buffered work toward its required persistent destination.',
      'Commit record':'A log record recording transaction completion.',
      'Stable storage':'Storage expected to preserve writes across the failure being modeled.',
      'Group commit':'Allowing one durable log flush to cover several transactions.' },
    takeaways:['A synchronous commit can be durable while its data page remains dirty.', 'An asynchronous acknowledgment can precede durability.'],
    deepDive:['Separate logs from data pages','The buffer holds balance 120 after the update. The old disk page still holds 100. The lab queues the commit record at step three and makes the log durable at step four. If power fails after step four, redo can reconstruct 120 from the log.','With asynchronous acknowledgment in the lab, a failure at step three loses the buffered transaction. A production database may group commit records in one durable flush. Its guarantees depend on configured durability settings and the storage system honoring those operations.'],
    extraSections:[
      {
        id:'db-wal-torn-pages-group-commit',
        title:'Group Commit Batching & Full-Page Writes Against Torn 8 KB Pages',
        paragraphs:[
          'Calling `fsync()` once per transaction limits spinning/cloud NVMe commits to a few hundred/sec. **Group Commit** pauses a few microseconds while concurrent commits queue up, sealing 20–200 transaction commit records inside ONE sequential `fsync()` syscall—lifting TPS 10× without sacrificing durability!',
          'Because OS/SSD sectors flush in 512B–4KB pieces, a power loss halfway through flushing an 8 KB PostgreSQL heap page creates a **torn page** half-old/half-new. Enabling `full_page_writes = on` logs a full 8 KB before-image on the first modification after each checkpoint, guaranteeing recovery can restore intact pages cleanly.',
        ],
        callout:{
          kind:'formula',
          title:'Two Golden Rules of Write-Ahead Logging',
          body:'1) UNDO/STEAL rule: Flush log record L BEFORE writing dirty page P (flushedLSN ≥ pageLSN)   |   2) Durability rule: Flush commit record BEFORE acking client',
        },
      },
    ],
    codeBlueprints:[
      {title:'Inspect Live PostgreSQL WAL Position & Flush Stats',language:'SQL',caption:'Monitor current WAL write/insert/flush LSN offsets and check `synchronous_commit` durability mode.',code:'SELECT pg_current_wal_lsn() AS wal_pos,\n       pg_current_wal_flush_lsn() AS durable_pos;\n\nSHOW synchronous_commit;\nSHOW full_page_writes;'},
      {title:'Per-Statement Async Commit Override (`synchronous_commit = off`)',language:'SQL',caption:'Safely accelerate non-critical clickstream inserts inside one transaction without disabling cluster durability.',code:'BEGIN;\n  SET LOCAL synchronous_commit = off;\n  INSERT INTO analytics_events (user_id, action) VALUES (42, \'page_view\');\nCOMMIT;'},
    ],
    prediction:['The log and commit are durable, but the data page still has 100. What value can recovery restore?', ['100 only','120','The row must disappear'],1,'Redo uses the durable log to reconstruct the committed change.'],
    approaches:[['Synchronous commit','Acknowledgment meets the modeled durability guarantee','Waits for the log sync','Required durable writes'],['Asynchronous commit','Acknowledges sooner','A crash can lose recently acknowledged commits','Workloads accepting that loss window']],
    cases:[['Payment ledger','Synchronous durability','A successful commit can be recovered even before the balance page is flushed.'],['Telemetry','Buffered acknowledgment','Some applications accept a bounded loss window to reduce response time.']],
    questions:[
      ['Which must become durable first under the write-ahead rule?','The relevant WAL records','The dirty data page','The whole buffer pool','Recovery requires the log to describe any persisted change.'],
      ['What can one group commit flush cover?','Several transactions’ commit records','Only the first byte in a page','Only read-only statements','One flush can advance durability across multiple log records.'],
      ['What is lost by a crash immediately after the asynchronous acknowledgment shown?','The buffered update to 120','Every change before the checkpoint','The older durable value of 100','The new transaction is still in volatile state.'],
    ],
  }),
  lesson('db-durability', 11, 'Advanced', {
    id:'db-recovery', title:'Capstone · Checkpoint and redo recovery', subtitle:'Recover two pages and use their log sequence numbers to distinguish missing and already-applied updates.',
    intuition:'Start from the saved pages and replay the durable instructions that they still need.',
    model:'A checkpoint establishes a recovery starting point. A redo pass compares update and page log sequence numbers so repeated recovery can reproduce the committed state.',
    analogy: {
      title: 'Stamping Every Receipt Page With a Serial Line Number (`pageLSN`)',
      story: 'After a blackout, recovery starts at the last **Checkpoint** bookmark instead of scanning 500 GB of ancient logs! For each WAL entry `#11`, recovery compares `#11` against the `pageLSN` stamped in the top corner of Page A: if `pageLSN >= 11`, skip it cleanly (`Idempotent!`); if `pageLSN < 11`, reapply `#11`!',
      mapping: [
        { realWorld: 'Bookmark limiting how far back recovery scans', concept: 'Redo Checkpoint / `redoLSN`' },
        { realWorld: 'Serial stamp printed on top of each book page', concept: 'Page Header `pageLSN`' },
        { realWorld: 'Skipping receipts already stamped onto the page', concept: 'LSN Comparison (`recLSN <= pageLSN`)' },
      ],
    },
    feynmanPrompt: 'Walk through the 3 ARIES crash recovery phases (Analysis → Redo → Undo) and explain why Redo repeats history before Undo uses CLRs.',
    terms:{ Checkpoint:'Recorded recovery information that helps bound where scanning must begin.',
      LSN:'Log sequence number, an ordered position in the write-ahead log.',
      'Page LSN':'The latest log position reflected in a page.',
      Redo:'Reapply a logged change when a durable page lacks it.',
      Undo:'Reverse uncommitted effects when required by a recovery design.',
      Idempotence:'Repeating an operation does not change the final result beyond the first successful application.' },
    takeaways:['Existing page state determines whether a given record needs redo.', 'This committed-only model is an illustration. Recovery algorithms can redo changes before resolving uncommitted effects.'],
    deepDive:['Rebuild balances from durable state','The illustrated checkpoint starts the scan after LSN 10. Transaction A changes page A to 120 at LSN 11. B changes page B to 180 at LSN 13. With both commits present and neither page updated, redo restores both changes. If A’s page already has LSN 11, its update can be skipped.','The simulator knows commit status before applying updates and assumes uncommitted pages never reach disk. Real engines may use a different recovery design. For example, a design that repeats history can replay changes and then undo losers, and PostgreSQL uses transaction visibility when interpreting tuple versions.'],
    extraSections:[
      {
        id:'db-recovery-aries-phases',
        title:'Inside ARIES Recovery: Analysis → Redo (Repeating History) → Undo + CLRs',
        paragraphs:[
          'Classic **ARIES** (used in DB2, SQL Server, and MySQL InnoDB undo/redo) handles `STEAL/NO-FORCE` buffer pools in three passes: (1) **Analysis** scans forward from the last checkpoint to discover active loser transactions and dirty pages; (2) **Redo** replays *all* logged updates where `pageLSN < recLSN` (even losers!) to restore exact pre-crash page state; (3) **Undo** rolls back uncommitted losers backward, writing **Compensation Log Records (CLRs)** so even a crash *during recovery* never undoes the same record twice!',
          'PostgreSQL simplifies Step 3 dramatically using MVCC: because aborted transactions never commit in `pg_xact`, their tuple `xmin` stays marked aborted—leaving zero physical Undo pass needed at startup recovery!',
        ],
        callout:{
          kind:'insight',
          title:'LSN Idempotency Condition',
          body: 'During Redo: apply WAL record at LSN `L` to page `P` IF AND ONLY IF `P.pageLSN < L`, then set `P.pageLSN = L`. Re-running recovery 10 times produces identical pages!',
        },
      },
    ],
    codeBlueprints:[
      {title:'Idempotent LSN-Guarded Redo Loop (TypeScript)',language:'TypeScript',caption:'Compare each WAL record’s LSN against the target page’s `pageLSN` so repeated recovery stays idempotent.',code:`interface WalRec { lsn: number; txId: string; pageId: string; newVal: number; committed: boolean }

export function redoFromCheckpoint(pages: Record<string, { val: number; pageLsn: number }>, wal: WalRec[], checkpointLsn: number) {
  let applied = 0;
  for (const r of wal) {
    if (r.lsn <= checkpointLsn || !r.committed) continue;
    const page = pages[r.pageId];
    if (page.pageLsn < r.lsn) { // Only reapply if page lags behind WAL record LSN
      page.val = r.newVal;
      page.pageLsn = r.lsn;
      applied++;
    }
  }
  return applied;
}`},
      {title:'Monitor PostgreSQL Checkpointer Frequency & WAL Recovery Replay',language:'SQL',caption:'Inspect checkpoint sync times, requested vs timed checkpoints, and dirty buffer writes.',code:'SELECT num_timed, num_requested, write_time, sync_time, buffers_written\nFROM pg_stat_checkpointer;\n\n-- Force a clean checkpoint manually during maintenance\nCHECKPOINT;'},
    ],
    prediction:['Page A already contains LSN 11. What should this recovery pass do with the update at LSN 11?', ['Apply it again','Skip it','Undo both transactions'],1,'That update is already reflected in the durable page.'],
    approaches:[['Scan from a checkpoint','Bounds the log range to inspect','Checkpoint work consumes I/O','Crash recovery'],['Replay archived logs','Restores a base backup to a chosen point','Needs the relevant base and continuous log history','Point-in-time recovery']],
    cases:[['Unexpected restart','Missing committed page writes','Recovery reconstructs changes whose log is durable.'],['Backup restore','Point-in-time recovery','A base backup and archived log records restore to the chosen recovery point.']],
    questions:[
      ['If neither change is on disk and both commits are durable, how many updates does this model redo?','Two','One','Zero','Each page is behind the logged committed change.'],
      ['Which comparison decides whether an already committed update is reflected?','Record LSN versus page LSN','Account ID versus transaction age','Table name versus WAL size','The page LSN describes how far that page’s state has advanced.'],
      ['B has no commit in the committed-only model. What is B after recovery?','200','180','120','Its old page value is retained.'],
    ],
  }),
];
