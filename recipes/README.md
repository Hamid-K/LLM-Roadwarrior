# Model and runtime recipes

[RoadWarrior](../README.md) / [Support catalog](../catalog/README.md) / **Recipes** / [OMP profiles: roles and pairs](../docs/omp-profiles.html)

Choose a recipe when you care about the exact weights, engine or cache settings. The [catalog](../catalog/README.md#chat-models) is the quicker way to check RAM requirements and compare recommendations. These settings are from **1.0.0-rc.25**, catalog `2026-12-23.1`.

| I want to… | Go to |
|---|---|
| Stream DeepSeek V4.1 Flash 1214 from SSD | [DS4 or Sushi with DSpark](#deepseek-1214) |
| Run a local vision model with native speculation | [Mistral 5 Nano and Muse Glimmer](#mistral-5-nano-and-muse-glimmer) |
| Compare the 422B preview in two different formats | [Mistral 5 Flash](#mistral-5-flash) |
| Run a text-only coding post-train | [SelfForge 35B](#selfforge-35b) |
| Run the 1M Cyber or stock checkpoint | [Qwen4 on MLX](#qwen4-on-mlx) |
| Compare stock GGUF, a LoRA and a draft model | [Qwen4 on llama.cpp](#qwen4-on-llamacpp) |
| Start on a smaller Mac | [Qwen3.6](#qwen36) · [Inkling 2 Mini](#inkling-2-mini) · [Nemotron Bolt](#nemotron-bolt) |
| Compare runtimes for the same family | [Qwen3.8](#qwen38-flash-next) · [GLM and Apex](#glm-and-apex) |
| Run DeepSeek or tune SSD reuse | [DeepSeek Flash](#deepseek-flash) · [DeepSeek 1017](#deepseek-1017) |
| Generate media or check a build | [Image and video](#image-and-video) · [Runtime builds](#runtime-builds) · [Verify a recipe](#verify-a-recipe) |

## Using a recipe

Expand the **Preview** below any table. Each command selects one variant and prints its plan. Replace `plan` with `install` after checking disk and memory. Stop the model before changing variants. For example, on a Mac with at least 128 GiB:

```sh
python3 roadwarrior.py install --components omp,qwen4-cyber \
  --variants qwen4-cyber=oq4e-mtp-mlxserve-26.12.4
python3 roadwarrior.py start qwen4-cyber
python3 roadwarrior.py monitor open
```

**Files** is the catalog weight estimate, not peak memory or the space needed for a fresh install. Shared weights are counted in each row. **OMP window / output** gives the normal route limits before RAM-tier caps. Output is part of the window. Client compaction can begin earlier. Unless specified, the model or client supplies sampling defaults.

**Prefill** reads input. **Decode** writes output. **MTP** drafts several tokens for the main model to check. A **prefix cache** saves work when the beginning of a prompt repeats. The **KV cache** holds attention state. Neither cache increases the context limit.

**Concurrency:** adjustable caps are 10 across supported Sushi, MLX-Serve, MLX-LM, oMLX and llama.cpp profiles, subject to native batch and memory limits. Native DS4 has no adjustable parallel setting. Glimmer uses five slots on Muse Inference or four on oMLX. Dory uses one. llama.cpp's `--kv-unified` shares one KV pool, not ten guaranteed full windows. Paddock uses batch width 10 and an in-flight cap of 10. Variant names containing `serial` remain identifiers; for example, FP4's serial mode disables MTP, not the current request cap.

For main, planning, smaller-task and review roles, see [OMP profiles and model pairs](../docs/omp-profiles.html). Its 32 downloadable examples are separate from the installer's four starters and optional Cyber Parallel preset. Preparing a pair does not select it in OMP.

**Optional Sushi 1.11.2 builds:** `deepseek1214-sushi=stq175-dspark-72-1112`, `mistral5-nano=mxfp4-mtp-1112` and `mistral5-flash=stq24-mtp-1112` reuse the stock checkpoints below. They passed short-code, tool replay and image controls. Keep the original builds for tested long-input results. Pairing and long retrieval are not qualified on 1.11.2.

## DeepSeek 1214

For a 128 GiB Mac with a fast SSD. These are separate text-and-image checkpoints, not two switches for the same files. Sushi's concurrency setting is 10, subject to the model's native batch and memory limits; the pinned DS4 runtime has no adjustable parallel-decode control. Both reserve 8,192 output tokens, leaving 1,040,384 tokens for input, instructions and tools.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `deepseek1214-sushi=stq175-dspark-72` | 309.31 GiB | 1,048,576 / 8,192 | **Stock** · Sushi 1.10.0 with DSpark. Total budget 72 GiB, SSD prefetch 65%, prefill chunks of 512–2,048 tokens. Expert cache bias 0.2 can change answers. |
| `deepseek1214=q2-ssd-vision` | 341.50 GiB | 1,048,576 / 8,192 | **Stock** · DS4 Metal with mixed IQ2_XXS/Q2_K GGUF and matching vision encoder. The 32 GiB expert cache excludes other weights and working memory. No draft model. |

<details>
<summary>Preview these 2 recipes · commands, checkpoint revisions and API IDs</summary>

**deepseek1214-sushi** · `stq175-dspark-72`  
[beamster/DeepSeek-V4.1-Flash-1214-Sushi-STQ-1.75bpw @ 0e35e245](https://huggingface.co/beamster/DeepSeek-V4.1-Flash-1214-Sushi-STQ-1.75bpw/tree/0e35e2459adee68b70fde348e7fc5a6101ddb4ee)  
API: `127.0.0.1:18431/v1` · `DeepSeek-V4.1-Flash-1214-Sushi-STQ-1.75bpw` · key `local`

```sh
python3 roadwarrior.py plan --components omp,deepseek1214-sushi --variants deepseek1214-sushi=stq175-dspark-72
```

**deepseek1214** · `q2-ssd-vision`  
[antirez/deepseek-v4.1-flash-gguf @ e16f882c](https://huggingface.co/antirez/deepseek-v4.1-flash-gguf/tree/e16f882c5014e9e85d1187180c93ea44f651b741)  
API: `127.0.0.1:18429/v1` · `deepseek-v4.1-flash` · no API-key enforcement. The earlier `ds41` uses the same ID on port 18411.

```sh
python3 roadwarrior.py plan --components omp,deepseek1214 --variants deepseek1214=q2-ssd-vision
```

</details>

Follow [Using a recipe](#using-a-recipe) to install either profile, then load it from the dashboard or run `start deepseek1214-sushi` / `start deepseek1214` after `python3 roadwarrior.py`. Choose one: the profiles use separate weight downloads. For Sushi, allow 80 GiB of free or reclaimable memory at launch. DS4 builds from source using Apple's command-line tools. Keep both services on loopback.

Disk prefix reuse is off by default. To enable it, run `python3 roadwarrior.py restart deepseek1214-sushi --prefix-cache disk` or substitute `deepseek1214` for DS4. This stores **prompt text and model state** on disk across restarts. Restart with `--prefix-cache off` to stop using the cache without deleting existing snapshots.

## Mistral 5 Flash

The two Sushi 1.11.1 recipes stream experts from SSD on an Apple silicon Mac with 128 GiB and macOS 26.2 or newer. Both use a 72 GiB total budget, check for 80 GiB free or reclaimable, and request up to ten concurrent slots with vision, native MTP and KV8. Sushi may clamp that setting to the model's native batch width. Both prefix caches are off. Review the [original model terms](https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview) and your chosen pack's license before installing.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `mistral5-flash=stq24-mtp` | 111.77 GiB | 758,192 / 8,192 | **Stock** · NemoChonk 422B-A24B Preview, STQ 2.4. Faster decode and more experts cached in memory. |
| `mistral5-flash-obliterated=mxfp4-mtp` | 240.57 GiB | 532,480 / 8,192 | **Modified** · 0xSero v7 in MXFP4/BF16. Also writes active KV pages to a private SSD directory. Keep tools isolated. |

The modified pack is larger because of the weight format, not because it has more parameters. Both allocate 1,048,576 tokens. Agents reserve 8,192 for output above the largest fresh input that returned all seven random codes in order within an hour. These timings include generation on a 128 GB M5 Max.

| Recipe | Largest within 30 min | Largest within 60 min | Timed out at 60 min |
|---|---:|---:|---:|
| Stock STQ | 524,288 · 27m 43s | 750,000 · 43m 31s | 1,040,384 |
| Modified MXFP4 | 262,144 · 18m 24s | 524,288 · 52m 43s | 750,000 |

<details>
<summary>Preview the Sushi recipes · commands, checkpoint revisions and API IDs</summary>

**mistral5-flash** · `stq24-mtp`  
[beamster / Flash STQ 2.4 @ be5115d6](https://huggingface.co/beamster/NemoChonk-Flash-422B-A24B-Preview-Sushi-STQ-2.4bpw/tree/be5115d636d72e4d6d0404ac1fae4bd3a18835b6)  
API: `127.0.0.1:18434/v1` · `NemoChonk-Flash-422B-A24B-Preview-Sushi-STQ-2.4bpw` · key `local`

```sh
python3 roadwarrior.py plan --components omp,mistral5-flash --variants mistral5-flash=stq24-mtp
```

**mistral5-flash-obliterated** · `mxfp4-mtp`  
[0xSero / Flash Obliterated @ bd1aba62](https://huggingface.co/0xSero/NemoChonk-Flash-422B-A24B-Preview-Obliterated/tree/bd1aba627243cb4008f61bd16151985bc97e36d7)  
API: `127.0.0.1:18435/v1` · `NemoChonk-Flash-422B-A24B-Preview-Obliterated` · key `local`

```sh
python3 roadwarrior.py plan --components omp,mistral5-flash-obliterated --variants mistral5-flash-obliterated=mxfp4-mtp
```

</details>

### DwarfStar alternative

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `mistral5-dwarfstar=q2k-ssd-mtp` | 147.41 GiB | 270,336 / 8,192 | **Stock** · Q8_0 dense layers, Q2_K routed experts. The GGUF includes vision and MTP. Uses [DwarfStar dd23541](https://github.com/antirez/ds4/tree/dd23541a2df726dae82fbba1cbb4fb233a6e5f02), separate from the DeepSeek builds. |

Use Apple’s command-line tools and a fast SSD. Allow at least 84 GiB free or reclaimable. The 24 GiB SSD expert cache budget is part of the 75.97 GiB plan. A 262,144-token input returned all seven codes in 22m 37s. At 524,288 the server finished reading in 54m 56s, but the reply did not complete in an hour. Only the completed input counts.

[antirez / Mistral 5 Flash GGUF @ d02b239a](https://huggingface.co/antirez/mistral-5-flash-gguf/tree/d02b239a38304650b5715ed3ec2246b874b60889)  
API: `127.0.0.1:18436/v1` · `mistral-5-flash` · loopback only, no API-key enforcement

```sh
python3 roadwarrior.py plan --components omp,mistral5-dwarfstar --variants mistral5-dwarfstar=q2k-ssd-mtp
```

## Mistral 5 Nano and Muse Glimmer

Both serve text and images on Apple Silicon with macOS 26.2 or newer. Nano requests ten slots with a 1M window, subject to native batch and memory limits. Glimmer uses five slots with 750,000 input tokens plus 8,192 for output, or **758,192 total per request**; ten 1M slots exceed its native sequence allocation limit. A large window is not a promise of fast cold starts.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `mistral5-nano=mxfp4-mtp` | 49.05 GiB | 1,048,576 / 8,192 | **Stock** · NemoChonk 95B-A7B Preview, Sushi 1.11.0, MTP, KV8, both prefix caches off. Low, high or max effort. Use a 96 GiB or larger Mac with 80 GiB free or reclaimable. |
| `muse-glimmer=int4-dflash2` | 16.72 GiB | 758,192 / 8,192 | **Stock** · Glimmer 1.5 30B, Metal INT4, DFlash-2, Q4 global KV, one in-memory prefix. Low, medium, high or xhigh effort. Use `uv` and a 64 GiB or larger Mac with 48 GiB free or reclaimable. |

<details>
<summary>Preview these 2 recipes · commands, checkpoint revisions and API IDs</summary>

**mistral5-nano** · `mxfp4-mtp`  
[beamster/NemoChonk-Nano-95B-A7B-Preview-Sushi @ 8e070dc3](https://huggingface.co/beamster/NemoChonk-Nano-95B-A7B-Preview-Sushi/tree/8e070dc3d113221e8ad0367f8baff83436fc21a0) · [Mistral base model terms](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/blob/main/LICENSE.md)  
API: `127.0.0.1:18433/v1` · `NemoChonk-Nano-95B-A7B-Preview-Sushi` · key `local`

```sh
python3 roadwarrior.py plan --components omp,mistral5-nano --variants mistral5-nano=mxfp4-mtp
```

**muse-glimmer** · `int4-dflash2`  
[meta-models/Muse-Glimmer-1.5-30B-ExecuTorch @ e290bb15](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-ExecuTorch/tree/e290bb1556dce9ffc4d90b19ee819ea3b5ad89f9)  
API: `127.0.0.1:18432/v1` · `glimmer_1_5` · loopback only. The server does not enforce the client's `local` value.

```sh
python3 roadwarrior.py plan --components omp,muse-glimmer --variants muse-glimmer=int4-dflash2
```

</details>

On an M5 Max with 128 GB, Nano processed a cold 1,040,384-token input in 17m 23s. In earlier single-slot tests, Glimmer retrieved all seven codes at 524,288 in 28m 02s and 750,000 in 42 minutes. Both Glimmer requests reused only 149 template tokens.

Under that earlier 1M setting, Glimmer's cold 1,040,384-token run timed out at 60 minutes. With a growing prompt, it reached the same length and returned all seven requested codes in order. The last request reused 917,177 tokens, so its 14m 28s to first token covers only 123,207 new tokens. Preserve a stable prefix for long Glimmer sessions. These historic results do not describe the current five-slot window or establish general long-context accuracy.

**Current five-slot live proof:** five actual OMP children began with **101,504; 101,509; 201,520; 201,542; and 301,549 input tokens**. Each correctly retrieved its unique failed-build record and returned actual stdout from a harmless OS command. Five requests overlapped in decoding; **10/10 long-context turns completed**, with **zero server errors or retries**, in **2,577.2 seconds** total. This did not qualify five simultaneous 750K inputs and is not a latency guarantee.

## SelfForge 35B

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `selfforge=q4km` | 33.60 GiB | 32,768 / 8,192 | **Coding post-train** · SelfForge gen3.2 Q4_K_M on llama.cpp b13358. Ten text-only slots sharing one KV pool; no vision or drafting. |

<details>
<summary>Preview this recipe · commands, checkpoint revisions and API IDs</summary>

**selfforge** · `q4km`  
[joshuaswarren/SelfForge-35B @ 87504409](https://huggingface.co/joshuaswarren/SelfForge-35B/tree/8750440995eb135f75e7185921cbee1c2cab52e4)  
API: `127.0.0.1:18430/v1` · `SelfForge-35B-gen3.2-Q4_K_M` · key `local`

```sh
python3 roadwarrior.py plan --components omp,selfforge --variants selfforge=q4km
```

</details>

## Glimmer on oMLX

`muse-glimmer-omlx=mlx4-dflash2-089` · 18438 · 48 GiB minimum · 23.36 GiB for [MLX 4-bit weights](https://huggingface.co/mlx-community/Muse-Glimmer-1.5-30B-MLX-4bit/tree/1ede117ae1ba2dc0b9fa8bc840bf5bd809d6b607) and [DFlash2 assistant](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-assistant/tree/f8417c127ef82fd30337acd210ea2a89c9f9f65c). Four slots, no prefix cache, 758,192 total tokens including 8,192 for output. One 750,000-token input returned all seven records in 38m 15s on the 128 GiB M5 Max. At 32K, four-stream code throughput improved 23.8% in paired runs against the INT4 export, but the native route finished OMP repairs faster. This changes both weights and engine.

```sh
python3 roadwarrior.py plan --components omp,muse-glimmer-omlx --variants muse-glimmer-omlx=mlx4-dflash2-089
```

## NVIDIA Dory 2.0

`dory` · 18437 · 16 GiB minimum · [4B BF16 GGUF](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF/tree/a08b6fd522cfca5b2a5d63cb075073da944125c9) · 7.68 GiB. One text-only request, 16,384 tokens including 4,096 reserved for output. The installer builds the pinned llama.cpp fork. Choose `loops-1`, `loops-2` (default), `loops-3` or `loops-4` when installing, not as a request effort. Two loops passed OMP Read, a saved repair and retrieval at 8,138 input tokens.

```sh
python3 roadwarrior.py plan --components omp,dory --variants dory=loops-2
```

## Qwen4 on MLX

**Choose by checkpoint first.** Cyber is a complete, separately downloaded model. Stock options share seven shards and port 18427. The two Cyber engines share a different 32.82 GiB checkpoint. Keep the full refusal-reduced model on loopback. Both oMLX routes execute pinned per-model tokenizer code.

### Set up both Cyber engines

On a 128 GiB or larger Mac, stop inference first. On a fresh installation, prepare oMLX 0.8.9, then leave MLX-Serve selected as the primary. The second install reuses the verified weights; it does not download the checkpoint again. If both runtimes are already installed with MLX-Serve primary, skip the two install commands.

```sh
python3 roadwarrior.py install --components omp,qwen4-cyber --variants qwen4-cyber=oq4e-mtp-089
python3 roadwarrior.py install --components omp,qwen4-cyber --variants qwen4-cyber=oq4e-mtp-mlxserve-26.12.4
python3 roadwarrior.py wire --models qwen4-cyber --agents omp --yes
python3 roadwarrior.py omp-presets --presets Qwen4-Cyber-Local,Qwen4-Cyber-oMLX-Parallel-Local
```

Use **Switch** in the dashboard or `python3 roadwarrior.py switch` with one service below. This stops the previous model before starting the new one. Launch `omp --preset NAME --offline` with the matching preset. Both share the wire ID `Qwen4-35B-A3B-Cyber-oQ4e-mtp`; select by preset or provider, not the bare model ID.

| OMP name | Service · port | Provider | Preset |
|---|---|---|---|
| ★ Qwen4 Cyber · MLX · Long | `qwen4-cyber` · 18428 | `roadwarrior_qwen4_cyber` | `Qwen4-Cyber-Local` |
| ★ Qwen4 Cyber · oMLX · Parallel | `qwen4-cyber-omlx` · 18439 | `roadwarrior_qwen4_cyber_omlx` | `Qwen4-Cyber-oMLX-Parallel-Local` |

The companion is a service, not an install key. Selecting oMLX alone as primary instead uses 18428. Managed Codex and Claude selectors require the MLX-Serve primary. [Measured Cyber comparison](https://hamid-k.github.io/LLM-Roadwarrior/#cyber): parallel code favored oMLX with MTP on; single-report time and near-1M follow-ups favored MLX-Serve.

### Checkpoints and variants

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `qwen4-cyber=oq4e-mtp-mlxserve-26.12.4` | 32.82 GiB | 1,048,576 / 8,192 | **Low-refusal** · **Recommended for 128 GiB+**. Full Cyber oQ4e checkpoint on MLX-Serve 26.12.4. No runtime adapter. |
| `qwen4-omlx=oq4e-mlxserve-26.12.4` | 32.80 GiB | 1,048,576 / 8,192 | **Stock** · Same MLX-Serve configuration, with the original oQ4e checkpoint. |
| `qwen4-cyber=oq4e-mtp-089` | 32.82 GiB | 1,048,576 / 8,192 | **Low-refusal** · oMLX 0.8.9, native MTP and 28 GB of RAM-only prefix cache. |
| `qwen4-omlx=oq4e-mtp-089` | 32.80 GiB | 32,768 / 8,192 | **Stock** · oMLX 0.8.9, MTP on and cache off. First-install default for this key. |
| `qwen4-omlx=oq4e-mtp-085` | 32.80 GiB | 32,768 / 8,192 | **Stock** · oMLX 0.8.5 rollback. |

<details>
<summary>Preview the MLX recipes · commands, checkpoint revisions and API IDs</summary>

```sh
python3 roadwarrior.py plan --components omp,qwen4-cyber --variants qwen4-cyber=oq4e-mtp-089
python3 roadwarrior.py plan --components omp,qwen4-omlx --variants qwen4-omlx=oq4e-mtp-089
```

**qwen4-cyber** · `oq4e-mtp-mlxserve-26.12.4`  
[allitojimenez/Qwen4-35B-A3B-Cyber-oQ4e-mtp @ aa3650d5](https://huggingface.co/allitojimenez/Qwen4-35B-A3B-Cyber-oQ4e-mtp/tree/aa3650d58ede34273b954e75d9383af736dcef74)  
API: `127.0.0.1:18428/v1` · `Qwen4-35B-A3B-Cyber-oQ4e-mtp`

```sh
python3 roadwarrior.py plan --components omp,qwen4-cyber --variants qwen4-cyber=oq4e-mtp-mlxserve-26.12.4
```

**qwen4-omlx** · `oq4e-mlxserve-26.12.4`  
[mlx-community/Qwen4-35B-A3B-oQ4e-mtp @ b2ba2a33](https://huggingface.co/mlx-community/Qwen4-35B-A3B-oQ4e-mtp/tree/b2ba2a33a33b9885ec2795ad418bcf54735499d1)  
API: `127.0.0.1:18427/v1` · `Qwen4-35B-A3B-oQ4e-mtp`

```sh
python3 roadwarrior.py plan --components omp,qwen4-omlx --variants qwen4-omlx=oq4e-mlxserve-26.12.4
```

**qwen4-omlx** · `oq4e-mtp-085`  
[mlx-community/Qwen4-35B-A3B-oQ4e-mtp @ b2ba2a33](https://huggingface.co/mlx-community/Qwen4-35B-A3B-oQ4e-mtp/tree/b2ba2a33a33b9885ec2795ad418bcf54735499d1)  
API: `127.0.0.1:18427/v1` · `Qwen4-35B-A3B-oQ4e-mtp`

```sh
python3 roadwarrior.py plan --components omp,qwen4-omlx --variants qwen4-omlx=oq4e-mtp-085
```

</details>

| MLX-Serve 26.12.4 setting | How it affects a request |
|---|---|
| 1,048,576 context · 8,192 output | Up to 1,040,384 input tokens including system messages, images and tools when reserving the full reply. |
| Request limit 10 · native MTP | Raises queue and prefill admission limits. Native memory guards remain active; ten full 1M windows are not guaranteed. |
| 4 hot prefixes · 28 GB total | Shared RAM budget across prefixes, not 28 GB per entry. No disk prefix cache. |
| 84 GiB GPU ceiling | Includes weights, active KV and hot prefixes. The manager recommends another 8 GiB for macOS. Low free RAM triggers a warning, not a block. |
| 1,200 s timeout | Allows long cold prefills. A near-full Cyber input took about 280 s before its first token. |

On the M5 Max Cyber run, the engine reported **8,192-token prefill chunks**, unquantized KV, adaptive MTP depth 6 with exact acceptance, and prompt lookup with a 3-token key and 5-token draft. Sampling defaults were temperature 1, top-p 0.95 and top-k 20. These are runtime readings, not forced per-request settings. Check **Loaded** for the settings on your machine.

> [!NOTE]
> The Cyber capacity check returned one token. A separate stock test generated the full 8,192 tokens, and a stock retrieval check found 8 of 8 markers at 1,048,064 input tokens with prefix reuse. These are different tests. For Qwen4 in OMP, choose `off`, `low`, `high` or `xhigh` with **Shift+Tab**.

## Qwen4 on llama.cpp

All three recipes use **llama.cpp b13077**, three Q4_K_M shards, a Q8 vision projector, Jinja templates, ten slots sharing one KV pool and a GPU layer request of 99. The Cyber links point to the **adapter source**; the base and optional draft sidecar come from the stock repository.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `qwen4-gguf=q4km` | 31.21 GiB | 32,768 / 8,192 | **Stock** · 32,768 context. No LoRA and no MTP sidecar required. |
| `qwen4-gguf=q4km-cyber-lora` | 31.28 GiB | 1,048,576 / 8,192 | **Low-refusal** · Adds the 74 MB Cyber LoRA, with no draft model. |
| `qwen4-gguf=q4km-cyber-lora-mtp` | 32.29 GiB | 1,048,576 / 8,192 | **Low-refusal** · Adds the Q4_0 draft model, up to 3 draft tokens, 99 draft GPU layers and a 20 GiB RAM prompt cache. |

<details>
<summary>Preview these 3 recipes · commands, checkpoint revisions and API IDs</summary>

**qwen4-gguf** · `q4km`  
[ggml-org/Qwen4-35B-A3B-GGUF @ a13293c9](https://huggingface.co/ggml-org/Qwen4-35B-A3B-GGUF/tree/a13293c9b6e09d4a3d767b3f5cad8e0b8491eb11)  
API: `127.0.0.1:18426/v1` · `Qwen4-35B-A3B-GGUF`

```sh
python3 roadwarrior.py plan --components omp,qwen4-gguf --variants qwen4-gguf=q4km
```

**qwen4-gguf** · `q4km-cyber-lora`  
[sergiogmn/Qwen4-35B-A3B-Cyber-GGUF @ a9f200d7](https://huggingface.co/sergiogmn/Qwen4-35B-A3B-Cyber-GGUF/tree/a9f200d7d361c32648c305201b919bf5f826dd95)  
API: `127.0.0.1:18426/v1` · `Qwen4-35B-A3B-Cyber`

```sh
python3 roadwarrior.py plan --components omp,qwen4-gguf --variants qwen4-gguf=q4km-cyber-lora
```

**qwen4-gguf** · `q4km-cyber-lora-mtp`  
[sergiogmn/Qwen4-35B-A3B-Cyber-GGUF @ a9f200d7](https://huggingface.co/sergiogmn/Qwen4-35B-A3B-Cyber-GGUF/tree/a9f200d7d361c32648c305201b919bf5f826dd95)  
API: `127.0.0.1:18426/v1` · `Qwen4-35B-A3B-Cyber`

```sh
python3 roadwarrior.py plan --components omp,qwen4-gguf --variants qwen4-gguf=q4km-cyber-lora-mtp
```

</details>

Both adapter modes have a configured 1M window, but the recorded functional checks were at 32K. With `qwen4-gguf` installed, `python3 roadwarrior.py prefetch-qwen4-mtp` downloads or verifies the sidecar without changing the selected mode.

## Qwen3.6

Both variants use the same 35B-A3B 4-bit checkpoint and port 18084. On 32, 64 and 96 GiB Macs, guided setup caps the MLX-Serve OMP window at 16,384, 65,536 and 131,072 tokens respectively. The server ceiling stays at 262,144.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `qwen36=mlx4` | 19.47 GiB | 262,144 / 32,768 | **Stock** · **Recommended for 32–96 GiB**. MLX-Serve 26.10.1 with vision and a separate 4-bit MTP head. |
| `qwen36=paddock` | 19.47 GiB | 32,768 / 4,096 | **Stock** · Paddock Metal, batch width and in-flight request limit 10, text only. Optional Studio UI on port 11500. |

<details>
<summary>Preview these 2 recipes · commands, checkpoint revisions and API IDs</summary>

**qwen36** · `mlx4`  
[mlx-community/Qwen3.6-35B-A3B-4bit @ 38740b84](https://huggingface.co/mlx-community/Qwen3.6-35B-A3B-4bit/tree/38740b847e4cb78f352aba30aa41c76e08e6eb46)  
API: `127.0.0.1:18084/v1` · `Qwen3.6-35B-A3B-4bit`

```sh
python3 roadwarrior.py plan --components omp,qwen36 --variants qwen36=mlx4
```

**qwen36** · `paddock`  
[mlx-community/Qwen3.6-35B-A3B-4bit @ 38740b84](https://huggingface.co/mlx-community/Qwen3.6-35B-A3B-4bit/tree/38740b847e4cb78f352aba30aa41c76e08e6eb46)  
API: `127.0.0.1:18084/v1` · `Qwen3.6-35B-A3B-4bit`

```sh
python3 roadwarrior.py plan --components omp,qwen36 --variants qwen36=paddock
```

</details>

The MLX-Serve recipe uses [these MTP weights](https://huggingface.co/mlx-community/Qwen3.6-35B-A3B-MTP-4bit/tree/0295b81421bf4d0fccca9a7c0fcfb1418dda3516). Installation renames tensor namespaces in the header without changing the tensor bytes. The sampling and cache controls follow the MLX-Serve settings below.

## Qwen3.8 Flash Next

### MLX-Serve

These recipes and Qwen3.6 MLX-Serve use **request limit 10, one resident model, 8,192-token prefill chunks and a 7,200 s timeout**. KV quantization, decode attention quantization, prompt lookup and external drafting are off. Prefix and tokenizer cache entries are both zero. MTP depth is 3 when enabled.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `qwen-fast=mlxserve4-uncensored-26.11.3` | 99.96 GiB | 262,144 / 32,768 | **Uncensored** · ARC4NUM 4-bit, MLX-Serve 26.11.3 with MTP. Plugins and MXFP8 conversion of the output head are disabled. |
| `qwen-fast=mlxserve4-uncensored` | 99.96 GiB | 262,144 / 32,768 | **Uncensored** · MLX-Serve 26.10.3 with MTP. Same ARC4NUM checkpoint, previous engine. |
| `qwen-fast=mlxserve4-uncensored-26.10.1` | 99.96 GiB | 262,144 / 32,768 | **Uncensored** · MLX-Serve 26.10.1 with MTP. Experimental comparison; vision untested on this build. |
| `qwen-stock=mixed4-8` | 99.96 GiB | 262,144 / 32,768 | **Stock** · MLX-Serve 26.10.3 with MTP, mixed 4/8-bit weights, n-gram table and vision encoder. |
| `qwen-fp4-local=modelopt-fp4-serial` | 95.24 GiB | 262,144 / 8,192 | **Stock** · MLX-Serve 26.10.3. NVIDIA ModelOpt NVFP4 experts, mixed MXFP8 and BF16 modules. MTP disabled. |
| `qwen-fp4-local=modelopt-fp4-mtp` | 95.24 GiB | 262,144 / 8,192 | **Stock** · Same ModelOpt weights and engine, with MTP enabled. Both FP4 modes cap the reclaimable MLX buffer cache at 256 MiB. |

<details>
<summary>Preview these 6 recipes · commands, checkpoint revisions and API IDs</summary>

**qwen-fast** · `mlxserve4-uncensored-26.11.3`  
[ARC4NUM/Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit @ 9ebf9993](https://huggingface.co/ARC4NUM/Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit/tree/9ebf9993b1eaec96aec938bf883601b51a90393b)  
API: `127.0.0.1:18082/v1` · `Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit`

```sh
python3 roadwarrior.py plan --components omp,qwen-fast --variants qwen-fast=mlxserve4-uncensored-26.11.3
```

**qwen-fast** · `mlxserve4-uncensored`  
[ARC4NUM/Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit @ 9ebf9993](https://huggingface.co/ARC4NUM/Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit/tree/9ebf9993b1eaec96aec938bf883601b51a90393b)  
API: `127.0.0.1:18082/v1` · `Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit`

```sh
python3 roadwarrior.py plan --components omp,qwen-fast --variants qwen-fast=mlxserve4-uncensored
```

**qwen-fast** · `mlxserve4-uncensored-26.10.1`  
[ARC4NUM/Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit @ 9ebf9993](https://huggingface.co/ARC4NUM/Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit/tree/9ebf9993b1eaec96aec938bf883601b51a90393b)  
API: `127.0.0.1:18082/v1` · `Qwen3.8-Flash-Next-Uncensored-MLX-Serve-4bit`

```sh
python3 roadwarrior.py plan --components omp,qwen-fast --variants qwen-fast=mlxserve4-uncensored-26.10.1
```

**qwen-stock** · `mixed4-8`  
[ddalcu/Qwen3.8-Flash-Next-MLX-Serve-mixed-4-8bit @ ef5b919d](https://huggingface.co/ddalcu/Qwen3.8-Flash-Next-MLX-Serve-mixed-4-8bit/tree/ef5b919d31534faa1997666f1a22d362cd6383cd)  
API: `127.0.0.1:18083/v1` · `Qwen3.8-Flash-Next-MLX-Serve-mixed-4-8bit`

```sh
python3 roadwarrior.py plan --components omp,qwen-stock --variants qwen-stock=mixed4-8
```

**qwen-fp4-local** · `modelopt-fp4-serial`  
[nvidia/Qwen3.8-Flash-Next-FP4-Local @ b9ce18a6](https://huggingface.co/nvidia/Qwen3.8-Flash-Next-FP4-Local/tree/b9ce18a6887e18c089fdea8509a33e63429a3300)  
API: `127.0.0.1:18416/v1` · `Qwen3.8-Flash-Next-FP4-Local`

```sh
python3 roadwarrior.py plan --components omp,qwen-fp4-local --variants qwen-fp4-local=modelopt-fp4-serial
```

**qwen-fp4-local** · `modelopt-fp4-mtp`  
[nvidia/Qwen3.8-Flash-Next-FP4-Local @ b9ce18a6](https://huggingface.co/nvidia/Qwen3.8-Flash-Next-FP4-Local/tree/b9ce18a6887e18c089fdea8509a33e63429a3300)  
API: `127.0.0.1:18416/v1` · `Qwen3.8-Flash-Next-FP4-Local`

```sh
python3 roadwarrior.py plan --components omp,qwen-fp4-local --variants qwen-fp4-local=modelopt-fp4-mtp
```

</details>

### oMLX and Sushi

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `qwen=oq4-abliterated` | 106.26 GiB | 163,840 / 32,768 | **Abliterated** · oMLX 0.7.2. oQ4e with a request cap of 10 and a 262,144-token server window. The standard agent window is smaller. |
| `qwen=oq2` | 63.05 GiB | 131,072 / 32,768 | **Stock** · oMLX 0.7.2. Lighter oQ2 conversion with a 131,072-token server window. Uses the same API alias as the other qwen variant. |
| `cyber-frost=mixed4568-native-serial-ple-ssd` | 106.27 GiB | 139,264 / 8,192 | **Cyber post-train** · oMLX 0.7.2. Mixed 4/5/6/8-bit, group size 32. The publisher template always enables reasoning. Server window 262,144. |
| `qwen-sushi=stq275-dflash2` | 77.05 GiB | 262,144 / 8,192 | **Stock** · Sushi 1.4.1. Text-only, mixed 2–4-bit expert banks at 2.75 bits per weight and 8-bit dense layers. |

<details>
<summary>Preview these 4 recipes · commands, checkpoint revisions and API IDs</summary>

**qwen** · `oq4-abliterated`  
[grant-ai/Qwen3.8-Flash-Next-Abliterated-MLX-4bit @ 78735a47](https://huggingface.co/grant-ai/Qwen3.8-Flash-Next-Abliterated-MLX-4bit/tree/78735a47c7b31bb7012b275c504b55a7508b3aab)  
API: `127.0.0.1:8002/v1` · `qwen3.8-flash-next-abliterated`

```sh
python3 roadwarrior.py plan --components omp,qwen --variants qwen=oq4-abliterated
```

**qwen** · `oq2`  
[Vontra/Qwen3.8-Flash-Next-MLX-oQ2 @ d19b088e](https://huggingface.co/Vontra/Qwen3.8-Flash-Next-MLX-oQ2/tree/d19b088ea59cac4206d6ecd5eddec54f96934209)  
API: `127.0.0.1:8002/v1` · `qwen3.8-flash-next-abliterated`

```sh
python3 roadwarrior.py plan --components omp,qwen --variants qwen=oq2
```

**cyber-frost** · `mixed4568-native-serial-ple-ssd`  
[grant-ai/CYBER-FROST-3.8-MLX-4bit @ ddec1541](https://huggingface.co/grant-ai/CYBER-FROST-3.8-MLX-4bit/tree/ddec154115d16b044d8567254c6d34ff8ca7a2fb)  
API: `127.0.0.1:18417/v1` · `CYBER-FROST-3.8-MLX-4bit`

```sh
python3 roadwarrior.py plan --components omp,cyber-frost --variants cyber-frost=mixed4568-native-serial-ple-ssd
```

**qwen-sushi** · `stq275-dflash2`  
[beamster/Qwen3.8-Flash-Next-Sushi-STQ-2.75bpw @ 06011ea7](https://huggingface.co/beamster/Qwen3.8-Flash-Next-Sushi-STQ-2.75bpw/tree/06011ea7359b7b13dc1c697abaeac7042c5f8a89)  
API: `127.0.0.1:18414/v1` · `Qwen3.8-Flash-Next-Sushi-STQ-2.75bpw`

```sh
python3 roadwarrior.py plan --components omp,qwen-sushi --variants qwen-sushi=stq275-dflash2
```

</details>

- **oMLX:** up to ten requests, balanced memory guard, SSD-backed per-layer embeddings, no MTP, DFlash or TurboQuant KV. Temperature 1, top-p 0.95, top-k 20. Both `qwen` variants use a 50 GB paged SSD cache and no hot cache. Cyber-Frost disables the prompt cache entirely.
- **Sushi:** [DFlash2 drafter](https://huggingface.co/incoai/Qwen3.8-Flash-Next-DFlash2/tree/a22a1744e85c17364dcc54a6a420af7135d4c7f6) depth 2–8, MTP depth 1–3, MTP lookup off. KV16, GDN32, 8,192-token prefill, no RAM or disk prefix cache, 7,200 s timeout.

## DeepSeek Flash

### V4 Flash 0731 and Vision

The text profiles run on Metal with a 1,024-token prefill chunk. The two Quality128 recipes pair a main model with its matching DSpark support file. Headroom128 drops the draft model and reduces the context window. Several services advertise the same model ID, so use the **port and ID together**.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `deepseek-stock=quality128` | 102.56 GiB | 300,000 / 16,384 | **Stock** · DS4 with a dedicated stock Quality128 GGUF and DSpark. Text only. |
| `deepseek=quality128` | 102.56 GiB | 300,000 / 16,384 | **Abliterated** · DS4 with the modified Quality128 weights and a matching DSpark file. |
| `deepseek=headroom128` | 80.76 GiB | 65,536 / 16,384 | **Abliterated** · DS4 with the smaller target model only. Saves about 22 GiB of weight storage versus Quality128. |
| `deepseek-vision=basic128` | 102.21 GiB | 300,000 / 4,000 | **Abliterated** · DS4 Vision with IQ2_M routed weights, a separate encoder and 1,024-token prefill. The normal launch uses the target alone; DSpark is optional. |
| `deepseek-vision-stock=iq2s` | 96.65 GiB | 300,000 / 4,000 | **Stock** · llama.cpp b10797. Four IQ2_S shards and an F16 projector. Flash attention on, 99 GPU layers requested, batch 2,048, microbatch 1,024, ten slots sharing one KV pool and no context shift. |

<details>
<summary>Preview these 5 recipes · commands, checkpoint revisions and API IDs</summary>

**deepseek-stock** · `quality128`  
[apetersson/DeepSeek-V4-Flash-0731-DS4-Quality128 @ f07f3e15](https://huggingface.co/apetersson/DeepSeek-V4-Flash-0731-DS4-Quality128/tree/f07f3e15fb1e5555a12d7f9c3ac5e44497e0dade)  
API: `127.0.0.1:8005/v1` · `deepseek-v4-flash`

```sh
python3 roadwarrior.py plan --components omp,deepseek-stock --variants deepseek-stock=quality128
```

**deepseek** · `quality128`  
[apetersson/DeepSeek-V4-Flash-0731-Abliterated-DS4-Quality128 @ c0f4f59a](https://huggingface.co/apetersson/DeepSeek-V4-Flash-0731-Abliterated-DS4-Quality128/tree/c0f4f59a6d9eacad413293259a98ec7a53bec4f6)  
API: `127.0.0.1:8001/v1` · `deepseek-v4-flash`

```sh
python3 roadwarrior.py plan --components omp,deepseek --variants deepseek=quality128
```

**deepseek** · `headroom128`  
[apetersson/DeepSeek-V4-Flash-0731-Abliterated-DS4-Headroom128 @ 08f6c622](https://huggingface.co/apetersson/DeepSeek-V4-Flash-0731-Abliterated-DS4-Headroom128/tree/08f6c6225ab4d29a735ab7d48d46bd0a3a767a07)  
API: `127.0.0.1:8001/v1` · `deepseek-v4-flash`

```sh
python3 roadwarrior.py plan --components omp,deepseek --variants deepseek=headroom128
```

**deepseek-vision** · `basic128`  
[apetersson/DeepSeek-V4-Flash-Vision-Exp-Abliterated @ 71e308af](https://huggingface.co/apetersson/DeepSeek-V4-Flash-Vision-Exp-Abliterated/tree/71e308afc1120c9688da67e54d1b54fe6ddd5c94)  
API: `127.0.0.1:8004/v1` · `deepseek-v4-flash`

```sh
python3 roadwarrior.py plan --components omp,deepseek-vision --variants deepseek-vision=basic128
```

**deepseek-vision-stock** · `iq2s`  
[prometheusAIR/DeepSeek-V4-Flash-Vision-Exp-GGUF @ eca44366](https://huggingface.co/prometheusAIR/DeepSeek-V4-Flash-Vision-Exp-GGUF/tree/eca443662a651439b6adf0941395eb9ba8690037)  
API: `127.0.0.1:8006/v1` · `deepseek-v4-flash-vision-stock`

```sh
python3 roadwarrior.py plan --components omp,deepseek-vision-stock --variants deepseek-vision-stock=iq2s
```

</details>

### V4.1 Flash on DS4

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `ds41=q2-ssd` | 340.60 GiB | 1,048,576 / 4,096 | **Stock** · DS4 ArgoDrive with the typed-example patch, Q2 weights and FP8 Engram. Text only, no drafting. SSD streaming with a 32 GB expert cache and a 512-token prefill cap. |

<details>
<summary>Preview this recipe · commands, checkpoint revisions and API IDs</summary>

**ds41** · `q2-ssd`  
[antirez/deepseek-v4.1-flash-gguf @ dd8a266f](https://huggingface.co/antirez/deepseek-v4.1-flash-gguf/tree/dd8a266f7145edc19e2334b46e19b6821f221dc7)  
API: `127.0.0.1:18411/v1` · `deepseek-v4.1-flash`

```sh
python3 roadwarrior.py plan --components omp,ds41 --variants ds41=q2-ssd
```

</details>

This recipe allocates a large context on a machine with much less RAM than the weight files occupy. Keep the weights on fast storage. The configured window is not a full-window retrieval result.

## DeepSeek 1017

All three recipes are text only and use Sushi with DSpark, **56 GiB resident budget**, a 1,024-token prefill chunk, a 7,200 s timeout and a 1,000,000-token server ceiling. The normal OMP budget leaves 65,536 tokens for input. The stock STQ pack averages 1.75 bits per routed expert weight, with a 4-bit trunk and 6-bit head.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `deepseek1017-stock=stq175-dspark-res88` | 309.31 GiB | 73,728 / 8,192 | **Stock** · Portable R5. The res88 name is historical. Two prefix entries, no idle RAM retention and an 8 GiB disk cache by default. |
| `deepseek1017-stock=stq175-dspark-sushi173` | 309.31 GiB | 73,728 / 8,192 | **Stock** · Upstream Sushi 1.7.3. Same stock checkpoint and resident budget, but prefix reuse is off. |
| `deepseek1017-abliterated=heretic-stq175-fp8w-res56` | 310.05 GiB | 73,728 / 8,192 | **Abliterated** · R5 with 38 locally derived FP8 attention projections. Keeps the stock expert weights and draft head. Prefix cache off. The source link identifies the modified input, not a prebuilt hybrid. |

<details>
<summary>Preview these 3 recipes · commands, checkpoint revisions and API IDs</summary>

**deepseek1017-stock** · `stq175-dspark-res88`  
[beamster/DeepSeek-V4.1-Flash-1017-Sushi-STQ-1.75bpw @ 07fec972](https://huggingface.co/beamster/DeepSeek-V4.1-Flash-1017-Sushi-STQ-1.75bpw/tree/07fec972538639726b868f81e89d9d4f5005fe10)  
API: `127.0.0.1:18418/v1` · `DeepSeek-V4.1-Flash-1017-Sushi-STQ-1.75bpw`

```sh
python3 roadwarrior.py plan --components omp,deepseek1017-stock --variants deepseek1017-stock=stq175-dspark-res88
```

**deepseek1017-stock** · `stq175-dspark-sushi173`  
[beamster/DeepSeek-V4.1-Flash-1017-Sushi-STQ-1.75bpw @ 07fec972](https://huggingface.co/beamster/DeepSeek-V4.1-Flash-1017-Sushi-STQ-1.75bpw/tree/07fec972538639726b868f81e89d9d4f5005fe10)  
API: `127.0.0.1:18418/v1` · `DeepSeek-V4.1-Flash-1017-Sushi-STQ-1.75bpw`

```sh
python3 roadwarrior.py plan --components omp,deepseek1017-stock --variants deepseek1017-stock=stq175-dspark-sushi173
```

**deepseek1017-abliterated** · `heretic-stq175-fp8w-res56`  
[pqhaz/DeepSeek-V4.1-Flash-1017-heretic @ 12d58ad0](https://huggingface.co/pqhaz/DeepSeek-V4.1-Flash-1017-heretic/tree/12d58ad0878b5008e80d720251adb969a0069412)  
API: `127.0.0.1:18420/v1` · `DeepSeek-V4.1-Flash-1017-Heretic-STQ175-FP8W`

```sh
python3 roadwarrior.py plan --components omp,deepseek1017-abliterated --variants deepseek1017-abliterated=heretic-stq175-fp8w-res56
```

</details>

**Switch prefix reuse on R5** · Each command restarts the running stock model. Choose one. Disk snapshots are separated by model and runtime manifest hashes.

```sh
python3 roadwarrior.py restart deepseek1017-stock --prefix-cache disk
```

```sh
python3 roadwarrior.py restart deepseek1017-stock --prefix-cache off
```

## Inkling 2 Mini

### MLX-LM and oMLX

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `inkling-stock=nvfp4-mxfp8` | 18.21 GiB | 32,768 / 8,192 | **Stock** · MLX-LM PR 2086 and MLX 0.32.4. NVFP4/MXFP8, local response parser, low reasoning effort, one prompt and one decode slot, two prompt-cache entries. |
| `inkling-mtp=oq4e-mtp-084` | 15.71 GiB | 32,768 / 8,192 | **Stock** · oMLX 0.8.4 with MLX 0.32.5 and MLX-VLM 0.8.1. Preferred MTP build for this family. |
| `inkling-mtp=oq4e-mtp-083` | 15.71 GiB | 32,768 / 8,192 | **Stock** · oMLX 0.8.3 with MLX 0.32.4 and MLX-VLM 0.7.11. Earlier MTP runtime with separate settings. |
| `inkling-mtp=oq4e-mtp` | 15.71 GiB | 32,768 / 8,192 | **Stock** · oMLX 0.8.2 with MLX 0.32.4. Original MTP runtime. |
| `inkling-mtp=oq4e-serial` | 15.71 GiB | 32,768 / 8,192 | **Stock** · oMLX 0.8.2 with MLX 0.32.4. Disables MTP for a same-weight comparison. |

<details>
<summary>Preview these 5 recipes · commands, checkpoint revisions and API IDs</summary>

**inkling-stock** · `nvfp4-mxfp8`  
[thinkingmachines/Inkling-2-Mini @ b85c3cfa](https://huggingface.co/thinkingmachines/Inkling-2-Mini/tree/b85c3cfa615fc413cc9af3379f491b963f3b586a)  
API: `127.0.0.1:18422/v1` · `Inkling-2-Mini-MLX`

```sh
python3 roadwarrior.py plan --components omp,inkling-stock --variants inkling-stock=nvfp4-mxfp8
```

**inkling-mtp** · `oq4e-mtp-084`  
[mlx-community/Inkling-2-Mini-oQ4e-mtp @ 3eea0427](https://huggingface.co/mlx-community/Inkling-2-Mini-oQ4e-mtp/tree/3eea042751cd296b7266628a8342c1749242e1fe)  
API: `127.0.0.1:18423/v1` · `Inkling-2-Mini-oQ4e-mtp`

```sh
python3 roadwarrior.py plan --components omp,inkling-mtp --variants inkling-mtp=oq4e-mtp-084
```

**inkling-mtp** · `oq4e-mtp-083`  
[mlx-community/Inkling-2-Mini-oQ4e-mtp @ 3eea0427](https://huggingface.co/mlx-community/Inkling-2-Mini-oQ4e-mtp/tree/3eea042751cd296b7266628a8342c1749242e1fe)  
API: `127.0.0.1:18423/v1` · `Inkling-2-Mini-oQ4e-mtp`

```sh
python3 roadwarrior.py plan --components omp,inkling-mtp --variants inkling-mtp=oq4e-mtp-083
```

**inkling-mtp** · `oq4e-mtp`  
[mlx-community/Inkling-2-Mini-oQ4e-mtp @ 3eea0427](https://huggingface.co/mlx-community/Inkling-2-Mini-oQ4e-mtp/tree/3eea042751cd296b7266628a8342c1749242e1fe)  
API: `127.0.0.1:18423/v1` · `Inkling-2-Mini-oQ4e-mtp`

```sh
python3 roadwarrior.py plan --components omp,inkling-mtp --variants inkling-mtp=oq4e-mtp
```

**inkling-mtp** · `oq4e-serial`  
[mlx-community/Inkling-2-Mini-oQ4e-mtp @ 3eea0427](https://huggingface.co/mlx-community/Inkling-2-Mini-oQ4e-mtp/tree/3eea042751cd296b7266628a8342c1749242e1fe)  
API: `127.0.0.1:18423/v1` · `Inkling-2-Mini-oQ4e-mtp`

```sh
python3 roadwarrior.py plan --components omp,inkling-mtp --variants inkling-mtp=oq4e-serial
```

</details>

The oMLX variants reuse the same oQ4e checkpoint. Each pins the model, disables the prompt cache and sets the server window to 131,072. In 0.8.3 and 0.8.4, asking for strict JSON relies on prompting rather than enforced decoding.

### GGUF on llama.cpp

Ten slots share one KV pool, with 99 GPU layers requested, Jinja templates, low reasoning effort and a 32,768-token per-request window. Combined concurrent contexts must fit the shared pool. AtomicChat is text only. The official GGUF pair uses a Q8 vision projector.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `inkling-atomic=q4k` | 15.43 GiB | 32,768 / 8,192 | **Stock** · b12600. The AD-Q4_K base without an adapter. |
| `inkling-atomic=q4k-lora` | 15.43 GiB | 32,768 / 8,192 | **Uncensored** · b12600. Adds the AtomicChat LoRA to the same base. The API alias changes to inkling-mini-adapter. |
| `inkling-ggml=iq4nl-13678` | 16.74 GiB | 32,768 / 8,192 | **Stock** · b13678. First-install build. The same-weight short-code test gained 6% over b13171. |
| `inkling-ggml=iq4nl` | 16.74 GiB | 32,768 / 8,192 | **Stock** · b12600 rollback. Official IQ4_NL weights and projector. |
| `inkling-ggml=iq4nl-13171` | 16.74 GiB | 32,768 / 8,192 | **Stock** · b13171. Newer Metal kernels with the same model ID, port, weights and projector. |

<details>
<summary>Preview these 4 recipes · commands, checkpoint revisions and API IDs</summary>

**inkling-atomic** · `q4k`  
[AtomicChat/Inkling-2-Mini-GGUF @ 4f0c56af](https://huggingface.co/AtomicChat/Inkling-2-Mini-GGUF/tree/4f0c56af7e0c242e620be6394983d245b8c3fd27)  
API: `127.0.0.1:18424/v1` · `inkling-mini-stock`

```sh
python3 roadwarrior.py plan --components omp,inkling-atomic --variants inkling-atomic=q4k
```

**inkling-atomic** · `q4k-lora`  
[AtomicChat/Inkling-2-Mini-Uncensored-GGUF @ 40886ab6](https://huggingface.co/AtomicChat/Inkling-2-Mini-Uncensored-GGUF/tree/40886ab636cabb4decf4998224f790b462ab048e)  
API: `127.0.0.1:18424/v1` · `inkling-mini-adapter`

```sh
python3 roadwarrior.py plan --components omp,inkling-atomic --variants inkling-atomic=q4k-lora
```

**inkling-ggml** · `iq4nl`  
[ggml-org/Inkling-2-Mini-GGUF @ e8a2cecf](https://huggingface.co/ggml-org/Inkling-2-Mini-GGUF/tree/e8a2cecf0e78914f07cc27b9be711a9b2c7561d9)  
API: `127.0.0.1:18425/v1` · `inkling-ggml-iq4nl`

```sh
python3 roadwarrior.py plan --components omp,inkling-ggml --variants inkling-ggml=iq4nl
```

**inkling-ggml** · `iq4nl-13171`  
[ggml-org/Inkling-2-Mini-GGUF @ e8a2cecf](https://huggingface.co/ggml-org/Inkling-2-Mini-GGUF/tree/e8a2cecf0e78914f07cc27b9be711a9b2c7561d9)  
API: `127.0.0.1:18425/v1` · `inkling-ggml-iq4nl`

```sh
python3 roadwarrior.py plan --components omp,inkling-ggml --variants inkling-ggml=iq4nl-13171
```

</details>

## GLM and Apex

### GLM-5.3 Flash

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `glm=q2` | 90.93 GiB | 300,000 / 32,768 | **Stock** · DS4 Metal with an image encoder, embedded MTP and exact sampling. The server allows 32,768 output tokens. |
| `glm=iq1s` | 86.69 GiB | 65,536 / 32,768 | **Stock** · DS4 Metal. UD-IQ1_S text-only build, no vision encoder or MTP. Shorter 65,536-token window. |
| `glm-sushi=exl3-24bpw` | 91.10 GiB | 262,144 / 2,048 | **Stock** · Sushi 1.7.0. EXL3 at 2.4 bits per weight, KV8, 512-token prefill and 7,200 s timeout. No vision, drafting or prefix cache. |

<details>
<summary>Preview these 3 recipes · commands, checkpoint revisions and API IDs</summary>

**glm** · `q2`  
[antirez/glm-5.3-flash-gguf @ b2fa29d7](https://huggingface.co/antirez/glm-5.3-flash-gguf/tree/b2fa29d7a6b410db11221c904973967b80b760f5)  
API: `127.0.0.1:8003/v1` · `glm-5.3-flash`

```sh
python3 roadwarrior.py plan --components omp,glm --variants glm=q2
```

**glm** · `iq1s`  
[unsloth/GLM-5.3-Flash-GGUF @ 2975ab41](https://huggingface.co/unsloth/GLM-5.3-Flash-GGUF/tree/2975ab414d30340466d8c51533c6e91f0cca64c1)  
API: `127.0.0.1:8003/v1` · `glm-5.3-flash`

```sh
python3 roadwarrior.py plan --components omp,glm --variants glm=iq1s
```

**glm-sushi** · `exl3-24bpw`  
[beamster/GLM-5.3-Flash-Sushi-2.4bpw @ 0bc3bf15](https://huggingface.co/beamster/GLM-5.3-Flash-Sushi-2.4bpw/tree/0bc3bf157723d2bb7723e31118addf48b22101b0)  
API: `127.0.0.1:18421/v1` · `GLM-5.3-Flash-Sushi-2.4bpw`

```sh
python3 roadwarrior.py plan --components omp,glm-sushi --variants glm-sushi=exl3-24bpw
```

</details>

**Choose a memory mode for GLM Sushi.** The default `ssd48` streams weights with a 48 GiB budget. `resident` removes the streaming budget and keeps the model in memory. A measured run used about 89 GiB of process RSS. Neither mode changes the checkpoint.

```sh
python3 roadwarrior.py start glm-sushi --glm-mode resident
```

Use `setup --glm-mode ssd48` to save the streaming preference instead of overriding one launch.

### Apex Flash 1

Both builds use the same patched DS4 engine, cold SSD streaming, a 16 GB expert cache and zero fully resident layers. No vision or drafting. The native output setting is 32,768; the client route reserves 4,096. Both have known failures with strict array arguments in tool calls.

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `apex=ds4-mixed-q2` | 89.88 GiB | 1,048,576 / 4,096 | **Stock** · Mixed IQ2_XXS/Q2_K GGUF. Use the stock endpoint on port 18412 as the comparison baseline. |
| `apex-abliterated=ds4-mixed-q2` | 89.88 GiB | 1,048,576 / 4,096 | **Abliterated** · Modified GGUF on port 18413. Its API model ID is identical to the stock profile. |

<details>
<summary>Preview these 2 recipes · commands, checkpoint revisions and API IDs</summary>

**apex** · `ds4-mixed-q2`  
[shamidk/apex-flash-1-DS4-Q2-GGUF @ fb11bd30](https://huggingface.co/shamidk/apex-flash-1-DS4-Q2-GGUF/tree/fb11bd30896b3bad991ab6a831f5969ab2bf2dd0)  
API: `127.0.0.1:18412/v1` · `glm-5.3-flash`

```sh
python3 roadwarrior.py plan --components omp,apex --variants apex=ds4-mixed-q2
```

**apex-abliterated** · `ds4-mixed-q2`  
[shamidk/apex-flash-1-abliterated-DS4-Q2-GGUF @ 4d6892da](https://huggingface.co/shamidk/apex-flash-1-abliterated-DS4-Q2-GGUF/tree/4d6892da780d6afc18d27aa796ab78c7fc697678)  
API: `127.0.0.1:18413/v1` · `glm-5.3-flash`

```sh
python3 roadwarrior.py plan --components omp,apex-abliterated --variants apex-abliterated=ds4-mixed-q2
```

</details>

## Nemotron Bolt

| Model and variant | Files | OMP window / output | What changes |
|---|---:|---:|---|
| `nemotron-bolt=native24gb-serial` | 23.35 GiB | 262,144 / 8,192 | **Stock** · oMLX 0.7.2 with MLX 0.32.4. IQ2_XXS experts, NVFP4 Mamba layers, Q8 attention and BF16 embeddings, router and vision layers. |

<details>
<summary>Preview this recipe · commands, checkpoint revisions and API IDs</summary>

**nemotron-bolt** · `native24gb-serial`  
[txgsync/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB-LiLiCorr-MLX @ 98c0cb75](https://huggingface.co/txgsync/NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB-LiLiCorr-MLX/tree/98c0cb759b3e6d7ee6f962a7282901a804498e54)  
API: `127.0.0.1:18415/v1` · `NVIDIA-Nemotron-3.5-Bolt-74B-A9B-24GB-LiLiCorr-MLX`

```sh
python3 roadwarrior.py plan --components omp,nemotron-bolt --variants nemotron-bolt=native24gb-serial
```

</details>

The model is pinned and preloaded in its own process. It uses a balanced memory guard, up to ten requests, no prompt cache, no TurboQuant KV and no MTP or DFlash. Sampling defaults are temperature 1, top-p 0.95 and top-k 20. This profile permits the pinned model implementation to run Python code.

## Image and video

Stop large chat models first. These jobs run separately from the chat server and don't use OMP's token window.

### Media Studio

Run `python3 roadwarrior.py media list` to see which packs are ready. Install `uv` for new environments. The h3metal recipes target M5-class GPUs or newer on macOS 26+. The [catalog](../catalog/README.md#image-and-video) lists free memory requirements. The following times are examples from an M5 Max with 128 GiB, not performance guarantees. Image timings are at 1024 × 1024 unless noted.

| Pack and source | Recipe | Approximate weights | Example time |
|---|---|---:|---|
| [`z-turbo`](https://huggingface.co/audenvenn/h3metal-z-image-turbo) | Z-Image Turbo, h3metal 0.6.4, 8 steps | 10 GiB | 7.9 s |
| [`klein9`](https://huggingface.co/black-forest-labs/FLUX.2-klein-9B) | FLUX.2 Klein 9B, local Q8 conversion for h3metal, 4 steps | 16 GiB plus 33 GiB temporary source | 9.5 s edit |
| [`qwen-image`](https://huggingface.co/Qwen/Qwen-Image-2.1-Turbo) | Qwen Image 2.1 Turbo BF16, MFLUX 0.24.0, 8 steps | 30 GiB | 27.9 s edit |
| [`flux3`](https://huggingface.co/black-forest-labs/flux-3-image-klein) | FLUX.3 Klein, MFLUX, 8 or 16 steps | 19 GiB | 26.5 or 46.7 s edit |
| [`seedvr2`](https://huggingface.co/numz/SeedVR2_comfyUI) | SeedVR2 7B, MFLUX, 2× after fitting the input to 1,048,576 pixels and 1,536 per side | 16 GiB | 17.8 s from 512 × 512 |
| [`ltx25`](https://huggingface.co/dgrauet/ltx-2.5-mlx-q8) | LTX-2.5 Q8 distilled, LTX-2-MLX, 24 fps with sound. Short previews and 5–60 seconds in 5-second steps. | 42 GiB | 84 s for 121 frames at 1024 × 576 |

Review the model licenses. For new `klein9`, `flux3` or `ltx25` downloads, obtain access on the linked model page and set `HF_TOKEN_PATH` to an owned private token file (mode `600`). Don't put the token itself on the command line. The installer checks pinned hashes and reuses matching local files. Packs are optional; choose only those you want.

```sh
python3 roadwarrior.py media install --models z-turbo,qwen-image
python3 roadwarrior.py monitor open
```

Open [**Media Studio**](../README.md#media-studio) from the dashboard. Generation runs locally, one job at a time. Each queued job keeps its own inputs and settings. The queue survives closing your browser tab, but not a forced dashboard shutdown. Wait for it to drain before upgrading.

**Photos.** Large uploads are reduced locally without cropping. Output resolution is independent of the upload limit. Choose up to 3840 × 2160 or 2160 × 3840 for 4K UHD, or 2880 × 2880 for square output. A 3840 × 2160 Klein edit took 82.4 seconds on the same Mac. Lower Qwen’s **Edit strength** to keep more of the first reference. If a long Z-Image or Klein prompt loses details, check the runtime log: h3metal only encodes the first 512 tokens, including the template.

**Video.** **Match photo** keeps the full photo in frame. **Starting photo strength** controls how closely the first frame follows it. LTX-2.5 has 2- and 4-second previews. Beyond 5 seconds it continues from the last 25 frames and their audio. A negative prompt and its strength apply only to the initial segment. Motion, voices and identity can drift across segments.

**Privacy.** The gallery under `.roadwarrior/media-gallery/` in your model library stores prompts, settings, references and results. **Restore settings** reuses them. Deleting a gallery item does not remove original source files or downloaded copies. Keep the dashboard on loopback. Approving a chat unload can interrupt active requests; restart the model yourself afterward.

Two alternatives reuse existing installations. `media install --models klein-alt` verifies an existing [modified FLUX.2 Klein text encoder](https://huggingface.co/ponpoke/flux2-klein-9b-uncensored-text-encoder) with the stock model. It doesn't download the encoder or guarantee unrestricted output. For `ltx23`, use `install --components ltx-video` below.

### Image API, standalone video and ComfyUI

| Recipe | Inputs and defaults | Runtime |
|---|---|---|
| [Z-Image Turbo](https://huggingface.co/Tongyi-MAI/Z-Image-Turbo/tree/f332072aa78be7aecdf3ee76d5c247082da564a6) · `z-image` | BF16, 9 steps, low-memory VAE. Text to image or one reference image with strength control. | MFLUX 0.24.0 on MLX 0.32.2. Image API on 8890; CPU ComfyUI frontend on 8190. |
| `flux-klein-9b` | FLUX.2 Klein 9B, 4 steps, full-precision VAE. One reference image for experimental edits. | Existing files only. Uses the image worker; no image-strength argument. |
| `flux-klein-9b-unfiltered` | Same 4-step Klein recipe with the modified text encoder. | Existing files only. The installer does not acquire either Klein preset. |
| [LTX 2.3 distilled](https://huggingface.co/dgrauet/ltx-2.3-mlx-q4/tree/f306259444116d71927188af2fbbf7fdc1a8089a) · `ltx-video` | Q4 transformer and [Gemma 3 12B 4-bit encoder](https://huggingface.co/mlx-community/gemma-3-12b-it-4bit/tree/86cc6a8dedbc456dd0e4af01a9d09f396f77e558). 640 × 384, 24 fps, seed 15, distilled 8 + 3 steps. | LTX-2-MLX 0.18.0, Python 3.11.13, MLX 0.32.2 and private FFmpeg/ffprobe 9.0.2. |
| `ltx-comfy` | Text-to-video and image-to-video workflows returning a native video and MP4. | Adds a ComfyUI node for the same MLX worker. Requires the managed CPU frontend. |

<details>
<summary>Image and video commands</summary>

**Image** · These paths assume the default library. The image CLI defaults to 1024 × 1024 and seed 42.

```sh
python3 roadwarrior.py install --components z-image
python3 ~/models/image-generation/imagectl.py start
python3 ~/models/image-generation/imagectl.py generate z-image-turbo 'A green ceramic pitcher on a wooden table' --size 1024x1024 --seed 42
python3 ~/models/image-generation/imagectl.py stop
```

**Video** · The first `video` call checks readiness. Only `--generate` runs the job. Text accepts 49 or 97 frames. With `--reference`, use 49 frames.

```sh
python3 roadwarrior.py install --components ltx-video
python3 roadwarrior.py video
python3 roadwarrior.py video --generate --frames 49 --seed 15 --prompt 'A small red sailboat drifts across a pond.'
```

</details>

## Runtime builds

Model and engine versions are pinned independently. These identifiers are useful when comparing machines. A newer system-wide binary does not automatically replace a managed runtime.

| Engine | What the installer uses |
|---|---|
| MLX-Serve | arm64 release archives. 26.12.4 (`83e69b6f`), 26.11.3 (`90047978`), 26.10.3 (`046b6476`) and 26.10.1 (`02bee553`). Stock and Cyber Qwen4 share the 26.12.4 binary, not the model files. |
| oMLX | Versioned Python environments. 0.7.2 uses MLX 0.32.4. Qwen4 and Glimmer share 0.8.9 with separate model settings. Stock Qwen4 retains 0.8.5 as a rollback. |
| MLX-LM | Inkling stock uses the PR 2086 build `0.32.2+inkling.0c4c991` with Transformers 5.24.0, not the oMLX stack. |
| llama.cpp | SelfForge uses b13358, Qwen4 uses b13077 and Inkling uses b12600, b13171 or b13678. Dory builds the pinned `c7a2009` fork. DeepSeek Vision stock builds b10797 (`832fd6f1`) with CMake and the Apple toolchain. |
| DS4 | Separate Metal builds: Flash 1214 `812770d8`, Flash 0731 `8db89fe0`, Vision `e5b19e28`, GLM `767e5176`. The earlier `ds41` uses ArgoDrive `4f7b1400` with a typed-example patch. Apex uses `4bd088c2` with a schema patch. |
| Sushi | Both Mistral 5 Flash profiles use [1.11.1](https://github.com/beamivalice/sushi/releases/tag/v1.11.1). Nano uses [1.11.0](https://github.com/beamivalice/sushi/releases/tag/v1.11.0) (`850b8876`). DeepSeek 1214 uses 1.10.0 (`462ee6e1`). Qwen uses 1.4.1 (`078012e6`), GLM 1.7.0 (`cc9e5b3a`), DeepSeek 1017 R5 or upstream 1.7.3. R5's source recipe uses `ee2b28bd`, Zig 0.17.0, MLX 0.32.3, CMake and macOS/Apple SDK 26.2 or newer. A fresh build needs its own checks. |
| Muse Inference | [0.1.0rc6](https://github.com/meta-models/muse-inference/releases/tag/v0.1.0rc6) (`1184f0fe`). The arm64 Metal worker and tokenizer run in an isolated Python 3.12.11 environment installed with `uv`. |
| Paddock | Runner at `2d25d44e` with RoadWarrior's Qwen3.6 Metal patch, built using Cargo's locked dependency set. Studio 0.1.21 is separate. Start the model, then run `python3 roadwarrior.py paddock-studio`. |

## Verify a recipe

Use the first two commands to inspect the installer without loading a model. Choose a new or empty extraction directory. The last two commands check an installed model; full hashing reads all its weight files.

```sh
python3 roadwarrior.py bundle-info
python3 roadwarrior.py bundle-extract ./roadwarrior-assets
python3 roadwarrior.py doctor --components qwen4-cyber
python3 roadwarrior.py verify --components qwen4-cyber --full-hash
```

In the extracted bundle, `core/modelctl.py` defines the service commands. For profiles with a dedicated launcher, inspect its `candidate.json`, `common.py` and runtime manifest. The [support catalog](../catalog/README.md#agents) lists compatible clients. In the [dashboard](../README.md#what-the-dashboard-measures), compare **Loaded** with **Live sessions** to distinguish configured limits from actual usage.
