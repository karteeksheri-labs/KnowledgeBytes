import type { ConceptLesson } from '@/types/course';

export const aiModule3Lessons: ConceptLesson[] = [
  {
    id: 'ai-main-07',
    slug: 'neurons-activations-mlp',
    moduleId: 'ai-mod-neural',
    order: 7,
    title: 'Neurons, Activations & Multi-Layer Perceptrons',
    subtitle: 'Discover why one straight line fails on XOR, how ReLU & GELU bend space, and how stacked hidden neurons approximate any function.',
    difficulty: 'Foundational',
    estimatedMinutes: 11,
    simulatorId: 'ai-core-mlp-xor',
    tags: ['Neural Network', 'MLP', 'Activation Function', 'ReLU', 'GELU', 'XOR'],
    beginnerSummary:
      'A single artificial neuron is just a weighted vote plus a straight dividing line. Stack multiple neurons behind a curving valve called an Activation Function (like ReLU or GELU), and they fold space to solve puzzles no straight line can touch!',
    mentalModel:
      'Without non-linear activations, N stacked linear layers collapse into one linear matrix multiply; inserting ReLU/GELU lets hidden units warp input coordinates into linearly separable space.',
    everydayAnalogy: {
      title: 'Folding Paper to Cut Out a Diagonal Star',
      story:
        'Try separating opposite corners of a checkerboard (red at top-left & bottom-right, blue at top-right & bottom-left—the famous **XOR problem**) using one straight scissor cut. Impossible! Now fold the paper once (**Hidden Layer + ReLU**): suddenly both reds land on one side and one straight cut separates them cleanly.',
      mapping: [
        { realWorld: 'Judging clues by importance and summing up', concept: 'Weighted Sum wᵀx + b' },
        { realWorld: 'Creasing or folding the paper', concept: 'Non-linear Activation (ReLU / GELU)' },
        { realWorld: 'Two-crease team solving checkerboard XOR', concept: '2-Layer MLP Hidden Units' },
      ],
    },
    predictPrompt: {
      question:
        'Suppose you stack 10 giant neural layers together, but choose a "Linear" activation φ(z) = z on every layer. Can it solve XOR?',
      options: [
        'Yes—10 layers are always enough regardless of activation',
        'No! Multiplying 10 linear matrices collapses into a single flat line',
        'Only if batch size is 1',
      ],
      correctIndex: 1,
      reveal:
        'W₁₀(...W₂(W₁x)) is mathematically identical to a single matrix W_total·x! Non-linear activations are what give Deep Learning its expressive power.',
    },
    feynmanPrompt:
      'Explain why a neural network without non-linear activation functions is no smarter than a single straight line, and how ReLU fixes it.',
    glossary: {
      'Artificial Neuron': 'Unit computing y = φ(wᵀx + b) from weighted inputs, bias, and an activation curve.',
      'MLP (Multi-Layer Perceptron)': 'Feedforward neural network stacking dense linear layers interleaved with non-linear activations.',
      'Activation Function': 'Non-linear function (ReLU, GELU, Sigmoid) allowing networks to bend decision surfaces.',
      ReLU: 'Rectified Linear Unit: max(0, x)—fast, sparse, and avoids positive saturation.',
      GELU: 'Gaussian Error Linear Unit: smooth probabilistic variant of ReLU favored in modern Transformers.',
      'XOR Problem': 'Classic checkerboard parity task proving single-layer linear models need hidden non-linear layers.',
    },
    keyTakeaways: [
      'Weights decide how strongly each clue matters; bias shifts the threshold.',
      'Non-linear activations (ReLU, GELU, Sigmoid) prevent deep networks from collapsing into one flat line.',
      'Two hidden ReLU/Sigmoid neurons warp 2D space so XOR becomes effortlessly solvable.',
    ],
    experiments: [
      {
        id: 'exp-ai07-1',
        title: 'Watch Linear Collapse on XOR',
        instruction: 'Select "Linear" activation even with 4 hidden units.',
        observation: 'The decision surface stays a flat plane—XOR accuracy stalls at 50%!',
      },
      {
        id: 'exp-ai07-2',
        title: 'Solve XOR With Hidden ReLU Neurons',
        instruction: 'Switch Activation to "ReLU" with 2 or 4 hidden units.',
        observation: 'Two angled creases carve out the diagonal corridor, hitting 100% XOR accuracy.',
      },
      {
        id: 'exp-ai07-3',
        title: 'Compare Smooth GELU vs. Sharp ReLU',
        instruction: 'Toggle between "ReLU" and "GELU" with 4 hidden units.',
        observation: 'GELU creates smooth curved contours around zero instead of sharp corners.',
      },
    ],
    sections: [
      {
        id: 'why-nonlinearity-matters',
        title: 'From Perceptron Winter to Universal Approximation',
        paragraphs: [
          'In 1969, Minsky and Papert famously highlighted that single-layer Perceptrons cannot learn XOR—triggering an early AI winter. Multi-Layer Perceptrons with smooth or piecewise-linear activations shatter that limit: the **Universal Approximation Theorem** proves that even one wide hidden layer can approximate any continuous function on a bounded domain.',
        ],
        callout: {
          kind: 'formula',
          title: 'Popular Activation Curves',
          body: 'ReLU(x) = max(0, x)   |   Sigmoid(x) = 1 / (1 + e⁻ˣ)   |   GELU(x) ≈ x · σ(1.702x)',
        },
      },
      {
        id: 'width-vs-depth',
        title: 'Why Modern AI Goes Deep Instead of One Giant Wide Layer',
        paragraphs: [
          'Although a single insanely wide hidden layer can theoretically fit any smooth function, deep networks compose hierarchical abstractions exponentially more efficiently—turning edges into motifs, motifs into parts, and parts into whole concepts.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: '2-Layer XOR MLP Forward Pass (PyTorch)',
        language: 'python',
        caption: 'Two linear layers with GELU/ReLU solve non-linearly separable XOR.',
        code: `import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(2, 4),
    nn.GELU(),
    nn.Linear(4, 1),
    nn.Sigmoid(),
)`,
      },
      {
        title: 'Neuron Forward & Activation Helpers (TypeScript)',
        language: 'typescript',
        caption: 'Compare Linear, Sigmoid, ReLU, and GELU outputs.',
        code: `export function activate(x: number, kind: 'linear' | 'sigmoid' | 'relu' | 'gelu'): number {
  if (kind === 'linear') return x;
  if (kind === 'relu') return Math.max(0, x);
  if (kind === 'sigmoid') return 1 / (1 + Math.exp(-x));
  return 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3)));
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Sigmoid / Tanh',
        pros: 'Smooth bounded outputs ideal for probabilities or gates.',
        cons: 'Saturates at large |x|, shrinking gradients in deep stacks.',
        bestFor: 'Final binary output head or small gating weights.',
      },
      {
        approach: 'ReLU / GELU / SwiGLU',
        pros: 'Clean gradient flow for positive signals; hardware-friendly & high accuracy.',
        cons: 'Plain ReLU can "die" if a unit stays permanently < 0 (fixed by GELU/LeakyReLU).',
        bestFor: 'All hidden layers in CNNs, MLPs, and modern LLMs.',
      },
    ],
    productionCases: [
      {
        company: 'Google / OpenAI',
        system: 'Transformer FFN Blocks',
        detail: 'Roughly two-thirds of parameters in GPT and Gemini live inside position-wise MLP/FFN layers using GELU or SwiGLU activations.',
      },
      {
        company: 'Meta AI',
        system: 'DLRM Ads Ranking',
        detail: 'Massive parallel MLP towers combine learned user and ad embeddings to predict click-through probability in real time.',
      },
    ],
    quiz: [
      {
        id: 'q-ai07-1',
        prompt: 'Why can’t a single-layer Perceptron solve the XOR puzzle?',
        options: [
          'Opposite corners cannot be separated by any single straight line',
          'XOR uses 3D tensors',
          'Perceptrons only work on images',
          'XOR has infinite classes',
        ],
        correctIndex: 0,
        explanation: 'XOR is non-linearly separable: no single line places (0,0),(1,1) on one side and (0,1),(1,0) on the other.',
      },
      {
        id: 'q-ai07-2',
        prompt: 'What happens if you remove all non-linear activation functions from a 20-layer neural network?',
        options: [
          'It mathematically collapses into a single linear transformation',
          'It solves XOR twice as fast',
          'Every weight turns into zero',
          'It automatically becomes a Diffusion model',
        ],
        correctIndex: 0,
        explanation: 'Compositions of linear maps are always linear: W₂₀...W₁x = W_eq·x.',
      },
      {
        id: 'q-ai07-3',
        prompt: 'Why did ReLU and GELU largely replace Sigmoid inside deep hidden layers?',
        options: [
          'Sigmoid squashes large inputs flat, starving deep layers of gradient signal',
          'Sigmoid outputs negative numbers larger than 100',
          'ReLU requires no matrix multiplication',
          'GELU only works on 1-layer networks',
        ],
        correctIndex: 0,
        explanation: 'Sigmoid’s derivative peaks at 0.25 and approaches 0 in flat tails, causing vanishing gradients across many layers.',
      },
    ],
  },
  {
    id: 'ai-main-08',
    slug: 'backpropagation-residual-highways',
    moduleId: 'ai-mod-neural',
    order: 8,
    title: 'Backpropagation, Vanishing Gradients & Residual Highways',
    subtitle: 'Trace how blame flows backward through deep networks—and why adding a simple `+ x` skip wire unlocked 100+ layer AI.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'ai-core-backprop',
    tags: ['Backpropagation', 'Vanishing Gradient', 'Residual Connection', 'ResNet', 'LayerNorm'],
    beginnerSummary:
      'Backpropagation is how a neural network sends "turn up" or "turn down" feedback backward from the final answer to early layers. In very deep stacks, that message fades to a whisper—until Residual Skip Connections add an express highway straight through!',
    mentalModel:
      'Backpropagation applies reverse-mode chain rule across layers; without residual identity terms (`y = F(x) + x`) and normalization, repeated Jacobian products attenuate gradients exponentially with depth.',
    everydayAnalogy: {
      title: 'The Game of Telephone vs. an Express Fiber Cable',
      story:
        'Imagine whispering an instruction down a line of 30 people: if each person whispers slightly quieter (×0.25), by person #1 the message is 0.000000000000000001—pure silence (**Vanishing Gradient**)! Adding a **Residual Connection** (`+ x`) is like running a crystal-clear megaphone pipe beside the line so the original signal arrives intact at every layer.',
      mapping: [
        { realWorld: 'Passing feedback backward person-by-person', concept: 'Backpropagation (Chain Rule)' },
        { realWorld: 'Whisper fading after 20 hops', concept: 'Vanishing Gradient' },
        { realWorld: 'Express pipe carrying the signal untouched', concept: 'Residual Skip Connection (+ x)' },
        { realWorld: 'Volume normalizer keeping voices steady', concept: 'LayerNorm / RMSNorm' },
      ],
    },
    predictPrompt: {
      question:
        'If each of 16 Sigmoid layers shrinks backward gradient strength to 0.25× of the layer ahead of it (without skip highways), roughly how strong is the gradient reaching Layer 1?',
      options: [
        'About 50% of the final gradient',
        'Less than 0.000000001 (practically zero—Layer 1 stops learning!)',
        '16× stronger than the final gradient',
      ],
      correctIndex: 1,
      reveal:
        '0.25¹⁶ ≈ 2.3 × 10⁻¹⁰! Early layers receive essentially zero learning signal unless ReLU, normalization, and residual skip connections carry gradients cleanly.',
    },
    feynmanPrompt:
      'Why did adding `y = F(x) + x` (just adding the input back!) suddenly allow neural networks to grow from 15 layers to 150+ layers?',
    glossary: {
      Backpropagation: 'Reverse-mode automatic differentiation computing dL/dW for every weight via the chain rule.',
      'Chain Rule': 'Calculus rule multiplying local derivatives along a path from output loss back to each parameter.',
      'Vanishing Gradient': 'Exponential shrinkage of gradient feedback as it passes backward through many layers.',
      'Residual Connection': 'Adding layer input directly to layer output (y = F(x) + x), creating an unimpeded gradient highway.',
      LayerNorm: 'Normalizing each token’s feature vector to stable mean/variance at every Transformer block.',
    },
    keyTakeaways: [
      'Forward pass computes predictions and caches intermediate activations; backward pass propagates error sensitivities in reverse.',
      'Without residual highways, deep networks either vanish (Sigmoid) or struggle to pass early signals cleanly.',
      'Residual skip connections (`+ x`) + LayerNorm/RMSNorm appear in every modern Transformer and Vision backbone.',
    ],
    experiments: [
      {
        id: 'exp-ai08-1',
        title: 'Observe Vanishing Gradients at Depth 18',
        instruction: 'Set Depth to 18 layers, Activation to "Sigmoid", and turn Residual Highways OFF.',
        observation: 'Gradient signal collapses near zero well before reaching Layer 1.',
      },
      {
        id: 'exp-ai08-2',
        title: 'Rescue Deep Flow With Residual Highways',
        instruction: 'Toggle "Residual Highways (+ x)" ON at Depth 18.',
        observation: 'The `+ 1` identity derivative preserves healthy gradient magnitude all the way back to Layer 1.',
      },
      {
        id: 'exp-ai08-3',
        title: 'Compare ReLU vs. Sigmoid Flow',
        instruction: 'Keep Residuals OFF and switch Activation from "Sigmoid" to "ReLU".',
        observation: 'ReLU preserves significantly stronger early-layer gradients than saturating Sigmoid.',
      },
    ],
    sections: [
      {
        id: 'chain-rule-highway',
        title: 'Why `+ x` Changes the Calculus Completely',
        paragraphs: [
          'In a plain chain `y = F(x)`, the backward derivative is `dy/dx = F′(x)`. Multiply 50 matrices with singular values < 1 and everything shrinks to dust. With a **Residual Block** `y = F(x) + x`, the derivative becomes `dy/dx = F′(x) + I`! That `+ I` identity term guarantees gradients have a direct express lane straight back to the earliest weights.',
        ],
        callout: {
          kind: 'formula',
          title: 'Residual Gradient Identity Highway',
          body: '∂L/∂x_l = (∂L/∂x_L) · ( I + ∂/∂x_l ∑ F_i(x_i) )  →  The "+ I" prevents gradient collapse!',
        },
      },
      {
        id: 'pre-norm-vs-post-norm',
        title: 'Pre-Norm vs. Post-Norm Stability in Large Transformers',
        paragraphs: [
          'Early Transformers normalized *after* adding the residual (`LayerNorm(x + F(x))`), often requiring delicate warmup. Modern LLMs normalize *before* each sublayer (`x + F(RMSNorm(x))`), keeping the central residual stream completely unobstructed from token embedding to output head.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: 'Pre-Norm Residual Transformer Block (PyTorch)',
        language: 'python',
        caption: 'Every modern LLM wraps Attention and MLP inside residual `+ x` highways.',
        code: `class ResidualBlock(nn.Module):
    def __init__(self, d_model: int, sublayer: nn.Module):
        super().__init__()
        self.norm = nn.RMSNorm(d_model)
        self.sublayer = sublayer

    def forward(self, x):
        return x + self.sublayer(self.norm(x))  # Express gradient highway`,
      },
      {
        title: 'Chain Rule Scalar Backprop Trace (TypeScript)',
        language: 'typescript',
        caption: 'Compute forward value and backward gradient through `y = (w * x) + x` vs `w * x`.',
        code: `export function backpropStep(gradOut: number, localDeriv: number, residual: boolean) {
  return gradOut * (residual ? localDeriv + 1 : localDeriv);
}`,
      },
    ],
    tradeOffs: [
      {
        approach: 'Plain Deep Stack (No Skips)',
        pros: 'Slightly simpler wiring.',
        cons: 'Degrades and stalls past ~15–20 layers from vanishing/shattered gradients.',
        bestFor: 'Shallow MLPs (2–5 layers) only.',
      },
      {
        approach: 'Residual + Pre-LayerNorm',
        pros: 'Trains stably to 100+ layers; smooth loss landscapes.',
        cons: 'Requires retaining skip tensor across sublayer execution.',
        bestFor: 'All modern LLMs, ResNets, ViTs, and Diffusion Transformers.',
      },
    ],
    productionCases: [
      {
        company: 'Microsoft Research',
        system: 'ResNet-152',
        detail: 'Adding simple identity skip connections shattered ImageNet records in 2015 by jumping cleanly from ~20 layers to 152+ layers.',
      },
      {
        company: 'DeepSeek / Meta Llama',
        system: 'Pre-RMSNorm Residual Stream',
        detail: 'Places RMSNorm before each sublayer inside the residual stream so 80–128 layer LLMs train without loss spikes.',
      },
    ],
    quiz: [
      {
        id: 'q-ai08-1',
        prompt: 'What causes the Vanishing Gradient problem in deep networks?',
        options: [
          'Multiplying many small local derivatives (< 1) backward shrinks early-layer gradients toward zero',
          'The dataset has too many training examples',
          'Residual skip connections delete weights',
          'Learning rate is set to infinity',
        ],
        correctIndex: 0,
        explanation: 'By the chain rule, gradients multiply across layers; factors < 1 decay exponentially with depth.',
      },
      {
        id: 'q-ai08-2',
        prompt: 'How does a Residual Connection `y = F(x) + x` help backpropagation?',
        options: [
          'Its derivative `F′(x) + 1` gives gradients an unobstructed `+1` highway directly backward',
          'It turns every activation into zero',
          'It replaces gradient descent with K-Means',
          'It halves the number of input tokens',
        ],
        correctIndex: 0,
        explanation: 'The identity addition contributes `I` to the Jacobian, preventing signal cancellation across deep blocks.',
      },
      {
        id: 'q-ai08-3',
        prompt: 'What role does LayerNorm / RMSNorm play alongside residual connections?',
        options: [
          'Keeps activation scales steady across layers so values neither explode nor collapse',
          'Tokenizes raw English strings into BPE integers',
          'Deletes unused GPU memory pages',
          'Adds random Gaussian noise to test labels',
        ],
        correctIndex: 0,
        explanation: 'Normalization stabilizes activation magnitudes at every block, making deep gradient optimization smooth.',
      },
    ],
  },
  {
    id: 'ai-main-09',
    slug: 'computer-vision-cnns-vit',
    moduleId: 'ai-mod-neural',
    order: 9,
    title: 'Computer Vision: Convolution Filters & Vision Patches',
    subtitle: 'See how AI perceives images—from sliding 3×3 edge-detecting CNN magnifying glasses to Vision Transformers connecting distant image patches.',
    difficulty: 'Intermediate',
    estimatedMinutes: 12,
    simulatorId: 'ai-core-vision-cnn',
    tags: ['Computer Vision', 'CNN', 'Convolution Kernel', 'Vision Transformer', 'Pooling'],
    beginnerSummary:
      'To a computer, a photo is just a huge grid of brightness numbers. **CNNs** slide tiny 3×3 magnifying glasses across the grid to spot edges and corners first, then assemble shapes. **Vision Transformers (ViT)** chop the photo into square puzzle tiles and let attention link the whole scene at once.',
    mentalModel:
      'CNNs bake in spatial locality and translation equivariance via shared sliding kernels + pooling; Vision Transformers flatten image patches into tokens so global self-attention relates distant regions from Layer 1.',
    everydayAnalogy: {
      title: 'Scanning With a Magnifying Glass vs. Spreading Puzzle Pieces',
      story:
        'Reading a giant mural with a small **magnifying glass** (CNN) lets you inspect every crisp brushstroke locally regardless of whether a cat sits on the left or right—then you step back (Pooling) to see the whole ear and face. A **Vision Transformer (ViT)** slices the mural into 16×16 photo tiles and spreads them on a table so the cat’s tail tile can immediately check the cat’s ear tile across the room!',
      mapping: [
        { realWorld: 'Sliding 3×3 magnifying glass spotting edges', concept: 'Convolution Kernel (CNN)' },
        { realWorld: 'Stepping back to summarize a 2×2 patch', concept: 'Max / Average Pooling' },
        { realWorld: 'Chopping photo into puzzle squares for attention', concept: 'Vision Transformer (ViT) Patches' },
      ],
    },
    predictPrompt: {
      question:
        'If you slide a Vertical Edge Kernel `[-1, 0, +1]` across a uniformly flat white patch (all pixel values = 1.0), what number comes out of the filter?',
      options: [
        '+3.0 (maximum bright edge)',
        '0.0 (flat areas cancel out completely!)',
        '-3.0',
      ],
      correctIndex: 1,
      reveal:
        '(-1×1) + (0×1) + (+1×1) = 0! Edge kernels light up ONLY where brightness changes sharply between neighbors—staying dark on flat walls and skies.',
    },
    feynmanPrompt:
      'Explain how a 3×3 convolution kernel detects edges on an image grid, and contrast how a CNN sees an image versus a Vision Transformer.',
    glossary: {
      'CNN (Convolutional Neural Network)': 'Vision architecture sliding shared local filter kernels over 2D grids.',
      'Convolution Kernel': 'Small weight matrix (e.g., 3×3) slid across pixels to produce a feature map.',
      'Feature Map': '2D output grid showing where a specific kernel pattern activated across the image.',
      Pooling: 'Downsampling operation (like MaxPool) summarizing local regions to shrink resolution.',
      'Vision Transformer (ViT)': 'Architecture converting square image patches into tokens processed by Transformer self-attention.',
    },
    keyTakeaways: [
      'A 3×3 filter shares just 9 weights across the entire image—making CNNs vastly lighter than naive dense MLPs on pixels.',
      'Early CNN layers detect simple lines & edges; middle layers combine corners/textures; deep layers recognize eyes, wheels, and dogs.',
      'Vision Transformers replace local kernels with global patch attention—powering modern multimodal VLMs.',
    ],
    experiments: [
      {
        id: 'exp-ai09-1',
        title: 'Isolate Vertical Edges on Your Drawing',
        instruction: 'Draw or select the "Vertical Bar / House" pattern and pick the "Vertical Edge" kernel.',
        observation: 'Flat white/black areas cancel to 0 while crisp left/right borders glow brightly!',
      },
      {
        id: 'exp-ai09-2',
        title: 'Switch to Horizontal Edge Detection',
        instruction: 'Select the "Horizontal Edge" kernel on the same pixel grid.',
        observation: 'Vertical lines vanish while top/bottom boundaries light up in the Feature Map.',
      },
      {
        id: 'exp-ai09-3',
        title: 'Compare Box Blur & ViT Patch View',
        instruction: 'Select "Box Blur" and toggle "ViT Patch Attention" to view global patch tokenization.',
        observation: 'Blur averages neighbors smoothly while ViT treats each region as a discrete token.',
      },
    ],
    sections: [
      {
        id: 'why-cnns-beat-mlps-on-pixels',
        title: 'Weight Sharing & Translation Equivariance',
        paragraphs: [
          'Connecting a 224×224×3 photo directly to a 1,000-neuron dense MLP layer would require **150 million weights in Layer 1 alone**—and learning a cat on the left wouldn’t teach it to spot the same cat on the right! A CNN’s 3×3 kernel uses just **27 weights** reused across every pixel, baking spatial locality and shift invariance right into the math.',
        ],
        callout: {
          kind: 'insight',
          title: 'How Multimodal LLMs See Photos',
          body: 'Models like Gemini, GPT-4o, and Claude use a Vision Transformer (ViT / SigLIP) to convert image patches into visual tokens that sit right beside text tokens inside the Transformer!',
        },
      },
      {
        id: 'detection-and-segmentation',
        title: 'Beyond Labels: Detection Boxes & Pixel Segmentation',
        paragraphs: [
          'Real perception goes past single image tags: **Object Detection** (YOLO, DETR) draws tight `(x, y, w, h)` bounding boxes around multiple objects at once, while **Semantic Segmentation** (U-Net, SAM) classifies every single pixel for self-driving lanes and medical scans.',
        ],
      },
    ],
    codeBlueprints: [
      {
        title: '2D Convolution Step in Pure Python',
        language: 'python',
        caption: 'Slide a 3×3 kernel across every interior position of a 2D pixel grid.',
        code: `def conv2d_3x3(img: list[list[float]], kernel: list[list[float]]) -> list[list[float]]:
    H, W = len(img), len(img[0])
    out = []
    for r in range(H - 2):
        row = []
        for c in range(W - 2):
            acc = sum(img[r + kr][c + kc] * kernel[kr][kc] for kr in range(3) for kc in range(3))
            row.append(round(acc, 2))
        out.append(row)
    return out`,
      },
      {
        title: 'Image Patchify for Vision Transformers (PyTorch)',
        language: 'python',
        caption: 'ViT embeds P×P patches using a stride-P convolution in 1 line of PyTorch.',
        code: `patch_embed = nn.Conv2d(in_channels=3, out_channels=768, kernel_size=16, stride=16)
# [B, 3, 224, 224] -> [B, 768, 14, 14] -> flatten to 196 patch tokens`,
      },
    ],
    tradeOffs: [
      {
        approach: 'CNN (ResNet / ConvNeXt)',
        pros: 'Data-efficient on smaller datasets; fast O(N) local compute on edge/mobile.',
        cons: 'Needs many stacked layers before opposite corners of an image interact.',
        bestFor: 'Mobile cameras, real-time detection, medical/satellite imagery.',
      },
      {
        approach: 'Vision Transformer (ViT)',
        pros: 'Global reasoning across the whole frame in Layer 1; merges naturally with LLMs.',
        cons: 'Quadratic O(P²) attention over patches; needs large pretraining datasets.',
        bestFor: 'Multimodal VLMs, CLIP encoders, foundation vision backbones.',
      },
    ],
    productionCases: [
      {
        company: 'Tesla / Waymo',
        system: 'Multi-Camera Perception',
        detail: 'Combines fast convolutional backbones with cross-camera spatial Transformer attention to fuse 360° road occupancy in real time.',
      },
      {
        company: 'Google Research',
        system: 'ViT & SigLIP',
        detail: 'Patch-based Vision Transformers pair directly with contrastive text encoders to power visual search and multimodal reasoning.',
      },
    ],
    quiz: [
      {
        id: 'q-ai09-1',
        prompt: 'Why do CNNs use far fewer parameters than a dense MLP on raw images?',
        options: [
          'A tiny 3×3 filter’s weights are shared and slid across every pixel position',
          'CNNs ignore color and brightness values',
          'CNNs delete 99% of pixels before running',
          'CNNs do not use weights',
        ],
        correctIndex: 0,
        explanation: 'Weight sharing applies the same small local kernel across all (x, y) coordinates instead of separate weights per pixel.',
      },
      {
        id: 'q-ai09-2',
        prompt: 'How does a Vision Transformer (ViT) feed an image into a standard Transformer?',
        options: [
          'It chops the image into fixed square patches and projects each patch into a token vector',
          'It converts the image into an English essay first',
          'It runs K-Means on every row',
          'It eliminates positional encodings',
        ],
        correctIndex: 0,
        explanation: 'ViT treats P×P image patches (plus positional embeddings) identically to word tokens in a Transformer.',
      },
      {
        id: 'q-ai09-3',
        prompt: 'What is the purpose of Max Pooling inside a classic CNN?',
        options: [
          'Shrinks spatial dimensions while preserving the strongest detected feature in each small patch',
          'Adds random static noise for diffusion',
          'Increases image resolution 4x',
          'Computes BPE merges',
        ],
        correctIndex: 0,
        explanation: 'Pooling downsamples feature maps, lowering compute and granting small shift tolerance.',
      },
    ],
  },
];
