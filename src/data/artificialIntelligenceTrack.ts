import type { Track } from '@/types/course';
import { aiModule1Lessons } from './ai/aiModule1Foundations';
import { aiModule2Lessons } from './ai/aiModule2ClassicalMl';
import { aiModule3Lessons } from './ai/aiModule3NeuralVision';
import { aiModule4Lessons } from './ai/aiModule4LanguageTransformers';
import { aiModule5Lessons } from './ai/aiModule5GenerativeMultimodal';
import { aiModule6Lessons } from './ai/aiModule6AlignmentReasoning';
import { aiModule7Lessons } from './ai/aiModule7AppliedAgentsSafety';

export const artificialIntelligenceTrack: Track = {
  id: 'artificial-intelligence',
  slug: 'artificial-intelligence',
  title: 'Artificial Intelligence: Zero to Frontier',
  shortTitle: 'AI Universe',
  category: 'Flagship AI Course',
  tagline: 'One-stop visual mastery of AI—welcoming everyone by default, with a Go Deeper switch into math, code & frontier architectures.',
  description:
    'Explore the complete AI universe from absolute zero: everyday analogies, live BPE tokenizers, glowing Transformer attention, Diffusion denoising, RLHF/DPO & Reasoning models, RAG, LoRA, Agents & Safety—plus a 180+ term Encyclopedia and 3D Latent Space Explorer.',
  accentColor: '#9333ea',
  has3DExplorer: true,
  explorer3DLabel: '3D AI Space',
  defaultDepth: 'beginner',
  status: 'active',
  modules: [
    {
      id: 'ai-mod-universe',
      order: 1,
      title: 'The AI Universe & How Machines Learn',
      description: 'AI vs. ML vs. Deep Learning vs. GenAI, overfitting vs. generalization, and gradient descent.',
      accentColor: '#8b5cf6',
    },
    {
      id: 'ai-mod-classical',
      order: 2,
      title: 'Classical Machine Learning Paradigms',
      description: 'Supervised boundaries, unsupervised K-Means & PCA, and Reinforcement Learning agents.',
      accentColor: '#2563eb',
    },
    {
      id: 'ai-mod-neural',
      order: 3,
      title: 'Neural Networks, Backprop & Vision',
      description: 'Non-linear activations solving XOR, residual skip highways, CNN filters & Vision Transformers.',
      accentColor: '#0891b2',
    },
    {
      id: 'ai-mod-transformers',
      order: 4,
      title: 'Language, Embeddings & Transformers',
      description: 'BPE subword tokenization, semantic vector arithmetic, and multi-head Q/K/V self-attention.',
      accentColor: '#059669',
    },
    {
      id: 'ai-mod-generative',
      order: 5,
      title: 'Generative AI: LLMs & Diffusion',
      description: 'Logits, Temperature, Top-K/Top-P sampling, latent diffusion denoising & multimodal AI.',
      accentColor: '#d97706',
    },
    {
      id: 'ai-mod-alignment',
      order: 6,
      title: 'Alignment, RLHF/DPO & Reasoning',
      description: 'Pretraining → SFT → RLHF/DPO preference tuning and System-2 test-time compute scaling.',
      accentColor: '#e11d48',
    },
    {
      id: 'ai-mod-applied',
      order: 7,
      title: 'Applied AI: RAG, LoRA, Agents & Safety',
      description: 'Prompting, grounded RAG, LoRA/QLoRA fine-tuning, ReAct/MCP tool agents, evals & guardrails.',
      accentColor: '#7c3aed',
    },
  ],
  lessons: [
    ...aiModule1Lessons,
    ...aiModule2Lessons,
    ...aiModule3Lessons,
    ...aiModule4Lessons,
    ...aiModule5Lessons,
    ...aiModule6Lessons,
    ...aiModule7Lessons,
  ].sort((a, b) => a.order - b.order),
  graphEdges: [
    { from: 'what-is-ai-ml-dl-genai', to: 'data-features-overfitting', label: 'learn from data' },
    { from: 'data-features-overfitting', to: 'loss-functions-gradient-descent', label: 'optimize fit' },
    { from: 'loss-functions-gradient-descent', to: 'supervised-learning-boundaries', label: 'labeled boundaries' },
    { from: 'data-features-overfitting', to: 'unsupervised-clustering-pca', label: 'unlabeled structure' },
    { from: 'loss-functions-gradient-descent', to: 'reinforcement-learning-agents', label: 'reward trial-and-error' },
    { from: 'supervised-learning-boundaries', to: 'neurons-activations-mlp', label: 'stack non-linear layers' },
    { from: 'loss-functions-gradient-descent', to: 'backpropagation-residual-highways', label: 'chain-rule blame' },
    { from: 'neurons-activations-mlp', to: 'backpropagation-residual-highways', label: 'train deep stacks' },
    { from: 'neurons-activations-mlp', to: 'computer-vision-cnns-vit', label: 'perceive pixels' },
    { from: 'what-is-ai-ml-dl-genai', to: 'tokenization-bpe-subwords', label: 'split language' },
    { from: 'tokenization-bpe-subwords', to: 'embeddings-vector-space', label: 'meaning coordinates' },
    { from: 'unsupervised-clustering-pca', to: 'embeddings-vector-space', label: 'latent geometry' },
    { from: 'embeddings-vector-space', to: 'self-attention-transformers', label: 'route context Q/K/V' },
    { from: 'backpropagation-residual-highways', to: 'self-attention-transformers', label: 'residual norms' },
    { from: 'computer-vision-cnns-vit', to: 'self-attention-transformers', label: 'patch attention' },
    { from: 'self-attention-transformers', to: 'llm-next-token-sampling', label: 'sample next token' },
    { from: 'self-attention-transformers', to: 'diffusion-multimodal-generation', label: 'cross-attend prompts' },
    { from: 'llm-next-token-sampling', to: 'pretraining-sft-rlhf-dpo', label: 'align preferences' },
    { from: 'reinforcement-learning-agents', to: 'pretraining-sft-rlhf-dpo', label: 'policy optimization' },
    { from: 'pretraining-sft-rlhf-dpo', to: 'reasoning-models-test-time-compute', label: 'verifiable thinking RL' },
    { from: 'embeddings-vector-space', to: 'prompting-context-rag', label: 'semantic retrieval' },
    { from: 'llm-next-token-sampling', to: 'prompting-context-rag', label: 'ground prompts' },
    { from: 'pretraining-sft-rlhf-dpo', to: 'finetuning-lora-quantization', label: 'adapt efficiently' },
    { from: 'prompting-context-rag', to: 'finetuning-lora-quantization', label: 'facts vs skill' },
    { from: 'reasoning-models-test-time-compute', to: 'ai-agents-tool-use-mcp', label: 'plan & call tools' },
    { from: 'prompting-context-rag', to: 'ai-agents-tool-use-mcp', label: 'external knowledge' },
    { from: 'ai-agents-tool-use-mcp', to: 'ai-evaluation-hallucinations-safety', label: 'guardrails & evals' },
    { from: 'prompting-context-rag', to: 'ai-evaluation-hallucinations-safety', label: 'curb hallucinations' },
  ],
};
