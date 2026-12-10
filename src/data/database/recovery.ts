import { lessonFactory } from '../visualLesson';
import { databaseActivities } from './activities';
const lesson = lessonFactory(databaseActivities, 'Database Internals');

export const recoveryLessons = [
  lesson('db-durability', 10, 'Intermediate', {
    id:'db-wal', title:'Write-ahead logging & durable commit', subtitle:'Crash between a buffered log record, a durable commit, and a data-page write.',
    intuition:'Persist the instructions for a change before relying on the rewritten page.',
    model:'Write-ahead logging requires the corresponding log records to reach stable storage before a dirty page can be persisted. A synchronous commit waits for its log commit record to be durable.',
    terms:{ WAL:'Write-ahead log, an ordered log recording changes for recovery.',
      'Dirty page':'A buffered page containing modifications that may not be reflected on disk.',
      Flush:'Forcing buffered work toward its required persistent destination.',
      'Commit record':'A log record recording transaction completion.',
      'Stable storage':'Storage expected to preserve writes across the failure being modeled.',
      'Group commit':'Allowing one durable log flush to cover several transactions.' },
    takeaways:['A synchronous commit can be durable while its data page remains dirty.', 'An asynchronous acknowledgment can precede durability.'],
    deepDive:['Separate logs from data pages','The buffer holds balance 120 after the update. The old disk page still holds 100. The lab queues the commit record at step three and makes the log durable at step four. If power fails after step four, redo can reconstruct 120 from the log.','With asynchronous acknowledgment in the lab, a failure at step three loses the buffered transaction. A production database may group commit records in one durable flush. Its guarantees depend on configured durability settings and the storage system honoring those operations.'],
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
    terms:{ Checkpoint:'Recorded recovery information that helps bound where scanning must begin.',
      LSN:'Log sequence number, an ordered position in the write-ahead log.',
      'Page LSN':'The latest log position reflected in a page.',
      Redo:'Reapply a logged change when a durable page lacks it.',
      Undo:'Reverse uncommitted effects when required by a recovery design.',
      Idempotence:'Repeating an operation does not change the final result beyond the first successful application.' },
    takeaways:['Existing page state determines whether a given record needs redo.', 'This committed-only model is an illustration. Recovery algorithms can redo changes before resolving uncommitted effects.'],
    deepDive:['Rebuild balances from durable state','The illustrated checkpoint starts the scan after LSN 10. Transaction A changes page A to 120 at LSN 11. B changes page B to 180 at LSN 13. With both commits present and neither page updated, redo restores both changes. If A’s page already has LSN 11, its update can be skipped.','The simulator knows commit status before applying updates and assumes uncommitted pages never reach disk. Real engines may use a different recovery design. For example, a design that repeats history can replay changes and then undo losers, and PostgreSQL uses transaction visibility when interpreting tuple versions.'],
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
