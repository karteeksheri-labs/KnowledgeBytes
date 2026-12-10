import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';

const lesson = lessonFactory(osActivities, 'Operating Systems');

export const executionLessons = [
  lesson('os-kernel', 1, 'Foundational', {
    id: 'os-syscall', title: 'System calls & privilege levels',
    subtitle: 'Follow four bytes from a user buffer through a checked kernel entry point.',
    intuition: 'A program requests access to a file through a numbered handle. The operating system checks what that handle permits.',
    model: 'A system call transfers control to the kernel on behalf of the calling thread. The kernel validates arguments, performs the operation, and returns a result.',
    terms: { Kernel: 'The privileged core that manages hardware and enforces resource access.', 'User mode': 'A processor mode with restricted access to privileged instructions and memory.', 'Kernel mode': 'The processor mode used for privileged OS operations.', 'System call': 'A defined entry point for requesting a kernel service.', Trap: 'A synchronous transfer to an exception or service handler.', 'File descriptor': 'A process-local integer referring to an open resource.', 'Return value': 'The result reported to the caller, such as a byte count or an error indicator.' },
    takeaways: ['A switch to kernel mode can occur within the same thread.', 'A successful buffered write can return before the device makes the bytes durable.'],
    deepDive: ['Read the return path', 'A file descriptor indexes a per-process table. A read looks up the open file, checks access, and delivers available bytes to the caller. A real read can return fewer bytes than requested, block on I/O, or reach end of file. The lab uses a four-byte cache hit.', 'For an invalid descriptor the library exposes an error. The program must check the returned count before interpreting its buffer. For output, a separate durability operation may be needed before treating the data as persistent.'],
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
    terms: { Process: 'An executing program with an address space and resources.', Thread: 'A schedulable instruction stream with registers and a stack.', PID: 'A process identifier.', Dispatch: 'Giving a ready task a processor.', Preemption: 'Removing a running task from the CPU so another may run.', Zombie: 'An exited process whose status remains available to its parent.', Reaping: 'Collecting an exited child’s status and releasing its remaining process record.', 'Context switch': 'Saving one task’s execution state and restoring another’s.' },
    takeaways: ['Blocked work cannot use a free core until its event arrives.', 'Exit and collection of exit status occur at different times.'],
    deepDive: ['Who owns each transition?', 'Creation supplies a new execution context. The scheduler chooses ready work, a blocking call removes a task from the runnable set, and device completion makes it ready again. A timer can preempt a perfectly healthy running task.', 'On Unix-like systems fork creates a child, exec replaces the program image, and wait collects a child’s status. A multithreaded process can have one thread sleeping in the kernel while another runs user code.'],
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
    terms: { FIFO: 'First in, first out. Here the first arrival runs to completion.', 'Shortest job first': 'Select the shortest ready CPU burst.', 'Round robin': 'Cycle through ready tasks for up to one time quantum each.', Quantum: 'The maximum uninterrupted slice under round robin.', 'Response time': 'Time from arrival until the first service.', 'Turnaround time': 'Time from arrival until completion.', Starvation: 'Indefinite postponement under a scheduling policy.' },
    takeaways: ['Draw the timeline before computing response or completion times.', 'Short quanta improve opportunities to run but can increase switching overhead.'],
    deepDive: ['Three jobs arrive together', 'A, B and C need six, two and two ticks on one core. FIFO finishes them at ticks six, eight and ten. Shortest first orders them B, C, A and reduces mean turnaround to (2 + 4 + 10)/3 ticks.', 'Round robin takes up to two ticks per visit. By tick six every job has run. The model has zero context-switch cost and known burst sizes. Real schedulers estimate demand and balance fairness with interactive response.'],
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
    terms: { Interleaving: 'An ordering of steps from multiple threads.', 'Critical section': 'A region that requires coordinated access to shared state.', Mutex: 'An ownership-based lock used for mutual exclusion.', Atomicity: 'An operation appears indivisible to other participants.', Semaphore: 'A synchronization counter with wait and signal operations.', Deadlock: 'Participants wait indefinitely on resources held by one another.', 'Condition variable': 'A mechanism to sleep until a shared condition may have changed.' },
    takeaways: ['A correct result under one ordering cannot establish thread safety.', 'A mutex must cover the shared read and the write that depends on it.'],
    deepDive: ['Inspect the lost update', 'The unprotected trace represents abstract, sequentially consistent machine steps. Both threads load zero before either stores. Their private registers become one, and the second store overwrites one with one. In languages such as C, unsynchronized conflicting ordinary accesses can also lead to undefined behavior.', 'A mutex serializes the region. An atomic fetch-add is another option for a single counter. When several locks are needed, acquiring them in a consistent global order helps prevent cycles of waiting.'],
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
