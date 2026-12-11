import type { ConceptLesson } from '@/types/course';

export const aiModule4Lessons: ConceptLesson[] = [
  {
    id: 'ai-main-10',
    slug: 'tokenization-bpe-subwords',
    moduleId: 'ai-mod-transformers',
    order: 10,
    title: 'Tokenization & Subwords: How AI Reads Text & Code',
    subtitle: 'Why AI doesn’t read letters or whole words—it reads Byte-Pair Encoded (BPE) puzzle chunks, explaining "strawberry" R-counting quirks and API costs.',
    difficulty: 'Foundational',
    estimatedMinutes: 10,
    simulatorId: 'ai-core-tokenizer',
    tags: ['Tokenization', 'Token', 'BPE', 'NLP', 'Subwords'],
    beginnerSummary:
      'Before an AI reads a single word, a Tokenizer chops your message into numbered puzzle pieces called Tokens (~3–4 characters on average). Common words stay whole; weird words, emojis, and code indent spaces split into smaller fragments!',
    mentalModel:
      'Subword tokenization (BPE / WordPiece / SentencePiece) compresses raw UTF-8 text into a fixed 50k–128k vocabulary of integer IDs by greedily merging frequent adjacent byte/character pairs.',
    everydayAnalogy: {
      title: 'Building Sentences Out of LEGO Bricks Instead of Single Letters',
      story:
        'Spelling every word letter-by-letter ("c-a-t") is slow and repetitive. Memorizing every possible typo and slang word in one giant dictionary is impossible! **BPE Subword Tokenization** keeps frequent words ("the", "ing", "function") as single whole bricks while breaking rare words ("unbelievable" → `"un" + "believ" + "able"`) into familiar reusable pieces.',
      mapping: [
        { realWorld: 'Whole pre-molded LEGO piece for common words', concept: 'Full-Word Token' },
        { realWorld: 'Snapping prefix + root + suffix bricks together', concept: 'Subword Pieces (BPE)' },
        { realWorld: 'Catalog of every legal LEGO piece shape', concept: 'Model Vocabulary (|V|)' },
        { realWorld: 'Why counting letters inside a single brick feels tricky', concept: 'The "strawberry" Token Blindness' },
      ],
    },
    predictPrompt: {
      question:
        'Why do LLMs sometimes struggle when asked "How many letter r’s are in strawberry?" unless they spell it out step-by-step?',
      options: [
        'Because LLMs cannot read English',
        'Because the tokenizer hands the model 1 or 2 opaque integer IDs like [496, 675], hiding individual letters!',
        'Because the word strawberry is filtered by safety guardrails',
      ],
      correctIndex: 1,
      reveal:
        'To the Transformer, "strawberry" arrives as subword IDs like `"straw"` + `"berry"`, not `s-t-r-a-w-b-e-r-r-y`! Spelling it out forces single-letter tokens.',
    },
    feynmanPrompt:
      'Explain why AI uses subword tokens instead of single characters or whole dictionary words, and why leading spaces change token IDs.',
    glossary: {
      Token: 'A discrete text chunk (word, subword, punctuation, or byte) mapped to an integer ID.',
      Tokenizer: 'Deterministic encoder converting text strings into token IDs and decoding IDs back to text.',
      'BPE (Byte-Pair Encoding)': 'Compression-inspired algorithm iteratively merging the most frequent adjacent symbol pairs.',
      Vocabulary: 'Complete fixed dictionary of all tokens a model recognizes (commonly 32K–128K entries).',
      'Special Tokens': 'Control markers like `<BOS>`, `<EOS>`, or `<|assistant|>` framing conversation turns.',
    },
    keyTakeaways: [
      '100 English tokens ≈ 75 words; code, numbers, and non-Latin scripts often consume more tokens per concept.',
      'A leading space (" apple" vs "apple") usually produces a completely different token ID!',
      'BPE eliminates "unknown word" errors by falling back to single UTF-8 bytes when needed.',
    ],
    experiments: [
      {
        id: 'exp-ai10-1',
        title: 'Split Rare Words into Subword Chunks',
        instruction: 'Type or pick the "Strawberry & Unbelievable" preset and inspect token chips.',
        observation: 'Common words stay single chips while compound/rare words split into prefix, stem, and suffix tokens.',
      },
      {
        id: 'exp-ai10-2',
        title: 'Observe Code & Indentation Tokenization',
        instruction: 'Select the "Python Code" preset to inspect brackets, keywords, and spaces.',
        observation: 'Indentation and symbols consume distinct tokens, impacting coding context budgets.',
      },
      {
        id: 'exp-ai10-3',
        title: 'Test Byte-Level Emoji Splitting',
        instruction: 'Select the "Emoji & Multilingual" preset.',
        observation: 'Rare Unicode characters gracefully fall back to UTF-8 byte tokens without ever crashing.',
      },
    ],
    sections: [
      {
        id: 'how-bpe-learns',
        title: 'How BPE Builds Its Dictionary in 3 Steps',
        paragraphs: [
          'Start with individual bytes (`0..255`). Scan billions of text pages, find the single most frequent adjacent pair (say `t` + `h` → `th`), and mint it as a new token! Repeat 50,000 to 128,000 times. Soon `"tion"`, `" the"`, and `"return"` earn single IDs, while bizarre strings never trigger an `<UNK>` error because every byte exists in the base alphabet.',
        ],
        callout: {
          kind: 'insight',
          title: 'Tokenization Drives Latency & Pricing',
          body: 'LLM APIs bill per input + output token, and attention cost grows with token count. Non-English languages with less vocabulary coverage historically needed 2–4× more tokens for the same sentence—motivating modern 128K–256K multilingual tokenizers.',
        },
      },
      {
        id: 'special-tokens-and-chat-templates',
        title: 'Special Control Tokens & Chat Formatting',
        paragraphs: [
          'Beyond words, vocabularies reserve control markers like `<|system|>`, `<|user|>`, `<|assistant|>`, and `<EOS>` (End of Sequence) so an LLM knows who is speaking and cleanly stops generating when an answer finishes.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'One BPE Merge Pass (Python)',
        language: 'python',
        caption: 'Core frequency-pair counting and merge loop behind BPE training.',
        code: `from collections import Counter

def merge_most_frequent_pair(corpus_tokens: list[list[str]]) -> tuple[str, str] | None:
    pairs = Counter()
    for seq in corpus_tokens:
        for a, b in zip(seq, seq[1:]):
            pairs[(a, b)] += 1
    if not pairs:
        return None
    best_a, best_b = pairs.most_common(1)[0][0]
    return best_a, best_b`,
      },
      {
        title: 'Estimate API Token Budget (TypeScript)',
        language: 'typescript',
        caption: 'Quick rule-of-thumb token estimator for prompt budgeting.',
        code: `export function estimateTokens(text: string): number {
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\\s+/).length : 0;
  return Math.max(1, Math.round(Math.max(chars / 4, words * 1.33)));
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Small Vocabulary (32K)',
        pros: 'Smaller embedding & output head tables; faster final softmax.',
        cons: 'Longer token sequences per paragraph; slower multilingual/code generation.',
        bestFor: 'Compact single-language or edge SLMs.',
      },
      {
        approach: 'Large Vocabulary (128K–256K)',
        pros: 'Higher compression (fewer decode steps), strong multilingual & code efficiency.',
        cons: 'Larger embedding & LM-head memory footprint.',
        bestFor: 'Frontier multilingual & coding LLMs (Llama 3, GPT-4o, Gemini).',
      },
    ],
    productionCases: [
      {
        company: 'OpenAI',
        system: 'o200k_base Tokenizer',
        detail: 'Expanded from 100K to 200K tokens for GPT-4o, dramatically cutting token counts and latency across non-English scripts.',
      },
      {
        company: 'Anthropic & Google',
        system: 'Byte-Fallback Subwords',
        detail: 'Ensure arbitrary JSON, emojis, binary snippets, and multilingual text round-trip losslessly.',
      },
    ],
    quiz: [
      {
        id: 'q-ai10-1',
        prompt: 'Roughly how many English words equal 100 LLM tokens?',
        options: ['~75 words (about 4 characters per token)', '~1,000 words', 'Exactly 10 words', '100 sentences'],
        correctIndex: 0,
        explanation: 'In typical English text, 1 token averages ~3.5–4 characters, or roughly 0.75 words.',
      },
      {
        id: 'q-ai10-2',
        prompt: 'How does Byte-Pair Encoding (BPE) handle a brand-new made-up word it never saw during training?',
        options: [
          'It breaks it into known smaller subwords or UTF-8 bytes so it never fails',
          'It crashes with a syntax error',
          'It deletes the word silently',
          'It replaces it with a random image',
        ],
        correctIndex: 0,
        explanation: 'Byte-level BPE always retains individual bytes in its base vocabulary, guaranteeing lossless encoding of any string.',
      },
      {
        id: 'q-ai10-3',
        prompt: 'Why can " apple" (with a leading space) and "apple" have completely different token IDs?',
        options: [
          'Spaces are often merged onto the front of common words inside BPE vocabularies',
          'Tokenizers strip all spaces out first',
          'Capitalization deletes spaces',
          'Only punctuation gets tokenized',
        ],
        correctIndex: 0,
        explanation: 'Most BPE tokenizers attach leading whitespace (`Ġapple`), making `" apple"` and `"apple"` distinct vocabulary entries.',
      },
    ],
  },
  {
    id: 'ai-main-11',
    slug: 'embeddings-vector-space',
    moduleId: 'ai-mod-transformers',
    order: 11,
    title: 'Embeddings & Semantic Vector Space Arithmetic',
    subtitle: 'How AI translates words, sentences, and images into GPS coordinates where meaning becomes geometry—and `King − Man + Woman ≈ Queen`.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'ai-core-embeddings',
    tags: ['Embeddings', 'Vector Space', 'Cosine Similarity', 'Latent Space', 'Word2Vec'],
    beginnerSummary:
      'Computers can’t do math on raw letters—so AI maps every word or sentence to a list of numbers called an Embedding, like GPS coordinates in a giant meaning galaxy. Concepts with similar meanings land near each other, and directions encode relationships!',
    mentalModel:
      'Embeddings map discrete tokens or documents into dense vectors in R^d where semantic similarity aligns with cosine angle and conceptual offsets form linear directions.',
    everydayAnalogy: {
      title: 'A 3D Meaning Map Where Directions Are Concepts',
      story:
        'Imagine a huge 3D grocery store where aisles encode concepts: left-to-right is **Royalty**, front-to-back is **Gender**, and floor height is **Technology vs. Nature**. `"King"` and `"Queen"` sit in the high-Royalty aisle separated only by the Gender step (`Man → Woman`). Take `"King"`, subtract `"Man"`, add `"Woman"`, and your GPS lands right beside `"Queen"`!',
      mapping: [
        { realWorld: 'GPS coordinates of a concept in meaning space', concept: 'Embedding Vector' },
        { realWorld: 'Angle between two compass arrows', concept: 'Cosine Similarity' },
        { realWorld: 'Walking along the Gender aisle from King to Queen', concept: 'Linear Vector Arithmetic' },
      ],
    },
    predictPrompt: {
      question:
        'Two embedding vectors point in the exact same direction in 1,536-dimensional space, though one is twice as long. What is their Cosine Similarity?',
      options: ['0.50', '1.00 (maximum similarity!)', '0.00'],
      correctIndex: 1,
      reveal:
        'Cosine Similarity divides by vector lengths, measuring purely the angle! Same direction = cos(0°) = 1.00, making it ideal for comparing texts of different lengths.',
    },
    feynmanPrompt:
      'Explain what an Embedding is to someone who only knows spreadsheets, and why Cosine Similarity is preferred over counting exact keyword matches.',
    glossary: {
      Embedding: 'Dense vector of floating-point numbers encoding the semantic meaning of a word, sentence, or image.',
      'Cosine Similarity': 'Normalized dot product measuring how closely two vectors point in the same direction (−1 to +1).',
      'Vector Space': 'Multi-dimensional coordinate space where geometry reflects semantic relationships.',
      'Contextual Embedding': 'Dynamic vector produced by a Transformer so "bank" means different things in "river bank" vs. "bank loan".',
      'Contrastive Learning': 'Training embeddings by pulling matching pairs (image + caption) together and pushing non-matches apart.',
    },
    keyTakeaways: [
      'Embeddings convert symbols into continuous geometry so neural networks and search engines can compare meanings smoothly.',
      'Cosine Similarity ≈ +1 means nearly identical topic; ≈ 0 means unrelated; < 0 means opposite.',
      'Modern Retrieval-Augmented Generation (RAG) relies on sentence embeddings to match user questions to relevant documents.',
    ],
    experiments: [
      {
        id: 'exp-ai11-1',
        title: 'Compute King − Man + Woman',
        instruction: 'Select the classic "King − Man + Woman" analogy preset and inspect the nearest neighbor ranking.',
        observation: 'Resultant coordinates land closest to "Queen" with highest cosine similarity!',
      },
      {
        id: 'exp-ai11-2',
        title: 'Test Geography Analogy: Paris − France + Japan',
        instruction: 'Switch to the "Paris − France + Japan" analogy preset.',
        observation: 'The capital-city offset vector points directly to "Tokyo".',
      },
      {
        id: 'exp-ai11-3',
        title: 'Explore Tech vs. Nature Clusters',
        instruction: 'Switch to "Laptop − Office + Jungle" or inspect custom terms.',
        observation: 'Semantic neighborhoods cleanly separate technology, royalty, nature, and cities.',
      },
    ],
    sections: [
      {
        id: 'static-vs-contextual',
        title: 'From Word2Vec to Contextual Transformer Embeddings',
        paragraphs: [
          'Early **Word2Vec** gave `"apple"` one fixed coordinate—awkward when `"Apple"` could mean a fruit or a trillion-dollar tech company! Modern Transformers compute **Contextual Embeddings**: `"apple"` starts with one base lookup vector, then Self-Attention mixes surrounding words (`"pie"` vs `"MacBook"`) to steer its vector into the exact right neighborhood.',
        ],
        callout: {
          kind: 'formula',
          title: 'Cosine Similarity Formula',
          body: 'cos(u, v) = (u · v) / (||u||₂ · ||v||₂)  =  ∑ uᵢvᵢ / (√∑uᵢ² · √∑vᵢ²)',
        },
      },
      {
        id: 'contrastive-training-clip',
        title: 'Contrastive Learning & Cross-Modal Embeddings',
        paragraphs: [
          'Models like **CLIP** and **SigLIP** train an image encoder and a text encoder simultaneously via contrastive InfoNCE loss, placing a photo of a golden retriever and the caption `"happy dog"` at virtually the exact same coordinate in vector space.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Cosine Similarity & Vector Analogy (Python)',
        language: 'python',
        caption: 'Pure NumPy vector arithmetic and nearest-neighbor lookup.',
        code: `import numpy as np

def cosine_sim(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))

def solve_analogy(vecs: dict[str, np.ndarray], a: str, b: str, c: str) -> str:
    target = vecs[a] - vecs[b] + vecs[c]
    candidates = [k for k in vecs if k not in {a, b, c}]
    return max(candidates, key=lambda k: cosine_sim(target, vecs[k]))`,
      },
      {
        title: 'Cosine Similarity Helper (TypeScript)',
        language: 'typescript',
        caption: 'Compare document embeddings in browser or Node.',
        code: `export function cosineSimilarity(u: number[], v: number[]): number {
  let dot = 0, nu = 0, nv = 0;
  for (let i = 0; i < u.length; i++) {
    dot += u[i] * v[i];
    nu += u[i] * u[i];
    nv += v[i] * v[i];
  }
  return dot / (Math.sqrt(nu) * Math.sqrt(nv) || 1);
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Static Word Vectors (Word2Vec / GloVe)',
        pros: 'Ultra-fast lookup table; captures global word analogies.',
        cons: 'One vector per word—fails on homonyms like "bank" or "crane".',
        bestFor: 'Lightweight keyword expansion and educational demos.',
      },
      {
        approach: 'Contextual Sentence Embeddings',
        pros: 'Disambiguates polysemy and encodes full paragraph intent.',
        cons: 'Requires running a Transformer encoder forward pass.',
        bestFor: 'Semantic search, RAG pipelines, clustering, deduplication.',
      },
    ],
    productionCases: [
      {
        company: 'Google Search & YouTube',
        system: 'Two-Tower Retrieval Embeddings',
        detail: 'Maps queries and billions of videos into a shared embedding space to retrieve candidate matches in single-digit milliseconds.',
      },
      {
        company: 'OpenAI / Cohere',
        system: 'Dense Text Embedding APIs',
        detail: 'Compresses paragraphs into 1,024–3,072D Matryoshka vectors that keep high retrieval quality even when truncated to 256D.',
      },
    ],
    quiz: [
      {
        id: 'q-ai11-1',
        prompt: 'Why is Cosine Similarity widely used to compare text embeddings?',
        options: [
          'It measures the angle (shared meaning direction) between vectors regardless of magnitude',
          'It counts exact matching ASCII characters',
          'It sorts words alphabetically',
          'It forces every vector to have integer coordinates',
        ],
        correctIndex: 0,
        explanation: 'Cosine similarity normalizes vector norms so alignment in direction (semantic similarity) governs the score.',
      },
      {
        id: 'q-ai11-2',
        prompt: 'What limitation of Word2Vec did Transformer contextual embeddings solve?',
        options: [
          'The same word ("apple" fruit vs "Apple" company) gets different vectors depending on context',
          'Word2Vec could not store numbers',
          'Contextual embeddings require zero training data',
          'Word2Vec only supported emojis',
        ],
        correctIndex: 0,
        explanation: 'Attention updates token vectors using neighbors, cleanly separating distinct meanings of the same spelling.',
      },
      {
        id: 'q-ai11-3',
        prompt: 'If `Paris − France + Japan` lands near `Tokyo`, what does the vector `Paris − France` encode?',
        options: [
          'The abstract semantic relationship "capital city of"',
          'The population size of Tokyo',
          'The exact character length of France',
          'A negative cosine error',
        ],
        correctIndex: 0,
        explanation: 'Vector subtraction isolates the consistent directional offset representing "capital of country".',
      },
    ],
  },
  {
    id: 'ai-main-12',
    slug: 'self-attention-transformers',
    moduleId: 'ai-mod-transformers',
    order: 12,
    title: 'Self-Attention & Inside the Transformer Architecture',
    subtitle: 'Look inside the 2017 invention that sparked the modern AI revolution: how Query, Key, and Value spotlights route meaning across every word.',
    difficulty: 'Intermediate',
    estimatedMinutes: 14,
    simulatorId: 'ai-core-attention',
    tags: ['Transformer', 'Self-Attention', 'Q/K/V', 'Multi-Head Attention', 'RoPE', 'MoE'],
    beginnerSummary:
      'Before Transformers, AI read sentences one word at a time and forgot the beginning by the end. Self-Attention lets every word shine a spotlight across the entire sentence simultaneously to figure out which words clarify its meaning—like realizing "it" refers to "animal" or "street".',
    mentalModel:
      'Each Transformer block runs Multi-Head Scaled Dot-Product Attention (`softmax(QKᵀ / √d_k) V`) with RoPE positional cues, followed by a SwiGLU FFN and residual LayerNorm highways.',
    everydayAnalogy: {
      title: 'A Library Search Inside Every Word',
      story:
        'Imagine every word in `"The animal didn’t cross the street because it was too tired"` holding three cards: a **Query** ("What am I looking for? `it` asks: *Who was tired?*"), a **Key** ("What tag do I advertise? `animal` says: *I’m a living creature!*"), and a **Value** ("What meaning do I pass along if selected?"). When `it`’s Query matches `animal`’s Key, `"animal"` pours its meaning straight into `"it"`!',
      mapping: [
        { realWorld: 'Search bar question ("Who does `it` refer to?")', concept: 'Query (Q)' },
        { realWorld: 'Book spine label ("living creature, noun")', concept: 'Key (K)' },
        { realWorld: 'Actual book contents copied when matched', concept: 'Value (V)' },
        { realWorld: 'Multiple readers checking grammar vs. meaning at once', concept: 'Multi-Head Attention' },
      ],
    },
    predictPrompt: {
      question:
        'In `"The animal didn’t cross the street because it was too wide"`, which noun should Self-Attention link `"it"` to?',
      options: ['"animal"', '"street" (because streets are wide, not tired!)', '"didn’t"'],
      correctIndex: 1,
      reveal:
        'Changing ONE adjective at the end ("tired" → "wide") flips `"it"`’s attention arc from `"animal"` straight onto `"street"`—famous Winograd Schema reasoning!',
    },
    feynmanPrompt:
      'Explain Query, Key, and Value in Self-Attention using a search or library analogy, and explain why Transformers need Positional Encoding (like RoPE).',
    glossary: {
      Transformer: 'Parallel sequence architecture stacking Multi-Head Attention, Residual + Norm, and MLP blocks.',
      'Self-Attention': 'Mechanism letting every token weigh and blend information from all relevant tokens in context.',
      'Query / Key / Value (Q/K/V)': 'Three linear projections separating relevance lookup (Q·K) from content mixing (V).',
      'Multi-Head Attention': 'Running several attention heads in parallel to track syntax, pronouns, and semantics simultaneously.',
      'RoPE (Rotary Position Embedding)': 'Rotating Q and K vectors by position angle so attention naturally senses relative token distance.',
      'MoE (Mixture of Experts)': 'Routing each token to just top-k specialist FFN sub-networks so huge models stay fast.',
    },
    keyTakeaways: [
      'Attention weights are computed dynamically from input words, then normalized with Softmax so they sum to 100%.',
      'Dividing QKᵀ by √d_k keeps dot products from getting huge and saturating Softmax.',
      'Causal masking blocks future tokens during generation; RoPE stamps relative word order; MoE activates only specialist FFNs per token.',
    ],
    experiments: [
      {
        id: 'exp-ai12-1',
        title: 'Solve the Winograd Pronoun Flip ("tired")',
        instruction: 'Select the `"too tired"` sentence and click token `"it"`.',
        observation: 'Coreference attention arcs light up brightly between `"it"` and `"animal"`.',
      },
      {
        id: 'exp-ai12-2',
        title: 'Flip Meaning With One Word ("wide")',
        instruction: 'Switch sentence to `"too wide"` while inspecting `"it"`.',
        observation: 'Attention weight shifts sharply from `"animal"` onto `"street"`!',
      },
      {
        id: 'exp-ai12-3',
        title: 'Compare Multi-Head Roles',
        instruction: 'Switch Head between "Coreference", "Syntax", and "Semantic".',
        observation: 'Different heads specialize in distinct linguistic relationships across the exact same sentence.',
      },
    ],
    sections: [
      {
        id: 'scaled-dot-product',
        title: 'Inside the Attention Equation & Transformer Block',
        paragraphs: [
          'Why did Vaswani et al.’s 2017 *"Attention Is All You Need"* change everything? Old RNNs processed word 1, then word 2, then word 3 sequentially—slow on GPUs and prone to forgetting distant words. Self-Attention computes an `N × N` interaction matrix in parallel in O(1) sequential depth, letting token #5,000 talk directly to token #1 in a single step.',
          'Each decoder block repeats two residual sublayers: **(1) Causal Multi-Head Self-Attention** (gather context from earlier tokens) followed by **(2) SwiGLU Feed-Forward MLP** (retrieve stored factual associations and transform the representation).',
        ],
        callout: {
          kind: 'formula',
          title: 'Scaled Dot-Product Attention',
          body: 'Attention(Q, K, V) = softmax( (Q · Kᵀ) / √d_k + CausalMask ) · V',
        },
      },
      {
        id: 'modern-upgrades',
        title: 'Modern Upgrades: RoPE, GQA, FlashAttention & MoE',
        paragraphs: [
          'Today’s frontier Transformers keep the 2017 skeleton while optimizing four bottlenecks: **RoPE** replaces fixed position vectors for million-token generalization; **Grouped-Query Attention (GQA)** shares Keys/Values across Query heads to shrink KV memory; **FlashAttention** tiles softmax in ultra-fast GPU SRAM; and **Mixture of Experts (MoE)** activates only 2–8 of 64+ specialist FFNs per token.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Scaled Dot-Product Attention (PyTorch)',
        language: 'python',
        caption: 'The exact 6 lines of PyTorch at the core of every modern LLM.',
        code: `import math, torch
import torch.nn.functional as F

def attention(Q: torch.Tensor, K: torch.Tensor, V: torch.Tensor, causal=True):
    d_k = Q.size(-1)
    scores = (Q @ K.transpose(-2, -1)) / math.sqrt(d_k)
    if causal:
        mask = torch.triu(torch.ones_like(scores, dtype=torch.bool), diagonal=1)
        scores = scores.masked_fill(mask, float("-inf"))
    weights = F.softmax(scores, dim=-1)
    return weights @ V, weights`,
      },
      {
        title: 'Attention Weights Over Q/K Vectors (TypeScript)',
        language: 'typescript',
        caption: 'Compute scaled dot products and softmax distribution for one query.',
        code: `export function attentionRow(q: number[], keys: number[][]): number[] {
  const scale = Math.sqrt(q.length || 1);
  const logits = keys.map((k) => q.reduce((s, qi, i) => s + qi * k[i], 0) / scale);
  const maxL = Math.max(...logits);
  const exps = logits.map((l) => Math.exp(l - maxL));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Dense Transformer',
        pros: 'Simpler routing; every parameter participates on every token.',
        cons: 'Compute per token scales 1:1 with total parameter count.',
        bestFor: '1B–70B general models where max quality per param matters.',
      },
      {
        approach: 'Mixture of Experts (MoE)',
        pros: 'Frontier knowledge capacity at a fraction of active FLOPs/token.',
        cons: 'Still needs full VRAM for all experts + load-balancing router training.',
        bestFor: 'High-throughput frontier serving (Mixtral, DeepSeek, Gemini Flash).',
      },
    ],
    productionCases: [
      {
        company: 'Google DeepMind',
        system: 'Gemini Long-Context Attention',
        detail: 'Pairs RoPE scaling and FlashAttention-style kernels to attend coherently across 1–2 million tokens of codebases and video.',
      },
      {
        company: 'Mistral & DeepSeek',
        system: 'Sparse MoE Transformers',
        detail: 'Route each token to top active experts, delivering fast decode speeds comparable to much smaller dense models.',
      },
    ],
    quiz: [
      {
        id: 'q-ai12-1',
        prompt: 'In Self-Attention, what do Query, Key, and Value compute together?',
        options: [
          'Queries dot-product against Keys to score relevance, then take a weighted sum of Values',
          'Queries sort Values alphabetically before deleting Keys',
          'Keys multiply input pixels by 3×3 kernels',
          'Values mask out all earlier words',
        ],
        correctIndex: 0,
        explanation: 'QKᵀ scores pairwise relevance; softmax turns scores into weights; multiplying by V aggregates relevant information.',
      },
      {
        id: 'q-ai12-2',
        prompt: 'Why is `QKᵀ` divided by `√d_k` before Softmax?',
        options: [
          'Large dimensions make dot products huge, which pushes Softmax into saturated zero-gradient extremes',
          'To convert floating-point values into ASCII characters',
          'To double the sequence length',
          'To remove causal masking',
        ],
        correctIndex: 0,
        explanation: 'Scaling by 1/√d_k keeps logit variance near 1 regardless of head dimension d_k.',
      },
      {
        id: 'q-ai12-3',
        prompt: 'Why do decoder-only LLMs apply a Causal Mask during training?',
        options: [
          'So position t can only attend to tokens ≤ t and cannot cheat by peeking at future words',
          'To erase all punctuation tokens',
          'To force the model to always output temperature 0',
          'To convert images into audio',
        ],
        correctIndex: 0,
        explanation: 'Autoregressive next-token training runs all positions in parallel, so upper-triangular −∞ masking prevents future leakage.',
      },
    ],
  },
];
