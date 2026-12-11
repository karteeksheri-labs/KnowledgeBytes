import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';

const lesson = lessonFactory(osActivities, 'Operating Systems');

export const executionLessons = [
  lesson('os-kernel', 1, 'Foundational', {
    id: 'os-syscall', title: 'System calls & privilege levels',
    subtitle: 'Follow four bytes from a user buffer through a checked kernel entry point.',
    intuition: 'A program requests access to a file through a numbered handle. The operating system checks what that handle permits.',
    model: 'A system call transfers control to the kernel on behalf of the calling thread. The kernel validates arguments, performs the operation, and returns a result.',
    analogy: {
      title: 'Passing a Teller Slip at a Armored Bank Window',
      story: 'Regular programs sit in the public bank lobby (Ring 3 User Mode) where they cannot touch the cash vault (Hardware/Disk) directly. To read a file, your thread slips a numbered ticket (`fd = 3`) through the steel teller tray (`syscall` trap); the teller (Ring 0 Kernel) checks your ID, validates buffer bounds (`copy_to_user`), and passes the bytes back out.',
      mapping: [
        { realWorld: 'Customer waiting in public lobby', concept: 'Unprivileged User Mode (Ring 3 / EL0)' },
        { realWorld: 'Armored teller window request slot', concept: 'SYSCALL / SVC Trap Instruction' },
        { realWorld: 'Teller verifying account number & bounds', concept: 'Kernel FD Table & Pointer Validation' },
      ],
    },
    feynmanPrompt: 'Explain what changes during a `read()` syscall on the CPU (privilege mode vs process context switch) and why `vDSO` or `io_uring` avoid repeated traps.',
    terms: { Kernel: 'The privileged core that manages hardware and enforces resource access.', 'User mode': 'A processor mode with restricted access to privileged instructions and memory.', 'Kernel mode': 'The processor mode used for privileged OS operations.', 'System call': 'A defined entry point for requesting a kernel service.', Trap: 'A synchronous transfer to an exception or service handler.', 'File descriptor': 'A process-local integer referring to an open resource.', 'Return value': 'The result reported to the caller, such as a byte count or an error indicator.' },
    takeaways: ['A switch to kernel mode can occur within the same thread.', 'A successful buffered write can return before the device makes the bytes durable.'],
    deepDive: ['Read the return path', 'A file descriptor indexes a per-process table. A read looks up the open file, checks access, and delivers available bytes to the caller. A real read can return fewer bytes than requested, block on I/O, or reach end of file. The lab uses a four-byte cache hit.', 'For an invalid descriptor the library exposes an error. The program must check the returned count before interpreting its buffer. For output, a separate durability operation may be needed before treating the data as persistent.'],
    extraSections: [
      {
        id: 'os-syscall-vdso-uring',
        title: 'Trap Overhead, Spectre Mitigations (KPTI) & Modern `io_uring`',
        paragraphs: [
          'Crossing into Ring 0 via `syscall` flushes branch-predictor state or swaps page tables on older Spectre/Meltdown-mitigated CPUs (costing ~150–1,500 cycles per call). For ultra-frequent timestamps (`clock_gettime`), Linux maps a read-only `vDSO` kernel page directly into userspace so calls finish in ~10 ns with zero mode switch!',
          'For high-IOPS disks/sockets, `io_uring` uses lock-free Submission & Completion Ring Buffers shared between user space and kernel space, batching hundreds of I/O operations across one system call—or zero syscalls when `SQPOLL` is enabled.',
        ],
        callout: {
          kind: 'warning',
          title: 'Short Reads & Partial Writes Are Normal in POSIX',
          body: 'A `read()` or `write()` on pipes/sockets or signal interruptions (`EINTR`) can return fewer bytes than requested; production wrappers loop until all expected bytes transfer or EOF/error occurs.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Checked POSIX `read()` Loop Handling Short Reads & `EINTR`',
        language: 'C',
        caption: 'Validate descriptor return counts, retry interrupted signals, and detect EOF cleanly.',
        code: `#include <errno.h>
#include <unistd.h>
ssize_t read_exact(int fd, void *buf, size_t count) {
    size_t off = 0;
    while (off < count) {
        ssize_t n = read(fd, (char *)buf + off, count - off);
        if (n == 0) break; // EOF
        if (n < 0) { if (errno == EINTR) continue; return -1; }
        off += (size_t)n;
    }
    return (ssize_t)off;
}`,
      },
      {
        title: 'Trace Real Syscalls & Privilege Time With `strace`',
        language: 'bash',
        caption: 'Inspect exact kernel calls, arguments, byte counts, and per-syscall latencies of any command.',
        code: `# Count total system calls and time spent inside kernel space
strace -c ls -la

# Trace only open/read/write syscalls with microsecond durations
strace -T -e trace=openat,read,write ./my_server`,
      },
    ],
    prediction: ['A process calls read on a cached file. Must another process run?', ['Yes, every call changes processes', 'No, the same thread can return', 'Only when the count is four'], 1, 'Changing privilege level and scheduling another process are different events.'],
    approaches: [['Buffered I/O', 'Reuses cached data', 'Copies and delayed writeback', 'Small file operations'], ['Direct I/O', 'Can avoid duplicate caching', 'Alignment and device constraints', 'Application-managed storage']],
    cases: [['Text editor', 'Opening a file', 'The editor reads bytes through an open handle and checks for short reads.'], ['Log collector', 'Buffered writes', 'The collector batches records so fewer calls carry more data.']],
    questions: [
      ['What identifies an open file to read()?', 'A file descriptor', 'A physical sector number', 'A CPU register name', 'The descriptor indexes the calling process’s resource table.'],
      ['What does a successful return of four mean here?', 'Four bytes were transferred', 'Four pages were evicted', 'The file has exactly four bytes', 'The return count describes this operation.'],
      ['What happens to the destination on the invalid-descriptor path shown?', 'No bytes are copied', 'It receives four zero bytes', 'It becomes a kernel stack', 'Validation fails before copying.'],
    ],
  }),
  lesson('os-kernel', 2, 'Foundational', {
    id: 'os-process', title: 'Processes, threads & lifecycle', subtitle: 'Trace dispatch, I/O sleep, preemption, exit, and reaping one event at a time.',
    intuition: 'A ready process is in line for a core. A blocked process needs an event before joining that line.',
    model: 'The kernel tracks runnable, executing, waiting, and exited tasks. Threads carry execution state. Threads in a process normally share its address space and open resources.',
    analogy: {
      title: 'Workshops (Processes) With Multiple Craftspeople (Threads) Inside',
      story: 'Two separate workshops (Processes) keep separate locked toolboxes and address blueprints. Two craftspeople inside ONE workshop (Threads) share the same workbench and file cabinet, each keeping only their own personal notepad (Stack) and eyes (Instruction Pointer + Registers).',
      mapping: [
        { realWorld: 'Separate workshop with isolated vault', concept: 'Process (Private Virtual Address Space)' },
        { realWorld: 'Workers sharing one table, separate notepads', concept: 'Threads (Shared Heap, Private Stack/Regs)' },
        { realWorld: 'Stepping aside until delivery arrives', concept: 'Blocked / Sleep State (Off Runqueue)' },
        { realWorld: 'Finished ticket sitting on desk awaiting boss sign-off', concept: 'Zombie State Until waitpid() Reap' },
      ],
    },
    feynmanPrompt: 'Contrast what is shared vs private across threads in one process, and explain how zombie processes occur and are prevented.',
    terms: { Process: 'An executing program with an address space and resources.', Thread: 'A schedulable instruction stream with registers and a stack.', PID: 'A process identifier.', Dispatch: 'Giving a ready task a processor.', Preemption: 'Removing a running task from the CPU so another may run.', Zombie: 'An exited process whose status remains available to its parent.', Reaping: 'Collecting an exited child’s status and releasing its remaining process record.', 'Context switch': 'Saving one task’s execution state and restoring another’s.' },
    takeaways: ['Blocked work cannot use a free core until its event arrives.', 'Exit and collection of exit status occur at different times.'],
    deepDive: ['Who owns each transition?', 'Creation supplies a new execution context. The scheduler chooses ready work, a blocking call removes a task from the runnable set, and device completion makes it ready again. A timer can preempt a perfectly healthy running task.', 'On Unix-like systems fork creates a child, exec replaces the program image, and wait collects a child’s status. A multithreaded process can have one thread sleeping in the kernel while another runs user code.'],
    extraSections: [
      {
        id: 'os-process-switch-cost',
        title: 'Context Switch Anatomy: Thread Switch vs. Process Switch',
        paragraphs: [
          'Saving and restoring general-purpose/FPU registers plus switching kernel stack takes ~1–3 µs directly—yet switching *processes* additionally updates the `CR3` page-table root register, risking TLB invalidations (unless tagged by hardware PCID/ASID) and cold L1/L2 CPU caches that cost tens of microseconds to warm back up.',
          'Under Linux, both processes and kernel threads are backed by `task_struct` (`clone()`): threads simply pass `CLONE_VM | CLONE_FILES | CLONE_SIGHAND` to share memory and descriptors instead of allocating a new page table.',
        ],
        callout: {
          kind: 'insight',
          title: 'Why Zombies Are Harmless Until PIDs Exhaust',
          body: 'A `Z` (Zombie) task has already freed its RAM, heap, and file descriptors—only its tiny `task_struct` exit-code slot stays alive until the parent calls `waitpid()`, or until PID 1 reaps it after parent exit.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Fork, Exec & Reap Without Leaving Zombies (C)',
        language: 'C',
        caption: 'Parent launches a child process safely and collects its exit code via waitpid().',
        code: `#include <sys/wait.h>
#include <unistd.h>
int run_child(char *const argv[]) {
    pid_t pid = fork();
    if (pid == 0) { execvp(argv[0], argv); _exit(127); }
    int status = 0;
    if (waitpid(pid, &status, 0) < 0) return -1; // Reaps child cleanly
    return WIFEXITED(status) ? WEXITSTATUS(status) : -1;
}`,
      },
      {
        title: 'Inspect Thread Counts, Process States & Context Switches',
        language: 'bash',
        caption: 'Monitor voluntary vs involuntary context switches (`pidstat -w`) and zombie states (`ps`).',
        code: `# Track voluntary (I/O sleep) vs non-voluntary (timer preemption) context switches
pidstat -wt 1

# Find any unreaped Z (zombie) processes and inspect their parent PPID
ps -eo pid,ppid,stat,comm | grep " Z"`,
      },
    ],
    prediction: ['A read completes while all cores are busy. Where does the waiting task go?', ['Ready', 'Immediately reaped', 'Back to new'], 0, 'Completion satisfies the wait. Dispatch still depends on the scheduler.'],
    approaches: [['Multiple processes', 'Fault isolation and separate address spaces', 'IPC and setup costs', 'Independent services'], ['Multiple threads', 'Cheap sharing inside one process', 'Synchronization and shared failures', 'Parallel work on common data']],
    cases: [['Shell', 'Foreground command', 'The shell starts a child and waits for its exit status.'], ['Web server', 'Socket wait', 'A worker blocks for input while another task uses the core.']],
    questions: [
      ['What state follows a timer preemption of unfinished work?', 'Ready', 'Zombie', 'Blocked on disk', 'The task can resume when selected again.'],
      ['What is shared by ordinary threads in a process?', 'The address space', 'One instruction pointer', 'One stack', 'Each thread has its own execution context.'],
      ['Why can a PID still appear after exit?', 'The parent has not collected the status', 'The CPU is still running its loop', 'Its executable cannot be closed', 'A zombie preserves the status for wait.'],
    ],
  }),
  lesson('os-concurrency', 3, 'Foundational', {
    id: 'os-schedule', title: 'CPU scheduling & response time', subtitle: 'Compare a first-come queue, shortest-job scheduling, and two-tick round robin.',
    intuition: 'If a long checkout goes first, everyone behind it waits. Taking turns lets short jobs start sooner.',
    model: 'A scheduler chooses the next runnable task. Changing the order changes waiting and response times even when the total CPU work is fixed.',
    analogy: {
      title: 'Checkout Express Line vs. Rotating Coffee Baristas',
      story: 'In FIFO, one person with a 60-item shopping cart blocks two people holding 1 bottle of milk (the Convoy Effect!). Shortest-Job-First pulls milk buyers ahead to cut everyone’s average wait, while Round Robin lets each customer scan 2 items per turn so nobody starves waiting.',
      mapping: [
        { realWorld: 'Slow 60-item cart stalling quick shoppers', concept: 'FIFO Convoy Effect' },
        { realWorld: 'Scanning 2 items per customer round', concept: 'Round Robin Quantum' },
        { realWorld: 'Wait from walking in to first scan', concept: 'Response Time' },
        { realWorld: 'Wait from walking in to receipt printed', concept: 'Turnaround Time' },
      ],
    },
    feynmanPrompt: 'Explain the FIFO Convoy Effect and how MLFQ / Linux EEVDF approximate SJF fairness without starving long-running tasks.',
    terms: { FIFO: 'First in, first out. Here the first arrival runs to completion.', 'Shortest job first': 'Select the shortest ready CPU burst.', 'Round robin': 'Cycle through ready tasks for up to one time quantum each.', Quantum: 'The maximum uninterrupted slice under round robin.', 'Response time': 'Time from arrival until the first service.', 'Turnaround time': 'Time from arrival until completion.', Starvation: 'Indefinite postponement under a scheduling policy.' },
    takeaways: ['Draw the timeline before computing response or completion times.', 'Short quanta improve opportunities to run but can increase switching overhead.'],
    deepDive: ['Three jobs arrive together', 'A, B and C need six, two and two ticks on one core. FIFO finishes them at ticks six, eight and ten. Shortest first orders them B, C, A and reduces mean turnaround to (2 + 4 + 10)/3 ticks.', 'Round robin takes up to two ticks per visit. By tick six every job has run. The model has zero context-switch cost and known burst sizes. Real schedulers estimate demand and balance fairness with interactive response.'],
    extraSections: [
      {
        id: 'os-schedule-mlfq-eevdf',
        title: 'From MLFQ to Linux EEVDF (Earliest Eligible Virtual Deadline First)',
        paragraphs: [
          'Real OSes cannot look into the future to know exact CPU burst lengths for SJF. Classical Multi-Level Feedback Queues (MLFQ) award high-priority short slices to tasks that yield quickly for I/O/UI events while demoting CPU-hogs to lower-priority longer quanta, boosting everyone periodically to cure starvation.',
          'Modern Linux (kernel 6.6+) evolved from CFS to **EEVDF**: tracking every runnable task’s weighted virtual runtime (`vruntime`) and assigning latency-sensitive tasks shorter eligible virtual deadlines.',
        ],
        callout: {
          kind: 'formula',
          title: 'Response vs. Turnaround Metrics',
          body: 'Response Time = T_first_run − T_arrival   |   Turnaround Time = T_completion − T_arrival   |   Mean Wait shrinks via Shortest Remaining Time First',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Simulate FIFO, SJF & Round-Robin Response/Turnaround Metrics',
        language: 'python',
        caption: 'Compute exact response time and turnaround time for any workload burst array.',
        code: `def eval_fifo(bursts: list[int]):
    t, turnarounds = 0, []
    for b in bursts:
        t += b
        turnarounds.append(t)
    return {"mean_turnaround": sum(turnarounds) / len(bursts), "turnarounds": turnarounds}`,
      },
      {
        title: 'Tune Process Scheduling Policy & Priority on Linux',
        language: 'bash',
        caption: 'Inspect scheduler runtime counters (`schedstat`), nice weights, and real-time policies (`chrt`).',
        code: `# View CPU scheduling delays and vruntime stats for a running PID
cat /proc/<pid>/sched

# Launch a low-priority background batch compile without hurting UI response
nice -n 15 ionice -c3 make -j16`,
      },
    ],
    prediction: ['Which policy minimizes average completion time for this known workload?', ['Shortest first', 'FIFO with A first', 'The longest quantum always wins'], 0, 'Running both two-tick jobs early reduces the sum of completion times.'],
    approaches: [['Shortest first', 'Fast mean turnaround for known bursts', 'Requires estimates and can starve long work', 'Bounded offline jobs'], ['Round robin', 'Early progress across the queue', 'Frequent switches cost time', 'Interactive tasks']],
    cases: [['Desktop', 'Interactive work', 'A short task can receive a slice while a long compilation remains runnable.'], ['Batch worker', 'Known job lengths', 'A worker can reorder independent queued jobs to lower average waiting time.']],
    questions: [
      ['When does B first run under FIFO here?', 'At tick 6', 'At tick 0', 'At tick 10', 'A consumes the first six ticks.'],
      ['What stays fixed across these three schedules?', 'Ten useful CPU ticks', 'Every response time', 'The completion order', 'Changing order does not change burst lengths.'],
      ['What can a very small quantum increase?', 'Context-switch overhead', 'The number of physical cores', 'The length of the input file', 'The scheduler interrupts execution more frequently.'],
    ],
  }),
  lesson('os-concurrency', 4, 'Intermediate', {
    id: 'os-lock', title: 'Races, locks & critical sections', subtitle: 'Interleave two increments and inspect the register that overwrites a newer result.',
    intuition: 'Two people copy the same tally, each adds one, and both write back the same answer.',
    model: 'A load, add, and store form three separate steps. Mutual exclusion protects a whole read–modify–write sequence from overlapping updates.',
    analogy: {
      title: 'Two Clerks Editing the Same Sticky-Note Inventory Total Simultaneously',
      story: 'Clerk A reads `10` from the whiteboard and steps back to add `1` (`11`). Before Clerk A writes `11`, Clerk B ALSO reads `10`, adds `1` (`11`), and both overwrite the board with `11` instead of `12`! Putting a physical key hook outside the room (Mutex) or using one indivisible mechanical clicker (`atomic fetch_add`) prevents lost updates.',
      mapping: [
        { realWorld: 'Clerk’s private mental scratchpad', concept: 'Per-Thread CPU Register' },
        { realWorld: 'One room key hung outside the door', concept: 'Mutex Mutual Exclusion Lock' },
        { realWorld: 'Single indivisible mechanical clicker', concept: 'Hardware LOCK XADD / Atomic Fetch-Add' },
      ],
    },
    feynmanPrompt: 'Explain why `count++` is NOT atomic at the assembly level, and contrast mutex blocking (`futex`) vs spinlocks vs hardware atomics.',
    terms: { Interleaving: 'An ordering of steps from multiple threads.', 'Critical section': 'A region that requires coordinated access to shared state.', Mutex: 'An ownership-based lock used for mutual exclusion.', Atomicity: 'An operation appears indivisible to other participants.', Semaphore: 'A synchronization counter with wait and signal operations.', Deadlock: 'Participants wait indefinitely on resources held by one another.', 'Condition variable': 'A mechanism to sleep until a shared condition may have changed.' },
    takeaways: ['A correct result under one ordering cannot establish thread safety.', 'A mutex must cover the shared read and the write that depends on it.'],
    deepDive: ['Inspect the lost update', 'The unprotected trace represents abstract, sequentially consistent machine steps. Both threads load zero before either stores. Their private registers become one, and the second store overwrites one with one. In languages such as C, unsynchronized conflicting ordinary accesses can also lead to undefined behavior.', 'A mutex serializes the region. An atomic fetch-add is another option for a single counter. When several locks are needed, acquiring them in a consistent global order helps prevent cycles of waiting.'],
    extraSections: [
      {
        id: 'os-lock-futex-memory-order',
        title: 'Futex Fast-Path Locks & Why Spinlocks Hurt Oversubscribed CPUs',
        paragraphs: [
          'Modern `pthread_mutex_lock` and Rust/Go mutexes wrap Linux **futexes** (Fast Userspace Mutexes): in the uncontended 99% case, acquiring a lock executes a single userspace atomic `compare_exchange` in ~5 ns with zero kernel syscall! Only on true contention does the losing thread call `futex(FUTEX_WAIT)` to sleep off the CPU.',
          'Spinlocks (`while (locked.exchange(1))`) burn 100% CPU spinning and fail disastrously in userspace if the OS scheduler preempts the lock holder—keeping spinlocks restricted mostly to short non-preemptible kernel interrupt regions.',
        ],
        callout: {
          kind: 'warning',
          title: 'Use Guarded RAII / Defer Unlocks & Avoid `signal()` Bugs',
          body: 'Never return early or throw an exception while holding a mutex—use `std::lock_guard` (C++), `MutexGuard` (Rust), or `defer mu.Unlock()` (Go), and always re-check condition predicates in a `while (!ready) cond_wait()` loop against spurious wakeups.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Safe Mutex vs. Lock-Free C11 Atomic Counter',
        language: 'C',
        caption: 'Contrast mutex protection for multi-field invariants against hardware `atomic_fetch_add` for a lone counter.',
        code: `#include <pthread.h>
#include <stdatomic.h>

atomic_long fast_hits = 0;
void record_hit(void) { atomic_fetch_add_explicit(&fast_hits, 1, memory_order_relaxed); }

void safe_transfer(pthread_mutex_t *lock, long *a, long *b, long delta) {
    pthread_mutex_lock(lock);
    *a -= delta; *b += delta; // multi-variable invariant needs mutex, not two atomics
    pthread_mutex_unlock(lock);
}`,
      },
      {
        title: 'Catch Data Races & Deadlocks Automatically With ThreadSanitizer',
        language: 'bash',
        caption: 'Compile C/C++/Rust tests with `-fsanitize=thread` to catch unsynchronized shared reads/writes at runtime.',
        code: `gcc -O1 -g -fsanitize=thread -pthread race_demo.c -o race_demo && ./race_demo`,
      },
    ],
    prediction: ['Both threads load zero before either stores. What is the final count?', ['Zero', 'One', 'Two'], 1, 'Both stores publish one.'],
    approaches: [['Mutex', 'Protects multi-field invariants', 'Contended threads wait', 'Composite updates'], ['Atomic fetch-add', 'One indivisible increment', 'Only covers the atomic operation', 'Independent counters']],
    cases: [['Runtime', 'Reference counts', 'Concurrent owners update a shared lifetime counter.'], ['Worker pool', 'Work queue', 'A mutex and condition variable coordinate enqueue, dequeue, and sleep.']],
    questions: [
      ['Which state is private in the trace?', 'Each thread’s register', 'The shared counter', 'The mutex object', 'A thread’s register retains its own loaded value.'],
      ['What breaks the lost-update interleaving?', 'Protect the full load–add–store region', 'Protect only printing', 'Add a delay before storing', 'Another thread cannot enter the region between load and store.'],
      ['What does consistent lock ordering help prevent?', 'Circular wait', 'Every context switch', 'All CPU cache misses', 'A common order prevents a cycle among those locks.'],
    ],
  }),
];
