<p align="center">
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/"><img src="docs/mark.svg" width="64" height="64" alt="LLM RoadWarrior logo"></a>
</p>

<h1 align="center">LLM RoadWarrior</h1>

<p align="center">
  <strong>Run local LLMs on your Mac.</strong><br>
  Apple silicon · Python 3.9+ · One Python file
</p>

<p align="center">
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/"><img src="docs/media/neural-core.webp" width="900" alt="A coral brain above a processor, connected by fine robotic arms and synapses."></a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/Hamid-K/LLM-Roadwarrior/main/roadwarrior.py"><strong>Download installer</strong></a> ·
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/"><strong>Field guide</strong></a> ·
  <a href="https://hamid-k.github.io/LLM-Roadwarrior/omp-profiles.html"><strong>OMP profiles matrix</strong></a> ·
  <a href="docs/omp-profiles/"><strong>Preset files &amp; README</strong></a>
</p>

<p align="center">Created by <a href="https://x.com/hkashfi">Hamid</a>.</p>

RoadWarrior downloads model weights and runtimes, manages local servers, and provides a web dashboard. No separate app is required.

[**Supported models, agents and runtimes**](catalog/README.md) · [**Model and runtime recipes**](recipes/README.md)

[DeepSeek on DS4 or Sushi](#deepseek-1214-on-ds4-or-sushi) · [M5 Max benchmarks](#m5-max-benchmarks) · [Command line](#command-line-cli) · [Interactive terminal](#interactive-terminal-tui) · [Web dashboard](#web-dashboard) · [Media Studio](#media-studio) · [OMP presets](#omp-presets) · [Command reference](#command-reference)

## Start here

| Model | When to choose it | What to run |
|---|---|---|
| **DeepSeek V4.1 Flash 1214** | Long-context reasoning, terminal tasks and security analysis on a 128 GiB Mac with a fast SSD. | [Sushi with DSpark or DS4 with Q2 weights](#deepseek-1214-on-ds4-or-sushi) |
| **Qwen4 Cyber** | Fast coding and vision with a 1M window. The full Cyber checkpoint is the guided default at 128 GiB and above. | `python3 roadwarrior.py install --profile 128` |
| **Qwen3.6 35B** | Fast short replies and a smaller memory footprint. Stock 4-bit weights. | `python3 roadwarrior.py install --profile 64` for a 64 GiB Mac |
| **Mistral 5 Nano Preview** | Text and images with a 95B mixture-of-experts model and native MTP. | [NemoChonk on Sushi](recipes/README.md#mistral-5-nano-and-muse-glimmer) |
| **Mistral 5 Flash Preview** | Review code and diagrams with the larger 422B model. Nano is faster for interactive work. | [Sushi STQ, modified MXFP4 or DwarfStar Q2_K](recipes/README.md#mistral-5-flash) |
| **Meta Muse Glimmer 1.5** | Text and images with a smaller, 16.72 GiB download. | [Metal INT4 with DFlash-2](recipes/README.md#mistral-5-nano-and-muse-glimmer) |

Use Python 3.9 or newer. The starter MLX profiles require macOS 15 or newer. To preview your options before downloading weights, run these commands in the directory where you saved the script:

```sh
python3 roadwarrior.py advisor     # Check RAM, disk space and the suggested model
python3 roadwarrior.py plan        # Preview downloads and configuration changes
python3 roadwarrior.py             # Choose 1 for guided setup, 2 to pick a model
```

The wizard shows the plan before installing. A new library defaults to `~/models`. RoadWarrior also recognizes an existing library beside the script or in its `models/` subdirectory. To choose another directory under your home folder, put `--root "$HOME/LocalAI/models"` **before** the command and use it consistently. Installation doesn't start a server or change your selected OMP model.

### Guided setup defaults

The RAM presets favor smaller downloads. DeepSeek is an explicit choice, independent of the preset.

| Unified memory | Suggested model | Agent context / output tokens |
|---|---|---:|
| 32 GiB | Qwen3.6 stock 4-bit | 16,384 / 4,096 |
| 64 GiB | Qwen3.6 stock 4-bit | 65,536 / 8,192 |
| 96 GiB | Qwen3.6 stock 4-bit | 131,072 / 16,384 |
| 128, 256 or 512 GiB | Qwen4 Cyber, full MLX-Serve weights | 1,048,576 / 8,192 |

**Qwen4 Cyber** is a refusal-reduced checkpoint, not the GGUF adapter. Allow 32.82 GiB for its files, plus the runtime and at least 10 GiB of free space. Prefer stock weights? Use `python3 roadwarrior.py install --components omp,qwen36` or see the [stock Qwen4 example](#other-models) below. Run one large model at a time.

## DeepSeek 1214 on DS4 or Sushi

Both profiles stream model weights from a fast local SSD instead of keeping the entire checkpoint in unified memory. Both support text and images on a 128 GiB Mac. **Choose one**: they download different weights.

| Profile | Model files | How it runs |
|---|---:|---|
| **Sushi 1.10.0** · `deepseek1214-sushi` | 309.31 GiB | STQ 1.75 with DSpark speculative decoding. The 72 GiB total budget requires 80 GiB free or reclaimable at launch. Expert cache bias 0.2 favors cached experts and can change answers. |
| **DS4 Metal** · `deepseek1214` | 341.50 GiB | Q2 GGUF with the matching vision encoder. The 32 GiB limit applies to the expert cache, not total memory. No DSpark on this profile. |

**Sushi** was faster on the M5 Max. **DS4** is the alternative for the GGUF checkpoint. Set `model` to the one you want, then run the same commands for either:

```sh
model=deepseek1214-sushi   # For DS4, use model=deepseek1214
python3 roadwarrior.py plan --components "omp,$model"
python3 roadwarrior.py install --components "omp,$model"
python3 roadwarrior.py start "$model"
```

If another managed model is running, use `switch "$model"` instead of `start "$model"`. In OMP, open `/model` and select **DeepSeek 4.1 Flash 1214** with **Sushi STQ 1.75** or **Q2 SSD Vision** to match the server. Your existing OMP selection stays unchanged until you choose a model.

**1M context:** Both profiles reserve 8,192 of 1,048,576 tokens for output. On a 128 GB M5 Max, Sushi processed 1,040,384 input tokens in 13m 25s and decoded at 45 tokens/s. DS4 has the same configured window, but its full-window performance hasn't been measured here.

See the [DeepSeek 1214 recipes](recipes/README.md#deepseek-1214) for checkpoint revisions, API endpoints and optional disk caching, or [earlier DS4 profiles](recipes/README.md#deepseek-flash) for V4 Flash and Vision.

## M5 Max benchmarks

[Working context](#largest-working-context) · [Memory](#memory-footprint) · [Short replies](#short-replies-and-public-benchmarks) · [Speed by context](#how-speed-changes-with-context)

The [interactive benchmarks](https://hamid-k.github.io/LLM-Roadwarrior/#benchmarks) include every measured recipe, not just family picks. Expand a model in the [field guide](https://hamid-k.github.io/LLM-Roadwarrior/#models) for local coding and policy checks. The [public results](https://hamid-k.github.io/LLM-Roadwarrior/#scores) separate controlled cyber challenges, defensive repair, coding, reasoning and HarmBench. Those scores belong to the named releases, not necessarily the quantized weights on a Mac.

### Largest working context

[![Largest completed input by model on a 128 GB M5 Max, separating fresh retrieval, prefix reuse and observed capacity.](docs/media/m5-max-working-context.png)](docs/media/m5-max-working-context.png)

Bars show input tokens, not the configured window. An **observed** result proves only that a request completed. **Fresh retrieval** checks answers without reusing the document. **Prefix reuse** counts the cached portion too. A missing bar means no matching measurement, not a zero or an unsupported model.

The [Mistral 5 Flash trials](recipes/README.md#mistral-5-flash) use **30 minutes as a practicality threshold, 60 minutes as the hard stop** per request. A timeout is a timing result, not a memory limit. Client windows include room for output.

### Memory footprint

[![System GPU memory increase in GiB after a short reply, smallest first. The macOS process footprint is shown separately.](docs/media/m5-max-memory.png)](docs/media/m5-max-memory.png)

**GPU Δ** ranks the change in system GPU memory from before launch to just after the reply. One model ran at a time, but other apps can affect this counter. **Process** is the macOS physical footprint of the server and its workers. It can omit clean, mapped weights. These measures overlap; don’t add them. Neither is total RAM, a long-context peak or a [launch requirement](catalog/README.md).

The same text produced **37–178 input tokens** across 22 recipes. Each generated 128 tokens, including reasoning. Server limits ranged from 32,768 to 1,048,576 tokens. [Filter by server window](https://hamid-k.github.io/LLM-Roadwarrior/#benchmarks) to compare runs with the same configured limit. These are the settings of the measured runs, not necessarily today's defaults: Glimmer's earlier 1M measurements predate its five-slot, 758,192-token default.

For example, [Glimmer’s INT4 vision pack](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-ExecuTorch) is 16.72 GiB on disk. The 178-token prompt raised GPU memory by 16.80 GiB. A separate repeat showed a 16.76 GiB rise and 19.28 GiB resident across both processes, despite a macOS footprint of only 1.79 GiB.

### Short replies and public benchmarks

[![Short reply speed in tokens per second on every measured M5 Max recipe, including Nano and both Mistral 5 Flash builds.](docs/media/m5-max-decode.png)](docs/media/m5-max-decode.png)

The [short-reply chart](https://hamid-k.github.io/LLM-Roadwarrior/#speed) uses one 128-token sample per recipe. A tilde marks an estimate from streamed fragments. Reasoning counts toward the limit. The speed of a short reply doesn’t tell you how long it takes to read a case file.

<details>
<summary>Earlier 11-configuration poster and publisher comparisons</summary>

**Server CTX** includes output. **OMP CTX** is the normal client budget.

[![M5 Max: short-prompt decode, million-token prefill and published Terminal-Bench and Blackbox Arena scores. Mistral 5 Nano and Muse Glimmer 1.5 are highlighted.](docs/media/m5-max-benchmarks.png)](docs/media/m5-max-benchmarks.png)

The first two sections show local measurements. A tilde marks a stream estimate. The last section uses [Terminal-Bench](https://hub.harborframework.com/orgs/terminal-bench/datasets/terminal-bench/6/leaderboard), [Blackbox Arena v2.0](https://blackboxarena.ai/) and publisher results, not scores measured on these Mac configurations. Reasoning settings and agent harnesses differ.

- [Meta](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B#benchmarks) reports **34.9%** on Terminal-Bench 4.1 at xhigh. Glimmer is not Muse Spark and has no ranked Blackbox Arena entry in the December 18 snapshot.
- [Mistral](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview#benchmarks) reports **32.8% on Terminal-Bench 4.1** at max in the Artificial Analysis Intelligence Index, not the separate 25.8% Mistral Vibe run. [Nano ranked seventh on Blackbox Arena](https://blackboxarena.ai/models/mistral-5-nano-max/). Both publishers report **18.1%** on Terminal-Bench Science 0.1.
- [Qwen4 Cyber](https://huggingface.co/sergiogmn/Qwen4-35B-A3B-Cyber) published scores use Q4_K_M rather than the local oQ4e checkpoint. Both DeepSeek 1214 configurations refer to the same underlying release.

</details>

### How speed changes with context

[![Time to first token, input processing rate and decode speed from 16,384 to 1,040,384 input tokens on stock Qwen4, Mistral 5 Nano, DeepSeek 1214 Sushi and Muse Glimmer 1.5.](docs/media/m5-max-context.png)](docs/media/m5-max-context.png)

Each point uses a synthetic ledger at low effort. The 16K–262K sweep used one fresh request per model and length, with at most 149 template tokens reused. The 1M column uses separate near-cold runs. Output lengths and reasoning differ, so these decode rates need not match the first poster's short-prompt rates.

The 1M test leaves 8,192 tokens for output. Stock Qwen4 reached the first token in 5m 40s, DeepSeek in 13m 25s and Nano in 17m 23s. Glimmer's cold request timed out at 60 minutes. A separate [staged run](recipes/README.md#mistral-5-nano-and-muse-glimmer) reached 1M by reusing the beginning of the prompt. Its final step is not a cold timing.

## Command line (CLI)

Use `python3 roadwarrior.py [global options] COMMAND [command options]`. You don't need the dashboard. For example, on a Mac with at least 64 GiB, preview and install the 64 GiB starter, then start Qwen3.6:

```sh
python3 roadwarrior.py plan --profile 64
python3 roadwarrior.py install --profile 64
python3 roadwarrior.py models
python3 roadwarrior.py start qwen36
python3 roadwarrior.py current
```

`models` lists service keys and states. `current` shows the active model and API address. `start` waits for readiness, then returns to the shell with the model running. Add `--follow` to stay attached to the log.

```sh
python3 roadwarrior.py logs qwen36 -n 50 --follow
# Press Ctrl-C to leave the log. The model stays loaded.
python3 roadwarrior.py restart qwen36
python3 roadwarrior.py stop qwen36
```

If you installed the 128 GiB starter, use `qwen4-cyber` instead of `qwen36`. With both installed, `python3 roadwarrior.py switch qwen4-cyber` stops the current model and loads Cyber. `start` refuses to displace another model. `stop all` unloads all managed model services.

### Choosing what to install

| Option | When to use it |
|---|---|
| `--profile 64` | Pick a RAM tier from the table above. Omit it for automatic selection. |
| `--components omp,qwen36` | Choose exact components instead of a tier. Don't combine with `--profile`. |
| `--variants qwen36=paddock` | Select a particular runtime or weight variant. See `advisor --all` for names. |
| `--dry-run` | Preview a supported operation without writing files. |
| `--yes` | Accept the printed plan without prompting. Review `plan` first. |
| `--skip-model-downloads` | Skip model snapshots. A staged profile still needs weights before it can run. |
| `--skip-runtime-builds` | Skip local runtime creation. Useful when refreshing only the controller. |
| `--wired-mode no` | Leave macOS wired memory unchanged (default). `session` lasts until reboot; `persistent` installs a LaunchDaemon. Both changes require `sudo`. |

## Interactive terminal (TUI)

Run `python3 roadwarrior.py` in a terminal. `wizard` and `setup` open the same menu. To preselect a RAM tier, run `python3 roadwarrior.py wizard --profile 64`. Type a menu number and press **Enter**.

| Choice | Action |
|---|---|
| `1` | Guided install. Review the suggested RAM tier, model, disk space and plan before confirming. |
| `2` | Choose components by number or name, separated by commas. Pick variants when offered. |
| `3` / `4` | Repair the recorded installation / run read-only diagnostics. |
| `5` / `6` / `7` | Open the hardware advisor / remove components / exit. |
| `8` | Choose GLM Sushi's SSD streaming or fully resident mode. |
| `9` | Open the model service picker. |
| `10` | Start, open, check or stop the web dashboard. |
| `11` / `12` | Register model routes in OMP / inspect the local inventory. |
| `13` | Preview recovery after a crash or reboot. Repairs require confirmation. |
| `14` | Add [OMP presets](#omp-presets) and optional settings. |

### Model service picker

After installing, choose **9** or run `python3 ~/models/modelctl.py` directly for the default library. For example, type `/qwen4`, press **Enter**, then type a visible model's number or key. If another model is active, the picker asks before switching, even when the filter hides it.

| Input | Action |
|---|---|
| `/text` / `/` | Filter by name, key, backend or state / clear the filter. |
| Number or key | Load that model and follow its log. **Enter** alone accepts the displayed default, if any. |
| `s` | Check the visible services' health. |
| `m` | Watch all services in the terminal, refreshed every two seconds. |
| `l` | Follow the log for an active or selected model. |
| `Ctrl-C` | Leave the log or live monitor without stopping inference. |
| `x` | Choose a running model to stop and confirm. |
| `h` / `q` | Show manager help / return to the wizard, or exit if launched directly. |

## Web dashboard

```sh
python3 roadwarrior.py monitor open
```

Open [127.0.0.1:18799](http://127.0.0.1:18799/), select **Ready**, then **Load**. Selecting a row lets you compare settings without unloading anything. **Switch** stops the current model first. Closing the page leaves the server running. `monitor stop` stops only the dashboard.

Preparing a model pair does not select it in OMP; choose the desired model or preset in OMP separately. The [OMP profile guide](docs/omp-profiles.html) explains role assignments and local/cloud pairs.

Refresh the browser after configuration updates. The monitor checks `modelctl` and variant modification times each sample and the installed installer every 60 seconds. Those updates do not need a dashboard restart. An OMP session opened before extension installation may need one reopening.

Choose **★ Starred** for one recommended recipe per model family. A star is not a readiness check: a model can need more free memory before it can load. Search cards show the context window, any different OMP limit and available benchmark results. Select a card to compare M5 Max timings with published model scores. **This Mac** shows the latest matching 96-token timing from the default `benchmark` report directory.

![Comparing three ready profiles while Qwen4 Cyber continues serving requests](docs/media/compare-models.gif)

## Connect a client

Guided setup adds a local provider to [Oh My Pi (OMP)](https://github.com/can1357/oh-my-pi). Open `/model` to choose it, or use **Alt+P** for this session only. To register an existing installation again:

```sh
python3 roadwarrior.py wire --models qwen4-cyber
omp --model roadwarrior_qwen4_cyber/Qwen4-35B-A3B-Cyber-oQ4e-mtp --thinking high
```

Qwen4 accepts **off, low, high and xhigh**. Cycle with **Shift+Tab**. If the picker is missing models, check the project's `.omp/config.yml` for `enabledModels`. Restart OMP after rewiring an older provider.

`wire --agents` also supports OpenCode, Prime, Hermes, Codex and Claude Code, depending on the route. For other clients, use the local API address and model ID shown by `current` and the dashboard. Qwen4 Cyber serves an OpenAI-compatible API at `http://127.0.0.1:18428/v1` with the local key `local`. Keep the services on loopback.

## OMP presets

The installer includes **four presets**. Choose **14** in the wizard, or select presets and settings independently:

```sh
python3 roadwarrior.py omp-presets
python3 roadwarrior.py omp-presets --presets all --settings context,display --dry-run
python3 roadwarrior.py omp-presets --presets all --settings context,display
omp --preset Hybrid
```

| Preset | Where requests go |
|---|---|
| `Qwen4-Cyber-Local` | Local chat, vision, tasks and judge. Add `--offline` to restrict auxiliary models. |
| `Generic-OpenAI` | Codex Astra for main work and planning, Luna for smaller tasks. |
| `Hybrid` | Local chat, vision and planning; cloud slow role and judge. |
| `Hybrid-Low-Refusal` | Codex first. A small OMP extension adds Qwen4 Cyber as a fallback for provider errors, including eligible refusals. Completed answers aren't replayed. |

The [OMP profiles page](https://hamid-k.github.io/LLM-Roadwarrior/omp-profiles.html) opens with the full **31-profile × 19-role matrix**. The [dedicated GitHub folder](docs/omp-profiles/) contains the presets, optional advisor extension, setup README and the same matrix. These examples are separate from the four bundled presets: `--presets all` does **not** install the expanded collection.

Setup adds presets without selecting one. Preparing a model pair also leaves OMP's selection unchanged. It can install OMP 19.7.0 if missing. Update older OMP versions first. Start `qwen4-cyber` for the Qwen4 preset and sign in to Codex for cloud work. An OMP session predating extension installation may need one reopening. `--preset` is per run; `/modelpreset switch NAME` also saves the role changes.

`--settings` fills in missing global preferences. Choose `context` for extended context and idle compaction (120K tokens, four minutes), `agents` for prewalk, worker and advisor settings, or `display` for timing, cache and token indicators. Adjust them in `/settings`. Web searches can leave the Mac; `--offline` isn't a network firewall.

## Parallel development sessions

Adjustable request/queue limits are set to **10** across Sushi, MLX-Serve,
MLX-LM, oMLX and llama.cpp profiles. Glimmer uses **5** slots with a
750,000-token input budget plus 8,192 for output (**758,192 total per request**), within its native allocation limit. The isolated Hermes profile also allows
ten sessions, children and gateway runs. OMP's selected model is unchanged.

llama.cpp uses `--kv-unified` to share one KV pool across ten slots without dividing the configured
per-request context by ten. Native batch limits and memory guards still apply;
native DS4 has no adjustable parallel setting in the pinned runtimes.
Paddock's batch width and in-flight request limit are 10. Ten simultaneous full windows are not a memory-fit guarantee.

**Live Glimmer proof:** five actual OMP children started with **101,504; 101,509; 201,520; 201,542; and 301,549 input tokens**. Each correctly retrieved its unique failed-build record and returned actual stdout from a harmless OS command. Five requests overlapped in decoding. **10/10 long-context turns completed**, with **zero server errors or retries**, in **2,577.2 seconds** total. This is not qualification of five simultaneous 750K inputs or a latency guarantee.

## What the dashboard measures

**Live sessions** counts requests in flight. These two requests overlap, then finish at different times. Queued work and cached prefixes are separate. Client labels, token reuse, context and rates depend on what the runtime reports.

![Two active requests with separate token counts, speeds and context usage](docs/media/live-sessions.gif)

**Performance** follows the loaded model unless you select another model to inspect. When idle, it shows **No loaded model** by default. Graphs keep up to an hour of readings in memory. Expand a graph to see individual samples. GPU and system RAM overlap on Apple Silicon; don't add them together.

For a single Sushi or MLX-Serve request, the graphs show live prefill and generation rates. Decode speed needs two samples from the same request. For concurrent requests, see **Live sessions**. **Recent requests** shows completed work separately. The loaded model card reports native log timings, which can refer to an earlier request.

![An OMP request using 73,124 tokens of context, with live cache, performance graphs and recent requests](docs/media/performance.png)

On MLX-Serve, **Request time** needs a completion after monitoring starts. If several finish between samples, the graph labels their mean. **CPU & GPU temperature** plots the hottest sensor in each group on one scale, with fan RPM where available. No `sudo` is needed.

**Loaded** shows the exact profile, architecture, cache limits, parallelism and decoding settings. **Share stats** previews a copyable snapshot without prompts, replies, credentials, paths or client identifiers.

![Qwen4 Cyber settings including MTP, KV precision, prefix cache and output budget](docs/media/model-settings.png)

The full-weight Qwen4 Cyber profile uses MLX-Serve 26.12.4, native multi-token prediction, request limit 10, four hot prefixes, a 28 GiB prefix cache and an 84 GiB GPU ceiling. On an M5 Max with 128 GiB, a single cold request with 1,040,384 input tokens and 8,192 reserved for output returned `OK` after about 280 seconds. That tests capacity, not answer quality or two simultaneous million-token requests. A client may compact earlier.

## Media Studio

Open **Media Studio** from the dashboard to create or edit photos up to 4K UHD, combine references, restore an image or animate a photo. The **Images** and **Videos** sections are separate from the chat picker. Each workflow selects a model for you. The stars mark **Z-Image Turbo** for fast photos and **LTX-2.5 Q8** for video with sound.

[![Media Studio comparing a blue FLUX.2 Klein edit with the original red paper sailboat. The reference photo, prompt and generation settings are visible alongside the preview.](docs/media/media-studio.png)](docs/media/media-studio.png)

```sh
python3 roadwarrior.py media list
python3 roadwarrior.py media install --models z-turbo,qwen-image
python3 roadwarrior.py monitor open
```

The example installs two optional packs. [View samples from all six image and two video workflows](https://hamid-k.github.io/LLM-Roadwarrior/#media) and check [hardware, disk and model access](recipes/README.md#image-and-video) before choosing others. Refresh the browser after installing; the monitor refreshes the installed catalog every 60 seconds. Workers run one job at a time and exit afterward. Studio asks before unloading a managed chat model and doesn't change your OMP default.

- **Compare an edit.** Drag the slider left to reveal the original. Zoom and pan both images together, then choose **Animate** or **Upscale**.
- **Make a video.** **Match photo** preserves the original framing. LTX-2.5 offers short previews and experimental continuation up to 60 seconds. Use **Boost quiet audio** to raise playback volume without changing the MP4.
- **Keep working.** Submit up to eight waiting jobs. Open **Queue** to change their order or remove one. The runtime log highlights reported refusals, safety events and truncated prompts.
- **Revisit a result.** Expand a gallery card’s prompt, restore its settings, or download the original PNG or MP4. Delete selected items or clear the whole gallery after confirmation.

## Other models

The [support catalog](catalog/README.md) compares 34 chat model keys and 50 variants, including recommended, stock, abliterated and low-refusal options. It also lists [agent compatibility](catalog/README.md#agents), [image and video models](catalog/README.md#image-and-video) and [desktop apps](catalog/README.md#desktop-apps-and-integrations).

Use the [recipe guide](recipes/README.md) for exact versions, weight sources, memory and cache settings, and commands for each variant. Run `advisor --all` for memory estimates or `inventory --all --details` to see which files are already installed.

For **stock Qwen4** with the same 1M window on a 128 GiB or larger Mac, stop the running model first:

```sh
python3 roadwarrior.py install --components omp,qwen4-omlx \
  --variants qwen4-omlx=oq4e-mlxserve-26.12.4
python3 roadwarrior.py start qwen4-omlx
```

## Maintenance

| Task | Command after `python3 roadwarrior.py` |
|---|---|
| Inspect the embedded files and checksums | `bundle-info` |
| Check the installation | `doctor` |
| Rehash a model's weights | `verify --components qwen4-cyber --full-hash` |
| Preview recovery after a crash or remount | `recover` |
| Preview removing weights while keeping settings | `offload --components qwen4-cyber --dry-run` |
| Download missing weights again | `restore --components qwen4-cyber` |
| Run a local benchmark with the server stopped | `benchmark --models qwen4-cyber --samples 3` |

To update, download the new script and run `python3 roadwarrior.py install --components core`. For modelctl, variant or installer changes, refresh the browser; the running monitor detects those changes without restarting. Rewire the affected models if their client settings changed. Use `--help` on any command for the full options. Model weights and runtimes have their own upstream licenses.

## Command reference

Use `--help` before a command for the full list, or after it for that command's arguments and flags:

```sh
python3 roadwarrior.py --version
python3 roadwarrior.py --help
python3 roadwarrior.py install --help
python3 roadwarrior.py wire --help
python3 roadwarrior.py monitor --help
python3 roadwarrior.py omp-presets --help
```

<details>
<summary>Full output of <code>python3 roadwarrior.py --help</code></summary>

```text
usage: roadwarrior.py [-h] [--version] [--root ROOT] COMMAND ...

Install, audit, repair, reconfigure, or remove a pinned local-AI setup on
Apple Silicon.

positional arguments:
  COMMAND
    bench-compare     compare interleaved runtime measurements offline
    omp-presets       list or add optional OMP model presets and local
                      settings
    wire              restore agent commands and merge selected local model
                      routes without changing defaults
    benchmark         run serial local inference screens; no downloads or
                      default changes
    prefetch-qwen4-mtp
                      verify/download the GGUF MTP sidecar without changing
                      the selected mode
    start             control model services: start
    switch            control model services: switch
    restart           control model services: restart
    stop              control model services: stop
    logs              control model services: logs
    current           control model services: current
    models            control model services: models
    recover           preview crash cleanup and local receipt repairs; never
                      download or start a model
    offload           weight-only offload; preserve configuration/defaults
    restore           weight-only restore; preserve configuration/defaults
    wizard (setup)    run interactive setup, model-service TUI, or Web
                      dashboard controls
    advisor           detect RAM and show conservative model recommendations
    status            show recorded components and currently loaded model
    inventory         list local models, agents, GUI apps and runtimes offline
    media             list or prepare optional Media Studio models
    video             inspect or explicitly run the experimental local T2V/I2V
                      video job
    gui-router        control optional local GUI catalog/router; never starts
                      a model
    paddock-studio    run the Paddock Studio web UI on loopback in the
                      foreground
    monitor           control the optional local stats dashboard
    doctor            report read-only component and configuration health
    verify            verify recorded components without changing them
    pii-audit         scan the installer and decoded bundle for
                      identity/secrets
    bundle-info       verify and inventory the embedded payload without
                      installing it
    bundle-extract    verify and extract embedded assets to a missing or empty
                      directory
    plan              print an installation plan without changing the machine
    install           install or reconcile selected components
    repair            repair all recorded components
    reconfigure       regenerate recorded configuration while skipping model
                      downloads/builds
    agent             activate, revert, or audit normal managed CLI commands
    remove            remove selected configuration/components

options:
  -h, --help          show this help message and exit
  --version           show program's version number and exit
  --root ROOT         model root (default: installed library beside this
                      runner, otherwise ~/models)

Run without a command for the interactive wizard. Its model-service TUI
explicitly starts or stops models; its Web dashboard menu controls the
optional panel. Installation commands never autostart models or agents.
Inspect the one-file payload with bundle-info or bundle-extract before
installation.
```

</details>
