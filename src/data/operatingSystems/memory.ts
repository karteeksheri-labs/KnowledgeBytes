import { lessonFactory } from '../visualLesson';
import { osActivities } from './activities';
const lesson = lessonFactory(osActivities, 'Operating Systems');

export const memoryLessons = [
  lesson('os-memory', 6, 'Intermediate', {
    id: 'os-translate', title: 'Virtual memory & address translation', subtitle: 'Split a byte address into a page and offset, then follow two different process mappings.',
    intuition: 'Apartment 2 can exist in many buildings. The address space tells you which building’s directory to consult.',
    model: 'The MMU translates a virtual page number using the current address space. The page offset stays fixed, and the mapping carries permissions and presence information.',
    analogy: {
      title: 'Hotel Room Keycard Directories + Pocket Speed-Dial (TLB)',
      story: 'Process A and Process B can both hold pointer `0x4000`, just like both Hotel West and Hotel East have Room 400! The CPU’s MMU looks up each building’s directory (`Page Table`) and caches recent lookups on a tiny sticky note (`TLB`) so translations finish inside the CPU cycle without visiting RAM.',
      mapping: [
        { realWorld: 'Same Room # in different buildings', concept: 'Identical Virtual Addresses, Isolated Physical Frames' },
        { realWorld: 'Exact corner inside the room', concept: 'Page Offset (Low Bits Unchanged)' },
        { realWorld: 'Front-desk master room binder', concept: '4-Level Page Table in RAM' },
        { realWorld: 'Pocket sticky note of frequent rooms', concept: 'TLB (Translation Lookaside Buffer)' },
      ],
    },
    feynmanPrompt: 'Walk through how a 48-bit virtual address splits into 4-level page-table indices + 12-bit offset, and explain why 2 MiB hugepages slash TLB misses.',
    terms: { 'Virtual address': 'An address interpreted within an address space.', 'Physical frame': 'A page-sized unit of physical memory.', 'Page table': 'A structure mapping virtual pages to frames and access attributes.', MMU: 'Memory management unit, the hardware that performs address translation.', TLB: 'Translation lookaside buffer, a cache of recent translations.', Offset: 'A byte position inside a page.', 'Page fault': 'An exception raised when an access cannot complete using its current mapping.', 'Demand paging': 'Populating a valid virtual page on first use.' },
    takeaways: ['A TLB miss can be resolved with a page-table walk.', 'A fault can trigger allocation or disk I/O, or the OS can reject an invalid access.'],
    deepDive: ['Translate byte ten', 'With eight-byte pages, virtual byte ten lies on page one at offset two. In A, page one points to frame three, so the physical address is 3 × 8 + 2 = 26. Switching to B can produce a different frame for the same virtual address.', 'Real systems use larger pages and often hierarchical tables. TLB entries save repeated walks. The OS maintains isolation through valid mappings and permissions, and it can intentionally map the same frame into several processes.'],
    extraSections: [
      {
        id: 'os-translate-4level-hugepages',
        title: 'Multi-Level x86-64 Radix Page Tables & 2 MiB Hugepages',
        paragraphs: [
          'A flat single-array page table for 48-bit virtual addresses with 4 KiB pages would waste 512 GiB of RAM *per process*! Real CPUs use 4- or 5-level radix trees (`PGD → P4D → PUD → PMD → PTE`) whose nodes allocate lazily only for used regions—meaning a TLB miss on a random pointer can trigger up to 4 sequential DRAM reads before even loading your variable!',
          'Each 64-entry L1 dTLB covers only `64 × 4 KiB = 256 KiB` of working memory. Enabling `2 MiB` HugePages stretches TLB reach 512× (`64 × 2 MiB = 128 MiB`)—dramatically accelerating JVMs, Postgres buffer pools, and HPC arrays.',
        ],
        callout: {
          kind: 'formula',
          title: 'x86-64 4-Level Virtual Address Split (4 KiB Pages)',
          body: '[63..48 Sign Ext] · [47..39 PGD 9b] · [38..30 PUD 9b] · [29..21 PMD 9b] · [20..12 PTE 9b] · [11..0 Page Offset 12b]',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Decode Virtual Address Into Page Table Indices & Offset',
        language: 'typescript',
        caption: 'Bit-slice any 48-bit virtual address across x86-64 4-level radix tables and 4 KiB page offset.',
        code: `export function decodeX64VirtAddr(vaddr: bigint) {
  return {
    pgdIdx: Number((vaddr >> 39n) & 0x1ffn),
    pudIdx: Number((vaddr >> 30n) & 0x1ffn),
    pmdIdx: Number((vaddr >> 21n) & 0x1ffn),
    pteIdx: Number((vaddr >> 12n) & 0x1ffn),
    offset: Number(vaddr & 0xfffn), // 12 bits = 4096 bytes
  };
}`,
      },
      {
        title: 'Inspect Process Memory Map, TLB Misses & Hugepages on Linux',
        language: 'bash',
        caption: 'Observe virtual regions, permission flags (`r-xp`, `rw-p`), and hardware dTLB walk overhead.',
        code: `# View virtual-to-backing mappings and permissions (rwxp) for PID
cat /proc/<pid>/maps | head -n 20

# Measure hardware L1 dTLB misses & page-table walks directly
perf stat -e dTLB-loads,dTLB-load-misses,dtlb_load_misses.walk_completed ./my_app`,
      },
    ],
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
    analogy: {
      title: 'Three Books on a Tiny Library Study Desk',
      story: 'You keep 3 books on your desk; grabbing a 4th from the basement stacks takes 10,000× longer (Major Page Fault!). FIFO kicks out whichever book sat there longest—even if you literally just read Page 12 of it (`Belady’s Anomaly` risk!). Clock / LRU keeps your hot dictionary open by peeking at a tiny "touched recently?" sticky tab.',
      mapping: [
        { realWorld: 'Fetching a missing book from basement stacks', concept: 'Major Page Fault (Disk I/O Stall)' },
        { realWorld: 'Removing oldest untouched desk book', concept: 'LRU / Clock Sweep Eviction' },
        { realWorld: 'Carrying penciled-in notes back down before tossing', concept: 'Dirty Page Writeback Before Reclaim' },
      ],
    },
    feynmanPrompt: 'Explain Belady’s Anomaly in FIFO, how the OS Clock / Multi-Gen LRU algorithm approximates LRU cleanly, and why thrashing collapses CPU utilization.',
    terms: { 'Resident set': 'The pages currently in physical memory for a workload.', Eviction: 'Removing a resident page from a frame.', LRU: 'Least recently used replacement.', 'Reference string': 'The ordered sequence of page accesses.', 'Working set': 'Pages actively used over a selected recent window.', Thrashing: 'Excessive paging that leaves little time for useful execution.', 'Dirty page': 'A modified resident page whose current contents differ from its backing copy.' },
    takeaways: ['A hit changes recency even when no frame contents change.', 'Dirty evictions may require a writeback in addition to reading the incoming page.'],
    deepDive: ['Compare identical references', 'The sequence starts 1, 2, 3, 1, 4. The first three loads fill all frames. The second access to 1 makes it recently used, so FIFO evicts 1 at access five while LRU evicts 2. Watching the frame histories reveals why their later fault counts differ.', 'The offline optimum evicts the page whose next use is farthest away. This makes a lower bound for this fixed sequence. Practical systems approximate recency with reference information because maintaining an exact total order can be expensive.'],
    extraSections: [
      {
        id: 'os-replace-clock-thrashing',
        title: 'Why Kernels Use Clock / Multi-Gen LRU & How Thrashing Hits Zero',
        paragraphs: [
          'The MMU cannot lock and splice a linked list on every single CPU memory access, so Linux approximates LRU cheaply using hardware **Accessed** (`A`) and **Dirty** (`D`) bits in the PTE alongside active/inactive lists (or modern Multi-Gen LRU `MGLRU`): a Clock hand sweeps frames, clearing `A = 1` on a second chance and evicting `A = 0` clean frames first.',
          'Paradoxically, under **FIFO**, giving a process *more* frames can occasionally *increase* faults (**Belady’s Anomaly**), whereas stack-based LRU never suffers it. If live working sets exceed physical RAM, **Thrashing** hits: cores spend 99% of wall time blocked on swap I/O.',
        ],
        callout: {
          kind: 'warning',
          title: 'PSI (Pressure Stall Information) Thrashing Early Warning',
          body: 'Before OOM-killer strikes, Linux exports memory stall ratios in `/proc/pressure/memory`—showing exact microseconds processes stall waiting on page reclaim or swap-in.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Compare FIFO vs. LRU Page Fault Counts',
        language: 'python',
        caption: 'Replay any reference stream on a fixed frame budget to spot recency differences and Belady’s Anomaly.',
        code: `from collections import OrderedDict

def count_lru_faults(refs: list[int], frames: int) -> int:
    cache: OrderedDict[int, None] = OrderedDict()
    faults = 0
    for page in refs:
        if page in cache:
            cache.move_to_end(page)
        else:
            faults += 1
            if len(cache) == frames:
                cache.popitem(last=False)
            cache[page] = None
    return faults`,
      },
      {
        title: 'Monitor Live Swap Thrashing & Pressure Stalls on Linux',
        language: 'bash',
        caption: 'Inspect swap-in/out rates (`vmstat`), memory pressure (`PSI`), and reclaim stats in real time.',
        code: `# Check si/so (swap-in / swap-out KiB/s) — nonzero sustained si/so signals thrashing!
vmstat 1 10

# Inspect Linux kernel Memory Pressure Stall Information (avg10 / avg60 / avg300)
cat /proc/pressure/memory`,
      },
    ],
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
