import type { ConceptLesson } from '@/types/course';

export const hwModule2Lessons: ConceptLesson[] = [
  {
    id: 'hw-04',
    slug: 'ram-system-memory',
    moduleId: 'hw-memory',
    order: 4,
    title: 'RAM (System Memory — DDR4 / DDR5)',
    subtitle: 'Volatile capacitor-transistor cells, dual-channel bus width, CAS latency timing, and why RAM loses data on power-off.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'ram-channels',
    tags: ['DDR5', 'DDR4', 'Dual Channel', 'CAS Latency', 'PMIC', 'DRAM'],
    beginnerSummary:
      'RAM is the active workspace where running programs and data live while powered on—orders of magnitude faster than SSDs, built from billions of microscopic leaky capacitors that lose everything when you pull the plug.',
    mentalModel:
      'RAM is the CPU’s high-speed volatile workbench: ~1,000× lower latency than NVMe SSDs, storing active OS pages and variables in tiny leaky capacitors refreshed every 32 ms (DDR5) or 64 ms (DDR4).',
    everydayAnalogy: {
      title: 'Two-Lane Office Desk Made of Leaky Sandcastles',
      story:
        'DRAM bits are tiny sandcastles (1 capacitor each) that slowly crumble unless an attendant touches up every row every 32–64 milliseconds. Installing a single RAM stick only gives the CPU one highway lane (64-bit); populating two matched slots (Dual Channel, A2 + B2) opens a second parallel lane (128-bit) instantly.',
      mapping: [
        { realWorld: 'Leaky sandcastles needing constant touch-ups', concept: '1T1C DRAM Refresh (32ms DDR5 / 64ms DDR4)' },
        { realWorld: 'Opening a second parallel highway', concept: 'Dual-Channel 128-Bit Bus (A2 + B2)' },
        { realWorld: 'Waiting at the tollbooth after pulling up', concept: 'Open-Row tCAS Latency (~10 ns)' },
        { realWorld: 'Tide washing everything away at shutdown', concept: 'Volatile Memory' },
      ],
    },
    predictPrompt: {
      question:
        'You upgrade a PC from DDR4-3200 CL16 (1 stick × 32 GB) to DDR4-3200 CL16 (2 sticks × 16 GB in slots A2 + B2). Capacity stays 32 GB—what changes?',
      options: [
        'Nothing changes because clock rate is still 3200 MT/s',
        'Memory bus width doubles from 64-bit to 128-bit, doubling peak memory bandwidth (~25.6 → ~51.2 GB/s)!',
        'RAM stops needing refresh cycles',
      ],
      correctIndex: 1,
      reveal: 'Two DIMMs across the two memory channels run in parallel (128 bits wide per clock), doubling sustainable bandwidth immediately!',
    },
    architectureProfile: {
      readLatency: '~10 ns open-row tCAS · 60–80 ns random',
      writeLatency: '~60–80 ns (buffered in IMC write queue)',
      throughputCeiling: '~51 GB/s (DDR4) · ~96 GB/s (DDR5 Dual)',
      stateFootprint: '16–192 GB (desktop) · TB+ (8/12-ch server)',
      blastRadius: 'Marginal XMP/overclock bit-flips corrupt page caches silently or trigger random BSOD/panics.',
      scaleBenchmark: 'Dual-channel doubles 64-bit → 128-bit bus',
    },
    glossary: {
      '1T1C Cell': 'One Transistor + One Capacitor storing one volatile DRAM bit as electrical charge.',
      'Dual Channel': 'Running two memory controller channels simultaneously across matched DIMMs (e.g., slots A2 + B2) for 2× bandwidth.',
      'CAS Latency (CL / tCAS)': 'Clock cycles between sending a column read command and receiving the first data burst on an open row.',
      'PMIC (Power Management IC)': 'On-DIMM voltage regulator chip introduced in DDR5 to deliver clean 1.1V power locally.',
      'SPD / XMP / EXPO': 'EEPROM profile chip telling BIOS factory JEDEC or factory-validated high-speed timings.',
    },
    feynmanPrompt:
      'Explain why DDR5-6000 CL30 and DDR4-3200 CL16 share ~10 ns open-row CAS latency yet deliver very different real bandwidth, and why slots A2+B2 matter.',
    keyTakeaways: [
      'Each DRAM bit is 1 transistor + 1 microscopic capacitor (1T1C)—capacitors leak charge, so DDR5 refreshes rows every 32 ms (3.9 µs tREFI; DDR4 uses 64 ms) and vanishes at power-off.',
      'Populating two matching DIMM slots (Dual Channel) doubles bus width from 64-bit to 128-bit, doubling bandwidth immediately.',
      'Open-row column latency tCAS (ns) = (CAS Latency × 2000) / MT/s ≈ 10 ns; a full random closed-row CPU load-to-use stall adds tRP + tRCD + IMC/PHY traversal (~60–80 ns).',
    ],
    hardwareAnatomy: {
      modelId: 'ram',
      whereItLives:
        'Snapped vertically into the motherboard’s 2 or 4 DIMM slots immediately to the right of the CPU socket, wired directly to the CPU’s IMC.',
      whyItMatters:
        'Determines how many apps, tabs, VMs, and datasets stay hot in nanosecond memory before spilling to slow disk swap/pagefiles.',
      failureSymptoms: [
        'System fails POST with orange/yellow DRAM debug LED (unseated stick or incompatible XMP/EXPO profile)',
        'Random app crashes, silent file corruption, or BSODs (failing DRAM cell caught by MemTest86)',
        'Half bandwidth bottleneck when two sticks are placed in single-channel adjacent slots (A1+A2 instead of A2+B2)',
      ],
      subParts: [
        {
          id: 'ram-ics',
          name: 'DRAM Memory ICs',
          role: 'Silicon dies containing billions of 1-transistor-1-capacitor cells organized into banks, rows, and columns.',
          where: 'Mounted in a row along the front/back of the DIMM PCB.',
          significance: 'Stores active OS code, heap allocations, and disk page caches at ~60–80ns random load-to-use access time.',
          specs: '16Gb–24Gb Dies · 32ms DDR5 Refresh',
          colorHex: '#1f2937',
        },
        {
          id: 'ram-pmic',
          name: 'DDR5 On-DIMM PMIC',
          role: 'Power Management IC that regulates 5V motherboard input into clean 1.1V VDD/VDDQ rails locally on the stick.',
          where: 'Center of a DDR5 DIMM PCB (absent on DDR4, which regulated voltage on the motherboard).',
          significance: 'Moving voltage regulation onto the stick enabled DDR5’s higher frequencies and dual 32-bit sub-channels.',
          specs: 'DDR5 Exclusive · 5V → 1.1V',
          colorHex: '#7c3aed',
        },
        {
          id: 'ram-spd',
          name: 'SPD EEPROM Chip',
          role: 'Tiny non-volatile chip storing factory JEDEC timings plus XMP/EXPO overclock profiles read by BIOS at boot.',
          where: 'Small 8-pin chip near the center-bottom of the DIMM PCB.',
          significance: 'Tells the motherboard the exact voltage, frequency, and CAS timings needed to boot reliably.',
          specs: 'I2C/I3C Hub · XMP / EXPO',
          colorHex: '#0891b2',
        },
        {
          id: 'ram-spreader',
          name: 'Aluminum Heatspreader',
          role: 'Dissipates heat from DRAM ICs and the DDR5 PMIC under sustained high-frequency transfers.',
          where: 'Clamped across both sides of the module via thermal tape.',
          significance: 'High-temperature DRAM leaks charge faster, forcing tighter refresh intervals or instability.',
          specs: 'Anodized Al · Passive Cooling',
          colorHex: '#4b5563',
        },
        {
          id: 'ram-pins',
          name: '288-Pin Gold Edge Connector',
          role: 'Keyed gold contact fingers mating into the motherboard DIMM slot with an asymmetric notch preventing reverse insertion.',
          where: 'Bottom edge of the module.',
          significance: 'Carries 64 data bits (or 2×32-bit in DDR5), ECC parity bits, address lines, and differential clocks.',
          specs: '288 Pins · Keyed DDR4 vs DDR5',
          colorHex: '#f59e0b',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-ram-1',
        title: 'Measure the Dual-Channel Bandwidth Jump',
        instruction: 'Toggle from "Single Channel (1×32GB)" to "Dual Channel (2×16GB)".',
        observation: 'Theoretical bandwidth doubles instantly while capacity stays 32 GB!',
      },
      {
        id: 'exp-hw-ram-2',
        title: 'Calculate True Latency vs. MT/s',
        instruction: 'Compare DDR4-3200 CL16 vs. DDR5-6000 CL30 using the timing sliders.',
        observation: 'True first-word latency stays ~10ns on both despite higher CL numbers, while DDR5 delivers nearly 2x bandwidth!',
      },
      {
        id: 'exp-hw-ram-3',
        title: 'Inspect the DDR5 PMIC in 3D',
        instruction: 'Explode the 3D RAM module and click the purple DDR5 On-DIMM PMIC.',
        observation: 'See how DDR5 places local voltage regulation directly between the DRAM chips.',
      },
    ],
    sections: [
      {
        id: 'ram-mechanics',
        title: 'How DRAM Works & Why Channels Matter',
        paragraphs: [
          'Unlike CPU SRAM caches (6 transistors per bit, no refresh, ultra-expensive), main memory uses Dynamic RAM (DRAM): a single transistor and microscopic capacitor per bit. Because capacitors lose charge within milliseconds, the memory controller refreshes rows periodically—every 64 ms on DDR4 (7.8 µs tREFI) and every 32 ms on DDR5 (3.9 µs tREFI, halving to 1.95 µs above 85°C), while DDR5 also adds on-die ECC.',
          'The formula `(CL × 2000) / MT/s` yields ~10 ns for both DDR4-3200 CL16 and DDR5-6000 CL30: that measures Column Access Strobe (`tCAS`) when the row buffer is already open. On a random closed-row miss, end-to-end CPU load-to-use latency (~60–80 ns) also includes precharge (`tRP`), row activate (`tRCD`), and IMC/PHY serialization.',
        ],
        callout: {
          kind: 'formula',
          title: 'True First-Word RAM Latency (Nanoseconds)',
          body: 'Open-Row tCAS (ns) = (CAS Latency × 2000) / Transfer Rate (MT/s)   |   Peak Bandwidth (GB/s) = MT/s × 8 bytes × Channels / 1000',
        },
      },
      {
        id: 'ddr5-subchannels-slots',
        title: 'DDR5 Dual 32-Bit Sub-Channels & Why Slot Order (A2+B2) Matters',
        paragraphs: [
          'Each DDR5 DIMM splits its 64-bit data bus into two independent 32-bit addressable sub-channels (plus 8 ECC/on-die parity bits internally), letting the memory controller service two smaller 32-byte requests concurrently instead of stalling behind one monolithic 64-bit bus.',
          'On daisy-chain 4-slot motherboards, always populate slots A2 and B2 (the slots farthest from the CPU on each channel) when running two sticks: leaving an open trace stub *after* a DIMM in A1/B1 causes high-frequency signal reflections that cap stable MT/s.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Computing True RAM Latency & Peak Bandwidth',
        language: 'typescript',
        caption: 'Higher CL numbers on DDR5 do not mean slower latency—frequency doubled too!',
        code: `function analyzeRam(mtPerSec: number, casLatency: number, channels: 1 | 2) {
  const trueLatencyNs = (casLatency * 2000) / mtPerSec;
  const peakBandwidthGbPerSec = (mtPerSec * 8 * channels) / 1000;
  return { trueLatencyNs: +trueLatencyNs.toFixed(2), peakBandwidthGbPerSec };
}
// DDR4-3200 CL16 Dual -> 10.0ns, 51.2 GB/s
// DDR5-6000 CL30 Dual -> 10.0ns, 96.0 GB/s`,
      },
      {
        title: 'Verify Installed DIMM Slots, Speed & ECC via Linux CLI',
        language: 'bash',
        caption: 'Audit actual populated DIMM channels, configured MT/s speed, and page cache footprint.',
        code: `# Confirm populated slots (look for A2/B2 dual-channel population and Configured Speed)
sudo dmidecode -t memory | grep -E "Locator:|Size:|Configured Memory Speed:|Type:"

# Inspect Linux kernel page cache vs active anonymous memory
free -h && vmstat -s | head -n 10`,
      },
    ],
    tradeOffs: [
      {
        approach: '2× Sticks (Dual Channel, 1DPC)',
        pros: 'Highest stable XMP/EXPO clock speeds, full 128-bit dual-channel bandwidth.',
        cons: 'Uses 2 of 4 slots.',
        bestFor: '95% of gaming, developer, and workstation builds.',
      },
      {
        approach: '4× Sticks (2 DIMMs Per Channel)',
        pros: 'Maximum total RAM capacity (128GB–256GB).',
        cons: 'Extra electrical load on IMC forces lower max MT/s frequencies.',
        bestFor: 'Heavy video editing, local LLMs, dense VM hosts.',
      },
    ],
    productionCases: [
      {
        company: 'Cloud Data Centers',
        system: 'ECC Registered DIMMs (RDIMM)',
        detail: 'Adds extra parity bits + register buffers so single-bit cosmic-ray flips are corrected automatically in hardware without crashing servers.',
      },
      {
        company: 'Linux Kernel Page Cache',
        system: 'Unused RAM Is Wasted RAM',
        detail: 'Automatically caches recently read disk blocks in free RAM so repeated file reads complete at memory speed.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Which configuration gives faster memory bandwidth: 1×32GB stick or 2×16GB sticks in slots A2+B2?',
        options: [
          '1×32GB because fewer chips means less latency',
          '2×16GB in Dual Channel, doubling bus width from 64-bit to 128-bit',
          'Both have identical bandwidth',
          '1×32GB uses DDR6 automatically',
        ],
        correctIndex: 1,
        explanation: 'Dual-channel engages both memory controllers simultaneously, doubling aggregate throughput.',
      },
      {
        id: 'q2',
        prompt: 'Why does RAM lose all contents the moment you cut AC power?',
        options: [
          'The OS erases RAM on shutdown',
          'DRAM stores bits as tiny electrical charges in leaky capacitors that vanish without constant refresh power',
          'The SPD chip deletes it',
          'PCIe resets it',
        ],
        correctIndex: 1,
        explanation: 'DRAM capacitors discharge rapidly when unpowered, making DRAM volatile.',
      },
      {
        id: 'q3',
        prompt: 'What new component moved onto the stick itself in DDR5 (versus DDR4)?',
        options: ['CPU Die', 'PMIC (Power Management IC)', 'NVMe Controller', 'CMOS Battery'],
        correctIndex: 1,
        explanation: 'DDR5 moved voltage regulation onto the DIMM via an on-board PMIC for cleaner signal integrity.',
      },
    ],
  },
  {
    id: 'hw-05',
    slug: 'nvme-ssd-solid-state-storage',
    moduleId: 'hw-memory',
    order: 5,
    title: 'NVMe SSD & Solid-State Storage',
    subtitle: '3D NAND charge-trap cells, controller wear-leveling, DRAM mapping tables, and the SLC write-cache cliff.',
    difficulty: 'Intermediate',
    estimatedMinutes: 11,
    simulatorId: 'nvme-nand',
    tags: ['NVMe', 'M.2', '3D NAND', 'SLC Cache', 'Wear Leveling', 'TRIM'],
    beginnerSummary:
      'An NVMe SSD stores files permanently using trapped electric charges inside 3D silicon towers—it speaks straight to the CPU over PCIe lanes with 64,000 parallel queues instead of one legacy SATA lane.',
    mentalModel:
      'An NVMe SSD is a parallel multi-core embedded computer wired straight to the CPU over PCIe, juggling thousands of NAND flash blocks because flash can read pages fast but must erase huge blocks before rewriting.',
    everydayAnalogy: {
      title: 'Permanent-Marker Whiteboard Pages That Erase Only by Whole Chapter',
      story:
        'NAND flash lets you read any 4 KB line in microseconds, but you cannot overwrite a single used line—you can only erase an entire 8 MB chapter at once! So an assistant (FTL controller) writes edits onto clean blank pages in a scratch pad (pseudo-SLC cache), updates an address index (DRAM map), and erases old trash chapters silently at night (TRIM + GC).',
      mapping: [
        { realWorld: 'Writing fast edits onto blank VIP sheets', concept: 'Pseudo-SLC Write Buffer' },
        { realWorld: 'Index binder tracking latest page numbers', concept: 'FTL Mapping Table in DRAM' },
        { realWorld: 'Crossing out deleted pages so cleaner erases them', concept: 'OS TRIM / Discard Command' },
        { realWorld: 'Rotating writing across every notebook evenly', concept: 'Wear Leveling' },
      ],
    },
    predictPrompt: {
      question:
        'You copy a single 250 GB archive onto a 1 TB consumer QLC NVMe drive that is already 70% full. Halfway through, write speed craters from 5,000 MB/s to 180 MB/s. Why?',
      options: [
        'PCIe switches from x4 to x1 mid-file',
        'Empty free space shrunk the pseudo-SLC cache, so once full the controller writes slow 4-bit QLC directly while folding old blocks!',
        'Linux runs out of file descriptors',
      ],
      correctIndex: 1,
      reveal: 'Dynamic pseudo-SLC caching shrinks as drives fill up; hitting the SLC cliff forces simultaneous slow native QLC writes + Garbage Collection!',
    },
    architectureProfile: {
      readLatency: '20–90 µs (random 4K read)',
      writeLatency: '15–40 µs (SLC cache) · 1+ ms (GC stall)',
      throughputCeiling: '7.4 GB/s (Gen4 x4) · 14.5 GB/s (Gen5 x4)',
      stateFootprint: '512 GB – 8 TB non-volatile 3D NAND',
      blastRadius: 'Running with <10% free space triggers severe write amplification and accelerates NAND cell wear.',
      scaleBenchmark: '1,000,000+ random 4K IOPS vs ~120 HDD',
    },
    glossary: {
      'FTL (Flash Translation Layer)': 'Controller firmware translating OS Logical Block Addresses (LBA) to physical NAND pages and spreading wear.',
      'SLC / TLC / QLC': '1, 3, or 4 bits stored per flash cell—more bits increase density and lower cost while reducing speed and endurance.',
      'Write Amplification Factor (WAF)': 'Ratio of physical NAND bytes erased/written to logical host bytes written.',
      'TRIM / UNMAP': 'OS command informing the SSD controller that deleted file blocks no longer hold live data.',
      'HMB (Host Memory Buffer)': 'NVMe feature letting cheaper DRAM-less SSDs borrow a ~32–64 MB slice of system RAM via PCIe.',
    },
    feynmanPrompt:
      'Explain why NAND flash cannot overwrite 4 KB pages in place, why TRIM improves sustained speed, and what causes the SLC write-cache cliff.',
    keyTakeaways: [
      'NVMe speaks natively over 4 PCIe lanes with 64,000 queues × 64,000 commands, replacing legacy single-queue SATA AHCI.',
      'SSD controllers use fast pseudo-SLC caching for burst writes; once the SLC cache fills during huge copies, speeds drop to native TLC/QLC speeds.',
      'Flash cells wear out after finite program/erase cycles, so controllers spread writes evenly (Wear Leveling) and rely on TRIM to pre-erase deleted blocks.',
    ],
    hardwareAnatomy: {
      modelId: 'nvme',
      whereItLives:
        'Screwed flat into a motherboard M.2 slot (top slot wired straight to CPU PCIe x4; lower slots routed through the Chipset).',
      whyItMatters:
        'Eliminates mechanical disk bottlenecks—booting operating systems in seconds and serving 1,000,000+ random IOPS for databases and game asset streaming.',
      failureSymptoms: [
        'Write speeds plummet from 7,000 MB/s to 400 MB/s mid-copy (pseudo-SLC cache exhausted on full QLC drive)',
        'Thermal throttling above 75°C on Gen4/Gen5 drives lacking a motherboard heatsink',
        'Drive locks into Read-Only mode when spare NAND endurance blocks hit 0% worn',
      ],
      subParts: [
        {
          id: 'nvme-controller',
          name: 'NVMe Controller ASIC',
          role: 'Multi-core ARM/RISC-V SoC running the Flash Translation Layer (FTL), ECC error correction, encryption, and wear leveling.',
          where: 'Closest square chip to the M.2 connector.',
          significance: 'Runs the hottest on the drive and orchestrates all parallel NAND channels + PCIe DMA transfers.',
          specs: '8-Channel FTL · PCIe Gen4/5 x4',
          colorHex: '#2563eb',
        },
        {
          id: 'nvme-dram',
          name: 'DRAM Mapping Cache',
          role: 'Stores the active LBA-to-physical-NAND address table in fast LPDDR4 so random reads/writes find blocks in microseconds.',
          where: 'Middle rectangular IC between Controller and NAND packages (omitted on cheaper DRAM-less HMB drives).',
          significance: 'Drives with dedicated DRAM sustain heavy random mixed workloads and OS pagefiles far better.',
          specs: '1–2 GB LPDDR4 · FTL Lookup',
          colorHex: '#059669',
        },
        {
          id: 'nvme-nand',
          name: '3D TLC / QLC NAND Flash Dies',
          role: 'Non-volatile vertical stacks of 100–230+ charge-trap layers retaining trapped electrons even with zero power for years.',
          where: 'Two or more large black packages occupying the rear half of the M.2 2280 stick.',
          significance: 'Parallel multi-die packaging allows striped reads/writes reaching 7,000–14,000 MB/s.',
          specs: '176–232 Layer 3D NAND',
          colorHex: '#374151',
        },
        {
          id: 'nvme-m2',
          name: 'M.2 Key-M Edge Connector',
          role: 'Compact 75-pin gold edge interface carrying 4 direct PCIe lanes + 3.3V power without SATA cables.',
          where: 'Left insertion edge of the 22×80mm (2280) PCB.',
          significance: 'Cuts cable clutter and delivers 4×–20× more bandwidth than legacy 600 MB/s SATA SSDs.',
          specs: 'M.2 2280 · Key-M PCIe x4',
          colorHex: '#f59e0b',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-nvme-1',
        title: 'Hit the Pseudo-SLC Write Cache Cliff',
        instruction: 'Write a continuous 120 GB file stream to a QLC drive.',
        observation: 'First writes fly at 5,000+ MB/s using SLC mode, then drop abruptly once SLC buffer fills and folding begins!',
      },
      {
        id: 'exp-hw-nvme-2',
        title: 'Observe Wear-Leveling Distribution',
        instruction: 'Repeatedly overwrite a single "Hot Log" block with Wear Leveling ON.',
        observation: 'The FTL rotates physical block mappings across all dies so no single NAND block burns out early.',
      },
      {
        id: 'exp-hw-nvme-3',
        title: 'Inspect the 3D NVMe Drive Anatomy',
        instruction: 'Explode the 3D NVMe SSD and click the NVMe Controller ASIC vs. 3D NAND Dies.',
        observation: 'Note how the controller sits right beside the M.2 PCIe pins with DRAM between it and the NAND.',
      },
    ],
    sections: [
      {
        id: 'flash-physics',
        title: 'Why Flash Controllers Work So Hard Behind the Scenes',
        paragraphs: [
          'NAND flash reads and writes in 4KB–16KB pages, but can only erase in huge 4MB–16MB blocks. To avoid erasing and rewriting a whole 8MB block whenever you tweak 4KB, the Flash Translation Layer (FTL) writes the new 4KB to a clean free page, marks the old page invalid, and updates its virtual-to-physical map.',
          'When you delete a file in Windows/macOS/Linux, the OS sends a TRIM command so the SSD knows those old pages are garbage and can erase them silently during idle time.',
        ],
        callout: {
          kind: 'warning',
          title: 'Never Fill an SSD Past 85%–90% in Production',
          body: 'Leave 10%–15% over-provisioning/free capacity so the FTL always has clean erased blocks ready; an almost-full SSD multiplies Write Amplification (WAF) and destroys tail latency.',
        },
      },
      {
        id: 'nvme-queues-and-hmb',
        title: 'AHCI Single Queue vs. 64K NVMe Queues & DRAM-Less HMB',
        paragraphs: [
          'Legacy SATA AHCI serialized all requests through a single queue of 32 commands—forcing fast flash dies to wait behind one CPU interrupt. NVMe sits directly on PCIe and supports up to 64,000 parallel submission/completion queue pairs with 64,000 commands each—letting every CPU core submit I/O locklessly.',
          'High-end drives dedicate 1–2 GB of on-board LPDDR4 DRAM for the FTL lookup table, whereas budget DRAM-less NVMe drives borrow 32–64 MB of your host DDR5 via Host Memory Buffer (HMB) over PCIe DMA.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Why Sequential & Aligned 4K I/O Maximizes NVMe IOPS',
        language: 'bash',
        caption: 'Using fio with direct I/O and high queue depth (iodepth=64) unleashes NVMe’s parallel queues vs. legacy single-queue access.',
        code: `# Benchmark true NVMe random 4K read IOPS across parallel submission queues
fio --name=randread --ioengine=io_uring --direct=1 --rw=randread \\
    --bs=4k --iodepth=64 --numjobs=4 --size=4G --runtime=30`,
      },
      {
        title: 'Inspect NVMe Wear Leveling, Temperature & TRIM Health',
        language: 'bash',
        caption: 'Query SMART endurance counters and run periodic non-destructive block TRIM.',
        code: `# Read controller temperature, percentage worn endurance, and host bytes written
sudo nvme smart-log /dev/nvme0n1

# Discard unallocated filesystem blocks cleanly
sudo fstrim -v /`,
      },
    ],
    tradeOffs: [
      {
        approach: 'TLC NAND + Dedicated DRAM',
        pros: 'High sustained writes after cache, great endurance (600+ TBW/TB), consistent latency.',
        cons: 'Higher cost per TB.',
        bestFor: 'OS boot drives, databases, video editing scratch disks.',
      },
      {
        approach: 'QLC NAND (DRAM-less / HMB)',
        pros: 'Lowest cost per TB for large 2TB–8TB capacities.',
        cons: 'Steep write-speed cliff once SLC cache fills; lower write endurance.',
        bestFor: 'Read-heavy game libraries, media archives, cold storage.',
      },
    ],
    productionCases: [
      {
        company: 'Cloud NVMe Storage Nodes (AWS EBS / Nitro)',
        system: 'Custom FTL & PCIe SR-IOV',
        detail: 'Exposes hardware-virtualized NVMe namespaces straight to VMs at sub-millisecond latency.',
      },
      {
        company: 'PS5 / Xbox DirectStorage',
        system: 'Hardware Decompression + NVMe',
        detail: 'Streams compressed textures directly from Gen4 NVMe into GPU VRAM bypassing slow CPU decompression.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why does a 2TB NVMe SSD sometimes drop from 6,000 MB/s to 400 MB/s halfway through copying a 300 GB folder?',
        options: [
          'The CPU ran out of cache',
          'The fast pseudo-SLC write buffer filled up, forcing direct TLC/QLC writes and block folding',
          'SATA cables got hot',
          'The CMOS battery drained',
        ],
        correctIndex: 1,
        explanation: 'Consumer SSDs write incoming bursts as 1-bit SLC into empty space; once full, native multi-bit writes slow down.',
      },
      {
        id: 'q2',
        prompt: 'What does the OS TRIM command tell an SSD?',
        options: [
          'To spin down its motor',
          'Which blocks belong to deleted files so Garbage Collection can pre-erase them during idle time',
          'To disable PCIe lanes',
          'To overclock the DRAM chip',
        ],
        correctIndex: 1,
        explanation: 'TRIM lets the SSD reclaim stale pages early, preventing slow write amplification later.',
      },
      {
        id: 'q3',
        prompt: 'What is the role of the DRAM chip on high-end NVMe drives?',
        options: [
          'It stores user photos permanently',
          'It caches the FTL logical-to-physical page mapping table for microsecond lookups',
          'It powers the RGB LEDs',
          'It replaces system RAM',
        ],
        correctIndex: 1,
        explanation: 'Fast mapping lookups in local DRAM keep random read/write IOPS consistently high.',
      },
    ],
  },
  {
    id: 'hw-06',
    slug: 'hdd-hard-disk-drive',
    moduleId: 'hw-memory',
    order: 6,
    title: 'HDD (Hard Disk Drive) & Mass Storage',
    subtitle: 'Spinning magnetic platters, nanometer-hovering read/write heads, seek + rotational latency, and archival economics.',
    difficulty: 'Foundational',
    estimatedMinutes: 9,
    simulatorId: 'hdd-mechanics',
    tags: ['HDD', 'Magnetic Platters', 'Seek Time', 'RPM', 'CMR vs SMR', 'SATA'],
    beginnerSummary:
      'A Hard Disk Drive stores terabytes cheaply on spinning magnetic platters read by a moving arm—great for huge video archives and sequential streams, but ~5,000× slower at random jumps than an NVMe SSD.',
    mentalModel:
      'An HDD is a precision mechanical record player spinning aluminum-glass disks at 7,200 RPM while magnetic heads surf a 5-nanometer cushion of air—unbeatable per-terabyte cost, brutal random-seek latency.',
    everydayAnalogy: {
      title: 'A Spinning Record Player Searching Random Tracks Across a Stadium',
      story:
        'Listening to one full album side sequentially (streaming a 10 GB movie off an HDD) is smooth and effortless. Asking the record needle to jump to 100 random songs scattered across 10 spinning vinyl records forces the arm to swing and wait half a spin every single time!',
      mapping: [
        { realWorld: 'Swinging the needle arm to the right ring', concept: 'Seek Time (~4–9 ms)' },
        { realWorld: 'Waiting for the spinning track to pass under the head', concept: 'Rotational Latency (~4.17 ms @ 7200 RPM)' },
        { realWorld: 'Playing one continuous track smoothly', concept: 'Sequential Streaming (~240 MB/s)' },
        { realWorld: 'Overlapping shingles forcing neighbor rewrites', concept: 'SMR Track Rewriting Penalty' },
      ],
    },
    predictPrompt: {
      question:
        'Roughly how many random 4 KB database reads per second (IOPS) can a single 7,200 RPM spinning HDD sustain?',
      options: ['100,000 IOPS', '~80–120 IOPS (capped by ~8–12 ms mechanical seek + rotation per read!)', '10,000 IOPS'],
      correctIndex: 1,
      reveal: '1,000 ms ÷ ~10 ms average seek + half-rotation wait ≈ 100 IOPS—which is why databases and OS boot volumes must run on flash SSDs!',
    },
    architectureProfile: {
      readLatency: '8–14 ms random · ~250 MB/s sequential',
      writeLatency: '8–14 ms random (SMR drops <10 MB/s)',
      throughputCeiling: '~120 random IOPS · 280 MB/s outer track',
      stateFootprint: '4 TB – 30+ TB helium-sealed CMR/HAMR',
      blastRadius: 'SMR drives stall ZFS/RAID array rebuilds for days; drop/shock crashes heads at 5 nm fly height.',
      scaleBenchmark: '~$12–$15/TB bulk cloud archival king',
    },
    glossary: {
      'Seek Time': 'Milliseconds required for the voice-coil actuator arm to move and settle onto the target cylinder.',
      'Rotational Latency': 'Average half-revolution delay waiting for the target sector to spin beneath the read/write head.',
      'CMR vs SMR': 'Conventional Magnetic Recording writes non-overlapping tracks; Shingled Magnetic Recording overlaps tracks like roof shingles, crushing random rewrite speed.',
      'NCQ (Native Command Queuing)': 'Elevator-style disk firmware reordering up to 32 queued seeks to minimize arm sweeps.',
      'SMART Telemetry': 'Built-in drive diagnostics tracking reallocated sectors, pending errors, temperature, and spin-up retries.',
    },
    feynmanPrompt:
      'Derive the ~4.17 ms average rotational latency of a 7,200 RPM drive and explain why HDDs still thrive in petabyte object stores despite slow random IOPS.',
    keyTakeaways: [
      'Every random HDD access pays physical mechanical delay: Seek Time (~4–9ms arm swing) + Rotational Latency (~4.1ms half-turn at 7,200 RPM).',
      'That ~10ms latency limits an HDD to ~100–150 random IOPS—roughly 5,000× fewer random IOPS than an NVMe SSD!',
      'Sequential reads/writes stay very respectable (200–280 MB/s), making HDDs king for bulk backups, NAS arrays, and cold data lakes.',
    ],
    hardwareAnatomy: {
      modelId: 'hdd',
      whereItLives:
        'Mounted in 3.5-inch drive cages in the lower front/basement of the chassis, wired to the motherboard via a SATA data cable and to the PSU via SATA power.',
      whyItMatters:
        'Provides 4TB–24TB+ per drive at ~1/4th the cost per TB of SSDs—powering home NAS boxes and the vast majority of cloud object storage (S3/Backblaze).',
      failureSymptoms: [
        'Rhythmic "Click of Death" (actuator arm failing to read track servo sectors and resetting repeatedly)',
        'SMART reallocated sector count climbing rapidly (failing magnetic surface)',
        'Severe system sluggishness if an OS runs on a spinning HDD instead of an SSD',
      ],
      subParts: [
        {
          id: 'hdd-platter',
          name: 'Magnetic Platters',
          role: 'Ultra-flat glass or aluminum disks coated with microscopic ferromagnetic grains storing bits as magnetic polarity.',
          where: 'Stacked coaxially inside the hermetically sealed (often helium-filled) enclosure.',
          significance: 'Data density per platter (PMR/HAMR) drives total TB capacity up to 24TB–30TB+.',
          specs: '1–10 Platters · Helium Sealed',
          colorHex: '#e5e7eb',
        },
        {
          id: 'hdd-spindle',
          name: 'Fluid-Dynamic Spindle Motor',
          role: 'Spins the entire platter stack at a constant 5,400 or 7,200 RPM with near-zero wobble.',
          where: 'Center hub clamping the platters.',
          significance: 'Higher RPM directly cuts rotational latency (time waiting for the target sector to spin under the head).',
          specs: '5,400 / 7,200 RPM · ±0.1%',
          colorHex: '#f59e0b',
        },
        {
          id: 'hdd-actuator',
          name: 'Voice-Coil Actuator Arm & Heads',
          role: 'Electromagnetic coil swings the lightweight arm across radial tracks while tiny GMR heads fly 5nm above the spinning disk.',
          where: 'Corner pivot sweeping inward across platter surfaces.',
          significance: 'Physical arm inertia is why random I/O takes ~8–12ms compared to 0.02ms on NVMe.',
          specs: '4–9ms Seek · ~5nm Fly Height',
          colorHex: '#2563eb',
        },
        {
          id: 'hdd-pcb',
          name: 'Controller PCB & SATA Interface',
          role: 'Translates SATA/SAS commands, runs DRAM track cache, and controls voice-coil servo positioning.',
          where: 'Exposed green/blue circuit board bolted to the bottom exterior of the chassis.',
          significance: 'Buffers burst writes and executes Native Command Queuing (NCQ) to reorder seeks cleanly.',
          specs: 'SATA III 6 Gbps · 256MB Cache',
          colorHex: '#374151',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-hdd-1',
        title: 'Compare 7,200 RPM Random vs. Sequential I/O',
        instruction: 'Run the simulator in "Random 4KB Reads" vs. "Sequential 1MB Stream".',
        observation: 'Random I/O collapses to ~110 IOPS due to constant seek + rotation waits; sequential streaming hits 240+ MB/s!',
      },
      {
        id: 'exp-hw-hdd-2',
        title: 'See Why 5,400 RPM vs. 7,200 RPM Differs',
        instruction: 'Switch Spindle Speed from 5,400 RPM to 7,200 RPM.',
        observation: 'Average half-rotation wait drops from 5.56ms to 4.17ms, lifting random responsiveness.',
      },
      {
        id: 'exp-hw-hdd-3',
        title: 'Inspect the 3D Platters & Actuator Arm',
        instruction: 'Explode the 3D HDD model and click the Magnetic Platters and Voice-Coil Actuator Arm.',
        observation: 'Visualize how the arm swings radially over the spinning stacked disks.',
      },
    ],
    sections: [
      {
        id: 'mechanical-latency',
        title: 'The Physics of HDD Access Time',
        paragraphs: [
          'Every time a database requests a random 4KB page not in cache, an HDD pays three physical delays: (1) Seek time as the electromagnetic voice coil swings the arm to the target cylinder (~4–9ms); (2) Rotational latency waiting for the spinning sector to pass under the head (on average half a revolution: 60,000ms / 7200 / 2 = 4.17ms); and (3) Transfer time.',
          'By contrast, reading 1 GB sequentially requires only one seek followed by continuous streaming off outer tracks at ~250 MB/s.',
        ],
        callout: {
          kind: 'warning',
          title: 'CMR vs. SMR Drives in RAID/NAS',
          body: 'Shingled Magnetic Recording (SMR) overlaps tracks like roof shingles to boost capacity, but rewriting one track forces rewriting neighbors—causing catastrophic slowdowns during RAID/ZFS rebuilds. Prefer CMR for NAS!',
        },
      },
      {
        id: 'outer-vs-inner-tracks',
        title: 'Outer vs. Inner Track Geometry (Zoned Bit Recording)',
        paragraphs: [
          'Because outer platter tracks have a much larger circumference than inner tracks near the spindle, spinning at constant 7,200 RPM sweeps far more magnetic sectors past the head per millisecond on the outer edge. Outer-track sequential reads hit ~260 MB/s, gradually tapering to ~130 MB/s on the innermost tracks.',
          'Always monitor SMART attributes `Reallocated_Sector_Ct` and `Current_Pending_Sector`: rising counts warn of imminent platter degradation well before total mechanical failure.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Compute Mechanical HDD Latency & IOPS Ceiling',
        language: 'typescript',
        caption: 'First-principles calculation from RPM and actuator seek time showing why HDDs cap near ~100–130 random IOPS.',
        code: `export function estimateHddRandomIops(rpm: 5400 | 7200 | 10000, seekMs = 5.5) {
  const fullRotationMs = 60_000 / rpm;
  const avgRotationalLatencyMs = fullRotationMs / 2;
  const totalAccessMs = seekMs + avgRotationalLatencyMs;
  return {
    avgRotationalLatencyMs: +avgRotationalLatencyMs.toFixed(2),
    totalAccessMs: +totalAccessMs.toFixed(2),
    maxRandomIops: Math.round(1000 / totalAccessMs),
  };
}`,
      },
      {
        title: 'Inspect SMART Health & Check CMR/SMR Trim Support',
        language: 'bash',
        caption: 'Verify critical SMART sector counters and check whether a spinning drive is CMR or SMR.',
        code: `# Print overall SMART health and reallocated/pending bad sector counts
sudo smartctl -a /dev/sda | grep -E "Model|Rotation|Reallocated|Pending|SMART overall"

# Identify SMR drives quickly (SMR drives often advertise TRIM support via hdparm)
sudo hdparm -I /dev/sda | grep -i "TRIM"`,
      },
    ],
    tradeOffs: [
      {
        approach: 'CMR Enterprise/NAS HDD',
        pros: 'Unmatched $/TB (~$12–$15/TB), predictable sequential & RAID rebuild performance.',
        cons: '10ms random latency, audible spin/seek noise, shock-sensitive while spinning.',
        bestFor: 'Backups, Plex/media libraries, object storage, cold archives.',
      },
      {
        approach: 'NVMe SSD',
        pros: '5,000x higher random IOPS, silent, shockproof, 25x faster sequential throughput.',
        cons: '4x–6x higher cost per TB at large capacities.',
        bestFor: 'OS, applications, active databases, low-latency workloads.',
      },
    ],
    productionCases: [
      {
        company: 'Backblaze / Cloud Object Stores',
        system: 'Storage Pods (60+ Drives/Rack)',
        detail: 'Publishes quarterly SMART drive stats across 280,000+ spinning HDDs using erasure coding to survive multi-drive failures cheaply.',
      },
      {
        company: 'Seagate HAMR (Heat-Assisted Magnetic Recording)',
        system: 'Laser-Heated Platters',
        detail: 'Momentarily heats microscopic magnetic grains with a nanolaser during writes to pack 30TB+ onto standard 3.5-inch drives.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'What is the average rotational latency of a 7,200 RPM hard drive?',
        options: ['0.05 ms', '4.17 ms (half of an 8.33ms full rotation)', '50 ms', '120 ms'],
        correctIndex: 1,
        explanation: 'At 7,200 RPM (120 rev/sec), one full turn takes 8.33ms; average wait is half a turn = 4.17ms.',
      },
      {
        id: 'q2',
        prompt: 'Why should you avoid SMR (Shingled Magnetic Recording) HDDs for ZFS/RAID NAS arrays?',
        options: [
          'SMR drives lack SATA connectors',
          'Overlapping tracks force slow read-modify-rewrite cascades that stall RAID rebuilds dramatically',
          'SMR drives lose data when turned off',
          'SMR only works with macOS',
        ],
        correctIndex: 1,
        explanation: 'Overlapping shingled tracks crush sustained random/rewrite speeds during array resilvering.',
      },
      {
        id: 'q3',
        prompt: 'Which workload runs comfortably on spinning HDDs without feeling sluggish?',
        options: [
          'Booting Windows/Linux OS and heavy IDE compiling',
          'Serving large sequential video archives and cold backups',
          'High-frequency OLTP random database transactions',
          'OS pagefile / virtual swap',
        ],
        correctIndex: 1,
        explanation: 'Sequential streaming avoids repeated seeks and delivers steady 200+ MB/s throughput.',
      },
    ],
  },
];
