import { lessonFactory } from '../visualLesson';
import { inferenceActivities } from './activities';
const lesson = lessonFactory(inferenceActivities, 'Distributed AI');

export const servingLessons = [
  lesson('ai-serving', 11, 'Advanced', {
    id: 'ai-index', title: 'Vector indexes & retrieval', subtitle: 'Probe inverted lists on a two-dimensional map and compare the result with exact search.',
    intuition: 'Look in the closest neighborhood first. Near a district boundary, the nearest house might be across the line.',
    model: 'An inverted-file vector index assigns vectors to coarse centroids. A query selects nearby lists and ranks their candidates by distance. Increasing the probe count trades search work for potential recall.',
    terms: { 'Vector index': 'A structure for searching vectors by similarity or distance.', Centroid: 'A representative point used to assign vectors to a cluster.', IVF: 'Inverted file index, organizing vectors into lists associated with coarse clusters.', 'Nearest neighbor': 'The indexed vector with minimum distance under the chosen metric.', 'Recall@k': 'Fraction of the exact top-k neighbors recovered by the search.', 'Approximate nearest neighbor': 'Search that may trade exactness for lower work or latency.', RAG: 'Retrieval-augmented generation, which supplies retrieved context to a generator.', Reranking: 'Rescoring retrieved candidates using another model or metric.' },
    takeaways: ['The nearest centroid need not own the nearest individual vector.', 'Measure recall against exact neighbors and record the number of candidates evaluated.'],
    deepDive: ['Miss a neighbor at a boundary', 'For query (3.9, 2), the nearest coarse centroid is (2, 2). Its list contains (3, 2), at distance 0.9. The adjacent list contains (4.1, 2), just 0.2 away. Probing both lists recovers the true nearest point.', 'The lab scores full two-dimensional vectors with Euclidean distance. Production systems may compress vectors, search graph indexes, shard data across machines and merge local candidates. In a retrieval-augmented service, retrieved text adds prompt tokens and can increase prefill cost.'],
    prediction: ['Does probing only the closest centroid guarantee the closest vector?', ['Yes, always', 'No, a neighbor may belong to an adjacent list', 'Only when using four GPUs'], 1, 'The boundary between centroid regions can separate a query from its nearest individual point.'],
    approaches: [['Exhaustive scoring', 'Exact result under the metric', 'Scores every vector', 'Small indexes or evaluation baselines'], ['Inverted lists', 'Can score far fewer vectors', 'May miss neighbors outside probed lists', 'Large searchable collections']],
    cases: [['Semantic search', 'Passage retrieval', 'A query embedding retrieves passages with nearby document embeddings.'], ['Retrieval evaluation', 'Probe tuning', 'Compare recall and candidate counts before choosing an online search budget.']],
    questions: [
      ['What does recall@1 = 0 mean in this lab?', 'The returned vector differs from the exact nearest', 'No vector was returned', 'Every list was scanned', 'The comparison is against the reference top-one result.'],
      ['How many candidates do two three-vector lists contain?', 'Six', 'Two', 'Twelve', 'Each selected list contributes three vectors.'],
      ['Which setting recovers exhaustive search in this uncompressed index?', 'Probe all lists', 'Probe one arbitrary list', 'Use no query vector', 'All vectors are scored with the same exact distance.'],
    ],
  }),
  lesson('ai-serving', 12, 'Advanced', {
    id: 'ai-serve', title: 'Capstone · Serving latency under load', subtitle: 'Route six arriving requests across replicas and separate queueing, prefill, and streaming time.',
    intuition: 'Opening another checkout can shorten the line, but each checkout needs the equipment to serve a customer on its own.',
    model: 'A replica owns a model copy and serves requests independently. Time to first token includes queue delay and prefill. Overall capacity depends on arrivals, service times and how requests are routed.',
    terms: { Replica: 'An independently schedulable model-serving instance.', Routing: 'Choosing a worker or replica for an incoming request.', TTFT: 'Time to first token, measured from request arrival to its first emitted token.', ITL: 'Inter-token latency between consecutive output tokens.', SLO: 'A service-level objective such as a latency target for a chosen fraction of requests.', 'Tail latency': 'Latency near the slow end of a request distribution, often reported as a percentile.', Goodput: 'Rate of useful completed work meeting the specified service criteria.' },
    takeaways: ['Queue time counts toward user-visible TTFT even while the request has no GPU time.', 'Report the population behind a latency metric. Requests still waiting have no observed first token.'],
    deepDive: ['Trace one arrival through completion', 'Requests arrive at ticks 0, 0, 1, 2, 3 and 4. The dispatcher assigns each to the earliest-available replica, preserving input order and breaking ties by replica number. Each request executes its prefill and then decode without sharing a replica.', 'The displayed mean TTFT includes requests that have already produced a token at the selected tick. Move to tick twenty to compare complete populations. Increasing replicas may cut queueing while raising weight memory requirements. Real serving systems can combine replication, sharding, admission limits and continuous batching.'],
    prediction: ['A request waits three ticks and spends two in prefill. What is its TTFT?', ['Two ticks', 'Three ticks', 'Five ticks'], 2, 'Time to first token includes the entire interval from arrival through prefill completion.'],
    approaches: [['More replicas', 'Serves independent requests concurrently', 'Duplicates model memory', 'High arrival rate and a fitting model'], ['Batch within a replica', 'Amortizes work across requests', 'Admission and latency trade-offs', 'Concurrent variable-length generation']],
    cases: [['Interactive endpoint', 'Latency objective', 'Monitor first-token delay and token cadence separately during traffic bursts.'], ['Capacity review', 'Load replay', 'Replay identical arrivals on candidate replica counts and compare completed-request latency and cost.']],
    code: { title: 'Compute first-token latency per request', language: 'pseudocode', caption: 'All timestamps use the same clock. Summarize only after specifying the observation population.', code: 'replica = worker_with_earliest_free_time()\nstart = max(arrival, replica.free_at)\nfirst_token = start + prefill_ticks\nreplica.free_at = first_token + decode_ticks\nttft = first_token - arrival' },
    questions: [
      ['Which interval is excluded from TTFT?', 'Decode after the first token', 'Waiting in the ingress queue', 'Prompt prefill', 'TTFT ends when the first token appears.'],
      ['What is duplicated with three independent full replicas?', 'The model weights', 'Every request’s work by definition', 'The elapsed time axis', 'Each replica can execute the full model for its own requests.'],
      ['Why compare complete request populations?', 'Early measurements can omit still-waiting slow requests', 'All partial means are identical', 'Queueing cannot affect latency', 'Censoring unfinished observations changes what a mean describes.'],
    ],
  }),
];
