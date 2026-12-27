<p align="center">
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/"><img src="docs/mark.svg" width="64" height="64" alt="LLM RoadWarrior logo"></a>
</p>

<h1 align="center">LLM RoadWarrior</h1>

<p align="center">
  <strong>Run local LLMs on your Mac.</strong><br>
  Apple Silicon · Python 3.9+ · One Python file
</p>

<p align="center">
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/"><img src="docs/media/neural-core.webp" width="520" alt="A brain above a processor, connected by robotic arms."></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/Hamid-K/LLM-Roadwarrior/main/roadwarrior.py"><strong>Download</strong></a> ·
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/"><strong>Website</strong></a> ·
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/omp-profiles.html"><strong>OMP profiles</strong></a>
</p>

RoadWarrior installs model weights and runtimes on Apple Silicon. Use its web dashboard to load models, watch requests and generate images or video. The CLI handles installation, scripting and maintenance.

[Web dashboard](#web-dashboard) · [CLI](#command-line-cli) · [Connect a client](#connect-a-client) · [Models and benchmarks](#models-and-benchmarks) · [Maintenance](#maintenance)

## Web dashboard

### Install and open

Use an Apple Silicon Mac with Python 3.9 or newer. Starter MLX profiles require macOS 15+; some other runtimes need a newer release. Check the [catalog](catalog/README.md) for model-specific requirements.

1. [Download roadwarrior.py](https://raw.githubusercontent.com/Hamid-K/LLM-Roadwarrior/main/roadwarrior.py).
2. In the directory where you saved it, run the setup wizard:

   ```sh
   python3 roadwarrior.py
   ```

   Choose **1 — Guided setup**. Review the model, download size and RAM requirements before confirming. The starter uses stock Qwen3.6 at 32–96 GiB and refusal-reduced Qwen4 Cyber at 128 GiB or more. You can choose other models instead.

3. Open the dashboard:

   ```sh
   python3 roadwarrior.py monitor open
   ```

The dashboard runs at [127.0.0.1:18799](http://127.0.0.1:18799/). Setup installs the files but does not load a model or change your selected OMP model. A new model library defaults to `~/models`.

### Load and switch models

- Select **Ready**, choose a model, then **Load**.
- **Low RAM** is a warning. You can still load or switch models. macOS may swap, and the runtime can refuse an allocation. Your selected RAM profile still applies.
- Use **★ Starred** for recommended recipes. Qwen4 Cyber offers **MLX · Long** for long chats and **oMLX · Parallel** for concurrent edits. A star does not mean the model is installed or fits in currently available RAM.
- Select another model to inspect it without unloading the current one. **Switch** stops the current model before loading the replacement.
- Use **Unload** to free memory. Closing the browser leaves inference running; `monitor stop` stops only the dashboard.

![Comparing ready models while Qwen4 Cyber continues serving requests](docs/media/compare-models.gif)

### What the dashboard measures

| Panel | What it shows |
|---|---|
| **Loaded** | The running model, context budget, cache settings and request limits. |
| **Live sessions** | Requests in flight, token counts, reused context and generation rates. Queued requests and cached prefixes are separate. |
| **Performance** | Combined output speed, active prompt processing, generated tokens in flight, request time and prefix-cache hit rate. Expand a graph for individual readings. |
| **More host metrics** | CPU and GPU temperatures, disk I/O, swap and available memory. Expand either temperature graph to compare both sensors. |
| **Recent requests** | Completed requests, separate from active work. |
| **Share stats** | A previewable snapshot without prompts, replies, credentials, paths or client identifiers. |

**Cache hit rate** counts prefix hits divided by lookups since server start, not the percentage of prompt tokens reused. Runtimes without live token counters show per-request measurements where available. CPU, GPU and memory graphs cover the whole Mac. GPU and system RAM overlap; do not add them. See [runtime limits](catalog/README.md#runtimes) before running parallel workloads.

### Media Studio

Open **Media Studio** from the dashboard to create or edit images, upscale a result, or generate video. Install the optional model packs using the [media recipes](recipes/README.md#image-and-video).

[![Media Studio with a reference image, editing controls and a before/after comparison](docs/media/media-studio.png)](docs/media/media-studio.png)

Compare edits with the slider, restore settings from a gallery result, or download the original PNG or MP4. The queue holds up to eight waiting jobs and runs one at a time. Studio asks before unloading a managed chat model. Closing the browser does not cancel the queue; wait for it to drain before stopping or upgrading the dashboard.

## Command line (CLI)

The CLI works without the dashboard. Use `python3 roadwarrior.py COMMAND`; the table below shows what follows the script name.

| Task | Command |
|---|---|
| List models and service states | `models` |
| Show the active model and API address | `current` |
| Load an installed model | `start qwen36` |
| Stop the current model and load another | `switch qwen4-cyber` |
| Follow a model's log | `logs qwen36 -n 50 --follow` |
| Unload a model / all managed models | `stop qwen36` / `stop all` |
| Open / stop the dashboard | `monitor open` / `monitor stop` |

Replace model names with keys from `models`. `start` refuses to displace another running model. **Ctrl-C** leaves a followed log without stopping inference.

### Install from the CLI

For a Mac with at least 64 GiB of unified memory:

```sh
python3 roadwarrior.py plan --profile 64
python3 roadwarrior.py install --profile 64
```

Omit `--profile` to let the installer select a RAM tier. Use `--components` and `--variants` instead when following an [exact model recipe](recipes/README.md); do not combine `--components` with `--profile`.

To use a different model library, put `--root` before the command and use the same path for later commands:

```sh
python3 roadwarrior.py --root "$HOME/LocalAI/models" monitor open
```

### Optional SmolVM sandboxes

Choose **15. SmolVM sandboxes** in the terminal wizard or use the commands below. Build an Ubuntu 24.04 ARM64 guest on your Mac from [source recipes](sandboxes/). RoadWarrior publishes [verification results](sandboxes/verification.json), **not VM images**. Models and OMP can stay on the host. This option does not redirect agent commands automatically.

| Profile | Default network | Included |
|---|---|---|
| `dev` | Offline | OMP, Neovim with 13 grammars, C/C++, Go, Rust, Python, Node and Bun |
| `research` | Offline | Full `dev` stack plus the `omp-vuln-research` reverse-engineering, static-analysis, fuzzing and networking tools below |
| `internet` | Public only | Playwright and headless Chromium with browser sandboxing and private-network blocking |

Use Apple Silicon macOS and an authenticated GitHub CLI (`gh auth status`). `setup` installs a checksum-verified SmolVM 1.45.5 under `~/SmolVM/roadwarrior/`, without replacing a system install. Skip it if that exact version is already on `PATH`. Builds need internet access and use a temporary guest with a 40 GiB sparse disk. Research uses 4 vCPUs and 12 GiB RAM. The Ubuntu digest, host downloads and research tool releases are pinned; Ubuntu packages and development-language dependencies can change between builds.

```sh
python3 roadwarrior.py sandbox setup
python3 roadwarrior.py sandbox list
python3 roadwarrior.py sandbox build internet
python3 roadwarrior.py sandbox verify internet
python3 roadwarrior.py sandbox run internet -- browse https://example.com --text
python3 roadwarrior.py sandbox build dev
python3 roadwarrior.py sandbox run dev -- bash
python3 roadwarrior.py sandbox build research
python3 roadwarrior.py sandbox run research -- bash
```

Each build must pass a fresh guest check before it is saved. `receipt.json` beside the local image records the Ubuntu digest, runtime version, image size and SHA-256, recipe hashes and downloaded asset hashes. Each `run` starts a disposable guest as UID 1000. No home folder, credentials or model server access is configured. Use `--online` before `--` for public internet in offline profiles. `--input DIR` mounts a dedicated directory read-only at `/input`; `--output DIR` makes a directory writable at `/output`. Treat downloaded files and web content as untrusted. `sandbox remove dev --yes` removes just that local build.

`python3 roadwarrior.py sandbox skills omp` installs eight [upstream SmolVM skills](https://github.com/smol-machines/smolvm/tree/bd63f292547ea19a0d0bd870b11a03a5b3c10bdb/docs) verbatim: coding-agent, throwaway-machine, dev-env, branch-and-checkpoint, credentials, pack, teardown and local-api. To share them, specify `omp claude codex` together. The first client stores the files; other selected clients link to them. Conflicting skills are not overwritten. Restart the selected clients to discover new skills.

#### Research image details

`research` builds the same layers as `omp-vuln-research`: Ubuntu → base → dev/editor → research. It does not substitute a data-analysis image or download a prebuilt VM.

| Tools | Included configuration |
|---|---|
| Reverse engineering | Ghidra 12.2 with a locally compiled ARM64 decompiler and JDK 25; Zword 0.2.4 CLI/MCP; Rizin 0.9.1; radare2; GDB with pwndbg 2026.10.28; LLDB; binutils; patchelf; checksec |
| Static analysis | CodeQL 2.27.7 ARM64; Semgrep 1.144.0; Trailmark 0.5.0; clang-tidy; cppcheck |
| Fuzzing and coverage | AFL++; honggfuzz 2.6; cargo-fuzz 0.13.2; libFuzzer 18; Atheris 3.0.0; Hypothesis 6.151.9; boofuzz 0.4.2; ASan/UBSan; llvm-cov, gcov and lcov |
| Binary and source libraries | Capstone 5.0.6; Keystone 0.9.2 built natively; Unicorn 2.1.3; LIEF 0.16.6; pyelftools 0.32; NetworkX 3.6.1; tree-sitter 0.25.2 and language-pack 1.10.9 with parsers retained offline |
| Networking | Nmap, dig, iproute2, tcpdump, tshark, mitmproxy 12.1.2, Scapy 2.6.1, socat, netcat and OpenSSL; networking remains off unless explicitly enabled |
| Cross-architecture | x86-64 GCC/G++ and binutils; QEMU user-mode and static emulators |
| Development | The complete `dev` profile, including OMP 19.8.14, Neovim 0.13.0, its plugins and 13 grammars, C/C++, Go, Rust stable/nightly, Python, Node and Bun |

CodeQL query packs are preinstalled at the original image's versions: C++ 1.10.2, C# 1.11.2, Go 1.6.16, Java 1.12.2, JavaScript 2.5.2, Python 1.9.2, Ruby 1.7.2 and Rust 0.1.48. CodeQL's licensing terms apply.

The guest's OMP configuration registers `/usr/local/bin/zword-mcp` with a private `~/zword/store`, import root `/workspace`, and the compact tool catalog. No host configuration or credentials are copied. pwndbg automatic dependency updates are disabled. `/opt/image-manifests` records installed packages, tool versions, parser inventories and recipe hashes. Fresh offline verification exercises the dev/editor stack, native decompilation, MCP handshake, CodeQL extraction, a two-second benign AFL run and x86-64 execution.

If you built the earlier numerical-analysis `research` profile, explicitly remove that disposable build with `sandbox remove research --yes`, then `sandbox build research`. Existing custom images outside RoadWarrior's sandbox directory are not changed.

### Interactive terminal (TUI)

Run `python3 roadwarrior.py` without a command for guided setup, diagnostics, repair and the model service picker. The picker can filter models, load or stop a service, and follow its log.

### Command reference

```sh
python3 roadwarrior.py --help
python3 roadwarrior.py install --help
```

Use `COMMAND --help` for that command's options.

## Connect a client

Guided setup configures [Oh My Pi (OMP)](https://github.com/can1357/oh-my-pi). After loading a model in RoadWarrior, open `/model` in OMP and select it. To register an existing model again:

```sh
python3 roadwarrior.py wire --models qwen36 --agents omp
```

[Client support](catalog/README.md#agents) covers OMP, OpenCode, Prime, Hermes, Codex and Claude Code; available routes differ. Other clients can use the API address and model ID shown by `current` or the dashboard. Keep model APIs on loopback.

### OMP presets

Use the [profile matrix](https://hamid-k.github.io/LLM-Roadwarrior/omp-profiles.html) to assign models to chat, planning, tools and review. The [profiles folder](docs/omp-profiles/) contains 32 downloadable presets, setup instructions and the routing safety extension. Local and Avanza presets need that extension to block inherited model fallbacks; role maps alone do not enforce it.

```sh
python3 roadwarrior.py omp-presets --presets all
```

This adds four starter presets plus Cyber Parallel when available, not the downloadable collection. It does not select a preset. Cloud roles send work to their provider; `--offline` is not a network firewall.

[Compare Cyber engines](https://hamid-k.github.io/LLM-Roadwarrior/#cyber) or [set up both](recipes/README.md#qwen4-on-mlx). They share the checkpoint, not a live cache. When idle, switch the server first, then launch the matching OMP preset.

| OMP picker | RoadWarrior command | OMP command |
|---|---|---|
| ★ Qwen4 Cyber · MLX · Long | `python3 roadwarrior.py switch qwen4-cyber` | `omp --preset Qwen4-Cyber-Local --offline` |
| ★ Qwen4 Cyber · oMLX · Parallel | `python3 roadwarrior.py switch qwen4-cyber-omlx` | `omp --preset Qwen4-Cyber-oMLX-Parallel-Local --offline` |

## Models and benchmarks

| Need | Reference |
|---|---|
| Choose a model that fits your Mac | [Support catalog](catalog/README.md) |
| Find exact weights, runtimes and settings | [Model recipes](recipes/README.md) |
| Compare measured speed, context and memory | [M5 Max benchmarks](https://hamid-k.github.io/LLM-Roadwarrior/#benchmarks) |
| Check why a runtime, quantization or setting was not selected | [Runtime decision ledger](DECISIONS.md) |
| Compare publisher evaluations | [Public scores](https://hamid-k.github.io/LLM-Roadwarrior/#scores) |

A configured context window is not a tested maximum. Publisher scores may use different weights, quantization or agent settings from the local recipes. Model weights and runtimes have their own licenses.

## Maintenance

RoadWarrior checks this GitHub repository for updates when you open the dashboard or wizard and during interactive service commands. It caches the notice for a day in an existing library. **It never installs an online update without `self-update`.**

```sh
python3 roadwarrior.py check-update     # Check GitHub and inspect installed files
python3 roadwarrior.py self-update      # Verify and install the newer script
python3 roadwarrior.py upgrade --dry-run  # Preview a local refresh
python3 roadwarrior.py upgrade          # Use this script, no network download
```

`--check-update` and `--self-update` also work as standalone flags. Use `--no-update-check` before a command or set `ROADWARRIOR_NO_UPDATE_CHECK=1` to skip automatic checks.

A newer script refreshes managed files when you open the dashboard or wizard or start a model. It backs up replaced files, preserves local edits and leaves weights, personal settings and running jobs alone. Use `--no-auto-upgrade` before a command to skip that refresh. For a runtime or weight change, review `repair` separately.

**Running code stays in memory.** If the dashboard warns about an older monitor, wait for the media queue to drain, then run `python3 roadwarrior.py monitor stop` followed by `python3 roadwarrior.py monitor open`. A browser refresh alone cannot reload the monitor. Restart affected model services only when idle. Reopen OMP after changing extensions.

| Task | Command after `python3 roadwarrior.py` |
|---|---|
| Check the installation | `doctor` |
| Preview recovery after a crash or remount | `recover` |
| Rehash model weights | `verify --components qwen4-cyber --full-hash` |
| Preview removing weights while keeping settings | `offload --components qwen4-cyber --dry-run` |
| Download missing weights again | `restore --components qwen4-cyber` |

[Report an issue](https://github.com/Hamid-K/LLM-Roadwarrior/issues) · Created by [Hamid](https://x.com/hkashfi).
