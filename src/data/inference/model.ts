import { lessonFactory } from '../visualLesson';
import { inferenceActivities } from './activities';
const lesson = lessonFactory(inferenceActivities, 'Distributed AI');

export const modelLessons = [
  lesson('ai-execution', 1, 'Foundational', {
    id: 'ai-tokens', title: 'From prompt to first token', subtitle: 'Separate prompt prefill from the decode passes that extend a response.',
    intuition: 'Read the whole question once, choose the next word fragment, then use that choice to decide what follows.',
    model: 'In a decoder-only transformer, prefill processes known prompt positions with causal attention. The last prompt position supplies logits for the first generated token. Later passes depend on the tokens already selected.',
    analogy: {
      title: 'Reading a Mystery Novel All at Once vs. Writing One Sequel Sentence a Day',
      story: 'Prefill reads an entire 4,000-word prompt in one parallel GPU sweep (Compute-Bound—Tensor Cores run at 90% utilization!). Decode then writes one word at a time: to emit token #101, the GPU must haul ALL 70B model weights across HBM just for 1 vector (`Memory-Bandwidth Bound`)!',
      mapping: [
        { realWorld: 'Reading the whole brief simultaneously in one pass', concept: 'Prefill Phase (GEMM Compute-Bound)' },
        { realWorld: 'Drafting 1 new word per full textbook re-read', concept: 'Decode Phase (GEMV HBM-Bandwidth Bound)' },
        { realWorld: 'Wait before the first drafted word prints', concept: 'TTFT (Time To First Token)' },
      ],
    },
    feynmanPrompt: 'Contrast the hardware bottleneck of LLM Prefill (arithmetic intensity) against Decode, and explain why FlashAttention helps long prompts.',
    terms: { Token: 'A discrete vocabulary item produced by tokenization.', Tokenizer: 'A mapping between text and a sequence of token IDs.', Embedding: 'A vector representation associated with a token or other input.', Logits: 'Unnormalized scores over possible next tokens.', Prefill: 'Processing the known prompt to build its cache and compute the first next-token scores.', Decode: 'Incrementally consuming generated tokens to predict further tokens.', 'Causal attention': 'An attention pattern in which a position can use only itself and earlier positions.' },
    takeaways: ['Known prompt positions can be processed together within a layer.', 'Each newly chosen output becomes input to the next decode pass.'],
    deepDive: ['Count outputs and cached positions', 'Start with eight prompt tokens. Prefill computes their cached keys and values and emits the first sampled token. Three more passes consume three generated tokens, so eleven positions are cached and four output tokens have been emitted.', 'Time to first token includes queueing, preprocessing and prefill. The time between later tokens describes streaming pace. A single end-to-end latency number can hide a long initial pause or slow subsequent decoding.'],
    extraSections: [
      {
        id: 'ai-tokens-prefill-vs-decode',
        title: 'Compute-Bound Prefill vs. Memory-Bandwidth-Bound Decode',
        paragraphs: [
          'During **Prefill**, multiplying a `[seq_len × d_model]` prompt matrix against weight matrices reuses each loaded weight across hundreds of prompt tokens (`Arithmetic Intensity ∝ seq_len`)—keeping Tensor Cores saturated! During **Decode** at batch size 1, arithmetic intensity drops to ~`1–2 FLOP/byte`: the GPU spends >90% of step time reading multi-GB weights from HBM just to emit 1 token.',
          'This hardware asymmetry explains why modern serving engines (DistServe, Splitwise, vLLM P/D disaggregation) frequently run Prefill and Decode on separate GPU pools so a huge 100K-token document prefill never stalls active chat streaming.',
        ],
        callout: {
          kind: 'formula',
          title: 'Decode Bandwidth Ceiling (Batch = 1)',
          body: 'Max Tokens/sec ≈ GPU_HBM_Bandwidth ÷ Active_Weight_Bytes   |   e.g., 3,350 GB/s ÷ 140 GB (70B FP16) ≈ 24 tok/s max',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Prefill + Autoregressive KV-Cached Decode Loop (PyTorch)',
        language: 'python',
        caption: 'Prefill feeds all prompt tokens at once; decode feeds 1 token per step passing `past_key_values`.',
        code: `with torch.inference_mode():
    out = model(input_ids=prompt_ids, use_cache=True)   # Prefill
    past_kv = out.past_key_values
    next_id = out.logits[:, -1, :].argmax(dim=-1, keepdim=True)
    for _ in range(max_new_tokens - 1):                 # Decode loop
        out = model(input_ids=next_id, past_key_values=past_kv, use_cache=True)
        past_kv = out.past_key_values
        next_id = out.logits[:, -1, :].argmax(dim=-1, keepdim=True)`,
      },
      {
        title: 'Measure Prefill TTFT vs Decode TPOT Benchmark Formula',
        language: 'python',
        caption: 'Decompose end-to-end latency cleanly into Time To First Token and Time Per Output Token.',
        code: `def estimate_request_latency_ms(prompt_tokens: int, out_tokens: int, prefill_tps: float, decode_tps: float):
    ttft_ms = (prompt_tokens / prefill_tps) * 1000
    tpot_ms = 1000 / decode_tps
    return {"ttft_ms": round(ttft_ms, 1), "tpot_ms": round(tpot_ms, 2), "total_ms": round(ttft_ms + (out_tokens - 1) * tpot_ms, 1)}`,
      },
    ],
    prediction: ['How many outputs exist just after prefill in this trace?', ['Zero', 'One', 'As many as prompt positions'], 1, 'The final prompt position already yields the first next-token prediction.'],
    approaches: [['Greedy choice', 'Deterministic highest-scoring token', 'Limited diversity', 'Repeatable traces'], ['Sampling', 'Controls output diversity', 'Randomness complicates comparisons', 'Creative generation']],
    cases: [['Chat assistant', 'Streaming response', 'The interface can display the first emitted token while later passes continue.'], ['Summarization', 'Long input', 'A lengthy document can make prefill a large part of time to first token.']],
    questions: [
      ['Which phase processes the known prompt positions?', 'Prefill', 'Decode only', 'Vector indexing', 'Prefill builds initial state for generation.'],
      ['Which quantity does the model produce before a token is selected?', 'Logits', 'A physical GPU address', 'A document index', 'Next-token scores feed the selection rule.'],
      ['Eight prompt tokens and three decode passes cache how many positions here?', 'Eleven', 'Twelve', 'Eight', 'Each additional pass consumes and caches one preceding output.'],
    ],
  }),
  lesson('ai-execution', 2, 'Foundational', {
    id: 'ai-weights', title: 'Weights, precision & device memory', subtitle: 'Pack parameters into a fixed accelerator budget and inspect the space left for serving.',
    intuition: 'The same number of entries fits in fewer boxes when each entry uses fewer bits.',
    model: 'Raw weight storage equals parameter count times bits per parameter divided by eight. Deployment also needs quantization metadata, activation storage, KV memory and temporary buffers.',
    analogy: {
      title: 'Packing Delicate Glassware With Smaller Measuring Units',
      story: 'Storing weights in 16-bit FP16 takes 2 bytes per parameter (140 GB for a 70B model). Quantizing weights to INT4 packs two numbers per byte (35 GB!), plus tiny per-group scaling labels (e.g., 1 FP16 scale per 128 weights)—fitting a 70B model onto a single 48 GB–80 GB GPU AND doubling decode token speed!',
      mapping: [
        { realWorld: 'Standard 2-byte precision box per weight', concept: 'FP16 / BF16 (2 Bytes/Param)' },
        { realWorld: 'Packing two tiny values into 1 byte + group label', concept: 'INT4 Weight-Only Quantization + Group Scales' },
        { realWorld: 'Shrinking HBM trucks to double tok/s speed', concept: 'Memory-Bandwidth Decode Speedup' },
      ],
    },
    feynmanPrompt: 'Explain why INT4 weight quantization both shrinks VRAM footprint AND speeds up LLM decode generation, and account for scale/zero-point overhead.',
    terms: { Parameter: 'A learned numerical value such as a matrix weight.', Precision: 'The numerical representation and available significant bits.', FP16: 'A 16-bit floating-point format.', INT8: 'An eight-bit integer representation.', INT4: 'A four-bit integer representation, often packed two values per byte.', Quantization: 'Representing values with a smaller set of numerical levels, commonly with scales.', HBM: 'High-bandwidth memory attached to an accelerator.', Activation: 'An intermediate value computed during model execution.' },
    takeaways: ['Use explicit byte units when comparing capacity. This planner uses decimal GB.', 'A model fitting by raw weight count alone can still exceed the device budget during inference.'],
    deepDive: ['Build a memory budget', 'Seven billion FP16 weights need fourteen billion bytes. INT8 reduces the raw weights to seven billion bytes. The per-group scales used to map integers back to approximate values add storage. Some layers may stay in higher precision.', 'The planner fixes a 32 GB device and excludes all non-weight allocations. A practical deployment measures peak live memory with its intended context and concurrency, then compares accuracy and latency on representative inputs. Lower precision only improves throughput when supported kernels exploit it.'],
    extraSections: [
      {
        id: 'ai-weights-quant-formats',
        title: 'BF16 vs. FP8 vs. AWQ/GPTQ INT4 Quantization Budget',
        paragraphs: [
          'Why did **BF16** replace FP16 in modern training and serving? Both occupy 16 bits, yet BF16 keeps 8 exponent bits matching FP32 dynamic range—preventing activation overflow without loss scaling.',
          'For serving, **FP8 (W8A8)** cuts both weights and activations to 8 bits to unlock 2× Hopper/Ada Tensor Core throughput, whereas **AWQ/GPTQ INT4 (W4A16)** stores 0.5 bytes/weight plus ~0.125 bytes for group-size-128 FP16 scales/zeros (~0.625 B/param effective) and dequantizes on-the-fly in registers during memory-bound decode!',
        ],
        callout: {
          kind: 'formula',
          title: 'Total Serving GPU Memory Budget',
          body: 'VRAM_Required = Weight_Bytes + Group_Scales + KV_Cache(batch × seq) + Activation_Scratch + CUDA_Workspace (~1–2 GB)',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Symmetric Group-Wise INT4 Weight Quantization Sketch',
        language: 'python',
        caption: 'Quantize a weight group to [-7, 7] with a single per-group FP16 scale factor.',
        code: `import torch

def quantize_group_int4(w: torch.Tensor, group_size: int = 128):
    w_g = w.view(-1, group_size)
    scales = w_g.abs().amax(dim=-1, keepdim=True).clamp(min=1e-8) / 7.0
    q = torch.clamp(torch.round(w_g / scales), -8, 7).to(torch.int8)
    return q, scales.to(torch.float16)`,
      },
      {
        title: 'Estimate Full Serving VRAM Footprint (Weights + Scales + KV)',
        language: 'python',
        caption: 'Account for weights, group scales, and runtime overhead before picking GPU SKU.',
        code: `def estimate_model_gb(params_b: float, bits: int, group_size: int = 128) -> float:
    weight_gb = params_b * bits / 8.0
    scale_gb = 0.0 if bits >= 16 else (params_b / group_size) * 2.0  # FP16 scale per group
    return round(weight_gb + scale_gb + 1.5, 2) # +1.5 GB CUDA/runtime scratch`,
      },
    ],
    prediction: ['Which raw footprint fits eight billion packed INT4 weights?', ['4 GB', '8 GB', '32 GB'], 0, 'Eight billion times half a byte equals four billion bytes.'],
    approaches: [['Higher precision', 'Simpler numerical baseline', 'Larger memory traffic and footprint', 'Quality-sensitive baselines'], ['Weight quantization', 'Smaller parameter footprint', 'Calibration or quality trade-offs', 'Capacity-limited serving']],
    cases: [['Edge inference', 'Limited memory', 'Weight compression can leave space for the runtime and activations.'], ['Model serving', 'Quality evaluation', 'Compare task accuracy and generation behavior before adopting a lower-precision checkpoint.']],
    questions: [
      ['One FP16 weight occupies how many bytes?', 'Two', 'Four', 'Sixteen', 'Sixteen bits divided by eight is two.'],
      ['What grows with request context even if the weights stay fixed?', 'KV cache', 'Parameter count', 'Vocabulary definition', 'Additional sequence positions require cached state.'],
      ['Why can actual INT4 memory exceed the raw estimate?', 'Scales, alignment and higher-precision tensors', 'Every token duplicates all weights', 'INT4 always uses four bytes', 'Metadata and implementation details add capacity requirements.'],
    ],
  }),
  lesson('ai-cache', 3, 'Intermediate', {
    id: 'ai-pages', title: 'KV-cache paging & fragmentation', subtitle: 'Map a growing token sequence onto scattered physical cache blocks.',
    intuition: 'A long sequence can use separate shelves if a directory records the order of its pieces.',
    model: 'Attention reuses keys and values from earlier positions. A block table maps logical sequence blocks to physical KV storage, so growth does not require one contiguous reservation.',
    analogy: {
      title: 'Operating System Virtual Memory Paging Applied to LLM Attention Tensors',
      story: 'Before PagedAttention, engines reserved one giant contiguous VRAM slab for `max_seq_len` (like 32K tokens) even if the user wrote a 100-token email—wasting >70% of GPU memory! Like OS 4 KB virtual memory pages, vLLM slices KV space into tiny 16-token blocks allocated lazily anywhere free in HBM.',
      mapping: [
        { realWorld: 'Virtual memory process page table', concept: 'Sequence Logical-to-Physical Block Table' },
        { realWorld: 'Fixed 16-token memory page', concept: 'Physical KV Cache Block' },
        { realWorld: 'Half-filled last page of a file', concept: 'Bounded Tail Internal Fragmentation (<1 Block)' },
      ],
    },
    feynmanPrompt: 'Derive the per-token KV-cache byte formula and explain how PagedAttention eliminates external fragmentation and upfront max-context waste.',
    terms: { 'KV cache': 'Stored attention keys and values for past tokens.', 'Logical block': 'A consecutive group of positions in sequence order.', 'Physical block': 'A storage allocation that can back one logical KV block.', 'Block table': 'A sequence-specific mapping from logical to physical blocks.', PagedAttention: 'An attention approach that reads KV data through a paged layout.', 'Internal fragmentation': 'Unused capacity inside an allocated block.', 'KV head': 'A key/value projection head whose state is cached at each layer and position.' },
    takeaways: ['Allocated slots round up to a whole number of pages.', 'Token-slot counts convert to bytes only after specifying layers, KV heads, head dimension and element size.'],
    deepDive: ['Size the growing cache', 'For one sequence without sharing, per-token KV bytes are 2 × layers × KV heads × head dimension × bytes per element. The factor two accounts for keys and values. In the diagram a slot represents one position across this state.', 'With block size four and nine positions, logical blocks 0, 1 and 2 can map to physical pages 5, 1 and 9. Attention must interpret them in logical order. Three tail slots remain unused even though the physical pages need not be adjacent.'],
    extraSections: [
      {
        id: 'ai-pages-gqa-math',
        title: 'Grouped-Query Attention (GQA) & Real 70B KV Memory Math',
        paragraphs: [
          'Notice how **Grouped-Query Attention (GQA)** and **Multi-Head Latent Attention (MLA)** shrink KV-cache pressure dramatically: Llama-3 70B uses 80 layers, 64 query heads, yet only `8 KV heads` (GQA 8×) with `head_dim = 128` in FP16 (`2 B`). Per-token KV size is `2 × 80 × 8 × 128 × 2 = 327,680 bytes` (~320 KiB/token), meaning 64 concurrent 8K-token sessions still consume ~160 GB of KV state!',
          'Without PagedAttention, reserving contiguous worst-case `max_model_len` slots wastes ~60%–80% of VRAM on internal + external fragmentation; paging bounds waste strictly to `< block_size` tokens at the final tail block.',
        ],
        callout: {
          kind: 'formula',
          title: 'KV Cache Size Equation',
          body: 'Bytes/Token = 2 (K & V) × n_layers × n_kv_heads × head_dim × bytes_per_elem',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Calculate Exact Per-Token & Total Batch KV Cache Footprint',
        language: 'python',
        caption: 'Account for GQA `n_kv_heads` and FP16/FP8 precision across concurrent sequence batches.',
        code: `def kv_cache_gb(layers: int, kv_heads: int, head_dim: int, elem_bytes: int, total_tokens: int) -> float:
    per_tok = 2 * layers * kv_heads * head_dim * elem_bytes
    return round((per_tok * total_tokens) / 1e9, 3)

# Llama-3 70B (80 layers, 8 GQA KV heads, 128 dim, FP16) at 100K active tokens -> 32.77 GB`,
      },
      {
        title: 'Paged KV-Block Table Gather Sketch',
        language: 'python',
        caption: 'Translate logical token position `pos` cleanly into `(physical_block, block_offset)` during attention.',
        code: `def fetch_kv_slot(k_pool, block_table: list[int], pos: int, block_size: int = 16):
    logical_blk, offset = divmod(pos, block_size)
    phys_blk = block_table[logical_blk]
    return k_pool[phys_blk, offset]`,
      },
    ],
    prediction: ['How many four-token blocks does a nine-token cache occupy?', ['Two', 'Three', 'Nine'], 1, 'Two full blocks hold eight positions and a third holds the ninth.'],
    approaches: [['Small blocks', 'Less tail waste', 'More table entries', 'Many short sequences'], ['Large blocks', 'Fewer mapping entries', 'Greater final-block waste', 'Long uniform sequences']],
    cases: [['LLM runtime', 'Growing generations', 'A request obtains another physical block when it crosses a block boundary.'], ['Capacity planning', 'Concurrent sessions', 'The allocator tracks live blocks across sessions as outputs grow and finish.']],
    questions: [
      ['Which structure preserves a sequence’s logical order?', 'Block table', 'Device clock', 'Tokenizer vocabulary', 'The table locates each logical block’s physical data.'],
      ['Two eight-token blocks holding nine tokens waste how many slots?', 'Seven', 'One', 'Eight', 'Sixteen allocated minus nine live equals seven.'],
      ['Why keep KV state?', 'Reuse previous keys and values during attention', 'Eliminate all attention reads', 'Store every candidate output string', 'Caching avoids recomputing prior projections for each generation step.'],
    ],
  }),
  lesson('ai-cache', 4, 'Intermediate', {
    id: 'ai-prefix', title: 'Prefix reuse & cache ownership', subtitle: 'Share completed prefix blocks across requests and count physical allocations.',
    intuition: 'Several annotated copies of a manual can point to the same unchanged opening pages and keep their own later pages.',
    model: 'Matching initial tokens with equivalent model state can reuse cached prefix computations. Shared read-only blocks need lifetime tracking and writable continuations require private ownership.',
    analogy: {
      title: 'Shared Library Textbook Chapters With Personal Sticky-Note Suffixes',
      story: 'If 50 developers all ask questions preceded by the same 10,000-token system prompt + codebase manual, why re-compute those 10,000 KV pages 50 times? A Radix Prefix Tree pins the shared opening pages once (`ref_count = 50`) in VRAM, letting each session branch privately only for its own new chat turns!',
      mapping: [
        { realWorld: 'One shared master manual in HBM', concept: 'Immutable Shared KV Prefix Blocks' },
        { realWorld: 'Library checkout tally preventing premature discard', concept: 'Block Reference Counting & LRU Eviction' },
        { realWorld: 'Writing on a new suffix page on your own copy', concept: 'Fork / Copy-on-Write Tail Block' },
      ],
    },
    feynmanPrompt: 'Explain how RadixAttention / Automatic Prefix Caching speeds up TTFT on multi-turn chat and RAG, and list two security/isolation traps.',
    terms: { 'Prefix caching': 'Reusing previously computed KV state for a matching initial sequence.', 'Cache key': 'The identity used to determine whether a cached result is compatible.', 'Reference count': 'The number of outstanding owners of a block.', 'Copy-on-write': 'Making a private copy before modifying shared state.', 'Cache eviction': 'Releasing reusable entries under memory pressure.', 'Cache hit': 'A lookup finds compatible cached state.' },
    takeaways: ['A common suffix after different prefixes usually has different KV state.', 'Count unique physical blocks separately from references in each sequence’s table.'],
    deepDive: ['Check identity before reuse', 'All requests in the lab have sixteen positions and four-token blocks. A seven-token common prefix shares one full block. The allocator leaves the partial block private. Three requests therefore occupy one shared block plus three private blocks per request, or ten blocks.', 'A real key can depend on model revision, adapters, token IDs and positions. Cache sharing policy must also respect isolation boundaries. When the final owner releases a block, the allocator can reclaim it or retain it for future compatible requests.'],
    extraSections: [
      {
        id: 'ai-prefix-radix-security',
        title: 'SGLang RadixAttention, Prefix Routing & Side-Channel Isolation',
        paragraphs: [
          'Modern engines (SGLang RadixAttention, vLLM Automatic Prefix Caching) organize retained blocks in an LRU **Radix Tree** keyed by `(block_hash_of_prefix_tokens, lora_adapter_id, tenant_namespace)`. Multi-turn agent tool loops and few-shot RAG pipelines frequently hit 80%–95% KV prefix reuse, cutting TTFT by 3×–10×!',
          'Security warning: if Tenant A shares a cluster with Tenant B and cache lookup ignores tenant scope, Tenant B can probe exact TTFT latency (`15 ms` hit vs `400 ms` miss) as a **timing side channel** to infer whether Tenant A queried sensitive strings—always namespace prefix hashes per security boundary when untrusted tenants share GPUs.',
        ],
        callout: {
          kind: 'warning',
          title: 'Sticky Load Balancing Amplifies Prefix Reuse',
          body: 'Blind Round-Robin across 8 GPU replicas scatters follow-up chat turns onto cold replicas; prefix-aware consistent hashing (`hash(system_prefix)`) raises cluster KV hit rate dramatically.',
        },
      },
    ],
    codeBlueprints: [
      {
        title: 'Content-Addressed Block Prefix Hashing (Python)',
        language: 'python',
        caption: 'Chain parent block hash into child block hash so matching tokens after different prefixes never collide.',
        code: `import hashlib

def hash_kv_blocks(token_ids: list[int], block_size: int = 16, tenant_id: str = "default") -> list[str]:
    parent = hashlib.sha256(tenant_id.encode()).hexdigest()
    hashes = []
    for i in range(0, len(token_ids) // block_size * block_size, block_size):
        chunk = ",".join(map(str, token_ids[i : i + block_size]))
        parent = hashlib.sha256(f"{parent}:{chunk}".encode()).hexdigest()
        hashes.append(parent)
    return hashes`,
      },
      {
        title: 'Configure Prefix Caching in vLLM Serving',
        language: 'bash',
        caption: 'Enable automatic chunked prefill + hash-based KV prefix reuse across requests.',
        code: `vllm serve meta-llama/Llama-3.1-8B-Instruct \\
  --enable-prefix-caching \\
  --enable-chunked-prefill \\
  --block-size 16`,
      },
    ],
    prediction: ['Four requests share three full blocks each. How many duplicate blocks are saved?', ['Three', 'Nine', 'Twelve'], 1, 'Each shared block replaces four copies with one, saving three copies per block.'],
    approaches: [['Share full blocks', 'Simple immutable boundaries', 'Partial matches leave unused potential', 'Common system prompts'], ['Private cache', 'Simple ownership', 'Duplicates prefix work', 'Distinct or isolated prompts']],
    cases: [['Assistant service', 'Common instructions', 'Repeated system prompts can reuse compatible prefix state.'], ['Document Q&A', 'Repeated source passage', 'Questions following one unchanged document may reuse its computed prefix.']],
    questions: [
      ['Can matching final words alone establish a KV hit?', 'No, preceding context affects state', 'Yes, if vocabulary is shared', 'Yes, if lengths match', 'Causal attention conditions each position on the earlier sequence.'],
      ['What protects a block while several requests reference it?', 'Ownership or reference tracking', 'Identical output length', 'The sampling temperature alone', 'Reclamation must wait until no live owner needs the block.'],
      ['How many full four-token blocks can seven common tokens share here?', 'One', 'Two', 'Seven', 'This policy shares completed blocks only.'],
    ],
  }),
];
