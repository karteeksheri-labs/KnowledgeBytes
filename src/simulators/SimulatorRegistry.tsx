import React, { Suspense, lazy } from 'react';
import type { ConceptLesson, SimulatorId } from '@/types/course';

const databaseLab = lazy(() => import('./database/DatabaseLab'));
const systemsLab = lazy(() => import('./systems/SystemsLab'));
const hpcLab = lazy(() => import('./hpc/HpcLab'));

const SIMULATOR_MAP: Record<
  SimulatorId,
  React.LazyExoticComponent<React.FC<{ lesson: ConceptLesson }>>
> = {
  'ai-core-paradigms': lazy(() =>
    import('./ai/AiFoundationsMlLabs').then((m) => ({ default: m.AiParadigmsLab }))
  ),
  'ai-core-overfitting': lazy(() =>
    import('./ai/AiFoundationsMlLabs').then((m) => ({ default: m.AiOverfittingLab }))
  ),
  'ai-core-gradient-descent': lazy(() =>
    import('./ai/AiFoundationsMlLabs').then((m) => ({ default: m.AiGradientDescentLab }))
  ),
  'ai-core-supervised': lazy(() =>
    import('./ai/AiFoundationsMlLabs').then((m) => ({ default: m.AiSupervisedLab }))
  ),
  'ai-core-unsupervised': lazy(() =>
    import('./ai/AiFoundationsMlLabs').then((m) => ({ default: m.AiUnsupervisedLab }))
  ),
  'ai-core-rl-gridworld': lazy(() =>
    import('./ai/AiFoundationsMlLabs').then((m) => ({ default: m.AiRlGridWorldLab }))
  ),
  'ai-core-mlp-xor': lazy(() =>
    import('./ai/AiNeuralTransformerLabs').then((m) => ({ default: m.AiMlpXorLab }))
  ),
  'ai-core-backprop': lazy(() =>
    import('./ai/AiNeuralTransformerLabs').then((m) => ({ default: m.AiBackpropLab }))
  ),
  'ai-core-vision-cnn': lazy(() =>
    import('./ai/AiNeuralTransformerLabs').then((m) => ({ default: m.AiVisionCnnLab }))
  ),
  'ai-core-tokenizer': lazy(() =>
    import('./ai/AiNeuralTransformerLabs').then((m) => ({ default: m.AiTokenizerLab }))
  ),
  'ai-core-embeddings': lazy(() =>
    import('./ai/AiNeuralTransformerLabs').then((m) => ({ default: m.AiEmbeddingsLab }))
  ),
  'ai-core-attention': lazy(() =>
    import('./ai/AiNeuralTransformerLabs').then((m) => ({ default: m.AiAttentionLab }))
  ),
  'ai-core-sampling': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiSamplingLab }))
  ),
  'ai-core-diffusion': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiDiffusionLab }))
  ),
  'ai-core-alignment': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiAlignmentLab }))
  ),
  'ai-core-reasoning': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiReasoningLab }))
  ),
  'ai-core-rag': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiRagLab }))
  ),
  'ai-core-lora': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiLoraLab }))
  ),
  'ai-core-agents': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiAgentsLab }))
  ),
  'ai-core-safety': lazy(() =>
    import('./ai/AiGenAlignmentAppliedLabs').then((m) => ({ default: m.AiSafetyLab }))
  ),
  'db-mvcc': databaseLab,
  'db-vacuum': databaseLab,
  'db-locks': databaseLab,
  'db-deadlock': databaseLab,
  'db-scans': databaseLab,
  'db-joins': databaseLab,
  'db-wal': databaseLab,
  'db-recovery': databaseLab,
  'db-btree': databaseLab,
  'db-buffers': databaseLab,
  'db-isolation': databaseLab,
  'os-syscall': systemsLab,
  'os-process': systemsLab,
  'os-schedule': systemsLab,
  'os-lock': systemsLab,
  'os-deadlock': systemsLab,
  'os-translate': systemsLab,
  'os-replace': systemsLab,
  'os-cow': systemsLab,
  'os-file': systemsLab,
  'os-journal': systemsLab,
  'os-pipe': systemsLab,
  'os-workload': systemsLab,
  'ai-tokens': systemsLab,
  'ai-weights': systemsLab,
  'ai-pages': systemsLab,
  'ai-prefix': systemsLab,
  'ai-tensor': systemsLab,
  'ai-pipeline': systemsLab,
  'ai-gradient': systemsLab,
  'ai-state': systemsLab,
  'ai-batch': systemsLab,
  'ai-draft': systemsLab,
  'ai-index': systemsLab,
  'ai-serve': systemsLab,
  'hpc-cluster': hpcLab,
  'hpc-queue': hpcLab,
  'hpc-scaling': hpcLab,
  'hpc-locality': hpcLab,
  'hpc-simd': hpcLab,
  'hpc-gpu': hpcLab,
  'hpc-threads': hpcLab,
  'hpc-mpi': hpcLab,
  'hpc-halo': hpcLab,
  'hpc-roofline': hpcLab,
  'hpc-checkpoint': hpcLab,
  'hpc-heat': hpcLab,
  'hpc-opt-layout': hpcLab,
  'hpc-opt-tiling': hpcLab,
  'hpc-opt-ilp': hpcLab,
  'hpc-opt-numa': hpcLab,
  'hpc-opt-gpu-mem': hpcLab,
  'hpc-opt-precision': hpcLab,
  'hpc-opt-sparse': hpcLab,
  'hpc-opt-comm': hpcLab,
  estimation: lazy(() => import('./EstimationLab').then((m) => ({ default: m.EstimationLab }))),
  scaling: lazy(() => import('./ScalingLab').then((m) => ({ default: m.ScalingLab }))),
  'dns-routing': lazy(() => import('./DnsRoutingLab').then((m) => ({ default: m.DnsRoutingLab }))),
  'cdn-edge': lazy(() => import('./CdnEdgeLab').then((m) => ({ default: m.CdnEdgeLab }))),
  'api-protocols': lazy(() =>
    import('./systemDesign/TrafficSecurityLabs').then((m) => ({ default: m.ApiProtocolsLab }))
  ),
  'auth-security': lazy(() =>
    import('./systemDesign/TrafficSecurityLabs').then((m) => ({ default: m.AuthSecurityLab }))
  ),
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
  'search-indexing': lazy(() =>
    import('./systemDesign/DataSystemsLabs').then((m) => ({ default: m.SearchIndexingLab }))
  ),
  'object-storage': lazy(() =>
    import('./systemDesign/DataSystemsLabs').then((m) => ({ default: m.ObjectStorageLab }))
  ),
  'cdc-analytics': lazy(() =>
    import('./systemDesign/DataSystemsLabs').then((m) => ({ default: m.CdcAnalyticsLab }))
  ),
  'clocks-locks': lazy(() =>
    import('./systemDesign/CoordinationSreLabs').then((m) => ({ default: m.ClocksLocksLab }))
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
  'slo-hedging': lazy(() =>
    import('./systemDesign/CoordinationSreLabs').then((m) => ({ default: m.SloHedgingLab }))
  ),
  'observability-tracing': lazy(() =>
    import('./systemDesign/CoordinationSreLabs').then((m) => ({ default: m.ObservabilityTracingLab }))
  ),
  'multi-region-cells': lazy(() =>
    import('./systemDesign/CoordinationSreLabs').then((m) => ({ default: m.MultiRegionCellsLab }))
  ),
  'url-shortener': lazy(() =>
    import('./UrlShortenerLab').then((m) => ({ default: m.UrlShortenerLab }))
  ),
  'chat-system': lazy(() =>
    import('./ChatSystemLab').then((m) => ({ default: m.ChatSystemLab }))
  ),
  'news-feed': lazy(() => import('./NewsFeedLab').then((m) => ({ default: m.NewsFeedLab }))),
  'video-streaming': lazy(() =>
    import('./systemDesign/StaffCaseStudyLabs').then((m) => ({ default: m.VideoStreamingLab }))
  ),
  'payments-ledger': lazy(() =>
    import('./systemDesign/StaffCaseStudyLabs').then((m) => ({ default: m.PaymentsLedgerLab }))
  ),
  'uber-dispatch': lazy(() =>
    import('./systemDesign/StaffCaseStudyLabs').then((m) => ({ default: m.UberDispatchLab }))
  ),
  'ticketmaster-booking': lazy(() =>
    import('./systemDesign/StaffCaseStudyLabs').then((m) => ({ default: m.TicketmasterBookingLab }))
  ),
  'llm-rag-gateway': lazy(() =>
    import('./systemDesign/StaffCaseStudyLabs').then((m) => ({ default: m.LlmRagGatewayLab }))
  ),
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
  'dsa-big-o': lazy(() =>
    import('./dsa/DsaModule1Labs').then((m) => ({ default: m.BigOLab }))
  ),
  'dsa-bit-manipulation': lazy(() =>
    import('./dsa/DsaModule1Labs').then((m) => ({ default: m.BitManipulationLab }))
  ),
  'dsa-math-sieve': lazy(() =>
    import('./dsa/DsaModule1Labs').then((m) => ({ default: m.MathSieveLab }))
  ),
  'dsa-arrays-memory': lazy(() =>
    import('./dsa/DsaModule2Labs').then((m) => ({ default: m.ArraysMemoryLab }))
  ),
  'dsa-two-pointers': lazy(() =>
    import('./dsa/DsaModule2Labs').then((m) => ({ default: m.TwoPointersLab }))
  ),
  'dsa-sliding-window': lazy(() =>
    import('./dsa/DsaModule2Labs').then((m) => ({ default: m.SlidingWindowLab }))
  ),
  'dsa-linked-list': lazy(() =>
    import('./dsa/DsaModule2Labs').then((m) => ({ default: m.LinkedListLab }))
  ),
  'dsa-stacks-queues': lazy(() =>
    import('./dsa/DsaModule2Labs').then((m) => ({ default: m.StacksQueuesLab }))
  ),
  'dsa-hash-table': lazy(() =>
    import('./dsa/DsaModule3Labs').then((m) => ({ default: m.HashTableLab }))
  ),
  'dsa-binary-search': lazy(() =>
    import('./dsa/DsaModule3Labs').then((m) => ({ default: m.BinarySearchLab }))
  ),
  'dsa-sorting-arena': lazy(() =>
    import('./dsa/DsaModule3Labs').then((m) => ({ default: m.SortingArenaLab }))
  ),
  'dsa-linear-sort': lazy(() =>
    import('./dsa/DsaModule3Labs').then((m) => ({ default: m.LinearSortingLab }))
  ),
  'dsa-binary-tree': lazy(() =>
    import('./dsa/DsaModule4Labs').then((m) => ({ default: m.BinaryTreeLab }))
  ),
  'dsa-bst-avl': lazy(() =>
    import('./dsa/DsaModule4Labs').then((m) => ({ default: m.BstAvlLab }))
  ),
  'dsa-heap-pq': lazy(() =>
    import('./dsa/DsaModule4Labs').then((m) => ({ default: m.HeapPriorityQueueLab }))
  ),
  'dsa-trie': lazy(() =>
    import('./dsa/DsaModule4Labs').then((m) => ({ default: m.TrieAutocompleteLab }))
  ),
  'dsa-string-matching': lazy(() =>
    import('./dsa/DsaModule4Labs').then((m) => ({ default: m.StringMatchingLab }))
  ),
  'dsa-segment-tree': lazy(() =>
    import('./dsa/DsaModule5Labs').then((m) => ({ default: m.SegmentTreeLab }))
  ),
  'dsa-fenwick-tree': lazy(() =>
    import('./dsa/DsaModule5Labs').then((m) => ({ default: m.FenwickTreeLab }))
  ),
  'dsa-probabilistic-ds': lazy(() =>
    import('./dsa/DsaModule5Labs').then((m) => ({ default: m.ProbabilisticDsLab }))
  ),
  'dsa-graphs-bfs-dfs': lazy(() =>
    import('./dsa/DsaModule6Labs').then((m) => ({ default: m.GraphsBfsDfsLab }))
  ),
  'dsa-shortest-paths': lazy(() =>
    import('./dsa/DsaModule6Labs').then((m) => ({ default: m.ShortestPathsLab }))
  ),
  'dsa-topo-union-find': lazy(() =>
    import('./dsa/DsaModule6Labs').then((m) => ({ default: m.TopoUnionFindLab }))
  ),
  'dsa-mst-flow': lazy(() =>
    import('./dsa/DsaModule6Labs').then((m) => ({ default: m.MstFlowLab }))
  ),
  'dsa-backtracking': lazy(() =>
    import('./dsa/DsaModule7Labs').then((m) => ({ default: m.BacktrackingLab }))
  ),
  'dsa-greedy-huffman': lazy(() =>
    import('./dsa/DsaModule7Labs').then((m) => ({ default: m.GreedyHuffmanLab }))
  ),
  'dsa-dp-foundations': lazy(() =>
    import('./dsa/DsaModule8Labs').then((m) => ({ default: m.DpFoundationsLab }))
  ),
  'dsa-dp-classic': lazy(() =>
    import('./dsa/DsaModule8Labs').then((m) => ({ default: m.DpClassicLab }))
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
