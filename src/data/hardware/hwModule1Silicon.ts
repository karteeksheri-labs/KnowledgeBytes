import type { ConceptLesson } from '@/types/course';

export const hwModule1Lessons: ConceptLesson[] = [
  {
    id: 'hw-01',
    slug: 'cpu-central-processing-unit',
    moduleId: 'hw-silicon',
    order: 1,
    title: 'CPU (Central Processing Unit)',
    subtitle: 'The master instruction orchestrator: fetch-decode-execute pipelines, L1/L2/L3 caches, and memory controllers.',
    difficulty: 'Foundational',
    estimatedMinutes: 12,
    simulatorId: 'cpu-pipeline',
    tags: ['CPU', 'Pipeline', 'L1/L2/L3 Cache', 'IPC', 'Clock Speed', 'LGA'],
    beginnerSummary:
      'The CPU is the computer’s fast decision-maker: it keeps tiny ultra-fast scratchpads (L1/L2/L3 caches) right inside the processor so cores do not stall waiting on slow main RAM.',
    mentalModel:
      'A CPU is a latency-obsessed serial & branch-predicting engine: it hides slow 80ns main RAM behind multi-tier nanosecond SRAM caches sitting right next to its execution cores.',
    everydayAnalogy: {
      title: 'A Master Chef With Countertop Prep Bowls vs. Walking Across Town to a Warehouse',
      story:
        'A CPU ALU is a chef who chops at superhuman speed—but if an ingredient is not on the countertop (L1 cache, ~1 second reach), walking to the walk-in fridge (L3 cache, ~12 seconds) or driving to the regional warehouse (DDR5 RAM, ~80 seconds!) forces the chef to stand idle with empty hands.',
      mapping: [
        { realWorld: 'Chef’s hands & cutting board', concept: 'CPU Registers & Execution Units' },
        { realWorld: 'Spice rack right next to the stove', concept: 'L1 / L2 SRAM Caches (~1–4 ns)' },
        { realWorld: 'Driving across town to the warehouse', concept: 'DDR5 Main RAM (~70–80 ns stall)' },
        { realWorld: 'Pre-chopping onions before the next order arrives', concept: 'Speculative Branch Prediction' },
      ],
    },
    predictPrompt: {
      question:
        'Two loops sum 10 million integers: Loop A walks a contiguous `int[]` array, while Loop B follows a shuffled linked list (`node = node->next`). Roughly why is Loop A 10×–30× faster?',
      options: [
        'C++ compilers execute array loops on the GPU automatically',
        'Contiguous elements trigger 64-byte cache-line prefetching (L1 hits ~1 ns), whereas random pointers stall on DRAM (~80 ns) nearly every hop',
        'Linked list integers require 64-bit floating-point arithmetic',
      ],
      correctIndex: 1,
      reveal: 'Random heap pointers defeat the hardware prefetcher, paying full DRAM row-miss latency (~250+ wasted clock cycles) per node!',
    },
    architectureProfile: {
      readLatency: '1 ns (L1) · 12 ns (L3) · 75 ns (DDR5)',
      writeLatency: '1 ns (Store Buffer) · ~75 ns (DRAM writeback)',
      throughputCeiling: '4–8 retired instructions/cycle/core',
      stateFootprint: '32–64 KB L1 · 1–2 MB L2/core · 32–96 MB L3',
      blastRadius: 'Thermal throttling or unstable Vcore crashes the entire OS kernel (MCE / WHEA).',
      scaleBenchmark: '5.5 GHz × 16 cores · 64B cache lines',
    },
    glossary: {
      'IPC (Instructions Per Cycle)': 'Average number of machine instructions completed per clock tick—driven by pipeline width, OoO execution, and cache hits.',
      '64-Byte Cache Line': 'Smallest unit of transfer between RAM and CPU caches; touching 1 byte pulls its 64-byte neighborhood.',
      'Branch Predictor': 'Hardware state machine guessing `if/else` outcomes ahead of time so the 14–19 stage pipeline stays full.',
      'IMC (Integrated Memory Controller)': 'Circuitry inside the CPU package communicating directly with RAM DIMMs over dual/multi channels.',
      'IHS (Integrated Heat Spreader)': 'Nickel-plated copper lid distributing die hotspot heat into the cooler coldplate.',
    },
    feynmanPrompt:
      'Explain why two CPUs with identical 4.0 GHz clock speeds can perform 2× differently, and why a RAM miss hurts an out-of-order CPU pipeline so badly.',
    keyTakeaways: [
      'Every instruction steps through Fetch → Decode → Execute → Memory → Writeback across pipelined clock cycles.',
      'Performance = Clock Frequency × IPC (Instructions Per Cycle) × Active Cores—never judge speed by GHz alone.',
      'L1 cache hits take ~1ns (~4 cycles); an L3 cache miss all the way to DDR5 RAM stalls the core for ~250–350 cycles!',
    ],
    hardwareAnatomy: {
      modelId: 'cpu',
      whereItLives:
        'Seated inside the Motherboard’s central CPU socket (LGA/AM5), clamped under high retention pressure directly beneath the CPU Cooler coldplate.',
      whyItMatters:
        'Executes OS kernels, branch-heavy business logic, I/O scheduling, and feeds work queues to the GPU and storage controllers.',
      failureSymptoms: [
        'Thermal throttling (clocks drop sharply at 95–100°C when IHS contact or cooler fails)',
        'Bent socket pins or dirty LGA pads causing dead RAM channels or missing PCIe lanes',
        'WHEA hardware errors / BSODs under load due to unstable Vcore voltage',
      ],
      subParts: [
        {
          id: 'cpu-ihs',
          name: 'IHS (Integrated Heat Spreader)',
          role: 'Nickel-plated copper lid that distributes concentrated silicon heat across a wide flat surface for the cooler.',
          where: 'Top metal cap of the CPU package, touching thermal paste and the cooler coldplate.',
          significance: 'Without an IHS, fragile bare silicon dies would crack under cooler mounting torque and overheat.',
          specs: 'Nickel-plated Cu · ~2–3mm thick',
          colorHex: '#9ca3af',
        },
        {
          id: 'cpu-die',
          name: 'Compute Die (Cores + L1/L2/L3 Cache)',
          role: 'Houses ALUs, FPUs, branch predictors, out-of-order schedulers, and ultra-fast on-die SRAM caches.',
          where: 'Soldered underneath the IHS on the organic package substrate.',
          significance: 'Determines single-thread IPC, parallel core throughput, and cache-hit efficiency.',
          specs: '3nm–5nm CMOS · 1ns L1 / 12ns L3',
          colorHex: '#2563eb',
        },
        {
          id: 'cpu-imc',
          name: 'Integrated Memory Controller & I/O Die',
          role: 'Drives DDR4/DDR5 RAM channels directly and provides root-complex PCIe lanes to the GPU and NVMe SSD.',
          where: 'Adjacent chiplet or dedicated edge block on the CPU substrate.',
          significance: 'Moving the memory controller onto the CPU cut RAM latency dramatically compared to legacy Northbridge chips.',
          specs: 'Dual-Channel DDR5 · 20–28 PCIe Lanes',
          colorHex: '#7c3aed',
        },
        {
          id: 'cpu-lga',
          name: 'Package Substrate & LGA Contact Pads',
          role: 'Routes thousands of microscopic power (VCC/GND) and high-frequency data signals to motherboard socket pins.',
          where: 'Underside gold-plated pad array mating with spring pins inside the motherboard socket.',
          significance: 'Over 1,700–1,851 contacts carry 200W+ of clean power and multi-GHz signaling.',
          specs: 'LGA 1700 / AM5 · 1,700+ Pads',
          colorHex: '#f59e0b',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-cpu-1',
        title: 'Observe Cache Hit vs. RAM Stall',
        instruction: 'Switch the Memory Access Pattern from "L1 Cache Hit (Sequential)" to "Random RAM Miss".',
        observation: 'Effective IPC collapses because the pipeline stalls hundreds of cycles waiting for main memory.',
      },
      {
        id: 'exp-hw-cpu-2',
        title: 'See Branch Misprediction Flush',
        instruction: 'Increase Branch Misprediction Rate above 15% in the CPU simulator.',
        observation: 'Deeply pipelined instructions must be flushed, wasting cycles and dropping throughput.',
      },
      {
        id: 'exp-hw-cpu-3',
        title: 'Inspect the Exploded 3D CPU',
        instruction: 'Click "Explode View" on the 3D CPU model above and click the Compute Die.',
        observation: 'The IHS lifts away revealing the Compute Die and Memory Controller hidden underneath.',
      },
    ],
    sections: [
      {
        id: 'what-cpu-does',
        title: 'What the CPU Does: The Instruction Cycle',
        paragraphs: [
          'At the heart of every computer, the Central Processing Unit fetches binary machine instructions from memory, decodes what operation to perform (add, compare, jump, load), executes it inside an Arithmetic Logic Unit (ALU) or Floating-Point Unit (FPU), and writes the result back to registers.',
          'Modern CPUs overlap these steps across 14–19 pipeline stages and execute instructions out-of-order—speculatively guessing `if/else` branches ahead of time so execution ports stay busy.',
        ],
        callout: {
          kind: 'formula',
          title: 'The Fundamental CPU Performance Equation',
          body: 'Execution Time = (Instruction Count × CPI) / Clock Frequency   |   Throughput = Cores × IPC × GHz',
        },
      },
      {
        id: 'where-and-significance',
        title: 'Where It Lives, How It Connects & Why It Matters',
        paragraphs: [
          'The CPU sits dead-center in the motherboard’s primary socket. From its underside LGA pads, thick copper power planes carry up to 250W from the motherboard VRMs, while direct PCB trace lanes wire straight to the RAM DIMM slots (zero hops), the top PCIe x16 GPU slot, and the primary M.2 NVMe slot.',
          'Its significance lies in versatility and low-latency control: while GPUs excel at uniform parallel math, only a CPU has the massive branch predictors, deep cache hierarchy, and interrupt circuitry required to run operating systems, databases, compilers, and web servers.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Cache-Friendly Sequential Array vs. Pointer-Chasing',
        language: 'cpp',
        caption: 'Sequential arrays exploit hardware prefetchers and 64-byte L1 cache lines, running 10x–30x faster than scattered heap pointers.',
        code: `// Cache-friendly: hardware prefetcher streams contiguous 64B cache lines into L1
long sumContiguous(const std::vector<int>& arr) {
    long total = 0;
    for (int x : arr) total += x; // ~1ns per cache line
    return total;
}

// Cache-hostile: random heap pointer hops trigger ~80ns RAM stalls on every node
long sumLinkedList(const Node* head) {
    long total = 0;
    while (head) { total += head->val; head = head->next; }
    return total;
}`,
      },
      {
        title: 'Inspect CPU Cache Hierarchy & IPC Hardware Counters',
        language: 'bash',
        caption: 'Measure real Instructions Per Cycle (IPC), cache misses, and branch mispredictions with Linux perf.',
        code: `# Show L1d/L2/L3 cache geometry and NUMA topology
lscpu -C

# Measure IPC, LLC-load-misses, and branch mispredictions on a real binary
perf stat -e cycles,instructions,branches,branch-misses,LLC-loads,LLC-load-misses ./my_benchmark`,
      },
    ],
    tradeOffs: [
      {
        approach: 'High-IPC / High-Clock Cores (Desktop / Gaming)',
        pros: 'Fastest single-thread responsiveness, lowest latency for branches and UI.',
        cons: 'Fewer total cores (8–24) and higher peak power per core.',
        bestFor: 'Gaming, compiling, interactive desktops, single-thread databases.',
      },
      {
        approach: 'High-Core-Count Server CPUs (EPYC / Xeon)',
        pros: '64–128+ cores, 8–12 memory channels, 128 PCIe lanes for massive multi-tenant density.',
        cons: 'Lower boost clock per core; higher total platform cost.',
        bestFor: 'Cloud VMs, Kubernetes clusters, distributed storage & AI hosts.',
      },
    ],
    productionCases: [
      {
        company: 'AMD Zen 4/5 Chiplet Architecture',
        system: 'Separated CCD + I/O Die',
        detail: 'Separates cutting-edge 4nm Compute Chiplets from a larger 6nm I/O & Memory Controller die to maximize silicon yield and scale core counts.',
      },
      {
        company: 'Apple Silicon (M-Series)',
        system: 'Unified Memory + Wide Decode',
        detail: 'Places wide 8-to-10-wide instruction decoders and LPDDR packages right on the substrate for industry-leading perf/watt.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why does a 4.0 GHz modern CPU dramatically outperform a 4.0 GHz CPU from 15 years ago?',
        options: [
          'Modern CPUs use bigger CMOS batteries',
          'Dramatically higher IPC (wider pipelines, better branch prediction, larger caches)',
          'Clock speed is measured in binary now',
          'Modern RAM does not connect to the CPU',
        ],
        correctIndex: 1,
        explanation: 'Throughput is Clock × IPC × Cores; architectural improvements doubled/tripled Instructions Per Cycle.',
      },
      {
        id: 'q2',
        prompt: 'What is the purpose of the CPU’s Integrated Memory Controller (IMC)?',
        options: [
          'To spin magnetic hard drive platters',
          'To talk directly to RAM DIMMs at minimum latency without traversing a motherboard chipset',
          'To convert AC wall power to 12V DC',
          'To store the BIOS firmware permanently',
        ],
        correctIndex: 1,
        explanation: 'Placing the memory controller inside the CPU cuts memory access latency substantially.',
      },
      {
        id: 'q3',
        prompt: 'Why is the IHS (Integrated Heat Spreader) critical on desktop/server CPUs?',
        options: [
          'It stores L3 cache data',
          'It protects fragile bare silicon from mounting pressure and spreads concentrated die heat to the cooler',
          'It generates clock signals',
          'It connects PCIe lanes',
        ],
        correctIndex: 1,
        explanation: 'The copper IHS prevents die cracking and widens the thermal contact area for the cooler coldplate.',
      },
    ],
  },
  {
    id: 'hw-02',
    slug: 'cpu-cooler-thermal-management',
    moduleId: 'hw-silicon',
    order: 2,
    title: 'CPU Cooling & Thermal Management',
    subtitle: 'Phase-change heatpipes, copper coldplates, fin stacks, and preventing thermal throttling under TDP loads.',
    difficulty: 'Foundational',
    estimatedMinutes: 9,
    simulatorId: 'thermal-cooler',
    tags: ['Thermal', 'Heatpipes', 'TDP', 'PWM Fan', 'Throttling', 'Airflow'],
    beginnerSummary:
      'Every watt of electricity entering a CPU turns straight into heat; coolers use copper bases, vapor-filled heatpipes, and aluminum fins to carry that heat into moving air before silicon hits ~100°C.',
    mentalModel:
      'Every watt consumed by silicon becomes heat; coolers are continuous heat conveyor belts moving thermal energy from a tiny 2cm² die into moving room air via phase-change vapor.',
    everydayAnalogy: {
      title: 'Boiling Steam Pipes Carrying Stove Heat Out a Radiating Car Grille',
      story:
        'Heat trapped on a tiny 2 cm² CPU die is as dense as a kitchen stove burner. A solid bar of metal conducts slowly, so heatpipes use tiny drops of sealed vacuum water that boil instantly at the CPU base, race upward as steam, condense along dozens of aluminum radiator fins, and blow warm air out the rear fan.',
      mapping: [
        { realWorld: 'Stove burner hotplate', concept: 'CPU Compute Die Heat Flux (W/cm²)' },
        { realWorld: 'Greasing a pan to remove tiny air pockets', concept: 'Thermal Interface Paste (TIM)' },
        { realWorld: 'Steam rising & condensing in radiator tubes', concept: 'Phase-Change Sintered Heatpipes' },
        { realWorld: 'Speed-controlled radiator fan', concept: '4-Pin PWM Static-Pressure Fan' },
      ],
    },
    predictPrompt: {
      question:
        'You double your CPU core voltage during manual overclocking while leaving clock speed constant (`P ≈ C × V² × f`). How much hotter does dynamic switching power get?',
      options: ['2× hotter', '4× hotter (quadruples with V²!)', 'Only +10% hotter'],
      correctIndex: 1,
      reveal: 'Dynamic power scales linearly with frequency (f) but QUADRATICALLY with voltage (V²)! Lowering unnecessary voltage (undervolting) cuts heat dramatically.',
    },
    architectureProfile: {
      readLatency: 'Thermal τ: 2s (Air) · 30s+ (Liquid mass)',
      writeLatency: 'TjMax throttle response <1 ms',
      throughputCeiling: '100W (Stock) – 300W+ (240/360 AIO)',
      stateFootprint: 'Copper base + 4–7 × 6mm heatpipes',
      blastRadius: 'Dead AIO pump or dry paste pegs TjMax in <3s, cutting CPU clocks by 60%+.',
      scaleBenchmark: 'θ_ja ≈ 0.25–0.35 °C/W on dual towers',
    },
    glossary: {
      'TDP / PPT (Package Power)': 'Sustained thermal watts a cooling solution must remove at max continuous boost.',
      'TjMax (Thermal Junction Max)': 'Peak safe silicon temperature (~95–105°C) where hardware throttling immediately engages.',
      'TIM (Thermal Interface Material)': 'Paste or phase-change pad filling microscopic air gaps between the CPU IHS and cooler base.',
      'PWM (Pulse-Width Modulation)': '4-pin fan signaling pulsing 12V duty cycles at 25 kHz to control RPM without voltage droop.',
      'Thermal Resistance (θ)': 'Temperature rise in °C per watt of heat load; lower °C/W keeps silicon cooler under heavy loads.',
    },
    feynmanPrompt:
      'Explain why heatpipes outperform solid copper bars and why modern CPUs boost higher when given lower thermal resistance.',
    keyTakeaways: [
      'Thermal paste fills microscopic air gaps (air is an insulator) between the CPU IHS and the cooler coldplate.',
      'Heatpipes use sealed liquid-to-vapor phase transitions inside sintered copper wicks to move heat orders of magnitude faster than solid copper.',
      'Once silicon hits TjMax (~95–105°C), hardware thermal throttling cuts voltage and clock speed to prevent permanent damage.',
    ],
    hardwareAnatomy: {
      modelId: 'cooler',
      whereItLives:
        'Mounted directly atop the CPU socket via motherboard backplate screws, spanning vertically inside the chassis airflow path.',
      whyItMatters:
        'Modern CPUs boost clock speeds dynamically based on thermal headroom—better cooling directly unlocks sustained multi-core performance.',
      failureSymptoms: [
        'CPU hits 100°C within seconds of load and clocks drop below 1.5 GHz (dried thermal paste or failed AIO pump)',
        'Loud turbine fan noise at idle due to clogged dust fins or uncalibrated PWM fan curve',
        'Sudden emergency thermal shutdown during gaming or builds',
      ],
      subParts: [
        {
          id: 'cooler-coldplate',
          name: 'Copper Coldplate',
          role: 'Flat machined copper base that absorbs concentrated heat directly from the CPU IHS through thermal paste.',
          where: 'Bottom contact surface pressed tightly against the CPU lid.',
          significance: 'Copper’s ~400 W/m·K thermal conductivity pulls heat away from the hotspot rapidly.',
          specs: 'CNC Copper · ~400 W/m·K',
          colorHex: '#d97706',
        },
        {
          id: 'cooler-heatpipes',
          name: 'Phase-Change Heatpipes',
          role: 'Sealed vacuum copper tubes with working fluid that boils at the coldplate and condenses inside the cooling fins.',
          where: 'Curving through the coldplate base and threading upward through every aluminum fin.',
          significance: 'Transfers heat 10x–50x more effectively than solid metal rods of the same diameter.',
          specs: '6mm Sintered Cu · Phase-Change',
          colorHex: '#b45309',
        },
        {
          id: 'cooler-fins',
          name: 'Aluminum Fin Stack',
          role: 'Dozens of thin stamped metal plates creating enormous surface area for heat dissipation into air.',
          where: 'Suspended along the upper heatpipes in the chassis front-to-back airstream.',
          significance: 'Heat transfer scales with surface area; dense fins maximize dissipation in compact space.',
          specs: '40–55 Al Fins · High Surface Area',
          colorHex: '#9ca3af',
        },
        {
          id: 'cooler-fan',
          name: 'PWM Static-Pressure Fan',
          role: 'Forces cool intake air tightly across the dense fin stack; speed controlled dynamically by 4-pin PWM duty cycle.',
          where: 'Clipped onto the intake side of the fin tower, plugged into the motherboard CPU_FAN header.',
          significance: 'Static-pressure blades push air through tight fin impedance without stalling.',
          specs: '4-Pin PWM · 500–2000 RPM',
          colorHex: '#2563eb',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-cool-1',
        title: 'Observe Thermal Throttling Cliff',
        instruction: 'Increase CPU Power Load to 220W while using the "Stock Small Cooler" preset.',
        observation: 'Temperature hits TjMax (100°C) and CPU Boost Clock throttles down sharply to survive.',
      },
      {
        id: 'exp-hw-cool-2',
        title: 'Unlock Boost Headroom With Tower/Liquid Cooling',
        instruction: 'Switch to "Dual-Tower / 240mm AIO" at 220W load.',
        observation: 'Lower thermal resistance keeps temps below TjMax, restoring full 5.0+ GHz sustained boost.',
      },
      {
        id: 'exp-hw-cool-3',
        title: 'Inspect the 3D Heatpipes & Fin Stack',
        instruction: 'Toggle Explode View on the 3D Cooler model and select Phase-Change Heatpipes.',
        observation: 'See how heatpipes bridge the copper coldplate straight into the aluminum fin tower.',
      },
    ],
    sections: [
      {
        id: 'physics-of-cooling',
        title: 'How Heat Leaves Silicon',
        paragraphs: [
          'Every transistor switch charges and discharges tiny capacitances, converting electrical watts directly into heat (`P ≈ C × V² × f`). Because a modern CPU packs 150W–250W onto an area smaller than a postage stamp, heat flux density rivals a kitchen stove burner.',
          'Thermal Interface Material (paste or phase-change pads) fills microscopic valleys between the IHS and coldplate. From there, heatpipes boil tiny drops of purified water under partial vacuum, carrying vapor rapidly to the cool aluminum fins where a PWM fan sweeps the energy out the rear chassis exhaust.',
        ],
        callout: {
          kind: 'formula',
          title: 'Thermal Headroom Equation',
          body: 'T_junction = T_ambient + Power_Watts × θ_total (°C/W)   |   Lower θ unlocks higher Precision Boost / Thermal Velocity clocks',
        },
      },
      {
        id: 'air-vs-liquid-dynamics',
        title: 'Thermal Capacity, Transient Spikes & Acoustic Hysteresis',
        paragraphs: [
          'Air coolers have small thermal mass—when a compiler burst hits 200W, temperature jumps within 1–2 seconds—but have zero moving pump parts and last decades. Liquid AIOs carry water’s high specific heat capacity, absorbing 20–60 second burst loads gradually before reaching steady-state radiator saturation.',
          'Well-tuned controllers pair fan curves with step-down hysteresis (±3–5°C) and multi-second ramp delays so browser page loads do not cause distracting fan-speed surges.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Hysteresis-Smoothed PWM Fan Curve Logic',
        language: 'python',
        caption: 'Production fan controllers apply hysteresis (±3°C) so fans do not ramp loudly up and down on brief 1-second load spikes.',
        code: `def compute_pwm_duty(temp_c: float, prev_duty: int) -> int:
    # Linear ramp from 30% @ 40C to 100% @ 85C
    target = int(min(100, max(30, 30 + (temp_c - 40) * (70 / 45))))
    # Apply hysteresis band to avoid annoying acoustic oscillation
    if abs(target - prev_duty) < 5 and temp_c < 90:
        return prev_duty
    return target`,
      },
      {
        title: 'Monitor Linux Thermal Zones & CPU Throttling Events',
        language: 'bash',
        caption: 'Read per-package temperatures, fan RPMs, and kernel thermal throttle counters in real time.',
        code: `# Inspect lm-sensors temperatures, voltages, and 4-pin PWM fan speeds
sensors

# Check if any core experienced thermal throttling since boot
cat /sys/devices/system/cpu/cpu0/thermal_throttle/package_throttle_count`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Dual-Tower Air Cooler',
        pros: 'Zero pump failure risk, zero leak risk, lasts 10+ years, quiet at idle.',
        cons: 'Heavy weight hanging on motherboard; can overhang tall RGB RAM sticks.',
        bestFor: 'Reliable workstations, silent builds, long-lived servers.',
      },
      {
        approach: 'All-in-One (AIO) Liquid Cooler',
        pros: 'Higher thermal mass absorbs sudden burst loads; keeps CPU socket area clean.',
        cons: 'Pump noise/wear over 4–6 years; gradual coolant permeation.',
        bestFor: 'Compact ITX cases, 250W+ overclocked CPUs.',
      },
    ],
    productionCases: [
      {
        company: 'Apple / Steam Deck / Servers',
        system: 'Vapor Chamber Coldplates',
        detail: 'Flattens the heatpipe concept into a wide 2D copper vapor plate to spread heat evenly across thin laptops and 1U server chassis.',
      },
      {
        company: 'Hyperscale AI Clusters (NVIDIA GB200)',
        system: 'Direct-to-Chip Liquid Coldplates',
        detail: 'Air cooling cannot dissipate 1,000W+ per accelerator, forcing data centers to plumb chilled liquid loops straight onto silicon.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is thermal paste strictly required even when both CPU IHS and cooler base look mirror-smooth?',
        options: [
          'To glue the cooler permanently onto the CPU',
          'To displace microscopic trapped air pockets (a terrible heat conductor) between metal surfaces',
          'To conduct electricity to the fan',
          'To increase CPU clock multiplier',
        ],
        correctIndex: 1,
        explanation: 'Microscopic surface roughness traps air pockets; thermal paste fills them with thermally conductive material.',
      },
      {
        id: 'q2',
        prompt: 'How do copper heatpipes move heat much faster than solid copper bars?',
        options: [
          'They pump liquid using a noisy motor',
          'Internal working fluid vaporizes at the hot base and condenses at the cool fins via phase change',
          'They convert heat into wireless radio waves',
          'They run at 120V AC',
        ],
        correctIndex: 1,
        explanation: 'Latent heat of vaporization moves massive thermal energy rapidly from evaporator to condenser.',
      },
      {
        id: 'q3',
        prompt: 'What happens immediately when a CPU reaches TjMax (~100°C)?',
        options: [
          'It doubles clock speed to finish faster',
          'Thermal throttling drops voltage and frequency to cap heat output',
          'RAM capacity cuts in half',
          'NVMe SSD formats itself',
        ],
        correctIndex: 1,
        explanation: 'Dynamic throttling protects the silicon from thermal damage by reducing power draw.',
      },
    ],
  },
  {
    id: 'hw-03',
    slug: 'gpu-graphics-processing-unit',
    moduleId: 'hw-silicon',
    order: 3,
    title: 'GPU (Graphics Processing Unit)',
    subtitle: 'Thousands of parallel SIMD shader cores, ultra-wide GDDR/HBM memory buses, and PCIe x16 acceleration.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'gpu-parallel',
    tags: ['GPU', 'SIMD', 'VRAM', 'Tensor Cores', 'PCIe x16', 'Parallelism'],
    beginnerSummary:
      'While a CPU spends transistors to finish one complex task at a time blazingly fast, a GPU packs thousands of simple math cores and ultra-wide VRAM to crunch millions of pixels or AI numbers at once.',
    mentalModel:
      'If a CPU is 8 Formula-1 cars finishing sequential obstacle courses fast, a GPU is a fleet of 10,000 buses moving millions of pixels and matrix weights simultaneously.',
    everydayAnalogy: {
      title: 'Eight Ferraris vs. Ten Thousand City Buses Moving a Stadium Crowd',
      story:
        'If 1 person needs to cross town fast, take a Ferrari (CPU—lowest single-trip latency). If 200,000 fans need to reach a stadium at once (4K pixels or matrix weights), 10,000 buses (GPU) carry the entire crowd in two trips even though each bus drives at a modest speed.',
      mapping: [
        { realWorld: '8 low-latency Ferraris', concept: 'CPU High-Clock OoO Cores' },
        { realWorld: '10,000 synchronized buses', concept: 'GPU SIMT Warps / Streaming Multiprocessors' },
        { realWorld: '12-lane loading highway straight to the buses', concept: 'GDDR6X / HBM3e VRAM Bus (1+ TB/s)' },
        { realWorld: 'Single-lane bridge from city hall to bus depot', concept: 'PCIe Host-to-Device Bus (32–64 GB/s)' },
      ],
    },
    predictPrompt: {
      question:
        'You need to multiply 100 pairs of tiny 4-element vectors once per call. Should you send them over PCIe to a 16,000-core RTX GPU, or run them on your CPU?',
      options: [
        'Run on the CPU (~microseconds total)—PCIe copy + kernel launch overhead makes the GPU slower on tiny unbatched jobs!',
        'Always use the GPU because 16,000 cores beats 16 cores automatically',
        'Both finish in identical nanoseconds',
      ],
      correctIndex: 0,
      reveal: 'PCIe kernel launch + host-to-device copy incurs ~5–50 µs of fixed latency. Always batch work into large tensors before crossing PCIe!',
    },
    architectureProfile: {
      readLatency: '200–400 cycles (hidden via warp switching)',
      writeLatency: '~5–20 µs kernel launch + PCIe H2D copy',
      throughputCeiling: '10–1,000+ TFLOPS (FP32 / Tensor FP8)',
      stateFootprint: '8–80 GB GDDR6X / HBM3e · 500–4,800 GB/s',
      blastRadius: 'PCIe slot seated at x4/x1 or loose 12V-2x6 plug throttles bandwidth or crashes under load.',
      scaleBenchmark: 'H100 HBM3: 3.35 TB/s vs DDR5 ~96 GB/s',
    },
    glossary: {
      'SIMT (Single Instruction, Multiple Threads)': 'GPU execution model where a 32-thread warp executes the same instruction in lockstep.',
      'Streaming Multiprocessor (SM)': 'Cluster of CUDA/shader cores, warp schedulers, registers, and on-chip shared SRAM.',
      'GDDR6X / HBM3e VRAM': 'High-bandwidth graphics/AI memory wired over 256-bit to 5120-bit buses directly next to the GPU die.',
      'Tensor Core': 'Specialized matrix multiply-accumulate unit executing 4×4 or 16×16 tiles per cycle for AI training/inference.',
      'Warp Divergence': 'Performance loss when threads inside one 32-thread warp branch down different `if/else` paths.',
    },
    feynmanPrompt:
      'Explain how GPUs hide 400-cycle VRAM latency without giant L3 caches, and why PCIe bandwidth limits unbatched GPU calls.',
    keyTakeaways: [
      'GPUs dedicate silicon die area to thousands of lightweight ALUs (CUDA/Stream cores) instead of giant branch predictors and L3 caches.',
      'Wide memory buses (256-bit to 4096-bit HBM) deliver 500–3,000+ GB/s VRAM bandwidth—10x higher than system DDR5 RAM.',
      'PCIe transfer overhead means you batch massive workloads onto VRAM rather than ping-ponging small tensors over the PCIe bus.',
    ],
    hardwareAnatomy: {
      modelId: 'gpu',
      whereItLives:
        'Plugged horizontally into the motherboard’s primary CPU-direct PCIe x16 slot, anchored to the rear chassis brackets and powered via dedicated 8-pin/12VHPWR PSU cables.',
      whyItMatters:
        'Powers real-time 3D rendering, video encoding, and virtually all modern AI training & LLM inference via massive matrix parallelism.',
      failureSymptoms: [
        'Colorful visual artifacts or checkerboard glitches (degraded VRAM chips or overheating memory junctions)',
        'Black screen / fans 100% under load (loose 12V power connector or VRM failure)',
        'PCIe link dropping to x4/x1 speed due to dust or incomplete slot seating',
      ],
      subParts: [
        {
          id: 'gpu-die',
          name: 'GPU Silicon Die (SMs & Tensor Cores)',
          role: 'Contains thousands of SIMT/SIMD arithmetic cores, ray-tracing units, and matrix Tensor accelerators.',
          where: 'Center of the GPU PCB, making direct contact with the cooler’s vapor chamber/coldplate.',
          significance: 'Executes the exact same shader or neural-net operation across millions of data elements concurrently.',
          specs: '4,000–16,000+ Cores · FP16/FP8',
          colorHex: '#2563eb',
        },
        {
          id: 'gpu-vram',
          name: 'VRAM Modules (GDDR6X / HBM)',
          role: 'Ultra-high-bandwidth memory chips storing framebuffers, 3D textures, and AI model weights right next to the die.',
          where: 'Arranged in a tight U-ring around the GPU die on the card’s PCB.',
          significance: 'Feeds 1 TB/s+ of data so thousands of shader cores don’t starve waiting on slow system RAM.',
          specs: '8–80 GB · 256–5120 bit bus',
          colorHex: '#4b5563',
        },
        {
          id: 'gpu-vrm',
          name: 'GPU VRM Power Stages',
          role: 'Steps 12V PSU input down to ~0.9V–1.1V at 300A–500A of ultra-clean current for the GPU die.',
          where: 'Bank of MOSFETs, chokes, and solid capacitors along the right/left side of the GPU PCB.',
          significance: 'High-power GPUs pull 300W–600W; robust VRM phases prevent voltage droop and crashes.',
          specs: '12–24 Power Phases · 12V → 1.0V',
          colorHex: '#059669',
        },
        {
          id: 'gpu-pcie',
          name: 'PCIe x16 Edge Connector & PCB',
          role: 'Gold-plated 16-lane high-speed differential bus transferring commands, textures, and tensors from CPU/RAM.',
          where: 'Bottom edge of the GPU PCB, snapping into the motherboard’s reinforced PCIe x16 slot.',
          significance: 'PCIe 4.0/5.0 x16 provides 32–64 GB/s bidirectional host-to-device bandwidth.',
          specs: 'PCIe 4.0/5.0 x16 · 64 GB/s',
          colorHex: '#f59e0b',
        },
        {
          id: 'gpu-cooler',
          name: 'Shroud, Heatsink & Axial Fans',
          role: '2-to-3.5-slot fin array with heatpipes and axial fans dissipating 200W–450W directly inside the chassis.',
          where: 'Covers the entire top face of the GPU PCB.',
          significance: 'Must cool not only the GPU die, but also the hot VRAM and VRM MOSFETs via thermal pads.',
          specs: 'Dual/Triple Fan · Vapor Chamber',
          colorHex: '#3b82f6',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-gpu-1',
        title: 'Run a Parallel Workload (4K Pixels / Matrix)',
        instruction: 'Select "Matrix / Pixel Shading (Parallel)" and run the CPU vs. GPU race.',
        observation: 'GPU finishes massive uniform math orders of magnitude faster because 10,000+ cores work in lockstep.',
      },
      {
        id: 'exp-hw-gpu-2',
        title: 'Expose PCIe Transfer Tax on Tiny Batches',
        instruction: 'Switch to "Tiny Unbatched Jobs" (high PCIe copy overhead).',
        observation: 'CPU wins tiny tasks because copying data over PCIe takes longer than computing locally!',
      },
      {
        id: 'exp-hw-gpu-3',
        title: 'Explode the 3D GPU & Inspect VRAM Ring',
        instruction: 'Click "Explode View" on the 3D GPU and click the VRAM ring surrounding the GPU Die.',
        observation: 'Notice how VRAM sits millimeters from the die to support 256-bit+ ultra-wide PCB traces.',
      },
    ],
    sections: [
      {
        id: 'cpu-vs-gpu-silicon',
        title: 'Why GPUs Look Completely Different Inside',
        paragraphs: [
          'A CPU spends ~70% of its transistors on control logic, speculative branch predictors, and huge L1/L2/L3 caches to make one thread blazingly fast. A GPU flips that budget: tiny control units, minimal cache per core, and thousands of simple ALUs grouped into Streaming Multiprocessors (SMs) executing warps of 32 threads in lockstep (SIMT).',
          'Because GPUs hide memory latency by rapidly swapping between thousands of ready warps rather than caching everything, they pair with ultra-wide GDDR6X or stacked HBM3e VRAM delivering 1,000+ GB/s.',
        ],
        callout: {
          kind: 'insight',
          title: 'Zero-Cost Warp Context Switching',
          body: 'Unlike CPU threads that spend ~1,000+ cycles swapping OS contexts, GPU SMs keep thousands of warp register states live simultaneously—switching stalled warps in 1 clock cycle.',
        },
      },
      {
        id: 'pcie-vs-nvlink-bottlenecks',
        title: 'VRAM Coalescing, Tensor Cores & The PCIe Transfer Wall',
        paragraphs: [
          'Even PCIe 5.0 x16 moves at most ~64 GB/s—more than 50× slower than HBM3 VRAM inside an AI accelerator (~3,350 GB/s). High-performance graphics and ML pipelines fuse operations on-GPU so tensors never ping-pong across PCIe between layers.',
          'When adjacent threads in a warp read consecutive 32-bit addresses (`ptr[tid]`), the memory controller coalesces all 32 loads into a single 128-byte DRAM burst transaction instead of 32 separate stalls.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'CUDA Parallel Vector Add Kernel (1 Thread Per Element)',
        language: 'cpp',
        caption: 'Instead of looping sequentially, a GPU launches millions of lightweight threads indexed directly by block and thread ID.',
        code: `__global__ void vectorAdd(const float* A, const float* B, float* C, int N) {
    int idx = blockIdx.x * blockDim.x + threadIdx.x;
    if (idx < N) {
        C[idx] = A[idx] + B[idx]; // Executed across thousands of cores simultaneously
    }
}`,
      },
      {
        title: 'Inspect GPU Clocks, VRAM Bandwidth & PCIe Link Width',
        language: 'bash',
        caption: 'Verify your discrete GPU negotiated full PCIe Gen4/5 x16 lanes and check VRAM/SM utilization live.',
        code: `# Watch live GPU SM utilization, VRAM usage, power watts, and PCIe Gen/Link width
nvidia-smi -q -d POWER,CLOCK,PCIE

# Continuous 500ms telemetry dashboard
nvidia-smi dmon -s pucm -d 1`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Discrete PCIe GPU (GDDR6X)',
        pros: 'Upgradable, huge power/thermal headroom (300–450W), high memory capacity.',
        cons: 'Must copy data across PCIe bus from system RAM.',
        bestFor: '3D gaming, workstation rendering, local LLM fine-tuning.',
      },
      {
        approach: 'Unified Memory SoC / Integrated GPU',
        pros: 'Zero PCIe copy overhead—CPU and GPU share the exact same RAM pool.',
        cons: 'Lower peak bandwidth and thermal envelope than 450W discrete cards.',
        bestFor: 'Thin laptops, handhelds, unified-memory edge AI.',
      },
    ],
    productionCases: [
      {
        company: 'NVIDIA Hopper / Blackwell',
        system: 'HBM3e + NVLink Interconnects',
        detail: 'Uses stacked High-Bandwidth Memory right on the interposer for 4.8–8 TB/s bandwidth to feed Transformer Tensor Cores.',
      },
      {
        company: 'Unreal Engine / Real-Time Ray Tracing',
        system: 'BVH Traversal Hardware',
        detail: 'Dedicated RT cores accelerate bounding-volume hierarchy ray intersections alongside rasterized shaders.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is a GPU faster than a CPU at multiplying two 4096×4096 matrices?',
        options: [
          'GPU cores run at 20 GHz',
          'Thousands of parallel ALUs + Tensor cores + massive VRAM bandwidth process elements simultaneously',
          'GPUs skip floating point rounding',
          'GPUs store matrices inside the BIOS chip',
        ],
        correctIndex: 1,
        explanation: 'Massive parallelism and high memory bandwidth match uniform matrix/pixel workloads cleanly.',
      },
      {
        id: 'q2',
        prompt: 'Why are VRAM chips placed tightly around the GPU die on the card PCB?',
        options: [
          'To make the card look symmetrical',
          'Ultra-wide 256-bit to 512-bit traces require ultra-short matched lengths for multi-GHz signal integrity',
          'To keep the fans balanced',
          'To connect directly to SATA drives',
        ],
        correctIndex: 1,
        explanation: 'Wide high-frequency memory buses cannot travel long distances across a motherboard without severe signal degradation.',
      },
      {
        id: 'q3',
        prompt: 'When might a CPU actually beat a GPU on a tiny array operation?',
        options: [
          'When copying data over the PCIe bus costs more latency than the computation itself',
          'When the monitor is 144Hz',
          'Whenever the PSU is modular',
          'Never—GPUs are faster at everything',
        ],
        correctIndex: 0,
        explanation: 'Host-to-device PCIe transfers carry microsecond latency overhead that dwarfs small tasks.',
      },
    ],
  },
];
