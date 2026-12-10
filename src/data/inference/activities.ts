import { activity } from '../labActivity';

export const inferenceActivities = {
  'ai-tokens': activity('Autoregressive request trace', 'Decode passes', 0, 8, 2, [
    ['Short prompt', 0, 'Prefill processes four prompt tokens and supplies the first output token.'],
    ['Medium prompt', 3, 'Three decode passes extend the output to four tokens.'],
    ['Long prompt', 8, 'The cached context has grown from sixteen positions to twenty-four.'],
  ]),
  'ai-weights': activity('Weight memory planner', 'Parameters (billions)', 1, 16, 7, [
    ['FP16', 7, 'Seven billion two-byte weights occupy 14 GB before overhead.'],
    ['INT8', 7, 'One byte per weight halves the raw footprint.'],
    ['INT4', 8, 'Packing two weights per byte gives a raw footprint of 4 GB.'],
  ]),
  'ai-pages': activity('Paged KV block allocator', 'Cached tokens', 1, 24, 10, [
    ['2-token pages', 9, 'Five physical pages hold nine live tokens and one unused slot.'],
    ['4-token pages', 9, 'Three pages leave three slots free inside the final block.'],
    ['8-token pages', 9, 'Two large pages allocate sixteen slots for nine tokens.'],
  ]),
  'ai-prefix': activity('Prefix cache sharing map', 'Common prefix tokens', 0, 12, 5, [
    ['Two requests', 4, 'Both requests can reference one completed four-token prefix block.'],
    ['Three requests', 7, 'Only the first full block is shared by this allocator.'],
    ['Four requests', 12, 'Three completed blocks are reused by all four requests.'],
  ]),
  'ai-tensor': activity('Tensor-parallel matrix product', 'Input value x₀', 1, 8, 2, [
    ['1 shard', 2, 'One device computes the entire row dot product.'],
    ['2 shards', 3, 'Two independent partial sums must be combined.'],
    ['4 shards', 4, 'Four devices own one weight each and sum four contributions.'],
  ]),
  'ai-pipeline': activity('Pipeline microbatch timeline', 'Microbatches', 1, 8, 4, [
    ['2 stages', 1, 'One microbatch occupies just half the available stage slots.'],
    ['3 stages', 4, 'Four microbatches finish in six balanced pipeline ticks.'],
    ['4 stages', 8, 'Eight microbatches amortize the three fill and drain ticks.'],
  ]),
  'ai-gradient': activity('Distributed gradient reduction', 'Worker A gradient', 1, 8, 4, [
    ['Equal batches', 6, 'Four examples on each worker give a global mean gradient of four.'],
    ['Unequal batches', 6, 'Two examples on A and six on B give a sample-weighted mean of three.'],
    ['Naive mean', 6, 'Averaging the two local means equally gives four and overweights A.'],
  ]),
  'ai-state': activity('Training-state memory map', 'Workers', 1, 8, 2, [
    ['Replicated', 4, 'Each worker retains the full 12 GB modeled training state.'],
    ['Shard optimizer', 4, 'Partitioning eight GB of moments leaves six GB on each worker.'],
    ['Shard all state', 4, 'An even partition leaves three GB of persistent state per worker.'],
  ]),
  'ai-batch': activity('Decode batch scheduler', 'Decode tick', 0, 13, 4, [
    ['Single slot', 5, 'Only one unfinished request can emit a token each tick.'],
    ['Static batch', 4, 'A short request leaves an idle lane while the longest request in its group runs.'],
    ['Continuous', 4, 'New requests occupy released slots at the next iteration boundary.'],
  ]),
  'ai-draft': activity('Speculative token verifier', 'Draft length', 1, 8, 4, [
    ['All match', 4, 'One verification accepts four proposals and supplies a bonus target token.'],
    ['Third differs', 5, 'Two proposals survive and the target supplies a correction at position three.'],
    ['First differs', 6, 'All proposals are discarded. One corrected token still advances the sequence.'],
  ]),
  'ai-index': activity('Inverted-file vector search', 'Lists probed', 1, 4, 1, [
    ['Interior query', 1, 'The closest centroid’s list contains the nearest vector.'],
    ['Boundary query', 2, 'Probing the adjacent list recovers the exact nearest neighbor.'],
    ['Distant query', 4, 'Scanning all four lists matches exhaustive search.'],
  ]),
  'ai-serve': activity('Capstone · Replica serving trace', 'Elapsed ticks', 0, 20, 5, [
    ['1 replica', 6, 'A long prompt queues later requests behind one busy worker.'],
    ['2 replicas', 8, 'Two model copies process independent requests concurrently.'],
    ['3 replicas', 12, 'Extra replicas reduce waiting but each requires a complete set of weights.'],
  ]),
};
export type InferenceLabId = keyof typeof inferenceActivities;
