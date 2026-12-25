# Supported models, agents and runtimes

[RoadWarrior](../README.md) / **Support catalog** / [Model and runtime recipes](../recipes/README.md) / [OMP profiles: roles and pairs](../docs/omp-profiles.html)

[Chat models](#chat-models) · [Agents](#agents) · [Runtimes](#runtimes) · [Image and video](#image-and-video) · [Desktop apps and integrations](#desktop-apps-and-integrations)

RoadWarrior **1.0.0-rc.28** lists **36 chat model keys, 61 variants and 6 coding agents**. A listing means RoadWarrior has a configuration for it. It doesn't mean every client, tool call or context length has been tested. See the [M5 Max field guide](https://hamid-k.github.io/LLM-Roadwarrior/#benchmarks) for measured context, speed and memory.

## Where to start

- **DeepSeek · 128 GiB or more:** [V4.1 Flash 1214](../recipes/README.md#deepseek-1214) with `deepseek1214-sushi` for DSpark or `deepseek1214` for DS4 Metal. Both support vision and a 1M window. Allow 309.31 GiB for Sushi weights or 341.50 GiB for DS4 weights on a fast SSD, plus runtime and working space.
- **Recommended · 32–96 GiB:** `qwen36` with `mlx4`. Stock Qwen3.6 with image input. On a 32 GiB Mac, close other memory-heavy apps and start with short prompts.
- **Recommended · 128 GiB or more:** `qwen4-cyber`. Full refusal-reduced weights on MLX-Serve, with native multi-token prediction (MTP). This is the guided setup default, not the GGUF adapter.
- **Stock alternative · 128 GiB or more:** `qwen4-omlx` with `oq4e-mlxserve-26.12.4`. Choose this variant explicitly for the stock 1M window. The same key defaults to a shorter oMLX profile.

Use the **model key** with `--components`, `start` and `wire`. Use `--variants key=variant` to choose a specific build. For example, to preview stock Qwen4 without downloading it:

```sh
python3 roadwarrior.py plan --components omp,qwen4-omlx \
  --variants qwen4-omlx=oq4e-mlxserve-26.12.4
```

Replace `plan` with `install` to apply the choice. Stop the running model before changing variants. Use `advisor --all` for weight sizes and `inventory --all --details` for local availability. Variants can share weights and ports; the installer keeps an existing selection unless you change it.

## Chat models

**Bold variant names** are the first-install defaults for their keys. **Recommended** marks the hardware advisor's starters. **Experimental** means the installer flags that variant for limited testing, even when it's a starter. The dashboard stars family picks plus the Cyber oMLX companion when ready and within the RAM profile. Temporary memory pressure can prevent loading without changing the star.

**Stock** means no refusal-reduction edit is advertised, not that the weights are unquantized. **Low-refusal** marks a checkpoint or adapter specifically described as refusal-reduced. **Abliterated** and **Uncensored** retain the distinct labels used by the catalog. These labels describe the weights, not a guarantee of how a model will respond. **Cyber post-train** alone doesn't imply ablation.

RAM is the installer's estimated minimum unified memory in GiB, not download size. A 127 GiB threshold generally means a 128 GiB Mac. **Window** is the configured server limit in tokens, including output. OMP budgets can be smaller. The number under each key is its loopback port.

### Qwen4 35B-A3B

[MLX-Serve and oMLX recipes](../recipes/README.md#qwen4-on-mlx) · [GGUF and adapter recipes](../recipes/README.md#qwen4-on-llamacpp)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `qwen4-cyber` · 18428 | **`oq4e-mtp-mlxserve-26.12.4`** | 128 | 1,048,576 | **Recommended · Low-refusal · Experimental** — MLX · Long. MLX-Serve 26.12.4, native MTP and 28 GB of RAM-only prefix cache. |
| `qwen4-cyber` · 18439 as companion | `oq4e-mtp-089` | 128 | 1,048,576 | **Low-refusal · Experimental** — oMLX · Parallel. Shared Cyber weights, native MTP, 28 GB RAM-only cache and pinned tokenizer code. |
| `qwen4-omlx` · 18427 | **`oq4e-mtp-089`** | 48 | 32,768 | **Stock · Experimental** — oMLX 0.8.9 with MTP, pinned tokenizer and processor code. |
| `qwen4-omlx` · 18427 | `oq4e-mtp-085` | 48 | 32,768 | **Stock · Experimental** — oMLX 0.8.5 rollback. |
| `qwen4-omlx` · 18427 | `oq4e-mlxserve-26.12.4` | 128 | 1,048,576 | **Stock · Experimental** — MLX-Serve 26.12.4. Reuses the oQ4e weights and adds shared prefix caching. Single-stream retrieval tested. |
| `qwen4-gguf` · 18426 | **`q4km`** | 48 | 32,768 | **Stock · Experimental** — llama.cpp b13077. Q4_K_M weights with a Q8 vision projector, no draft model. |
| `qwen4-gguf` · 18426 | `q4km-cyber-lora` | 96 | 1,048,576 | **Low-refusal · LoRA · Experimental** — llama.cpp b13077. Adds the Cyber adapter to stock GGUF and decodes without MTP. |
| `qwen4-gguf` · 18426 | `q4km-cyber-lora-mtp` | 128 | 1,048,576 | **Low-refusal · LoRA · Experimental** — llama.cpp b13077. Adds a draft sidecar, MTP depth 3 and a 20 GiB prompt cache. |

The 1M MLX profiles reserve 8,192 output tokens, leaving 1,040,384 for system instructions, tools and input. Both Cyber engines retrieved seven markers at that length. This does not prove that ten full windows fit at once. Cyber GGUF was tested at 32K. With MLX-Serve primary, `qwen4-cyber-omlx` is the secondary **service** name for `switch`, not an additional install key. Selecting oMLX as the primary variant instead uses 18428.

### NVIDIA Dory 2.0

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `dory` · 18437 | **`loops-2`**, `loops-1`, `loops-3`, `loops-4` | 16 | 16,384 | **Stock · Experimental** — [4B BF16 text model](../recipes/README.md#nvidia-dory-20), pinned llama.cpp fork, one slot. All four depths share 7.68 GiB of weights. |

### Mistral 5 Flash

[Setup, weight sources and tested agent windows](../recipes/README.md#mistral-5-flash)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `mistral5-flash` · 18434 | **`stq24-mtp`** | 128 | 1,048,576 | **Stock · Experimental** — NemoChonk 422B-A24B Preview. Sushi 1.11.1, STQ 2.4, MTP, KV8 and vision. |
| `mistral5-flash` · 18434 | `stq24-mtp-1112` | 128 | 1,048,576 | **Stock · Experimental** — Sushi 1.11.2. Short code tested, long retrieval unqualified. |
| `mistral5-dwarfstar` · 18436 | **`q2k-ssd-mtp`** | 128 | 1,048,576 | **Stock · Experimental** — DwarfStar `dd23541`, Q2_K routed experts, embedded vision and MTP. 24 GiB expert cache budget. Separate GGUF download. |
| `mistral5-flash-obliterated` · 18435 | **`mxfp4-mtp`** | 128 | 1,048,576 | **Abliterated · Experimental** — 0xSero v7, MXFP4/BF16. Also streams active KV pages to SSD. Do not apply stock benchmark scores to these weights. |

### Mistral 5 Nano and Muse Glimmer

[Setup, weight sources and long-context measurements](../recipes/README.md#mistral-5-nano-and-muse-glimmer)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `mistral5-nano` · 18433 | **`mxfp4-mtp`** | 96 | 1,048,576 | **Stock · Experimental** — NemoChonk 95B-A7B Preview. Sushi 1.11.0, MXFP4 experts, MTP, KV8 and vision. Cold 1M prefill took 17m 23s. |
| `mistral5-nano` · 18433 | `mxfp4-mtp-1112` | 96 | 1,048,576 | **Stock · Experimental** — Sushi 1.11.2. Short code tested, long retrieval unqualified. |
| `muse-glimmer-omlx` · 18438 | **`mlx4-dflash2-089`** | 48 | 758,192 | **Stock · Experimental** — MLX 4-bit + DFlash2, four slots, no prefix cache. A separate export from Muse Inference. |
| `muse-glimmer` · 18432 | **`int4-dflash2`** | 64 | 758,192 | **Stock · Experimental** — Meta Glimmer 1.5 30B. Muse Inference on Metal, INT4, DFlash-2, Q4 global KV and vision. Five slots, each with 750,000 input plus 8,192 output tokens. Earlier single-slot 1M retrieval required prefix reuse. |

### SelfForge 35B

[SelfForge recipe](../recipes/README.md#selfforge-35b)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `selfforge` · 18430 | **`q4km`** | 48 | 32,768 | **Coding post-train · Experimental** — SelfForge gen3.2 on llama.cpp b13358. Text only, Q4_K_M weights. |

### Qwen3.6 and Qwen3.8 Flash Next

[Qwen3.6 recipes](../recipes/README.md#qwen36) · [Qwen3.8 recipes](../recipes/README.md#qwen38-flash-next)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `qwen36` · 18084 | **`mlx4`** | 32 | 262,144 | **Recommended · Stock** — MLX-Serve 26.10.1. Qwen3.6 35B-A3B, 4-bit, with image input and native MTP. Guided setup caps OMP by RAM tier. |
| `qwen36` · 18084 | `paddock` | 32 | 32,768 | **Stock · Experimental** — Paddock Metal. Reuses the same weights for one text request at a time. Optional Studio UI. |
| `qwen` · 8002 | **`oq4-abliterated`** | 127 | 262,144 | **Abliterated** — oMLX 0.7.2. Mixed oQ4e weights and SSD-backed embeddings; request cap 10. OMP normally uses 163,840 tokens. |
| `qwen` · 8002 | `oq2` | 96 | 131,072 | **Stock** — oMLX. Smaller 2-bit alternative with a shorter window. Image support is unverified. |
| `qwen-fast` · 18082 | **`mlxserve4-uncensored-26.11.3`** | 127 | 262,144 | **Uncensored** — MLX-Serve 26.11.3. ARC4NUM 4-bit weights with vision and native MTP. |
| `qwen-fast` · 18082 | `mlxserve4-uncensored` | 127 | 262,144 | **Uncensored · Rollback** — MLX-Serve 26.10.3. Previous engine for the same ARC4NUM weights. |
| `qwen-fast` · 18082 | `mlxserve4-uncensored-26.10.1` | 127 | 262,144 | **Uncensored · Experimental** — MLX-Serve 26.10.1. Older comparison build; image input wasn't tested on this variant. |
| `qwen-stock` · 18083 | **`mixed4-8`** | 128 | 262,144 | **Stock** — MLX-Serve 26.10.3. Mixed 4/8-bit weights with vision and MTP for comparison with Qwen Fast. |
| `qwen-sushi` · 18414 | **`stq275-dflash2`** | 127 | 262,144 | **Stock · Experimental** — Sushi 1.4.1. Text-only STQ at 2.75 bits per weight with a DFlash2 draft model. |
| `qwen-fp4-local` · 18416 | **`modelopt-fp4-serial`** | 127 | 262,144 | **Stock · Experimental** — MLX-Serve 26.10.3. NVIDIA ModelOpt mixed FP4 weights with vision. MTP off; request cap 10. |
| `qwen-fp4-local` · 18416 | `modelopt-fp4-mtp` | 127 | 262,144 | **Stock · Experimental** — MLX-Serve 26.10.3. Same FP4 weights, with three-token MTP drafting enabled. |
| `cyber-frost` · 18417 | **`mixed4568-native-serial-ple-ssd`** | 128 | 262,144 | **Cyber post-train · Experimental** — oMLX 0.7.2. Mixed 4/5/6/8-bit model with SSD-backed embeddings. Reasoning stays on; the normal OMP window is 139,264. |

### DeepSeek V4 Flash and V4.1 Flash

[1214 on DS4 or Sushi](../recipes/README.md#deepseek-1214) · [Earlier DS4 and llama.cpp recipes](../recipes/README.md#deepseek-flash) · [1017 on Sushi](../recipes/README.md#deepseek-1017)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `deepseek1214-sushi` · 18431 | **`stq175-dspark-72`** | 128 | 1,048,576 | **Stock · Experimental** — Sushi 1.10.0, STQ 1.75, DSpark and vision. 72 GiB total budget. Cache bias 0.2 changes expert selection. |
| `deepseek1214-sushi` · 18431 | `stq175-dspark-72-1112` | 128 | 1,048,576 | **Stock · Experimental** — Sushi 1.11.2. Short code tested, long retrieval unqualified. |
| `deepseek1214` · 18429 | **`q2-ssd-vision`** | 128 | 1,048,576 | **Stock · Experimental** — DS4 Metal, Q2 GGUF and vision. 32 GiB expert cache, no drafting. |
| `deepseek` · 8001 | **`quality128`** | 127 | 300,000 | **Abliterated** — DS4 Metal. V4 Flash 0731 text model with a DSpark draft model. |
| `deepseek` · 8001 | `headroom128` | 96 | 65,536 | **Abliterated** — DS4 Metal. Smaller 0731 weights without DSpark, trading context for memory headroom. |
| `deepseek-stock` · 8005 | **`quality128`** | 127 | 300,000 | **Stock** — DS4 Metal. Unmodified 0731 behavior with DSpark on a separate endpoint. |
| `deepseek-vision` · 8004 | **`basic128`** | 127 | 300,000 | **Abliterated** — Dedicated DS4 Metal build for V4 Flash Vision with IQ2_M routed weights and an image encoder. |
| `deepseek-vision-stock` · 8006 | **`iq2s`** | 127 | 300,000 | **Stock** — llama.cpp b10797. V4 Flash Vision with IQ2_S weights and an F16 projector. |
| `ds41` · 18411 | **`q2-ssd`** | 127 | 1,048,576 | **Stock · Experimental** — Patched DS4. Text-only V4.1 Q2 with FP8 Engram and a 32 GiB SSD cache. Allow about 341 GiB for weights. |
| `deepseek1017-stock` · 18418 | **`stq175-dspark-res88`** | 128 | 1,000,000 | **Stock · Experimental** — Sushi R5. Text-only 1017 with DSpark and optional disk prefix reuse. The current resident budget is 56 GiB despite the older key name. |
| `deepseek1017-stock` · 18418 | `stq175-dspark-sushi173` | 128 | 1,000,000 | **Stock · Experimental** — Sushi 1.7.3. Same 1017 weights and 56 GiB budget, with prefix caching disabled. |
| `deepseek1017-abliterated` · 18420 | **`heretic-stq175-fp8w-res56`** | 128 | 1,000,000 | **Abliterated · Experimental** — Sushi R5. Locally derived Heretic variant with FP8 attention weights and DSpark. Not a standalone downloadable checkpoint. |

The 1017 profiles normally give OMP 73,728 tokens including output. SSD streaming reduces resident memory, not storage: the stock pack is about 309 GiB.

### Inkling 2 Mini

[MLX, oMLX and GGUF recipes](../recipes/README.md#inkling-2-mini)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `inkling-mtp` · 18423 | **`oq4e-mtp-084`** | 32 | 131,072 | **Stock · Experimental** — oMLX 0.8.4. Compact vision model with MTP. The dashboard's preferred Inkling variant when ready. |
| `inkling-mtp` · 18423 | `oq4e-mtp-083` | 32 | 131,072 | **Stock · Rollback · Experimental** — oMLX 0.8.3. Earlier MTP runtime with image checks but limited agent testing. |
| `inkling-mtp` · 18423 | `oq4e-mtp` | 32 | 131,072 | **Stock · Rollback · Experimental** — oMLX 0.8.2. Original MTP configuration for the shared oQ4e checkpoint. |
| `inkling-mtp` · 18423 | `oq4e-serial` | 32 | 131,072 | **Stock · Rollback · Experimental** — oMLX 0.8.2. Same checkpoint with drafting disabled for comparison. |
| `inkling-stock` · 18422 | **`nvfp4-mxfp8`** | 32 | 32,768 | **Stock · Experimental** — MLX-LM. Original NVFP4/MXFP8 vision weights with a local response parser. |
| `inkling-atomic` · 18424 | **`q4k`** | 32 | 32,768 | **Stock · Experimental** — llama.cpp b12600. AtomicChat AD-Q4_K text model without an adapter. |
| `inkling-atomic` · 18424 | `q4k-lora` | 32 | 32,768 | **Uncensored · LoRA · Experimental** — llama.cpp b12600. Adds the AtomicChat adapter to the text-only base. |
| `inkling-ggml` · 18425 | **`iq4nl-13678`** | 32 | 32,768 | **Stock · Experimental** — llama.cpp b13678. Official IQ4_NL GGUF with a Q8 vision projector. |
| `inkling-ggml` · 18425 | `iq4nl` | 32 | 32,768 | **Stock · Experimental** — llama.cpp b12600 rollback. |
| `inkling-ggml` · 18425 | `iq4nl-13171` | 32 | 32,768 | **Stock · Experimental** — llama.cpp b13171. Newer engine using the same IQ4_NL weights and projector. |

All Inkling profiles normally use a 32,768-token OMP budget. The four `inkling-mtp` choices share one checkpoint.

### GLM, Apex and Nemotron

[GLM and Apex recipes](../recipes/README.md#glm-and-apex) · [Nemotron recipe](../recipes/README.md#nemotron-bolt)

| Model key · port | Variant | RAM | Window | Runtime and use |
|---|---|---:|---:|---|
| `glm` · 8003 | **`q2`** | 127 | 300,000 | **Stock** — DS4 Metal. GLM-5.3 Flash with image input and native MTP. |
| `glm` · 8003 | `iq1s` | 127 | 65,536 | **Stock · Experimental** — DS4 Metal. Lower-bit, text-only GLM build without MTP. |
| `glm-sushi` · 18421 | **`exl3-24bpw`** | 127 | 262,144 | **Stock · Experimental** — Sushi 1.7.0. Text-only GLM with 8-bit KV cache. Choose `ssd48` for streaming or `resident` for full memory residency. |
| `apex` · 18412 | **`ds4-mixed-q2`** | 127 | 1,048,576 | **Stock · Experimental** — DS4 Metal. Apex Flash 1 with mixed Q2 weights and a 16 GiB SSD cache. Strict array tool arguments can fail. |
| `apex-abliterated` · 18413 | **`ds4-mixed-q2`** | 127 | 1,048,576 | **Abliterated · Experimental** — DS4 Metal. Modified Apex Flash 1 on a separate port, with the same tool-format limitation. |
| `nemotron-bolt` · 18415 | **`native24gb-serial`** | 48 | 262,144 | **Stock · Experimental** — oMLX 0.7.2. NVIDIA Nemotron 3.5 Bolt 74B-A9B with mixed IQ2_XXS, NVFP4 and Q8 weights and vision. Drafting off; request cap 10. |

## Agents

The `wire` command registers routes without changing the selected model. A route is a client configuration, not proof that every client feature works. Use `--dry-run` to preview what will be added or skipped:

```sh
python3 roadwarrior.py wire --models qwen4-cyber --agents omp,opencode,prime --dry-run
```

| Client key | Version | Integration |
|---|---|---|
| `omp` | 19.7.0 fallback | **Recommended · Primary** — Oh My Pi. All 36 model keys, named role presets and optional local settings. Keeps an existing OMP installation. |
| `opencode` | 2.2.5 | **Optional** — OpenCode. Adds OpenAI-compatible provider entries for all 36 keys. Use the standalone client to avoid a stale server catalog. |
| `prime` | 0.10.2 | **Optional** — Prime Agent. Adds provider and model definitions for all 36 keys. |
| `hermes` | 0.22.5 | **Optional · Selected routes** — Hermes Agent. Uses a separate `hermes-local` profile for 26 model keys. |
| `codex` | 0.166.0 | **Optional · Selected routes** — Codex CLI. `codex-local` uses separate Responses API profiles without replacing account settings. |
| `claude` | 2.1.316 | **Optional · Selected routes** — Claude Code. `claude-local` uses the selected local Messages API route. |

**Codex and Claude local selectors** cover `nemotron-bolt`, `qwen-fp4-local`, `cyber-frost`, `deepseek1017-stock`, `deepseek1017-abliterated`, `deepseek1214`, `deepseek1214-sushi`, `selfforge`, `dory`, `muse-glimmer-omlx`, `qwen4-omlx` and `qwen4-cyber` (both MLX-Serve only), `mistral5-nano`, `mistral5-flash`, `mistral5-flash-obliterated` and `mistral5-dwarfstar`. Dory and oMLX Glimmer selectors are experimental; client tool loops are unqualified.

The four Mistral routes, DeepSeek 1214 Sushi and full-weight Qwen4 Cyber passed streaming tool and receipt replay on both the Responses and Messages APIs. Chat retrieval is a separate test, not a full-window client session. Muse Glimmer returned 404 on both APIs. Use OMP, Prime, OpenCode or Hermes for Glimmer.

To register an installed model in each compatible client, preview `python3 roadwarrior.py wire --models mistral5-dwarfstar --agents all --dry-run`. Remove `--dry-run` to apply. Use `codex-local --list`, `claude-local --list` or `hermes-local --list` to see the aliases. Start the server separately.

**Hermes** covers `deepseek`, `deepseek-stock`, `deepseek-vision`, `deepseek-vision-stock`, both `deepseek1017` keys, `deepseek1214`, `deepseek1214-sushi`, `qwen`, `qwen-fast`, `qwen-stock`, `qwen36`, `qwen-fp4-local`, `qwen4-omlx`, `qwen4-cyber`, `cyber-frost`, `glm`, `nemotron-bolt`, `selfforge`, `dory`, `muse-glimmer`, `muse-glimmer-omlx`, `mistral5-nano`, `mistral5-flash`, `mistral5-dwarfstar` and `mistral5-flash-obliterated`.

See the [bundled OMP presets](../README.md#omp-presets) and the [OMP profiles page](../docs/omp-profiles.html) for role assignments and local/cloud model pairs. The page's 32 downloadable examples are not automatically installed by `--presets all`. Preparing a pair does not select it in OMP.

## Runtimes

Choose the model variant rather than installing an arbitrary engine version. RoadWarrior pairs each variant with its runtime and checks the corresponding files.

Adjustable caps are **10** on supported Sushi, MLX-Serve, MLX-LM, oMLX and llama.cpp profiles. Native batch and memory limits still apply. Native DS4 has no adjustable parallel setting. Glimmer instead uses **five slots**, each with **750,000 input + 8,192 output = 758,192 total tokens**. llama.cpp's `--kv-unified` shares one KV pool; ten full windows are not guaranteed to fit. Paddock uses **10 batch / 10 in flight**.

Five OMP children tested Glimmer with 101,504; 101,509; 201,520; 201,542; and 301,549 input tokens. Each retrieved its failed-build record and returned actual stdout from a harmless OS command. All 10 long-context turns completed in 2,577.2 seconds, with overlapping decoding and no server errors or retries. This does not qualify five simultaneous 750K inputs or promise latency. Historic benchmark windows describe the measured runs, not today's concurrency defaults.

| Runtime | What it runs |
|---|---|
| **MLX-Serve** | **Recommended** for the two guided starters. Runs Qwen on Metal with native MTP where enabled. The Qwen4 profiles use 26.12.4. |
| **oMLX** | Serves MLX checkpoints with per-model settings. Used by Qwen, Inkling, Cyber-Frost and Nemotron. |
| **llama.cpp** | Runs GGUF weights on Metal. Selected profiles add a vision projector, LoRA adapter or separate draft model. |
| **DwarfStar (DS4)** | Runs Mistral 5 Flash, DeepSeek, GLM and Apex in separate versioned builds. Some use DSpark drafting or stream weights from SSD. |
| **Sushi** | Runs STQ, EXL3 and MXFP4 packs. Mistral 5 Flash defaults to 1.11.1, Nano to 1.11.0 and DeepSeek 1214 to 1.10.0. Stock variants also offer 1.11.2. |
| **Muse Inference** | Runs Meta's Glimmer 1.5 INT4 vision export on Metal with DFlash-2. |
| **MLX-LM** | **Experimental** — The Inkling stock profile uses the build from PR 2086 for its mixed-precision weights. |
| **Paddock** | **Experimental** — Patched Metal runner for text-only Qwen3.6. `paddock-studio` opens its separate local UI on port 11500. |

## Image and video

[**Media Studio**](../README.md#media-studio) has its own model picker. `media list` reports local readiness. Stars mark the top picks for photos and video; each workflow also selects its own default. The memory column shows the minimum free memory at default settings, not the size of the download. Selecting a larger photo resolution raises the requirement shown in Studio. See the [media recipes](../recipes/README.md#image-and-video) for hardware and access requirements.

### Images

| Studio key | Model | Best for | Free memory |
|---|---|---|---:|
| `z-turbo` | ★ Z-Image Turbo | Fast photorealistic images from text | 16 GiB |
| `klein9` | FLUX.2 Klein 9B Q8 | Quick photo edits and variations | 24 GiB |
| `qwen-image` | Qwen Image 2.1 Turbo BF16 | Keeping a person's likeness in a new scene | 56 GiB |
| `flux3` | FLUX.3 Klein | Combining up to ten references | 32 GiB |
| `seedvr2` | SeedVR2 7B | Restoring detail and doubling both dimensions | 72 GiB |
| `klein-alt` | FLUX.2 Klein 9B, modified text encoder | Comparing prompt interpretation with an existing local encoder | 40 GiB |

### Videos

| Studio key | Model | Best for | Free memory |
|---|---|---|---:|
| `ltx25` | ★ LTX-2.5 Q8 | Video with sound from text or a photo, with experimental continuation to 60 seconds | 64 GiB |
| `ltx23` | LTX-2.3 Q4 | Shorter, lower-memory clips at 640 × 384 | 32 GiB |

### Image API, standalone video and ComfyUI

| Key or preset | Runtime and use |
|---|---|
| `z-image` | **Stock · Installable** — Z-Image Turbo BF16 via MFLUX 0.24.0. Includes the `z-image-turbo` API preset and a ComfyUI workflow. Budget 64 GiB RAM and about 40 GiB disk. |
| `flux-klein-9b` | **Stock · Existing files only** — FLUX.2 Klein 9B image preset. The image controller can use a local checkpoint; the wizard doesn't download it. |
| `flux-klein-9b-unfiltered` | **Uncensored encoder · Existing files only** — Same Klein model with a modified text encoder. Not a separate chat model. |
| `ltx-video` | **Experimental · Installable** — LTX 2.3 distilled Q4 with a Gemma 3 encoder, LTX-2-MLX 0.18.0 and private FFmpeg tools. Text to video: 49 or 97 frames. Image to video: 49 frames. |
| `ltx-comfy` | **Experimental · Add-on** — Exposes the LTX video worker as a ComfyUI node with MP4 output. Requires the managed ComfyUI frontend. |

## Desktop apps and integrations

**App only** means RoadWarrior can install the pinned app. It doesn't promise that the app can select or run every RoadWarrior model. Install the integration separately where one is listed.

| Component | Purpose |
|---|---|
| `core` | **Required for managed models** — Installs the service manager, wrappers, local documentation and web dashboard. `monitor open` starts the dashboard on port 18799. |
| `gui-router` | **Optional** — Lists models on port 18419 and forwards OpenAI Chat Completions to a loaded service. `/api/tags` supports Ollama-style discovery only. It never loads a model. |
| `lmstudio-generators` | **Optional** — Adds LM Studio generators for `deepseek`, `deepseek-vision`, `deepseek-stock`, `deepseek-vision-stock`, `qwen`, `qwen-fast`, `qwen-stock`, `qwen36` and `glm`. |
| `lmstudio-app` | **App only** — LM Studio 0.4.28+2. Desktop chat and model management; the external generators are separate. |
| `jan-app` | **App only** — Jan 0.8.8. Desktop chat client; configure the local provider in Jan. |
| `mstystudio-app` | **App only** — MstyStudio 2.9.12. Its Media Studio can be configured manually for the local image API on port 8890. |
| `ollama-app` | **App only** — Ollama 0.40.13. Has its own model service and storage; installing it doesn't import RoadWarrior weights. |
| `openworker-app` | **App only** — OpenWorker 0.3.1. The optional router supplies model discovery aliases; GUI attachments aren't verified. |
| `bionic` | **App only** — Bionic 1.1.10+8. External RoadWarrior endpoints aren't supported; the app uses its own loader. |
