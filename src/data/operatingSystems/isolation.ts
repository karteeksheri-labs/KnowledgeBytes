import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';
const lesson = lessonFactory(osActivities, 'Operating Systems');

export const deadlockLesson = lesson('os-concurrency', 5, 'Intermediate', {
  id: 'os-deadlock', title: 'Deadlock & lock ordering', subtitle: 'Follow two lock owners until their wait dependencies form a cycle.',
  intuition: 'Two movers each hold one handle and wait for the handle the other mover holds. Time alone cannot make either proceed.',
  model: 'With single-owner locks and blocking acquisition, a wait cycle can prevent all participating threads from advancing. A fixed acquisition order removes circular wait among those locks.',
  analogy: {
    title: 'Two Cooks Holding One Handle of a Giant Pot While Refusing to Let Go',
    story: 'Cook A grabs the spoon and waits for the pan; Cook B grabs the pan and waits for the spoon. Nobody can finish! Enforcing a house rule ("always grab the lower-ID utensil first—spoon before pan") guarantees Cook B tries grabbing the spoon first, waits empty-handed while Cook A finishes both, and zero deadlock ever forms.',
    mapping: [
      { realWorld: 'Cook A holding spoon, waiting for pan', concept: 'Hold-and-Wait State' },
      { realWorld: 'Both staring at each other forever', concept: 'Circular Wait Cycle in Wait-For Graph' },
      { realWorld: 'House rule: always grab spoon before pan', concept: 'Total Lock Ordering (lock(min(a,b)))' },
    ],
  },
  feynmanPrompt: 'List the 4 Coffman conditions required for deadlock, and show how strict lock-ID ordering breaks circular wait cleanly.',
  terms: { 'Hold and wait': 'Retaining a resource while requesting another.', 'Circular wait': 'A chain of waiting participants that leads back to its starting participant.', 'Wait-for graph': 'A directed graph from each blocked participant to the participant it needs to progress.', 'Lock ordering': 'A consistent resource acquisition order followed by all participants.', 'Livelock': 'Participants keep changing state but make no useful progress.' },
  takeaways: ['A single blocked thread does not establish deadlock. Look for the full dependency cycle.', 'A common lock order must be obeyed by every code path that takes those locks.'],
  deepDive: ['Draw the cycle', 'A owns L and B owns R. A requests R without releasing L. When B requests L, A waits for B and B waits for A. Both locks have one owner and neither blocked thread can reach its unlock step.', 'Compare the common-order trace. B requests L before holding R. Although B blocks, A can acquire R and release both locks. Once the locks are released B is eligible to retry. The trace stops at that release.'],
  extraSections: [
    {
      id: 'os-deadlock-coffman-conditions',
      title: 'The Four Coffman Conditions & Modern Deadlock Tools',
      paragraphs: [
        'For deadlock to occur, all four Coffman conditions must hold simultaneously: (1) Mutual Exclusion, (2) Hold and Wait, (3) No Preemption, and (4) Circular Wait. Breaking *any single one*—typically Circular Wait via strict hierarchical ordering—guarantees deadlock freedom.',
        'When dynamic pointers prevent fixed global ordering (such as bank transfers `transfer(from, to)`), sort the mutex addresses cleanly (`std::scoped_lock(m1, m2)` or `min(id1, id2)` first). Notice the OS Linux kernel itself validates lock-order graphs at runtime using `lockdep` to catch potential cycles before they ever hang in production!',
      ],
      callout: {
        kind: 'insight',
        title: 'Coffman Condition Breaker',
        body: 'Mutual Exclusion + Hold & Wait + No Preemption + Circular Wait = Deadlock. Lock ordering makes Circular Wait mathematically impossible: a cycle can never descend strictly!',
      },
    },
  ],
  codeBlueprints: [
    {
      title: 'Deadlock-Free Dual Lock Acquisition by Address/ID Order',
      language: 'cpp',
      caption: 'C++ std::scoped_lock uses a deadlock-avoidance lock ordering algorithm across multiple mutexes automatically.',
      code: `#include <mutex>
struct Account { std::mutex mu; long balance; };

void transfer(Account &from, Account &to, long amt) {
    if (&from == &to) return;
    std::scoped_lock lock(from.mu, to.mu); // Deadlock-free regardless of arg order!
    from.balance -= amt;
    to.balance += amt;
}`,
    },
    {
      title: 'Explicit Address Ordering in C (pthreads)',
      language: 'C',
      caption: 'Sort two lock pointers before locking so `transfer(A, B)` and `transfer(B, A)` never form a cycle.',
      code: `void lock_pair(pthread_mutex_t *a, pthread_mutex_t *b) {
    if (a == b) { pthread_mutex_lock(a); return; }
    pthread_mutex_t *first  = (a < b) ? a : b;
    pthread_mutex_t *second = (a < b) ? b : a;
    pthread_mutex_lock(first);
    pthread_mutex_lock(second);
}`,
    },
  ],
  prediction: ['A holds L. B waits for L and holds nothing. Is this already a deadlock?', ['Yes, waiting is sufficient', 'No, A may still finish', 'Yes, if L is a mutex'], 1, 'There is no dependency from A back to B.'],
  approaches: [['Global ordering', 'Prevents cycles among ordered locks', 'Requires agreement across callers', 'Nested acquisitions'], ['Try and retry', 'Can release partial acquisitions', 'Can repeatedly collide', 'Short optional critical sections']],
  cases: [['Account transfer', 'Updating two balances', 'A service can acquire the two account locks in increasing account-ID order.'], ['File system', 'Multiple metadata objects', 'Documented ordering constrains how code acquires interacting locks.']],
  questions: [
    ['Which pair describes the cycle shown?', 'A waits for B and B waits for A', 'Both threads are ready', 'Only A uses both locks', 'Neither owner can advance to release its lock.'],
    ['Which condition does global lock ordering prevent?', 'Circular wait', 'Mutual exclusion', 'Scheduling delays', 'Dependencies cannot follow increasing order all the way back to the starting lock.'],
    ['What distinguishes livelock from the blocked trace?', 'Repeated activity without progress', 'All operations complete', 'Only one thread exists', 'In livelock participants keep taking actions.'],
  ],
});
export const cowLesson = lesson('os-memory', 8, 'Intermediate', {
  id: 'os-cow', title: 'Fork & copy-on-write', subtitle: 'Compare parent and child mappings while one process reads or modifies shared pages.',
  intuition: 'Parent and child start with the same pages of a notebook. Editing one page gives the writer its own copy.',
  model: 'After a copy-on-write fork, private writable pages may initially share physical frames under write protection. A write fault lets the kernel split a shared mapping and resume the instruction.',
  analogy: {
    title: 'Handing a Child Photocopy Permissions Only for Pages They Actually Edit',
    story: 'When a parent process holding 16 GB of RAM calls `fork()`, copying 16 GB upfront takes seconds—especially pointless if the child runs `exec()` 1 millisecond later! Instead, the OS hands both parent and child read-only bookmarks to the same physical pages. Only the instant either writes to page #7 does the kernel photocopy that single 4 KB page.',
    mapping: [
      { realWorld: 'Two people sharing one binder read-only', concept: 'Read-Only Write-Protected PTEs' },
      { realWorld: 'Trying to scribble triggering a page photocopy', concept: 'COW Minor Page Fault' },
      { realWorld: 'Counting how many binders still point to page #7', concept: 'Physical Frame Reference Count' },
    ],
  },
  feynmanPrompt: 'Trace what the kernel does during `fork()` vs during the child’s first write to a shared COW page, and explain why Redis `BGSAVE` exploits COW.',
  terms: { Fork: 'Creating a child process from a parent process.', 'Copy-on-write': 'Deferring a private copy of shared data until modification.', 'Write protection': 'A mapping restriction that prevents writes until the kernel changes access or handles the fault.', 'Frame reference count': 'A count used to track owners of a physical frame.', 'Private mapping': 'A mapping whose changes are private to the modifying process.' },
  takeaways: ['Virtual mapping count can double while physical frame count stays constant.', 'The writer can be either process. The other process keeps its original contents.'],
  deepDive: ['Track ownership, then count frames', 'The two processes have four virtual pages apiece, initially referencing four physical frames. Reading all four pages preserves that sharing. If the child writes two distinct pages, two new frames are needed and two frames remain shared.', 'The model covers private data pages and ignores page-table allocation. A real kernel may restore write permission without copying if a frame has only one owner. Shared writable memory deliberately uses different semantics.'],
  extraSections: [
    {
      id: 'os-cow-redis-tlb',
      title: 'Minor Faults, Page-Table Size & Redis `BGSAVE` Snapshot Trick',
      paragraphs: [
        'Although `fork()` skips copying gigabytes of user data pages, it still clones the parent’s page-table entries (`PTEs`) and triggers cross-core **TLB shootdowns** so the parent cannot keep writing through stale writable TLB entries while the child shares those frames!',
        'In-memory stores like Redis harness COW directly for `BGSAVE`: calling `fork()` freezes a point-in-time memory snapshot for the background RDB writer child at zero disk-lock cost, copying only 4 KB pages modified by the live parent while the snapshot streams out.',
      ],
      callout: {
        kind: 'warning',
        title: 'Watch Memory Headroom During Redis `BGSAVE` / Hugepages',
        body: 'If your parent modifies every 2 MB Transparent Huge Page (THP) while a snapshot child lives, a single byte write forces copying a full 2 MB hugepage—dangerously spiking RAM usage (`vm.overcommit_memory`).',
      },
    },
  ],
  codeBlueprints: [
    {
      title: 'Demonstrate Copy-on-Write Private Fork Divergence (C)',
      language: 'C',
      caption: 'Child and parent read the exact same shared frame until child mutates it, allocating a private physical frame.',
      code: `#include <stdio.h>
#include <sys/wait.h>
#include <unistd.h>
int main(void) {
    int shared_var = 42; // Lives on private anonymous COW stack/data page
    if (fork() == 0) {
        shared_var = 99; // Triggers COW minor page fault -> allocates new child frame
        printf("Child sees %d at vaddr %p\\n", shared_var, (void*)&shared_var);
        _exit(0);
    }
    wait(NULL);
    printf("Parent still sees %d at same vaddr %p\\n", shared_var, (void*)&shared_var);
}`,
    },
    {
      title: 'Measure COW Minor Faults & Memory Sharing via Linux `/proc`',
      language: 'bash',
      caption: 'Inspect shared clean/dirty pages (`smaps_rollup`) and minor page-fault counters (`ps -o minflt`).',
      code: `# Compare Pss (Proportional Set Size) vs Rss to see actual shared COW physical RAM
cat /proc/<pid>/smaps_rollup

# Monitor minor (COW / zero-fill) vs major (disk) page faults for a PID
ps -o pid,minflt,majflt,rss,comm -p <pid>`,
    },
  ],
  prediction: ['Both processes read all four pages after fork. How many data frames are needed?', ['Four', 'Eight', 'Sixteen'], 0, 'Reads do not require private copies.'],
  approaches: [['Eager copy', 'Simple independent frames', 'Copies even untouched data', 'Tiny immediately modified regions'], ['Copy on write', 'Cheap initial sharing', 'First writes can incur faults', 'Fork followed by exec']],
  cases: [['Shell', 'Child program launch', 'Fork can share parent pages until exec replaces the child image.'], ['Snapshotting', 'Point-in-time view', 'Private copies preserve earlier data while another context modifies its own view.']],
  questions: [
    ['After writes to two distinct shared pages, how many frames exist here?', 'Six', 'Four', 'Eight', 'Four originals plus two private copies gives six.'],
    ['Who sees a child’s private modification?', 'The child', 'Both processes automatically', 'Only the parent', 'The child now points to a separate physical frame.'],
    ['What triggers a copy on a shared private page?', 'A write to the protected mapping', 'Reading the process ID', 'An ordinary read hit', 'The write fault lets the kernel establish private storage.'],
  ],
});
