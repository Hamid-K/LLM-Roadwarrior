# OMP model profiles

31 presets for Oh My Pi. [Open the interactive matrix and guide](https://hamid-k.github.io/LLM-Roadwarrior/omp-profiles.html).

- [presets.json](presets.json): model roles and reasoning defaults. No credentials, endpoints or tool permissions.
- [advisor-presets.ts](advisor-presets.ts): optional advisor fallback extension. Review before installing.

## Full profile matrix

Aliases are resolved below. **Inherit** means the preset does not assign that role; **unsuffixed** means the selector has no explicit reasoning level. Base effort is the preset’s default thinking level. Scroll horizontally to see every role.

| Preset | Base effort | `default` | `plan` | `slow` | `advisor` | `task` | `developer` | `executor` | `vision` | `judge` | `smol` | `tiny` | `memory` | `commit` | `widget` | `rw_scout` | `rw_sonic` | `rw_review` | `web` | `hybridLocal` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `Qwen4-Cyber-Local` | high | Qwen4 Cyber · high | Qwen4 Cyber · xhigh | Qwen4 Cyber · xhigh | Qwen4 Cyber · xhigh | Qwen4 Cyber · high | Qwen4 Cyber · high | Qwen4 Cyber · low | Qwen4 Cyber · high | Qwen4 Cyber · unsuffixed | Qwen4 Cyber · low | Qwen4 Cyber · off | Qwen4 Cyber · off | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · xhigh | Inherit | Inherit |
| `Qwen4-Cyber-Astra` | high | Qwen4 Cyber · high | Qwen4 Cyber · xhigh | Qwen4 Cyber · xhigh | Astra 6.3 · xhigh | Qwen4 Cyber · high | Qwen4 Cyber · high | Qwen4 Cyber · low | Qwen4 Cyber · high | Qwen4 Cyber · unsuffixed | Qwen4 Cyber · low | Qwen4 Cyber · off | Qwen4 Cyber · off | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · xhigh | Inherit | Inherit |
| `Qwen4-Cyber-Blue` | high | Qwen4 Cyber · high | Qwen4 Cyber · xhigh | Qwen4 Cyber · xhigh | Astra 6.3 · high | Qwen4 Cyber · high | Qwen4 Cyber · high | Qwen4 Cyber · low | Qwen4 Cyber · high | Qwen4 Cyber · unsuffixed | Qwen4 Cyber · low | Qwen4 Cyber · off | Qwen4 Cyber · off | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · low | Qwen4 Cyber · xhigh | Inherit | Inherit |
| `Generic-OpenAI` | high | Astra 6.3 · high | Astra 6.3 · xhigh | Astra 6.3 · xhigh | Astra 6.3 · xhigh | Luna 6 · high | Inherit | Inherit | Astra 6.3 · high | Luna 6 · unsuffixed | Luna 6 · low | Luna 6 · low | Luna 6 · low | Luna 6 · low | Luna 6 · low | Inherit | Inherit | Inherit | Parallel web · unsuffixed | Inherit |
| `Hybrid` | high | Qwen4 Cyber · high | Qwen4 Cyber · xhigh | Astra 6.2 · high | Astra 6.3 · xhigh | Qwen4 Cyber · high | Inherit | Inherit | Qwen4 Cyber · high | Luna 6 · unsuffixed | Qwen4 Cyber · low | Qwen4 Cyber · off | Qwen4 Cyber · off | Qwen4 Cyber · low | Qwen4 Cyber · low | Inherit | Inherit | Inherit | Parallel web · unsuffixed | Inherit |
| `Hybrid-Low-Refusal` | high | Astra 6.3 · high | Astra 6.3 · xhigh | Astra 6.3 · xhigh | Astra 6.3 · xhigh | Luna 6 · high | Inherit | Inherit | Astra 6.3 · high | Luna 6 · unsuffixed | Luna 6 · low | Luna 6 · low | Luna 6 · low | Luna 6 · low | Luna 6 · low | Inherit | Inherit | Inherit | Parallel web · unsuffixed | Qwen4 Cyber · high |
| `Avanza` | medium | Neon · medium | Neon · high | Neon · high | Carbon · high | Astra 6.3 · high | Astra 6.3 · high | Hydrogen · low | Hydrogen · high | Flash Lite 3.5 · unsuffixed | Flash Lite 3.5 · low | Flash Lite 3.5 · low | Flash Lite 3.5 · low | Flash Lite 3.5 · low | Flash Lite 3.5 · low | Flash Lite 3.5 · low | Astra 6.3 · high | Neon · high | Inherit | Inherit |
| `Glimmer-Local` | high | Glimmer · high | Glimmer · xhigh | Glimmer · xhigh | Glimmer · xhigh | Glimmer · high | Glimmer · high | Glimmer · low | Glimmer · high | Glimmer · unsuffixed | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · xhigh | Inherit | Inherit |
| `Glimmer-Astra` | high | Glimmer · high | Glimmer · xhigh | Glimmer · xhigh | Astra 6.3 · xhigh | Glimmer · high | Glimmer · high | Glimmer · low | Glimmer · high | Glimmer · unsuffixed | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · xhigh | Inherit | Inherit |
| `Glimmer-Blue` | high | Glimmer · high | Glimmer · xhigh | Glimmer · xhigh | Astra 6.3 · high | Glimmer · high | Glimmer · high | Glimmer · low | Glimmer · high | Glimmer · unsuffixed | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · low | Glimmer · xhigh | Inherit | Inherit |
| `Qwen4-Local` | high | Qwen4 stock · high | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Qwen4 stock · high | Qwen4 stock · high | Qwen4 stock · low | Qwen4 stock · high | Qwen4 stock · unsuffixed | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · xhigh | Inherit | Inherit |
| `Qwen4-Astra` | high | Qwen4 stock · high | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Astra 6.3 · xhigh | Qwen4 stock · high | Qwen4 stock · high | Qwen4 stock · low | Qwen4 stock · high | Qwen4 stock · unsuffixed | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · xhigh | Inherit | Inherit |
| `Qwen4-Blue` | high | Qwen4 stock · high | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Astra 6.3 · high | Qwen4 stock · high | Qwen4 stock · high | Qwen4 stock · low | Qwen4 stock · high | Qwen4 stock · unsuffixed | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · xhigh | Inherit | Inherit |
| `Cyber-Frost-Local` | high | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Inherit | Inherit |
| `Cyber-Frost-Astra` | high | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Astra 6.3 · xhigh | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Inherit | Inherit |
| `Cyber-Frost-Blue` | high | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Astra 6.3 · high | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Cyber-Frost · unsuffixed | Inherit | Inherit |
| `Mistral5-Nano-Local` | high | Mistral5 Nano · high | Mistral5 Nano · max | Mistral5 Nano · max | Mistral5 Nano · max | Mistral5 Nano · high | Mistral5 Nano · high | Mistral5 Nano · low | Mistral5 Nano · high | Mistral5 Nano · unsuffixed | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · max | Inherit | Inherit |
| `Mistral5-Nano-Astra` | high | Mistral5 Nano · high | Mistral5 Nano · max | Mistral5 Nano · max | Astra 6.3 · xhigh | Mistral5 Nano · high | Mistral5 Nano · high | Mistral5 Nano · low | Mistral5 Nano · high | Mistral5 Nano · unsuffixed | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · max | Inherit | Inherit |
| `Mistral5-Nano-Blue` | high | Mistral5 Nano · high | Mistral5 Nano · max | Mistral5 Nano · max | Astra 6.3 · high | Mistral5 Nano · high | Mistral5 Nano · high | Mistral5 Nano · low | Mistral5 Nano · high | Mistral5 Nano · unsuffixed | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · max | Inherit | Inherit |
| `DeepSeek1214-Local` | high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · low | DeepSeek1214 · high | DeepSeek1214 · unsuffixed | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · high | Inherit | Inherit |
| `DeepSeek1214-Astra` | high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · high | Astra 6.3 · xhigh | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · low | DeepSeek1214 · high | DeepSeek1214 · unsuffixed | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · high | Inherit | Inherit |
| `DeepSeek1214-Blue` | high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · high | Astra 6.3 · high | DeepSeek1214 · high | DeepSeek1214 · high | DeepSeek1214 · low | DeepSeek1214 · high | DeepSeek1214 · unsuffixed | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · low | DeepSeek1214 · high | Inherit | Inherit |
| `Mistral5-Flash-Local` | high | Mistral5 Flash · high | Mistral5 Flash · max | Mistral5 Flash · max | Mistral5 Flash · max | Mistral5 Flash · high | Mistral5 Flash · high | Mistral5 Flash · low | Mistral5 Flash · high | Mistral5 Flash · unsuffixed | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · max | Inherit | Inherit |
| `Mistral5-Flash-Astra` | high | Mistral5 Flash · high | Mistral5 Flash · max | Mistral5 Flash · max | Astra 6.3 · xhigh | Mistral5 Flash · high | Mistral5 Flash · high | Mistral5 Flash · low | Mistral5 Flash · high | Mistral5 Flash · unsuffixed | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · max | Inherit | Inherit |
| `Mistral5-Flash-Blue` | high | Mistral5 Flash · high | Mistral5 Flash · max | Mistral5 Flash · max | Astra 6.3 · high | Mistral5 Flash · high | Mistral5 Flash · high | Mistral5 Flash · low | Mistral5 Flash · high | Mistral5 Flash · unsuffixed | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · low | Mistral5 Flash · max | Inherit | Inherit |
| `Glimmer-Duo-local` | high | Glimmer · high | Glimmer · xhigh | Glimmer · xhigh | Glimmer · xhigh | Glimmer · high | Glimmer · high | Glimmer · low | Glimmer · high | Glimmer · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Glimmer · low | Glimmer · low | Glimmer · xhigh | Inherit | Inherit |
| `Glimmer-Inkling-Duo-local` | high | Glimmer · high | Glimmer · xhigh | Glimmer · xhigh | Glimmer · xhigh | Glimmer · high | Glimmer · high | Inkling Mini · low | Glimmer · high | Glimmer · unsuffixed | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Glimmer · xhigh | Inherit | Inherit |
| `Qwen4-Duo-local` | high | Qwen4 stock · high | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Qwen4 stock · high | Qwen4 stock · high | Qwen4 stock · low | Qwen4 stock · high | Qwen4 stock · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Qwen4 stock · low | Qwen4 stock · low | Qwen4 stock · xhigh | Inherit | Inherit |
| `Qwen4-Inkling-Duo-local` | high | Qwen4 stock · high | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Qwen4 stock · xhigh | Qwen4 stock · high | Qwen4 stock · high | Inkling Mini · low | Qwen4 stock · high | Qwen4 stock · unsuffixed | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Qwen4 stock · xhigh | Inherit | Inherit |
| `Mistral5-Nano-Duo-local` | high | Mistral5 Nano · high | Mistral5 Nano · max | Mistral5 Nano · max | Mistral5 Nano · max | Mistral5 Nano · high | Mistral5 Nano · high | Mistral5 Nano · low | Mistral5 Nano · high | Mistral5 Nano · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Apple AFM · unsuffixed | Mistral5 Nano · low | Mistral5 Nano · low | Mistral5 Nano · max | Inherit | Inherit |
| `Mistral5-Nano-Inkling-Duo-local` | high | Mistral5 Nano · high | Mistral5 Nano · max | Mistral5 Nano · max | Mistral5 Nano · max | Mistral5 Nano · high | Mistral5 Nano · high | Inkling Mini · low | Mistral5 Nano · high | Mistral5 Nano · unsuffixed | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Inkling Mini · low | Mistral5 Nano · max | Inherit | Inherit |

## What the roles do

| Role | Job |
|---|---|
| `default` | Main assistant: chat, file edits and tools. |
| `plan` | Planning mode: work out an approach before implementation. |
| `slow` | Harder reasoning tasks explicitly routed to this role. |
| `task` | Default model for delegated subagents; agent overrides take precedence. |
| `smol` | Quick helper work and lightweight background tasks. |
| `tiny` | Small jobs such as titles and optional tool-step captions. |
| `memory` | Summarizes information for memory features; some backends use default or smol instead. |
| `commit` | Drafts commit messages and summaries of code changes. |
| `widget` | Live progress displays for background jobs. |
| `vision` | Image understanding, including screenshots. |
| `advisor` | Optional second-model review; enable separately with `/advisor on`. |
| `judge` | Classify, score or choose between options. |
| `web` | Search service used by web-search requests. |
| `developer`* | Coding agents configured to use `@developer`. |
| `executor`* | Short implementation or execution tasks routed to `@executor`. |
| `rw_scout`* | Codebase exploration and file discovery. |
| `rw_sonic`* | Mechanical edits and data collection. |
| `rw_review`* | Code-review or security-review agents. |
| `hybridLocal`* | Local backup used by the cloud-first extension. |

*Custom roles in this collection, not automatic OMP features. Agents or extensions must explicitly use them.

## Main-model families

Glimmer, stock Qwen4, Qwen4 Cyber, Cyber-Frost, Mistral5 Nano, DeepSeek1214 and Mistral5 Flash each have Local, Astra and Blue presets. Local keeps review on the main model; Astra and Blue use Astra 6.3 at xhigh and high effort respectively.

Qwen4 Cyber is refusal-reduced; Cyber-Frost is a cyber-focused post-train. Neither label guarantees fewer refusals or better answers. Cyber-Frost always reasons; its local selectors leave effort unspecified. No Inkling duo is offered for either model: RoadWarrior currently admits Inkling pairs only with Glimmer, stock Qwen4 and Nano.

## Setup

1. Install and start the required local models in RoadWarrior; sign in to cloud providers separately. Check selectors with `omp models ls --json`.
2. Back up `~/.omp/agent/config.yml` (or your active profile’s config). Merge only the presets you want under the existing `modelPresets` key. Convert JSON to YAML if needed; do not replace the whole config or duplicate the key. Compare same-name entries before changing them.
3. Check `omp config get modelPresets --json`, then launch one run with `omp --preset Glimmer-Local`. This does not change the startup default. `--profile` selects a separate OMP home, not a model preset.

`/modelpreset switch NAME` switches the current session and normal global startup preset, not other running sessions. Loading models in RoadWarrior does not select an OMP preset.

RoadWarrior rc.21’s `omp-presets --presets all` installs only **four** bundled presets. It does not import this collection. The downloaded `Hybrid` assigns a cloud advisor; the bundled version keeps that advisor local. The downloaded `Qwen4-Cyber-Local` also assigns the five custom coding and review roles.

### Local pairs

`-Duo-local` uses Apple’s on-device model for small jobs; it starts on demand and has an 8,192-token window. `-Inkling-Duo-local` uses a separate Inkling MTP server with a 32,768-token window. Both models must fit in available memory. Do not use `--offline` for these pairs or cloud-advisor presets: it restricts helpers to the main provider, but is not a network firewall.

### Advisor fallback

The optional extension tries Astra 6.3, then `gpt-6-astra:xhigh`, then the preset’s local model on eligible request failures. It recognizes the published Astra, Blue and Hybrid names and their expected role assignments. Blue is a preset name: its primary advisor is Astra 6.3 at high effort, not a different model.

Save the reviewed extension as `~/.omp/agent/extensions/advisor-presets.ts` and reopen OMP once. Do not overwrite another extension or combine retry policies blindly. Enable review explicitly with `/advisor on`; check `/advisor status`. Cloud review sends conversation and tool activity to the provider.

## Avanza: trading assistance

Gemini-led research, paper trading and human-reviewed workflows. Low refusal is a selection goal, not a tested guarantee. Astra remains assigned to coding and delegated tasks; keep those tasks out of live order submission. Requires Google Vertex and Codex accounts. The preset does not connect to a broker, authorize trades or enforce limits.

**Not for unattended live orders.** [OpenAI restricts high-stakes financial actions without human review](https://openai.com/policies/usage-policies/). [Anthropic requires qualified human review of high-risk financial recommendations](https://www.anthropic.com/legal/aup). Do not use either as an unattended trading executor. These rules do not prohibit all trading research or coding.

**Soft refusals:** an HTTP-success response can contain a disclaimer or advice instead of the requested action. Missing action data is a failure, not a completed trade. Require human approval and a broker acknowledgement; do not automatically reroute a policy refusal to another model.
