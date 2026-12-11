import type { ConceptLesson } from '@/types/course';

export const aiModule1Lessons: ConceptLesson[] = [
  {
    id: 'ai-main-01',
    slug: 'what-is-ai-ml-dl-genai',
    moduleId: 'ai-mod-universe',
    order: 1,
    title: 'The AI Universe: Rules vs. ML vs. Deep Learning vs. GenAI',
    subtitle: 'Understand the four nested rings of Artificial Intelligence—and why modern AI learns rules from data instead of human checklists.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'ai-core-paradigms',
    tags: ['AI', 'Machine Learning', 'Deep Learning', 'Generative AI', 'Foundations'],
    beginnerSummary:
      'Think of AI as four nested Russian dolls: Traditional Rule-Based AI follows rigid human checklists, Machine Learning learns patterns from examples, Deep Learning stacks neuron layers for messy inputs like photos, and Generative AI creates brand-new text, images, and code.',
    mentalModel:
      'Classical software turns rules + data into answers; Machine Learning turns data + answers into learned rules; Deep Learning learns hierarchical representations; Generative AI models p(x) to synthesize novel outputs.',
    everydayAnalogy: {
      title: 'Teaching a Kid to Recognize Cats vs. Painting New Ones',
      story:
        'Imagine writing a rulebook: "If it has pointy ears and whiskers, it is a cat." That works until you see a curled-up cat or a lynx! Instead, Machine Learning shows 10,000 labeled photos so the computer discovers its own clues, Deep Learning learns edges-to-ears-to-faces in layers, and Generative AI learns the essence of "cat" so well it can paint a brand-new cat wearing a spacesuit.',
      mapping: [
        { realWorld: 'Handwritten recipe checklist ("if pointy ears...")', concept: 'Symbolic / Rule-Based AI' },
        { realWorld: 'Learning patterns from 10,000 example cards', concept: 'Machine Learning (ML)' },
        { realWorld: 'Multi-stage visual feature hierarchy', concept: 'Deep Learning (DL)' },
        { realWorld: 'Imagining and painting an unseen cat', concept: 'Generative AI (GenAI)' },
      ],
    },
    predictPrompt: {
      question:
        'A hospital wants to spot broken bones in blurry X-rays taken at different angles. Which AI approach handles messy raw pixels best without humans hand-coding pixel rules?',
      options: [
        'Handwritten If-Then Symbolic Rules',
        'Deep Learning (Multi-layer Neural Networks)',
        'A static lookup dictionary',
      ],
      correctIndex: 1,
      reveal:
        'Deep Learning automatically learns raw pixel edges, textures, and bone fractures directly from thousands of X-rays—where brittle hand-written pixel rules fail.',
    },
    feynmanPrompt:
      'In plain everyday language, explain the difference between AI, Machine Learning, Deep Learning, and Generative AI using a cooking or learning analogy.',
    glossary: {
      'Artificial Intelligence (AI)': 'Any machine capability mimicking human reasoning, perception, language, or decision-making.',
      'Machine Learning (ML)': 'Algorithms that improve performance on a task by learning statistical patterns from data rather than explicit rules.',
      'Deep Learning (DL)': 'Multi-layer neural networks that automatically extract hierarchical features from raw pixels, audio, or text.',
      'Generative AI (GenAI)': 'Models that learn a data distribution deeply enough to synthesize new text, images, audio, or video.',
      'Discriminative Model': 'A model that classifies or predicts labels P(y|x) rather than generating new inputs P(x).',
      Inference: 'Running an already-trained AI model on new real-world inputs to get predictions or creations.',
    },
    keyTakeaways: [
      'AI is the big umbrella; ML is inside AI; Deep Learning is inside ML; Generative AI sits at the frontier of Deep Learning.',
      'Rule-based software excels at exact tax math and deterministic logic, while ML excels at fuzzy perception and real-world noise.',
      'Discriminative AI draws borders ("spam vs. inbox"); Generative AI synthesizes brand-new content.',
    ],
    experiments: [
      {
        id: 'exp-ai01-1',
        title: 'Compare Rigid Rules on Noisy Inputs',
        instruction: 'Select "Symbolic Rules" and turn on "Unseen Variation / Noise" in the lab.',
        observation: 'Accuracy collapses on variations the human rule-writer forgot to anticipate.',
      },
      {
        id: 'exp-ai01-2',
        title: 'Switch to Deep Learning Hierarchy',
        instruction: 'Switch paradigm to "Deep Learning" with noise active.',
        observation: 'Multi-layer feature extraction absorbs lighting, rotation, and noise smoothly.',
      },
      {
        id: 'exp-ai01-3',
        title: 'Inspect Generative Synthesis',
        instruction: 'Select "Generative AI" to compare P(y|x) classification vs P(x) creation.',
        observation: 'GenAI models the underlying concept manifold to produce novel coherent outputs.',
      },
    ],
    sections: [
      {
        id: 'four-nested-rings',
        title: 'The Four Nested Rings of Modern AI',
        paragraphs: [
          'People often use "AI", "Machine Learning", and "ChatGPT" interchangeably—creating instant confusion. In reality, they form four clean concentric layers: **AI** (1950s–today) is the broad goal of intelligent machines; **Machine Learning** (1980s+) learns statistical patterns from examples; **Deep Learning** (2012+) stacks many neural layers to conquer images, speech, and language; and **Generative AI** (2017–today) scales Transformers and Diffusion models to create new text, code, images, and video.',
          'Crucially, traditional programming is *deductive*: humans supply **Rules + Data → Answers**. Machine Learning flips the arrow to *inductive*: humans supply **Data + Answers → Learned Program (Weights)**.',
        ],
        callout: {
          kind: 'insight',
          title: 'Discriminative vs. Generative Math',
          body: 'Discriminative AI learns conditional boundaries P(y | x) ("Is this email spam?"). Generative AI models full or conditional synthesis distributions P(x) or P(x | prompt) ("Write a polite refund reply").',
        },
      },
      {
        id: 'when-not-to-use-ai',
        title: 'When Classic Code Beats AI',
        paragraphs: [
          'Just because Deep Learning is powerful does not mean every problem needs a billion-parameter model. If your rules fit cleanly in 20 lines of arithmetic (calculating sales tax or sorting dates), deterministic code is faster, 1,000× cheaper, and 100% auditable.',
        ],
        bullets: [
          'Use **Deterministic Rules** when rules are exact, static, and legally auditable.',
          'Use **Classical ML** for clean spreadsheet/tabular data (fraud scoring, churn, pricing).',
          'Use **Deep Learning & GenAI** for unstructured perception (vision, voice, natural language, code synthesis).',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Rules vs. Learned Weights (Python)',
        language: 'python',
        caption: 'Compare brittle hand-written thresholds with a learned linear scoring boundary.',
        code: `def rule_based_spam(text: str) -> bool:
    return "FREE" in text or "WINNER" in text

def ml_spam_score(features: list[float], weights: list[float], bias: float) -> float:
    z = sum(x * w for x, w in zip(features, weights)) + bias
    return 1.0 / (1.0 + (2.71828 ** -z))  # Learned probability`,
      },
      {
        title: 'Paradigm Selector Matrix (TypeScript)',
        language: 'typescript',
        caption: 'Choosing the lightest AI paradigm that solves the problem reliably.',
        code: `export function recommendParadigm(dataType: 'tabular' | 'image' | 'text', generative: boolean) {
  if (generative) return 'Generative AI (Transformer / Diffusion)';
  if (dataType === 'tabular') return 'Classical ML (Gradient Boosted Trees)';
  return 'Deep Learning (CNN / Transformer Encoder)';
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Symbolic Rules',
        pros: '100% deterministic, zero training data needed, instantly explainable.',
        cons: 'Breaks on typos, lighting shifts, sarcasm, and edge cases.',
        bestFor: 'Compliance checks, calculators, state machines.',
      },
      {
        approach: 'Classical ML',
        pros: 'Fast training, works great on smaller tabular datasets, strong interpretability.',
        cons: 'Requires human feature engineering; weak on raw pixels/text.',
        bestFor: 'Credit risk, demand forecasting, churn prediction.',
      },
      {
        approach: 'Deep Learning & GenAI',
        pros: 'Masters raw images, audio, and open-ended human language & creation.',
        cons: 'Data-hungry, GPU-intensive, harder to interpret and verify.',
        bestFor: 'Assistants, translation, vision, multimodal creation.',
      },
    ],
    productionCases: [
      {
        company: 'Stripe',
        system: 'Radar Fraud Scoring',
        detail: 'Combines fast deterministic velocity rules with gradient-boosted ML and neural sequence signals to score payments in milliseconds.',
      },
      {
        company: 'Google DeepMind',
        system: 'Gemini Multimodal Stack',
        detail: 'Unifies Deep Learning perception and Generative AI synthesis inside one Transformer architecture across text, code, audio, and video.',
      },
    ],
    quiz: [
      {
        id: 'q-ai01-1',
        prompt: 'How does Machine Learning differ from traditional rule-based programming?',
        options: [
          'ML learns patterns/rules from data and examples rather than humans hard-coding every rule',
          'ML never uses computers or math',
          'Traditional programming always uses neural networks',
          'ML only works on spreadsheets with fewer than 10 rows',
        ],
        correctIndex: 0,
        explanation: 'Traditional code takes human rules + data to produce answers; ML takes data + example answers to learn the underlying rules.',
      },
      {
        id: 'q-ai01-2',
        prompt: 'Which statement accurately describes the AI hierarchy?',
        options: [
          'Generative AI is a subset of Deep Learning, which is inside Machine Learning, inside AI',
          'AI is a tiny subset inside Generative AI',
          'Machine Learning and AI are completely unrelated fields',
          'Symbolic Rules are a type of Diffusion Model',
        ],
        correctIndex: 0,
        explanation: 'AI encompasses ML, ML encompasses Deep Learning, and Generative AI sits at the frontier of Deep Learning.',
      },
      {
        id: 'q-ai01-3',
        prompt: 'Which task is best categorized as Discriminative rather than Generative?',
        options: [
          'Classifying whether a chest X-ray shows pneumonia',
          'Writing a Python unit test suite from a docstring',
          'Synthesizing a photorealistic sunset image',
          'Composing a custom lullaby from a text prompt',
        ],
        correctIndex: 0,
        explanation: 'Classification predicts a label P(y|x), whereas writing code, images, and music synthesizes new content P(x|prompt).',
      },
    ],
  },
  {
    id: 'ai-main-02',
    slug: 'data-features-overfitting',
    moduleId: 'ai-mod-universe',
    order: 2,
    title: 'Data, Features, Train/Test Splits & Overfitting',
    subtitle: 'Why an AI that memorizes every practice question fails the real exam—and how engineers balance simplicity against flexibility.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'ai-core-overfitting',
    tags: ['Overfitting', 'Underfitting', 'Train Test Split', 'Bias-Variance', 'Generalization'],
    beginnerSummary:
      'Memorizing is not understanding. If an AI draws a super-wiggly line through every tiny wiggle in its practice data, it gets 100% on practice and bombs on new examples. Good AI finds the smooth underlying trend.',
    mentalModel:
      'Generalization requires holding out an unseen Test Set and tuning model capacity + regularization so empirical training fit matches out-of-sample test performance.',
    everydayAnalogy: {
      title: 'The Student Who Memorized the Exact Practice Sheet',
      story:
        'Imagine a student who memorizes that Question 1 is "C" and Question 2 is "A" without learning algebra. They score 100% on the practice sheet, then fail when the real exam scrambles the numbers! A model that is too rigid (degree 1 straight line) misses the curve (Underfitting); a model that is too wiggly (degree 9) memorizes random noise (Overfitting).',
      mapping: [
        { realWorld: 'Practice worksheet studied at home', concept: 'Training Set' },
        { realWorld: 'Mock quiz used to adjust study habits', concept: 'Validation Set' },
        { realWorld: 'Sealed final exam with brand-new questions', concept: 'Test Set' },
        { realWorld: 'Memorizing typo quirks on the practice sheet', concept: 'Overfitting (High Variance)' },
      ],
    },
    predictPrompt: {
      question:
        'As you crank polynomial complexity from Degree 3 up to Degree 9 on noisy data, what happens to Training Error vs. Test Error?',
      options: [
        'Both Training Error and Test Error keep dropping to zero',
        'Training Error drops near zero, while Test Error spikes upward!',
        'Training Error rises while Test Error drops',
      ],
      correctIndex: 1,
      reveal:
        'The Degree-9 curve bends wildly to touch every noisy training dot (low train error) but swings crazily between dots on unseen test points (high test error)!',
    },
    feynmanPrompt:
      'Explain the Bias-Variance Tradeoff and Overfitting to a friend using the analogy of studying for a math exam.',
    glossary: {
      Overfitting: 'Fitting random noise in training data so tightly that accuracy drops sharply on unseen test examples.',
      Underfitting: 'Using a model too simple to capture the true underlying trend, yielding poor train and test scores.',
      Generalization: 'How accurately a trained model performs on fresh data never seen during training.',
      'Train / Validation / Test Split': 'Separating data into learning examples, tuning checks, and a sealed final benchmark.',
      'Bias-Variance Tradeoff': 'Balancing systematic under-complexity (Bias) against noise sensitivity (Variance).',
      Regularization: 'Penalties like L2 weight decay or Dropout that keep models smooth and prevent memorization.',
    },
    keyTakeaways: [
      'Never measure intelligence on the Training Set—only unseen Test/Validation performance proves generalization.',
      'Underfitting = high bias (too rigid); Overfitting = high variance (memorizing noise).',
      'More diverse training data, simpler capacity, Early Stopping, and Regularization cure overfitting.',
    ],
    experiments: [
      {
        id: 'exp-ai02-1',
        title: 'Spot Underfitting (Degree 1)',
        instruction: 'Set Polynomial Degree to 1 and observe the straight line vs. the curved data.',
        observation: 'Both Train MSE and Test MSE remain high because a line cannot bend.',
      },
      {
        id: 'exp-ai02-2',
        title: 'Find the Sweet Spot (Degree 3)',
        instruction: 'Set Polynomial Degree to 3 to capture the cubic trend cleanly.',
        observation: 'Test MSE reaches its minimum—smooth generalization without chasing noise.',
      },
      {
        id: 'exp-ai02-3',
        title: 'Trigger the Overfitting Cliff (Degree 9)',
        instruction: 'Push Polynomial Degree to 9 and raise Noise above 0.25.',
        observation: 'Train MSE drops near zero while Test MSE explodes from wild oscillations.',
      },
    ],
    sections: [
      {
        id: 'train-val-test-discipline',
        title: 'The Golden Rule: Never Leak Test Data',
        paragraphs: [
          'Real-world ML failures frequently stem not from weak algorithms, but from **Data Leakage**—accidentally letting test answers or future timestamps sneak into training features. Always split data cleanly *before* normalizing values, selecting features, or tuning hyperparameters.',
        ],
        callout: {
          kind: 'warning',
          title: 'Bias-Variance Error Decomposition',
          body: 'Expected Test Error = Bias² (oversimplification) + Variance (sensitivity to sample noise) + Irreducible Noise (σ²).',
        },
      },
      {
        id: 'curing-overfitting',
        title: 'Four Practical Antidotes to Overfitting',
        paragraphs: [
          'When Training Error is tiny and Validation Error climbs, your model is memorizing quirks. Engineers fight back using four levers:',
        ],
        bullets: [
          '**More Clean Data**: Noise averages out as dataset size grows.',
          '**Weight Decay (L2 Regularization)**: Adds `λ ||w||²` to penalize extreme weights.',
          '**Dropout**: Randomly silences neurons during training so features must generalize.',
          '**Early Stopping**: Halts training the moment Validation Loss stops improving.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Clean Train / Val / Test Split & L2 Penalty (Python)',
        language: 'python',
        caption: 'Prevent leakage by computing scaling statistics on the training split only.',
        code: `import numpy as np

def split_dataset(X: np.ndarray, y: np.ndarray, train_frac=0.7, val_frac=0.15):
    idx = np.random.default_rng(42).permutation(len(X))
    n1, n2 = int(len(X) * train_frac), int(len(X) * (train_frac + val_frac))
    return (X[idx[:n1]], y[idx[:n1]]), (X[idx[n1:n2]], y[idx[n1:n2]]), (X[idx[n2:]], y[idx[n2:]])

def l2_regularized_loss(y_true: np.ndarray, y_pred: np.ndarray, w: np.ndarray, lam=1e-2) -> float:
    mse = float(np.mean((y_true - y_pred) ** 2))
    return mse + lam * float(np.sum(w ** 2))`,
      },
      {
        title: 'Early Stopping Monitor (TypeScript)',
        language: 'typescript',
        caption: 'Stop training once validation loss stalls for `patience` consecutive epochs.',
        code: `export function shouldStopEarly(valLosses: number[], patience = 3): boolean {
  if (valLosses.length <= patience) return false;
  const bestIdx = valLosses.indexOf(Math.min(...valLosses));
  return valLosses.length - 1 - bestIdx >= patience;
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Low Capacity (High Bias)',
        pros: 'Fast, low memory, resists random noise.',
        cons: 'Misses genuine non-linear curves (underfitting).',
        bestFor: 'Tiny datasets or simple baseline sanity checks.',
      },
      {
        approach: 'Regularized High Capacity',
        pros: 'Captures rich curves while staying smooth on unseen inputs.',
        cons: 'Requires tuning λ / dropout on a validation split.',
        bestFor: 'Most real-world ML and Deep Learning tasks.',
      },
    ],
    productionCases: [
      {
        company: 'Kaggle / Netflix Prize',
        system: 'Held-Out Leaderboard Splits',
        detail: 'Teams that over-tuned hyperparameters against the public leaderboard collapsed on the private final test split due to adaptive overfitting.',
      },
      {
        company: 'Zillow',
        system: 'Home Price Estimation',
        detail: 'Strict temporal splits (train on past months, validate on future sales) are mandatory because random splits leak market shifts.',
      },
    ],
    quiz: [
      {
        id: 'q-ai02-1',
        prompt: 'A model gets 99.8% accuracy on training data and 54% on unseen test data. What happened?',
        options: [
          'Overfitting—it memorized training noise instead of learning general patterns',
          'Underfitting—the model is too simple',
          'The learning rate was zero',
          'The dataset had zero variance',
        ],
        correctIndex: 0,
        explanation: 'A massive gap between near-perfect training score and poor test score is the classic signature of overfitting.',
      },
      {
        id: 'q-ai02-2',
        prompt: 'Why should you keep a sealed Test Set separate from the Validation Set?',
        options: [
          'Repeatedly tuning hyperparameters on a single split leaks information and biases evaluation',
          'Test sets do not contain any features',
          'Validation sets are used only after deployment',
          'To double the size of the training set',
        ],
        correctIndex: 0,
        explanation: 'Every time you pick settings based on Validation performance, you subtly fit to that split; a sealed Test Set keeps final scoring honest.',
      },
      {
        id: 'q-ai02-3',
        prompt: 'Which technique directly combats overfitting by penalizing overly large weights?',
        options: [
          'L2 Regularization (Weight Decay)',
          'Increasing polynomial degree from 3 to 15',
          'Training for 10x more epochs without stopping',
          'Deleting the validation split',
        ],
        correctIndex: 0,
        explanation: 'L2 regularization adds λ||w||² to the loss, nudging weights to stay small and smooth.',
      },
    ],
  },
  {
    id: 'ai-main-03',
    slug: 'loss-functions-gradient-descent',
    moduleId: 'ai-mod-universe',
    order: 3,
    title: 'Loss Landscapes & Gradient Descent Optimization',
    subtitle: 'How AI turns mistakes into compass directions—rolling downhill from random guesses to intelligence using SGD, Momentum, and Adam.',
    difficulty: 'Foundational',
    estimatedMinutes: 12,
    simulatorId: 'ai-core-gradient-descent',
    tags: ['Loss Function', 'Gradient Descent', 'Learning Rate', 'SGD', 'Adam Optimizer'],
    beginnerSummary:
      'Training an AI is like hiking down a foggy mountain at night: you feel which way the ground slopes under your boots (the gradient) and take a step downhill. Too tiny a step takes forever; too huge a leap sends you bouncing off the canyon walls.',
    mentalModel:
      'Optimization converts a differentiable Loss Function into parameter updates θ ← θ − η∇L(θ); Momentum and Adam smooth noisy slopes and adapt step sizes per parameter.',
    everydayAnalogy: {
      title: 'Finding the Lowest Valley in Thick Fog',
      story:
        'Imagine standing blindfolded on a hilly golf course trying to reach the lowest cup. **SGD** feels the slope right under your feet and takes one cautious step. **Momentum** acts like a heavy bowling ball that builds speed across flat stretches and glides over tiny bumps. **Adam** adds smart shock absorbers per direction so steep cliffs don’t throw you off course while gentle valleys still move briskly.',
      mapping: [
        { realWorld: 'Altitude on the foggy mountain', concept: 'Loss Function L(θ)' },
        { realWorld: 'Steepness under your boots', concept: 'Gradient ∇L(θ)' },
        { realWorld: 'Length of each stride', concept: 'Learning Rate η' },
        { realWorld: 'Heavy bowling ball smoothing zigzags', concept: 'Momentum / Adam Optimizer' },
      ],
    },
    predictPrompt: {
      question:
        'What happens if you crank the Learning Rate η way too high (e.g., 0.85) in a narrow canyon loss surface?',
      options: [
        'It reaches the bottom 10x faster with zero wobble',
        'It overshoots back and forth across the canyon walls and diverges!',
        'The ball freezes in place immediately',
      ],
      correctIndex: 1,
      reveal:
        'A giant step leaps completely over the valley floor onto the steeper opposite wall, making loss oscillate wildly or explode!',
    },
    feynmanPrompt:
      'Explain why a Learning Rate that is too small or too large both ruin training, and why Adam usually beats plain SGD on tricky ravines.',
    glossary: {
      'Loss Function': 'A mathematical scorecard measuring how far predictions are from ground truth (MSE for numbers, Cross-Entropy for classes).',
      'Gradient Descent': 'Iterative optimization stepping opposite the gradient ∇L(θ) to minimize error.',
      'Learning Rate (η)': 'Multiplier controlling how far weights move on each gradient step.',
      'SGD (Stochastic Gradient Descent)': 'Estimating gradients on small random mini-batches instead of the whole dataset.',
      'Adam Optimizer': 'Adaptive Moment Estimation tracking both moving average momentum (m_t) and per-weight gradient variance (v_t).',
      'Saddle Point': 'A flat critical point curving up in some directions and down in others—common in deep networks.',
    },
    keyTakeaways: [
      'Lower loss = better predictions; gradients point uphill, so we subtract η∇L to walk downhill.',
      'Learning rate is the single most sensitive training hyperparameter: warm up early, decay smoothly later.',
      'Adam normalizes step sizes across steep and flat coordinates, powering almost all modern Transformer training.',
    ],
    experiments: [
      {
        id: 'exp-ai03-1',
        title: 'Compare SGD vs. Adam Convergence',
        instruction: 'Switch Optimizer between "SGD" and "Adam" at moderate learning rate (0.12).',
        observation: 'Adam slices cleanly along the narrow ravine toward the minimum while plain SGD zigzags.',
      },
      {
        id: 'exp-ai03-2',
        title: 'Trigger Learning-Rate Divergence',
        instruction: 'Drag Learning Rate above 0.45 on SGD.',
        observation: 'Overshooting canyon walls causes loss spikes instead of smooth descent.',
      },
      {
        id: 'exp-ai03-3',
        title: 'Watch Momentum Glide Past Flat Spots',
        instruction: 'Select "Momentum" with Learning Rate ~0.18.',
        observation: 'Accumulated velocity accelerates smoothly through gentle slopes.',
      },
    ],
    sections: [
      {
        id: 'choosing-the-loss',
        title: 'MSE vs. Cross-Entropy: Picking the Right Scorecard',
        paragraphs: [
          'For predicting continuous numbers (housing prices), **Mean Squared Error (MSE)** `mean((y − ŷ)²)` punishes large errors quadratically. For probabilities and next-token prediction, **Cross-Entropy** `−log p(y_true)` gives explosive gradients whenever a model is confidently wrong—forcing rapid correction.',
        ],
        callout: {
          kind: 'formula',
          title: 'Adam Update Equations',
          body: 'm_t = β₁ m_{t-1} + (1−β₁) g_t  |  v_t = β₂ v_{t-1} + (1−β₂) g_t²  |  θ_{t+1} = θ_t − η · m̂_t / (√v̂_t + ε)',
        },
      },
      {
        id: 'lr-schedules',
        title: 'Why Frontier Models Warm Up and Cosine-Decay',
        paragraphs: [
          'Starting training at peak learning rate when weights are random causes early gradient explosions. Modern LLM runs start with a **Linear Warmup** (first ~1–2% of steps) followed by a **Cosine Annealing Decay** so the optimizer explores boldly early and settles softly into a wide flat minimum at the end.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'SGD, Momentum & Adam in Pure Python',
        language: 'python',
        caption: 'Exact update step logic behind every deep learning framework.',
        code: `def sgd_step(theta: float, grad: float, lr: float) -> float:
    return theta - lr * grad

def adam_step(theta: float, grad: float, m: float, v: float, t: int, lr=1e-3, b1=0.9, b2=0.999):
    m = b1 * m + (1 - b1) * grad
    v = b2 * v + (1 - b2) * (grad * grad)
    m_hat = m / (1 - b1 ** t)
    v_hat = v / (1 - b2 ** t)
    return theta - lr * m_hat / ((v_hat ** 0.5) + 1e-8), m, v`,
      },
      {
        title: 'Cosine Learning Rate Schedule (TypeScript)',
        language: 'typescript',
        caption: 'Warmup followed by cosine decay used in LLM pretraining.',
        code: `export function cosineLr(step: number, warmup: number, total: number, maxLr: number, minLr: number): number {
  if (step < warmup) return maxLr * ((step + 1) / Math.max(1, warmup));
  const progress = Math.min(1, (step - warmup) / Math.max(1, total - warmup));
  return minLr + 0.5 * (maxLr - minLr) * (1 + Math.cos(Math.PI * progress));
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'SGD + Momentum',
        pros: 'Minimal optimizer RAM (1 buffer); often generalizes brilliantly on vision CNNs.',
        cons: 'Sensitive to learning-rate tuning on anisotropic Transformer ravines.',
        bestFor: 'ResNets, vision backbones, tight memory budgets.',
      },
      {
        approach: 'Adam / AdamW',
        pros: 'Per-parameter adaptive scaling handles sparse & uneven gradients effortlessly.',
        cons: 'Stores 2 extra FP32 state tensors (m, v) per parameter.',
        bestFor: 'Transformers, LLMs, Diffusion, RL, default deep learning.',
      },
    ],
    productionCases: [
      {
        company: 'Meta AI',
        system: 'Llama 3 Pretraining',
        detail: 'Trained across trillions of tokens using AdamW with linear warmup and cosine learning-rate decay + gradient clipping at norm 1.0.',
      },
      {
        company: 'OpenAI',
        system: 'GPT Scaling Runs',
        detail: 'Pairs AdamW with empirical batch-size & learning-rate scaling laws to keep loss curves smooth across clusters.',
      },
    ],
    quiz: [
      {
        id: 'q-ai03-1',
        prompt: 'Why do we subtract the gradient (θ − η∇L) instead of adding it?',
        options: [
          'The gradient points uphill (steepest increase in error), so subtracting walks downhill toward lower loss',
          'Adding gradients turns neural networks into symbolic rules',
          'The gradient is always negative',
          'Subtracting increases the learning rate automatically',
        ],
        correctIndex: 0,
        explanation: '∇L points in the direction of steepest ascent of the loss; moving in −∇L descends toward a minimum.',
      },
      {
        id: 'q-ai03-2',
        prompt: 'What problem does Adam’s second moment v_t (running squared gradient average) solve?',
        options: [
          'It scales down huge updates on steep directions and boosts gentle updates on flat coordinates',
          'It eliminates the need for any training data',
          'It converts regression into K-Means clustering',
          'It guarantees zero overfitting on degree-20 polynomials',
        ],
        correctIndex: 0,
        explanation: 'Dividing by √v̂_t adapts step sizes individually per parameter based on gradient magnitude history.',
      },
      {
        id: 'q-ai03-3',
        prompt: 'If loss suddenly turns into NaN or bounces higher every step, what is the first fix to try?',
        options: [
          'Lower the learning rate (and add warmup / gradient clipping)',
          'Increase the learning rate by 10x',
          'Remove the activation functions',
          'Replace the test set with the training set',
        ],
        correctIndex: 0,
        explanation: 'Diverging or NaN loss almost always indicates steps overshooting the valley or exploding gradients.',
      },
    ],
  },
];
