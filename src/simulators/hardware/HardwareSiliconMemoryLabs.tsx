import React, { useState } from 'react';
import { LabShell } from '@/components/lab/LabShell';
import { TopologyCanvas } from '@/components/lab/TopologyCanvas';
import { useLearning } from '@/context/LearningContext';
import type { ConceptLesson } from '@/types/course';
import { Cpu, Flame, HardDrive, MemoryStick, Zap } from 'lucide-react';

// 1. CPU Pipeline & Cache Simulator
export const CpuPipelineLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [clockGhz, setClockGhz] = useState(4.8);
  const [accessPattern, setAccessPattern] = useState<'l1' | 'l3' | 'ram'>('l1');
  const [branchMissPct, setBranchMissPct] = useState(2);

  const memStallPenalty = accessPattern === 'l1' ? 0 : accessPattern === 'l3' ? 0.6 : 2.9;
  const branchPenalty = (branchMissPct / 100) * 16 * 0.25;
  const effectiveIpc = Math.max(0.25, Number((3.6 / (1 + memStallPenalty + branchPenalty)).toFixed(2)));
  const effectiveGips = (effectiveIpc * clockGhz).toFixed(1);
  const stallCycles = accessPattern === 'l1' ? 4 : accessPattern === 'l3' ? 40 : 280;

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="CPU 5-Stage Pipeline & Cache-Stall Simulator"
      subtitle="See how L1/L3/RAM stalls and branch mispredictions crush effective IPC even at 5.0 GHz"
      experiments={lesson.experiments}
      presets={[
        { id: 'l1', label: 'L1 Cache Hit (Sequential)' },
        { id: 'l3', label: 'L3 Cache Hit' },
        { id: 'ram', label: 'Random RAM Miss' },
      ]}
      activePreset={accessPattern}
      onSelectPreset={(id) => {
        setAccessPattern(id as 'l1' | 'l3' | 'ram');
        if (id === 'ram') completeExperiment(lesson.slug, 'exp-hw-cpu-1');
      }}
      onReset={() => {
        setClockGhz(4.8);
        setAccessPattern('l1');
        setBranchMissPct(2);
      }}
      statusText={
        accessPattern === 'ram'
          ? 'RAM MISS STALL (~280 cycles): Execution ports sit idle waiting for 80ns DRAM fetch!'
          : branchMissPct > 15
          ? 'PIPELINE FLUSH: High branch mispredictions discard speculative work across 14+ stages!'
          : 'L1 sequential prefetch keeps out-of-order execution ports saturated.'
      }
      telemetry={[
        { label: 'Effective IPC', value: `${effectiveIpc} inst/cyc`, tone: effectiveIpc < 1.2 ? 'bad' : 'good' },
        { label: 'Core Throughput', value: `${effectiveGips} B ops/s` },
        { label: 'Memory Wait', value: `${stallCycles} cycles`, tone: stallCycles > 100 ? 'bad' : 'good' },
        { label: 'Branch Penalty', value: `${branchMissPct}% miss`, tone: branchMissPct > 12 ? 'warn' : 'good' },
      ]}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold">Clock Frequency</span>
              <span className="font-mono font-bold">{clockGhz.toFixed(1)} GHz</span>
            </div>
            <input
              type="range"
              min={2.0}
              max={5.8}
              step={0.2}
              value={clockGhz}
              onChange={(e) => setClockGhz(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold">Branch Misprediction Rate</span>
              <span className="font-mono font-bold text-amber-600">{branchMissPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={30}
              step={1}
              value={branchMissPct}
              onChange={(e) => {
                const v = Number(e.target.value);
                setBranchMissPct(v);
                if (v > 15) completeExperiment(lesson.slug, 'exp-hw-cpu-2');
              }}
              className="w-full accent-amber-500"
            />
          </label>
        </div>

        <div className="grid grid-cols-5 gap-2 text-center text-xs">
          {['1. Fetch', '2. Decode', '3. Execute (ALU)', '4. Memory', '5. Writeback'].map((st, idx) => (
            <div
              key={st}
              className={`rounded-xl border p-3 ${
                idx === 3 && accessPattern === 'ram'
                  ? 'border-rose-500 bg-rose-500/10'
                  : idx <= 1 && branchMissPct > 15
                  ? 'border-amber-500 bg-amber-500/10'
                  : 'border-blue-500/30 bg-[var(--bg-surface)]'
              }`}
            >
              <Cpu className="mx-auto mb-1 h-4 w-4 text-[var(--accent-primary)]" />
              <div className="font-bold">{st}</div>
              <div className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                {idx === 3 ? `${stallCycles}c wait` : branchMissPct > 15 && idx < 2 ? 'Flushed' : 'Active'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </LabShell>
  );
};

// 2. Thermal Cooler Lab
export const ThermalCoolerLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [coolerType, setCoolerType] = useState<'stock' | 'tower' | 'aio'>('tower');
  const [powerWatts, setPowerWatts] = useState(145);
  const [ambientC, setAmbientC] = useState(24);

  const rTheta = coolerType === 'stock' ? 0.39 : coolerType === 'tower' ? 0.24 : 0.19;
  const rawTemp = ambientC + powerWatts * rTheta;
  const throttled = rawTemp >= 95;
  const displayTemp = Math.min(100, Math.round(rawTemp));
  const boostGhz = throttled ? Math.max(2.6, Number((5.2 - (rawTemp - 95) * 0.12).toFixed(2))) : 5.2;

  const updatePower = (w: number) => {
    setPowerWatts(w);
    if (coolerType === 'stock' && w >= 200) completeExperiment(lesson.slug, 'exp-hw-cool-1');
    if (coolerType !== 'stock' && w >= 200) completeExperiment(lesson.slug, 'exp-hw-cool-2');
  };

  const selectCooler = (c: 'stock' | 'tower' | 'aio') => {
    setCoolerType(c);
    if (c === 'stock' && powerWatts >= 200) completeExperiment(lesson.slug, 'exp-hw-cool-1');
    if (c !== 'stock' && powerWatts >= 200) completeExperiment(lesson.slug, 'exp-hw-cool-2');
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="TDP Thermal Equilibrium & Throttling Simulator"
      subtitle="Balance CPU heat wattage against cooler thermal resistance (°C/W) and ambient room air"
      experiments={lesson.experiments}
      presets={[
        { id: 'stock', label: 'Stock Small Cooler' },
        { id: 'tower', label: 'Dual-Tower Air' },
        { id: 'aio', label: '240mm Liquid AIO' },
      ]}
      activePreset={coolerType}
      onSelectPreset={(id) => selectCooler(id as 'stock' | 'tower' | 'aio')}
      onReset={() => {
        setCoolerType('tower');
        setPowerWatts(145);
        setAmbientC(24);
      }}
      statusText={
        throttled
          ? `THERMAL THROTTLING AT ${displayTemp}°C! TjMax reached — CPU dropped boost to ${boostGhz} GHz.`
          : `Healthy thermal headroom (${displayTemp}°C < 95°C TjMax) — holding full 5.2 GHz boost.`
      }
      telemetry={[
        { label: 'Core Temp', value: `${displayTemp} °C`, tone: throttled ? 'bad' : displayTemp > 80 ? 'warn' : 'good' },
        { label: 'Sustained Clock', value: `${boostGhz} GHz`, tone: throttled ? 'warn' : 'good' },
        { label: 'Thermal Resistance', value: `${rTheta} °C/W` },
        { label: 'Status', value: throttled ? 'THROTTLED' : 'FULL BOOST', tone: throttled ? 'bad' : 'good' },
      ]}
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold">CPU Package Power (TDP)</span>
              <span className="font-mono font-bold text-rose-500">{powerWatts} W</span>
            </div>
            <input
              type="range"
              min={45}
              max={260}
              step={5}
              value={powerWatts}
              onChange={(e) => updatePower(Number(e.target.value))}
              className="w-full accent-rose-600"
            />
          </label>
          <label className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold">Room Ambient Temp</span>
              <span className="font-mono font-bold">{ambientC} °C</span>
            </div>
            <input
              type="range"
              min={16}
              max={36}
              step={1}
              value={ambientC}
              onChange={(e) => setAmbientC(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="inline-flex items-center gap-1.5">
              <Flame className={`h-4 w-4 ${throttled ? 'text-rose-500' : 'text-amber-500'}`} />
              Silicon Junction Temperature (TjMax = 95°C)
            </span>
            <span className="font-mono">{displayTemp}°C / 100°C</span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
            <div
              className={`h-full transition-all ${
                throttled ? 'bg-rose-500' : displayTemp > 80 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${displayTemp}%` }}
            />
          </div>
        </div>
      </div>
    </LabShell>
  );
};

// 3. GPU Parallelism Lab
export const GpuParallelLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [workload, setWorkload] = useState<'parallel' | 'tiny'>('parallel');

  const elements = workload === 'parallel' ? 8_294_400 : 1_024;
  const cpuTimeMs = workload === 'parallel' ? 142.0 : 0.008;
  const pcieTransferMs = workload === 'parallel' ? 1.8 : 0.045;
  const gpuComputeMs = workload === 'parallel' ? 2.4 : 0.005;
  const gpuTotalMs = Number((pcieTransferMs + gpuComputeMs).toFixed(3));

  const switchWorkload = (w: 'parallel' | 'tiny') => {
    setWorkload(w);
    if (w === 'parallel') completeExperiment(lesson.slug, 'exp-hw-gpu-1');
    else completeExperiment(lesson.slug, 'exp-hw-gpu-2');
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="CPU Serial vs. GPU Massive SIMD Parallelism Race"
      subtitle="Compare 16 fast CPU cores against 10,000+ GPU cores including PCIe host-to-VRAM transfer overhead"
      experiments={lesson.experiments}
      presets={[
        { id: 'parallel', label: '4K Pixels / Matrix (Parallel)' },
        { id: 'tiny', label: 'Tiny 1K Batch (PCIe Tax)' },
      ]}
      activePreset={workload}
      onSelectPreset={(id) => switchWorkload(id as 'parallel' | 'tiny')}
      statusText={
        workload === 'parallel'
          ? `GPU WIN (${(cpuTimeMs / gpuTotalMs).toFixed(1)}x faster): 8.3M pixels shaded across thousands of SMs concurrently!`
          : 'CPU WIN: Copying 1,024 floats across PCIe takes 45µs—6x longer than the CPU needs to finish locally!'
      }
      telemetry={[
        { label: 'Workload Elements', value: elements.toLocaleString() },
        { label: 'CPU Time (16 cores)', value: `${cpuTimeMs} ms`, tone: workload === 'tiny' ? 'good' : 'warn' },
        { label: 'GPU Total (incl. PCIe)', value: `${gpuTotalMs} ms`, tone: workload === 'parallel' ? 'good' : 'warn' },
        { label: 'Winner', value: gpuTotalMs < cpuTimeMs ? 'GPU' : 'CPU', tone: 'good' },
      ]}
    >
      <div className="space-y-4">
        <TopologyCanvas
          height={155}
          viewBoxHeight={155}
          ariaLabel="CPU vs GPU PCIe offload pipeline"
          nodes={[
            { id: 'cpu', x: 130, y: 78, label: 'CPU (16 Cores)', sublabel: `${cpuTimeMs}ms local`, status: gpuTotalMs > cpuTimeMs ? 'healthy' : 'accent' },
            { id: 'pcie', x: 380, y: 78, label: 'PCIe x16 Bus', sublabel: `${pcieTransferMs}ms copy`, status: workload === 'tiny' ? 'warn' : 'accent' },
            { id: 'gpu', x: 630, y: 78, label: 'GPU (10,240 Cores)', sublabel: `${gpuComputeMs}ms compute`, status: gpuTotalMs < cpuTimeMs ? 'healthy' : 'accent' },
          ]}
          edges={[
            { from: 'cpu', to: 'pcie', active: true, label: 'Host → Device' },
            { from: 'pcie', to: 'gpu', active: true, label: 'VRAM DMA', tone: 'success' },
          ]}
        />
      </div>
    </LabShell>
  );
};

// 4. RAM Channels & Latency Lab
export const RamChannelsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [channels, setChannels] = useState<1 | 2>(2);
  const [mtPerSec, setMtPerSec] = useState(6000);
  const [casLatency, setCasLatency] = useState(30);

  const trueLatencyNs = Number(((casLatency * 2000) / mtPerSec).toFixed(2));
  const bandwidthGb = Number(((mtPerSec * 8 * channels) / 1000).toFixed(1));

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="Dual-Channel Bandwidth & CAS Latency Lab"
      subtitle="See how channel count doubles bus width (64→128-bit) and compute true nanosecond latency"
      experiments={lesson.experiments}
      presets={[
        { id: 'ddr4', label: 'DDR4-3200 CL16' },
        { id: 'ddr5', label: 'DDR5-6000 CL30' },
      ]}
      activePreset={mtPerSec >= 4800 ? 'ddr5' : 'ddr4'}
      onSelectPreset={(id) => {
        if (id === 'ddr4') {
          setMtPerSec(3200);
          setCasLatency(16);
        } else {
          setMtPerSec(6000);
          setCasLatency(30);
        }
        completeExperiment(lesson.slug, 'exp-hw-ram-2');
      }}
      telemetry={[
        { label: 'Peak Bandwidth', value: `${bandwidthGb} GB/s`, tone: channels === 2 ? 'good' : 'warn' },
        { label: 'True First-Word Latency', value: `${trueLatencyNs} ns` },
        { label: 'Bus Width', value: channels === 2 ? '128-bit (Dual)' : '64-bit (Single)' },
        { label: 'Config', value: `DDR-${mtPerSec} CL${casLatency}` },
      ]}
    >
      <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="space-y-2 text-xs">
          <div className="font-semibold">Channel Configuration</div>
          <div className="flex gap-2">
            {([1, 2] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => {
                  setChannels(ch);
                  if (ch === 2) completeExperiment(lesson.slug, 'exp-hw-ram-1');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-bold cursor-pointer ${
                  channels === ch
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <MemoryStick className="h-3.5 w-3.5" />
                {ch === 1 ? '1×32GB (Single)' : '2×16GB (Dual)'}
              </button>
            ))}
          </div>
        </div>

        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="font-semibold">Transfer Rate</span>
            <span className="font-mono font-bold">{mtPerSec} MT/s</span>
          </div>
          <input
            type="range"
            min={2400}
            max={8000}
            step={200}
            value={mtPerSec}
            onChange={(e) => {
              setMtPerSec(Number(e.target.value));
              completeExperiment(lesson.slug, 'exp-hw-ram-2');
            }}
            className="w-full accent-blue-600"
          />
        </label>

        <label className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="font-semibold">CAS Latency (CL)</span>
            <span className="font-mono font-bold">CL{casLatency}</span>
          </div>
          <input
            type="range"
            min={14}
            max={46}
            step={2}
            value={casLatency}
            onChange={(e) => {
              setCasLatency(Number(e.target.value));
              completeExperiment(lesson.slug, 'exp-hw-ram-2');
            }}
            className="w-full accent-emerald-600"
          />
        </label>
      </div>
    </LabShell>
  );
};

// 5. NVMe SLC Cache & Wear Leveling Lab
export const NvmeNandLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [writtenGb, setWrittenGb] = useState(20);
  const [wearLeveling, setWearLeveling] = useState(true);
  const [blockWrites, setBlockWrites] = useState([2, 2, 1, 2, 1, 2]);
  const slcCacheLimitGb = 80;
  const inSlc = writtenGb <= slcCacheLimitGb;
  const writeSpeed = inSlc ? 5400 : 420;

  const write120Gb = () => {
    setWrittenGb(120);
    completeExperiment(lesson.slug, 'exp-hw-nvme-1');
  };

  const overwriteHotBlock = () => {
    setBlockWrites((prev) => {
      const next = [...prev];
      if (wearLeveling) {
        const minIdx = next.indexOf(Math.min(...next));
        next[minIdx] += 1;
        completeExperiment(lesson.slug, 'exp-hw-nvme-2');
      } else {
        next[0] += 1;
      }
      return next;
    });
  };

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="NVMe SLC Cache Cliff & Flash Wear-Leveling Lab"
      subtitle="Simulate sustained multi-gigabyte copies exhausting the SLC buffer and watch FTL block wear rotation"
      experiments={lesson.experiments}
      onReset={() => {
        setWrittenGb(20);
        setBlockWrites([2, 2, 1, 2, 1, 2]);
      }}
      statusText={
        inSlc
          ? `Pseudo-SLC buffer active (${writtenGb}/${slcCacheLimitGb} GB used) — sustaining 5,400 MB/s!`
          : 'SLC CACHE EXHAUSTED! Writing directly to dense QLC flash + folding blocks — speed dropped to 420 MB/s!'
      }
      telemetry={[
        { label: 'Sustained Write Speed', value: `${writeSpeed} MB/s`, tone: inSlc ? 'good' : 'warn' },
        { label: 'SLC Cache Used', value: `${Math.min(writtenGb, slcCacheLimitGb)} / ${slcCacheLimitGb} GB` },
        { label: 'Hottest NAND Block', value: `${Math.max(...blockWrites)} P/E cycles` },
        { label: 'Wear Leveling', value: wearLeveling ? 'FTL Active' : 'Disabled' },
      ]}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          <button
            type="button"
            onClick={write120Gb}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" /> Write Continuous 120 GB Stream
          </button>
          <button
            type="button"
            onClick={overwriteHotBlock}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-bold cursor-pointer"
          >
            Overwrite Hot Log Block
          </button>
          <button
            type="button"
            onClick={() => setWearLeveling((w) => !w)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              wearLeveling
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-600'
            }`}
          >
            Wear Leveling: {wearLeveling ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {blockWrites.map((count, i) => (
            <div
              key={i}
              className={`rounded-xl border p-2.5 text-center font-mono text-xs ${
                count >= 7
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="text-[10px] text-[var(--text-muted)]">BLK {i}</div>
              <div className="mt-1 font-bold">{count}x</div>
            </div>
          ))}
        </div>
      </div>
    </LabShell>
  );
};

// 6. HDD Mechanical Latency Lab
export const HddMechanicsLab: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const { completeExperiment } = useLearning();
  const [rpm, setRpm] = useState<5400 | 7200>(7200);
  const [pattern, setPattern] = useState<'random' | 'seq'>('random');

  const rotLatencyMs = Number(((60_000 / rpm) / 2).toFixed(2));
  const seekMs = pattern === 'random' ? 8.2 : 0.1;
  const totalAccessMs = Number((seekMs + (pattern === 'random' ? rotLatencyMs : 0.2)).toFixed(2));
  const iops = Math.round(1000 / totalAccessMs);
  const throughputMb = pattern === 'seq' ? (rpm === 7200 ? 245 : 185) : Math.round((iops * 4) / 1024);

  return (
    <LabShell
      lessonSlug={lesson.slug}
      title="HDD Seek & Rotational Latency Simulator"
      subtitle="See how spinning mechanical platters and swinging actuator arms govern random IOPS vs. sequential streams"
      experiments={lesson.experiments}
      presets={[
        { id: 'random', label: 'Random 4KB Reads' },
        { id: 'seq', label: 'Sequential 1MB Stream' },
      ]}
      activePreset={pattern}
      onSelectPreset={(id) => {
        setPattern(id as 'random' | 'seq');
        completeExperiment(lesson.slug, 'exp-hw-hdd-1');
      }}
      telemetry={[
        { label: 'Rotational Wait', value: `${rotLatencyMs} ms` },
        { label: 'Total I/O Latency', value: `${totalAccessMs} ms`, tone: pattern === 'random' ? 'warn' : 'good' },
        { label: 'Throughput', value: `${throughputMb} MB/s`, tone: pattern === 'seq' ? 'good' : 'bad' },
        { label: 'Random IOPS', value: `${iops} IOPS` },
      ]}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-2 text-xs">
          <HardDrive className="h-4 w-4 text-[var(--accent-primary)]" />
          <span className="font-semibold">Spindle Speed:</span>
          {([5400, 7200] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRpm(r);
                completeExperiment(lesson.slug, 'exp-hw-hdd-2');
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono font-bold cursor-pointer ${
                rpm === r
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              {r} RPM
            </button>
          ))}
        </div>
        <div className="font-mono text-xs text-[var(--text-secondary)]">
          NVMe SSD comparison: ~0.02ms latency (~1,000,000 IOPS)
        </div>
      </div>
    </LabShell>
  );
};
