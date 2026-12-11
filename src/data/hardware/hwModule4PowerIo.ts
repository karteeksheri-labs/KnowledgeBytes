import type { ConceptLesson } from '@/types/course';

export const hwModule4Lessons: ConceptLesson[] = [
  {
    id: 'hw-10',
    slug: 'psu-power-supply-unit',
    moduleId: 'hw-power',
    order: 10,
    title: 'PSU (Power Supply Unit)',
    subtitle: 'AC-to-DC rectification, +12V/+5V/+3.3V rails, 80-Plus efficiency curves, and protecting silicon from dirty power.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'psu-rails',
    tags: ['PSU', '12V Rail', '80-Plus', 'OCP/OVP', 'ATX 3.0', 'Ripple'],
    beginnerSummary:
      'The Power Supply Unit converts noisy AC wall electricity into rock-steady +12V, +5V, and +3.3V DC rails while blocking electrical surges and absorbing sudden millisecond GPU power spikes.',
    mentalModel:
      'A PSU is the electrical guardian of your PC: it rectifies noisy 110–240V AC wall power into surgical, low-ripple +12V, +5V, and +3.3V DC rails while absorbing sudden GPU microsecond power spikes.',
    everydayAnalogy: {
      title: 'A Water Filtration & Pressure-Regulated Pump House Protecting Precision Lab Pipes',
      story:
        'City wall electricity arrives like surging ocean waves (120V/240V AC). A PSU buffers water inside high-pressure tanks (400V bulk capacitors), steps it through precision valves (LLC switching transformer + DC-DC regulators), and keeps safety pressure-relief valves (OCP/OVP) ready so a sudden GPU surge never floods delicate silicon chips.',
      mapping: [
        { realWorld: 'Surge-holding reservoir tank bridging waves', concept: '400V Primary Bulk Capacitors (16ms Hold-Up)' },
        { realWorld: 'Step-down high-speed pressure transformer', concept: 'LLC Resonant Switching Transformer' },
        { realWorld: 'Separate clean pressure lines for each floor', concept: '+12V / +5V / +3.3V DC-DC Rails' },
        { realWorld: 'Automatic shutoff valve if pipes over-pressurize', concept: 'OCP / OVP / SCP Protection Suite' },
      ],
    },
    predictPrompt: {
      question:
        'An 80-Plus Gold PSU runs at ~90% efficiency under a 450W DC PC load. Roughly how much wattage does it pull from the wall socket, and where do the extra watts go?',
      options: [
        '405W pulled from wall',
        '500W pulled from wall (450W ÷ 0.90 = 500W), turning the extra 50W directly into PSU heat!',
        '450W pulled from wall with zero loss',
      ],
      correctIndex: 1,
      reveal: 'Efficiency = DC Out / AC In, so 450W ÷ 0.90 = 500W drawn at the wall; 50W dissipates as heat inside the PSU!',
    },
    architectureProfile: {
      readLatency: '≥16 ms brownout hold-up time (ATX spec)',
      writeLatency: '100 µs GPU 200% excursion tolerance (ATX 3.1)',
      throughputCeiling: '550W – 1600W continuous (+12V >90%)',
      stateFootprint: '88%–94% efficiency @ 40%–60% load',
      blastRadius: 'Mixing modular cables from another PSU model sends +12V into GND/5V and destroys hardware instantly.',
      scaleBenchmark: 'Ripple < 20–30 mV vs 120 mV ATX limit',
    },
    glossary: {
      '80-Plus Efficiency': 'Certification grading AC-to-DC efficiency across 20%, 50%, and 100% load (Bronze → Gold → Titanium).',
      'Transient Power Excursion': 'Brief 100µs–1ms GPU load spike jumping up to 2× rated TDP.',
      'ATX 3.1 / 12V-2x6': 'Updated standard featuring shorter sense pins so loose GPU power plugs cannot pull 600W unsafely.',
      'Hold-Up Time': 'Duration DC rails stay within spec during a brief AC brownout, powered by primary bulk capacitors.',
      'Voltage Ripple': 'Tiny leftover high-frequency AC oscillation riding atop a DC rail; lower mV improves overclock stability.',
    },
    feynmanPrompt:
      'Explain why PSUs hit highest efficiency near 50% load, why ATX 3.0/3.1 added 200% excursion handling, and why modular cables are never interchangeable.',
    keyTakeaways: [
      'Over 90% of a modern PC’s wattage (CPU VRMs + GPU VRMs + fans + motors) draws from the +12V rail.',
      'PSUs hit peak efficiency (87%–94%) around 40%–60% load—sizing a 1000W PSU for a 500W load runs cooler and quieter.',
      'Never mix modular PSU cables between different brands/models: pinouts at the PSU side are NOT standardized and can fry drives instantly!',
    ],
    hardwareAnatomy: {
      modelId: 'psu',
      whereItLives:
        'Bolted into the bottom rear basement shroud of the chassis, drawing cool outside air (or exhausting warm air) through its rear honeycomb grille.',
      whyItMatters:
        'A cheap PSU with high voltage ripple or missing Over-Current Protection (OCP) can slowly degrade VRMs or destroy an entire $3,000 build during a power surge.',
      failureSymptoms: [
        'Instant full-system power-off during GPU game launches (OCP tripping on transient power spikes)',
        'High-pitched coil whine or burning capacitor smell',
        'System refuses to power on (`PS_ON` shorted test fails / blown primary fuse)',
      ],
      subParts: [
        {
          id: 'psu-caps',
          name: 'Primary Bulk Capacitors (400V DC)',
          role: 'Stores high-voltage rectified DC energy to bridge AC zero-crossings and provide 16ms+ hold-up time during brownouts.',
          where: 'Large cylindrical cans near the AC inlet inside the PSU.',
          significance: 'High-temp 105°C Japanese electrolytic capacitors dramatically outlast cheap 85°C caps.',
          specs: '400–450V · 105°C Rated',
          colorHex: '#2563eb',
        },
        {
          id: 'psu-transformer',
          name: 'High-Frequency Switching Transformer',
          role: 'Steps ~400V DC chopped at 100+ kHz cleanly down to isolated +12V DC across galvanic safety barriers.',
          where: 'Center of the PSU mainboard.',
          significance: 'High-frequency switching shrinks transformer size by 10x compared to heavy 60Hz wall transformers.',
          specs: 'LLC Resonant · Galvanic Isolation',
          colorHex: '#f59e0b',
        },
        {
          id: 'psu-rails',
          name: 'DC-DC +12V / +5V / +3.3V Regulator Board',
          role: 'Derives ultra-tight +5V (USB/logic) and +3.3V (M.2/PCIe) rails cleanly from the main +12V output.',
          where: 'Vertical daughterboard adjacent to the output side.',
          significance: 'Tight voltage regulation (<±2%) and low ripple (<20mV) keep overclocked CPUs and GPUs rock-stable.',
          specs: '+12V (90%+ Load) · <20mV Ripple',
          colorHex: '#059669',
        },
        {
          id: 'psu-modular',
          name: 'Modular Output Backplane',
          role: 'Keyed sockets for ATX 24-pin, CPU EPS, PCIe/12V-2x6 GPU, and SATA cables so unused wires stay out of the case.',
          where: 'Front face inside the PSU shroud.',
          significance: 'Improves chassis airflow; remember PSU-side pinouts vary wildly between manufacturers!',
          specs: 'ATX 3.0 / 3.1 · 12V-2x6 Ready',
          colorHex: '#374151',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-psu-1',
        title: 'Find the 50% Efficiency Sweet Spot',
        instruction: 'Set System Load to 450W and compare a 500W PSU vs. an 850W PSU.',
        observation: 'At ~53% load, the 850W PSU sits right on its peak efficiency plateau, wasting fewer watts as heat.',
      },
      {
        id: 'exp-hw-psu-2',
        title: 'Trigger Transient GPU Spike OCP Trip',
        instruction: 'Enable "2x GPU Transient Spike (ATX 2.x vs 3.0)" on an undersized 550W PSU.',
        observation: 'A 400W GPU spiking 800W for 100µs trips legacy OCP, whereas ATX 3.0 handles 200% excursions cleanly!',
      },
      {
        id: 'exp-hw-psu-3',
        title: 'Explode the 3D PSU Internals',
        instruction: 'Click Explode View on the 3D PSU and inspect the Primary Bulk Capacitors & Switching Transformer.',
        observation: 'Trace power from high-voltage bulk caps → switching transformer → DC-DC rails → modular backplane.',
      },
    ],
    sections: [
      {
        id: 'atx3-and-protections',
        title: 'Why ATX 3.0/3.1 & Hardware Protections Matter',
        paragraphs: [
          'Modern GPUs switch from 30W idle to 450W load within microseconds—creating brief 100µs "transient excursions" up to 2× rated TDP. ATX 3.0/3.1 certified PSUs guarantee surviving 200% rated power spikes for 100µs without tripping Over-Current Protection.',
          'Always verify a PSU implements the full safety suite: OCP (Over-Current), OVP (Over-Voltage), UVP (Under-Voltage), SCP (Short-Circuit), and OTP (Over-Temperature).',
        ],
        callout: {
          kind: 'warning',
          title: 'Never Mix Modular PSU Cables',
          body: 'Only the motherboard/GPU end of a cable is standardized by ATX! The PSU-side connector pinout is proprietary per model—reusing an old cable can put +12V onto a ground pin and kill SSDs immediately.',
        },
      },
      {
        id: 'psu-efficiency-ripple',
        title: 'Efficiency Curves, Power Factor Correction & ATX 3.1 12V-2x6',
        paragraphs: [
          'Every PSU burns a fixed baseline overhead for controllers and switching losses at tiny loads (<10%) and encounters higher copper `I²R` losses near 100% load—producing a sweet-spot plateau between 40% and 60% capacity where fans spin silently.',
          'ATX 3.1 refined the high-power GPU connector into `12V-2x6` with recessed sense pins and longer power terminals so an incompletely seated plug immediately drops allowed power from 600W instead of overheating contacts.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'PSU Wall Draw, Heat Loss & 12V Amperage Calculator',
        language: 'typescript',
        caption: 'Size PSU wattage around the 50% efficiency sweet spot and verify single-rail +12V amperage.',
        code: `export function sizePsu(dcLoadWatts: number, efficiency = 0.90) {
  const wallDrawWatts = dcLoadWatts / efficiency;
  const psuHeatWatts = wallDrawWatts - dcLoadWatts;
  const recommendedWattage = Math.ceil((dcLoadWatts * 1.8) / 50) * 50; // ~55% load sweet spot
  return { wallDrawWatts: +wallDrawWatts.toFixed(1), psuHeatWatts: +psuHeatWatts.toFixed(1), recommendedWattage };
}`,
      },
      {
        title: 'Verify Real-Time Motherboard Voltage Rails & AC Telemetry',
        language: 'bash',
        caption: 'Monitor ACPI power draw, battery/UPS status, and hardware voltage sensor tolerances on Linux.',
        code: `# Inspect +12V, +5V, +3.3V, and Vcore sensor readings vs ATX ±5% tolerance
sensors | grep -E "in0|in1|\\+3\\.3|\\+5V|\\+12V"

# Query connected USB/serial UPS load & hold-up runtime (NUT upsc)
upsc myups@localhost | grep -E "ups\\.load|battery\\.runtime|input\\.voltage"`,
      },
    ],
    tradeOffs: [
      {
        approach: '80-Plus Gold / Platinum (ATX 3.1)',
        pros: 'High efficiency (~90–92%), tight ripple control, handles 2x GPU spikes, 10-year warranties.',
        cons: 'Higher upfront cost than budget Bronze units.',
        bestFor: 'Any serious workstation, gaming rig, or 24/7 home server.',
      },
      {
        approach: 'Budget Non-Modular Bronze',
        pros: 'Low initial price.',
        cons: 'Messy extra cables restrict airflow; weaker ripple/hold-up caps.',
        bestFor: 'Low-wattage (<250W) office PCs without discrete GPUs.',
      },
    ],
    productionCases: [
      {
        company: 'Open Compute Project (OCP) 48V Racks',
        system: '48V Rack Busbars',
        detail: 'Data centers distribute 48V DC instead of 12V along server racks because `P = I²R` cuts copper busbar resistive losses by 16x!',
      },
      {
        company: 'Redundant 1+1 Server PSUs',
        system: 'Hot-Swap Dual Feeds',
        detail: 'Enterprise servers run two hot-swappable PSUs plugged into separate UPS/utility circuits so one PSU failure causes zero downtime.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Which DC rail supplies ~90%+ of a modern desktop PC’s total wattage?',
        options: ['+3.3V Rail', '+5V Rail', '+12V Rail', '-12V Rail'],
        correctIndex: 2,
        explanation: 'CPU VRMs, GPU VRMs, cooling fans, and drive motors all run off the +12V rail.',
      },
      {
        id: 'q2',
        prompt: 'Why is reusing modular cables from an old PSU on a new PSU dangerous?',
        options: [
          'Old cables have higher resistance',
          'PSU-side pinouts are not standardized across brands/models and can send +12V straight into ground/5V pins',
          'Modular cables expire after 2 years',
          'It lowers monitor refresh rate',
        ],
        correctIndex: 1,
        explanation: 'Swapping modular cables frequently fries SSDs and motherboards instantly due to mismatched PSU-side pinouts.',
      },
      {
        id: 'q3',
        prompt: 'Roughly where on its load curve does a PSU achieve peak efficiency and quietest operation?',
        options: ['5% load', '40%–60% load', '99% load', '0% standby'],
        correctIndex: 1,
        explanation: 'Most switching PSUs peak in efficiency around half load.',
      },
    ],
  },
  {
    id: 'hw-11',
    slug: 'pc-chassis-airflow-form-factors',
    moduleId: 'hw-power',
    order: 11,
    title: 'PC Chassis, Airflow & Form Factors',
    subtitle: 'Positive vs. negative air pressure, front-to-back thermal paths, dust filtration, and ATX/ITX compatibility.',
    difficulty: 'Foundational',
    estimatedMinutes: 8,
    simulatorId: 'chassis-airflow',
    tags: ['Chassis', 'Airflow', 'Positive Pressure', 'ATX', 'Dust Filter', 'Standoffs'],
    beginnerSummary:
      'A PC case channels cool filtered room air across your GPU and CPU heatsinks and exhausts hot air cleanly out the back—while mounting the motherboard safely on brass standoffs.',
    mentalModel:
      'A PC case is not an inert box—it is a wind tunnel directing cool room air across hot fins and exhausting heated air before it recirculates, while grounding the motherboard safely on standoffs.',
    everydayAnalogy: {
      title: 'An Inflation-Pressurized Cleanroom Tent With Filtered Front Fans',
      story:
        'If exhaust fans suck harder than filtered intake fans (Negative Pressure), dusty air creeps in through every unfiltered gap around PCIe brackets and panel seams. Pushing slightly MORE air in through filtered front mesh fans (Positive Pressure) gently pushes air outward through cracks—blocking dust while sweeping heat smoothly front-to-back!',
      mapping: [
        { realWorld: 'Over-pressurized cleanroom pushing dust out seams', concept: 'Positive Air Pressure (Intake CFM > Exhaust)' },
        { realWorld: 'Open screen window vs. sealed glass door', concept: 'Perforated Mesh vs. Solid Glass Front' },
        { realWorld: 'Separate basement room for boiler pipes', concept: 'Dual-Chamber PSU Shroud' },
        { realWorld: 'Insulating stilts keeping floor dry', concept: '6.5 mm Brass Motherboard Standoffs' },
      ],
    },
    predictPrompt: {
      question:
        'A builder installs 3 front intake fans behind a solid tempered-glass panel with narrow 1cm side slits, plus 3 aggressive top/rear exhaust fans. Inside runs hot AND coats with dust in weeks. Why?',
      options: [
        'Hot air refuses to rise inside glass cases',
        'Solid glass starves the intake fans (creating strong Negative Pressure), pulling dusty unfiltered air straight through rear chassis gaps while starving GPU airflow!',
        'Tempered glass absorbs heat and radiates it back onto RAM',
      ],
      correctIndex: 1,
      reveal: 'High intake impedance drops effective intake CFM below exhaust CFM, creating negative pressure dust suction and stagnant hot-air pockets!',
    },
    architectureProfile: {
      readLatency: 'Thermal equilibrium ~5–10 min steady load',
      writeLatency: 'Fan-curve delta response ~1–3s',
      throughputCeiling: '80–200+ CFM unobstructed mesh flow',
      stateFootprint: 'ATX / mATX / Mini-ITX · PSU basement chamber',
      blastRadius: 'Misplaced brass standoff shorts rear PCB power planes instantly, preventing boot or frying traces.',
      scaleBenchmark: 'Open mesh cuts GPU/CPU temps 10–18°C vs glass',
    },
    glossary: {
      'Positive Pressure': 'Filtered intake CFM slightly exceeding exhaust CFM so unsealed chassis gaps exhaust air outward instead of sucking dust inward.',
      'Static Pressure vs Airflow': 'Static-pressure fans push air through tight radiator/dust-filter resistance; airflow fans maximize open-space CFM.',
      'CFM (Cubic Feet per Minute)': 'Volumetric air moved per minute; real system CFM drops sharply behind tight filters or glass panels.',
      'Brass Standoffs': 'Threaded 6.5mm spacers mounting the motherboard securely off the steel tray and tying ground planes.',
      'ATX / mATX / Mini-ITX': 'Standardized motherboard footprint sizes sharing aligned I/O shield and PCIe spacing specs.',
    },
    feynmanPrompt:
      'Contrast Positive vs Negative chassis air pressure and explain why fan CFM ratings on boxes do not reflect airflow behind restrictive panels.',
    keyTakeaways: [
      'Positive Pressure (more filtered intake CFM than exhaust CFM) pushes excess air out through unfiltered cracks, keeping dust out!',
      'Negative Pressure pulls air in through every unsealed seam/PCIe slot, coating internal heatsinks in dust rapidly.',
      'Motherboard brass standoffs MUST align strictly with motherboard mounting holes—an extra misaligned standoff shorts the back of the PCB!',
    ],
    hardwareAnatomy: {
      modelId: 'chassis',
      whereItLives:
        'The structural steel/aluminum enclosure housing every internal component, grounding them to earth via PSU screws and organizing airflow.',
      whyItMatters:
        'Restrictive solid-glass front panels starve intake fans, raising CPU/GPU temperatures by 10–20°C and forcing fans to scream.',
      failureSymptoms: [
        'GPU & CPU 15°C hotter with side panel on vs. off (airflow-starved solid front panel)',
        'Thick dust blankets coating motherboard within 2 months (negative pressure + missing intake filters)',
        'PC instantly trips short-circuit protection (missing or misplaced motherboard standoff under PCB)',
      ],
      subParts: [
        {
          id: 'case-intake',
          name: 'Front Mesh Intake & Dust Filter',
          role: 'Perforated front bezel + fine nylon mesh letting cool ambient air enter smoothly while trapping dust/pet hair.',
          where: 'Front face of the chassis in front of 2–3 intake fans.',
          significance: 'Open mesh lowers static pressure resistance dramatically compared to closed glass panels.',
          specs: '50%+ Open Mesh · Nylon Filter',
          colorHex: '#2563eb',
        },
        {
          id: 'case-exhaust',
          name: 'Rear & Top Exhaust Fans',
          role: 'Expels heated air rising off the CPU cooler and GPU heatsink out the back/top before thermal recirculation occurs.',
          where: 'Upper rear wall and top mesh panel.',
          significance: 'Balanced exhaust prevents pockets of stagnant hot air around VRM heatsinks.',
          specs: '120mm / 140mm Exhaust',
          colorHex: '#ef4444',
        },
        {
          id: 'case-shroud',
          name: 'PSU Basement Shroud',
          role: 'Separates PSU, 3.5-inch HDDs, and excess cable bundles into an isolated lower thermal chamber.',
          where: 'Bottom compartment of modern ATX mid-towers.',
          significance: 'Keeps PSU heat isolated and leaves the main chamber unobstructed for GPU intake airflow.',
          specs: 'Dual-Chamber Isolation',
          colorHex: '#111827',
        },
        {
          id: 'case-standoffs',
          name: 'Motherboard Tray & Brass Standoffs',
          role: 'Threaded brass pillars elevating the motherboard 6.5mm off the steel tray and providing chassis earth grounding.',
          where: 'Vertical structural spine with cable-routing grommets.',
          significance: 'Prevents solder joints on the back of the motherboard from shorting against bare metal.',
          specs: 'ATX / mATX / ITX Hole Grid',
          colorHex: '#374151',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-case-1',
        title: 'Create Positive Pressure Dust Protection',
        instruction: 'Configure 3× Front Intake Fans and 1× Rear Exhaust Fan with Mesh Front ON.',
        observation: 'Net positive airflow pushes filtered air gently outward through seams—minimizing dust buildup!',
      },
      {
        id: 'exp-hw-case-2',
        title: 'Expose Solid-Glass Front Starvation',
        instruction: 'Toggle Front Panel from "Perforated Mesh" to "Sealed Glass" under full load.',
        observation: 'Intake CFM collapses, internal ambient temp rises, and component temperatures climb sharply.',
      },
      {
        id: 'exp-hw-case-3',
        title: 'Explode the 3D Chassis Wind Tunnel',
        instruction: 'Click Explode View on the 3D Chassis and inspect Front Intake, Rear Exhaust, and PSU Shroud.',
        observation: 'See how front-to-back airflow sweeps cleanly over the motherboard zone above the PSU chamber.',
      },
    ],
    sections: [
      {
        id: 'airflow-rules',
        title: 'Designing Clean Front-to-Back Airflow',
        paragraphs: [
          'Hot air naturally rises slightly, but inside a PC even slow 600 RPM fans completely overpower natural convection. What matters most is a continuous, unobstructed path: filtered cool air entering the front/bottom, passing straight across the GPU and CPU tower, and exiting cleanly out the rear/top.',
        ],
        callout: {
          kind: 'warning',
          title: 'Never Mix Top-Front Intake With Top-Rear Exhaust Side-by-Side',
          body: 'Placing a top exhaust fan *in front* of an air CPU tower sucks cool front-intake air straight out the roof before it ever reaches the CPU cooler fins!',
        },
      },
      {
        id: 'clearance-and-standoffs',
        title: 'Clearance Budgets, Standoff Safety & Acoustic Fan Scaling',
        paragraphs: [
          'Fan noise scales roughly with the 5th power of tip speed: swapping two small noisy 80mm high-RPM fans for two large 140mm fans moving the same CFM at 900 RPM cuts perceived noise dramatically.',
          'Before ordering parts, always cross-check four physical clearances: GPU length (against front radiator thickness), CPU air-tower height (vs. side panel), PSU length (vs. HDD cage), and radiator top RAM height.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Chassis Net Pressure & Effective CFM Model',
        language: 'typescript',
        caption: 'Estimate net positive/negative chassis pressure after applying mesh vs. sealed-glass intake impedance.',
        code: `export function evaluateAirflow(
  intakeFans: number,
  exhaustFans: number,
  cfmPerFan: number,
  frontPanel: 'mesh' | 'glass'
) {
  const impedanceFactor = frontPanel === 'mesh' ? 0.82 : 0.35;
  const effectiveIntake = intakeFans * cfmPerFan * impedanceFactor;
  const effectiveExhaust = exhaustFans * cfmPerFan * 0.9;
  const pressure = effectiveIntake >= effectiveExhaust ? 'Positive (Dust-Resistant)' : 'Negative (Dust-Prone)';
  return { effectiveIntake: +effectiveIntake.toFixed(1), effectiveExhaust: +effectiveExhaust.toFixed(1), pressure };
}`,
      },
      {
        title: 'Inspect Chassis Cooling Devices & PWM Controls on Linux',
        language: 'bash',
        caption: 'List detected hwmon PWM channels and verify chassis cooling states via sysfs.',
        code: `# List all cooling devices (fans, thermal zones, processor throttle states)
grep . /sys/class/thermal/cooling_device*/type /sys/class/thermal/cooling_device*/cur_state

# Inspect fan RPM and PWM duty cycle values across hwmon sensors
grep -H "" /sys/class/hwmon/hwmon*/fan*_input 2>/dev/null`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Airflow Mesh Mid-Tower (ATX)',
        pros: 'Lowest component temps, easiest cable management, fits 360mm radiators & huge GPUs.',
        cons: 'Larger desk footprint.',
        bestFor: 'High-wattage gaming PCs and quiet workstations.',
      },
      {
        approach: 'Sub-15L SFF / Mini-ITX Sandwich Case',
        pros: 'Ultra-portable footprint, clean minimalist desk aesthetic.',
        cons: 'Tight GPU/cooler clearance, requires riser cables and careful thermal planning.',
        bestFor: 'Travel rigs and space-constrained setups.',
      },
    ],
    productionCases: [
      {
        company: 'Rackmount Servers (1U / 2U)',
        system: 'Hot-Aisle / Cold-Aisle Containment',
        detail: 'Servers run ultra-high-static-pressure 15,000 RPM fans straight front-to-back so cold aisles never mix with hot exhaust aisles.',
      },
      {
        company: 'Fractal Torrent / Meshify',
        system: 'Unrestricted 180mm Front Intake',
        detail: 'Uses massive low-RPM fans behind open mesh grilles to achieve high CFM at whisper-quiet acoustic levels.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why is slight Positive Air Pressure (Intake CFM > Exhaust CFM) preferred in filtered PC cases?',
        options: [
          'It increases CPU clock speed by 50%',
          'Filtered intake air pushes gently outward through unsealed cracks instead of sucking dusty unfiltered air inward',
          'It makes RGB LEDs brighter',
          'It eliminates the need for a PSU fan',
        ],
        correctIndex: 1,
        explanation: 'Positive pressure ensures incoming air passes through front dust filters rather than unfiltered case gaps.',
      },
      {
        id: 'q2',
        prompt: 'What happens if an extra brass standoff is left installed behind a motherboard where there is no mounting hole?',
        options: [
          'Better grounding',
          'It can short-circuit exposed rear PCB traces and prevent the PC from powering on',
          'Faster PCIe speeds',
          'Lower RAM latency',
        ],
        correctIndex: 1,
        explanation: 'Always match standoffs 1:1 with the motherboard’s mounting holes to avoid electrical shorts.',
      },
      {
        id: 'q3',
        prompt: 'Why do solid glass front panels with tiny side vents hurt GPU and CPU temperatures?',
        options: [
          'Glass reflects Wi-Fi',
          'High intake impedance starves fans of cool air, causing hot air recirculation inside the case',
          'Glass melts at 60°C',
          'ATX standards forbid glass',
        ],
        correctIndex: 1,
        explanation: 'Restricting intake airflow forces fans to spin much faster while moving far less cool air.',
      },
    ],
  },
  {
    id: 'hw-12',
    slug: 'display-monitor-external-io',
    moduleId: 'hw-power',
    order: 12,
    title: 'Display Pipeline & External I/O (DP / HDMI / USB4)',
    subtitle: 'Pixel bandwidth budgets, TCON scanout, Variable Refresh Rate (VRR), and DisplayPort/USB4 tunneling.',
    difficulty: 'Intermediate',
    estimatedMinutes: 10,
    simulatorId: 'display-io',
    tags: ['DisplayPort', 'HDMI 2.1', 'USB4', 'VRR', 'Refresh Rate', 'DSC'],
    beginnerSummary:
      'Every frame your GPU paints streams pixel-by-pixel down a cable to your monitor’s controller; high 4K refresh rates exceed older cables unless you use DisplayPort 1.4+DSC, HDMI 2.1, or DisplayPort 2.1.',
    mentalModel:
      'Every frame your GPU renders must serialize across a cable at tens of gigabits per second (`Width × Height × ColorBits × Hz`), decoded by the monitor’s TCON chip to drive millions of RGB subpixels line by line.',
    everydayAnalogy: {
      title: 'Streaming HD Video Through a Straw vs. a Firehose + Smart Zip Compression',
      story:
        'Sending 4K 144Hz 10-bit RGB means painting ~1.2 billion glowing pixels every single second—requiring nearly 40 Gbps of hose capacity. Trying to squeeze that through an older HDMI 2.0 straw (14.4 Gbps usable) forces the GPU to blur colors (`4:2:0`) or drop speed to 60Hz—unless DSC 3:1 compression or an HDMI 2.1 / DP 2.1 firehose opens up.',
      mapping: [
        { realWorld: 'Painting 1.2 billion subpixels per second', concept: 'Pixel Clock & Link Data Rate (Gbps)' },
        { realWorld: 'Blurring every second color pixel to squeeze in', concept: '4:2:0 Chroma Subsampling (Blurry Text)' },
        { realWorld: 'Lossless real-time zip shrinking stream 3×', concept: 'DSC 1.2 (Display Stream Compression)' },
        { realWorld: 'Monitor waiting smoothly until painter finishes', concept: 'Variable Refresh Rate (VRR)' },
      ],
    },
    predictPrompt: {
      question:
        'A gamer plugs their brand-new 4K 144Hz monitor into a 4K-capable RTX GPU—but gets 45 FPS in games and discovers the cable goes into the MOTHERBOARD’s rear HDMI port. What happened?',
      options: [
        'Motherboard HDMI limits all games to 45 FPS',
        'Games either ran on weak integrated CPU graphics OR copied rendered GPU frames back across PCIe to the motherboard output!',
        'The monitor switched to 8K resolution',
      ],
      correctIndex: 1,
      reveal: 'Always plug monitors straight into the discrete GPU’s rear DisplayPort/HDMI ports—motherboard ports belong to integrated graphics!',
    },
    architectureProfile: {
      readLatency: '0.03 ms (OLED GtG) · 1–4 ms (IPS GtG)',
      writeLatency: 'Cable scanout latency = 1 / RefreshHz (6.9ms @ 144Hz)',
      throughputCeiling: '42 Gbps (HDMI 2.1) · 77.4 Gbps (DP 2.1 UHBR20)',
      stateFootprint: 'Up to 3840×2160 × 240Hz via DSC 1.2',
      blastRadius: 'Using an older HDMI 2.0 cable forces 4:2:0 blurry text; wrong port bypasses discrete GPU output.',
      scaleBenchmark: '4K@144Hz 10b = 35.83 Gbps active (~39.8 Gbps blanked)',
    },
    glossary: {
      'TCON (Timing Controller)': 'Monitor PCB translating incoming DisplayPort/HDMI streams into synchronized row/column voltage scans.',
      'Chroma Subsampling (4:4:4 vs 4:2:0)': 'Compressing color resolution relative to brightness; 4:2:0 causes colored text fringing on desktop monitors.',
      'DSC (Display Stream Compression)': 'VESA visually lossless ~3:1 low-latency codec unlocking 4K 144–240Hz over single DP 1.4/HDMI 2.1 links.',
      'VRR (FreeSync / G-Sync)': 'Variable Refresh Rate dynamically stretching monitor vertical blanking so each refresh syncs to GPU frame finish.',
      'CVT-RBv2 Blanking': 'Reduced horizontal/vertical sync margins (~11% overhead) separating active pixel lines in digital links.',
    },
    feynmanPrompt:
      'Calculate active pixel rate for 4K 144Hz 10-bit RGB, explain why blanking increases link rate, and contrast V-Sync stutter against VRR.',
    keyTakeaways: [
      'Uncompressed 4K @ 144Hz @ 10-bit RGB carries 35.83 Gbps of active pixel data (~39.8 Gbps total with CVT-RBv2 blanking)—exceeding HDMI 2.0 (14.4 Gbps data) and DP 1.4 HBR3 (25.92 Gbps data), requiring HDMI 2.1, DP 2.1, or visually lossless DSC 3:1 compression.',
      'Variable Refresh Rate (FreeSync / G-Sync) lets the monitor wait dynamically for the GPU to finish each frame, eliminating tearing and judder.',
      'USB4 / Thunderbolt 4 tunnels PCIe, DisplayPort video, and up to 240W USB-PD power simultaneously over a single reversible Type-C cable.',
    ],
    hardwareAnatomy: {
      modelId: 'display-io',
      whereItLives:
        'External monitor connected to the GPU’s rear DisplayPort/HDMI outputs (or motherboard USB4/Thunderbolt Type-C port via DP Alt-Mode).',
      whyItMatters:
        'The display + I/O link is your perceptual bottleneck: plugging a 240Hz monitor into an older HDMI 2.0 cable or wrong port silently caps you at 60–120Hz or drops color fidelity to 4:2:0 chroma subsampling.',
      failureSymptoms: [
        '4K monitor stuck at 60Hz or washed-out blurry text (HDMI 2.0 cable forcing 4:2:0 chroma subsampling)',
        'Brief 1-second black flickers at 144Hz+ (low-grade uncertified cable failing high-bitrate DP HBR3 training)',
        'Plugged monitor into motherboard HDMI instead of GPU HDMI—accidentally running games on slow integrated CPU graphics!',
      ],
      subParts: [
        {
          id: 'disp-panel',
          name: 'LCD / OLED RGB Subpixel Matrix',
          role: 'Millions of individually addressable Red/Green/Blue subpixels (OLED self-emissive or IPS/VA liquid crystal shutters).',
          where: 'Front active optical layer of the monitor.',
          significance: 'Pixel response time (0.03ms OLED vs. 4ms IPS) determines motion clarity at high refresh rates.',
          specs: '3840×2160 · 10-Bit RGB',
          colorHex: '#2563eb',
        },
        {
          id: 'disp-tcon',
          name: 'TCON (Timing Controller) Board',
          role: 'Receives DisplayPort/HDMI packets, decompresses DSC if enabled, applies VRR sync, and scans row/column panel drivers.',
          where: 'Shielded logic PCB behind the lower edge of the display panel.',
          significance: 'Determines input processing lag and drives Adaptive Sync / FreeSync / G-Sync frame pacing.',
          specs: 'eDP Scanout · VRR / DSC 1.2',
          colorHex: '#059669',
        },
        {
          id: 'disp-backlight',
          name: 'Backlight / Mini-LED Diffuser Layer',
          role: 'Provides uniform white/blue illumination (or thousands of local dimming Mini-LED zones; omitted on self-lit OLED).',
          where: 'Directly behind the liquid crystal layer.',
          significance: 'Local dimming zones or per-pixel OLED control true HDR contrast ratios.',
          specs: 'Mini-LED / Self-Emissive OLED',
          colorHex: '#e5e7eb',
        },
        {
          id: 'disp-ports',
          name: 'DisplayPort / HDMI 2.1 / USB4 I/O Hub',
          role: 'High-speed physical transceivers handling DisplayPort 1.4/2.1, HDMI 2.1 FRL, and USB-C Power Delivery + PCIe tunneling.',
          where: 'Rear downward-facing connector bay of the monitor and GPU rear bracket.',
          significance: 'Using a certified UHBR/Ultra High Speed cable prevents link-training drops at high Hz.',
          specs: 'DP 2.1 80Gbps · HDMI 2.1 48Gbps',
          colorHex: '#f59e0b',
        },
      ],
    },
    experiments: [
      {
        id: 'exp-hw-disp-1',
        title: 'Exceed HDMI 2.0 Bandwidth at 4K 144Hz',
        instruction: 'Set Resolution to 4K (3840×2160), Refresh to 144Hz, 10-bit RGB, and select "HDMI 2.0 (14.4 Gbps data)".',
        observation: 'Required ~39.8 Gbps (with blanking) exceeds HDMI 2.0’s 14.4 Gbps payload capacity—forcing 4:2:0 chroma subsampling or a refresh cap!',
      },
      {
        id: 'exp-hw-disp-2',
        title: 'Solve It With DisplayPort 1.4 + DSC or HDMI 2.1',
        instruction: 'Enable "DSC 3:1 Compression" or switch cable to "HDMI 2.1 (42 Gbps data)".',
        observation: 'Full 4K 144Hz 10-bit 4:4:4 RGB passes cleanly with headroom to spare.',
      },
      {
        id: 'exp-hw-disp-3',
        title: 'Inspect the 3D Monitor Layer Stack',
        instruction: 'Click Explode View on the 3D Display and inspect the Subpixel Panel, TCON Board, and Backlight.',
        observation: 'See the optical + controller sandwich turning serialized cable bits into light.',
      },
    ],
    sections: [
      {
        id: 'pixel-bandwidth-math',
        title: 'Display Bandwidth Math & DSC Compression',
        paragraphs: [
          'Every active pixel carries 3 color channels × 8 or 10 bits (24 or 30 bits/pixel). At 3840×2160 × 144Hz × 30-bit, the active pixel rate alone is 35.83 Gbps; adding ~11%–12% CVT-RBv2 blanking brings total link data rate to ~39.8–40.1 Gbps (far above HDMI 2.0’s 14.4 Gbps payload and DP 1.4’s 25.92 Gbps payload). Display Stream Compression (DSC 1.2) applies VESA-standardized visually lossless 3:1 compression inside the GPU and TCON so even 4K 240Hz fits comfortably.',
        ],
        callout: {
          kind: 'formula',
          title: 'Display Data Rate Formula',
          body: 'Active Gbps = Width × Height × Hz × (24 or 30 bits) / 10^9   |   Total Link Rate ≈ Active × 1.11 (CVT-RBv2 blanking)',
        },
      },
      {
        id: 'usb4-tunneling-vrr',
        title: 'USB4 / Thunderbolt Tunneling & Eliminating Motion Tear',
        paragraphs: [
          'Without V-Sync or VRR, if the GPU swaps its framebuffer mid-scanout, the top half shows frame N while the bottom shows frame N+1 ("tearing"). Classic V-Sync prevents tearing but causes jarring stutter when FPS drops from 60 to 30; Variable Refresh Rate fixes both cleanly.',
          'Over modern USB4 (40–80 Gbps), a connection manager packetizes native PCIe DMA transactions and DisplayPort HBR3/UHBR video tunnels alongside up to 240W USB-PD charging—letting one Type-C cable drive dual 4K displays plus external NVMe RAID enclosures simultaneously.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Calculate Display Active vs. Blanked Bitrate & DSC Need',
        language: 'typescript',
        caption: 'Determine whether uncompressed 4K/5K timing fits natively over HDMI 2.0, DP 1.4, or HDMI 2.1.',
        code: `export function displayBandwidthGbps(w: number, h: number, hz: number, bitsPerChannel: 8 | 10) {
  const activeGbps = (w * h * hz * bitsPerChannel * 3) / 1e9;
  const blankedGbps = activeGbps * 1.112; // CVT-RBv2 reduced blanking overhead
  return {
    activeGbps: +activeGbps.toFixed(2),
    blankedGbps: +blankedGbps.toFixed(2),
    fitsDp14NoDsc: blankedGbps <= 25.92,
    fitsHdmi21NoDsc: blankedGbps <= 42.0,
  };
}`,
      },
      {
        title: 'Inspect Connected Displays, EDID Timings & DRM Modes on Linux',
        language: 'bash',
        caption: 'Verify active link mode, color depth, VRR capability, and connected GPU port via DRM/Wayland/X11.',
        code: `# List DRM connectors, active monitor EDID resolution, refresh rate, and VRR status
for p in /sys/class/drm/card*-*/status; do echo "$p: $(cat $p)"; done

# Inspect negotiated Wayland/X11 output modes and Adaptive Sync (VRR)
xrandr --props 2>/dev/null | grep -E "connected|vrr_capable|\\*"`,
      },
    ],
    tradeOffs: [
      {
        approach: 'DisplayPort 1.4 / 2.1',
        pros: 'Native PC standard, daisy-chaining (MST), effortless Adaptive-Sync VRR, zero licensing fees.',
        cons: 'Older DP 1.4 needs DSC for 4K 144Hz+.',
        bestFor: 'Desktop monitors, multi-display workstations, high-Hz gaming.',
      },
      {
        approach: 'HDMI 2.1 (FRL 48 Gbps)',
        pros: 'Universal TV/console compatibility, eARC audio return, 48 Gbps raw (42 Gbps payload).',
        cons: 'Many older cables labeled "High Speed" cap at HDMI 2.0 (18 Gbps)—must verify "Ultra High Speed".',
        bestFor: 'OLED TVs, consoles, living-room HTPCs.',
      },
    ],
    productionCases: [
      {
        company: 'USB-IF (USB4 / Thunderbolt 4)',
        system: 'Single-Cable Dock Protocol Tunneling',
        detail: 'Multiplexes DisplayPort packets, USB3 data, and PCIe packets over 40–80 Gbps Type-C lanes while delivering up to 240W power.',
      },
      {
        company: 'VESA Adaptive-Sync / NVIDIA G-Sync',
        system: 'Dynamic Vertical Blanking Interval',
        detail: 'Stretches the monitor’s vertical blanking pause dynamically until the GPU’s swapchain flips the next completed frame.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        prompt: 'Why should a desktop with a discrete GPU plug its monitor into the GPU rear ports rather than the motherboard HDMI port?',
        options: [
          'Motherboard HDMI ports carry AC voltage',
          'Motherboard display ports connect to integrated CPU graphics, bypassing your discrete GPU (or adding copy latency)',
          'GPU ports charge the monitor',
          'Motherboard ports do not support 1080p',
        ],
        correctIndex: 1,
        explanation: 'Connecting to the motherboard uses integrated graphics instead of your discrete GPU’s output engine.',
      },
      {
        id: 'q2',
        prompt: 'What does Display Stream Compression (DSC) allow over a DisplayPort 1.4 cable?',
        options: [
          'Charging a laptop at 240W',
          'Visually lossless ~3:1 real-time compression enabling 4K 144Hz–240Hz 10-bit RGB without blurring chroma',
          'Doubling monitor physical size',
          'Converting IPS panels to OLED',
        ],
        correctIndex: 1,
        explanation: 'DSC compresses high-refresh 4K streams transparently between GPU and TCON.',
      },
      {
        id: 'q3',
        prompt: 'How does Variable Refresh Rate (VRR) eliminate screen tearing without V-Sync stutter?',
        options: [
          'By locking games strictly to 30 FPS',
          'The monitor adjusts its refresh scanout timing dynamically to match the GPU’s exact frame completion time',
          'By disabling half the pixels',
          'By overclocking PCIe',
        ],
        correctIndex: 1,
        explanation: 'Dynamic V-blank timing refreshes the panel the moment each new frame finishes.',
      },
    ],
  },
];
