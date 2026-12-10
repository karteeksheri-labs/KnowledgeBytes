import type { Track } from '@/types/course';
import { module1Lessons } from './lessons/module1Foundations';
import { module2Lessons } from './lessons/module2Traffic';
import { module3Lessons } from './lessons/module3Storage';
import { module4DataLessons } from './lessons/module4DataSystems';
import { module4Lessons } from './lessons/module4Distributed';
import { module6SreLessons } from './lessons/module6SreResilience';
import { module5Lessons } from './lessons/module5CaseStudies';
import { module8StaffLessons } from './lessons/module8StaffCaseStudies';

export const systemDesignTrack: Track = {
  id: 'system-design',
  slug: 'system-design',
  title: 'System Design: Visual Interactive Course',
  shortTitle: 'System Design',
  category: 'Distributed Architecture',
  tagline: 'Master scalable architecture from first principles to Staff+ case studies through 32 live simulators.',
  description:
    'An industry-standard 8-module, 32-lab curriculum covering scale estimation, API protocols, Zero-Trust auth, traffic engineering, storage engines, search & lakehouses, distributed consensus, SRE resilience, and Staff+ architecture case studies.',
  accentColor: '#2563eb',
  has3DExplorer: false,
  status: 'active',
  modules: [
    {
      id: 'foundations',
      order: 1,
      title: 'Foundations & Scale Mindset',
      description: 'Latency math, stateless horizontal scale, DNS Anycast, and global edge CDNs.',
      accentColor: '#2563eb',
    },
    {
      id: 'traffic',
      order: 2,
      title: 'Protocols, Traffic & Zero-Trust Security',
      description: 'REST/GraphQL/gRPC, OAuth2/JWT/mTLS, load balancing, rate limiting, and circuit breakers.',
      accentColor: '#0891b2',
    },
    {
      id: 'storage',
      order: 3,
      title: 'Data Storage, Caching & Partitioning',
      description: 'B-Trees vs. LSM-Trees, caching strategies, consistent hashing, and quorums.',
      accentColor: '#059669',
    },
    {
      id: 'search-data',
      order: 4,
      title: 'Search, Blob Stores & Data Pipelines',
      description: 'Inverted/HNSW hybrid search, S3 erasure coding, and OLTP-to-OLAP WAL CDC.',
      accentColor: '#0d9488',
    },
    {
      id: 'distributed',
      order: 5,
      title: 'Distributed Consensus, Clocks & Async Flows',
      description: 'Snowflake IDs, fencing locks, CAP/PACELC, Raft consensus, Kafka streaming, and Sagas.',
      accentColor: '#7c3aed',
    },
    {
      id: 'sre-resilience',
      order: 6,
      title: 'Reliability, Observability & Multi-Region SRE',
      description: 'SLOs & tail hedging, OpenTelemetry tracing, cell isolation, and zero-downtime migrations.',
      accentColor: '#db2777',
    },
    {
      id: 'case-studies',
      order: 7,
      title: 'Real-World Architecture Case Studies',
      description: 'End-to-end interview blueprints: URL Shortener, Real-Time Chat, News Feed, and Video Streaming.',
      accentColor: '#d97706',
    },
    {
      id: 'staff-case-studies',
      order: 8,
      title: 'Staff+ FinTech, Geo, Concurrency & AI Systems',
      description: 'Double-entry Payments, Geospatial Ride Dispatch, Flash-Sale Ticketing, and LLM/RAG Gateways.',
      accentColor: '#4f46e5',
    },
  ],
  lessons: [
    ...module1Lessons,
    ...module2Lessons,
    ...module3Lessons,
    ...module4DataLessons,
    ...module4Lessons,
    ...module6SreLessons,
    ...module5Lessons,
    ...module8StaffLessons,
  ],
  graphEdges: [
    // Module 1 -> 2, 3
    { from: 'latency-throughput-estimation', to: 'vertical-horizontal-scaling', label: 'drives' },
    { from: 'latency-throughput-estimation', to: 'cdns-edge-caching', label: 'cuts RTT' },
    { from: 'dns-anycast-routing', to: 'cdns-edge-caching', label: 'routes to' },
    { from: 'dns-anycast-routing', to: 'load-balancing-algorithms', label: 'forwards to' },
    { from: 'vertical-horizontal-scaling', to: 'api-protocols-rest-graphql-grpc', label: 'exposes' },
    { from: 'vertical-horizontal-scaling', to: 'load-balancing-algorithms', label: 'requires' },
    { from: 'vertical-horizontal-scaling', to: 'caching-strategies-eviction', label: 'externalizes state' },

    // Module 2 -> 3, 5
    { from: 'api-protocols-rest-graphql-grpc', to: 'auth-oauth2-jwt-zero-trust', label: 'secures' },
    { from: 'auth-oauth2-jwt-zero-trust', to: 'rate-limiting-backpressure', label: 'quotas per tenant' },
    { from: 'load-balancing-algorithms', to: 'rate-limiting-backpressure', label: 'protects' },
    { from: 'rate-limiting-backpressure', to: 'api-gateways-circuit-breakers', label: 'pairs with' },
    { from: 'api-gateways-circuit-breakers', to: 'message-queues-event-streaming', label: 'decouples via' },

    // Module 3 -> 4, 5
    { from: 'cdns-edge-caching', to: 'caching-strategies-eviction', label: 'shares patterns' },
    { from: 'btrees-vs-lsm-trees', to: 'sharding-consistent-hashing', label: 'scales across' },
    { from: 'caching-strategies-eviction', to: 'sharding-consistent-hashing', label: 'partitions via' },
    { from: 'sharding-consistent-hashing', to: 'replication-quorums', label: 'pairs with' },
    { from: 'btrees-vs-lsm-trees', to: 'full-text-search-vector-indexes', label: 'inverted segments' },
    { from: 'btrees-vs-lsm-trees', to: 'oltp-vs-olap-cdc-lakehouse', label: 'WAL captures' },
    { from: 'sharding-consistent-hashing', to: 'blob-storage-object-stores', label: 'places shards' },

    // Module 4 -> 5, 7, 8
    { from: 'blob-storage-object-stores', to: 'design-video-streaming-pipeline', label: 'stores GOP segments' },
    { from: 'cdns-edge-caching', to: 'design-video-streaming-pipeline', label: 'delivers ABR' },
    { from: 'oltp-vs-olap-cdc-lakehouse', to: 'message-queues-event-streaming', label: 'streams via Kafka' },
    { from: 'full-text-search-vector-indexes', to: 'design-llm-rag-gateway', label: 'powers Hybrid RAG' },

    // Module 5 -> 6, 7, 8
    { from: 'replication-quorums', to: 'cap-theorem-pacelc', label: 'formalizes' },
    { from: 'logical-clocks-snowflake-distributed-locks', to: 'raft-consensus-leader-election', label: 'fencing & terms' },
    { from: 'cap-theorem-pacelc', to: 'raft-consensus-leader-election', label: 'implements CP' },
    { from: 'message-queues-event-streaming', to: 'distributed-transactions-sagas', label: 'powers' },

    // Module 6 SRE connections
    { from: 'api-gateways-circuit-breakers', to: 'slos-error-budgets-tail-latency', label: 'governs SLOs' },
    { from: 'latency-throughput-estimation', to: 'slos-error-budgets-tail-latency', label: 'tail budgets' },
    { from: 'slos-error-budgets-tail-latency', to: 'distributed-tracing-observability', label: 'measures SLIs' },
    { from: 'api-protocols-rest-graphql-grpc', to: 'distributed-tracing-observability', label: 'propagates W3C' },
    { from: 'raft-consensus-leader-election', to: 'multi-region-cell-deployments', label: 'replicates cells' },
    { from: 'distributed-tracing-observability', to: 'multi-region-cell-deployments', label: 'monitors regions' },

    // Case studies (Module 7 & 8)
    { from: 'caching-strategies-eviction', to: 'design-url-shortener', label: '100:1 reads' },
    { from: 'logical-clocks-snowflake-distributed-locks', to: 'design-url-shortener', label: 'Base62 IDs' },
    { from: 'load-balancing-algorithms', to: 'design-real-time-chat', label: 'WebSockets' },
    { from: 'message-queues-event-streaming', to: 'design-real-time-chat', label: 'pub/sub' },
    { from: 'caching-strategies-eviction', to: 'design-social-news-feed', label: 'Redis feeds' },
    { from: 'sharding-consistent-hashing', to: 'design-social-news-feed', label: 'scales timelines' },
    { from: 'distributed-transactions-sagas', to: 'design-payments-ledger', label: 'idempotency & refunds' },
    { from: 'logical-clocks-snowflake-distributed-locks', to: 'design-uber-geospatial-dispatch', label: 'atomic driver locks' },
    { from: 'rate-limiting-backpressure', to: 'design-ticketmaster-booking', label: 'virtual waiting room' },
    { from: 'logical-clocks-snowflake-distributed-locks', to: 'design-ticketmaster-booking', label: 'CAS seat leases' },
    { from: 'rate-limiting-backpressure', to: 'design-llm-rag-gateway', label: 'TPM quotas' },
    { from: 'api-gateways-circuit-breakers', to: 'design-llm-rag-gateway', label: 'provider fallback' },
  ],
};

export function getLessonBySlug(slug: string) {
  return systemDesignTrack.lessons.find((l) => l.slug === slug);
}

export function getModuleById(moduleId: string) {
  return systemDesignTrack.modules.find((m) => m.id === moduleId);
}
