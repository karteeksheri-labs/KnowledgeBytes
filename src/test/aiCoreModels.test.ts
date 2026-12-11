import { describe, expect, it } from 'vitest';
import {
  applyConvolutionFilter,
  calculateLoraBudget,
  classify2DGrid,
  compareAlignmentStages,
  computeEmbeddingAnalogy,
  computeMultiHeadAttention,
  evaluateAiParadigm,
  evaluatePolynomialFit,
  evaluateSafetyGuardrails,
  evaluateXorMlp,
  runKMeansAndPca,
  runRagPipeline,
  sampleNextTokenDistribution,
  simulateBackpropDepth,
  simulateDiffusionStep,
  simulateGridWorldRl,
  simulateOptimizerTrajectory,
  simulateReasoningCompute,
  tokenizeSubwordsBpe,
  traceAgentLoop,
} from '@/simulators/ai/aiCoreEngines';

describe('Flagship AI Course Deterministic Simulation Engines', () => {
  it('models AI paradigms robustness under unseen noise', () => {
    const rules = evaluateAiParadigm('rules', 0.4, true);
    const dl = evaluateAiParadigm('dl', 0.4, true);
    expect(dl.accuracyPct).toBeGreaterThan(rules.accuracyPct);
    expect(dl.handlesUnstructuredPixels).toBe(true);
  });

  it('models underfit, balanced, and overfit polynomial regimes', () => {
    const under = evaluatePolynomialFit(1, 0.25, 12);
    const balanced = evaluatePolynomialFit(3, 0.25, 12);
    const over = evaluatePolynomialFit(9, 0.35, 12);
    expect(under.regime).toBe('underfit');
    expect(balanced.regime).toBe('balanced');
    expect(over.regime).toBe('overfit');
    expect(over.trainMse).toBeLessThan(over.testMse);
  });

  it('converges with Adam and diverges on excessive SGD learning rate', () => {
    const adam = simulateOptimizerTrajectory('adam', 0.14, 18);
    const sgdExplode = simulateOptimizerTrajectory('sgd', 0.5, 18);
    expect(adam.diverged).toBe(false);
    expect(adam.finalLoss).toBeLessThan(0.2);
    expect(sgdExplode.diverged).toBe(true);
  });

  it('classifies 2D islands cleanly with Tree/k-NN, clusters with K-Means, and learns GridWorld RL', () => {
    const pts = [
      { x: 0.1, y: 0.1, label: 0 as const },
      { x: 0.9, y: 0.9, label: 0 as const },
      { x: 0.5, y: 0.5, label: 1 as const },
    ];
    expect(classify2DGrid('tree', pts).accuracyPct).toBe(100);
    expect(classify2DGrid('knn', pts, 1).accuracyPct).toBe(100);

    const km0 = runKMeansAndPca(
      [
        { x: 0.2, y: 0.2 },
        { x: 0.8, y: 0.8 },
      ],
      2,
      0
    );
    const km4 = runKMeansAndPca(
      [
        { x: 0.2, y: 0.2 },
        { x: 0.8, y: 0.8 },
      ],
      2,
      4
    );
    expect(km4.inertia).toBeLessThanOrEqual(km0.inertia);

    const rl = simulateGridWorldRl(0.25, 0.9, 60);
    expect(rl.reachedGoal).toBe(true);
  });

  it('solves XOR only with non-linear activations and rescues vanishing gradients with residuals', () => {
    expect(evaluateXorMlp(4, 'linear').solved).toBe(false);
    expect(evaluateXorMlp(2, 'relu').solved).toBe(true);
    expect(evaluateXorMlp(4, 'gelu').solved).toBe(true);

    const vanished = simulateBackpropDepth(18, false, 'sigmoid');
    const rescued = simulateBackpropDepth(18, true, 'sigmoid');
    expect(vanished.vanished).toBe(true);
    expect(rescued.layer1Signal).toBeGreaterThan(vanished.layer1Signal * 100);
  });

  it('runs 2D convolution edge filters, BPE tokenization, vector analogies, and attention', () => {
    const flatGrid = Array.from({ length: 7 }, () => Array(7).fill(1));
    const edgeFlat = applyConvolutionFilter(flatGrid, 'edge-v');
    expect(edgeFlat.featureMap[2][2]).toBe(0);

    const bpe = tokenizeSubwordsBpe('unbelievable strawberry');
    expect(bpe.tokens.length).toBeGreaterThanOrEqual(5);

    expect(computeEmbeddingAnalogy('King', 'Man', 'Woman').winner.word).toBe('Queen');
    expect(computeEmbeddingAnalogy('Paris', 'France', 'Japan').winner.word).toBe('Tokyo');

    const attnTired = computeMultiHeadAttention('tired', 8, 'coreference');
    const attnWide = computeMultiHeadAttention('wide', 8, 'coreference');
    expect(attnTired.topTargetToken).toBe('animal');
    expect(attnWide.topTargetToken).toBe('street');
  });

  it('models sampling entropy, diffusion denoising, RLHF/DPO drift, reasoning compute, RAG, LoRA, Agents, and Safety', () => {
    const greedy = sampleNextTokenDistribution(0.05, 5, 0.95);
    const creative = sampleNextTokenDistribution(1.5, 7, 1.0);
    expect(greedy.topProbPct).toBe(100);
    expect(creative.entropyBits).toBeGreaterThan(greedy.entropyBits);

    const dNoise = simulateDiffusionStep(0, 20, 7, 'astronaut');
    const dClean = simulateDiffusionStep(20, 20, 7, 'astronaut');
    expect(dNoise.signalPct).toBe(0);
    expect(dClean.signalPct).toBe(100);

    expect(compareAlignmentStages('helpful', 0.02).rewardHackRisk).toBe(true);
    expect(compareAlignmentStages('helpful', 0.2).rewardHackRisk).toBe(false);

    const r0 = simulateReasoningCompute(0, 1, 'math');
    const r8 = simulateReasoningCompute(8, 3, 'math');
    expect(r8.system2AccPct).toBeGreaterThan(r0.system1AccPct);

    const ragOff = runRagPipeline('refund', 3, true, false);
    const ragOn = runRagPipeline('refund', 3, true, true);
    expect(ragOn.groundednessPct).toBeGreaterThan(ragOff.groundednessPct);

    const lora4 = calculateLoraBudget(8, 4096, 16, 4);
    expect(lora4.trainablePct).toBeLessThan(1);
    expect(lora4.fitsSingle24GbGpu).toBe(true);

    expect(traceAgentLoop('sql-debug', 4, false).completed).toBe(false);
    expect(traceAgentLoop('sql-debug', 4, true).completed).toBe(true);

    expect(evaluateSafetyGuardrails('prompt-injection', false, false).outcome).toBe('compromised');
    expect(evaluateSafetyGuardrails('prompt-injection', true, true).outcome).toBe('blocked-attack');
  });
});
