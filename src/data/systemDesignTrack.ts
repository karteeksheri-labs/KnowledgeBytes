import type { Track } from '@/types/course';
import { module1Lessons } from './lessons/module1Foundations';
import { module2Lessons } from './lessons/module2Traffic';
import { module3Lessons } from './lessons/module3Storage';
import { module4Lessons } from './lessons/module4Distributed';
import { module5Lessons } from './lessons/module5CaseStudies';

export const systemDesignTrack: Track = {
  id: 'system-design',
  slug: 'system-design',
  title: 'System Design: Visual Interactive Course',
  shortTitle: 'System Design',
  category: 'Distributed Architecture',
  tagline: 'Master scalable architecture from first principles through live simulators.',
  description:
    'A complete 5-module, 18-lab engineering curriculum covering capacity estimation, networking, storage engines, distributed consensus, and real-world architecture case studies.',
  accentColor: '#2563eb',
  has3DExplorer: false,
  status: 'active',
  modules: [
    {
      id: 'foundations',
      order: 1,
      title: 'Foundations & Scale Mindset',
      description: 'Latency math, stateless horizontal scale, DNS routing, and global edge CDNs.',
      accentColor: '#2563eb',
    },
    {
      id: 'traffic',
      order: 2,
      title: 'Traffic Management & Networking',
      description: 'Load balancing algorithms, rate limiting, backpressure, and circuit breakers.',
      accentColor: '#0891b2',
    },
    {
      id: 'storage',
      order: 3,
      title: 'Data Storage, Caching & Indexing',
      description: 'B-Trees vs. LSM-Trees, caching strategies, consistent hashing, and quorums.',
      accentColor: '#059669',
    },
    {
      id: 'distributed',
      order: 4,
      title: 'Distributed Systems & Async Flows',
      description: 'CAP/PACELC trade-offs, Raft consensus, Kafka-style streaming, and Sagas.',
      accentColor: '#7c3aed',
    },
    {
      id: 'case-studies',
      order: 5,
      title: 'Real-World Architecture Case Studies',
      description: 'End-to-end interactive system designs: URL Shortener, Chat, and News Feed.',
      accentColor: '#d97706',
    },
  ],
  lessons: [
    ...module1Lessons,
    ...module2Lessons,
    ...module3Lessons,
    ...module4Lessons,
    ...module5Lessons,
  ],
  graphEdges: [
    { from: 'latency-throughput-estimation', to: 'vertical-horizontal-scaling', label: 'drives' },
    { from: 'latency-throughput-estimation', to: 'cdns-edge-caching', label: 'reduces RTT' },
    { from: 'vertical-horizontal-scaling', to: 'load-balancing-algorithms', label: 'requires' },
    { from: 'dns-anycast-routing', to: 'cdns-edge-caching', label: 'routes to' },
    { from: 'dns-anycast-routing', to: 'load-balancing-algorithms', label: 'forwards to' },
    { from: 'load-balancing-algorithms', to: 'rate-limiting-backpressure', label: 'protects' },
    { from: 'rate-limiting-backpressure', to: 'api-gateways-circuit-breakers', label: 'pairs with' },
    { from: 'vertical-horizontal-scaling', to: 'caching-strategies-eviction', label: 'externalizes state' },
    { from: 'cdns-edge-caching', to: 'caching-strategies-eviction', label: 'shares patterns' },
    { from: 'btrees-vs-lsm-trees', to: 'sharding-consistent-hashing', label: 'scales across' },
    { from: 'caching-strategies-eviction', to: 'sharding-consistent-hashing', label: 'partitions via' },
    { from: 'sharding-consistent-hashing', to: 'replication-quorums', label: 'pairs with' },
    { from: 'replication-quorums', to: 'cap-theorem-pacelc', label: 'formalizes' },
    { from: 'cap-theorem-pacelc', to: 'raft-consensus-leader-election', label: 'implements CP' },
    { from: 'api-gateways-circuit-breakers', to: 'message-queues-event-streaming', label: 'decouples via' },
    { from: 'message-queues-event-streaming', to: 'distributed-transactions-sagas', label: 'powers' },
    { from: 'caching-strategies-eviction', to: 'design-url-shortener', label: '100:1 reads' },
    { from: 'message-queues-event-streaming', to: 'design-url-shortener', label: 'async clicks' },
    { from: 'load-balancing-algorithms', to: 'design-real-time-chat', label: 'WebSockets' },
    { from: 'message-queues-event-streaming', to: 'design-real-time-chat', label: 'pub/sub' },
    { from: 'caching-strategies-eviction', to: 'design-social-news-feed', label: 'Redis feeds' },
    { from: 'sharding-consistent-hashing', to: 'design-social-news-feed', label: 'scales timelines' },
  ],
};

export const upcomingTracks = [
  {
    id: 'database-internals',
    title: 'Database Internals',
    tagline: 'MVCC, lock managers, query planners, and WAL recovery.',
    modulesCount: 4,
  },
  {
    id: 'distributed-ai-infra',
    title: 'Distributed AI & Inference Systems',
    tagline: 'KV-cache paging, continuous batching, GPU parallelism & vector indexes.',
    modulesCount: 5,
  },
];

export function getLessonBySlug(slug: string) {
  return systemDesignTrack.lessons.find((l) => l.slug === slug);
}

export function getModuleById(moduleId: string) {
  return systemDesignTrack.modules.find((m) => m.id === moduleId);
}
