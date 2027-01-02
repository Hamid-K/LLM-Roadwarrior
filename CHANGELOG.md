# Changelog

## Unreleased · January 2027

These changes are in the local build, **not in the published installer yet**. The download and release checksum have not changed. See the [decision ledger](DECISIONS.md) for the controls, failed checks and retained versions.

### New choices

- **Qwen4 Cyber:** `long-dev2` keeps MLX-Serve 26.12.4 on the Long endpoint and uses an isolated oMLX 0.8.10.dev2 / MLX 0.33.0 for Parallel. `oq4e-mtp-0810dev2` runs dev2 on its own. On the same Cyber weights, four-stream throughput rose 9.3% and the changed-prefix response at 160K took 20.6% less time. One OMP task missed the full check. The stable 0.8.9 companion remains the default with `oq4e-mtp-mlxserve-26.12.4`.
- **Mistral 5:** optional Sushi 2.0.0 for the existing stock Nano (`mxfp4-mtp-200`) and Flash (`stq24-mtp-200`) packs. Two slots, 16,384 tokens, vision and MTP. Nano delivered 17.3% more two-stream throughput and completed the OMP read-and-repair workload 21.3% sooner. Flash completed two replies in 7.06 vs 8.23 seconds in one comparison. Use `mxfp4-mtp` or `stq24-mtp` for the established long windows.
- **Glimmer Thinkingless:** separate `muse-thinkingless` model with QAD INT4, BF16 vision and DFlash2. On four reasoning problems repeated in reverse model order, both models scored 8/8. Thinkingless used 2,344 vs 3,555 output tokens and took 22.64 vs 36.61 seconds. This is a small comparison, not a general accuracy claim.
- **Neutrino-2:** standalone `neutrino-2` text helper with balanced KV and v4 draft. Faster short responses than Inkling MTP, slower at 31.6K, and one missed saved repair. Does not replace the Inkling Duo helper. Check the [Fermion Community License](https://huggingface.co/FermionResearch/Neutrino-2/blob/main/LICENSE.md) before use.
- **OMP:** setup, wiring and preset installation add missing [swarm, boost and teamwork commands](https://gist.github.com/Hamid-K/61b75e0f40eac11378160ffc6ed1e981) offline. Existing prompts and the active model are preserved.

### Changed, demoted and held

- **MFLUX 0.25.0** becomes the image API and new pack installation default. Qwen Image 2.1 Turbo generation peaked at 21.62 vs 30.15 GB of MLX memory on the tested 1024² still. **0.24.0 moves to rollback**; old pack receipts continue to use their verified engine until reinstalled.
- The full-window Mistral 1.x profiles and stable Cyber companion are **not demoted**. The faster trials did not establish equivalent long-window or paired-model behavior.
- **Held:** MLX-Serve 26.12.6, Sushi 2.0.0 for DeepSeek 1214, Muse Inference rc8 and Hy4.1-Flash. HorizonKV 0.9.0 reduced peak memory, but was slower end to end than native MLX-LM at 131K.
- No local Qwen-Image-3.5 checkpoint was found. Ideogram 4.6 requires licensed access. Neither is included.

Measurements are from one 128 GiB M5 Max. Cyber and Nano percentages are medians relative to the better adjacent control across six candidate and seven control launches. Other results are narrower screens.
