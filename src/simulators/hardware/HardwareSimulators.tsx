import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { CheckCircle2, Power, ShieldAlert, Wind } from 'lucide-react';

// 7. Motherboard Bus & DMI Routing Lab
export const MotherboardBusLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [gpuSlot, setGpuSlot] = useState<'cpu' | 'chipset'>('cpu');
  const [chipsetSsdCount, setChipsetSsdCount] = useState(1);

  const dmiCapGb = 15.8; // DMI 4.0 x8
  const chipsetDemandGb = (gpuSlot === 'chipset' ? 14 : 0) + chipsetSsdCount * 7;
  const bottlenecked = chipsetDemandGb > dmiCapGb;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Motherboard PCIe Lane & Chipset DMI Router"
      subtitle="Test placing GPU and NVMe drives on CPU-Direct lanes vs. shared Chipset DMI uplinks"
      experiments={lesson.experiments}
      presets={[
        { id: 'cpu', label: 'Optimal (GPU on CPU Slot)' },
        { id: 'chipset', label: 'Misplaced (GPU on Chipset Slot)' },
      ]}
      activePreset={gpuSlot}
      onSelectPreset={(id) => {
        const next = id as 'cpu' | 'chipset';
        setGpuSlot(next);
        if (next === 'chipset') completeExperiment(lesson.slug, 'exp-hw-mobo-1');
        else completeExperiment(lesson.slug, 'exp-hw-mobo-2');
      }}
      telemetry={[
        { label: 'GPU Link', value: gpuSlot === 'cpu' ? 'CPU x16 (64 GB/s)' : 'Chipset x4 (Shared)', tone: gpuSlot === 'cpu' ? 'good' : 'bad' },
        { label: 'DMI Uplink Load', value: `${chipsetDemandGb} / ${dmiCapGb} GB/s`, tone: bottlenecked ? 'bad' : 'good' },
        { label: 'Chipset SSDs', value: `${chipsetSsdCount} active` },
        { label: 'Routing Health', value: bottlenecked ? 'DMI SATURATED' : 'OPTIMAL', tone: bottlenecked ? 'bad' : 'good' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
          <label className="flex items-center gap-3 font-semibold">
            Secondary Chipset NVMe Drives:
            <input
              type="range"
              min={1}
              max={3}
              value={chipsetSsdCount}
              onChange={(e) => {
                const v = Number(e.target.value);
                setChipsetSsdCount(v);
                if (v >= 3) completeExperiment(lesson.slug, 'exp-hw-mobo-1');
              }}
              className="accent-blue-600"
            />
            <span className="font-mono font-bold">{chipsetSsdCount}</span>
          </label>
        </div>

        <TopologyCanvas
          height={180}
          viewBoxHeight={180}
          ariaLabel="Motherboard CPU-direct vs Chipset DMI bus topology"
          nodes={[
            { id: 'cpu', x: 130, y: 90, label: 'CPU Root Complex', sublabel: '24 Direct Lanes', status: 'healthy' },
            {
              id: 'gpu',
              x: 420,
              y: 42,
              label: 'Primary GPU',
              sublabel: gpuSlot === 'cpu' ? 'Direct x16' : 'Via PCH (Slow)',
              status: gpuSlot === 'cpu' ? 'healthy' : 'warn',
            },
            {
              id: 'pch',
              x: 420,
              y: 135,
              label: 'Chipset (PCH)',
              sublabel: `${chipsetDemandGb} GB/s demand`,
              status: bottlenecked ? 'error' : 'accent',
            },
            {
              id: 'io',
              x: 650,
              y: 135,
              label: `${chipsetSsdCount}× NVMe + USB`,
              sublabel: 'Shared DMI Link',
              status: bottlenecked ? 'warn' : 'healthy',
            },
          ]}
          edges={[
            ...(gpuSlot === 'cpu'
              ? [{ from: 'cpu', to: 'gpu', active: true, label: 'CPU-Direct x16', tone: 'success' as const }]
              : [{ from: 'pch', to: 'gpu', active: true, label: 'Bottlenecked x4', tone: 'error' as const }]),
            {
              from: 'cpu',
              to: 'pch',
              active: true,
              label: `DMI (${dmiCapGb} GB/s)`,
              tone: bottlenecked ? 'error' : 'normal',
            },
            { from: 'pch', to: 'io', active: true, tone: bottlenecked ? 'warn' : 'success' },
          ]}
        />
      </div>
    </LabShell>
  );
};

// 8. UEFI Boot Sequence Tracer Lab
export const UefiBootLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [step, setStep] = useState(0);
  const [ramFault, setRamFault] = useState(false);

  const stages = [
    { name: '0. Standby', led: 'OFF', detail: 'CR2032 keeps RTC ticking; PSU awaits Power Button.' },
    { name: '1. SEC (SPI Flash)', led: 'CPU OK', detail: 'PWR_OK asserted; CPU executes UEFI reset vector from SPI NOR flash.' },
    { name: '2. PEI (RAM Train)', led: ramFault ? 'DRAM LED (HALT)' : 'DRAM OK', detail: ramFault ? 'HALT: Unseated DIMM failed memory training!' : 'Trained DDR5 timings via SPD EEPROM.' },
    { name: '3. DXE (PCIe/NVMe)', led: 'VGA OK', detail: 'Enumerated GPU GOP display, NVMe namespaces, and USB.' },
    { name: '4. BDS → OS Kernel', led: 'BOOT OK', detail: 'Verified Secure Boot signature and handed control to OS bootloader!' },
  ];

  const powerOnStep = () => {
    if (ramFault && step >= 1) {
      setStep(2);
      completeExperiment(lesson.slug, 'exp-hw-boot-2');
      return;
    }
    const next = step >= 4 ? 1 : step + 1;
    setStep(next);
    if (next === 4) completeExperiment(lesson.slug, 'exp-hw-boot-1');
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="UEFI Power-On → POST → OS Kernel Boot Tracer"
      subtitle="Step through every millisecond from SPI NOR Flash wake-up to OS handoff, or inject a RAM POST fault"
      experiments={lesson.experiments}
      onReset={() => {
        setStep(0);
        setRamFault(false);
      }}
      statusText={stages[step].detail}
      telemetry={[
        { label: 'Boot Stage', value: stages[step].name },
        { label: 'Q-Debug LED', value: stages[step].led, tone: ramFault && step === 2 ? 'bad' : 'good' },
        { label: 'RAM State', value: step >= 2 && !ramFault ? 'Trained' : 'Offline' },
        { label: 'Fault Mode', value: ramFault ? 'Unseated DIMM' : 'Healthy' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={powerOnStep}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Power className="h-3.5 w-3.5" />
            {step === 0 ? 'Power On (Step 1)' : step >= 4 ? 'Reboot Cycle' : 'Next Boot Phase →'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRamFault((f) => !f);
              setStep(0);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
              ramFault
                ? 'border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {ramFault ? 'Fix RAM Stick' : 'Inject Unseated RAM Fault'}
          </button>
        </div>

        <div className="grid gap-2 sm:grid-cols-4">
          {stages.slice(1).map((st, idx) => {
            const stIdx = idx + 1;
            const active = step === stIdx;
            const passed = step > stIdx;
            const halted = ramFault && step === 2 && stIdx === 2;
            return (
              <div
                key={st.name}
                className={`rounded-xl border p-3 text-xs ${
                  halted
                    ? 'border-rose-500 bg-rose-500/10'
                    : active || passed
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-65'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{st.name}</span>
                  {passed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                </div>
                <p className="mt-1 text-[11px] text-[var(--text-secondary)]">{st.led}</p>
              </div>
            );
          })}
        </div>
      </div>
    </LabShell>
  );
};

// 9. PCIe Lanes & NIC Throughput Lab
export const PcieLanesLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [gen, setGen] = useState<3 | 4 | 5>(4);
  const [lanes, setLanes] = useState<1 | 4 | 8 | 16>(4);
  const perLaneGb = gen === 3 ? 0.985 : gen === 4 ? 1.969 : 3.938;
  const totalGb = Number((perLaneGb * lanes).toFixed(2));
  const nic25GbDemand = 3.125; // 25 Gbps
  const bottlenecked = totalGb < nic25GbDemand;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="PCIe Generation × Lane Width Throughput Calculator"
      subtitle="See how serial differential lane count and PCIe generation scale bandwidth from x1 NICs to x16 GPUs"
      experiments={lesson.experiments}
      telemetry={[
        { label: 'Unidirectional BW', value: `${totalGb} GB/s`, tone: bottlenecked ? 'warn' : 'good' },
        { label: 'Bidirectional Total', value: `${(totalGb * 2).toFixed(1)} GB/s` },
        { label: '25GbE NIC Fit', value: bottlenecked ? 'BOTTLENECKED' : 'FULL LINE RATE', tone: bottlenecked ? 'bad' : 'good' },
        { label: 'Link Spec', value: `PCIe Gen${gen} ×${lanes}` },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
        <div className="space-y-2">
          <div className="font-semibold">PCIe Generation</div>
          <div className="flex gap-2">
            {([3, 4, 5] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGen(g);
                  if (g === 5) completeExperiment(lesson.slug, 'exp-hw-pcie-1');
                  if (g === 3 && lanes === 1) completeExperiment(lesson.slug, 'exp-hw-pcie-2');
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono font-bold cursor-pointer ${
                  gen === g
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                Gen {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-semibold">Physical / Electrical Lane Width</div>
          <div className="flex gap-2">
            {([1, 4, 8, 16] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => {
                  setLanes(l);
                  if (l === 1 && gen === 3) completeExperiment(lesson.slug, 'exp-hw-pcie-2');
                }}
                className={`rounded-lg border px-3 py-1.5 font-mono font-bold cursor-pointer ${
                  lanes === l
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                ×{l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </LabShell>
  );
};

// 10. PSU Rails & Efficiency Curve Lab
export const PsuRailsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [psuWattage, setPsuWattage] = useState(850);
  const [systemLoadW, setSystemLoadW] = useState(450);
  const [atx3, setAtx3] = useState(true);
  const [spikeActive, setSpikeActive] = useState(false);

  const loadPct = Math.round((systemLoadW / psuWattage) * 100);
  // Efficiency peaks around 45-60%
  const effPct = Number((92 - Math.abs(loadPct - 50) * 0.14).toFixed(1));
  const wallDrawW = Math.round(systemLoadW / (effPct / 100));
  const ocpTripped = spikeActive && !atx3 && psuWattage < 750;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="PSU +12V Rail Load, Efficiency & Transient Spike Lab"
      subtitle="Model AC wall draw, the 50% peak efficiency plateau, and 2x GPU microsecond excursions"
      experiments={lesson.experiments}
      presets={[
        { id: '550', label: '550W Legacy ATX 2.x' },
        { id: '850', label: '850W ATX 3.1 Gold' },
      ]}
      activePreset={String(psuWattage)}
      onSelectPreset={(id) => {
        const w = Number(id);
        setPsuWattage(w);
        setAtx3(w >= 750);
        if (w >= 750) completeExperiment(lesson.slug, 'exp-hw-psu-1');
      }}
      statusText={
        ocpTripped
          ? 'OCP SHUTDOWN! 2× GPU transient spike tripped legacy 550W protection!'
          : spikeActive
          ? 'ATX 3.1 survived 200% microsecond GPU excursion cleanly!'
          : `Drawing ${wallDrawW}W from wall (${effPct}% efficiency → ${wallDrawW - systemLoadW}W heat waste).`
      }
      telemetry={[
        { label: 'PSU Load %', value: `${loadPct}%`, tone: loadPct > 85 ? 'warn' : 'good' },
        { label: 'Efficiency', value: `${effPct}%`, tone: effPct >= 89 ? 'good' : 'warn' },
        { label: 'AC Wall Draw', value: `${wallDrawW} W` },
        { label: 'OCP Status', value: ocpTripped ? 'TRIPPED' : 'STABLE', tone: ocpTripped ? 'bad' : 'good' },
      ]}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
        <label className="flex-1 min-w-[220px] space-y-1">
          <div className="flex justify-between">
            <span className="font-semibold">PC DC Load (92% on +12V Rail)</span>
            <span className="font-mono font-bold">{systemLoadW} W</span>
          </div>
          <input
            type="range"
            min={80}
            max={750}
            step={10}
            value={systemLoadW}
            onChange={(e) => setSystemLoadW(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </label>

        <button
          type="button"
          onClick={() => {
            setSpikeActive((s) => !s);
            completeExperiment(lesson.slug, 'exp-hw-psu-2');
          }}
          className={`rounded-lg border px-3.5 py-2 font-bold cursor-pointer ${
            spikeActive
              ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
              : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
          }`}
        >
          {spikeActive ? '2× GPU Transient Spike: ACTIVE' : 'Trigger 2× GPU Transient Spike'}
        </button>
      </div>
    </LabShell>
  );
};

// 11. Chassis Airflow & Pressure Lab
export const ChassisAirflowLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [intakeFans, setIntakeFans] = useState(3);
  const [exhaustFans, setExhaustFans] = useState(1);
  const [meshFront, setMeshFront] = useState(true);

  const intakeCfm = Math.round(intakeFans * (meshFront ? 55 : 22));
  const exhaustCfm = exhaustFans * 52;
  const netCfm = intakeCfm - exhaustCfm;
  const pressure = netCfm > 15 ? 'POSITIVE (Dust-Free)' : netCfm < -15 ? 'NEGATIVE (Dust-Prone)' : 'NEUTRAL';
  const gpuTemp = Math.round(62 + (!meshFront ? 16 : 0) + Math.max(0, 120 - intakeCfm) * 0.15);

  const updateConfig = (nextIn: number, nextEx: number, nextMesh: boolean) => {
    setIntakeFans(nextIn);
    setExhaustFans(nextEx);
    setMeshFront(nextMesh);
    if (nextIn * (nextMesh ? 55 : 22) - nextEx * 52 > 15 && nextMesh) {
      completeExperiment(lesson.slug, 'exp-hw-case-1');
    }
    if (!nextMesh) completeExperiment(lesson.slug, 'exp-hw-case-2');
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Chassis Air Pressure & Intake Mesh Wind-Tunnel Lab"
      subtitle="Balance intake vs. exhaust fans and compare perforated mesh vs. sealed glass front panels"
      experiments={lesson.experiments}
      presets={[
        { id: 'mesh', label: 'Perforated Mesh Front' },
        { id: 'glass', label: 'Sealed Glass Front' },
      ]}
      activePreset={meshFront ? 'mesh' : 'glass'}
      onSelectPreset={(id) => updateConfig(intakeFans, exhaustFans, id === 'mesh')}
      telemetry={[
        { label: 'Filtered Intake', value: `${intakeCfm} CFM` },
        { label: 'Total Exhaust', value: `${exhaustCfm} CFM` },
        { label: 'Case Pressure', value: pressure, tone: netCfm > 15 ? 'good' : 'warn' },
        { label: 'Est. GPU Temp', value: `${gpuTemp} °C`, tone: gpuTemp > 76 ? 'bad' : 'good' },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
        <label className="space-y-1">
          <div className="flex justify-between">
            <span className="font-semibold inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5 text-blue-500" /> Front Intake Fans
            </span>
            <span className="font-mono font-bold">{intakeFans} fans</span>
          </div>
          <input
            type="range"
            min={1}
            max={3}
            value={intakeFans}
            onChange={(e) => updateConfig(Number(e.target.value), exhaustFans, meshFront)}
            className="w-full accent-blue-600"
          />
        </label>

        <label className="space-y-1">
          <div className="flex justify-between">
            <span className="font-semibold inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5 text-rose-500" /> Rear/Top Exhaust Fans
            </span>
            <span className="font-mono font-bold">{exhaustFans} fans</span>
          </div>
          <input
            type="range"
            min={1}
            max={3}
            value={exhaustFans}
            onChange={(e) => updateConfig(intakeFans, Number(e.target.value), meshFront)}
            className="w-full accent-rose-600"
          />
        </label>
      </div>
    </LabShell>
  );
};

// 12. Display & I/O Bandwidth Lab
export const DisplayIoLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [hz, setHz] = useState(144);
  const [bitDepth, setBitDepth] = useState<8 | 10>(10);
  const [cable, setCable] = useState<'hdmi20' | 'dp14' | 'hdmi21'>('dp14');
  const [dsc, setDsc] = useState(true);

  const rawGbps = (3840 * 2160 * hz * (bitDepth * 3) * 1.1) / 1e9;
  const effectiveGbps = Number((dsc && cable !== 'hdmi20' ? rawGbps / 2.8 : rawGbps).toFixed(1));
  const cableCap = cable === 'hdmi20' ? 14.4 : cable === 'dp14' ? 25.9 : 42.0;
  const fits = effectiveGbps <= cableCap;

  const updateCable = (c: 'hdmi20' | 'dp14' | 'hdmi21', nextDsc: boolean) => {
    setCable(c);
    setDsc(nextDsc);
    if (c === 'hdmi20' && hz >= 144) completeExperiment(lesson.slug, 'exp-hw-disp-1');
    if ((c === 'hdmi21' || nextDsc) && hz >= 144 && c !== 'hdmi20') {
      completeExperiment(lesson.slug, 'exp-hw-disp-2');
    }
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="4K Display Bandwidth, Cable & DSC Compression Lab"
      subtitle="Calculate pixel bitrate budgets for high-refresh 10-bit RGB panels across HDMI 2.0, DP 1.4, and HDMI 2.1"
      experiments={lesson.experiments}
      presets={[
        { id: 'hdmi20', label: 'HDMI 2.0 (14.4 Gbps)' },
        { id: 'dp14', label: 'DP 1.4 (25.9 Gbps)' },
        { id: 'hdmi21', label: 'HDMI 2.1 (42.0 Gbps)' },
      ]}
      activePreset={cable}
      onSelectPreset={(id) => updateCable(id as 'hdmi20' | 'dp14' | 'hdmi21', dsc)}
      telemetry={[
        { label: 'Required Stream', value: `${effectiveGbps} Gbps`, tone: fits ? 'good' : 'bad' },
        { label: 'Cable Capacity', value: `${cableCap} Gbps` },
        { label: 'Frame Budget', value: `${(1000 / hz).toFixed(2)} ms` },
        { label: 'Signal Result', value: fits ? '4:4:4 RGB OK' : 'OVERFLOW (4:2:0/CAP)', tone: fits ? 'good' : 'bad' },
      ]}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
        <label className="flex-1 min-w-[200px] space-y-1">
          <div className="flex justify-between">
            <span className="font-semibold">4K Refresh Rate</span>
            <span className="font-mono font-bold">{hz} Hz</span>
          </div>
          <input
            type="range"
            min={60}
            max={240}
            step={12}
            value={hz}
            onChange={(e) => {
              const v = Number(e.target.value);
              setHz(v);
              if (cable === 'hdmi20' && v >= 144) completeExperiment(lesson.slug, 'exp-hw-disp-1');
            }}
            className="w-full accent-blue-600"
          />
        </label>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setBitDepth((b) => (b === 10 ? 8 : 10))}
            className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 font-mono font-bold cursor-pointer"
          >
            Color: {bitDepth}-bit
          </button>
          <button
            type="button"
            onClick={() => updateCable(cable, !dsc)}
            className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
              dsc
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            DSC 3:1: {dsc ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
    </LabShell>
  );
};
