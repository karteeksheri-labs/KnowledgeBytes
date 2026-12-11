import type { ConceptLesson } from '@/types/course';

export const aiModule5Lessons: ConceptLesson[] = [
  {
    id: 'ai-main-13',
    slug: 'llm-next-token-sampling',
    moduleId: 'ai-mod-generative',
    order: 13,
    title: 'How LLMs Speak: Logits, Temperature, Top-K & Top-P',
    subtitle: 'Control how an LLM chooses each next word—from deterministic robotic precision (T=0) to wild poetic creativity via Temperature and Nucleus Top-P.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'ai-core-sampling',
    tags: ['LLM', 'Temperature', 'Top-P', 'Top-K', 'Logits', 'Softmax'],
    beginnerSummary:
      'Every time an LLM writes a word, it doesn’t look up one canned sentence—it ranks every token in its vocabulary with odds ("coffee 62%, tea 24%, matcha 8%, moonbeam 0.01%"). Temperature, Top-K, and Top-P decide whether to play it safe or roll creative dice!',
    mentalModel:
      'Decoding converts raw logit vector z into sampling probabilities `p_i = softmax(z_i / T)`, then truncates the tail via Top-K (fixed count) or Top-P (adaptive cumulative probability mass) before drawing the next token.',
    everydayAnalogy: {
      title: 'A Chef Picking From Ranked Ingredients With a Creativity Dial',
      story:
        'Imagine finishing `"After lunch I love a warm cup of ___"`. At **Temperature 0 (Greedy)**, the chef always picks the #1 favorite (`"coffee"`). At **Temperature 1.0**, `"tea"` and `"espresso"` get fair turns. Cranking **Temperature 1.8** flattens the odds so weird picks (`"soup"`, `"stardust"`) sneak in—unless **Top-P (Nucleus 0.9)** trims off the absurd 1% tail!',
      mapping: [
        { realWorld: 'Unscaled gut instinct scores for every word', concept: 'Logits (z)' },
        { realWorld: 'Converting scores into 100%-total odds', concept: 'Softmax' },
        { realWorld: 'Creativity vs. predictability dial', concept: 'Temperature (T)' },
        { realWorld: 'Adaptive shortlist covering top 90% of odds', concept: 'Top-P Nucleus Sampling' },
      ],
    },
    predictPrompt: {
      question:
        'If an LLM is 98% sure the next token in `2 + 2 = ___` is `"4"`, what happens to the shortlist size under **Top-P = 0.90**?',
      options: [
        'It still keeps 50 random alternative tokens',
        'The shortlist shrinks automatically to JUST `"4"` (1 token!), blocking absurd mistakes',
        'It forces `"4"` to have 0% probability',
      ],
      correctIndex: 1,
      reveal:
        'Because `"4"` already exceeds 90% cumulative mass, Top-P nucleus sampling cuts off every other token—adapting dynamically when the model is confident vs. creative!',
    },
    feynmanPrompt:
      'Explain how Temperature, Top-K, and Top-P work together, and why Top-P is smarter than a fixed Top-K across both math facts and creative writing.',
    glossary: {
      Logits: 'Raw unnormalized scores output by the model’s final linear layer before Softmax.',
      Softmax: 'Exponential normalization turning logits into probabilities summing to 1.',
      Temperature: 'Divisor T scaling logits before Softmax: lower = sharper/safer, higher = flatter/more creative.',
      'Top-K Sampling': 'Keeping only the K highest-scoring candidate tokens before sampling.',
      'Top-P (Nucleus) Sampling': 'Keeping the smallest set of top tokens whose cumulative probability reaches P.',
      Autoregressive: 'Generating one token at a time and feeding it right back in to predict the next.',
    },
    keyTakeaways: [
      'Temperature = 0 (Greedy) is best for deterministic JSON, SQL, math, and unit-test code.',
      'Top-P Nucleus adapts candidate count automatically: 1 token when certain, dozens when brainstorming.',
      'LLMs generate via two phases: Prefill (reading your prompt in parallel) and Decode (streaming 1 token per step).',
    ],
    experiments: [
      {
        id: 'exp-ai13-1',
        title: 'Lock Deterministic Greedy Output (T = 0)',
        instruction: 'Set Temperature near 0.0 (e.g., 0.1) and inspect the top probability bar.',
        observation: 'Almost 100% of probability mass collapses onto the #1 highest logit token.',
      },
      {
        id: 'exp-ai13-2',
        title: 'Flatten Odds With High Temperature',
        instruction: 'Slide Temperature up to 1.6 with Top-P = 1.0.',
        observation: 'Tail tokens gain substantial odds and Shannon entropy rises sharply.',
      },
      {
        id: 'exp-ai13-3',
        title: 'Trim the Absurd Tail With Top-P Nucleus',
        instruction: 'Keep Temperature at 1.4 and lower Top-P to 0.65.',
        observation: 'Low-probability tail tokens are pruned out while top plausible choices remain active.',
      },
    ],
    sections: [
      {
        id: 'temperature-and-nucleus-math',
        title: 'Softmax Scaling & Entropy Control',
        paragraphs: [
          'Raising `exp(z_i / T)` amplifies differences when `T < 1` and compresses differences when `T > 1`. However, high Temperature alone lifts nonsense tokens into contention. Pairing moderate Temperature with **Top-P (typically 0.90–0.95)** preserves expressive variety while amputating catastrophic hallucinations from the long tail.',
        ],
        callout: {
          kind: 'formula',
          title: 'Temperature-Scaled Softmax',
          body: 'P(w_i) = exp(z_i / T) / ∑_j exp(z_j / T)   |   As T → 0⁺, P → one-hot(argmax z)',
        },
      },
      {
        id: 'prefill-vs-decode-phases',
        title: 'Prefill (TTFT) vs. Autoregressive Decode (TPOT)',
        paragraphs: [
          'Every chat reply runs in two hardware regimes: **Prefill** ingests your entire prompt in one parallel GPU sweep (determining **Time To First Token**), while **Decode** streams out one sampled token per pass using cached Keys & Values (**KV Cache**).',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Temperature + Top-K + Top-P Sampler (Python)',
        language: 'python',
        caption: 'Exact probability filtering pipeline used in LLM inference engines.',
        code: `import math

def sample_probs(logits: list[float], temp=0.8, top_k=5, top_p=0.9) -> list[float]:
    if temp <= 0.01:
        best = max(range(len(logits)), key=lambda i: logits[i])
        return [1.0 if i == best else 0.0 for i in range(len(logits))]
    scaled = [z / temp for z in logits]
    m = max(scaled)
    exps = [math.exp(s - m) for s in scaled]
    s = sum(exps)
    probs = [e / s for e in exps]
    order = sorted(range(len(probs)), key=lambda i: probs[i], reverse=True)[:top_k]
    kept, cum = set(), 0.0
    for idx in order:
        kept.add(idx)
        cum += probs[idx]
        if cum >= top_p:
            break
    masked = [probs[i] if i in kept else 0.0 for i in range(len(probs))]
    tot = sum(masked) or 1.0
    return [p / tot for p in masked]`,
      },
      {
        title: 'Shannon Entropy Check (TypeScript)',
        language: 'typescript',
        caption: 'Measure uncertainty (in bits) of the active token distribution.',
        code: `export function tokenEntropyBits(probs: number[]): number {
  return -probs.reduce((h, p) => (p > 1e-9 ? h + p * Math.log2(p) : h), 0);
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Low Temp (0.0 – 0.2)',
        pros: 'Repeatable, factual, adheres strictly to JSON/code syntax.',
        cons: 'Can feel dry or repeat phrasing across brainstorms.',
        bestFor: 'Code generation, data extraction, classification, math.',
      },
      {
        approach: 'Balanced (Temp 0.7 – 0.9, Top-P 0.9)',
        pros: 'Natural, varied human phrasing without weird derailments.',
        cons: 'Outputs vary slightly between runs.',
        bestFor: 'Chat assistants, tutoring, creative writing.',
      },
    ],
    productionCases: [
      {
        company: 'Anthropic & OpenAI',
        system: 'Structured Decoding + Sampling',
        detail: 'Production APIs expose `temperature` and `top_p` alongside constrained JSON grammar masks so tool arguments never break syntax.',
      },
      {
        company: 'Cursor / GitHub Copilot',
        system: 'Low-Temp Autocomplete',
        detail: 'Uses near-zero temperature for inline code completions while allowing higher temperature for multi-option design brainstorming.',
      },
    ],
    quiz: [
      {
        id: 'q-ai13-1',
        prompt: 'What happens to a language model’s output probabilities as Temperature approaches 0?',
        options: [
          'Nearly 100% of probability concentrates on the single highest-logit token (greedy decoding)',
          'All vocabulary tokens become equally likely',
          'The model stops reading the prompt',
          'Perplexity drops to negative infinity',
        ],
        correctIndex: 0,
        explanation: 'Dividing logit gaps by tiny T magnifies the top logit exponentially under Softmax.',
      },
      {
        id: 'q-ai13-2',
        prompt: 'Why is Top-P (Nucleus) sampling often preferred over fixed Top-K?',
        options: [
          'Top-P dynamically shrinks the candidate list when confident and widens it when genuinely uncertain',
          'Top-P runs without Softmax',
          'Top-P always picks the lowest-probability word',
          'Top-P eliminates the need for tokenization',
        ],
        correctIndex: 0,
        explanation: 'Fixed Top-K=50 keeps 49 terrible tokens when 1 token has 99% probability, whereas Top-P trims cleanly.',
      },
      {
        id: 'q-ai13-3',
        prompt: 'Which sampling setting is best when asking an LLM to extract strict JSON invoice fields?',
        options: [
          'Temperature 0.0 – 0.1 (near-deterministic)',
          'Temperature 2.0 with Top-P 1.0',
          'Random uniform sampling over the vocabulary',
          'Pure forward Gaussian noise',
        ],
        correctIndex: 0,
        explanation: 'Extraction and structured code tasks prioritize accuracy and determinism over creative diversity.',
      },
    ],
  },
  {
    id: 'ai-main-14',
    slug: 'diffusion-multimodal-generation',
    moduleId: 'ai-mod-generative',
    order: 14,
    title: 'Diffusion Models & Multimodal Image/Audio/Video AI',
    subtitle: 'Watch pure TV static turn step-by-step into crisp art—how Forward Noising, Reverse Denoising, CFG guidance, and Vision-Language models work.',
    difficulty: 'Intermediate',
    estimatedMinutes: 13,
    simulatorId: 'ai-core-diffusion',
    tags: ['Diffusion Model', 'Latent Diffusion', 'CFG', 'DiT', 'Multimodal', 'VLM'],
    beginnerSummary:
      'LLMs write one word at a time, left to right. Image and video AI works like a sculptor chipping away at static: start with pure random TV snow, ask a neural network to remove a tiny bit of noise 20 times while guided by your prompt, and a sharp picture emerges!',
    mentalModel:
      'Diffusion models learn a score/noise estimator `ε_θ(x_t, t, prompt)` trained to invert a gradual Gaussian noising schedule; Classifier-Free Guidance (CFG) steers denoising toward text cross-attention alignment.',
    everydayAnalogy: {
      title: 'Developing a Polaroid in Reverse / Sculpting Marble',
      story:
        'Imagine taking a crisp photo and sprinkling static dust over it in 20 steps until it’s pure snow (**Forward Noising**). Training teaches an AI: *"Given snowy frame #14, predict which specks are dust!"* At creation time, we hand the AI brand-new random snow and subtract its predicted dust step-by-step (**Reverse Denoising**), while **Cross-Attention** whispers your text prompt (`"astronaut"`) at every step!',
      mapping: [
        { realWorld: 'Sprinkling static dust until the photo disappears', concept: 'Forward Noising Schedule' },
        { realWorld: 'Brushing off predicted dust layer by layer', concept: 'Reverse Denoising (DDPM / Flow)' },
        { realWorld: 'Working on a tiny thumbnail, then upscaling cleanly', concept: 'Latent Diffusion (VAE)' },
        { realWorld: 'Stepping harder toward your text description', concept: 'Classifier-Free Guidance (CFG)' },
      ],
    },
    predictPrompt: {
      question:
        'In the earliest reverse denoising steps (when the canvas is still mostly 95% random noise), what does a Diffusion model decide FIRST?',
      options: [
        'Tiny eyelash details and pixel grain',
        'Global composition, big shapes, and main color layout—fine details come in the final steps!',
        'The filename extension (.png vs .jpg)',
      ],
      correctIndex: 1,
      reveal:
        'Low-frequency big composition forms during high-noise early steps; high-frequency sharp edges, fur, and reflections refine in the final low-noise steps!',
    },
    feynmanPrompt:
      'Explain how a Diffusion Model learns from adding noise and then removing it, and why Latent Diffusion runs in compressed VAE space instead of raw pixels.',
    glossary: {
      'Diffusion Model': 'Generative model synthesizing images, audio, or video by iteratively denoising Gaussian static.',
      'Latent Diffusion': 'Running denoising in a compressed VAE latent grid (e.g. 64×64) rather than huge megapixel RGB.',
      'CFG (Classifier-Free Guidance)': 'Interpolating conditional and unconditional noise predictions to strengthen prompt adherence.',
      'Cross-Attention': 'Layer linking visual spatial patches (Queries) to prompt text tokens (Keys/Values).',
      'DiT (Diffusion Transformer)': 'Transformer architecture denoising latent patches—powering modern video models.',
      'VLM (Vision-Language Model)': 'Multimodal model fusing visual patch tokens and text tokens inside a single LLM.',
    },
    keyTakeaways: [
      'Forward noising needs zero AI (pure math); the AI learns solely to predict the noise to subtract in reverse.',
      'Latent Diffusion shrinks computation ~50× by denoising inside a smooth VAE compressed latent space.',
      'Modern Multimodal AI connects ViT image encoders, audio codecs, and DiT video generators seamlessly around Transformers.',
    ],
    experiments: [
      {
        id: 'exp-ai14-1',
        title: 'Scrub Reverse Denoising From Static to Art',
        instruction: 'Drag Step from 0 (Pure Noise) across to Step 20 (Final Clean Image).',
        observation: 'Global shapes solidify in early steps while crisp edges and highlights lock in at the end.',
      },
      {
        id: 'exp-ai14-2',
        title: 'Switch Prompts Across Subject Concepts',
        instruction: 'Switch Prompt between "Space Helmet", "Neon City", and "Pine Forest".',
        observation: 'Cross-attention text conditioning steers the exact same noise canvas into distinct compositions.',
      },
      {
        id: 'exp-ai14-3',
        title: 'Tune Classifier-Free Guidance (CFG)',
        instruction: 'Push CFG Guidance Scale from 1.0 up to 12.0.',
        observation: 'Low CFG drifts vaguely; balanced CFG (~7) snaps crisply to prompt; extreme CFG oversaturates contrast.',
      },
    ],
    sections: [
      {
        id: 'latent-diffusion-and-cfg',
        title: 'Why Latent Space + CFG + DiT Conquered Visual AI',
        paragraphs: [
          'Denoising a raw 1024×1024×3 image requires 3 million dimensions per step. **Latent Diffusion** first compresses images 8× spatially via a **VAE** into a compact `128×128×4` latent canvas. Inside that smooth latent space, either a **U-Net** or modern **Diffusion Transformer (DiT)** predicts noise or **Flow Matching** velocity.',
          'Meanwhile, **Multimodal VLMs** go the opposite direction—taking images, audio spectrograms, and video frames as input tokens alongside text so a single assistant can see your screen, hear your tone, and reason across modalities.',
        ],
        callout: {
          kind: 'formula',
          title: 'Classifier-Free Guidance (CFG) Formula',
          body: 'ε̂ = ε_uncond + s · (ε_cond(prompt) − ε_uncond)   |   Typical sweet spot: s ≈ 5.0–8.0',
        },
      },
      {
        id: 'audio-video-and-flow-matching',
        title: 'From Images to Flow Matching, Audio Codecs & Video',
        paragraphs: [
          'Modern multimodal generators generalize beyond U-Nets: **Flow Matching** straightens denoising trajectories for fewer steps, **RVQ Audio Codecs** tokenize speech waveforms directly, and **Spacetime DiTs** synthesize coherent multi-second video.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Forward Noising & CFG Step (Python)',
        language: 'python',
        caption: 'Closed-form noising at timestep t plus Classifier-Free Guidance mixing.',
        code: `import math

def forward_noise(x0: float, eps: float, alpha_bar_t: float) -> float:
    return math.sqrt(alpha_bar_t) * x0 + math.sqrt(1.0 - alpha_bar_t) * eps

def cfg_guided_noise(eps_uncond: float, eps_cond: float, guidance: float = 7.5) -> float:
    return eps_uncond + guidance * (eps_cond - eps_uncond)`,
      },
      {
        title: 'Cosine SNR Alpha-Bar Schedule (TypeScript)',
        language: 'typescript',
        caption: 'Smoothly decays signal fraction alphaBar from 1 (clean) to 0 (noise).',
        code: `export function alphaBarAtStep(step: number, totalSteps: number): number {
  const progress = Math.min(1, Math.max(0, step / Math.max(1, totalSteps)));
  const cleanProgress = 1 - progress; // 0 = pure noise, totalSteps = clean
  return Math.sin(cleanProgress * (Math.PI / 2)) ** 2;
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'GANs',
        pros: 'Single-pass ultra-fast image synthesis.',
        cons: 'Prone to mode collapse and unstable adversarial training.',
        bestFor: 'Legacy super-resolution and narrow-domain real-time filters.',
      },
      {
        approach: 'Latent Diffusion / Flow Matching (DiT)',
        pros: 'Stunning diversity, photorealism, rock-solid training, and ControlNet/text steering.',
        cons: 'Requires 10–50 iterative forward passes (accelerated via distillation/flow matching).',
        bestFor: 'Text-to-image, AI video (Sora/Veo), audio synthesis, editing.',
      },
    ],
    productionCases: [
      {
        company: 'Midjourney & Stability AI',
        system: 'Latent Diffusion Pipelines',
        detail: 'Combines compressed VAE latents, multi-text encoder cross-attention, and CFG scaling for high-res generation.',
      },
      {
        company: 'Google DeepMind / OpenAI',
        system: 'Spacetime DiT Video & Native Multimodality',
        detail: 'Patchifies video frames in time and space for Diffusion Transformers while uniting vision/audio/text inside unified transformers.',
      },
    ],
    quiz: [
      {
        id: 'q-ai14-1',
        prompt: 'What does a Diffusion Model actually predict at each reverse step?',
        options: [
          'The noise (or denoising velocity) present at timestep t so it can subtract a slice of static',
          'The exact JPEG file size',
          'A SQL query over pixel coordinates',
          'The user’s browser history',
        ],
        correctIndex: 0,
        explanation: 'By estimating ε_θ(x_t, t, prompt), the sampler iteratively removes predicted noise down to a clean sample.',
      },
      {
        id: 'q-ai14-2',
        prompt: 'Why is Latent Diffusion dramatically faster than pixel-space diffusion?',
        options: [
          'It compresses images with a VAE first so denoising runs on a much smaller latent grid',
          'It skips all neural networks',
          'It only generates black-and-white images',
          'It uses 1-step linear regression',
        ],
        correctIndex: 0,
        explanation: 'An 8× spatial VAE reduction shrinks pixel count by 64× while preserving perceptual quality.',
      },
      {
        id: 'q-ai14-3',
        prompt: 'What happens if Classifier-Free Guidance (CFG) scale is pushed far too high (e.g., 25)?',
        options: [
          'Colors oversaturate and artifacts appear as the sampler over-exaggerates prompt contrast',
          'The image turns into pure unconditioned static',
          'Generation finishes in 0 steps',
          'Text tokenization breaks',
        ],
        correctIndex: 0,
        explanation: 'Excessive CFG pushes samples off the natural image manifold into hyper-saturated, crunchy extremes.',
      },
    ],
  },
];
