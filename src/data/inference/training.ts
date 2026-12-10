import { lessonFactory } from '../visualLesson';
import { inferenceActivities } from './activities';
const lesson = lessonFactory(inferenceActivities, 'Distributed AI');

export const trainingLessons = [
  lesson('ai-parallel', 7, 'Intermediate', {
    id: 'ai-gradient', title: 'Data parallel training & gradient reduction', subtitle: 'Split a batch across workers and recover the update that one worker would compute.',
    intuition: 'To combine two class averages, count how many students each average represents.',
    model: 'Synchronous data-parallel workers hold model replicas and compute gradients on distinct examples. For a mean loss, the global gradient weights each worker by its number of examples.',
    terms: { Gradient: 'A derivative of the loss with respect to model parameters.', 'Data parallelism': 'Replicating a model and dividing input examples among workers.', 'Global batch': 'The union of examples contributing to a training update.', 'Local batch': 'The examples processed by one worker.', 'Gradient accumulation': 'Combining gradients across multiple local microbatches before an update.', Straggler: 'A slow participant that delays a synchronized step.' },
    takeaways: ['A simple mean of local means is correct when local sample counts match.', 'After synchronization, equivalent optimizer updates keep replicas aligned.'],
    deepDive: ['Reduce sums and counts', 'The lab shows one scalar component of a gradient. With two examples averaging six on worker A and six examples averaging two on B, the global mean is (2×6 + 6×2)/8 = 3. Averaging six and two equally yields four.', 'A sum reduction over gradients weighted by local sample counts and a sum over counts work for unequal batches. Actual training frameworks can already normalize gradients, so the loss reduction and collective semantics must be considered together.'],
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
    terms: { Optimizer: 'The algorithm that uses gradients and auxiliary state to update weights.', Moment: 'A running statistical estimate maintained by optimizers such as Adam.', 'Optimizer state': 'Per-parameter auxiliary values used during training.', ZeRO: 'A family of approaches that partitions redundant data-parallel training state.', FSDP: 'Fully sharded data parallelism, which distributes model state and gathers parameters as needed.', 'Reduce-scatter': 'A collective that reduces contributions and returns a different reduced shard to each participant.' },
    takeaways: ['Persistent state is only part of the peak device memory budget.', 'Sharding ownership does not remove the logical weights or the need to compute with them.'],
    deepDive: ['Account for each tensor separately', 'Assume one billion parameters, two bytes per weight and gradient, and two four-byte moments per parameter. Replicating these three categories needs twelve decimal GB per worker. With four workers, sharding just the moments yields 2 + 2 + 8/4 = 6 GB per worker.', 'Partitioning all three categories gives 3 GB of persistent state per worker in an even split. A practical training step also needs activations, temporary all-gather buffers, and sometimes master weights. Peak memory depends on the schedule of those allocations.'],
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
