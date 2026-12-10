import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';
const lesson = lessonFactory(osActivities, 'Operating Systems');

export const memoryLessons = [
  lesson('os-memory', 6, 'Intermediate', {
    id: 'os-translate', title: 'Virtual memory & address translation', subtitle: 'Split a byte address into a page and offset, then follow two different process mappings.',
    intuition: 'Apartment 2 can exist in many buildings. The address space tells you which building’s directory to consult.',
    model: 'The MMU translates a virtual page number using the current address space. The page offset stays fixed, and the mapping carries permissions and presence information.',
    terms: { 'Virtual address': 'An address interpreted within an address space.', 'Physical frame': 'A page-sized unit of physical memory.', 'Page table': 'A structure mapping virtual pages to frames and access attributes.', MMU: 'Memory management unit, the hardware that performs address translation.', TLB: 'Translation lookaside buffer, a cache of recent translations.', Offset: 'A byte position inside a page.', 'Page fault': 'An exception raised when an access cannot complete using its current mapping.', 'Demand paging': 'Populating a valid virtual page on first use.' },
    takeaways: ['A TLB miss can be resolved with a page-table walk.', 'A fault can trigger allocation or disk I/O, or the OS can reject an invalid access.'],
    deepDive: ['Translate byte ten', 'With eight-byte pages, virtual byte ten lies on page one at offset two. In A, page one points to frame three, so the physical address is 3 × 8 + 2 = 26. Switching to B can produce a different frame for the same virtual address.', 'Real systems use larger pages and often hierarchical tables. TLB entries save repeated walks. The OS maintains isolation through valid mappings and permissions, and it can intentionally map the same frame into several processes.'],
    prediction: ['Which part of the address always survives this translation?', ['Virtual page number', 'Page offset', 'Process identifier'], 1, 'The offset chooses a byte inside the selected frame.'],
    approaches: [['Small pages', 'Fine-grained protection and allocation', 'More translation entries', 'Sparse address spaces'], ['Large pages', 'Greater TLB coverage', 'Coarser allocation and potential waste', 'Large regularly accessed regions']],
    cases: [['Runtime', 'Private heaps', 'The same virtual pointer value can identify different physical data in two processes.'], ['Shared library', 'Read-only code', 'Several page tables can point at the same physical code frames.']],
    questions: [
      ['What is the offset of byte 18 with eight-byte pages?', '2', '8', '3', '18 = 2 × 8 + 2.'],
      ['Does every TLB miss require disk I/O?', 'No, the mapping may already be resident', 'Yes, it always swaps a page', 'Only on a second core', 'A table walk can recover the translation.'],
      ['Which hardware typically translates a load address?', 'MMU', 'Disk controller', 'Scheduler queue', 'The MMU consults translation state for the current address space.'],
    ],
  }),
  lesson('os-memory', 7, 'Intermediate', {
    id: 'os-replace', title: 'Page faults & replacement policies', subtitle: 'Replay one reference string in three frames and find the first eviction decision that differs.',
    intuition: 'With space for three books on a desk, the book chosen for removal determines whether the next request needs another trip.',
    model: 'Replacement chooses which resident page to evict when a new page needs a frame. FIFO tracks arrival, LRU tracks recency, and the optimal offline policy looks ahead.',
    terms: { 'Resident set': 'The pages currently in physical memory for a workload.', Eviction: 'Removing a resident page from a frame.', LRU: 'Least recently used replacement.', 'Reference string': 'The ordered sequence of page accesses.', 'Working set': 'Pages actively used over a selected recent window.', Thrashing: 'Excessive paging that leaves little time for useful execution.', 'Dirty page': 'A modified resident page whose current contents differ from its backing copy.' },
    takeaways: ['A hit changes recency even when no frame contents change.', 'Dirty evictions may require a writeback in addition to reading the incoming page.'],
    deepDive: ['Compare identical references', 'The sequence starts 1, 2, 3, 1, 4. The first three loads fill all frames. The second access to 1 makes it recently used, so FIFO evicts 1 at access five while LRU evicts 2. Watching the frame histories reveals why their later fault counts differ.', 'The offline optimum evicts the page whose next use is farthest away. This makes a lower bound for this fixed sequence. Practical systems approximate recency with reference information because maintaining an exact total order can be expensive.'],
    prediction: ['After 1, 2, 3, 1, which page does LRU evict to admit 4?', ['1', '2', '3'], 1, 'Page two now has the oldest last-access time.'],
    approaches: [['FIFO', 'Simple insertion ordering', 'Ignores subsequent reuse', 'A baseline policy'], ['LRU approximation', 'Captures recent reuse', 'Tracking and scanning cost', 'Locality-rich workloads']],
    cases: [['Database', 'Buffer pool', 'A fixed pool reuses frames while tracking hot pages.'], ['Operating system', 'Memory pressure', 'Reclaim may prefer clean pages to avoid writeback stalls.']],
    questions: [
      ['Which policy requires future knowledge?', 'Optimal offline', 'FIFO', 'LRU', 'Its decision depends on future accesses.'],
      ['What is a hit in this lab?', 'The referenced page is already resident', 'The request updates the journal', 'The page is written to disk', 'A resident access needs no page-in.'],
      ['What can happen when the active working set greatly exceeds frame capacity?', 'Thrashing', 'Infinite TLB coverage', 'All faults disappear', 'Repeated evictions may replace pages just before reuse.'],
    ],
  }),
];
