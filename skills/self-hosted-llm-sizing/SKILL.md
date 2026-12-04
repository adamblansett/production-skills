---
name: self-hosted-llm-sizing
description: >-
  Right-size GPUs, VRAM, KV-cache memory, Ollama vs. vLLM serving engines, API
  break-even math, and PostgreSQL pgvector HNSW RAM before provisioning LLM
  or RAG infrastructure.
---

# Self-Hosted LLM & RAG Infrastructure Sizing

Teams routinely multiply `params * bytesPerParam` (e.g. `32B * 0.56 = 17.9 GB`), rent a single 24 GB GPU, and crash with CUDA OOM as soon as 8+ users hit 16k+ context concurrently. Always size **Weights + KV-Cache + Overhead + Engine**.

## 1. VRAM & Concurrency Sizing Formula

```text
Total VRAM (GB) = Model Weights + KV Cache + CUDA Overhead (~12%, min 1.5 GB)

Weights (GB)  ≈ params_billions × bytes_per_param
                (FP16: 2.0 | FP8/Q8: 1.05 | Q6_K: 0.82 | Q4_K_M/AWQ: 0.56)

KV Cache (GB) = (context_tokens × concurrent_streams × num_layers × kv_bytes_per_token_per_layer) / 1024^3
```

## 2. Ollama vs. vLLM Threshold

- **≤ 4 concurrent requests / internal batch jobs:** Ollama or `llama.cpp` gives low ops overhead and simple single-node deployment.
- **> 4 concurrent interactive streams:** Switch to **vLLM** (or SGLang) for PagedAttention, continuous batching, and FP8 TensorRT/AWQ throughput — otherwise latency degrades linearly under queueing.

## 3. PostgreSQL `pgvector` HNSW Memory Formula

Keep the HNSW graph memory-resident to maintain sub-20ms retrieval latency:

```text
Raw float32 size (GB) = (total_chunks × embedding_dimensions × 4) / 1024^3
Est. HNSW index RAM   ≈ Raw float32 size × 1.65
```

Combining `pgvector` HNSW with PostgreSQL `tsvector` GIN full-text search (Reciprocal Rank Fusion) and Row-Level Security avoids dual-write drift vs. separate vector databases for most apps under tens of millions of vectors.

## 4. Machine-Queryable Tools & Web Calculators

- **CLI & MCP Server:** `npx github:adamblansett/llm-infra-calc vram --model qwen-3-32b --quant q4_k_m --context 16384 --concurrency 12`
- **Interactive Browser Calculators (no signup):**
  - [LLM GPU & VRAM Sizer](https://adamblansett.com/tools/llm-gpu-calculator/)
  - [AI API vs. Self-Hosted GPU Break-Even](https://adamblansett.com/tools/ai-cost-calculator/)
  - [RAG & pgvector Cost Calculator](https://adamblansett.com/tools/rag-cost-calculator/)
