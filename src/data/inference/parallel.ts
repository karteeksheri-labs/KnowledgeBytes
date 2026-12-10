import { lessonFactory } from '../visualLesson';
import { inferenceActivities } from './activities';
const lesson = lessonFactory(inferenceActivities, 'Distributed AI');

export const parallelLessons = [
  lesson('ai-parallel', 5, 'Intermediate', {
    id: 'ai-tensor', title: 'Tensor parallelism & collectives', subtitle: 'Shard one matrix row across devices and combine their contributions to recover its output.',
    intuition: 'Give each worker a different part of a shopping receipt. Add their subtotals to get the same final price.',
    model: 'Tensor parallelism partitions an operation within a layer. When the contraction dimension is split, each device computes a partial output that must be reduced across the group.',
    terms: { Tensor: 'A multidimensional numerical array.', 'Tensor parallelism': 'Partitioning tensor operations within a model layer across devices.', Shard: 'A partition of weights, activations or another tensor.', 'All-reduce': 'Combine contributions from a group and return the combined value to each participant.', 'All-gather': 'Collect and concatenate disjoint contributions on each participant.', Collective: 'A coordinated operation across a communication group.', Interconnect: 'The device links carrying activation or collective traffic.' },
    takeaways: ['Identify which tensor dimension was partitioned before choosing a collective.', 'A correct sharded computation preserves the mathematical output, subject to floating-point rounding.'],
    deepDive: ['Reassemble a dot product', 'The inputs are [x₀, 2, 1, 3] and the weights are [1, 2, 3, 4]. Splitting the input dimension gives independent partial sums. At x₀ = 3, two devices produce 7 and 15. Their sum is 22, identical to the unpartitioned dot product.', 'A split across output features instead produces distinct output slices, which may stay partitioned or be gathered later. Communication can dominate small operations. Placing tightly communicating shards on fast links helps sustain throughput.'],
    prediction: ['Two shards own disjoint input features of one dot product. How do their outputs combine?', ['Concatenate two predictions', 'Sum partial products', 'Select the larger result'], 1, 'Each shard contributes terms to the same scalar output.'],
    approaches: [['Tensor sharding', 'Splits large layers', 'Frequent collective traffic', 'Layers too large for one device'], ['Model replicas', 'Independent request execution', 'Duplicates the full weights', 'Models that fit per replica']],
    cases: [['Transformer layer', 'Projection matrix', 'Devices own complementary parts of a linear transformation.'], ['Distributed training', 'Gradient synchronization', 'Data-parallel workers aggregate gradients after processing different examples.']],
    questions: [
      ['What does four-way splitting do to this four-weight row?', 'One weight per shard', 'Four weights per shard', 'One output token per shard', 'The modeled input dimension has four elements.'],
      ['What does all-gather do?', 'Collects disjoint pieces at all participants', 'Sums all pieces elementwise', 'Schedules new prompts', 'Gather preserves pieces instead of reducing their values.'],
      ['At x₀ = 4, what is the output?', '23', '19', '27', '4 + 2×2 + 1×3 + 3×4 = 23.'],
    ],
  }),
  lesson('ai-parallel', 6, 'Intermediate', {
    id: 'ai-pipeline', title: 'Pipeline stages & microbatches', subtitle: 'Send independent microbatches through a partitioned model and inspect idle stage slots.',
    intuition: 'An assembly line can work on several items at once, though each item must still visit each station.',
    model: 'Pipeline parallelism partitions consecutive layers into stages. With balanced one-tick stages, P stages and M independent microbatches complete a forward wave in M + P − 1 ticks.',
    terms: { 'Pipeline parallelism': 'Placing successive model stages on different devices.', Microbatch: 'A smaller group of inputs scheduled as one unit.', 'Pipeline bubble': 'An idle stage-time slot caused by dependencies or imbalance.', 'Activation transfer': 'Moving intermediate layer outputs between stages.', 'Stage imbalance': 'Unequal service times that constrain a pipeline’s steady-state rate.', Throughput: 'Completed work per unit time.' },
    takeaways: ['More microbatches amortize fill and drain costs.', 'The slowest stage sets the steady-state bottleneck in an imbalanced pipeline.'],
    deepDive: ['Read a wavefront', 'Microbatch one reaches stage three in tick three. During that tick, stage two can handle microbatch two and stage one microbatch three. Four batches on three stages finish in six ticks and occupy twelve of eighteen available stage slots.', 'These are independent forward jobs with balanced stages and no transfer cost. Autoregressive output for one request still depends on its previous token. Training schedules additionally coordinate backward passes and activation memory.'],
    prediction: ['Four microbatches traverse three equal stages. How many ticks?', ['Four', 'Six', 'Twelve'], 1, 'The first batch needs three ticks and each subsequent batch finishes one tick later.'],
    approaches: [['Few microbatches', 'Less scheduling and buffering', 'Large fill and drain fraction', 'Low concurrency'], ['Many microbatches', 'Higher stage utilization', 'More in-flight state', 'Sufficient independent work']],
    cases: [['Model partitioning', 'Layer groups', 'Successive groups can reside on different accelerators.'], ['Capacity testing', 'Stage imbalance', 'A slower middle stage can stall both its producers and consumers.']],
    questions: [
      ['Which state must cross a forward stage boundary?', 'Intermediate activations', 'All model weights every tick', 'The complete vector index', 'The next stage consumes the previous stage’s outputs.'],
      ['One batch and four balanced stages give what utilization?', '25%', '50%', '100%', 'Four useful slots out of sixteen stage-time slots are occupied.'],
      ['What does a blank slot in the balanced trace represent?', 'A pipeline bubble', 'A lost input', 'A quantized weight', 'A stage is waiting for work or has drained its last input.'],
    ],
  }),
  lesson('ai-scheduling', 9, 'Intermediate', {
    id: 'ai-batch', title: 'Continuous batching & admission', subtitle: 'Refill a decode lane the moment a short request finishes and compare slot utilization.',
    intuition: 'A free seat can take the next passenger immediately if the whole row does not have to leave together.',
    model: 'Iteration-level scheduling lets a serving runtime change batch membership at decode boundaries. Completed requests release capacity for waiting work.',
    terms: { Batch: 'Requests processed together in one execution step.', 'Continuous batching': 'Updating batch membership between generation iterations.', 'Static batching': 'Keeping a group together until all its requests finish in this model.', Admission: 'Allowing a waiting request to consume execution and memory capacity.', 'Head-of-line blocking': 'Delay to ready work caused by earlier work in a queue or group.', 'Token budget': 'A bound on token work or state admitted by a scheduling policy.' },
    takeaways: ['Compare useful token emissions with available slot-ticks.', 'Real admission must account for KV capacity and prefill work as well as free decode slots.'],
    deepDive: ['Watch the first slot release', 'All six prompts have finished prefill. A needs four tokens and B only one. After the first tick B is done. A static two-slot batch leaves B’s lane unused until A finishes, whereas continuous scheduling can immediately start C on tick two.', 'The lab assumes equal-cost token steps. Actual service varies with context length and batch composition. Chunked prefill can prevent one large prompt from monopolizing a step, but its scheduling policy must balance first-token latency against ongoing stream cadence.'],
    prediction: ['B finishes after one token while A still needs three. When can C start with continuous batching?', ['Next decode tick', 'After A completes', 'Only when every queue is empty'], 0, 'The scheduler can replace B at the next iteration boundary.'],
    approaches: [['Static groups', 'Simple shapes and coordination', 'Idle lanes with unequal lengths', 'Uniform offline batches'], ['Continuous admission', 'Uses freed capacity early', 'More dynamic state management', 'Mixed-length online traffic']],
    cases: [['Chat serving', 'Variable output lengths', 'A short answer frees a slot while another session continues streaming.'], ['Offline generation', 'Length grouping', 'Grouping similar expected lengths can reduce padding and idle capacity.']],
    questions: [
      ['How many tokens does one busy lane emit per tick here?', 'One', 'Two', 'The whole remaining response', 'The model advances one autoregressive step.'],
      ['What resource can prevent admission despite a free execution lane?', 'KV memory', 'The label of the worker', 'The request’s filename', 'A new sequence needs storage for attention state.'],
      ['What is one consequence of keeping finished slots reserved?', 'Lower slot utilization', 'Higher weight precision', 'Fewer vocabulary entries', 'An available slot contributes no useful token until the group ends.'],
    ],
  }),
  lesson('ai-scheduling', 10, 'Advanced', {
    id: 'ai-draft', title: 'Speculative decoding & verification', subtitle: 'Verify a proposed token sequence, stop at the first mismatch, and commit the accepted prefix.',
    intuition: 'A fast assistant pencils in several words. The editor checks them together and replaces the first word that breaks the sentence.',
    model: 'A draft model proposes several tokens. In the greedy trace, a target pass verifies the draft against its own argmax choices. The first mismatch ends acceptance of that draft path.',
    terms: { 'Draft model': 'A cheaper model or mechanism that proposes candidate continuations.', 'Target model': 'The authoritative model used to verify or correct proposals.', 'Speculative decoding': 'Proposing several future tokens and verifying them with the target.', 'Acceptance rate': 'Fraction of proposed draft tokens accepted under the verification rule.', 'Greedy decoding': 'Choosing the highest-scoring next token at each step.', 'Bonus token': 'An additional target token available when every draft proposal is accepted.' },
    takeaways: ['A mismatch invalidates later proposals conditioned on the rejected token.', 'Real speedup depends on draft cost, verification cost and accepted progress.'],
    deepDive: ['Audit the committed sequence', 'With a five-token proposal and a mismatch at position three, accept the first two and emit the target correction as the third token. Candidates four and five are discarded. With four matching proposals, the verifier can emit all four plus one bonus token.', 'The lab models greedy decoding and ignores stop tokens. Exact speculative sampling for stochastic decoding uses probability-based acceptance and a corrected distribution on rejection. Equality with a sampled target token is not its acceptance rule.'],
    prediction: ['Five proposals differ first at position three. How many tokens does this pass commit?', ['Two', 'Three', 'Five'], 1, 'Two matching proposals plus one target correction advance the sequence by three.'],
    approaches: [['Short drafts', 'Little wasted verification', 'Smaller potential advance', 'Low agreement'], ['Long drafts', 'More progress on full matches', 'Higher draft cost after early rejection', 'High agreement and cheap proposals']],
    cases: [['Code completion', 'Predictable spans', 'A lightweight proposer can often anticipate repeated syntax.'], ['Serving evaluation', 'Mixed prompts', 'Measure accepted tokens per verification and full latency on the actual prompt mix.']],
    questions: [
      ['What happens to proposals after the first rejection?', 'They are discarded', 'They are always committed', 'They become new weights', 'They were conditioned on a prefix the target did not choose.'],
      ['If every one of three draft tokens matches, how many can be committed here?', 'Four', 'Three', 'Two', 'The target supplies one additional token in the all-match case.'],
      ['Which metric directly measures useful progress per target pass?', 'Committed tokens per verification', 'Draft model parameter count alone', 'Number of replicas alone', 'A target pass may advance by one or several tokens.'],
    ],
  }),
];
