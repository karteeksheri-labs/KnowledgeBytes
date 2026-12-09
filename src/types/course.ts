export type SimulatorId =
  | 'estimation'
  | 'scaling'
  | 'dns-routing'
  | 'cdn-edge'
  | 'load-balancer'
  | 'rate-limiter'
  | 'circuit-breaker'
  | 'storage-engine'
  | 'caching'
  | 'consistent-hashing'
  | 'replication-quorum'
  | 'cap-pacelc'
  | 'raft-consensus'
  | 'message-queue'
  | 'saga-2pc'
  | 'url-shortener'
  | 'chat-system'
  | 'news-feed';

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
  keyTakeaways: string[];
  experiments: ExperimentStep[];
  sections: LessonSection[];
  codeBlueprint?: CodeBlueprint;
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
  tagline: string;
  description: string;
  status: 'active' | 'coming-soon';
  modules: CourseModule[];
  lessons: ConceptLesson[];
  graphEdges: GraphEdge[];
}
