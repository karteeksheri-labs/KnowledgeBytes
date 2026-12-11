import { lessonFactory } from '../visualLesson';
import { inferenceActivities } from './activities';
const lesson = lessonFactory(inferenceActivities, 'Distributed AI');

export const trainingLessons = [
  lesson('ai-parallel', 7, 'Intermediate', {
    id: 'ai-gradient', title: 'Data parallel training & gradient reduction', subtitle: 'Split a batch across workers and recover the update that one worker would compute.',
    intuition: 'To combine two class averages, count how many students each average represents.',
    model: 'Synchronous data-parallel workers hold model replicas and compute gradients on distinct examples. For a mean loss, the global gradient weights each worker by its number of examples.',
    analogy: {
      title: 'Weighting Two Classroom Exam Averages by Class Size',
      story: 'Room A (2 students) averages 60%; Room B (6 students) averages 20%. Averaging `(60 + 20) / 2 = 40%` lies! You must weight each room by its student headcount: `(2×60 + 6×20) / 8 = 30%`. Exactly so, Distributed Data Parallelism sums local sample-weighted gradients before dividing by global token/example count!',
      mapping: [
        { realWorld: 'Identical textbooks on every desk', concept: 'Replicated Model Weights (DDP)' },
        { realWorld: 'Weighting averages by headcount', concept: 'Sample-Weighted Gradient All-Reduce' },
        { realWorld: 'Entire class waiting on the slowest desk', concept: 'Synchronous Barrier Straggler Tax' },
      ],
    },
    feynmanPrompt: 'Explain why uneven local batch/token counts break naive gradient averaging, and how PyTorch DDP overlaps backward computation with gradient bucket All-Reduce.',
    terms: { Gradient: 'A derivative of the loss with respect to model parameters.', 'Data parallelism': 'Replicating a model and dividing input examples among workers.', 'Global batch': 'The union of examples contributing to a training update.', 'Local batch': 'The examples processed by one worker.', 'Gradient accumulation': 'Combining gradients across multiple local microbatches before an update.', Straggler: 'A slow participant that delays a synchronized step.' },
    takeaways: ['A simple mean of local means is correct when local sample counts match.', 'After synchronization, equivalent optimizer updates keep replicas aligned.'],
    deepDive: ['Reduce sums and counts', 'The lab shows one scalar component of a gradient. With two examples averaging six on worker A and six examples averaging two on B, the global mean is (2×6 + 6×2)/8 = 3. Averaging six and two equally yields four.', 'A sum reduction over gradients weighted by local sample counts and a sum over counts work for unequal batches. Actual training frameworks can already normalize gradients, so the loss reduction and collective semantics must be considered together.'],
    extraSections: [
      {
        id: 'ai-gradient-ddp-overlap-grad-accum',
        title: 'DDP Bucket Overlap & Gradient Accumulation Pitfalls',
        paragraphs: [
          'PyTorch **DDP** does not wait for the entire backward pass to finish before communicating! It groups layer gradients into ~25 MB buckets and launches `all_reduce` on late-layer buckets asynchronously *while* earlier layers are still computing backprop—hiding most network latency behind math.',
          'When using **Gradient Accumulation** (`no_sync()` on steps `1..k-1`), disable inter-rank reduction until the final microbatch (`step == k`), avoiding `k - 1` unnecessary collectives. For variable-length LLM sequences, always weight loss by **non-padding tokens** globally rather than microbatch mean!',
        ],
        callout: {
          kind: 'warning',
          title: 'Token-Weighted Global Loss on Packed/Padded Batches',
          body: 'If Rank 0 gets 100 real tokens and Rank 1 gets 2,000 real tokens in the same step, unweighted `AVG` all-reduce gives Rank 0’s tokens 20× too much weight—sum raw token losses and divide by global active token count!',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Sample-Weighted Global Gradient Synchronization (PyTorch DDP)',
        language: 'python',
        caption: 'Normalize gradients accurately even when workers process unequal sample or active-token counts.',
        code: `import torch
import torch.distributed as dist

def weighted_grad_allreduce(local_grad_sum: torch.Tensor, local_tokens: int):
    tok_tensor = torch.tensor([local_tokens], dtype=torch.float32, device=local_grad_sum.device)
    dist.all_reduce(local_grad_sum, op=dist.ReduceOp.SUM)
    dist.all_reduce(tok_tensor, op=dist.ReduceOp.SUM)
    return local_grad_sum / tok_tensor.item()`,
      },
      {
        title: 'Gradient Accumulation Without Wasted Collectives (`no_sync`)',
        language: 'python',
        caption: 'Only trigger DDP All-Reduce on the final microbatch before `optimizer.step()`.',
        code: `for step, (x, y) in enumerate(microbatches):
    sync_ctx = model.no_sync() if (step + 1) < accum_steps else nullcontext()
    with sync_ctx:
        loss = criterion(model(x), y) / accum_steps
        loss.backward()
optimizer.step(); optimizer.zero_grad()`,
      },
    ],
    prediction: ['Which worker contributes more to a mean over all examples?', ['The worker with more examples', 'The worker with the higher device ID', 'Both always contribute equally'], 0, 'Each example has equal weight, so a larger local batch contributes more total weight.'],
    approaches: [['Synchronous updates', 'Consistent update across replicas', 'Waits for the slowest participant', 'Conventional minibatch training'], ['Gradient accumulation', 'Builds a larger effective batch', 'More local passes before update', 'Device memory limits']],
    cases: [['Model training', 'Distributed minibatch', 'Workers process different examples before synchronizing parameter gradients.'], ['Training analytics', 'Uneven final batch', 'Global loss and gradient summaries need sample counts when local batch sizes differ.']],
    questions: [
      ['Which state is replicated in ordinary data parallel training?', 'Model parameters', 'Every worker’s exact input batch', 'Only the final token', 'Workers process different data with matching parameters.'],
      ['Two local means of six and two from equal-sized batches yield what mean?', 'Four', 'Three', 'Eight', 'Equal sample counts allow equal weighting.'],
      ['Why can one slow worker reduce synchronous throughput?', 'The update waits for all contributions', 'It changes the vocabulary', 'It reduces model precision', 'The synchronized step cannot finish until required contributions arrive.'],
    ],
  }),
  lesson('ai-parallel', 8, 'Advanced', {
    id: 'ai-state', title: 'Optimizer state & parameter sharding', subtitle: 'Budget weights, gradients, and optimizer moments under three distributed ownership schemes.',
    intuition: 'Every worker can keep a full ledger, or workers can each own a section and exchange the entries they need.',
    model: 'Sharding partitions persistent training state across workers. As more state becomes partitioned, memory per worker can fall while parameter materialization and collective traffic become more important.',
    analogy: {
      title: 'Splitting an Encyclopedia Set Instead of Printing Four Identical Copies',
      story: 'Standard DDP forces every GPU to hoard the whole 16-volume library (weights + gradients + Adam moments `m, v`)! ZeRO Stage 1 lets each GPU hold only Volumes 1–4 of the Adam moments (`O_s`); ZeRO-2 shards gradients too; **ZeRO-3 / FSDP** shards EVERYTHING—borrowing a layer’s weights via `All-Gather` right before executing it and freeing them right after!',
      mapping: [
        { realWorld: 'Every desk keeping full 16 GB/B ledger', concept: 'Replicated DDP State (12Ψ / 16Ψ)' },
        { realWorld: 'Sharing only optimizer moment books', concept: 'ZeRO-1 / Distributed Optimizer' },
        { realWorld: 'Borrowing weights just-in-time via All-Gather', concept: 'ZeRO-3 / FSDP Sharded Parameters' },
      ],
    },
    feynmanPrompt: 'Compare memory per rank and collective traffic across DDP, ZeRO-1, ZeRO-2, and ZeRO-3 / FSDP.',
    terms: { Optimizer: 'The algorithm that uses gradients and auxiliary state to update weights.', Moment: 'A running statistical estimate maintained by optimizers such as Adam.', 'Optimizer state': 'Per-parameter auxiliary values used during training.', ZeRO: 'A family of approaches that partitions redundant data-parallel training state.', FSDP: 'Fully sharded data parallelism, which distributes model state and gathers parameters as needed.', 'Reduce-scatter': 'A collective that reduces contributions and returns a different reduced shard to each participant.' },
    takeaways: ['Persistent state is only part of the peak device memory budget.', 'Sharding ownership does not remove the logical weights or the need to compute with them.'],
    deepDive: ['Account for each tensor separately', 'Assume one billion parameters, two bytes per weight and gradient, and two four-byte moments per parameter. Replicating these three categories needs twelve decimal GB per worker. With four workers, sharding just the moments yields 2 + 2 + 8/4 = 6 GB per worker.', 'Partitioning all three categories gives 3 GB of persistent state per worker in an even split. A practical training step also needs activations, temporary all-gather buffers, and sometimes FP32 master weights. Peak memory depends on the schedule of those allocations.'],
    extraSections: [
      {
        id: 'ai-state-zero-mixed-precision',
        title: 'Planner 12Ψ Model vs. Mixed-Precision Adam 16Ψ (ZeRO)',
        paragraphs: [
          'In standard mixed-precision Adam (ZeRO paper, Rajbhandari et al.), training maintains an extra FP32 master copy of the weights (4Ψ bytes) alongside the FP16 compute weights (2Ψ), FP16 gradients (2Ψ), and FP32 first/second optimizer moments (4Ψ + 4Ψ)—totalling 16Ψ bytes per parameter before activations.',
          'By contrast, pure BF16 training without a separate FP32 master copy (or storing Kahan-compensated increments) uses the 12Ψ baseline modeled in the lab above (2 + 2 + 8 GB per 1B parameters). Under ZeRO-3 / FSDP, all persistent bytes shard cleanly across data-parallel rank count N.',
        ],
        callout: {
          kind: 'formula',
          title: 'Mixed-Precision Optimizer Memory Equations',
          body: 'Lab Model (BF16/FP16 W + G + FP32 m,v) = 12Ψ bytes  ·  Classic Mixed-Precision Adam (+ FP32 Master W) = 16Ψ bytes  ·  Under ZeRO-3 (N ranks) = Persistent / N + gathered layer peak',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Wrap Transformer Blocks With PyTorch FSDP2 (`fully_shard`)',
        language: 'python',
        caption: 'Shard weights, gradients, and optimizer moments per Transformer block and prefetch the next layer during All-Gather.',
        code: `from torch.distributed.fsdp import fully_shard, MixedPrecisionPolicy
import torch

mp = MixedPrecisionPolicy(param_dtype=torch.bfloat16, reduce_dtype=torch.float32)
for block in model.layers:
    fully_shard(block, mp_policy=mp)
fully_shard(model, mp_policy=mp)`,
      },
      {
        title: 'Calculate DDP vs. ZeRO-1/2/3 Persistent Memory per GPU',
        language: 'python',
        caption: 'Budget persistent state cleanly under both 12Ψ and classic 16Ψ mixed-precision Adam.',
        code: `def zero_memory_gb(params_b: float, ranks: int, zero_stage: 0 | 1 | 2 | 3, include_fp32_master=True):
    w, g = 2 * params_b, 2 * params_b
    opt = (12 if include_fp32_master else 8) * params_b
    if zero_stage == 0: return round(w + g + opt, 2)
    if zero_stage == 1: return round(w + g + opt / ranks, 2)
    if zero_stage == 2: return round(w + (g + opt) / ranks, 2)
    return round((w + g + opt) / ranks, 2)`,
      },
    ],
    prediction: ['What happens to persistent moment bytes per worker when an even shard count doubles?', ['They double', 'They halve', 'They disappear'], 1, 'The same logical moment tensors are partitioned across twice as many owners.'],
    approaches: [['Replicated state', 'Straightforward local access', 'High per-device capacity', 'Models that fit comfortably'], ['Fully sharded state', 'Reduces persistent memory', 'More communication and temporary buffers', 'Memory-constrained training']],
    cases: [['Distributed optimizer', 'State partitioning', 'Workers update owned parameter shards with their associated moments.'], ['Model restore', 'Sharded checkpoint', 'Restart must remap saved partitions when the worker layout changes.']],
    questions: [
      ['How many raw GB do two FP32 moments need for one billion parameters?', 'Eight', 'Four', 'Two', 'Two moments × four bytes × one billion = eight GB.'],
      ['Which state is generally absent from ordinary inference?', 'Training optimizer moments', 'Model weights', 'Intermediate activations', 'Inference evaluates the model without taking optimizer steps.'],
      ['Why can peak memory exceed the fully sharded bar?', 'Gathered parameters and activations are also live', 'The bars count all peaks already', 'Collectives require no buffers', 'The diagram measures persistent ownership only.'],
    ],
  }),
];
