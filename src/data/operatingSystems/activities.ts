import { activity } from '../labActivity';

export const osActivities = {
  'os-syscall': activity('System call trace', 'Trace step', 0, 4, 1, [
    ['Read', 2, 'The kernel looks up the open file and checks read access.'],
    ['Write', 3, 'The kernel copies the supplied bytes into its file cache.'],
    ['Invalid descriptor', 4, 'The caller receives EBADF. No bytes moved.'],
  ]),
  'os-process': activity('Process state machine', 'Event index', 0, 5, 1, [
    ['I/O wait', 3, 'The process sleeps until the device signals completion.'],
    ['Preemption', 3, 'The timer puts the unfinished process back on the ready queue.'],
    ['Exit', 4, 'An exited child retains a status record until its parent waits.'],
  ]),
  'os-schedule': activity('CPU scheduling timeline', 'Elapsed ticks', 0, 10, 4, [
    ['FIFO', 6, 'The six-tick job finishes before the shorter jobs start.'],
    ['Shortest first', 2, 'The two-tick job finishes first.'],
    ['Round robin', 6, 'All three jobs have received CPU time with a two-tick quantum.'],
  ]),
  'os-lock': activity('Shared counter interleavings', 'Instruction step', 0, 6, 3, [
    ['Interleaved', 6, 'Two increments leave the counter at one because both threads read zero.'],
    ['Serial order', 6, 'The second load observes the first store and the result is two.'],
    ['Mutex', 3, 'A finishes its protected update before B can read the counter.'],
  ]),
  'os-deadlock': activity('Two-lock acquisition trace', 'Acquisition step', 0, 4, 2, [
    ['Opposite order', 4, 'Each thread owns one lock and waits for the other, forming a cycle.'],
    ['Common order', 2, 'B waits for L while holding no lock. A can still finish.'],
    ['One worker', 4, 'The thread releases both locks without waiting.'],
  ]),
  'os-cow': activity('Fork and copy-on-write', 'Pages touched', 0, 4, 2, [
    ['Child reads', 4, 'Reading every page leaves the four physical frames shared.'],
    ['Child writes', 2, 'Two child writes produce two private copies while the parent retains its mappings.'],
    ['Parent writes', 4, 'The parent now owns four private copies and the child retains the original data.'],
  ]),
  'os-translate': activity('Virtual address translator', 'Virtual byte address', 0, 31, 10, [
    ['Process A', 10, 'Page one maps to frame three. The two-byte offset survives translation.'],
    ['Process B', 10, 'The same address maps to frame zero in B’s page table.'],
    ['Unmapped page', 18, 'The page table has no valid mapping for page two.'],
  ]),
  'os-replace': activity('Page replacement trace', 'References issued', 1, 10, 4, [
    ['FIFO', 5, 'The oldest arrival leaves even though it was recently used.'],
    ['LRU', 5, 'The least recently accessed page leaves the resident set.'],
    ['Optimal', 10, 'An offline policy uses the future reference string as a comparison bound.'],
  ]),
  'os-file': activity('File block mapper', 'Logical block', 0, 7, 2, [
    ['Contiguous', 5, 'Logical block five lives five blocks beyond the file’s starting block.'],
    ['Indexed', 5, 'A block pointer reaches a nonadjacent physical block.'],
    ['Sparse', 3, 'The hole reads as zero without allocating a data block.'],
  ]),
  'os-journal': activity('Crash recovery timeline', 'Crash after phase', 0, 4, 2, [
    ['Journaled create', 2, 'The committed transaction can be replayed before home metadata is updated.'],
    ['Ordered writes only', 1, 'A durable inode exists before its directory entry, leaving an orphan in this model.'],
    ['Journaled unlink', 1, 'An incomplete transaction is ignored and the old name still exists.'],
  ]),
  'os-pipe': activity('Bounded pipe trace', 'Elapsed ticks', 0, 12, 4, [
    ['Fast writer', 8, 'A full pipe forces the producer to wait for space.'],
    ['Fast reader', 8, 'The consumer often waits while the pipe is empty.'],
    ['Matched rates', 8, 'Reader and writer sustain one transferred byte per tick.'],
  ]),
  'os-workload': activity('Capstone · CPU and device trace', 'Elapsed ticks', 0, 14, 5, [
    ['CPU job alone', 8, 'One CPU-bound process completes eight ticks without device traffic.'],
    ['Blocking read', 8, 'A single reader leaves the core idle while the device works.'],
    ['Mixed workload', 8, 'A ready compute job uses the core while the reader waits for I/O.'],
  ]),
};
export type OsLabId = keyof typeof osActivities;
