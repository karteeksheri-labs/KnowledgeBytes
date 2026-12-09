import React, { Suspense, lazy } from 'react';
import type { ConceptLesson, SimulatorId } from '@/types/course';

const SIMULATOR_MAP: Record<
  SimulatorId,
  React.LazyExoticComponent<React.FC<{ lesson: ConceptLesson }>>
> = {
  estimation: lazy(() => import('./EstimationLab').then((m) => ({ default: m.EstimationLab }))),
  scaling: lazy(() => import('./ScalingLab').then((m) => ({ default: m.ScalingLab }))),
  'dns-routing': lazy(() => import('./DnsRoutingLab').then((m) => ({ default: m.DnsRoutingLab }))),
  'cdn-edge': lazy(() => import('./CdnEdgeLab').then((m) => ({ default: m.CdnEdgeLab }))),
  'load-balancer': lazy(() =>
    import('./LoadBalancerLab').then((m) => ({ default: m.LoadBalancerLab }))
  ),
  'rate-limiter': lazy(() =>
    import('./RateLimiterLab').then((m) => ({ default: m.RateLimiterLab }))
  ),
  'circuit-breaker': lazy(() =>
    import('./CircuitBreakerLab').then((m) => ({ default: m.CircuitBreakerLab }))
  ),
  'storage-engine': lazy(() =>
    import('./StorageEngineLab').then((m) => ({ default: m.StorageEngineLab }))
  ),
  caching: lazy(() => import('./CachingLab').then((m) => ({ default: m.CachingLab }))),
  'consistent-hashing': lazy(() =>
    import('./ConsistentHashingLab').then((m) => ({ default: m.ConsistentHashingLab }))
  ),
  'replication-quorum': lazy(() =>
    import('./ReplicationQuorumLab').then((m) => ({ default: m.ReplicationQuorumLab }))
  ),
  'cap-pacelc': lazy(() =>
    import('./CapPacelcLab').then((m) => ({ default: m.CapPacelcLab }))
  ),
  'raft-consensus': lazy(() =>
    import('./RaftConsensusLab').then((m) => ({ default: m.RaftConsensusLab }))
  ),
  'message-queue': lazy(() =>
    import('./MessageQueueLab').then((m) => ({ default: m.MessageQueueLab }))
  ),
  'saga-2pc': lazy(() => import('./Saga2pcLab').then((m) => ({ default: m.Saga2pcLab }))),
  'url-shortener': lazy(() =>
    import('./UrlShortenerLab').then((m) => ({ default: m.UrlShortenerLab }))
  ),
  'chat-system': lazy(() =>
    import('./ChatSystemLab').then((m) => ({ default: m.ChatSystemLab }))
  ),
  'news-feed': lazy(() => import('./NewsFeedLab').then((m) => ({ default: m.NewsFeedLab }))),
  'cpu-pipeline': lazy(() =>
    import('./hardware/HardwareSiliconMemoryLabs').then((m) => ({ default: m.CpuPipelineLab }))
  ),
  'thermal-cooler': lazy(() =>
    import('./hardware/HardwareSiliconMemoryLabs').then((m) => ({ default: m.ThermalCoolerLab }))
  ),
  'gpu-parallel': lazy(() =>
    import('./hardware/HardwareSiliconMemoryLabs').then((m) => ({ default: m.GpuParallelLab }))
  ),
  'ram-channels': lazy(() =>
    import('./hardware/HardwareSiliconMemoryLabs').then((m) => ({ default: m.RamChannelsLab }))
  ),
  'nvme-nand': lazy(() =>
    import('./hardware/HardwareSiliconMemoryLabs').then((m) => ({ default: m.NvmeNandLab }))
  ),
  'hdd-mechanics': lazy(() =>
    import('./hardware/HardwareSiliconMemoryLabs').then((m) => ({ default: m.HddMechanicsLab }))
  ),
  'motherboard-bus': lazy(() =>
    import('./hardware/HardwareSimulators').then((m) => ({ default: m.MotherboardBusLab }))
  ),
  'uefi-boot': lazy(() =>
    import('./hardware/HardwareSimulators').then((m) => ({ default: m.UefiBootLab }))
  ),
  'pcie-lanes': lazy(() =>
    import('./hardware/HardwareSimulators').then((m) => ({ default: m.PcieLanesLab }))
  ),
  'psu-rails': lazy(() =>
    import('./hardware/HardwareSimulators').then((m) => ({ default: m.PsuRailsLab }))
  ),
  'chassis-airflow': lazy(() =>
    import('./hardware/HardwareSimulators').then((m) => ({ default: m.ChassisAirflowLab }))
  ),
  'display-io': lazy(() =>
    import('./hardware/HardwareSimulators').then((m) => ({ default: m.DisplayIoLab }))
  ),
};

export const SimulatorRenderer: React.FC<{ lesson: ConceptLesson }> = ({ lesson }) => {
  const LabComponent = SIMULATOR_MAP[lesson.simulatorId];
  return (
    <Suspense
      fallback={
        <div className="my-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-xs font-mono text-[var(--text-muted)]">
          Loading interactive simulator...
        </div>
      }
    >
      <LabComponent key={lesson.id} lesson={lesson} />
    </Suspense>
  );
};
