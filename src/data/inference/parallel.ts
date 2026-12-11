import { lessonFactory } from '../visualLesson';
import { inferenceActivities } from './activities';
const lesson = lessonFactory(inferenceActivities, 'Distributed AI');

export const parallelLessons = [
  lesson('ai-parallel', 5, 'Intermediate', {
    id: 'ai-tensor', title: 'Tensor parallelism & collectives', subtitle: 'Shard one matrix row across devices and combine their contributions to recover its output.',
    intuition: 'Give each worker a different part of a shopping receipt. Add their subtotals to get the same final price.',
    model: 'Tensor parallelism partitions an operation within a layer. When the contraction dimension is split, each device computes a partial output that must be reduced across the group.',
    analogy: {
      title: 'Two Clerks Summing Left vs. Right Half of a Supermarket Receipt',
      story: 'In a Transformer MLP, **Column-Parallel** splits output columns (`[X·W₁ | X·W₂]`) requiring ZERO immediate sync; feeding that directly into **Row-Parallel** splits input rows across GPUs so each GPU produces a partial vector that combines with ONE `All-Reduce` at the end of the whole block!',
      mapping: [
        { realWorld: 'Splitting receipt columns independently first', concept: 'Column-Parallel Linear (GeLU Safe)' },
        { realWorld: 'Summing partial half-totals at the end', concept: 'Row-Parallel + Single All-Reduce' },
        { realWorld: 'High-speed copper/optical tunnel inside one node', concept: 'NVLink / NVSwitch (900 GB/s vs PCIe)' },
      ],
    },
    feynmanPrompt: 'Explain how Megatron-LM pairs Column-Parallel then Row-Parallel MLP/Attention layers so only ONE All-Reduce occurs per Transformer sub-block.',
    terms: { Tensor: 'A multidimensional numerical array.', 'Tensor parallelism': 'Partitioning tensor operations within a model layer across devices.', Shard: 'A partition of weights, activations or another tensor.', 'All-reduce': 'Combine contributions from a group and return the combined value to each participant.', 'All-gather': 'Collect and concatenate disjoint contributions on each participant.', Collective: 'A coordinated operation across a communication group.', Interconnect: 'The device links carrying activation or collective traffic.' },
    takeaways: ['Identify which tensor dimension was partitioned before choosing a collective.', 'A correct sharded computation preserves the mathematical output, subject to floating-point rounding.'],
    deepDive: ['Reassemble a dot product', 'The inputs are [x₀, 2, 1, 3] and the weights are [1, 2, 3, 4]. Splitting the input dimension gives independent partial sums. At x₀ = 3, two devices produce 7 and 15. Their sum is 22, identical to the unpartitioned dot product.', 'A split across output features instead produces distinct output slices, which may stay partitioned or be gathered later. Communication can dominate small operations. Placing tightly communicating shards on fast links helps sustain throughput.'],
    extraSections: [
      {
        id: 'ai-tensor-megatron-nvlink',
        title: 'Megatron-LM Column-Then-Row Sharding & Why TP Stops at Node Boundaries',
        paragraphs: [
          'If every linear layer synced outputs individually, Tensor Parallelism would stall constantly. Megatron-LM’s key insight puts a **Column-Parallel** projection first (`Y_1 = X·A_1`, `Y_2 = X·A_2`—letting non-linear GeLU/SiLU execute locally with zero communication!) followed by a **Row-Parallel** projection (`Z = Y_1·B_1 + Y_2·B_2`), cutting synchronization to **1 All-Reduce per MLP** and **1 All-Reduce per Attention block**!',
          'Because TP places `All-Reduce` right on the critical path of *every single Transformer layer* (80–160 collectives per generated token!), TP is normally restricted within an NVLink/NVSwitch server (`TP = 4` or `TP = 8`) rather than across slower inter-node InfiniBand.',
        ],
        callout: {
          kind: 'insight',
          title: 'Reduce-Scatter + Sequence Parallelism Overlap',
          body: 'Replacing `All-Reduce` with `Reduce-Scatter → LayerNorm/Dropout (sharded by token) → All-Gather` (Sequence Parallelism) cuts activation memory by `1/TP` cleanly with the exact same byte volume.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Megatron Column-Then-Row Tensor Parallel Forward (PyTorch)',
        language: 'python',
        caption: 'Column shard requires no sync before GeLU; Row shard sums partial results with one all_reduce.',
        code: `import torch
import torch.distributed as dist

def tp_mlp_forward(x, w_col_shard, w_row_shard):
    # 1. Column-parallel: output columns partitioned across ranks -> apply GeLU locally!
    h_shard = torch.nn.functional.gelu(x @ w_col_shard)
    # 2. Row-parallel: contraction dimension split across ranks -> single All-Reduce!
    out_partial = h_shard @ w_row_shard
    dist.all_reduce(out_partial, op=dist.ReduceOp.SUM)
    return out_partial`,
      },
      {
        title: 'Launch Tensor-Parallel LLM Serving Across 8 NVLink GPUs',
        language: 'bash',
        caption: 'Shard Llama-3 70B across 8 local H100s with Tensor Parallelism and verify NVLink topology.',
        code: `# Check inter-GPU NVLink interconnect speed before launching TP=8
nvidia-smi topo -m

# Serve 70B FP16 with 8-way intra-node Tensor Parallelism
vllm serve meta-llama/Llama-3.1-70B-Instruct --tensor-parallel-size 8`,
      },
    ],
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
    analogy: {
      title: 'Car Wash Assembly Tunnel vs. Washing Four Toy Cars One After Another',
      story: 'If 4 stations (Pipeline Stages) each take 1 minute, sending 1 car leaves 3 stations empty 75% of the time! Splitting a big batch into 16 small Microbatches keeps all 4 stations humming simultaneously—leaving tiny empty ramps (`Pipeline Bubble`) only at startup and drain.',
      mapping: [
        { realWorld: 'Consecutive stations owning layers 1–20, 21–40...', concept: 'Pipeline Stages (P)' },
        { realWorld: 'Splitting batch into M small cars', concept: 'Microbatches (M ≫ P Shrinks Bubble)' },
        { realWorld: 'Idle stations while line fills/drains', concept: 'Pipeline Bubble = (P−1)/(M+P−1)' },
      ],
    },
    feynmanPrompt: 'Derive the pipeline bubble fraction `(P − 1) / (M + P − 1)`, and contrast 1F1B training schedules against GPipe.',
    terms: { 'Pipeline parallelism': 'Placing successive model stages on different devices.', Microbatch: 'A smaller group of inputs scheduled as one unit.', 'Pipeline bubble': 'An idle stage-time slot caused by dependencies or imbalance.', 'Activation transfer': 'Moving intermediate layer outputs between stages.', 'Stage imbalance': 'Unequal service times that constrain a pipeline’s steady-state rate.', Throughput: 'Completed work per unit time.' },
    takeaways: ['More microbatches amortize fill and drain costs.', 'The slowest stage sets the steady-state bottleneck in an imbalanced pipeline.'],
    deepDive: ['Read a wavefront', 'Microbatch one reaches stage three in tick three. During that tick, stage two can handle microbatch two and stage one microbatch three. Four batches on three stages finish in six ticks and occupy twelve of eighteen available stage slots.', 'These are independent forward jobs with balanced stages and no transfer cost. Autoregressive output for one request still depends on its previous token. Training schedules additionally coordinate backward passes and activation memory.'],
    extraSections: [
      {
        id: 'ai-pipeline-1f1b-bubble',
        title: 'Bubble Math, GPipe vs. 1F1B Memory & Interleaved Schedules',
        paragraphs: [
          'Because only point-to-point activation tensors cross stage boundaries (`O(batch × seq × hidden)`—far smaller than all-reduce collectives!), Pipeline Parallelism works cleanly *across* nodes over slower InfiniBand/Ethernet.',
          'In training, **GPipe** runs all `M` forwards before any backward pass, holding `M` sets of activations in VRAM (`O(M)` peak memory). **1F1B (One-Forward-One-Backward)** alternates forward and backward steps as soon as the pipeline fills, slashing peak activation memory down to `O(P)` while achieving the exact same `(P−1)/(M+P−1)` bubble ratio!',
        ],
        callout: {
          kind: 'formula',
          title: 'Pipeline Bubble Overhead & Utilization',
          body: 'Bubble Fraction = (P − 1) / (M + P − 1)   |   To keep bubble < 10% across P stages, choose Microbatches M ≥ 9 × (P − 1)',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Compute Pipeline Bubble Fraction & Activation Memory Scale',
        language: 'python',
        caption: 'Verify how choosing microbatch count `M` vs stage count `P` governs hardware utilization.',
        code: `def pipeline_stats(stages: int, microbatches: int):
    total_ticks = microbatches + stages - 1
    utilization = microbatches / total_ticks
    bubble_pct = (stages - 1) / total_ticks * 100
    return {"total_ticks": total_ticks, "utilization_pct": round(utilization * 100, 1), "bubble_pct": round(bubble_pct, 1)}`,
      },
      {
        title: 'Point-to-Point Activation Handoff Between Pipeline Stages',
        language: 'python',
        caption: 'Send layer-group output activations from stage rank `r` to `r + 1` in PyTorch.',
        code: `import torch.distributed as dist

def stage_handoff(hidden, stage_rank: int, num_stages: int):
    if stage_rank > 0:
        dist.recv(hidden, src=stage_rank - 1)
    out = local_layers(hidden)
    if stage_rank < num_stages - 1:
        dist.send(out.contiguous(), dst=stage_rank + 1)
    return out`,
      },
    ],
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
    analogy: {
      title: 'A Tour Bus Waiting for the Last Shopper vs. Continuous Revolving Airport Shuttles',
      story: 'Under Static Batching, if 1 user asks for a 10-word Haiku and another asks for a 2,000-word Essay in the same batch, the Haiku lane sits padded and idle for 1,990 ticks! Continuous Batching (`Orca`/`vLLM`) swaps the finished Haiku user out on the VERY NEXT token step, boosting throughput 5×–20×.',
      mapping: [
        { realWorld: 'Waiting idle until slowest essay finishes', concept: 'Static Batching Padding Waste' },
        { realWorld: 'Boarding a waiting passenger at the very next stop', concept: 'Iteration-Level Continuous Batching' },
        { realWorld: 'Slicing a 10K-word prefill into small turns', concept: 'Chunked Prefill (Stall-Free ITL)' },
      ],
    },
    feynmanPrompt: 'Explain how iteration-level Continuous Batching raises GPU throughput, why admission must track free KV blocks, and what Chunked Prefill prevents.',
    terms: { Batch: 'Requests processed together in one execution step.', 'Continuous batching': 'Updating batch membership between generation iterations.', 'Static batching': 'Keeping a group together until all its requests finish in this model.', Admission: 'Allowing a waiting request to consume execution and memory capacity.', 'Head-of-line blocking': 'Delay to ready work caused by earlier work in a queue or group.', 'Token budget': 'A bound on token work or state admitted by a scheduling policy.' },
    takeaways: ['Compare useful token emissions with available slot-ticks.', 'Real admission must account for KV capacity and prefill work as well as free decode slots.'],
    deepDive: ['Watch the first slot release', 'All six prompts have finished prefill. A needs four tokens and B only one. After the first tick B is done. A static two-slot batch leaves B’s lane unused until A finishes, whereas continuous scheduling can immediately start C on tick two.', 'The lab assumes equal-cost token steps. Actual service varies with context length and batch composition. Chunked prefill can prevent one large prompt from monopolizing a step, but its scheduling policy must balance first-token latency against ongoing stream cadence.'],
    extraSections: [
      {
        id: 'ai-batch-chunked-prefill',
        title: 'Chunked Prefill, KV Preemption & Token-Budget Scheduling',
        paragraphs: [
          'Mixing a massive 16,384-token prefill into a batch of active streaming decode requests stalls every active user’s **ITL** (Inter-Token Latency) for hundreds of milliseconds. **Chunked Prefill** (Sarathi-Serve / vLLM) caps each scheduler iteration to a fixed token budget (e.g., `max_num_batched_tokens = 2048`), slicing long prefills across steps while piggybacking ongoing decodes cleanly inside the same GEMM kernels!',
          'When total running sequences grow KV caches close to 100% HBM capacity, the scheduler preempts the newest request (either swapping its KV blocks to CPU DRAM or recomputing) so long-running sessions finish rather than deadlock.',
        ],
        callout: {
          kind: 'insight',
          title: 'Piggybacking Decode on Prefill Compute',
          body: 'Since Prefill is compute-bound and Decode is bandwidth-bound, bundling decodes alongside a chunked prefill inside the same forward pass delivers nearly free decode throughput!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Iteration-Level Continuous Batching Scheduler Loop',
        language: 'python',
        caption: 'Free finished sequences immediately after EOS and admit queued sequences within the KV + token budget.',
        code: `def schedule_step(running, waiting, free_kv_blocks: int, token_budget: int = 2048):
    running = [req for req in running if not req.finished]
    while waiting and free_kv_blocks >= waiting[0].needed_blocks and token_budget > 0:
        nxt = waiting.popleft()
        free_kv_blocks -= nxt.needed_blocks
        token_budget -= min(len(nxt.pending_tokens), token_budget)
        running.append(nxt)
    return running`,
      },
      {
        title: 'Tune Continuous Batching & Chunked Prefill Budgets in vLLM',
        language: 'bash',
        caption: 'Cap max batched tokens per step to protect streaming ITL tail latency during large-prompt bursts.',
        code: `vllm serve meta-llama/Llama-3.1-8B-Instruct \\
  --enable-chunked-prefill \\
  --max-num-batched-tokens 2048 \\
  --max-num-seqs 256`,
      },
    ],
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
    analogy: {
      title: 'A Junior Clerk Drafting 5 Words While the Chief Editor Approves All 5 in One Glance',
      story: 'Remember why LLM decode is slow: reading 140 GB of weights from HBM produces only 1 token—or 5 tokens simultaneously at nearly the EXACT same HBM cost! If a tiny 0.5B draft model guesses 4 boilerplate tokens (`"return result"`), the big 70B verifier checks all 4 in a single prefill-like forward pass—winning 3–5× speedup with 100% lossless output!',
      mapping: [
        { realWorld: 'Tiny assistant penciling γ quick guesses', concept: 'Lightweight Draft Model (0.5B / Medusa / EAGLE)' },
        { realWorld: 'Editor verifying all γ words in one pass', concept: 'Parallel Target Verification Forward Pass' },
        { realWorld: 'Exact recovery when sampling randomly', concept: 'Leviathan Speculative Sampling p(x)/q(x)' },
      ],
    },
    feynmanPrompt: 'Explain why verifying 5 draft tokens costs nearly the same wall time as generating 1 token on memory-bandwidth-bound GPUs, and contrast greedy vs lossless stochastic acceptance.',
    terms: { 'Draft model': 'A cheaper model or mechanism that proposes candidate continuations.', 'Target model': 'The authoritative model used to verify or correct proposals.', 'Speculative decoding': 'Proposing several future tokens and verifying them with the target.', 'Acceptance rate': 'Fraction of proposed draft tokens accepted under the verification rule.', 'Greedy decoding': 'Choosing the highest-scoring next token at each step.', 'Bonus token': 'An additional target token available when every draft proposal is accepted.' },
    takeaways: ['A mismatch invalidates later proposals conditioned on the rejected token.', 'Real speedup depends on draft cost, verification cost and accepted progress.'],
    deepDive: ['Audit the committed sequence', 'With a five-token proposal and a mismatch at position three, accept the first two and emit the target correction as the third token. Candidates four and five are discarded. With four matching proposals, the verifier can emit all four plus one bonus token.', 'The lab models greedy decoding and ignores stop tokens. Exact speculative sampling for stochastic decoding uses probability-based acceptance and a corrected distribution on rejection. Equality with a sampled target token is not its acceptance rule.'],
    extraSections: [
      {
        id: 'ai-draft-leviathan-math',
        title: 'Lossless Stochastic Acceptance (Leviathan et al.) & EAGLE/Medusa',
        paragraphs: [
          'For non-greedy `temperature > 0` generation, **Speculative Sampling** accepts each draft token `x` from `q(x)` with probability `min(1, p(x) / q(x))`. Whenever rejected, it samples the replacement from the normalized residual distribution `norm(max(0, p(x) - q(x)))`—mathematically proven to preserve the target model’s **exact** probability distribution!',
          'Even better than running a separate standalone draft checkpoint: **EAGLE / Medusa** attach lightweight draft heads directly onto the target model’s last hidden state, and **ngram / prompt lookup decoding** proposes spans copied straight from the input document with zero draft GPU cost on RAG and code edits!',
        ],
        callout: {
          kind: 'formula',
          title: 'Speculative Acceptance & Expected Advance',
          body: 'Expected Accepted Tokens (α < 1, γ drafts) = (1 − α^(γ+1)) / (1 − α)   |   Accept Prob = min(1, p_target(x) / q_draft(x))',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Exact Speculative Sampling Acceptance & Residual Correction',
        language: 'python',
        caption: 'Preserves the exact target distribution `p(x)` even when draft probabilities `q(x)` differ.',
        code: `import torch

def speculative_verify(p_probs, q_probs, draft_tokens):
    accepted = []
    for i, tok in enumerate(draft_tokens):
        r = torch.rand(1).item()
        if r <= min(1.0, (p_probs[i, tok] / q_probs[i, tok]).item()):
            accepted.append(tok)
        else:
            # Sample strictly from adjusted residual distribution on first rejection
            diff = torch.clamp(p_probs[i] - q_probs[i], min=0.0)
            correction = torch.multinomial(diff / diff.sum(), 1).item()
            accepted.append(correction)
            return accepted # Later draft tokens conditioned on rejected prefix are dropped
    # All gamma drafts accepted -> sample 1 free bonus token from p_probs[-1]
    accepted.append(torch.multinomial(p_probs[-1], 1).item())
    return accepted`,
      },
      {
        title: 'Run Speculative Decoding in vLLM With Eagle / Small Draft',
        language: 'bash',
        caption: 'Pair Llama-3 70B with a 1B draft checkpoint for 2×–3× faster low-batch generation.',
        code: `vllm serve meta-llama/Llama-3.1-70B-Instruct \\
  --speculative-model meta-llama/Llama-3.2-1B-Instruct \\
  --num-speculative-tokens 5`,
      },
    ],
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
