import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';
const lesson = lessonFactory(osActivities, 'Operating Systems');

export const deadlockLesson = lesson('os-concurrency', 5, 'Intermediate', {
  id: 'os-deadlock', title: 'Deadlock & lock ordering', subtitle: 'Follow two lock owners until their wait dependencies form a cycle.',
  intuition: 'Two movers each hold one handle and wait for the handle the other mover holds. Time alone cannot make either proceed.',
  model: 'With single-owner locks and blocking acquisition, a wait cycle can prevent all participating threads from advancing. A fixed acquisition order removes circular wait among those locks.',
  terms: { 'Hold and wait': 'Retaining a resource while requesting another.', 'Circular wait': 'A chain of waiting participants that leads back to its starting participant.', 'Wait-for graph': 'A directed graph from each blocked participant to the participant it needs to progress.', 'Lock ordering': 'A consistent resource acquisition order followed by all participants.', 'Livelock': 'Participants keep changing state but make no useful progress.' },
  takeaways: ['A single blocked thread does not establish deadlock. Look for the full dependency cycle.', 'A common lock order must be obeyed by every code path that takes those locks.'],
  deepDive: ['Draw the cycle', 'A owns L and B owns R. A requests R without releasing L. When B requests L, A waits for B and B waits for A. Both locks have one owner and neither blocked thread can reach its unlock step.', 'Compare the common-order trace. B requests L before holding R. Although B blocks, A can acquire R and release both locks. Once the locks are released B is eligible to retry. The trace stops at that release.'],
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
  terms: { Fork: 'Creating a child process from a parent process.', 'Copy-on-write': 'Deferring a private copy of shared data until modification.', 'Write protection': 'A mapping restriction that prevents writes until the kernel changes access or handles the fault.', 'Frame reference count': 'A count used to track owners of a physical frame.', 'Private mapping': 'A mapping whose changes are private to the modifying process.' },
  takeaways: ['Virtual mapping count can double while physical frame count stays constant.', 'The writer can be either process. The other process keeps its original contents.'],
  deepDive: ['Track ownership, then count frames', 'The two processes have four virtual pages apiece, initially referencing four physical frames. Reading all four pages preserves that sharing. If the child writes two distinct pages, two new frames are needed and two frames remain shared.', 'The model covers private data pages and ignores page-table allocation. A real kernel may restore write permission without copying if a frame has only one owner. Shared writable memory deliberately uses different semantics.'],
  prediction: ['Both processes read all four pages after fork. How many data frames are needed?', ['Four', 'Eight', 'Sixteen'], 0, 'Reads do not require private copies.'],
  approaches: [['Eager copy', 'Simple independent frames', 'Copies even untouched data', 'Tiny immediately modified regions'], ['Copy on write', 'Cheap initial sharing', 'First writes can incur faults', 'Fork followed by exec']],
  cases: [['Shell', 'Child program launch', 'Fork can share parent pages until exec replaces the child image.'], ['Snapshotting', 'Point-in-time view', 'Private copies preserve earlier data while another context modifies its own view.']],
  questions: [
    ['After writes to two distinct shared pages, how many frames exist here?', 'Six', 'Four', 'Eight', 'Four originals plus two private copies gives six.'],
    ['Who sees a child’s private modification?', 'The child', 'Both processes automatically', 'Only the parent', 'The child now points to a separate physical frame.'],
    ['What triggers a copy on a shared private page?', 'A write to the protected mapping', 'Reading the process ID', 'An ordinary read hit', 'The write fault lets the kernel establish private storage.'],
  ],
});
