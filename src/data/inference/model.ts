import { lessonFactory } from '../visualLesson';
import { inferenceActivities } from './activities';
const lesson = lessonFactory(inferenceActivities, 'Distributed AI');

export const modelLessons = [
  lesson('ai-execution', 1, 'Foundational', {
    id: 'ai-tokens', title: 'From prompt to first token', subtitle: 'Separate prompt prefill from the decode passes that extend a response.',
    intuition: 'Read the whole question once, choose the next word fragment, then use that choice to decide what follows.',
    model: 'In a decoder-only transformer, prefill processes known prompt positions with causal attention. The last prompt position supplies logits for the first generated token. Later passes depend on the tokens already selected.',
    terms: { Token: 'A discrete vocabulary item produced by tokenization.', Tokenizer: 'A mapping between text and a sequence of token IDs.', Embedding: 'A vector representation associated with a token or other input.', Logits: 'Unnormalized scores over possible next tokens.', Prefill: 'Processing the known prompt to build its cache and compute the first next-token scores.', Decode: 'Incrementally consuming generated tokens to predict further tokens.', 'Causal attention': 'An attention pattern in which a position can use only itself and earlier positions.' },
    takeaways: ['Known prompt positions can be processed together within a layer.', 'Each newly chosen output becomes input to the next decode pass.'],
    deepDive: ['Count outputs and cached positions', 'Start with eight prompt tokens. Prefill computes their cached keys and values and emits the first sampled token. Three more passes consume three generated tokens, so eleven positions are cached and four output tokens have been emitted.', 'Time to first token includes queueing, preprocessing and prefill. The time between later tokens describes streaming pace. A single end-to-end latency number can hide a long initial pause or slow subsequent decoding.'],
    prediction: ['How many outputs exist just after prefill in this trace?', ['Zero', 'One', 'As many as prompt positions'], 1, 'The final prompt position already yields the first next-token prediction.'],
    approaches: [['Greedy choice', 'Deterministic highest-scoring token', 'Limited diversity', 'Repeatable traces'], ['Sampling', 'Controls output diversity', 'Randomness complicates comparisons', 'Creative generation']],
    cases: [['Chat assistant', 'Streaming response', 'The interface can display the first emitted token while later passes continue.'], ['Summarization', 'Long input', 'A lengthy document can make prefill a large part of time to first token.']],
    questions: [
      ['Which phase processes the known prompt positions?', 'Prefill', 'Decode only', 'Vector indexing', 'Prefill builds initial state for generation.'],
      ['Which quantity does the model produce before a token is selected?', 'Logits', 'A physical GPU address', 'A document index', 'Next-token scores feed the selection rule.'],
      ['Eight prompt tokens and three decode passes cache how many positions here?', 'Eleven', 'Twelve', 'Eight', 'Each additional pass consumes and caches one preceding output.'],
    ],
  }),
  lesson('ai-execution', 2, 'Foundational', {
    id: 'ai-weights', title: 'Weights, precision & device memory', subtitle: 'Pack parameters into a fixed accelerator budget and inspect the space left for serving.',
    intuition: 'The same number of entries fits in fewer boxes when each entry uses fewer bits.',
    model: 'Raw weight storage equals parameter count times bits per parameter divided by eight. Deployment also needs quantization metadata, activation storage, KV memory and temporary buffers.',
    terms: { Parameter: 'A learned numerical value such as a matrix weight.', Precision: 'The numerical representation and available significant bits.', FP16: 'A 16-bit floating-point format.', INT8: 'An eight-bit integer representation.', INT4: 'A four-bit integer representation, often packed two values per byte.', Quantization: 'Representing values with a smaller set of numerical levels, commonly with scales.', HBM: 'High-bandwidth memory attached to an accelerator.', Activation: 'An intermediate value computed during model execution.' },
    takeaways: ['Use explicit byte units when comparing capacity. This planner uses decimal GB.', 'A model fitting by raw weight count alone can still exceed the device budget during inference.'],
    deepDive: ['Build a memory budget', 'Seven billion FP16 weights need fourteen billion bytes. INT8 reduces the raw weights to seven billion bytes. The per-group scales used to map integers back to approximate values add storage. Some layers may stay in higher precision.', 'The planner fixes a 32 GB device and excludes all non-weight allocations. A practical deployment measures peak live memory with its intended context and concurrency, then compares accuracy and latency on representative inputs. Lower precision only improves throughput when supported kernels exploit it.'],
    prediction: ['Which raw footprint fits eight billion packed INT4 weights?', ['4 GB', '8 GB', '32 GB'], 0, 'Eight billion times half a byte equals four billion bytes.'],
    approaches: [['Higher precision', 'Simpler numerical baseline', 'Larger memory traffic and footprint', 'Quality-sensitive baselines'], ['Weight quantization', 'Smaller parameter footprint', 'Calibration or quality trade-offs', 'Capacity-limited serving']],
    cases: [['Edge inference', 'Limited memory', 'Weight compression can leave space for the runtime and activations.'], ['Model serving', 'Quality evaluation', 'Compare task accuracy and generation behavior before adopting a lower-precision checkpoint.']],
    questions: [
      ['One FP16 weight occupies how many bytes?', 'Two', 'Four', 'Sixteen', 'Sixteen bits divided by eight is two.'],
      ['What grows with request context even if the weights stay fixed?', 'KV cache', 'Parameter count', 'Vocabulary definition', 'Additional sequence positions require cached state.'],
      ['Why can actual INT4 memory exceed the raw estimate?', 'Scales, alignment and higher-precision tensors', 'Every token duplicates all weights', 'INT4 always uses four bytes', 'Metadata and implementation details add capacity requirements.'],
    ],
  }),
  lesson('ai-cache', 3, 'Intermediate', {
    id: 'ai-pages', title: 'KV-cache paging & fragmentation', subtitle: 'Map a growing token sequence onto scattered physical cache blocks.',
    intuition: 'A long sequence can use separate shelves if a directory records the order of its pieces.',
    model: 'Attention reuses keys and values from earlier positions. A block table maps logical sequence blocks to physical KV storage, so growth does not require one contiguous reservation.',
    terms: { 'KV cache': 'Stored attention keys and values for past tokens.', 'Logical block': 'A consecutive group of positions in sequence order.', 'Physical block': 'A storage allocation that can back one logical KV block.', 'Block table': 'A sequence-specific mapping from logical to physical blocks.', PagedAttention: 'An attention approach that reads KV data through a paged layout.', 'Internal fragmentation': 'Unused capacity inside an allocated block.', 'KV head': 'A key/value projection head whose state is cached at each layer and position.' },
    takeaways: ['Allocated slots round up to a whole number of pages.', 'Token-slot counts convert to bytes only after specifying layers, KV heads, head dimension and element size.'],
    deepDive: ['Size the growing cache', 'For one sequence without sharing, per-token KV bytes are 2 × layers × KV heads × head dimension × bytes per element. The factor two accounts for keys and values. In the diagram a slot represents one position across this state.', 'With block size four and nine positions, logical blocks 0, 1 and 2 can map to physical pages 5, 1 and 9. Attention must interpret them in logical order. Three tail slots remain unused even though the physical pages need not be adjacent.'],
    prediction: ['How many four-token blocks does a nine-token cache occupy?', ['Two', 'Three', 'Nine'], 1, 'Two full blocks hold eight positions and a third holds the ninth.'],
    approaches: [['Small blocks', 'Less tail waste', 'More table entries', 'Many short sequences'], ['Large blocks', 'Fewer mapping entries', 'Greater final-block waste', 'Long uniform sequences']],
    cases: [['LLM runtime', 'Growing generations', 'A request obtains another physical block when it crosses a block boundary.'], ['Capacity planning', 'Concurrent sessions', 'The allocator tracks live blocks across sessions as outputs grow and finish.']],
    questions: [
      ['Which structure preserves a sequence’s logical order?', 'Block table', 'Device clock', 'Tokenizer vocabulary', 'The table locates each logical block’s physical data.'],
      ['Two eight-token blocks holding nine tokens waste how many slots?', 'Seven', 'One', 'Eight', 'Sixteen allocated minus nine live equals seven.'],
      ['Why keep KV state?', 'Reuse previous keys and values during attention', 'Eliminate all attention reads', 'Store every candidate output string', 'Caching avoids recomputing prior projections for each generation step.'],
    ],
  }),
  lesson('ai-cache', 4, 'Intermediate', {
    id: 'ai-prefix', title: 'Prefix reuse & cache ownership', subtitle: 'Share completed prefix blocks across requests and count physical allocations.',
    intuition: 'Several annotated copies of a manual can point to the same unchanged opening pages and keep their own later pages.',
    model: 'Matching initial tokens with equivalent model state can reuse cached prefix computations. Shared read-only blocks need lifetime tracking and writable continuations require private ownership.',
    terms: { 'Prefix caching': 'Reusing previously computed KV state for a matching initial sequence.', 'Cache key': 'The identity used to determine whether a cached result is compatible.', 'Reference count': 'The number of outstanding owners of a block.', 'Copy-on-write': 'Making a private copy before modifying shared state.', 'Cache eviction': 'Releasing reusable entries under memory pressure.', 'Cache hit': 'A lookup finds compatible cached state.' },
    takeaways: ['A common suffix after different prefixes usually has different KV state.', 'Count unique physical blocks separately from references in each sequence’s table.'],
    deepDive: ['Check identity before reuse', 'All requests in the lab have sixteen positions and four-token blocks. A seven-token common prefix shares one full block. The allocator leaves the partial block private. Three requests therefore occupy one shared block plus three private blocks per request, or ten blocks.', 'A real key can depend on model revision, adapters, token IDs and positions. Cache sharing policy must also respect isolation boundaries. When the final owner releases a block, the allocator can reclaim it or retain it for future compatible requests.'],
    prediction: ['Four requests share three full blocks each. How many duplicate blocks are saved?', ['Three', 'Nine', 'Twelve'], 1, 'Each shared block replaces four copies with one, saving three copies per block.'],
    approaches: [['Share full blocks', 'Simple immutable boundaries', 'Partial matches leave unused potential', 'Common system prompts'], ['Private cache', 'Simple ownership', 'Duplicates prefix work', 'Distinct or isolated prompts']],
    cases: [['Assistant service', 'Common instructions', 'Repeated system prompts can reuse compatible prefix state.'], ['Document Q&A', 'Repeated source passage', 'Questions following one unchanged document may reuse its computed prefix.']],
    questions: [
      ['Can matching final words alone establish a KV hit?', 'No, preceding context affects state', 'Yes, if vocabulary is shared', 'Yes, if lengths match', 'Causal attention conditions each position on the earlier sequence.'],
      ['What protects a block while several requests reference it?', 'Ownership or reference tracking', 'Identical output length', 'The sampling temperature alone', 'Reclamation must wait until no live owner needs the block.'],
      ['How many full four-token blocks can seven common tokens share here?', 'One', 'Two', 'Seven', 'This policy shares completed blocks only.'],
    ],
  }),
];
