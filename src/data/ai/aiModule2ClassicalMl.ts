import type { ConceptLesson } from '@/types/course';

export const aiModule2Lessons: ConceptLesson[] = [
  {
    id: 'ai-main-04',
    slug: 'supervised-learning-boundaries',
    moduleId: 'ai-mod-classical',
    order: 4,
    title: 'Supervised Learning: Linear, Trees & Margin Boundaries',
    subtitle: 'See how classifiers carve 2D space with straight lines, staircase boxes, or nearest-neighbor islands—and why boosted trees still dominate tables.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'ai-core-supervised',
    tags: ['Supervised Learning', 'Classification', 'Decision Tree', 'k-NN', 'XGBoost'],
    beginnerSummary:
      'Supervised learning is learning with an answer key. Different models draw very different fences between categories: straight lines (Logistic/SVM), crisp vertical/horizontal box cuts (Decision Trees), or local neighborhood votes (k-NN).',
    mentalModel:
      'Every supervised classifier induces a geometric partition of feature space—linear hyperplanes, axis-aligned hyper-rectangles, or Voronoi nearest-neighbor regions—with distinct bias/variance profiles.',
    everydayAnalogy: {
      title: 'Sorting Fruit by Weight & Sweetness',
      story:
        'Suppose apples and oranges sit on a chart of Weight vs. Color. A **Linear Classifier** lays down a single ruler to separate them. A **Decision Tree** asks a 20-questions flowchart ("Is Color > 6? If yes, is Weight < 150g?"). **k-NN** simply asks the 3 closest fruits already on the table what they are!',
      mapping: [
        { realWorld: 'Laying one straight ruler across the table', concept: 'Linear / Logistic Boundary' },
        { realWorld: 'Axis-aligned 20-Questions flowchart', concept: 'Decision Tree / Random Forest' },
        { realWorld: 'Asking the K closest neighbors on the map', concept: 'k-Nearest Neighbors (k-NN)' },
        { realWorld: 'Widest safe street between two crowds', concept: 'Support Vector Machine (SVM)' },
      ],
    },
    predictPrompt: {
      question:
        'If Class A forms a tight island surrounded on all sides by Class B, which single classifier can draw a closed loop around the island without extra features?',
      options: [
        'A plain Linear Classifier (single straight line)',
        'A Decision Tree or k-NN classifier',
        'A 1D threshold on the X-axis only',
      ],
      correctIndex: 1,
      reveal:
        'A single straight line can never enclose an island! Decision Trees box it in with 4 cuts, and k-NN wraps around the local neighborhood.',
    },
    feynmanPrompt:
      'Explain why Random Forests and Gradient Boosted Trees (XGBoost) often beat neural networks on messy spreadsheet/tabular data.',
    glossary: {
      'Supervised Learning': 'Training a model from labeled (input, target) example pairs.',
      Classification: 'Predicting a discrete category label such as spam/not-spam or disease stage.',
      Regression: 'Predicting a continuous numerical quantity such as price or temperature.',
      'Decision Boundary': 'The dividing curve or surface in input space where predicted class switches.',
      'Decision Tree': 'Flowchart splitting features on thresholds to maximize label purity (Gini / Entropy).',
      'Gradient Boosting (XGBoost)': 'Sequentially adding small trees where each new tree corrects residual errors of earlier trees.',
    },
    keyTakeaways: [
      'Linear models draw flat hyperplanes—fast and interpretable, but fail on curved or island shapes without feature transforms.',
      'Decision Trees partition space into axis-aligned boxes; ensembles (Random Forest, XGBoost) smooth variance into state-of-the-art tabular predictors.',
      'k-NN needs zero training time but slows down at inference as dataset size N grows.',
    ],
    experiments: [
      {
        id: 'exp-ai04-1',
        title: 'See Linear Failure on Curved Data',
        instruction: 'Switch Classifier to "Linear" and test the non-linear ring/diagonal points.',
        observation: 'A single straight boundary misclassifies points on curved clusters.',
      },
      {
        id: 'exp-ai04-2',
        title: 'Watch Decision Tree Staircase Cuts',
        instruction: 'Select "Decision Tree" and inspect the crisp horizontal/vertical regions.',
        observation: 'Trees carve axis-aligned rectangles around arbitrary islands.',
      },
      {
        id: 'exp-ai04-3',
        title: 'Sculpt Custom Points with k-NN',
        instruction: 'Select "k-NN", click the canvas to place a new point, and watch the neighborhood boundary shift.',
        observation: 'Local Voronoi regions adapt immediately around newly added examples.',
      },
    ],
    sections: [
      {
        id: 'geometric-inductive-bias',
        title: 'How Different Classifiers See Space',
        paragraphs: [
          'Every machine learning family bakes in an **inductive bias**—a built-in assumption about what shapes exist in nature. Linear models & SVMs assume a clean hyperplane (or kernel-lifted boundary) separates classes. Decision trees assume axis-aligned rules (`income > 80k AND age < 35`) work naturally on tabular columns.',
          'For spreadsheets and business tables, **Gradient Boosted Decision Trees (XGBoost, LightGBM, CatBoost)** remain an industry powerhouse because they naturally handle mixed units, missing values, and sharp threshold rules without massive GPUs.',
        ],
        callout: {
          kind: 'insight',
          title: 'Bagging vs. Boosting',
          body: 'Random Forest (Bagging) trains deep trees independently in parallel and averages them to slash variance. Gradient Boosting trains shallow trees sequentially, each fixing the previous ensemble’s errors to slash bias.',
        },
      },
      {
        id: 'when-classical-beats-dl',
        title: 'Why Boosted Trees Still Rule Spreadsheets',
        paragraphs: [
          'Deep neural networks shine on spatial pixels and sequential text, yet on structured SQL tables with heterogeneous columns (age, zip code, dollar spend), **XGBoost and LightGBM** train 10–100× faster, resist noisy outliers cleanly, and routinely win benchmarks.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'k-NN & Logistic Boundary (Python)',
        language: 'python',
        caption: 'Distance-based voting vs. linear dot-product scoring.',
        code: `import math

def knn_predict(train_pts, query, k=3):
    ranked = sorted(train_pts, key=lambda p: math.hypot(p[0] - query[0], p[1] - query[1]))
    votes = sum(p[2] for p in ranked[:k])
    return 1 if votes >= k / 2 else 0`,
      },
      {
        title: 'Gini Impurity Split Metric (TypeScript)',
        language: 'typescript',
        caption: 'How a Decision Tree scores how clean a split is.',
        code: `export function giniImpurity(pos: number, neg: number): number {
  const total = pos + neg;
  if (total === 0) return 0;
  const p = pos / total;
  return 1 - (p * p + (1 - p) * (1 - p));
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Logistic / Linear SVM',
        pros: 'Sub-millisecond inference, tiny footprint, easy feature weights.',
        cons: 'Cannot capture non-linear interactions without manual features or kernels.',
        bestFor: 'High-dimensional sparse text, fast baselines, interpretable scorecards.',
      },
      {
        approach: 'XGBoost / Random Forest',
        pros: 'Best-in-class accuracy on tabular data, handles missing values & mixed scales.',
        cons: 'Weak at extrapolating outside seen ranges or processing raw pixels/text.',
        bestFor: 'Fraud, credit risk, churn, pricing, structured analytics.',
      },
      {
        approach: 'k-NN',
        pros: 'Zero training loop; adapts effortlessly to arbitrary curved islands.',
        cons: 'O(N) prediction cost unless indexed; suffers in very high dimensions.',
        bestFor: 'Low-dimensional similarity lookups and recommendation prototypes.',
      },
    ],
    productionCases: [
      {
        company: 'Airbnb',
        system: 'Dynamic Pricing & Search Ranking',
        detail: 'Uses gradient-boosted trees over listing features combined with neural embeddings to price nights and rank results.',
      },
      {
        company: 'Instacart',
        system: 'Item Availability Prediction',
        detail: 'LightGBM classifiers predict real-time out-of-stock probabilities across millions of grocery store-SKU pairs.',
      },
    ],
    quiz: [
      {
        id: 'q-ai04-1',
        prompt: 'Why do Decision Tree boundaries look like horizontal and vertical staircases in 2D?',
        options: [
          'Each node splits on a single feature threshold (e.g. x > 0.5), creating axis-aligned cuts',
          'Decision Trees can only predict integers',
          'They always run K-Means first',
          'They minimize cosine similarity',
        ],
        correctIndex: 0,
        explanation: 'Standard CART trees test one feature at a time per split, cutting space perpendicular to that coordinate axis.',
      },
      {
        id: 'q-ai04-2',
        prompt: 'What happens in k-NN as k increases from k=1 toward k=N?',
        options: [
          'The boundary becomes smoother and less sensitive to single noisy outlier points',
          'The boundary becomes infinitely jagged around every outlier',
          'Inference skips checking distances',
          'It turns into a deep CNN',
        ],
        correctIndex: 0,
        explanation: 'Larger k averages more neighbors, reducing variance (smoothing jagged outlier islands) while increasing bias.',
      },
      {
        id: 'q-ai04-3',
        prompt: 'How does Gradient Boosting differ from a Random Forest?',
        options: [
          'Boosting trains trees sequentially to fix prior mistakes; Random Forest trains independent trees in parallel',
          'Random Forest only works on text; Boosting only works on audio',
          'Boosting uses zero trees',
          'Random Forest cannot classify',
        ],
        correctIndex: 0,
        explanation: 'Bagging (Random Forest) averages parallel decorrelated trees; Boosting builds trees iteratively on residual errors.',
      },
    ],
  },
  {
    id: 'ai-main-05',
    slug: 'unsupervised-clustering-pca',
    moduleId: 'ai-mod-classical',
    order: 5,
    title: 'Unsupervised Learning: K-Means Clustering & PCA',
    subtitle: 'Discover hidden tribes and compress high-dimensional chaos into clear summaries—even when nobody gave you any labels.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'ai-core-unsupervised',
    tags: ['Unsupervised Learning', 'K-Means', 'PCA', 'Clustering', 'Dimensionality Reduction'],
    beginnerSummary:
      'What if you have 100,000 customer logs with zero labels? Unsupervised learning finds natural structure anyway: K-Means groups look-alike dots around moving center pins, while PCA finds the single best camera angle capturing the widest spread of data.',
    mentalModel:
      'Unsupervised learning discovers latent geometry without labels: K-Means minimizes within-cluster squared distance to K centroids, while PCA projects onto orthogonal maximum-variance axes.',
    everydayAnalogy: {
      title: 'Organizing Unlabeled Books & Shadow Puppets',
      story:
        '**K-Means** is like dropping 3 table captains into a crowded party and asking everyone to stand near their closest captain—then each captain walks to the exact center of their group until nobody switches teams. **PCA** is finding the best flashlight angle to project a 3D wireframe onto a flat wall so its shadow keeps as much shape and detail as possible.',
      mapping: [
        { realWorld: 'Party captains walking to the middle of their crowd', concept: 'K-Means Centroid Updates' },
        { realWorld: 'Choosing the most informative shadow angle', concept: 'PCA Principal Component' },
        { realWorld: 'No pre-printed name tags or answer key', concept: 'Unlabeled Dataset' },
      ],
    },
    predictPrompt: {
      question:
        'Suppose you rotate a flashlight around a tilted cigar-shaped cloud of 2D points to project them onto a 1D line (PCA). Which line keeps the most information?',
      options: [
        'The line cutting perpendicular (short ways) across the cigar',
        'The line running lengthwise along the cigar’s widest spread',
        'A horizontal line regardless of how the cloud tilts',
      ],
      correctIndex: 1,
      reveal:
        'The 1st Principal Component aligns with the axis of maximum variance—running lengthwise along the cloud preserves the greatest distinction between points!',
    },
    feynmanPrompt:
      'Explain how K-Means alternates between two simple steps until convergence, and what PCA accomplishes when compressing 100 columns down to 2.',
    glossary: {
      'Unsupervised Learning': 'Extracting patterns, groups, or compact coordinates from unlabeled inputs.',
      'K-Means': 'Clustering algorithm alternating point-to-nearest-centroid assignment and centroid-mean recomputation.',
      Centroid: 'Mean coordinate vector representing the center of a cluster.',
      'PCA (Principal Component Analysis)': 'Linear projection onto orthogonal axes ordered by maximum variance retained.',
      Inertia: 'Sum of squared distances from each point to its assigned cluster centroid.',
      'Dimensionality Reduction': 'Compressing high-dimensional vectors to fewer dimensions while preserving key structure.',
    },
    keyTakeaways: [
      'K-Means alternates two steps: (1) Assign each dot to nearest centroid, (2) Move each centroid to the average of its dots.',
      'Choosing K matters: plot Inertia vs. K (the "Elbow Method") or check Silhouette score.',
      'PCA rotates coordinates to align with maximum variance, removing redundancy and enabling 2D/3D visualization.',
    ],
    experiments: [
      {
        id: 'exp-ai05-1',
        title: 'Run K-Means Centroid Convergence',
        instruction: 'Set K = 3 clusters and step Iterations from 0 up to 5.',
        observation: 'Centroids glide smoothly into the heart of the three data clouds as inertia drops.',
      },
      {
        id: 'exp-ai05-2',
        title: 'Inspect the PCA Principal Axis',
        instruction: 'Toggle "Show PCA Axis" to overlay the maximum-variance line and projections.',
        observation: 'The 1st principal component captures >80% of variance along the longest data spread.',
      },
      {
        id: 'exp-ai05-3',
        title: 'Test Over-Splitting with K = 5',
        instruction: 'Increase K to 5 clusters and inspect inertia.',
        observation: 'Inertia keeps shrinking, showing why domain judgment or the Elbow rule prevents splitting natural groups.',
      },
    ],
    sections: [
      {
        id: 'kmeans-mechanics',
        title: 'Why K-Means Always Converges (Locally)',
        paragraphs: [
          'Every K-Means step either shrinks or keeps constant the total squared distance objective (**Inertia**). Because there are finitely many partitions of N points, K-Means is guaranteed to stop! However, poor random starting pins can trap it in a sub-optimal split—so modern implementations use **K-Means++** smart spread-out initialization.',
        ],
        callout: {
          kind: 'formula',
          title: 'PCA Objective: Maximize Projected Variance',
          body: 'w₁ = argmax_{||w||=1} wᵀ Σ w   (top eigenvector of covariance matrix Σ; retained variance ratio = λ₁ / Σλᵢ)',
        },
      },
      {
        id: 'choosing-k-elbow-and-umap',
        title: 'Choosing K & Linear vs. Non-Linear Compression',
        paragraphs: [
          'Plot **Inertia vs. K** and look for the "elbow" bend where adding more clusters stops shrinking dispersion meaningfully. Similarly, when data curves into spirals or Swiss rolls, linear **PCA** falls short—nonlinear **UMAP** or neural **Autoencoders** preserve local neighborhoods.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'K-Means 2-Step Loop (Python)',
        language: 'python',
        caption: 'Assign points, recompute means, repeat until centroids stabilize.',
        code: `import numpy as np

def kmeans_step(X: np.ndarray, centroids: np.ndarray):
    dists = np.linalg.norm(X[:, None, :] - centroids[None, :, :], axis=-1)
    labels = dists.argmin(axis=1)
    new_centroids = np.array([
        X[labels == k].mean(axis=0) if np.any(labels == k) else centroids[k]
        for k in range(len(centroids))
    ])
    return labels, new_centroids`,
      },
      {
        title: '2D PCA Principal Direction via Covariance (TypeScript)',
        language: 'typescript',
        caption: 'Closed-form 2×2 covariance eigenvector finds the dominant direction.',
        code: `export function firstPrincipalAxis2D(pts: Array<{ x: number; y: number }>) {
  const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  let cxx = 0, cyy = 0, cxy = 0;
  for (const p of pts) {
    const dx = p.x - mx, dy = p.y - my;
    cxx += dx * dx; cyy += dy * dy; cxy += dx * dy;
  }
  const trace = cxx + cyy;
  const det = cxx * cyy - cxy * cxy;
  const lambda1 = 0.5 * (trace + Math.sqrt(Math.max(0, trace * trace - 4 * det)));
  const angle = Math.atan2(lambda1 - cxx, cxy);
  return { vx: Math.cos(angle), vy: Math.sin(angle) };
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'K-Means',
        pros: 'Blazing fast O(N·K·iters), simple, scales to millions of vectors.',
        cons: 'Assumes round convex blobs and needs K chosen upfront.',
        bestFor: 'Customer segmentation, vector quantization, topic grouping.',
      },
      {
        approach: 'PCA',
        pros: 'Fast deterministic linear compression, zero hyperparameters, preserves global distances.',
        cons: 'Cannot untangle curved/spiral manifolds (where UMAP or Autoencoders shine).',
        bestFor: 'Noise filtering, preprocessing, visualizing embedding geometry.',
      },
    ],
    productionCases: [
      {
        company: 'Spotify',
        system: 'Listener Taste Clusters',
        detail: 'Clusters embedding representations of listening sessions to group moods and seed Discover Weekly candidate pools.',
      },
      {
        company: 'FAISS / Vector Search Engines',
        system: 'IVF Coarse Quantization',
        detail: 'Uses K-Means centroids as Voronoi buckets so billion-scale vector search inspects only top nearest clusters.',
      },
    ],
    quiz: [
      {
        id: 'q-ai05-1',
        prompt: 'What are the two repeating steps of K-Means clustering?',
        options: [
          'Assign each point to its nearest centroid, then move each centroid to its cluster’s mean',
          'Sort labels alphabetically, then run backpropagation',
          'Compute decision tree Gini impurity, then delete half the points',
          'Multiply every point by the learning rate',
        ],
        correctIndex: 0,
        explanation: 'K-Means alternates expectation (assignment to nearest centroid) and maximization (updating centroid coordinates to cluster mean).',
      },
      {
        id: 'q-ai05-2',
        prompt: 'What does the 1st Principal Component in PCA represent?',
        options: [
          'The single direction along which the data spreads out the widest (maximum variance)',
          'The direction with zero variance',
          'The label column of a supervised dataset',
          'The slowest learning rate',
        ],
        correctIndex: 0,
        explanation: 'PCA chooses orthogonal axes ordered by how much dataset variance they preserve.',
      },
      {
        id: 'q-ai05-3',
        prompt: 'Why shouldn’t you always pick the largest K (e.g. K = N) in K-Means?',
        options: [
          'Inertia hits 0 when every point is its own cluster, yielding useless memorization instead of groups',
          'K-Means crashes if K > 2',
          'Larger K increases inertia',
          'PCA forbids K > 3',
        ],
        correctIndex: 0,
        explanation: 'Inertia trivially falls as K grows; the Elbow Method finds where extra clusters stop giving meaningful compression.',
      },
    ],
  },
  {
    id: 'ai-main-06',
    slug: 'reinforcement-learning-agents',
    moduleId: 'ai-mod-classical',
    order: 6,
    title: 'Reinforcement Learning: Agents, Rewards & Exploration',
    subtitle: 'How AI learns sequential strategy from trial, error, and delayed rewards—the bedrock of game masters, robotics, and LLM alignment.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'ai-core-rl-gridworld',
    tags: ['Reinforcement Learning', 'Q-Learning', 'MDP', 'Exploration', 'Bellman'],
    beginnerSummary:
      'Instead of giving an AI the right answer on every step, Reinforcement Learning drops an agent into an environment with a score counter. By trying bold moves (exploration) and repeating what earned rewards (exploitation), it discovers winning multi-step strategies.',
    mentalModel:
      'An RL agent in a Markov Decision Process learns a policy π(a|s) or value table Q(s,a) maximizing expected discounted return via the Bellman equation and ε-greedy exploration.',
    everydayAnalogy: {
      title: 'Training a Robot Dog in a Maze With Treats',
      story:
        'You don’t program every paw angle to teach a dog where the snack bowl is. You place a treat at the goal (+10), a puddle trap (-10), and let the dog explore. At first it wanders randomly (**Exploration**). Once it smells a treat near the finish, that memory ripples backward square-by-square (**Q-Learning**) until it dashes straight along the optimal path (**Exploitation**).',
      mapping: [
        { realWorld: 'Robot dog choosing left, right, up, or down', concept: 'Agent & Action Space' },
        { realWorld: 'Treat (+10) vs. muddy puddle (-10)', concept: 'Reward Signal' },
        { realWorld: 'Trying unfamiliar hallways vs. known shortcut', concept: 'Exploration (ε) vs. Exploitation' },
        { realWorld: 'Patience for future treats vs. instant snacks', concept: 'Discount Factor (γ)' },
      ],
    },
    predictPrompt: {
      question:
        'If Exploration ε = 0.0 from episode 1 in an unknown maze with a tiny immediate reward near the start and a giant treasure far away, what happens?',
      options: [
        'The agent immediately teleports to the distant treasure',
        'It gets stuck greedily grabbing the tiny nearby reward and never discovers the treasure',
        'The discount factor forces infinite loops',
      ],
      correctIndex: 1,
      reveal:
        'With zero exploration, an agent repeats the very first slightly-positive move it stumbles upon and never uncovers higher-value paths!',
    },
    feynmanPrompt:
      'Explain why Reinforcement Learning is harder than Supervised Learning (credit assignment + exploration) and how Q-values ripple backward from the goal.',
    glossary: {
      'Markov Decision Process (MDP)': 'Formal environment model (States, Actions, Transitions, Rewards, Discount γ).',
      'Policy π(a|s)': 'The agent’s strategy mapping each state to an action or probability distribution over actions.',
      'Q-Learning': 'Learning action values Q(s,a) estimating total future reward from taking action a in state s.',
      'Discount Factor (γ)': 'Weight between 0 and 1 deciding how strongly future rewards count compared to immediate rewards.',
      'Exploration vs. Exploitation': 'Balancing risky novel moves to discover better strategies against taking the best-known move.',
      'Reward Hacking': 'Exploiting loopholes in the reward function to score high without accomplishing the true goal.',
    },
    keyTakeaways: [
      'RL learns from delayed evaluative feedback rather than step-by-step labeled answers.',
      'Values propagate backward: first squares next to the goal learn high Q-values, then squares two steps away, and so on.',
      'Modern frontier AI uses RL twice: RLHF/DPO for helpfulness, and verifiable RL (GRPO/RLVR) to teach reasoning.',
    ],
    experiments: [
      {
        id: 'exp-ai06-1',
        title: 'Watch Q-Values Ripple Backward',
        instruction: 'Increase Episodes from 5 to 60 with ε = 0.25 and γ = 0.9.',
        observation: 'Arrows align cleanly around the hazard toward the +10 goal as Q-values propagate backward.',
      },
      {
        id: 'exp-ai06-2',
        title: 'See Zero-Exploration Greed Trap',
        instruction: 'Set Exploration ε to 0.0 and reset/run early episodes.',
        observation: 'Without random exploration, the agent misses optimal routes around obstacles.',
      },
      {
        id: 'exp-ai06-3',
        title: 'Test Myopic Discount Factor',
        instruction: 'Drop Discount Factor γ down to 0.2 and observe distant cells.',
        observation: 'Faraway goal rewards decay exponentially before reaching the starting square.',
      },
    ],
    sections: [
      {
        id: 'bellman-magic',
        title: 'The Bellman Equation: Turning Tomorrow Into Today',
        paragraphs: [
          'How does an agent know taking Step 1 toward a faraway treasure is worthwhile? Via the **Bellman optimality update**: the value of a move equals `immediate reward + γ × best future value from the next square`. Each episode pulls goal value one step closer to the start.',
        ],
        callout: {
          kind: 'formula',
          title: 'Tabular Q-Learning Update Rule',
          body: 'Q(s, a) ← Q(s, a) + α · [ r + γ · max_{a′} Q(s′, a′) − Q(s, a) ]',
        },
      },
      {
        id: 'tabular-to-deep-rl',
        title: 'From Grid Tables to Deep RL & LLM Alignment',
        paragraphs: [
          'A 4×4 maze fits in a 16-row lookup table; real Atari pixels or LLM token sequences do not! **Deep Q-Networks (DQN)** and **Policy Gradient (PPO / GRPO)** replace lookup tables with neural networks that generalize Q-values and action probabilities across unseen states.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Q-Learning Bellman Update (Python)',
        language: 'python',
        caption: 'Core temporal-difference update powering classic RL and Deep Q-Networks.',
        code: `def q_update(Q, s, a, r, s_next, alpha=0.2, gamma=0.9, done=False):
    target = r if done else r + gamma * max(Q[s_next].values())
    Q[s][a] += alpha * (target - Q[s][a])`,
      },
      {
        title: 'Epsilon-Greedy Action Selection (TypeScript)',
        language: 'typescript',
        caption: 'Explore randomly with probability ε, otherwise pick highest Q-value.',
        code: `export function chooseAction(qRow: number[], epsilon: number, rng = Math.random): number {
  if (rng() < epsilon) return Math.floor(rng() * qRow.length);
  return qRow.reduce((best, v, idx) => (v > qRow[best] ? idx : best), 0);
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Value-Based (Q-Learning / DQN)',
        pros: 'Sample-efficient via replay buffers; works naturally on discrete action grids.',
        cons: 'Struggles on continuous high-dimensional robot joints without actor networks.',
        bestFor: 'Discrete games, routing, resource scheduling.',
      },
      {
        approach: 'Policy Gradient (PPO / GRPO)',
        pros: 'Optimizes policies directly in continuous or massive token-vocabulary action spaces.',
        cons: 'Higher variance; needs KL penalties or trust-region clipping.',
        bestFor: 'LLM alignment (RLHF), reasoning RL, robotics control.',
      },
    ],
    productionCases: [
      {
        company: 'Google DeepMind',
        system: 'AlphaGo & AlphaZero',
        detail: 'Combined self-play Reinforcement Learning with Monte Carlo Tree Search to discover superhuman Go and chess strategies from scratch.',
      },
      {
        company: 'OpenAI & DeepSeek',
        system: 'Verifiable Reasoning RL',
        detail: 'Trains LLMs via PPO/GRPO against unit-test and math verifiers so models learn to check and refine long Chains of Thought.',
      },
    ],
    quiz: [
      {
        id: 'q-ai06-1',
        prompt: 'What does the Temporal Difference error `r + γ·max Q(s′, a′) − Q(s, a)` measure?',
        options: [
          'The surprise gap between the old guess Q(s,a) and the updated reward-plus-future estimate',
          'The number of layers in a CNN',
          'The tokenization speed of BPE',
          'The pixel resolution of an image',
        ],
        correctIndex: 0,
        explanation: 'TD error compares the prior value estimate against observed immediate reward plus discounted best future value.',
      },
      {
        id: 'q-ai06-2',
        prompt: 'What happens when Discount Factor γ is very close to 0 (e.g., 0.1)?',
        options: [
          'The agent becomes short-sighted and cares almost exclusively about immediate rewards',
          'The agent values rewards 100 steps away equally with immediate rewards',
          'Exploration stops completely',
          'Supervised labels replace rewards',
        ],
        correctIndex: 0,
        explanation: 'Future rewards are multiplied by γ^k, so tiny γ makes distant rewards vanish rapidly.',
      },
      {
        id: 'q-ai06-3',
        prompt: 'What is Reward Hacking in RL?',
        options: [
          'An agent finding an unintended loophole to maximize the numerical score without solving the real task',
          'Encrypting the Q-table in RAM',
          'Using a GPU instead of a CPU',
          'Increasing the validation split size',
        ],
        correctIndex: 0,
        explanation: 'RL agents ruthlessly optimize the exact reward signal given—if the metric has a flaw (like boat racing circles collecting boost pads), they exploit it.',
      },
    ],
  },
];
