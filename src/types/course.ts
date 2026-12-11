import type { DatabaseLabId } from '@/data/database/activities';
import type { HpcLabId } from '@/data/hpc/activities';

import type { OsLabId } from '@/data/operatingSystems/activities';
import type { InferenceLabId } from '@/data/inference/activities';

export type AiCoreSimulatorId =
  | 'ai-core-paradigms'
  | 'ai-core-overfitting'
  | 'ai-core-gradient-descent'
  | 'ai-core-supervised'
  | 'ai-core-unsupervised'
  | 'ai-core-rl-gridworld'
  | 'ai-core-mlp-xor'
  | 'ai-core-backprop'
  | 'ai-core-vision-cnn'
  | 'ai-core-tokenizer'
  | 'ai-core-embeddings'
  | 'ai-core-attention'
  | 'ai-core-sampling'
  | 'ai-core-diffusion'
  | 'ai-core-alignment'
  | 'ai-core-reasoning'
  | 'ai-core-rag'
  | 'ai-core-lora'
  | 'ai-core-agents'
  | 'ai-core-safety';

export type AiTerminologyCategory =
  | 'Core Paradigms'
  | 'Classical ML'
  | 'Neural Nets & Vision'
  | 'NLP & Tokenization'
  | 'Transformers & LLMs'
  | 'Generative & Multimodal'
  | 'Alignment & Reasoning'
  | 'RAG, Agents & Safety';

export interface AiTerminologyEntry {
  id: string;
  term: string;
  acronymExpansion?: string;
  category: AiTerminologyCategory;
  plainEnglish: string;
  deepTechnical: string;
  relatedTerms: string[];
  lessonSlug: string;
}

export type SimulatorId =
  | AiCoreSimulatorId
  | DatabaseLabId
  | OsLabId
  | InferenceLabId
  | HpcLabId
  | 'estimation'
  | 'scaling'
  | 'dns-routing'
  | 'cdn-edge'
  | 'api-protocols'
  | 'auth-security'
  | 'load-balancer'
  | 'rate-limiter'
  | 'circuit-breaker'
  | 'storage-engine'
  | 'caching'
  | 'consistent-hashing'
  | 'replication-quorum'
  | 'search-indexing'
  | 'object-storage'
  | 'cdc-analytics'
  | 'clocks-locks'
  | 'cap-pacelc'
  | 'raft-consensus'
  | 'message-queue'
  | 'saga-2pc'
  | 'slo-hedging'
  | 'observability-tracing'
  | 'multi-region-cells'
  | 'url-shortener'
  | 'chat-system'
  | 'news-feed'
  | 'video-streaming'
  | 'payments-ledger'
  | 'uber-dispatch'
  | 'ticketmaster-booking'
  | 'llm-rag-gateway'
  | 'cpu-pipeline'
  | 'thermal-cooler'
  | 'gpu-parallel'
  | 'ram-channels'
  | 'nvme-nand'
  | 'hdd-mechanics'
  | 'motherboard-bus'
  | 'uefi-boot'
  | 'pcie-lanes'
  | 'psu-rails'
  | 'chassis-airflow'
  | 'display-io'
  | 'dsa-big-o'
  | 'dsa-bit-manipulation'
  | 'dsa-math-sieve'
  | 'dsa-arrays-memory'
  | 'dsa-two-pointers'
  | 'dsa-sliding-window'
  | 'dsa-linked-list'
  | 'dsa-stacks-queues'
  | 'dsa-hash-table'
  | 'dsa-binary-search'
  | 'dsa-sorting-arena'
  | 'dsa-linear-sort'
  | 'dsa-binary-tree'
  | 'dsa-bst-avl'
  | 'dsa-heap-pq'
  | 'dsa-trie'
  | 'dsa-string-matching'
  | 'dsa-segment-tree'
  | 'dsa-fenwick-tree'
  | 'dsa-probabilistic-ds'
  | 'dsa-graphs-bfs-dfs'
  | 'dsa-shortest-paths'
  | 'dsa-topo-union-find'
  | 'dsa-mst-flow'
  | 'dsa-backtracking'
  | 'dsa-greedy-huffman'
  | 'dsa-dp-foundations'
  | 'dsa-dp-classic';

export type Hardware3DModelId =
  | 'full-pc'
  | 'cpu'
  | 'cooler'
  | 'gpu'
  | 'ram'
  | 'nvme'
  | 'hdd'
  | 'motherboard'
  | 'bios-chipset'
  | 'pcie-nic'
  | 'psu'
  | 'chassis'
  | 'display-io';

export interface HardwareSubPart {
  id: string;
  name: string;
  role: string;
  where: string;
  significance: string;
  specs: string;
  colorHex: string;
}

export interface HardwareAnatomy {
  modelId: Hardware3DModelId;
  whereItLives: string;
  whyItMatters: string;
  failureSymptoms: string[];
  subParts: HardwareSubPart[];
}

export type Difficulty = 'Foundational' | 'Intermediate' | 'Advanced';

export interface ExperimentStep {
  id: string;
  title: string;
  instruction: string;
  observation: string;
}

export interface LessonSection {
  id: string;
  title: string;
  paragraphs: string[];
  callout?: {
    kind: 'insight' | 'warning' | 'formula';
    title: string;
    body: string;
  };
  bullets?: string[];
}

export interface TradeOffRow {
  approach: string;
  pros: string;
  cons: string;
  bestFor: string;
}

export interface ProductionCase {
  company: string;
  system: string;
  detail: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CodeBlueprint {
  title: string;
  language: string;
  caption: string;
  code: string;
}

export interface EverydayAnalogy {
  title: string;
  story: string;
  mapping: Array<{ concept: string; realWorld: string }>;
}

export interface PredictPrompt {
  question: string;
  options: string[];
  correctIndex: number;
  reveal: string;
}

export interface ComplexityProfile {
  timeBest: string;
  timeAvg: string;
  timeWorst: string;
  space: string;
  scaleExample?: string;
  note?: string;
}

export interface ArchitectureProfile {
  readLatency: string;
  writeLatency: string;
  throughputCeiling: string;
  stateFootprint: string;
  blastRadius: string;
  scaleBenchmark?: string;
}

export interface InterviewBlueprint {
  functionalReqs: string[];
  nonFunctionalReqs: string[];
  capacityMath: string[];
  apiContracts: string[];
  dataSchema: string[];
  staffDeepDives: string[];
}

export type VisualSchematicKind =
  | 'aos-soa'
  | 'aosoa-tile'
  | 'hot-cold-split'
  | 'cache-align'
  | 'loop-interchange'
  | 'cache-blocking'
  | 'loop-fusion'
  | 'streaming-store'
  | 'ilp-accumulators'
  | 'fma-strength'
  | 'branchless-mask'
  | 'restrict-aliasing'
  | 'numa-first-touch'
  | 'thread-affinity'
  | 'false-sharing-pad'
  | 'thread-privatization'
  | 'gpu-coalescing'
  | 'bank-conflict-pad'
  | 'gpu-kernel-fusion'
  | 'cp-async-pipeline'
  | 'tensor-core-mma'
  | 'iterative-refinement'
  | 'register-occupancy'
  | 'warp-shuffle'
  | 'sparse-sell-c'
  | 'morton-reordering'
  | 'temporal-blocking'
  | 'fmm-fft-cut'
  | 'mpi-async-overlap'
  | 'gpudirect-rdma'
  | 'message-aggregation'
  | 'collective-io-striping';

export interface VisualTechniqueCard {
  id: string;
  name: string;
  bottleneck: string;
  speedup: string;
  beforeLabel: string;
  afterLabel: string;
  schematic: VisualSchematicKind;
  visualExplanation: string;
  whenToUse: string;
  codeSnippet: string;
  codeLanguage: string;
}

export interface ConceptLesson {
  id: string;
  slug: string;
  moduleId: string;
  order: number;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  simulatorId: SimulatorId;
  tags: string[];
  mentalModel: string;
  glossary?: Record<string, string>;
  beginnerSummary?: string;
  everydayAnalogy?: EverydayAnalogy;
  predictPrompt?: PredictPrompt;
  complexity?: ComplexityProfile;
  architectureProfile?: ArchitectureProfile;
  interviewBlueprint?: InterviewBlueprint;
  feynmanPrompt?: string;
  keyTakeaways: string[];
  experiments: ExperimentStep[];
  sections: LessonSection[];
  codeBlueprint?: CodeBlueprint;
  codeBlueprints?: CodeBlueprint[];
  visualTechniques?: VisualTechniqueCard[];
  hardwareAnatomy?: HardwareAnatomy;
  tradeOffs: TradeOffRow[];
  productionCases: ProductionCase[];
  quiz: QuizQuestion[];
}

export interface CourseModule {
  id: string;
  order: number;
  title: string;
  description: string;
  accentColor: string;
}

export interface GraphEdge {
  from: string; // lesson slug
  to: string;   // lesson slug
  label: string;
}

export interface Track {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  tagline: string;
  description: string;
  accentColor: string;
  has3DExplorer?: boolean;
  explorer3DLabel?: string;
  defaultDepth?: 'beginner' | 'full';
  status: 'active' | 'coming-soon';
  modules: CourseModule[];
  lessons: ConceptLesson[];
  graphEdges: GraphEdge[];
}
