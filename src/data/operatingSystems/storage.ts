import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';
const lesson = lessonFactory(osActivities, 'Operating Systems');

export const storageLessons = [
  lesson('os-storage', 9, 'Intermediate', {
    id: 'os-file', title: 'Files, inodes & block allocation', subtitle: 'Follow a logical file block through contiguous, indexed, and sparse layouts.',
    intuition: 'A file looks like one continuous strip of bytes even when its pieces occupy distant places on a device.',
    model: 'A directory resolves a name to a file object. File metadata maps logical offsets to allocated storage, and an unallocated hole can supply zeros.',
    terms: { Directory: 'A mapping from names to file identities.', Inode: 'A file-system record of a file’s metadata and data mapping.', Extent: 'A run of adjacent logical blocks described by a start and length.', 'Logical block': 'A block position within a file.', 'Sparse file': 'A file whose logical range includes unallocated holes.', 'Hard link': 'Another directory entry referring to the same file identity.', 'Page cache': 'Memory used by the OS to cache file contents.' },
    takeaways: ['File size and allocated data bytes can differ.', 'Separate name lookup from mapping a file offset to data.'],
    deepDive: ['From a pathname to bytes', 'Opening a path resolves directory entries and yields a handle to a file. Reading an offset then consults its data mapping. The lab uses eight logical blocks of 4 KiB, making every file 32 KiB long even if some logical blocks are holes.', 'A contiguous run can be stored compactly as an extent. Indexed layouts can represent scattered blocks. A sparse mapping can omit holes entirely. Real file systems also consume metadata space that the data-block counter excludes.'],
    prediction: ['A read lands in a hole inside the file’s length. What bytes arrive?', ['Zeros', 'Random old disk data', 'An end-of-file indication'], 0, 'A hole is part of the logical file and reads as zero.'],
    approaches: [['Extents', 'Compact metadata for long runs', 'Fragmentation splits runs', 'Large sequential files'], ['Sparse allocation', 'Skips storage for empty regions', 'Physical size can grow later', 'Virtual disk images']],
    cases: [['Virtual machine', 'Disk image', 'Unwritten guest sectors can occupy holes in the host file.'], ['Media recorder', 'Sequential footage', 'Long adjacent runs reduce mapping overhead while recording.']],
    questions: [
      ['Which object associates a filename with a file identity?', 'Directory', 'CPU register', 'Free frame list', 'A directory entry binds a name to a file.'],
      ['How large is an eight-block file with 4 KiB blocks?', '32 KiB', '8 KiB', '4 KiB', 'Eight times four is thirty-two.'],
      ['What can two hard links share?', 'One inode', 'A required common name', 'Different copies of every data block', 'Both directory entries refer to the same file object.'],
    ],
  }),
  lesson('os-storage', 10, 'Advanced', {
    id: 'os-journal', title: 'Journaling & crash consistency', subtitle: 'Crash a metadata update at each durable phase and inspect the recovered directory.',
    intuition: 'A receipt listing all the pieces of an update lets recovery finish the work after power returns.',
    model: 'A redo journal records the intended metadata updates and a durable commit before installation at their final locations. Recovery can reinstall a committed transaction.',
    terms: { Journal: 'An ordered log used to recover file-system changes.', Transaction: 'A group of updates treated as one recovery unit.', Commit: 'The durable record that makes a journal transaction eligible for replay.', Replay: 'Reapplying committed changes to their home locations.', 'Crash consistency': 'Maintaining defined on-disk invariants after interruption.', Orphan: 'An allocated file object with no reachable directory entry in the modeled create operation.', Durability: 'Persistence of acknowledged state across the assumed failure model.' },
    takeaways: ['Writing part of a log is insufficient to commit the update.', 'Metadata consistency and durability of arbitrary user data are separate guarantees.'],
    deepDive: ['Crash between two related writes', 'Creating a file can touch allocation metadata and its parent directory. In the simplified ordered-write trace, the inode is allocated first. If power fails at that moment, no directory entry reaches it. The journaled version describes both changes in a transaction.', 'The model assumes atomic block writes, durable ordering and idempotent redo. A committed record can be replayed after a crash during installation. File systems vary in their treatment of file data, write barriers, checksums, and application-level synchronization.'],
    prediction: ['Power fails after journal commit and before home installation. What should recovery do?', ['Ignore the committed record', 'Replay the committed metadata', 'Allocate a second file'], 1, 'The durable commit tells recovery to install the complete update.'],
    approaches: [['Redo journal', 'Bounded log replay', 'Extra metadata writes', 'Frequent small updates'], ['Consistency scan', 'Can reconstruct specific invariants', 'Recovery time scales with scanned state', 'Checking or repairing storage']],
    cases: [['Build machine', 'File creation', 'A crash during a build can interrupt updates to allocation and directory metadata.'], ['Package manager', 'Replacing a file', 'Applications combine file synchronization and namespace operations according to durability requirements.']],
    questions: [
      ['Which record distinguishes a complete journal transaction here?', 'Commit record', 'The first payload block', 'The process PID', 'Only committed log entries are replayable.'],
      ['Why should installation tolerate replay?', 'A crash may occur after home writes but before log cleanup', 'The scheduler always runs it twice', 'Every file must have two inodes', 'Recovery may encounter a committed, already applied entry.'],
      ['What can exist after phase one of the unjournaled create?', 'An unreachable allocated inode', 'Two directory entries', 'A fully replayable commit', 'The directory update has not reached storage.'],
    ],
  }),
  lesson('os-io', 11, 'Intermediate', {
    id: 'os-pipe', title: 'IPC, pipes & backpressure', subtitle: 'Connect a producer and consumer through a three-byte pipe and track both ends.',
    intuition: 'When a narrow chute fills, the sender must wait for the receiver to remove something.',
    model: 'A pipe is a bounded byte stream. Successful writes add bytes and reads remove them in order. Relative producer and consumer rates determine where waiting appears.',
    terms: { IPC: 'Interprocess communication through mechanisms such as pipes, sockets or shared memory.', Pipe: 'A kernel-buffered byte stream with read and write endpoints.', Backpressure: 'Slowing a producer when downstream capacity is exhausted.', 'Blocking I/O': 'An operation that can suspend the calling thread until progress is possible.', 'Nonblocking I/O': 'An operation that returns promptly when it would otherwise wait.', EOF: 'End of file. A pipe reader sees it after all writers close and buffered bytes drain.' },
    takeaways: ['Buffered bytes equal successful writes minus successful reads.', 'A temporarily empty pipe with a live writer is different from an exhausted closed stream.'],
    deepDive: ['Follow the buffer after each tick', 'The pipe holds three bytes. In the fast-writer trace the writer attempts a byte every tick and the reader consumes every third tick. A full buffer denies further progress until space becomes available. The graph records depth after both endpoints act.', 'In the fast-reader trace the producer writes on ticks 1, 4, 7 and so on. The reader can drain immediately and often waits on an empty buffer. Real pipes operate on variable byte counts and scheduling is independent of this deterministic tick order.'],
    prediction: ['The reader pauses but the sender keeps writing. Which resource runs out?', ['Pipe buffer space', 'Process identifiers', 'File names'], 0, 'Unread bytes accumulate until the bounded buffer fills.'],
    approaches: [['Pipe', 'Ordered bytes with built-in flow control', 'Copies and bounded capacity', 'Shell pipelines'], ['Shared memory', 'Direct access to common data', 'Requires explicit coordination', 'Large local data exchanges']],
    cases: [['Shell', 'Command pipeline', 'One process writes stdout into the pipe consumed as another process’s stdin.'], ['Worker service', 'Slow consumer', 'A bounded stream prevents unbounded accumulation when parsing falls behind.']],
    questions: [
      ['Six bytes written and four read leave how many buffered?', 'Two', 'Ten', 'Four', 'Buffer occupancy is writes minus reads.'],
      ['What can a nonblocking read return on an empty pipe with writers open?', 'A would-block indication', 'Guaranteed EOF', 'A fabricated zero byte', 'Data may arrive later.'],
      ['When does a drained pipe report EOF?', 'After all write ends close', 'After one idle tick', 'When the producer changes cores', 'No writer remains to supply further bytes.'],
    ],
  }),
  lesson('os-io', 12, 'Advanced', {
    id: 'os-workload', title: 'Capstone · CPU and device overlap', subtitle: 'Reconstruct a mixed workload from its CPU and device timelines.',
    intuition: 'While one cook waits for the oven, another can use the counter. Both resources can be busy during the same minute.',
    model: 'A blocking request removes one thread from the ready set while a device works independently. The CPU can dispatch other ready work until I/O completion makes the original task runnable.',
    terms: { 'CPU burst': 'An interval of computation between waits.', 'I/O bound': 'A workload limited primarily by waiting for input or output.', 'CPU bound': 'A workload whose progress is mainly limited by computation.', Interrupt: 'A hardware notification that directs the CPU to a handler.', DMA: 'Direct memory access. A device transfers data to or from memory without a CPU copy of each byte.', Utilization: 'Busy resource time divided by the observation interval.', Overlap: 'Time during which multiple resources perform work concurrently.' },
    takeaways: ['Measure CPU busy time and device busy time separately.', 'The sum of service times can exceed elapsed time when operations overlap.'],
    deepDive: ['Account for one elapsed interval', 'R runs for two ticks, blocks on a four-tick read, then needs two more CPU ticks. C needs eight CPU ticks. With only R, the core is idle for the middle four ticks. In the mixed run, C uses all four ticks while the device serves R.', 'At device completion, the modeled scheduler immediately favors the reader. Compare traces at the same elapsed tick. Production traces may also contain dispatch overhead, device queues, interrupts and DMA completion delays. A high CPU percentage by itself does not reveal which task is waiting.'],
    prediction: ['Can four ticks of device work overlap four ticks of computation on one core?', ['Yes, if another task is ready', 'Only with four cores', 'No, I/O stops the machine'], 0, 'A device and a CPU can work concurrently.'],
    approaches: [['Blocking worker', 'Straightforward control flow', 'An individual worker waits', 'Simple sequential tasks'], ['Event-driven I/O', 'One loop can coordinate many waits', 'More explicit state management', 'High-concurrency services']],
    cases: [['Compiler', 'Reading source files', 'One compilation can use the CPU while another waits for input.'], ['Storage service', 'Mixed trace', 'Correlating CPU and I/O tracks separates device delay from runnable-queue delay.']],
    code: { title: 'Read the resource trace', language: 'pseudocode', caption: 'Advance the device and CPU on the same time axis.', code: 'for each tick:\n    dispatch a ready task\n    run one CPU slice\n    advance outstanding device service\n    wake tasks whose I/O completed' },
    questions: [
      ['How many ticks does the reader alone take from start to finish?', 'Eight', 'Four', 'Six', 'Two CPU ticks + four device ticks + two CPU ticks = eight.'],
      ['Which state is R in while the device works?', 'Blocked', 'Running on the CPU', 'Zombie', 'Its next CPU burst depends on I/O completion.'],
      ['Why does C help utilize the core?', 'C remains runnable during the read', 'C shortens the device operation', 'C shares R’s program counter', 'Independent ready work can fill idle CPU intervals.'],
    ],
  }),
];
