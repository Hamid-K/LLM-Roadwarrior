import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { lookup } from "@oh-my-pi/pi-coding-agent/config/registry";

// Model presets carry roles, not retry chains. Only affect sessions on one
// of the published hybrid presets. OMP still owns retries and cooldowns.
const hybrid = /^(?:(?:Glimmer|Qwen4|Qwen4-Cyber|Cyber-Frost|Mistral5-Nano|Mistral5-Flash|DeepSeek1214)-(?:Astra|Blue)|Hybrid(?:-Low-Refusal)?)$/;
const blue = "openai-codex/gpt-6-astra:xhigh";

export default function advisorPresets(pi: ExtensionAPI) {
  const settings = pi.pi.settings;
  const roles = lookup("modelRoles")!;
  const chains = lookup("retry.fallbackChains")!;
  let applied: Record<string, string[]> | undefined;

  function release() {
    if (!applied) return;
    const current = chains.get(settings);
    const owned = Object.entries(applied).every(([key, values]) =>
      current[key]?.length === values.length && values.every((v, i) => current[key][i] === v));
    applied = undefined;
    if (owned) chains.clearOverride(settings);
  }

  function sync() {
    const name = settings.sessionModelPreset?.preset ?? "";
    const selected = roles.get(settings);
    const primary = selected.advisor;
    const main = selected.default?.split(":")[0];
    const cloudFirst = name === "Hybrid-Low-Refusal";
    // Blue presets use @default:level for slow. Retry entries need a concrete
    // provider/model:level, not the role alias or the primary's effort.
    const local = cloudFirst ? selected.hybridLocal : name === "Hybrid" ? selected.plan :
      selected.slow?.replace(/^@default(?=:|$)/, main);
    if (!hybrid.test(name) || !/^openai-codex\/gpt-6\.3-astra:(?:high|xhigh)$/.test(primary) ||
        !local?.startsWith("roadwarrior_") || (!cloudFirst && local.split(":")[0] !== main)) {
      release();
      return;
    }
    if (applied?.advisor[1] === local && Boolean(applied[primary]) === cloudFirst) return;
    release();
    if (chains.provenance(settings) === "runtime") return;
    const advisor = [blue, local];
    applied = { advisor };
    if (cloudFirst) {
      // Preserve the cloud-first preset's provider policy. OMP looks up
      // exact selectors before provider wildcards, then named roles.
      applied["openai-codex/*"] = [local];
      applied[primary] = advisor;
    }
    chains.override(settings, applied);
  }

  const unsubscribe = roles.listen(settings, sync);
  pi.on("session_start", sync);
  pi.on("session_switch", sync);
  pi.on("session_shutdown", () => {
    unsubscribe();
    release();
  });
}
