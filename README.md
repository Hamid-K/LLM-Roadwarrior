# RoadWarrior

Run local models on an Apple Silicon Mac. [**Download `roadwarrior.py`**](https://raw.githubusercontent.com/Hamid-K/LLM-Roadwarrior/main/roadwarrior.py) for the installer, model manager and web dashboard. That's the only file you need. The installer downloads the weights and runtime you choose.

## Start here

Use Python 3.9 or newer. The starter MLX profiles require macOS 15 or newer. Run these commands in the directory where you saved the script:

```sh
python3 roadwarrior.py advisor     # Check RAM, disk space and the suggested model
python3 roadwarrior.py plan        # Preview downloads and configuration changes
python3 roadwarrior.py             # Choose 1 for guided setup, 2 to pick a model
```

The wizard shows the plan before installing. It uses `~/models` for a new library. To put the library on another volume, place `--root /path/to/models` **before** the command and use the same path each time. Installation doesn't start a server or change your selected OMP model.

| Unified memory | Suggested model | Agent context / output tokens |
|---|---|---:|
| 32 GiB | Qwen3.6 stock 4-bit | 16,384 / 4,096 |
| 64 GiB | Qwen3.6 stock 4-bit | 65,536 / 8,192 |
| 96 GiB | Qwen3.6 stock 4-bit | 131,072 / 16,384 |
| 128, 256 or 512 GiB | Qwen4 Cyber, full MLX-Serve weights | 1,048,576 / 8,192 |

**Qwen4 Cyber** is a refusal-reduced checkpoint, not the GGUF adapter. Allow 32.82 GiB for its files, plus the runtime and at least 10 GiB of free space. Prefer stock weights? Use `python3 roadwarrior.py install --components omp,qwen36` or see the [stock Qwen4 example](#other-models) below. Run one large model at a time.

## Load a model

```sh
python3 roadwarrior.py monitor open
```

Open [127.0.0.1:18799](http://127.0.0.1:18799/), select **Ready**, then **Load**. Selecting a row lets you compare settings without unloading anything. **Switch** stops the current model first. Closing the page leaves the server running.

![Comparing three ready profiles while Qwen4 Cyber continues serving requests](docs/media/compare-models.gif)

The same controls are available in the terminal. Use `qwen36` instead of `qwen4-cyber` if you installed the smaller starter.

```sh
python3 roadwarrior.py models
python3 roadwarrior.py start qwen4-cyber
python3 roadwarrior.py current
python3 roadwarrior.py logs qwen4-cyber --follow
```

`Ctrl-C` stops following the log. Use `python3 roadwarrior.py stop qwen4-cyber` to unload the model, or `python3 roadwarrior.py monitor stop` to stop only the dashboard.

## Connect a client

Guided setup adds a local provider to [Oh My Pi (OMP)](https://github.com/can1357/oh-my-pi). Open `/model` to choose it, or use **Alt+P** for this session only. To register an existing installation again:

```sh
python3 roadwarrior.py wire --models qwen4-cyber
omp --model roadwarrior_qwen4_cyber/Qwen4-35B-A3B-Cyber-oQ4e-mtp --thinking high
```

Qwen4 accepts **off, low, high and xhigh**. Cycle with **Shift+Tab**. If the picker is missing models, check the project's `.omp/config.yml` for `enabledModels`. Restart OMP after rewiring an older provider.

`wire --agents` also supports OpenCode, Prime, Hermes, Codex and Claude Code, depending on the route. For other clients, use the local API address and model ID shown by `current` and the dashboard. Qwen4 Cyber serves an OpenAI-compatible API at `http://127.0.0.1:18428/v1` with the local key `local`. Keep the services on loopback.

## OMP presets

Choose **14** in the wizard, or select presets and settings independently:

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

Setup adds presets without selecting one. It can install OMP 19.6.0 if missing. Update older OMP versions first. Start `qwen4-cyber` for local work and sign in to Codex for cloud work. Restart OMP after setup. `--preset` is per run; `/modelpreset switch NAME` also saves the role changes.

`--settings` fills in missing global preferences. Choose `context` for extended context and idle compaction (120K tokens, four minutes), `agents` for prewalk, worker and advisor settings, or `display` for timing, cache and token indicators. Adjust them in `/settings`. Web searches can leave the Mac; `--offline` isn't a network firewall.

## What the dashboard measures

**Live sessions** counts requests in flight. These two requests overlap, then finish at different times. Queued work and cached prefixes are separate. Client labels, token reuse, context and rates depend on what the runtime reports.

![Two active requests with separate token counts, speeds and context usage](docs/media/live-sessions.gif)

**Performance** keeps up to an hour in memory. Token rates, generated tokens and request times use lines to show trends across successive readings, not continuous activity between requests. Expand a graph for individual readings. **Recent requests** lists completed work separately. GPU and system RAM overlap on Apple Silicon; don't add them together.

![An OMP request using 73,124 tokens of context, with live cache, performance graphs and recent requests](docs/media/performance.png)

On MLX-Serve, **Request time** needs a completion after monitoring starts. If several finish between samples, the graph labels their mean. **CPU & GPU temperature** plots the hottest sensor in each group on one scale, with fan RPM where available. No `sudo` is needed.

**Loaded** shows the exact profile, architecture, cache limits, parallelism and decoding settings. **Share stats** previews a copyable snapshot without prompts, replies, credentials, paths or client identifiers.

![Qwen4 Cyber settings including MTP, KV precision, prefix cache and output budget](docs/media/model-settings.png)

The full-weight Qwen4 Cyber profile uses MLX-Serve 26.12.4, native multi-token prediction, two request slots, four hot prefixes, a 28 GiB prefix cache and an 84 GiB GPU ceiling. On an M5 Max with 128 GiB, a single cold request with 1,040,384 input tokens and 8,192 reserved for output returned `OK` after about 280 seconds. That tests capacity, not answer quality or two simultaneous million-token requests. A client may compact earlier.

## Other models

`advisor --all` lists model variants and memory estimates. `inventory --all --details` distinguishes installed files from available downloads. The catalog includes Qwen, DeepSeek, GLM, Inkling, Nemotron and Apex, with MLX-Serve, oMLX, llama.cpp, DS4 and Sushi runtimes. Some profiles are experimental. Optional components include Z-Image Turbo, LTX video and GUI integrations.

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

To update, download the new script, stop the monitor, run `python3 roadwarrior.py install --components core`, then reopen the monitor. Rewire the affected models if their client settings changed. Use `--help` on any command for the full options. Model weights and runtimes have their own upstream licenses.
