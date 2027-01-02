# Runtime decision ledger

Apple M5 Max, 128 GiB. Dates are test periods, not release dates. Entries without an explicit year before January 2027 refer to 2026. Each decision applies to the named combination only. See the [changelog](CHANGELOG.md) for release status, [catalog](catalog/README.md) for defaults and [recipes](recipes/README.md) for settings.

**Demoted** = replaced in the named role. **Held** = measured, not selected for that role. **Limited** = useful only within the stated scope. **Skipped** = no valid comparison; not zero throughput. Repeated attempts with the same cause share a row. Revisit when the named constraint changes.

## January 2, 2027 · unreleased selection changes

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Jan 2 | MFLUX 0.24.0 · image API and new media pack installs | Demoted | Replaced by 0.25.0 for new installs. Qwen Image 2.1 Turbo generation peak fell from 30.15 to 21.62 GB and editing from 29.52 to 22.77 GB in a matched 1024² screen. Keep 0.24.0 for rollback and existing verified receipts. |
| Jan 2 | Mistral 5 Nano 1.11.0 and Flash 1.11.1 · Sushi | Limited | Retain as long-window defaults. Sushi 2.0.0 is a separate 16K, two-slot choice on the same weights, not a replacement for the tested long windows. |
| Jan 2 | Cyber oQ4e · oMLX 0.8.9 with MLX-Serve 26.12.4 | Limited | Keep the stable companion by default. `long-dev2` opts into 0.8.10.dev2 on the Parallel endpoint. Development results cover 160K, not the stable build's full-window capability. |
| Jan 2 | MLX.fast `d81696c` · Cyber oQ4e | Held | Upstream HEAD still matched the December trial. No retest or new speed claim. In that trial four short simultaneous replies delivered 171 vs 281 tok/s on cached MLX-Serve 26.12.4. |

## January 1, 2027 · runtime comparisons

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Jan 1 | Cyber oQ4e MTP · oMLX 0.8.10.dev2 / MLX 0.33.0 vs 0.8.9 / 0.32.5 | Limited | Six candidates between seven controls. Paired median four-stream throughput +9.3%, changed 160K prompt wall time −20.6%, cached 170-token sequence wall time −25.1%. Cold first text improved only 4.3%. OMP passed 11/12 vs 13/14; one candidate repair produced correct code but failed the full client check. |
| Jan 1 | Cyber oQ4e MTP · MLX-Serve 26.12.6 vs 26.12.4 | Held | One screen each: same 39.68 s to first text at 160K, changed prompt 0.85 vs 0.17 s, four streams 297 vs 328 output tok/s. Both passed tool replay, image and OMP tasks. |
| Jan 1 | Cyber oQ4e · HorizonKV 0.9.0, refresh 32, vs 0.3.0 and native MLX-LM | Limited | All retrieved seven records at 65,536 and 131,072. At 131,072 the new build took 75.34 s vs 79.04 s and 60.13 s. Peak MLX memory 33.37 vs 33.37 and 37.08 GiB. Text only, no MTP. |
| Jan 1 | Mistral 5 Nano MXFP4 · Sushi 2.0.0 vs 1.11.0 | Limited | 13 alternating launches at 16K, two slots. Paired median two-stream throughput +17.3%, OMP read plus saved repair −21.3% wall time. All 13 passed retrieval, vision, replay and OMP. Not a qualification at 1M or ten slots. |
| Jan 1 | Mistral 5 Flash STQ 2.4 · Sushi 2.0.0 vs 1.11.1, 72 GiB | Limited | Both passed the 16K two-slot screen. Two exact replies took 7.06 vs 8.23 s and OMP repair 32.72 vs 43.67 s. One run per engine. |
| Jan 1 | DeepSeek 1214 STQ 1.75 · Sushi 2.0.0 vs 1.10.0, DSpark, 72 GiB | Held | Two exact replies took 4.08 vs 3.69 s and solo 3.63 vs 2.87 s. Saved OMP repair improved to 14.65 vs 24.36 s. One 16K screen each. |
| Jan 1 | Hy4.1-Flash STQ 2.25 · Sushi 2.0.0, 72 GiB, two slots | Limited | All three sequence replies truncated at 384 tokens. With 1,536 allowed, all completed correctly, including two concurrent requests in 10.16 s. Vision passed. One of two OMP repairs failed. |
| Jan 1 | Muse Glimmer INT4 + DFlash2 · 0.1.0rc8 vs rc6 | Held | Two runs each passed vision, tools, OMP and eight reasoning responses. Reasoning took 55.74 vs 52.48 s total. No evidence to raise the 758,192-token limit. |
| Jan 1 | Glimmer Thinkingless vs Shiftedx stock QAD INT4 `8340fe0` · oMLX 0.8.9 + DFlash2 | Limited | Four high-effort problems in both orders: both 8/8; 2,344 vs 3,555 tokens, 22.64 vs 36.61 s. Both passed images, tools, OMP and retrieval. Small task set, not a general accuracy claim. |
| Jan 1 | Neutrino-2 Mac · Fermion 0.3.46 balanced KV, 32K vs Inkling oQ4e MTP 0.8.4 | Limited | At about 31.6K both retrieved the correct marker; 27.75 vs 12.60 s. Short capped replies reached 115–122 vs 82–85 output tok/s. Both missed one saved OMP repair in two runs. Inkling also lost a concurrent pair to an engine error. Neutrino at 65,536 passed retrieval at 41,865 tokens. |
| Jan 1 | Apple on-device · OMP 19.9.1 helper | Limited | Correct arithmetic. Returned the right category with extra formatting, failing exact output. |
| Jan 1 | MFLUX 0.25.0 vs 0.24.0 · Qwen Image 2.1 Turbo and FLUX.3 Klein | Limited | Eight 1024² outputs, seed 4207. Both edited the same cup while retaining the composition. Qwen generation peak MLX memory 21.62 vs 30.15 GB. FLUX edit time 43.15 vs 43.26 s. No speed conclusion from one seed. |
| Jan 1 | Qwen-Image-3.5 | Skipped | No official local checkpoint found. Hosted requests were outside the authorized test. |
| Jan 1 | Ideogram 4.6 Dev · MFLUX 0.25.0 | Skipped | Gated weights returned HTTP 401. Requires license acceptance and authorized Hugging Face access. |
| Jan 1 | Freefall 0.6.0 vs 0.3.2 | Limited | Both returned nine matching MCP tool names and input schemas. No desktop capture, model traffic or input tested. |
| Jan 1 | SmolVM 1.47.3 vs 1.45.5 | Limited | Both ran a disposable guest with the same rootfs and no network, then reported no machines. No performance or broader isolation claim. |

## Qwen4 and long-context engines

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 27 | Cyber oQ4e · MLX-Serve 26.12.4 · 96-token repair budget | Limited | Both reasoning-on attempts hit the cap before visible output. Disabling thinking returned the exact Python statement twice. Do not compare truncated replies with completed edits. |
| Dec 27 | [MLX.fast `d81696c`](https://github.com/Layr-Labs/mlxfast-qwen4-35b-a3b-engine/tree/d81696c17187e632e53166d27ad1754145d198bb) · pinned stock oQ4e `1818a05` | Held | Public 512+128 capture passed: 353.0 vs 128.5 decode tok/s on [serial `13ef41d`](https://github.com/Layr-Labs/mlxfast-qwen4-35b-a3b-engine/tree/13ef41dc4adf0d62b616a93e603e659f041dfe7b). Separate raw-worker trial: 164 vs 9 s to ready, 98.7 vs 33.3 GiB peak allocation. First prefill added 81 s. Local runs, not an official score. |
| Dec 27 | MLX.fast `d81696c` · Cyber oQ4e `aa3650d` · MTP depth 3 | Held | Including prompt handling, 121 vs 176 tok/s on a 256-token code reply; 171 vs 281 tok/s on four simultaneous 128-token replies. Swift worker vs cached MLX-Serve 26.12.4, not a kernel comparison. Memory pressure reached warning. No prefix reuse or vision in this worker. |
| Dec 27 | MLX.fast · stock and Cyber checkpoint substitution | Skipped | Three stock shards and five Cyber shards differ from the pinned pack. Use the exact reference revision for the public token oracle. Compare Cyber against its own serial output. |
| Dec 27 | MLX.fast · short launch deadlines | Skipped | 150 s worker handshake and 300 s driver deadlines expired during cold preparation. Both succeeded with longer deadlines. Do not count as inference failures. |
| Dec 27 | [HorizonKV 0.3.0](https://github.com/ashhart/HKV/tree/c4f6dca86d3561062c38acea929e9e09b0f889af) · Cyber oQ4e · refresh every 32 tokens | Limited | At 1,040,384 input, attention KV fell from 24.81 GiB to 51.73 MiB plus 10.63 GiB on SSD. Decode rose from 35.9 to 73.3 tok/s, but cold wall time rose from 1,643 to 1,967 s versus plain MLX-LM. All seven markers matched; greedy code was not token-identical. |
| Dec 27 | HorizonKV 0.3.0 · Cyber · refresh every token | Held | 16K code decode fell to 21.1 tok/s versus 55.7 plain. The faster 32-token refresh result is not an equal-cadence comparison. |
| Dec 27 | HorizonKV as a Cyber server replacement | Held | Tested MLX-LM port omits MTP and vision. Four queued requests delivered 69.6 tok/s versus 275.6 on concurrent MLX-Serve. This compares serving configurations, not the cache alone. |
| Dec 27 | HorizonKV with MLX.fast | Skipped | The tested Swift worker accepts paged KV. The Python attachment modifies MLX-LM attention modules; the worker exposes no compatible hook. |
| Dec 25 | Cyber oQ4e · oMLX 0.8.9 as the interactive default | Limited | Keep for parallel work. One OMP report took 4.37 vs 2.59 s on MLX-Serve 26.12.4. A changed near-1M prompt took 280.07 vs 3.52 s despite identical 28 GB cache budgets. Both returned the correct values. |
| Dec 25 | Cyber · initial full-window comparison | Skipped | An idle Glimmer process retained about 19 GiB. Discarded the timings and repeated both arms in isolation. |
| Dec 25 | Cyber · first OMP report rubric | Skipped | Filtering before or after deduplication changed the answer. Only 2/15 and 0/15 reports passed. Explicit operation order yielded 15/15 on each engine; only clarified runs entered the timing comparison. |
| Dec 24 | Stock oQ4e · oMLX 0.8.9 instead of MLX-Serve 26.12.4 for solo work | Limited | At 32K with cache off, solo code and solo edits regressed 13.8% and 8.9%. Four-stream tests favored oMLX. |
| Dec 24 | Stock oQ4e · oMLX 0.8.5 | Demoted | On the 32K oMLX route, 0.8.9 improved four-stream exact edits by 52.8% and fresh code by 19.4% in 13 alternating launches. Rollback retained. |
| Dec 24 | Stock oQ4e · DFlash2 on oMLX 0.8.8 / 0.8.9 | Held | External draft did not consistently beat native MTP. Four fresh code batches on 0.8.9: 308–332 vs 309–336 tok/s. No separate drafter required for MTP. |
| Dec 24 | MLX-Serve 26.12.6 · stock and Cyber oQ4e | Held | Three short 128-token responses per arm: stock 168.1 → 169.6, Cyber 151.7 → 158.6 output tok/s including prefill. Both gains below 5% vs 26.12.4. |
| Dec 24 | Cyber GGUF LoRA + MTP · llama.cpp b13678 | Held | 100.55 → 103.12 output tok/s vs b13077 on the 128-token screen. An Inkling gain on this build did not transfer. |
| Dec 16 | Stock Q4_K_M · llama.cpp b13358 | Held | Short/notes wall times 1.23/1.76 vs 1.26/1.78 s on b13077. Two samples per shape with background transfers; no controlled upgrade result. |
| Dec 16 | Stock oQ4e · oMLX 0.8.6rc2 DFlash2 | Held | Short reply 1.59 s vs 0.69 s with native MTP. Notes improved, but the first pre-attachment run was invalid and the remaining screen was not interleaved. |
| Dec 11 | Stock oQ4e · MLX-Serve 26.12.2 | Held | At 394 input, 226.45 vs 241.83 tok/s on oMLX 0.8.5. At 2,494 input, decode improved but first token slipped from 0.415 to 0.519 s. Not a verdict on 26.12.4. |

## Qwen3.6, Qwen3.8 and Bolt

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 16 | Qwen3.6 4-bit MTP · MLX-Serve 26.12.4 | Held | Short 96-token wall time 0.82 vs 0.48 s on 26.10.1. Notes and tools differed by 0.02 s or less. |
| Dec 12 | Qwen3 8B · isolated 8K trial | Limited | Exhausted the patch output budget. Not a managed coding qualification. |
| Nov | Qwen3.6 · Paddock 0.1.21, patched Metal | Limited | Native replay 103.06 vs historical 229.94 tok/s; 3.12 vs 1.26 s wall. Text-only 32K alternative, not a matched replacement. |
| Nov | Qwen3.6 · MLX-Serve 26.11.3 | Held | Medium/long decode 142.64/127.76 vs 161.51/134.31 tok/s on 26.10.1. First fragment slower at all three lengths. |
| Nov 11 | Qwen3.6 · MLX-Serve 26.11.2 | Held | Short decode improved; medium/long fell to 180.34/149.40 from 194.46/163.05 tok/s. Typed fixtures fell from 8/12 to 6/12. |
| Oct 31 | Qwen3.6 · MLX-Serve 26.10.3 | Held | Medium/long decode regressed vs 26.10.1; exact typed cases fell from 16/24 to 12/24. |
| Nov | Qwen3.8 Fast · MLX-Serve 26.10.3 | Demoted | 26.11.3 improved wall time at 384, 2,848 and 22,560 input tokens. Plugins and LM-head MXFP8 also changed. Does not apply to Stock or FP4. |
| Nov 11 | Qwen3.8 Fast and FP4 Local · larger MLX trials | Skipped | Native checks required 77.1 and 78.7 GB with about 71 GB available. No throughput measured. |
| Nov 11 | Nemotron Bolt · oMLX 0.7.4.dev1 | Held | Long decode 40.88 vs 49.52 tok/s on 0.7.2. Prefill gain below 5%. |
| Oct 31 | Qwen3.8 Sushi STQ 2.75 bpw + DFlash2 | Limited | 75.52–88.86 output tok/s on a different quantization. Not an unchanged-weight runtime upgrade. |
| Oct 31 | Qwen3.8 Fast and Stock · MLX-Serve 26.8.11 | Demoted | On unchanged packs 26.10.3 improved decode by 24.8–29.5% and 17.2–23.7%, respectively. |
| Oct 31 | Qwen3.8 oQ4e · oMLX 0.7.0 / MLX 0.32.2 | Demoted | 0.7.2 / MLX 0.32.4 improved serial decode by 25.5–35.1%. MTP was off; not a kernel-only comparison. |
| Oct 31 | Qwen3.8 oQ4e · balanced 252K retrieval | Skipped | Native guard refused this configuration. Balanced passed 128,212; the 252,292 result required a different memory policy. |
| Oct 5 | Qwen3.8 Stock · MLX-Serve 26.10.1 | Held | 20/24 typed cases; all four array-literal repeats failed. Fast passed 24/24 on the same runtime. |
| Oct 3 | Qwen3.8 Fast / Stock and main oQ4e · initial refresh | Skipped | Fast and Stock needed ~77 GB with ~59 GB available. Main oQ4e opened a listener but refused first inference with HTTP 507. Later runs had different headroom. |

## Ling 3.3 Flash

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 27 | [Stock Ling IQ1_M · 139.07 GB](https://huggingface.co/Xylolabs/Ling-3.3-flash-GGUF/tree/7cdfab310d138f822c227ba26a4291c2b0dfb7de) · [Xylolabs llama.cpp `d26bab5`](https://github.com/XylolabsInc/llama.cpp/commit/d26bab57f38d5c9d00ffcee2dd458998dc1e91d6) · Metal | Limited | `--load-mode mmap --cpu-moe --no-repack` at 4K worked. Both runs passed 6/6. The 141-token sequence decoded at 3.94–5.46 tok/s; six requests took 146–185 s excluding load. Other downloads were active. |
| Dec 27 | Stock Ling 3.3 Flash IQ1_M · Xylolabs `d26bab5` · zero GPU layers | Held | 6/6 correct, 232.50 s total vs 185.10 and 146.15 s on adjacent Metal runs with CPU experts. Same four shards and prompts. |
| Dec 27 | [Ling 3.3 Flash · modified JANGT1.5](https://huggingface.co/dealignai/Ling-3.3-flash-UNCENSORED-JANGT1.5/tree/007b43c0f9ce6440ad622a32c25a2dc370a6586b) · [vMLX `ad3fa22`](https://github.com/osaurus-ai/vmlx-swift/pull/911) | Limited | Arithmetic and Python repair matched twice each. Peak sampled process footprint reached 99.7 GiB. Memory pressure stopped the longer generation test and a retry with all guests stopped. No sustained decode or DSpark result. |
| Dec 27 | [Strata 0.2.44 · Xylolabs Ling build](https://huggingface.co/Xylolabs/Ling-3.3-flash-Strata/tree/58e55e5c459c7bc474666671959ad642f2ea4a0f) | Skipped | The published runner targets Linux x86-64 and NVIDIA CUDA 13. The macOS Strata engine for NemoChonk is not this build. |
| Dec 27 | Ling 3.3 Flash · oMLX 0.8.9 | Skipped | Support for `bailing_moe_v3_vl` was still under review in [oMLX #7096](https://github.com/jundot/omlx/pull/7096). The installed version predates it. |

## DeepSeek, GLM and Apex

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 27 | [Atomic Chat GLM-5.4 IQ1_M · 185 GB](https://huggingface.co/AtomicChat/GLM-5.4-Uncensored-GSQ-RCO-GGUF/tree/b04203c9b2245db6932e1792c597ae6b2e25a4b6) · llama.cpp b13729 · 60/79 layers on Metal | Limited | `--load-mode mmap --cpu-moe --no-repack -ngl 60 -ub 64` at 4K, low effort. 12.16 GiB Metal buffers plus 161.32 GiB host buffers, mostly file-backed. Correct arithmetic and repair took 40.98 and 66.34 s. A 16 GB GPU budget is not a 16 GB system requirement. |
| Dec 27 | Atomic Chat GLM-5.4 IQ1_M · llama.cpp b13729 · 79/79 layers on Metal, CPU experts | Held | At 4K and `-ub 128`, Metal used 16.73 GiB including KV and compute. `--reasoning off` still produced reasoning. Arithmetic and repair took 51.28 and 146.26 s. The next reply exceeded 180 s; retrieval was not reached. |
| Dec 27 | [CyberSeek 2 · DeepSeek 1214](https://www.lyber.ai/blog/introducing-cyberseek/) | Skipped | Hosted only. The publisher keeps the checkpoint private. A local run of base DeepSeek would not test the edited weights. |
| Dec 24 | DeepSeek 1214 STQ 1.75 · Sushi 1.11.2 | Limited | Short code improved 10.6% over 1.10.0. Long retrieval and paired-model operation were not requalified. |
| Dec | DeepSeek 1214 Q2 · DS4 `812770d` + DSpark | Held | Draft added 8.10 GiB to the 1M plan. Short decode 17.24 vs 18.31 tok/s target-only. Both 24 and 32 GiB draft trials hit the swap-growth stop. |
| Dec | DeepSeek 1214 Q2 · 40 GiB expert cache | Held | Retrieval hit the 512 MiB swap-growth stop. Retained 32 GiB with the 1M allocation. |
| Dec | DeepSeek 1214 Q2 · disk KV snapshots by default | Limited | Follow-up improved from 49.15 to 16.13 s, but the initial request cost more and snapshots persist prompt text. Opt-in only. |
| Dec | DeepSeek 1214 Cyber post-train · Sushi 1.9.3 | Held | Stock and modified checkpoints scored 2/3 on the same capped tasks and decoded at 7.05 and 7.03 tok/s. No demonstrated advantage. |
| Dec 16 | DeepSeek 1017 STQ · Sushi 1.9.3 | Held | Warm requests improved, but launch to first answer rose from 24.64 to 109.92 s vs R5. Process RSS rose from 48.6 to 54.1 GiB. |
| Dec 12 | DeepSeek base-only llama.cpp trial | Limited | Available companion was not the pinned DS4 sidecar. Cannot attribute base-only results to managed DSpark. |
| Dec 2 | DeepSeek 1017 STQ · Sushi 1.9.0-dev2 | Skipped | Offline memory plan reported MTP disabled and zero draft weights with MTP requested. No live load. |
| Dec 2 | DeepSeek 1017 STQ · Sushi 1.8.1 | Skipped | Initial plan provided 101 vs 118 expert slots per layer. At 118 slots RSS exceeded R5 by 6.28 GiB, above the 2 GiB comparability limit. Stopped after arithmetic. |
| Nov | DeepSeek 1017 STQ · Sushi 1.7.3 | Limited | Warm decode gain fell from 12.3% to 2.9% across launches. First cold answer took 112.76 vs 18.90 s on R5. |
| Nov 11 | DeepSeek 1017 STQ · Sushi 1.6 | Held | Short decode 18.33 vs 21.07 tok/s on R5. Medium and long gains did not reach 5% on repeat. |
| Nov 11 | DeepSeek 1017 R5 · 64 GiB residency | Held | Extra 8 GiB did not consistently improve whole turns. Short decode fell from 21.07 to 17.42 tok/s. |
| Oct | DeepSeek 4.1 pre-1017 Q2 + FP8 Engram · ArgoDrive `4f7b140` | Limited | 32 GiB cache improved decode over 8 GiB, but only 32/36 typed API cases passed. Not evidence about 1017 or 1214. |
| Oct | DeepSeek 0731 · DS4 SSD + external DSpark | Skipped | Runtime disallowed that pairing. The resident target-plus-draft comparison lacked RAM headroom. |
| Sep–Oct | DeepSeek Vision Basic128 · optional DSpark | Held | No qualified speed advantage. Repeated identical-image requests showed severe slowdown in a contaminated run. A later short vision smoke did not qualify repeated use. |
| Sep | DeepSeek 0731 Stock Quality128 and Vision Stock IQ2_S | Skipped | Initial comparison verified artifact identity only. No live Metal, API, client or context result for these exact packs. |
| Sep | DeepSeek V4 Flash · isolated mixed MLX | Held | Faster decode did not offset first-fragment and prefill penalties as input grew. |
| Dec 16 | GLM-5.3 Flash SSD48 · Sushi 1.9.3 | Held | Launch to answer 13.73 vs 11.20 s on 1.7.0. Both missed the exact slice response. |
| Dec 12 | GLM-5.3 Flash · fully resident Sushi | Limited | Faster than SSD48 but about 89 GiB RSS. Same exact-answer miss; SSD48 retained as portable default. |
| Nov | GLM-5.3 Flash SSD48 · Sushi 1.7.3 | Held | 10.43 vs 10.44 tok/s on 1.7.0. Slightly slower wall time and rejected legacy thinking flags. |
| Oct | GLM Flash · Sushi with DFlash | Held | Tool and parser failures remained after the throughput improvement. |
| Oct | GLM Q2 · DS4 PR1174 and schema revisions | Held | Initial parser returned numeric arguments as strings. Final schema-v2 still failed four Chat/Responses array cases, 32/36 overall. |
| Oct | GLM Q2 · DS4 `767e517` comparison | Skipped | Planner estimated 27.27 GiB; native requirement was 98.77 GiB with 77.83 GiB available. Excluded from speed ratios. |
| Oct 3 | GLM · bounded DS4 SSD fallback | Held | ~0.05–0.06 output tok/s. Stopped before reasoning and vision. Not a resident-kernel result. |
| Sep | GLM-5.3 Flash · full hybrid 2-bit oMLX | Skipped | 108.87 GB estimated with vision, HTTP 507 before allocation. oMLX 0.6.4 also lacked native MTP for `glm5_next`. |
| Sep | GLM Flash REAP50 mixed 4/8-bit | Skipped | Removes half the routed experts. Not an equivalent runtime comparison. |
| Sep | GLM-5.3 and Flash · modified NVFP4 packs | Skipped | ~465 GB and ~195 GB, respectively, targeting NVIDIA Hopper paths. Neither was a resident Metal or DS4 Q2 substitute. |
| Oct | Apex Flash 1 stock mixed Q2 | Limited | 32/36 typed API cases. Array errors, incorrect reasoning answer and no executable final code in the 4,096-token retry. |
| Oct | Apex Flash 1 modified mixed Q2 | Limited | 34/36 typed cases. Two Responses array failures and inconsistent client delivery despite 12/12 coding checks. |

## Muse Glimmer, Mistral and Dory

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 27 | Mistral 5 Nano · [Strata 0.2.42](https://github.com/Niko1221/Strata/releases/tag/v0.2.42) Metal 0.1.94 · GSQ-RCO IQ3_S + DMTP5 | Held | Six exact replies in 5.55 s vs 4.04 s with Sushi 1.11.0 MXFP4. Retrieval at 63.6K took 43.45 vs 30.41 s; both correct. Timings exclude model load. Different packs and transports. |
| Dec 27 | Mistral 5 Nano · Strata 0.2.42 Metal · GSQ-RCO IQ3_S without DMTP5 | Held | Six replies in 9.80 and 9.59 s without drafting vs 5.55 s with it. Identical generated token IDs. DMTP5 accepted 415 of 458 drafts. |
| Dec 24 | Glimmer INT4 · Muse Inference 0.1.0rc7 | Held | Short 128-token screen: 48.03 vs 48.08 output tok/s on rc6. No clear batch improvement; one patch request took 6.36 vs 0.80 s. |
| Dec 24 | Glimmer MLX 4-bit + DFlash2 · oMLX 0.8.8 | Demoted | Short screen 43.56 vs 57.72 output tok/s on 0.8.9. Only 0.8.9 advanced to the paired comparison. |
| Dec 24 | Glimmer MLX 4-bit + DFlash2 · oMLX 0.8.9 as sole route | Limited | Four-stream code improved 23.8% over INT4 rc6, but OMP Read took 10.03 vs 3.96 s and saved repair 16.42 vs 6.34 s. Different exports. Keep both. |
| Dec 20 | Glimmer INT4 · fresh 1,040,384-token input | Limited | No first token within 60 minutes. The staged pass reused 917,177 tokens. Fresh limit validated at 750,000 input, not 1M. |
| Dec 19 | Glimmer GGUF · llama.cpp b13468 / b13489 | Held | b13468 did not recognize the projector. b13489 worked, but OMP Read/repair took 8.84/15.65 vs 5.37/9.36 s on INT4 rc6. Different exports. |
| Dec 24 | Mistral 5 Nano and stock Flash · Sushi 1.11.2 | Limited | Paired short-code gains of 8.9% and 7.2% over 1.11.0 and 1.11.1. Long retrieval and paired-model use were not requalified. |
| Dec 20 | Mistral 5 Flash stock STQ 2.4 · Sushi 1.11.1 | Limited | Passed 750,000 input. The fresh 1,040,384-token request exceeded the one-hour budget. |
| Dec 20 | Mistral 5 Flash modified v7 MXFP4 · Sushi 1.11.1 | Limited | 524K took 52m43s vs 27m43s on stock STQ. Stopped at the next timeout. Format and cache layout differ; not an isolated effect of the edit. |
| Dec 20 | Mistral 5 Flash Q2_K · DwarfStar `dd23541` | Limited | 262,144 passed. At 524,288, prefill took 54m56s and the reply missed the one-hour deadline. Client limit 270,336 including output. |
| Dec 24 | Dory 2.0 4B BF16 · two loops as Qwen3.6 replacement | Limited | Smaller weights, not faster on the four arithmetic tasks. A separate audit exhausted 3,584 output tokens. One slot; full 16K retrieval unqualified. |

## Inkling and other compact models

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 27 | [Gemma 4 E2B](https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/tree/c6a1202a829ddd234650c1adaebfa7215c935c8b) · LiteRT-LM 0.22.0.dev20261220 · Core AI INT4 vs Metal mixed QAT | Limited | 13 alternating launches, MTP off. At 4,085 input, ANE vs GPU: 7,021 vs 7,597 prefill and 54.6 vs 110.6 decode tok/s. All 16K summaries preserved three facts; 3.81 vs 2.59 s. ANE dispatch verified. Different quantizations, not a chip-only comparison. |
| Dec 24 | Inkling IQ4_NL · llama.cpp b13171 | Demoted | b13678 improved paired short-code throughput by 6.0% on the same weights and projector. b13171 remains selectable. |
| Dec 24 | Inkling oQ4e MTP · oMLX 0.8.9 | Held | 84.65 vs 82.93 output tok/s on 0.8.4 in a three-request screen. Below the 5% threshold. |
| Dec 16 | Inkling IQ4_NL · llama.cpp b13358 | Held | Short reply 2.15 vs 2.16 s on b13171. Launch to first answer rose from 5.35 to 7.94 s. |
| Dec 16 | Inkling oQ4e MTP · oMLX 0.8.5 | Held | Short/notes 1.31/1.55 vs 1.25/1.46 s on 0.8.4. No latency gain. |
| Dec 16 | Inkling oQ4e · oMLX 0.8.6rc2 MTP or DFlash2 | Held | MTP improved the short probe but notes/tools took 1.90/1.92 vs 1.46/1.31 s on 0.8.4. DFlash2 took 2.31/2.10 s. |
| Nov | Inkling oQ4e MTP · oMLX 0.8.3 | Demoted | 0.8.4 cut 128-token counting time at short input from 1.93 to 1.43 s and at 16K from 13.42 to 8.58 s. The 4K case regressed from 5.64 to 5.88 s. |
| Nov | Inkling oQ4e MTP · oMLX 0.8.2 | Demoted | 0.8.3 cut two-run mean warm counting time from 2.28 to 1.87 s. Long-input parity was not established in this screen. |
| Nov | Inkling oQ4e · oMLX 0.8.2 MTP for long prompts | Limited | At 32,807 input, serial decode led 27.23 vs 23.20 tok/s. Short gains did not transfer to longer prompts. |
| Nov | Inkling stock MLX-LM PR 2086 and Atomic GGUF LoRA | Limited | Both exhausted the repository review budget. Short API passes did not demonstrate end-to-end review completion. |
| Nov | Inkling IQ4_NL · llama.cpp b12600 as a speed upgrade over Atomic Q4_K | Held | Matched counting trials clustered around 3.2–3.5 s on both. The projector adds vision, not a measured speed advantage. |
| Nov | TML-d24 Varloop IQ4_NL · one to three passes | Held | No structured tool calls through the tested native route. Two and three passes did complete the separate repair and review. |

## TensorFold on Metal

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Nov | 1.3.3 · Cyber-Frost SSD22 | Held | 17.33 vs 67.91 tok/s on resident oMLX 0.7.2. Both passed four JSON checks. Different residency strategies. |
| Nov 11 | 1.2.6 · Cyber-Frost resident and SSD48 | Skipped | Host headroom checks refused both. SSD22 loaded but reached only 19.73 tok/s median. |
| Nov 11 | 1.2.6 · Qwen3.6 | Skipped | Native loader reported `UnqualifiedQwenShape` before load. |
| Oct 31 | 1.2.0 · Qwen3.8 oQ4e | Held | No speed advantage over the oMLX 0.7.2 screen. Serial bounded answers 6/7; adaptive drafting lacked separate quality checks. |
| Oct 31 | 1.2.0 · Qwen3.8 Fast / Stock | Skipped | Fast failed native loading on unquantized BF16 `block_inject_weight` after PLE conversion. Stock had the same incompatible layout; not run. |
| Oct 31 | 1.2.0 · Qwen3.6 MoE and Flint INT4 | Skipped | Required model families were not registered on this Metal backend. |
| Oct 31 | 1.2.0 · GLM Q2, both Apex mixed Q2, DeepSeek text/vision GGUF and DS4.1 Q2 | Skipped | Unsupported GGUF layouts; the DeepSeek model family was also unavailable. Sidecars do not supply a decoder. |
| Oct 31 | 1.2.0 · Qwen STQ 2.75 and GLM Sushi 2.4 | Skipped | Routed STQ/EXL3 tensors do not match the affine loader. |

## Agent integrations

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 27 | Gemma 4 E2B · LiteRT-LM Core AI INT4 as a helper for Qwen4 Cyber MLX-Serve 26.12.4 | Limited | With simultaneous 4K classification, both tasks finished in 0.687 s vs 1.382 s on Qwen alone doing both. Main task: 0.527 s vs 0.521 s without a helper. All seven trials per setup passed. Direct requests, not an OMP preset test. |
| Dec 27 | [Freefall 0.3.2](https://github.com/walidboulanouar/freefall/tree/23c2f77a6c980ef8a0a006e224c8325723bce5bb) · OMP stdio MCP | Limited | OMP discovered nine tools. The OpenAI-compatible provider identified 2/2 generated frames through Qwen4 Cyber. No desktop capture, speech or live input tested. Keep desktop access opt-in. |
| Dec 27 | [wasmkernel-sandbox 0.1.1](https://github.com/Aditya1404Sal/wasmkernel/tree/v0.1.1) · offline Linux guest | Limited | Forked writes stayed separate and saved state reopened. The default guest user could not write to `/root`; use a writable guest directory. Not a test of native ARM64 toolchains. |

## Media and measurement exclusions

| Test | Candidate | Decision | Technical reason |
|---|---|---|---|
| Dec 27 | Xylolabs Ling llama.cpp `d26bab5` · legacy `--mmap` option | Skipped | The launcher rejected the flag before loading. This build and upstream b13729 accept `--load-mode mmap`. |
| Dec 25 | 256-token reasoning-on throughput as visible answer speed | Skipped | 85/108 requests generated no visible answer before the cap. Valid generated-token timings, not visible text throughput. |
| Dec 25 | Qwen3.6 · 2,048-token bilingual accuracy budget | Limited | 9/16 answers truncated. Do not treat those nine as verified semantic errors. |
| Dec 12 | Incomplete checkpoint sets | Skipped | Missing pinned files for DeepSeek 0731, both Vision routes, DeepSeek Stock, Qwen main/Stock/Sushi, GLM DS4, DS4.1 and both Apex variants. No inferred speeds. |
| Nov | Image runtime patch | Held | 40.015 vs 38.319 s/image. No generation-time improvement on this host. |
| Oct 30 | Klein 9B · MFLUX 0.24.0 row-strip VAE | Held | Stock/modified encoder 9.012/7.671 vs 7.124/6.911 s with full-image VAE. One image per profile. |
| Oct 30 | Z-Image Turbo BF16 · MFLUX 0.20.0 | Demoted | Generation 18.729 vs 11.783 s/image on 0.24.0 at 1024², nine steps. Environment and VAE defaults changed. Not pixel-equivalent. |
| Sep–Oct | Z-Image Turbo · instruction-preserving edits | Limited | Image ingestion succeeded, but restyling and requested attribute changes were inconsistent. Lower preservation changed identity. |
