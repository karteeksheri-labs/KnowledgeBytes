import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';
const lesson = lessonFactory(osActivities, 'Operating Systems');

export const storageLessons = [
  lesson('os-storage', 9, 'Intermediate', {
    id: 'os-file', title: 'Files, inodes & block allocation', subtitle: 'Follow a logical file block through contiguous, indexed, and sparse layouts.',
    intuition: 'A file looks like one continuous strip of bytes even when its pieces occupy distant places on a device.',
    model: 'A directory resolves a name to a file object. File metadata maps logical offsets to allocated storage, and an unallocated hole can supply zeros.',
    analogy: {
      title: 'A Library Card Saying "Book #42" + Chapters Stored in Warehouse Runs (Extents)',
      story: 'The hallway sign (`Directory`) does NOT hold the book—it only pairs the title `"app.log"` with shelf ID `#42` (`Inode`). Inside file `#42`, instead of listing every single page separately, ext4/XFS Extent trees record `"pages 1–500 live together in Aisle 8"` and skip blank unwritten holes completely (`Sparse Files`)!',
      mapping: [
        { realWorld: 'Hallway index pairing name to shelf #42', concept: 'Directory Entry (dentry) → Inode #42' },
        { realWorld: 'Master card listing size, permissions & locations', concept: 'Inode Metadata Record' },
        { realWorld: 'Listing "1,000 consecutive boxes in Row B"', concept: 'Extent Run (start, length)' },
        { realWorld: 'Skipping empty air inside sparse VM images', concept: 'Sparse Unallocated Hole' },
      ],
    },
    feynmanPrompt: 'Explain why deleting one hard link with `rm` does not erase data blocks while another hard link exists, and how sparse files differ in logical vs physical size.',
    terms: { Directory: 'A mapping from names to file identities.', Inode: 'A file-system record of a file’s metadata and data mapping.', Extent: 'A run of adjacent logical blocks described by a start and length.', 'Logical block': 'A block position within a file.', 'Sparse file': 'A file whose logical range includes unallocated holes.', 'Hard link': 'Another directory entry referring to the same file identity.', 'Page cache': 'Memory used by the OS to cache file contents.' },
    takeaways: ['File size and allocated data bytes can differ.', 'Separate name lookup from mapping a file offset to data.'],
    deepDive: ['From a pathname to bytes', 'Opening a path resolves directory entries and yields a handle to a file. Reading an offset then consults its data mapping. The lab uses eight logical blocks of 4 KiB, making every file 32 KiB long even if some logical blocks are holes.', 'A contiguous run can be stored compactly as an extent. Indexed layouts can represent scattered blocks. A sparse mapping can omit holes entirely. Real file systems also consume metadata space that the data-block counter excludes.'],
    extraSections: [
      {
        id: 'os-file-extents-dentry',
        title: 'Hard Links, Unlink Semantics & Ext4/XFS Extent Trees',
        paragraphs: [
          'Because a filename lives in a **Directory** while permissions, timestamps, link count (`nlink`), and block pointers live in the **Inode**, creating a hard link adds a second name pointing at the same inode (`nlink = 2`). Deleting a file (`unlink()`) decrements `nlink`—even when `nlink` hits `0`, the kernel waits until every open file descriptor closes before reclaiming blocks!',
          'Modern filesystems (ext4, XFS, Btrfs) replace tiny 4 KB indirect block pointers with **Extent B-trees**: one 12-byte extent descriptor maps up to 128 MiB of contiguous disk blocks, slashing metadata seeks on multi-gigabyte databases and VM images.',
        ],
        callout: {
          kind: 'insight',
          title: 'Why Disk Space Seems Missing After Deleting an Open Log File',
          body: 'Running `rm huge.log` removes its directory name immediately, yet physical disk blocks stay allocated as long as a daemon still holds an open FD (`lsof +L1`)!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Inspect Apparent Size vs. Allocated Physical Disk Blocks',
        language: 'bash',
        caption: 'Create a sparse 10 MiB hole file and inspect actual allocated 512B/4K blocks via `stat` and `filefrag`.',
        code: `# Create a 10 MiB sparse file occupying 0 real data blocks on disk
truncate -s 10M sparse_disk.img

# Compare apparent Size vs allocated Blocks × IO Block and inspect physical extents
stat sparse_disk.img && filefrag -v sparse_disk.img`,
      },
      {
        title: 'Write Inside Sparse File Offset Using POSIX `pwrite()`',
        language: 'C',
        caption: 'Seek/write cleanly to block 7 without allocating blocks 0–6.',
        code: `#include <fcntl.h>
#include <unistd.h>
int write_sparse_tail(const char *path) {
    int fd = open(path, O_CREAT | O_WRONLY | O_TRUNC, 0644);
    if (fd < 0) return -1;
    pwrite(fd, "END!", 4, 7 * 4096); // Blocks 0..6 remain an unallocated zero-filled hole
    return close(fd);
}`,
      },
    ],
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
    analogy: {
      title: 'Writing Both Sides of a Moving Ledger on a Claim Ticket Before Carrying Furniture',
      story: 'Moving a book requires updating both the shelf-empty list AND the new room catalog. If power snaps halfway, you either lose track of a shelf or have two rooms claiming the same book (`fsck` needed!). Writing a numbered journal receipt first (`TxBegin + Updates + Commit`) lets the OS finish installing valid moves on reboot in 1 second.',
      mapping: [
        { realWorld: 'Draft receipt before final seal', concept: 'Uncommitted Journal Entry (Ignored on Crash)' },
        { realWorld: 'Stamped "APPROVED" seal on receipt', concept: 'Durable Journal Commit Block' },
        { realWorld: 'Re-executing approved receipt after blackout', concept: 'Idempotent Journal Replay' },
      ],
    },
    feynmanPrompt: 'Contrast ext4 `data=writeback` vs `data=ordered` journaling, and explain why atomic file replacement requires `fsync()` on BOTH temp file and parent directory.',
    terms: { Journal: 'An ordered log used to recover file-system changes.', Transaction: 'A group of updates treated as one recovery unit.', Commit: 'The durable record that makes a journal transaction eligible for replay.', Replay: 'Reapplying committed changes to their home locations.', 'Crash consistency': 'Maintaining defined on-disk invariants after interruption.', Orphan: 'An allocated file object with no reachable directory entry in the modeled create operation.', Durability: 'Persistence of acknowledged state across the assumed failure model.' },
    takeaways: ['Writing part of a log is insufficient to commit the update.', 'Metadata consistency and durability of arbitrary user data are separate guarantees.'],
    deepDive: ['Crash between two related writes', 'Creating a file can touch allocation metadata and its parent directory. In the simplified ordered-write trace, the inode is allocated first. If power fails at that moment, no directory entry reaches it. The journaled version describes both changes in a transaction.', 'The model assumes atomic block writes, durable ordering and idempotent redo. A committed record can be replayed after a crash during installation. File systems vary in their treatment of file data, write barriers, checksums, and application-level synchronization.'],
    extraSections: [
      {
        id: 'os-journal-ordered-atomic-save',
        title: '`data=ordered` Barriers & Crash-Safe Atomic File Saves',
        paragraphs: [
          'Why does `ext4` default to `data=ordered` instead of logging only metadata (`writeback`) or doubling every byte (`journal`)? Under `ordered`, new file data blocks flush to disk *before* the metadata commit enters the journal—so a crash after reboot can never leave an inode pointing at uninitialized old garbage blocks from a deleted secret file!',
          'Even with journaling enabled, overwriting `config.json` in place (`open(O_TRUNC)`) can yield a 0-byte empty file on crash. Safe applications write to `config.json.tmp`, call `fsync(tmp_fd)`, `rename()` atomically over `config.json`, and call `fsync(dir_fd)` so the directory entry survives too.',
        ],
        callout: {
          kind: 'warning',
          title: 'Write Caches & `fsync()` Parent Directories',
          body: 'Calling `rename()` updates the directory in memory only—without `fsync()` on the parent directory FD, a sudden power cut can lose the renamed filename completely even after `fsync(tmp_fd)` succeeded!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Crash-Safe Atomic File Save With Temp + `fsync` + `rename` (C)',
        language: 'C',
        caption: 'Guarantees readers always see either the complete old file or complete new file across power failures.',
        code: `int atomic_write_file(const char *dir_path, const char *tmp, const char *dst, const char *buf, size_t n) {
    int fd = open(tmp, O_WRONLY | O_CREAT | O_TRUNC, 0644);
    write(fd, buf, n);
    fsync(fd); // 1. Persist file data & inode BEFORE directory points to it
    close(fd);
    rename(tmp, dst); // 2. Atomic POSIX namespace swap
    int dfd = open(dir_path, O_RDONLY | O_DIRECTORY);
    if (dfd >= 0) { fsync(dfd); close(dfd); } // 3. Persist directory update
    return 0;
}`,
      },
      {
        title: 'Inspect Filesystem Mount Journal Mode & Debug Journal Stats',
        language: 'bash',
        caption: 'Verify active journaling data ordering mode (`data=ordered`) and hardware barrier support.',
        code: `# Inspect active mount options including ext4 data=ordered/writeback/journal
findmnt -n -o TARGET,FSTYPE,OPTIONS /

# Print ext4 journal (jbd2) block size and superblock info
sudo dumpe2fs -h /dev/nvme0n1p2 2>/dev/null | grep -i -E "Journal|Mount options"`,
      },
    ],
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
    analogy: {
      title: 'A Bucket-Pass Chute Connecting Two Assembly Rooms',
      story: 'Pipes (`cmd1 | cmd2`) behave like a fixed-length kernel chute between two rooms: if Worker 1 shoves boxes in faster than Worker 2 removes them, the chute fills and Worker 1 automatically pauses (`Backpressure`) instead of spilling gigabytes onto RAM! Once Worker 1 locks the door and walks out (`close(write_fd)`), Worker 2 finishes the last remaining boxes and sees `EOF`.',
      mapping: [
        { realWorld: 'Bounded 64 KiB chute connecting two rooms', concept: 'Kernel Pipe Circular Ring Buffer' },
        { realWorld: 'Fast producer forced to pause when chute is full', concept: 'Blocking Write Backpressure' },
        { realWorld: 'Consumer seeing empty chute ONLY after door closes', concept: 'EOF vs EAGAIN Nonblocking Empty' },
      ],
    },
    feynmanPrompt: 'Contrast blocking vs `O_NONBLOCK` pipe semantics, and explain why forgetting to close the unused write end causes a reader to hang instead of seeing EOF.',
    terms: { IPC: 'Interprocess communication through mechanisms such as pipes, sockets or shared memory.', Pipe: 'A kernel-buffered byte stream with read and write endpoints.', Backpressure: 'Slowing a producer when downstream capacity is exhausted.', 'Blocking I/O': 'An operation that can suspend the calling thread until progress is possible.', 'Nonblocking I/O': 'An operation that returns promptly when it would otherwise wait.', EOF: 'End of file. A pipe reader sees it after all writers close and buffered bytes drain.' },
    takeaways: ['Buffered bytes equal successful writes minus successful reads.', 'A temporarily empty pipe with a live writer is different from an exhausted closed stream.'],
    deepDive: ['Follow the buffer after each tick', 'The pipe holds three bytes. In the fast-writer trace the writer attempts a byte every tick and the reader consumes every third tick. A full buffer denies further progress until space becomes available. The graph records depth after both endpoints act.', 'In the fast-reader trace the producer writes on ticks 1, 4, 7 and so on. The reader can drain immediately and often waits on an empty buffer. Real pipes operate on variable byte counts and scheduling is independent of this deterministic tick order.'],
    extraSections: [
      {
        id: 'os-pipe-ring-sigpipe',
        title: 'Kernel 64 KiB Pipe Ring, `SIGPIPE` & Zero-Copy `splice()`',
        paragraphs: [
          'On Linux, an unnamed pipe allocates a circular ring of `4 KiB` kernel pages defaulting to `64 KiB` (`16 × 4 KiB`, tunable via `fcntl(fd, F_SETPIPE_SZ)`). Writes smaller than `PIPE_BUF` (4,096 bytes) are guaranteed POSIX-atomic—never interleaving between concurrent writers!',
          'Conversely, if the **reader** closes first while a writer keeps pushing, the kernel delivers `SIGPIPE` (and returns `EPIPE`) so upstream pipeline stages (`cat huge_file | head -n 5`) terminate immediately instead of spinning forever.',
        ],
        callout: {
          kind: 'warning',
          title: 'Close Unused Pipe Ends Immediately After `fork()`!',
          body: 'Because `fork()` duplicates both ends of the pipe into parent and child, if the parent keeps its copy of `pipefd[1]` open while trying to `read(pipefd[0])`, it blocks itself from EVER receiving EOF!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Forked Producer-Consumer Pipe With Clean EOF Closure (C)',
        language: 'C',
        caption: 'Close unused read/write descriptors immediately so child reads cleanly to EOF.',
        code: `#include <unistd.h>
void run_pipe(void) {
    int fds[2]; pipe(fds); // fds[0] = read, fds[1] = write
    if (fork() == 0) {
        close(fds[1]); // CRITICAL: close unused write end so read() hits EOF!
        char buf[64];
        while (read(fds[0], buf, sizeof(buf)) > 0) { /* process stream */ }
        close(fds[0]); _exit(0);
    }
    close(fds[0]);
    write(fds[1], "hello\\n", 6);
    close(fds[1]); // Closing last writer triggers EOF on child read()
}`,
      },
      {
        title: 'Zero-Copy File-to-Socket Forwarding With `splice` / `sendfile`',
        language: 'python',
        caption: 'Use Python os.sendfile to transfer file data straight into a socket inside kernel space without userspace buffers.',
        code: `import os

def stream_file_zerocopy(sock_fd: int, file_fd: int, size: int):
    sent = 0
    while sent < size:
        sent += os.sendfile(sock_fd, file_fd, sent, size - sent)`,
      },
    ],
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
    analogy: {
      title: 'Baking Bread While Another Chef Preps Salad on the Counter',
      story: 'When Chef R puts dough in the oven for 4 minutes (DMA NVMe/network read), the counter does NOT need to sit empty! While hardware DMA transfers bytes autonomously, the OS dispatches Chef C onto the CPU core to chop salad—achieving 100% CPU utilization AND 100% device overlap simultaneously.',
      mapping: [
        { realWorld: 'Oven baking hands-free for 4 minutes', concept: 'DMA Device Transfer Off-Core' },
        { realWorld: 'Second chef using free countertop', concept: 'OS Scheduling Ready Task C' },
        { realWorld: 'Oven timer dinging to wake Baker R', concept: 'Hardware IRQ Completion Wakeup' },
      ],
    },
    feynmanPrompt: 'Explain how DMA + interrupts enable concurrent CPU/device utilization, and compare blocking thread pools vs event-driven `epoll`/`io_uring` under high concurrency.',
    terms: { 'CPU burst': 'An interval of computation between waits.', 'I/O bound': 'A workload limited primarily by waiting for input or output.', 'CPU bound': 'A workload whose progress is mainly limited by computation.', Interrupt: 'A hardware notification that directs the CPU to a handler.', DMA: 'Direct memory access. A device transfers data to or from memory without a CPU copy of each byte.', Utilization: 'Busy resource time divided by the observation interval.', Overlap: 'Time during which multiple resources perform work concurrently.' },
    takeaways: ['Measure CPU busy time and device busy time separately.', 'The sum of service times can exceed elapsed time when operations overlap.'],
    deepDive: ['Account for one elapsed interval', 'R runs for two ticks, blocks on a four-tick read, then needs two more CPU ticks. C needs eight CPU ticks. With only R, the core is idle for the middle four ticks. In the mixed run, C uses all four ticks while the device serves R.', 'At device completion, the modeled scheduler immediately favors the reader. Compare traces at the same elapsed tick. Production traces may also contain dispatch overhead, device queues, interrupts and DMA completion delays. A high CPU percentage by itself does not reveal which task is waiting.'],
    extraSections: [
      {
        id: 'os-workload-epoll-iowait',
        title: 'Diagnosing `iowait`, Little’s Law Concurrency & `epoll`/`io_uring`',
        paragraphs: [
          'In `top`/`mpstat`, high `%iowait` means the CPU had **no other ready runnable work** (`runqueue == 0`) while at least one task slept on uncompleted disk/network I/O. Adding independent ready tasks (or async `io_uring` fibers) converts idle `%iowait` ticks straight into useful `%usr` throughput.',
          'At 10,000+ concurrent network connections, spawning 10,000 kernel threads wastes gigabytes on stacks and triggers heavy context-switch pollution. Event loops (`epoll` on Linux, `kqueue` on macOS, `io_uring` on modern Linux kernels) multiplex thousands of awaiting I/O sockets cleanly onto 1 thread per physical core.',
        ],
        callout: {
          kind: 'insight',
          title: 'Total Service Sum Can Exceed Elapsed Wall Time',
          body: 'Because CPU compute and NVMe/NIC DMA run in parallel across separate silicon, `CPU_Busy_Ticks + Device_Busy_Ticks > Elapsed_Ticks` whenever overlap succeeds!',
        },
      },
    ],
    prediction: ['Can four ticks of device work overlap four ticks of computation on one core?', ['Yes, if another task is ready', 'Only with four cores', 'No, I/O stops the machine'], 0, 'A device and a CPU can work concurrently.'],
    approaches: [['Blocking worker', 'Straightforward control flow', 'An individual worker waits', 'Simple sequential tasks'], ['Event-driven I/O', 'One loop can coordinate many waits', 'More explicit state management', 'High-concurrency services']],
    cases: [['Compiler', 'Reading source files', 'One compilation can use the CPU while another waits for input.'], ['Storage service', 'Mixed trace', 'Correlating CPU and I/O tracks separates device delay from runnable-queue delay.']],
    codeBlueprints: [
      {
        title: 'Read the resource trace',
        language: 'pseudocode',
        caption: 'Advance the device and CPU on the same time axis.',
        code: 'for each tick:\n    dispatch a ready task\n    run one CPU slice\n    advance outstanding device service\n    wake tasks whose I/O completed',
      },
      {
        title: 'Overlapping Concurrent CPU & Async I/O With Python `asyncio`',
        language: 'python',
        caption: 'Keep CPU cores saturated running compute coroutines while background tasks await slow device I/O.',
        code: `import asyncio

async def fetch_device_io():
    await asyncio.sleep(0.04) # Yields CPU immediately while device/socket works
    return "payload"

async def run_mixed_workload():
    io_task = asyncio.create_task(fetch_device_io())
    cpu_sum = sum(i * i for i in range(100_000)) # Executes during I/O window
    return cpu_sum, await io_task`,
      },
    ],
    questions: [
      ['How many ticks does the reader alone take from start to finish?', 'Eight', 'Four', 'Six', 'Two CPU ticks + four device ticks + two CPU ticks = eight.'],
      ['Which state is R in while the device works?', 'Blocked', 'Running on the CPU', 'Zombie', 'Its next CPU burst depends on I/O completion.'],
      ['Why does C help utilize the core?', 'C remains runnable during the read', 'C shortens the device operation', 'C shares R’s program counter', 'Independent ready work can fill idle CPU intervals.'],
    ],
  }),
];
