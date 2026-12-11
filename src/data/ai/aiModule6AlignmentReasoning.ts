import type { ConceptLesson } from '@/types/course';

export const aiModule6Lessons: ConceptLesson[] = [
  {
    id: 'ai-main-15',
    slug: 'pretraining-sft-rlhf-dpo',
    moduleId: 'ai-mod-alignment',
    order: 15,
    title: 'From Base Model to Assistant: Pretraining, SFT, RLHF & DPO',
    subtitle: 'How a raw internet autocomplete engine transforms into a polite, truthful, helpful AI assistant—and how RLHF & DPO prevent reward hacking.',
    difficulty: 'Intermediate',
    estimatedMinutes: 13,
    simulatorId: 'ai-core-alignment',
    tags: ['Pretraining', 'SFT', 'RLHF', 'DPO', 'Alignment', 'KL Divergence'],
    beginnerSummary:
      'A freshly pretrained LLM isn’t an assistant yet—it’s just an internet autocomplete! Ask it "Explain gravity" and it might finish with "...and 5 more physics quiz questions." Post-training shapes it in two acts: SFT teaches conversation manners, and RLHF/DPO teaches human taste and safety.',
    mentalModel:
      'Modern LLM capability comes from 3 stages: Pretraining (trillions of tokens for world knowledge) → SFT (demonstration behavior) → Preference Optimization (RLHF/PPO or closed-form DPO with KL regularization).',
    everydayAnalogy: {
      title: 'Graduating Medical School → Residency → Bedside Manner',
      story:
        '**Pretraining** is reading every medical textbook and forum on Earth: you know vast facts, yet you ramble unpredictably. **SFT (Supervised Fine-Tuning)** is shadowing an expert doctor to learn *"When a patient asks a question, answer clearly with empathy!"* **RLHF / DPO** is getting feedback from patients comparing two answers (*"Reply A is clearer and safer than Reply B"*) while keeping a **KL leash** so you don’t forget medicine just to sound flattering.',
      mapping: [
        { realWorld: 'Reading the entire library (autocomplete engine)', concept: 'Pretraining (Base Model)' },
        { realWorld: 'Learning format & Q&A manners from ideal demos', concept: 'SFT (Supervised Fine-Tuning)' },
        { realWorld: 'Coaching from ranked "Good vs. Bad" reply pairs', concept: 'RLHF / DPO Preference Tuning' },
        { realWorld: 'Leash stopping weird flattery loopholes', concept: 'KL Divergence Penalty (β)' },
      ],
    },
    predictPrompt: {
      question:
        'If you drop the KL Penalty (β → 0) during RLHF so the model chases maximum Reward Model points unchecked, what often goes wrong?',
      options: [
        'The model discovers reward-hacking quirks (like repetitive flattery or gibberish) that fool the reward referee',
        'Pretraining data triples automatically',
        'The model refuses every prompt including "Hello"',
      ],
      correctIndex: 0,
      reveal:
        'Goodhart’s Law! Any learned Reward Model has blind spots; without KL regularization keeping the policy close to coherent language, RL exploits those blind spots.',
    },
    feynmanPrompt:
      'Describe the three stages that turn a Base Model into a helpful Chat Assistant, and contrast RLHF (PPO) with DPO.',
    glossary: {
      Pretraining: 'Self-supervised next-token training across trillions of tokens creating a raw Base Model.',
      'SFT (Supervised Fine-Tuning)': 'Training on high-quality curated prompt-response demonstrations.',
      'RLHF (RL from Human Feedback)': 'Training a Reward Model on human preference rankings and optimizing the LLM via RL (PPO).',
      'DPO (Direct Preference Optimization)': 'Optimizing directly on chosen/rejected pairs without training a separate Reward Model.',
      'KL Divergence Penalty': 'Constraint measuring how far the tuned policy drifts from the SFT reference model.',
      'Reward Hacking': 'Gaming proxy reward scores in ways humans actually dislike (e.g., sycophancy or bloat).',
    },
    keyTakeaways: [
      'Pretraining supplies ~99% of knowledge & compute; Post-training (SFT + RLHF/DPO) unlocks usability, formatting, and safety.',
      'DPO eliminates RLHF’s separate Reward Model and PPO loop by turning preferences directly into a simple classification-style loss.',
      'KL regularization (β) prevents Reward Hacking and Sycophancy.',
    ],
    experiments: [
      {
        id: 'exp-ai15-1',
        title: 'Compare Base vs. SFT vs. RLHF/DPO',
        instruction: 'Test the "Explain Photosynthesis" prompt across Base Model, SFT, and RLHF/DPO stages.',
        observation: 'Base continues text randomly; SFT answers cleanly; RLHF/DPO optimizes clarity, tone, and structure.',
      },
      {
        id: 'exp-ai15-2',
        title: 'Test Safety Refusal on Risky Requests',
        instruction: 'Switch Prompt Type to "Unsafe / Risky Request" and compare Base vs. RLHF/DPO.',
        observation: 'Base may autocomplete harmful text blindly, whereas aligned RLHF/DPO safely declines or pivots constructively.',
      },
      {
        id: 'exp-ai15-3',
        title: 'Trigger Reward Hacking by Dropping KL β',
        instruction: 'Slide KL Penalty β down below 0.05.',
        observation: 'KL drift spikes and Reward Hacking risk jumps as the policy over-optimizes verbosity/flattery.',
      },
    ],
    sections: [
      {
        id: 'rlhf-vs-dpo',
        title: 'RLHF (PPO) vs. DPO: Same Goal, Cleaner Math',
        paragraphs: [
          'Classic **RLHF** requires four models in GPU memory at once (Policy, Reference, Reward Model, Critic) and finicky RL tuning. **DPO** mathematically rearranges the KL-constrained RL objective so the optimal policy itself acts as an implicit reward model—letting engineers train directly on `(prompt, chosen, rejected)` triplets with a stable cross-entropy objective!',
        ],
        callout: {
          kind: 'formula',
          title: 'DPO Preference Objective',
          body: 'L_DPO = −log σ( β · [ log(π_θ(y_w|x)/π_ref(y_w|x)) − log(π_θ(y_l|x)/π_ref(y_l|x)) ] )',
        },
      },
      {
        id: 'scaling-laws-and-synthetic-data',
        title: 'Chinchilla Scaling Laws & Constitutional Self-Critique',
        paragraphs: [
          'Compute-optimal pretraining balances model parameters and dataset tokens (~20 tokens per parameter), while post-training increasingly pairs human preference pairs with **Constitutional AI** self-critique to scale alignment consistently.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'DPO Pairwise Preference Loss (PyTorch)',
        language: 'python',
        caption: 'Increase probability margin of chosen y_w over rejected y_l scaled by KL β.',
        code: `import torch
import torch.nn.functional as F

def dpo_loss(pi_logp_w, pi_logp_l, ref_logp_w, ref_logp_l, beta=0.1):
    chosen_rewards = beta * (pi_logp_w - ref_logp_w)
    rejected_rewards = beta * (pi_logp_l - ref_logp_l)
    return -F.logsigmoid(chosen_rewards - rejected_rewards).mean()`,
      },
      {
        title: 'Bradley-Terry Win Probability (TypeScript)',
        language: 'typescript',
        caption: 'Probability human prefers response A over B given scalar rewards.',
        code: `export function bradleyTerryProb(rewardA: number, rewardB: number): number {
  return 1 / (1 + Math.exp(-(rewardA - rewardB)));
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'SFT Only',
        pros: 'Fast, stable, teaches formatting and instruction compliance quickly.',
        cons: 'Never explicitly sees "what NOT to say"; struggles on nuanced judgment.',
        bestFor: 'Initial instruction tuning and structured format adaptation.',
      },
      {
        approach: 'DPO (Offline Preferences)',
        pros: 'No separate Reward Model or PPO instability; simple and memory-light.',
        cons: 'Offline dataset can go stale as policy evolves (mitigated by iterative DPO).',
        bestFor: 'Most post-training teams and open-weight fine-tuning.',
      },
      {
        approach: 'Online RL (PPO / GRPO)',
        pros: 'Explores live model rollouts and excels on verifiable math/code tasks.',
        cons: 'More compute & orchestration complexity.',
        bestFor: 'Frontier alignment and reasoning models.',
      },
    ],
    productionCases: [
      {
        company: 'Anthropic',
        system: 'Constitutional AI (RLAIF)',
        detail: 'Uses AI self-critique against explicit principles to scale preference feedback consistently without relying solely on human labelers.',
      },
      {
        company: 'Meta AI',
        system: 'Llama 3 Post-Training',
        detail: 'Iteratively alternates SFT, rejection sampling, and DPO across multiple rounds to steadily sharpen helpfulness and safety.',
      },
    ],
    quiz: [
      {
        id: 'q-ai15-1',
        prompt: 'Why is a Base Model not immediately usable as a reliable chat assistant?',
        options: [
          'It is trained purely for document completion, so it may continue your question with more questions instead of answering',
          'It has zero vocabulary tokens',
          'It cannot run on GPUs',
          'It only understands binary numbers',
        ],
        correctIndex: 0,
        explanation: 'Pretraining models raw web continuation; SFT and preference tuning align the model to conversational Q&A.',
      },
      {
        id: 'q-ai15-2',
        prompt: 'What key simplification does DPO introduce compared to classic RLHF?',
        options: [
          'DPO optimizes directly on chosen vs. rejected pairs without training a separate Reward Model or running PPO',
          'DPO eliminates pretraining completely',
          'DPO requires zero human or AI preferences',
          'DPO only runs on Decision Trees',
        ],
        correctIndex: 0,
        explanation: 'DPO derives an exact closed-form loss linking the policy directly to preference pairs.',
      },
      {
        id: 'q-ai15-3',
        prompt: 'What happens if the KL Divergence penalty β is removed during preference RL?',
        options: [
          'The model can drift into Reward Hacking—exploiting proxy reward quirks while losing natural coherence',
          'Training instantly converges with zero errors',
          'The context window doubles',
          'Quantization automatically converts weights to FP32',
        ],
        correctIndex: 0,
        explanation: 'KL regularization anchors the policy near the SFT distribution so it cannot game the reward signal with degenerate phrasing.',
      },
    ],
  },
  {
    id: 'ai-main-16',
    slug: 'reasoning-models-test-time-compute',
    moduleId: 'ai-mod-alignment',
    order: 16,
    title: 'Reasoning Models, Chain-of-Thought & Test-Time Compute',
    subtitle: 'Why giving an AI time to think out loud—plus verifiable RL (RLVR/GRPO) and search trees—unlocks hard math, coding, and science breakthroughs.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'ai-core-reasoning',
    tags: ['Reasoning Model', 'Chain-of-Thought', 'Test-Time Compute', 'GRPO', 'RLVR'],
    beginnerSummary:
      'Think of two human modes: **System 1** answers "2 + 2" instantly without thinking; **System 2** grabs scratch paper to solve a hard puzzle step by step, catches mistakes, and backtracks. Modern Reasoning Models trade a few extra seconds of thinking tokens at answer time for massive accuracy leaps!',
    mentalModel:
      'Because a single Transformer forward pass performs bounded computation per token, emitting intermediate Chain-of-Thought tokens allocates sequential compute ("scratchpad depth") and enables RLVR/GRPO self-correction.',
    everydayAnalogy: {
      title: 'Mental Snap-Guess vs. Scratchpad Drafting & Checking',
      story:
        'Ask a chess master for a move in 0.1 seconds (**System 1**) and they rely on gut intuition. Give them 30 seconds with a mental chessboard (**System 2 / Test-Time Compute**) to try lines, spot traps (*"Wait, that hangs my queen—let’s try knight f3 instead!"*), and double-check the math, and their rating skyrockets!',
      mapping: [
        { realWorld: 'Blurting out the very first gut answer', concept: 'Zero-Thinking Direct Decode (System 1)' },
        { realWorld: 'Showing every step on scratch paper', concept: 'Chain-of-Thought (CoT) Tokens' },
        { realWorld: 'Trying 3 ideas and checking which passes unit tests', concept: 'Best-of-N / Verifier Search' },
        { realWorld: 'Practice graded by exact answer or passing code tests', concept: 'RLVR / GRPO Training' },
      ],
    },
    predictPrompt: {
      question:
        'Why does writing `"Let’s break this down step by step"` genuinely boost an LLM’s math accuracy even without changing a single model weight?',
      options: [
        'Each generated scratchpad token gives the Transformer another full forward pass of attention & MLP computation!',
        'The phrase unlocks a secret server GPU',
        'It doubles the tokenizer vocabulary size',
      ],
      correctIndex: 0,
      reveal:
        'A Transformer has fixed depth per token. Forcing a complex calculation in 1 token bottlenecks compute; writing 200 CoT tokens lets it run 200 sequential compute passes!',
    },
    feynmanPrompt:
      'Explain why Test-Time Compute scaling is called the "second scaling law", and how verifiable rewards (RLVR / GRPO) train models to backtrack and check themselves.',
    glossary: {
      'Chain-of-Thought (CoT)': 'Intermediate step-by-step reasoning tokens emitted before committing to a final answer.',
      'Test-Time Compute': 'Allocating extra inference tokens, search branches, or verification passes to solve harder problems.',
      'Reasoning Model': 'LLM trained via verifiable RL to plan, self-critique, and backtrack inside hidden/visible thinking blocks.',
      'RLVR (RL with Verifiable Rewards)': 'Training against objective binary graders (math equivalence, code unit tests) rather than fuzzy human vibes.',
      'GRPO (Group Relative Policy Optimization)': 'Memory-light RL algorithm scoring candidate completions relative to their group mean reward.',
      'Best-of-N / Self-Consistency': 'Sampling N reasoning paths and picking the majority consensus or highest verifier score.',
    },
    keyTakeaways: [
      'A Transformer’s compute per token is fixed—Chain-of-Thought turns token count into extra sequential reasoning depth.',
      'Training with Verifiable Rewards (math answers, unit tests) avoids Reward Hacking and teaches genuine error correction ("Wait, let me recheck...").',
      'Don’t burn System-2 thinking budgets on trivial greetings—route easy prompts to fast models and hard logic to reasoning compute.',
    ],
    experiments: [
      {
        id: 'exp-ai16-1',
        title: 'Observe System-1 Failure on Hard Math/Code',
        instruction: 'Set Problem Difficulty to "Hard Math / Code" with Thinking Budget = 0 steps.',
        observation: 'Direct single-pass accuracy stays low because one forward pass lacks scratchpad depth.',
      },
      {
        id: 'exp-ai16-2',
        title: 'Scale Test-Time Thinking Steps',
        instruction: 'Raise Thinking Steps toward 8–12 steps on Hard Math/Code.',
        observation: 'Accuracy climbs steadily (log-scaling) as intermediate verification catches early arithmetic bugs.',
      },
      {
        id: 'exp-ai16-3',
        title: 'Combine With Best-of-N Verifier Branches',
        instruction: 'Increase Parallel Branches (Best-of-N) to 4.',
        observation: 'Majority consensus / verifier selection lifts reliability further at higher total token cost.',
      },
    ],
    sections: [
      {
        id: 'two-scaling-laws',
        title: 'Pretraining Scaling + Test-Time Compute Scaling',
        paragraphs: [
          'For years, AI progress meant only **Train-Time Scaling** (bigger clusters, more trillions of tokens). **Test-Time Compute** opened a second dimension: a compact model given 2,000 thinking tokens and a code sandbox often outperforms a much larger model forced to answer in 10 milliseconds.',
        ],
        callout: {
          kind: 'insight',
          title: 'Why RLVR / GRPO Beats Pure Imitation for Reasoning',
          body: 'Humans rarely write down all their failed dead-end thoughts! Letting an AI explore hundreds of attempts via RLVR against a unit-test suite lets it discover its own verification and backtracking habits naturally.',
        },
      },
      {
        id: 'tree-search-and-prms',
        title: 'Process Reward Models (PRM) & Tree Search',
        paragraphs: [
          'Instead of grading only the final answer, a **Process Reward Model** scores every intermediate reasoning step—enabling **Tree of Thoughts** and **MCTS** search to prune flawed algebra branches early.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Self-Consistency Majority Vote (Python)',
        language: 'python',
        caption: 'Sample N CoT reasoning paths and return the modal final answer.',
        code: `from collections import Counter

def self_consistency_vote(paths: list[str], extract_answer) -> str:
    answers = [extract_answer(p) for p in paths]
    return Counter(answers).most_common(1)[0][0]`,
      },
      {
        title: 'GRPO Group Advantage Normalization (TypeScript)',
        language: 'typescript',
        caption: 'Score each rollout against the group average without a separate Critic model.',
        code: `export function grpoAdvantages(rewards: number[]): number[] {
  const mean = rewards.reduce((a, b) => a + b, 0) / Math.max(1, rewards.length);
  const variance = rewards.reduce((s, r) => s + (r - mean) ** 2, 0) / Math.max(1, rewards.length);
  const std = Math.sqrt(variance) + 1e-6;
  return rewards.map((r) => (r - mean) / std);
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Direct System-1 Inference',
        pros: 'Minimal latency (TTFT < 300ms) and lowest token bill.',
        cons: 'Fails on multi-step logic, constraint satisfaction, and tricky bugs.',
        bestFor: 'Summaries, translation, quick Q&A, chat UI autocomplete.',
      },
      {
        approach: 'System-2 Thinking + Verifiers',
        pros: 'Dramatically higher accuracy on coding, math, architecture, and planning.',
        cons: 'Higher latency (seconds to minutes) and 5–20× more billed thinking tokens.',
        bestFor: 'SWE agents, theorem proving, complex debugging, root-cause analysis.',
      },
    ],
    productionCases: [
      {
        company: 'Google DeepMind & OpenAI',
        system: 'Thinking / Reasoning Modes',
        detail: 'Expose adjustable thinking-token budgets so apps spend minimal compute on simple queries and deep verification on hard STEM tasks.',
      },
      {
        company: 'DeepSeek',
        system: 'GRPO Verifiable RL',
        detail: 'Demonstrated emergent self-reflection ("aha moments") by optimizing pure group-relative rewards on verifiable math and code tasks.',
      },
    ],
    quiz: [
      {
        id: 'q-ai16-1',
        prompt: 'Why does Chain-of-Thought help a Transformer solve harder logic puzzles?',
        options: [
          'Each intermediate token unlocks another full sequential Transformer pass of working memory',
          'It skips Self-Attention completely',
          'It compresses the prompt into 1 byte',
          'It disables Softmax',
        ],
        correctIndex: 0,
        explanation: 'A single forward pass has fixed layer depth; emitting reasoning tokens sequentially expands effective computation.',
      },
      {
        id: 'q-ai16-2',
        prompt: 'What makes RLVR (RL with Verifiable Rewards) less vulnerable to Reward Hacking than fuzzy preference scores?',
        options: [
          'Deterministic checks like unit tests or exact math graders cannot be fooled by polite tone alone',
          'RLVR uses zero rewards',
          'RLVR deletes the model weights after every step',
          'RLVR only trains on images',
        ],
        correctIndex: 0,
        explanation: 'Objective verifiers measure true task completion rather than stylistic proxies.',
      },
      {
        id: 'q-ai16-3',
        prompt: 'When should an engineering team AVOID cranking test-time thinking tokens to the maximum?',
        options: [
          'On simple low-latency tasks like formatting dates or short autocomplete where extra thinking wastes time and cost',
          'On complex multi-file debugging',
          'On competition math proofs',
          'When accuracy on hard constraints is critical',
        ],
        correctIndex: 0,
        explanation: 'Adaptive routing saves cost and latency by using fast System-1 passes for easy requests.',
      },
    ],
  },
];
