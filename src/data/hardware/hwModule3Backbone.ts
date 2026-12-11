import type { ConceptLesson } from '@/types/course';

export const hwModule3Lessons: ConceptLesson[] = [
  {
    id: 'hw-07',
    slug: 'motherboard-system-board',
    moduleId: 'hw-backbone',
    order: 7,
    title: 'Motherboard (System Board & VRMs)',
    subtitle: 'Multi-layer copper trace highways, VRM power delivery, CPU-direct lanes vs. Chipset DMI bottlenecks.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'motherboard-bus',
    tags: ['Motherboard', 'VRM', 'ATX', 'DIMM', 'DMI', 'PCB Layers'],
    beginnerSummary:
      'The motherboard is the copper circuit highway linking your CPU, RAM, GPU, and storage while transforming 12V power-supply energy down to exact ~1.1V current for silicon chips.',
    mentalModel:
      'The motherboard is the nervous system and power grid of the PC: 6-to-12-layer copper highways route multi-GHz signals between CPU, RAM, GPU, and storage while VRMs transform 12V PSU power into clean ~1.2V silicon current.',
    everydayAnalogy: {
      title: 'City Power Substations + Express Bridges vs. One Shared Feeder Road',
      story:
        'A motherboard puts express multi-lane bridges directly between the CPU and the top GPU/NVMe slots (zero stop lights). Lower motherboard slots route through a neighborhood hub (Chipset) connected back to the CPU over one narrow bridge (DMI). Right next to the CPU sit neighborhood electrical substations (VRMs) stepping 12V down to 1.1V cleanly.',
      mapping: [
        { realWorld: 'Express highway directly to the CPU socket', concept: 'CPU-Direct PCIe & DIMM Traces' },
        { realWorld: 'Shared neighborhood traffic roundabout', concept: 'Chipset (PCH) + DMI Uplink' },
        { realWorld: 'Step-down neighborhood transformer', concept: 'VRM Buck Converter Phases' },
        { realWorld: 'Wiggly highway detours so cars arrive together', concept: 'Serpentine Length-Matched Traces' },
      ],
    },
    predictPrompt: {
      question:
        'You install three PCIe Gen4 x4 NVMe SSDs into chipset-routed M.2 slots and read all three at 7 GB/s simultaneously over a DMI 4.0 x8 uplink (~16 GB/s max). What total speed reaches the CPU?',
      options: [
        '21 GB/s (3 × 7 GB/s)',
        'Capped below ~16 GB/s total because all chipset devices share the single DMI bottleneck back to the CPU!',
        '0 GB/s until you unplug two drives',
      ],
      correctIndex: 1,
      reveal: 'Every USB, SATA, NIC, and secondary M.2 port behind the PCH/Chipset contends for that single shared DMI uplink back to the CPU!',
    },
    architectureProfile: {
      readLatency: '<1 ns trace flight · +DMI hop via PCH',
      writeLatency: 'Sub-mV VRM ripple response (<10 µs transient)',
      throughputCeiling: 'PCIe 5.0 x16 (64 GB/s) + 16 GB/s DMI',
      stateFootprint: '6–12 copper PCB layers · 12–20 VRM phases',
      blastRadius: 'Weak VRMs thermal-throttle 200W+ CPUs; bent socket pins drop RAM channels or PCIe lanes.',
      scaleBenchmark: 'Matched trace tolerance <0.1 mm skew',
    },
    glossary: {
      'VRM (Voltage Regulator Module)': 'Buck-converter array (DrMOS MOSFETs + ferrite chokes + capacitors) stepping +12V down to ~1.1V CPU Vcore.',
      'PCH / Chipset': 'I/O hub aggregating USB, SATA, Ethernet, and secondary PCIe/M.2 lanes over a DMI uplink to the CPU.',
      'DMI (Direct Media Interface)': 'PCIe-like point-to-point trunk connecting the CPU to the motherboard Chipset.',
      'Serpentine Length Matching': 'Intentional copper trace zig-zags ensuring parallel bus signals arrive synchronized to the picosecond.',
      'CPU-Direct Lanes': 'High-speed PCIe lanes wired straight to CPU socket pins with zero intermediate chipset hop.',
    },
    feynmanPrompt:
      'Explain why plugging your GPU or primary OS NVMe drive into lower chipset slots hurts performance compared to the top CPU-direct slots.',
    keyTakeaways: [
      'Trace lengths between CPU and RAM/PCIe are serpentine-matched to millimeter tolerances so parallel signals arrive in the same picosecond.',
      'Top PCIe x16 and top M.2 NVMe connect straight to the CPU; secondary slots share a narrower DMI/x4 link through the Chipset (PCH).',
      'VRM (Voltage Regulator Module) quality determines whether a motherboard can feed a 250W CPU without overheating and throttling.',
    ],
    hardwareAnatomy: {
      modelId: 'motherboard',
      whereItLives:
        'Bolted vertically onto brass standoffs inside the main PC chassis tray, anchoring every single internal component together.',
      whyItMatters:
        'Every byte transferred and every watt delivered passes through the motherboard’s copper layers, VRMs, and buses.',
      failureSymptoms: [
        'No power/POST, or burning smell around VRM MOSFETs after liquid spill or power surge',
        'Dead memory slot or PCIe slot dropping to x8 due to bent CPU socket pin or cracked PCB trace',
        'High VRM temperatures (>105°C) causing mysterious CPU clock drops under sustained rendering',
      ],
      subParts: [
        {
          id: 'mobo-socket',
          name: 'CPU Socket (LGA / AM5)',
          role: 'Precision spring-pin retention cradle aligning 1,700+ gold contacts directly onto the CPU substrate.',
          where: 'Upper-center of the motherboard PCB surrounded by 4 cooler mounting holes.',
          significance: 'Carries both 200A+ clean power and multi-GHz memory + PCIe traces with minimal impedance.',
          specs: 'LGA 1700 / AM5 · Zero-Insertion',
          colorHex: '#9ca3af',
        },
        {
          id: 'mobo-vrm',
          name: 'VRM Phases & Heatsinks',
          role: 'Buck converter array (MOSFETs + ferrite chokes + solid caps) stepping 12V EPS power down to ~1.0–1.35V Vcore.',
          where: 'L-shaped cluster above and left of the CPU socket under grooved aluminum heatsinks.',
          significance: 'More parallel phases share current and stay cooler, delivering rock-solid ripple-free voltage.',
          specs: '12–20 Phases · 60–105A DrMOS',
          colorHex: '#374151',
        },
        {
          id: 'mobo-dimm',
          name: 'DIMM Memory Slots',
          role: '4 vertical 288-pin latches wired directly to the CPU’s Integrated Memory Controller via matched-length traces.',
          where: 'Immediately right of the CPU socket.',
          significance: 'Populating slots A2 & B2 first prevents signal reflections on empty trace stubs (daisy-chain topology).',
          specs: '4× DDR5 · Dual Channel',
          colorHex: '#2563eb',
        },
        {
          id: 'mobo-pcie',
          name: 'PCIe x16 & M.2 Expansion Slots',
          role: 'High-speed serial slots; top x16 + top M.2 connect straight to CPU, lower slots connect via Chipset.',
          where: 'Lower-left horizontal array.',
          significance: 'Plugging a GPU into a lower chipset slot halves bandwidth and adds extra DMI hop latency!',
          specs: 'Gen5 x16 CPU + Gen4 Chipset',
          colorHex: '#f59e0b',
        },
        {
          id: 'mobo-pch',
          name: 'Chipset (PCH) & PCB Layers',
          role: 'I/O multiplexer hub handling USB ports, SATA drives, 2.5Gb Ethernet, audio, and secondary PCIe/M.2 lanes.',
          where: 'Lower-right corner beneath a flat branded heatsink.',
          significance: 'Frees CPU pins for ultra-fast RAM & GPU lanes while aggregating dozens of slower peripherals.',
          specs: 'DMI 4.0 x8 Uplink · 6–8 Layer PCB',
          colorHex: '#059669',
        },
        {
          id: 'mobo-atx',
          name: '24-Pin ATX & 8-Pin EPS Power Headers',
          role: 'Receives +12V, +5V, +3.3V, and PS_ON control signals from the PSU and distributes them across internal copper planes.',
          where: 'Right edge (24-pin) and top-left corner (8-pin EPS for CPU VRMs).',
          significance: 'Dedicated 8-pin EPS cables can safely carry 300W+ directly to the CPU VRM array.',
          specs: '24-Pin ATX + 8-Pin EPS 12V',
          colorHex: '#7c3aed',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-mobo-1',
        title: 'Spot the Chipset DMI Bottleneck',
        instruction: 'Move the GPU to a lower Chipset slot OR saturate 3 Chipset NVMe drives simultaneously.',
        observation: 'All secondary chipset devices share a single DMI x4/x8 uplink (~8–16 GB/s) to the CPU!',
      },
      {
        id: 'exp-hw-mobo-2',
        title: 'Compare CPU-Direct vs. Chipset Latency',
        instruction: 'Place both GPU and Primary NVMe on "CPU-Direct Lanes".',
        observation: 'Zero intermediate PCH hop delivers full Gen4/Gen5 bandwidth and lowest microsecond latency.',
      },
      {
        id: 'exp-hw-mobo-3',
        title: 'Explode the 3D Motherboard',
        instruction: 'Toggle Explode View on the 3D Motherboard and click the VRM Phases & Heatsinks.',
        observation: 'See how VRM stages sit directly next to the CPU socket to minimize voltage drop across copper traces.',
      },
    ],
    sections: [
      {
        id: 'pcb-anatomy',
        title: 'Inside a Multi-Layer Motherboard PCB',
        paragraphs: [
          'A modern motherboard isn’t a flat 2D board—it is a sandwich of 6 to 12 fiberglass and copper foil layers. Dedicated internal ground and power planes shield 30+ Gbps differential PCIe Gen5 signals from electromagnetic crosstalk.',
          'Look closely at the zig-zag ("serpentine") copper traces snaking toward the RAM slots: engineers add intentional wiggles to shorter paths so every data bit in a 64-bit memory bus arrives within picoseconds of its neighbors.',
        ],
        callout: {
          kind: 'insight',
          title: 'Phase Doubling vs. True VRM Power Stages',
          body: 'More parallel VRM stages share high amperage (~200A+), spreading heat evenly and keeping MOSFETs efficient without screaming fans or thermal throttling.',
        },
      },
      {
        id: 'cpu-direct-vs-pch',
        title: 'CPU-Direct Lanes vs. Chipset Multiplexing',
        paragraphs: [
          'Desktop CPUs expose 20–28 PCIe lanes directly from the package: typically x16 to the top GPU slot and x4 to the top M.2 NVMe slot (plus x4–x8 DMI to the Chipset).',
          'Because the Chipset shares that DMI uplink across USB ports, Wi-Fi, 2.5GbE LAN, SATA, and extra M.2 drives, always place latency-critical GPUs and OS NVMe SSDs in the CPU-direct top slots.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Inspect PCIe Root Complexes, CPU-Direct vs. Chipset Slots',
        language: 'bash',
        caption: 'Visualize the exact PCIe tree topology on Linux to verify GPUs and NVMe drives sit on CPU root ports.',
        code: `# Show hierarchical PCIe bus tree linking root complexes, switches, and endpoints
lspci -tv

# Print negotiated Gen speed & lane width for every PCIe device
sudo lspci -vvv | grep -E "^[0-9a-f]|LnkSta:"`,
      },
      {
        title: 'VRM Efficiency & Buck Power Loss Estimator',
        language: 'typescript',
        caption: 'Compute VRM wasted thermal watts that motherboard heatsinks must dissipate under full CPU load.',
        code: `export function estimateVrmHeatWatts(cpuWatts: number, vrmEfficiency = 0.89) {
  const inputWatts = cpuWatts / vrmEfficiency;
  return { inputWatts: +inputWatts.toFixed(1), vrmHeatWatts: +(inputWatts - cpuWatts).toFixed(1) };
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'ATX Full-Size Board',
        pros: '4 DIMMs, 3–5 M.2 slots, multiple PCIe slots, roomy VRM cooling.',
        cons: 'Requires mid/full-tower chassis.',
        bestFor: 'Workstations, expandable gaming PCs, multi-GPU/capture rigs.',
      },
      {
        approach: 'Mini-ITX Board (170×170mm)',
        pros: 'Ultra-compact footprint for travel/desk builds, often 10–12 layer PCBs.',
        cons: 'Only 2 DIMM slots and 1 PCIe x16 slot; higher $/feature.',
        bestFor: 'Small Form Factor (SFF) portable workstations.',
      },
    ],
    productionCases: [
      {
        company: 'Server Backplanes (OCP / Rackmount)',
        system: 'Back-Connect & Midplane Routing',
        detail: 'Uses 14+ layer Megtron-6 low-loss PCB substrates and PCIe retimer chips so Gen5 signals stay clean across long server boards.',
      },
      {
        company: 'ASUS BTF / MSI Project Zero',
        system: 'Back-Side Power Connectors',
        detail: 'Moves 24-pin ATX and 8-pin EPS headers to the rear of the motherboard PCB for clean airflow and zero visible cables.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why should your primary GPU always go in the topmost PCIe x16 slot?',
        options: [
          'Lower slots carry higher voltage',
          'The top slot connects directly to CPU PCIe lanes; lower slots often route through the shared Chipset bottleneck at x4',
          'Top slots spin fans faster',
          'Bottom slots only support audio cards',
        ],
        correctIndex: 1,
        explanation: 'CPU-direct lanes bypass the chipset DMI uplink and provide full x16 bandwidth.',
      },
      {
        id: 'q2',
        prompt: 'What does a motherboard VRM (Voltage Regulator Module) do?',
        options: [
          'Stores the OS bootloader',
          'Steps +12V from the PSU down to ~1.1V high-amperage DC for the CPU',
          'Controls monitor refresh rate',
          'Compresses NVMe data',
        ],
        correctIndex: 1,
        explanation: 'VRMs act as precision buck converters supplying stable, ripple-free low voltage to silicon.',
      },
      {
        id: 'q3',
        prompt: 'Why do motherboard traces often look like zig-zag squiggles between CPU and RAM?',
        options: [
          'Decorative PCB art',
          'Length matching so parallel signals arrive synchronized to the picosecond',
          'To slow down electricity',
          'To hold the CMOS battery in place',
        ],
        correctIndex: 1,
        explanation: 'High-speed parallel buses require identical physical trace lengths to avoid clock skew.',
      },
    ],
  },
  {
    id: 'hw-08',
    slug: 'chipset-uefi-boot-firmware',
    moduleId: 'hw-backbone',
    order: 8,
    title: 'Chipset, BIOS/UEFI & Boot Firmware',
    subtitle: 'From pressing the power button to OS handoff: SPI NOR flash, CMOS battery, POST diagnostics, and UEFI boot.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'uefi-boot',
    tags: ['UEFI', 'BIOS', 'POST', 'CMOS', 'Chipset', 'ACPI', 'Secure Boot'],
    beginnerSummary:
      'When you press the power button, the CPU wakes up knowing nothing about your RAM or SSD—UEFI firmware inside a tiny motherboard flash chip initializes the hardware and hands control cleanly to your OS.',
    mentalModel:
      'Before Windows or Linux exists in RAM, the motherboard has amnesia—UEFI firmware wakes from a tiny SPI flash chip, trains RAM timings, enumerates PCIe devices, and hands the hardware map to the OS bootloader.',
    everydayAnalogy: {
      title: 'Airplane Preflight Checklist Before Passengers Board',
      story:
        'A plane cannot take off until pilots run a fixed checklist stored in a laminated binder (SPI NOR Flash): check fuel pressure (`PWR_OK`), calibrate the landing gear (PEI RAM training), discover every wing sensor (DXE PCIe scan), verify boarding manifests (Secure Boot), and only then hand the flight deck to the crew (OS kernel).',
      mapping: [
        { realWorld: 'Laminated preflight binder on board', concept: 'SPI NOR Flash UEFI Chip' },
        { realWorld: 'Calibrating tire/gear pressure before taxi', concept: 'PEI DDR5 Memory Training' },
        { realWorld: 'Scanning flaps & sensors across wings', concept: 'DXE PCIe Enumeration & ACPI Tables' },
        { realWorld: 'Backup watch battery keeping cockpit clock', concept: 'CR2032 CMOS Battery' },
      ],
    },
    predictPrompt: {
      question:
        'During UEFI Phase 2 (SEC), main DDR5 RAM has NOT been trained or initialized yet. Where does the C firmware code put its stack to run memory training?',
      options: [
        'On the spinning HDD',
        'It configures the CPU’s own L1/L2/L3 SRAM cache temporarily as Cache-as-RAM (CAR)!',
        'Inside the GPU VRAM',
      ],
      correctIndex: 1,
      reveal: 'Because DRAM does not respond until PEI trains its timings, SEC/PEI firmware locks CPU cache ways as temporary Cache-as-RAM!',
    },
    architectureProfile: {
      readLatency: '1–40s cold POST (DDR5 training)',
      writeLatency: 'SPI flash EEPROM update (~1–3 min)',
      throughputCeiling: '16–32 MB UEFI SPI NOR · eSPI 66 MHz',
      stateFootprint: 'FAT32 ESP (/EFI) + NVRAM boot vars',
      blastRadius: 'Interrupted BIOS flash bricks board unless hardware USB BIOS Flashback exists.',
      scaleBenchmark: 'Legacy 16-bit BIOS (1 MB) → 64-bit UEFI',
    },
    glossary: {
      'UEFI (Unified Extensible Firmware Interface)': 'Modern 64-bit firmware standard replacing legacy 16-bit BIOS with GPT partitioning, drivers, and Secure Boot.',
      'POST (Power-On Self-Test)': 'Hardware sanity check sequencing CPU → DRAM → VGA → Boot Device diagnostics (often with Q-LEDs).',
      'PEI (Pre-EFI Initialization)': 'Early boot phase where RAM timing/voltage calibration runs inside CPU Cache-as-RAM.',
      'ACPI Tables': 'Hardware power, thermal, and interrupt maps passed from UEFI to the OS kernel.',
      'Secure Boot & TPM 2.0': 'Cryptographic verification chain ensuring only trusted signed bootloaders run.',
    },
    feynmanPrompt:
      'Trace the 4 UEFI boot phases (SEC → PEI → DXE → BDS) and explain how Cache-as-RAM solves the chicken-and-egg memory training problem.',
    keyTakeaways: [
      'When power stabilizes (`PWR_OK`), the CPU fetches its very first instruction from the motherboard’s SPI NOR Flash chip at the reset vector.',
      'UEFI executes SEC → PEI (RAM training!) → DXE (PCIe/USB/NVMe driver init) → BDS (Boot Device Selection).',
      'The CR2032 CMOS battery keeps the Real-Time Clock ticking and preserves BIOS settings/NVRAM when AC power is unplugged.',
    ],
    hardwareAnatomy: {
      modelId: 'bios-chipset',
      whereItLives:
        'Embedded directly on the motherboard PCB: SPI Flash & CMOS coin cell near the bottom/middle, with the Chipset (PCH) under its heatsink.',
      whyItMatters:
        'Without firmware initialization, the CPU cannot even talk to DDR5 RAM or read an NVMe drive—making UEFI the foundational bridge between silicon and software.',
      failureSymptoms: [
        'Boot loop or 30-second black screen on cold boot (DDR5 memory training in PEI phase)',
        'System date resets to 1970/2000 and BIOS settings wipe on unplug (dead CR2032 CMOS battery)',
        'Bricked motherboard after power outage mid-BIOS-update (corrupted SPI flash—requires BIOS Flashback)',
      ],
      subParts: [
        {
          id: 'bios-spi',
          name: 'SPI NOR Flash Chip (16–32 MB)',
          role: 'Non-volatile flash IC storing the UEFI firmware, CPU microcode patches, ACPI tables, and Secure Boot keys.',
          where: 'Small 8-pin SOIC chip soldered near the Chipset on the motherboard.',
          significance: 'Contains the first instructions executed by the CPU on every cold boot.',
          specs: '16–32 MB SPI NOR · Read-Execute',
          colorHex: '#2563eb',
        },
        {
          id: 'bios-cmos',
          name: 'CR2032 CMOS Battery',
          role: '3V lithium coin cell powering the Real-Time Clock (RTC) and CMOS SRAM configuration memory while PC is unplugged.',
          where: 'Circular silver battery holder on the motherboard face.',
          significance: 'Removing it for 30 seconds ("clearing CMOS") rescues unstable overclock settings.',
          specs: '3.0V Lithium · 3–7 Year Life',
          colorHex: '#e5e7eb',
        },
        {
          id: 'bios-pch',
          name: 'Platform Controller Hub (Chipset)',
          role: 'Aggregates SATA, USB, Ethernet, Audio, and LPC/eSPI firmware buses and manages ACPI sleep states (S3/S0ix).',
          where: 'Lower-right quadrant of the motherboard.',
          significance: 'Orchestrates power-on sequencing (`PS_ON` → `PWR_OK`) before releasing CPU reset.',
          specs: 'eSPI · ACPI · USB/SATA Hub',
          colorHex: '#059669',
        },
        {
          id: 'bios-clock',
          name: 'Quartz Crystal Oscillator (24/100 MHz)',
          role: 'Piezoelectric quartz crystal generating the ultra-precise base reference clock (BCLK) multiplied by PLLs across the PC.',
          where: 'Tiny metallic oval/rectangle next to the Chipset and CPU.',
          significance: 'Every GHz CPU boost and PCIe lane timing synchronizes back to this crystal heartbeat.',
          specs: '24 MHz / 100 MHz BCLK',
          colorHex: '#f59e0b',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-boot-1',
        title: 'Step Through the Full UEFI Boot Chain',
        instruction: 'Click "Power On" and step through SEC → PEI → DXE → BDS → OS Kernel.',
        observation: 'Notice RAM does not even work until PEI Memory Training finishes!',
      },
      {
        id: 'exp-hw-boot-2',
        title: 'Trigger a POST Diagnostic Halt',
        instruction: 'Inject a "Unseated RAM Stick" fault and run Power On.',
        observation: 'Boot halts cleanly inside PEI with the amber DRAM Debug LED lit before touching any drive.',
      },
      {
        id: 'exp-hw-boot-3',
        title: 'Inspect the 3D Firmware Hardware',
        instruction: 'Explode the 3D Firmware module and click the SPI NOR Flash Chip & CMOS Battery.',
        observation: 'See the exact physical chips responsible for booting and keeping RTC time.',
      },
    ],
    sections: [
      {
        id: 'legacy-vs-uefi',
        title: 'From 16-Bit Legacy BIOS to Modern 64-Bit UEFI',
        paragraphs: [
          'Classic IBM PC BIOS booted in cramped 16-bit Real Mode (1 MB address limit) and read a 512-byte Master Boot Record (MBR). Modern UEFI boots straight into 64-bit protected mode, reads GPT partitions (>2TB drives), mounts FAT32 EFI System Partitions (`/EFI/BOOT/BOOTX64.EFI`), verifies cryptographic Secure Boot signatures, and builds ACPI hardware tables for the OS kernel.',
        ],
        callout: {
          kind: 'insight',
          title: 'Cache-as-RAM Bootstrapping',
          body: 'Before PEI trains DDR4/DDR5 sticks, firmware runs C code directly out of CPU L2/L3 cache configured as No-Eviction SRAM—solving the boot RAM paradox!',
        },
      },
      {
        id: 'acpi-and-microcode',
        title: 'Microcode Patches, ACPI Sleep States & Out-of-Band Recovery',
        paragraphs: [
          'Early in boot, UEFI uploads vendor CPU microcode patches to patch silicon errata and branch-prediction side channels before launching the OS kernel.',
          'Firmware then hands ACPI tables to Windows/Linux describing fan curves, S3/S0ix modern standby states, and battery telemetry, while storing persistent boot entries inside motherboard NVRAM.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'UEFI Boot Phases & Debug LED Map',
        language: 'text',
        caption: 'Understanding which phase failed lets you diagnose hardware no-POST issues in seconds using motherboard Q-LEDs.',
        code: `1. Power Rail Check  -> PSU asserts PWR_OK (500ms) -> Chipset releases CPU RESET
2. SEC (Security)    -> CPU executes SPI NOR Flash reset vector; enables Cache-as-RAM
3. PEI (Pre-EFI)     -> [DRAM LED] Trains DDR5 timings & voltages via SPD chip
4. DXE (Driver Exec) -> [VGA LED] Enumerates PCIe devices, GPU GOP, & NVMe namespaces
5. BDS (Boot Select) -> [BOOT LED] Verifies Secure Boot & loads /EFI/.../grubx64.efi`,
      },
      {
        title: 'Inspect UEFI Boot Variables, Secure Boot & Boot Time',
        language: 'bash',
        caption: 'Examine firmware boot entries, EFI System Partition, and firmware-vs-kernel boot duration.',
        code: `# Show UEFI firmware time vs bootloader vs Linux kernel/userspace time
systemd-analyze

# List UEFI NVRAM boot entries and Secure Boot state
efibootmgr -v && mokutil --sb-state`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Fast Boot (Skip Full Memory Retrain)',
        pros: 'Boots to desktop in ~8–12 seconds.',
        cons: 'Can fail POST if you swap RAM sticks or change timings without clearing CMOS.',
        bestFor: 'Stable daily-driver desktops and laptops.',
      },
      {
        approach: 'Full Memory Context Retrain',
        pros: 'Maximum DDR5 signal stability across temperature shifts.',
        cons: 'Adds 15–40 seconds to cold POST time.',
        bestFor: 'High-frequency XMP/EXPO tuning & ECC server validation.',
      },
    ],
    productionCases: [
      {
        company: 'Google / Meta OpenBMC & LinuxBoot',
        system: 'Replaced Proprietary DXE With Linux Kernel',
        detail: 'Hyperscalers flash a stripped Linux kernel directly into SPI flash (`LinuxBoot`) to boot fleet servers faster and patch firmware CVEs in open source.',
      },
      {
        company: 'TPM 2.0 + Secure Boot',
        system: 'Hardware Root of Trust',
        detail: 'Measures cryptographic hashes of every boot stage into TPM PCR registers to seal BitLocker/LUKS disk keys against evil-maid tampering.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why does a brand-new DDR5 PC take 30–60 seconds on its very first boot with a blank screen?',
        options: [
          'The SSD is formatting itself',
          'The UEFI PEI phase is running memory training to calibrate voltage and sub-timings for each DIMM',
          'The CPU is downloading drivers from Wi-Fi',
          'The PSU capacitors are charging slowly',
        ],
        correctIndex: 1,
        explanation: 'High-frequency DDR5 requires per-stick electrical calibration during the PEI phase before main RAM is usable.',
      },
      {
        id: 'q2',
        prompt: 'What happens if the CR2032 CMOS battery on a motherboard dies completely?',
        options: [
          'The GPU stops spinning',
          'BIOS settings and the system clock reset whenever AC wall power is disconnected',
          'All files on the NVMe SSD are deleted',
          'The CPU permanently locks to 1 core',
        ],
        correctIndex: 1,
        explanation: 'The coin cell only backs up RTC timekeeping and CMOS BIOS configuration RAM.',
      },
      {
        id: 'q3',
        prompt: 'Where is the UEFI firmware code physically stored when the PC is powered off?',
        options: [
          'Inside the CPU L3 cache',
          'Inside a non-volatile SPI NOR Flash chip soldered onto the motherboard',
          'Inside DDR5 RAM',
          'Inside the PSU transformer',
        ],
        correctIndex: 1,
        explanation: 'SPI NOR flash retains firmware with zero power and allows direct CPU read execution at reset.',
      },
    ],
  },
  {
    id: 'hw-09',
    slug: 'pcie-expansion-network-cards',
    moduleId: 'hw-backbone',
    order: 9,
    title: 'PCIe Bus, Expansion & Network Cards (NIC)',
    subtitle: 'Full-duplex SerDes differential pairs, Gen3/4/5/6 lane scaling, DMA zero-copy, and high-speed NICs.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'pcie-lanes',
    tags: ['PCIe', 'SerDes', 'DMA', 'NIC', '10GbE', 'Encoding'],
    beginnerSummary:
      'PCIe gives high-speed cards like GPUs, NVMe drives, and fiber network adapters private two-way serial highways that stream directly into RAM via DMA without forcing the CPU to copy every byte.',
    mentalModel:
      'PCIe replaced shared parallel buses (where devices fought for turns) with dedicated point-to-point full-duplex serial lanes—each lane is a private 2-way highway scaling cleanly from x1 to x16.',
    everydayAnalogy: {
      title: 'Private Two-Way Toll Express Lanes + Self-Unloading Freight Trucks (DMA)',
      story:
        'Old parallel buses were one crowded bridge where 32 couriers had to cross strictly side-by-side in unison—any tiny lag ruined the shipment. PCIe switched to dedicated point-to-point serial tunnels with self-embedded timing, plus Direct Memory Access (DMA) so delivery trucks unload cargo straight into the warehouse without waking the CEO on every box.',
      mapping: [
        { realWorld: 'Dedicated 2-way TX/RX express tunnel', concept: 'Full-Duplex PCIe SerDes Lane' },
        { realWorld: 'Widening tunnel from 1 to 4 or 16 lanes', concept: 'x1 / x4 / x16 Lane Bifurcation' },
        { realWorld: 'Trucks unloading pallets straight into warehouse', concept: 'DMA (Direct Memory Access) Ring Buffers' },
        { realWorld: 'Grouping 128 cargo boxes with 2 tiny routing tags', concept: '128b/130b Line Encoding' },
      ],
    },
    predictPrompt: {
      question:
        'PCIe Gen4 runs at 16 GT/s raw transfers/sec per lane using 128b/130b encoding. Roughly how much usable unidirectional bandwidth does an x4 NVMe slot deliver?',
      options: [
        '~1.0 GB/s',
        '~7.88 GB/s ((16e9 × 128/130 / 8) × 4 lanes ≈ 7.88 GB/s)!',
        '~64 GB/s',
      ],
      correctIndex: 1,
      reveal: '16 GT/s × (128/130) ÷ 8 bits/byte ≈ 1.969 GB/s per lane × 4 lanes = ~7.88 GB/s usable payload bandwidth!',
    },
    architectureProfile: {
      readLatency: '~0.4–1 µs PCIe TLP round-trip',
      writeLatency: 'Zero-copy DMA straight to RAM rings',
      throughputCeiling: '~1.97 GB/s (Gen4) · ~3.94 GB/s (Gen5)/lane',
      stateFootprint: '1–16 lanes per endpoint · up to 75W slot',
      blastRadius: 'Seating an x8/x4 NIC in a Gen3 x1 slot silently bottlenecks 10GbE/25GbE line rate.',
      scaleBenchmark: 'Gen5 x16 = ~63 GB/s unidirectional',
    },
    glossary: {
      'SerDes (Serializer/Deserializer)': 'High-speed differential transmitter/receiver converting parallel bytes into multi-GHz serial bitstreams.',
      '128b/130b Encoding': 'PCIe Gen3–Gen5 framing adding just 2 sync bits per 128 data bits (~1.5% overhead vs 20% in Gen1/2).',
      'DMA (Direct Memory Access)': 'Hardware transfer letting PCIe devices read/write host RAM directly without CPU copy loops.',
      'RSS / TSO Offload': 'NIC hardware splitting packet queues across CPU cores (RSS) and slicing large TCP buffers (TSO).',
      'PAM4 Signaling': 'Four-level pulse modulation encoding 2 bits per clock symbol to reach PCIe 6.0 (64 GT/s).',
    },
    feynmanPrompt:
      'Explain why serial differential lanes scaled faster than wide parallel buses, and calculate usable Gen4 x4 bandwidth.',
    keyTakeaways: [
      'Each PCIe lane uses two differential pairs (one TX, one RX) for simultaneous full-duplex send + receive.',
      'PCIe throughput roughly doubles every generation: Gen3 (1 GB/s/lane), Gen4 (2 GB/s/lane), Gen5 (4 GB/s/lane).',
      'Direct Memory Access (DMA) lets NICs and NVMe controllers write packets straight into RAM without waking up the CPU on every byte.',
    ],
    hardwareAnatomy: {
      modelId: 'pcie-nic',
      whereItLives:
        'Slotted vertically into PCIe x1, x4, or x8/x16 expansion slots on the lower half of the motherboard, with external ports peeking through the rear chassis I/O bracket.',
      whyItMatters:
        'Unlocks 10GbE/100GbE fiber networking, Thunderbolt/USB4 add-in controllers, hardware capture cards, and multi-NVMe AIC risers.',
      failureSymptoms: [
        '10GbE NIC capping at 800 MB/s because a Gen3 x1 slot bottlenecked a card needing Gen3 x4',
        'High CPU softirq usage during network bursts (missing RSS/TSO hardware offloading or DMA failure)',
        'Link negotiation dropping from 10 Gbps to 1 Gbps due to Cat5e/damaged cable or overheating PHY',
      ],
      subParts: [
        {
          id: 'pcie-edge',
          name: 'PCIe Gold Edge Connector (x1/x4/x16)',
          role: 'Physical edge fingers carrying 1, 4, 8, or 16 full-duplex SerDes lanes plus 12V/3.3V slot power (up to 75W).',
          where: 'Bottom notched edge of the expansion card.',
          significance: 'PCIe is electrically forward- and backward-compatible—an x4 card fits even in an x16 slot.',
          specs: '128b/130b · Gen3/4/5',
          colorHex: '#f59e0b',
        },
        {
          id: 'pcie-serdes',
          name: 'Differential SerDes PCB Traces',
          role: 'Tightly coupled parallel trace pairs carrying clock-embedded 8–32 GT/s differential signals resilient to EMI noise.',
          where: 'Routed cleanly along the card PCB between edge pins and the controller IC.',
          significance: 'Embedded clocking eliminated legacy parallel clock skew, enabling multi-GHz serial speeds.',
          specs: 'Differential TX/RX Pairs',
          colorHex: '#065f46',
        },
        {
          id: 'pcie-phy',
          name: 'MAC / PHY Controller IC',
          role: 'Handles PCIe DMA ring buffers, TCP checksum/segmentation offloading (TSO), and Ethernet/fiber physical framing.',
          where: 'Center of the NIC PCB under a small aluminum heatsink.',
          significance: 'Hardware offloading keeps CPU utilization low even at 10–100 Gbps line rate.',
          specs: 'DMA Ring Buffers · TSO/RSS',
          colorHex: '#2563eb',
        },
        {
          id: 'pcie-port',
          name: 'RJ45 / SFP+ Transceiver Cage',
          role: 'Shielded external copper (RJ45) or optical/DAC fiber (SFP+/QSFP28) port connecting the chassis to switches.',
          where: 'Rear PCIe steel bracket facing outside the case.',
          significance: 'SFP+ fiber cages run much cooler and reach kilometers farther than 10GBASE-T copper.',
          specs: '10G RJ45 / 25G SFP28',
          colorHex: '#d1d5db',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-pcie-1',
        title: 'Compare Gen3 vs. Gen4 vs. Gen5 Lane Bandwidth',
        instruction: 'Keep Lane Width at x4 (NVMe standard) and step Generation from Gen3 → Gen4 → Gen5.',
        observation: 'Unidirectional throughput doubles every generation: ~3.9 GB/s → ~7.9 GB/s → ~15.8 GB/s!',
      },
      {
        id: 'exp-hw-pcie-2',
        title: 'Spot an Undersized Slot Bottleneck',
        instruction: 'Put a 25GbE Dual-Port NIC (~6.25 GB/s peak) into a PCIe Gen3 x1 slot.',
        observation: 'Gen3 x1 caps at ~0.98 GB/s, starving the NIC even though the card physically powers on.',
      },
      {
        id: 'exp-hw-pcie-3',
        title: 'Inspect the 3D NIC Anatomy',
        instruction: 'Explode the 3D PCIe NIC model and click the Differential SerDes Traces & MAC/PHY IC.',
        observation: 'See how signals travel from gold edge fingers straight through the PHY controller to the SFP+/RJ45 cage.',
      },
    ],
    sections: [
      {
        id: 'serdes-and-dma',
        title: 'Why Serial Beat Parallel & How DMA Saves the CPU',
        paragraphs: [
          'Old 32-bit parallel PCI forced all 32 wires to share one clock—at high speeds, tiny wire length differences scrambled data. PCIe switched to independent serial lanes using 128b/130b encoding (Gen3/4/5) with embedded clocks and PAM4 modulation (Gen6).',
          'Equally vital is DMA (Direct Memory Access): a 100GbE NIC writes millions of incoming network packets directly into pre-allocated RAM ring buffers and fires batched interrupts, letting Linux/DPDK process line-rate traffic without CPU copy bottlenecks.',
        ],
        callout: {
          kind: 'formula',
          title: 'Usable PCIe Gen3–Gen5 Bandwidth Formula',
          body: 'Bandwidth (GB/s) = (GT/s × Lanes × 128 / 130) / 8   |   Gen3=8 GT/s (~0.985 GB/s/lane) · Gen4=16 GT/s (~1.97 GB/s/lane) · Gen5=32 GT/s (~3.94 GB/s/lane)',
        },
      },
      {
        id: 'nic-ring-buffers-offloads',
        title: 'NIC DMA Ring Buffers, NAPI Polling & Hardware Offloads',
        paragraphs: [
          'At 10–100 Gbps (14.88–148.8M tiny packets/sec), firing one CPU hardware interrupt per packet would freeze every core in interrupt overhead. Linux NAPI switches from interrupt-driven mode to batched polling under load, draining hundreds of packets per interrupt from the NIC’s DMA RX ring.',
          'Meanwhile, NIC offloads like Receive Side Scaling (RSS) hash each TCP flow onto separate CPU cores while TCP Segmentation Offload (TSO) hands 64 KB buffers to the NIC to slice into 1500-byte MTU frames in silicon.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'PCIe Generation Bandwidth & Encoding Calculator',
        language: 'typescript',
        caption: 'Compare raw GT/s signaling against true payload GB/s accounting for 128b/130b vs 8b/10b framing.',
        code: `export function pcieBandwidthGbPerSec(gen: 3 | 4 | 5, lanes: 1 | 4 | 8 | 16): number {
  const gts = gen === 3 ? 8 : gen === 4 ? 16 : 32;
  const overhead = 128 / 130;
  return +((gts * lanes * overhead) / 8).toFixed(2);
}
// Gen4 x4 -> 7.88 GB/s · Gen5 x16 -> 63.02 GB/s`,
      },
      {
        title: 'Inspect NIC Link Speed, Ring Buffers & Hardware Offloads',
        language: 'bash',
        caption: 'Verify negotiated Ethernet/SFP link speed, RX/TX DMA ring depths, and RSS/TSO offloads on Linux.',
        code: `# Check NIC negotiated speed, duplex, and transceiver type
ethtool eth0

# Inspect hardware offload flags (TSO, GSO, GRO) and DMA ring queue lengths
ethtool -k eth0 | grep -E "tcp-segmentation|generic-receive" && ethtool -g eth0`,
      },
    ],
    tradeOffs: [
      {
        approach: '10GbE Copper (RJ45 / Cat6a)',
        pros: 'Works over existing twisted-pair Ethernet cabling up to 100m.',
        cons: 'High PHY power draw (runs hot), higher latency (~2µs).',
        bestFor: 'Home labs, office drops, NAS upgrades.',
      },
      {
        approach: 'SFP+ / SFP28 Fiber & DAC',
        pros: 'Ultra-low latency (<0.3µs), runs cool, scales to 25G/100G easily.',
        cons: 'Requires SFP transceivers or twinax DAC cables.',
        bestFor: 'Server racks, spine-leaf data centers, silent low-power links.',
      },
    ],
    productionCases: [
      {
        company: 'Cloudflare / Meta (XDP & DPDK)',
        system: 'Kernel-Bypass NIC Ring Buffers',
        detail: 'Maps NIC DMA rings directly into eBPF/userspace memory to drop DDoS floods at tens of millions of packets per second per core.',
      },
      {
        company: 'NVIDIA GPUDirect RDMA',
        system: 'Peer-to-Peer PCIe Transfers',
        detail: 'Lets InfiniBand/RoCE NICs DMA AI gradients straight into GPU VRAM across the PCIe switch without ever touching system RAM.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Roughly how much unidirectional bandwidth does a PCIe Gen4 x4 slot deliver?',
        options: ['~1 GB/s', '~3.9 GB/s', '~7.9 GB/s', '~64 GB/s'],
        correctIndex: 2,
        explanation: 'PCIe Gen4 delivers ~1.97 GB/s per lane, so x4 yields ~7.88 GB/s unidirectional.',
      },
      {
        id: 'q2',
        prompt: 'Why did PCIe switch from wide parallel buses to serial differential lanes?',
        options: [
          'Parallel cables were too expensive',
          'At multi-GHz speeds, signal skew across parallel wires limits frequency; serial embedded-clock lanes scale cleanly',
          'Serial lanes only carry power',
          'Parallel buses cannot run on 12V',
        ],
        correctIndex: 1,
        explanation: 'Eliminating cross-wire clock skew allowed frequencies to skyrocket from 133 MHz to 32+ GT/s.',
      },
      {
        id: 'q3',
        prompt: 'How does DMA (Direct Memory Access) help high-speed NICs and NVMe drives?',
        options: [
          'It doubles PSU wattage',
          'Devices transfer blocks straight to/from RAM without forcing the CPU to copy every byte manually',
          'It cools the VRM heatsinks',
          'It replaces DHCP',
        ],
        correctIndex: 1,
        explanation: 'DMA frees CPU cycles for compute while peripherals stream directly into RAM buffers.',
      },
    ],
  },
];
