import type { ExtensionAPI } from "@oh-my-pi/pi-coding-agent";
import { lookup } from "@oh-my-pi/pi-coding-agent/config/registry";

type Roles = Record<string, string | undefined>;
type ChainMap = Record<string, string[]>;
type Policy = "local" | { modelFallback: true; chains: ChainMap } | undefined;
type Setting = {
  get(settings: object): unknown;
  provenance(settings: object): string;
  override(settings: object, value: unknown): void;
  clearOverride(settings: object): void;
};

const BLUE = "openai-codex/gpt-6-astra:xhigh";
const HYBRID = /^(?:(?:Glimmer|Qwen4|Qwen4-Cyber|Cyber-Frost|Mistral5-Nano|Mistral5-Flash|DeepSeek1214)-(?:Astra|Blue)|Hybrid(?:-Low-Refusal)?)$/;
const ASTRA = /^openai-codex\/gpt-6\.3-astra:(?:high|xhigh)$/;
const LOCAL_PROVIDER = /^roadwarrior_[a-z0-9_]+\/[^:,\s]+(?::[a-z]+)?$/;

export function isLocalPresetName(name: string): boolean {
  return /-local$/i.test(name);
}

function isLocalModel(model: string | undefined): model is string {
  return !!model && LOCAL_PROVIDER.test(model);
}

/** Resolve only catalogued, explicit cloud-advisor hybrids; role contents guard
 * against treating the bundled, local-advisor Hybrid preset as cloud-backed. */
export function policyFor(name: string, roles: Roles): Policy {
  if (isLocalPresetName(name) || name === "Avanza") return "local";
  if (!HYBRID.test(name) || !ASTRA.test(roles.advisor ?? "")) return undefined;

  const main = roles.default?.split(":")[0];
  const cloudFirst = name === "Hybrid-Low-Refusal";
  const candidate = cloudFirst ? roles.hybridLocal : name === "Hybrid" ? roles.plan :
    roles.slow?.replace(/^@default(?=:|$)/, main ?? "");
  if (!main || !isLocalModel(candidate)) return undefined;
  if (cloudFirst ? !main.startsWith("openai-codex/") : candidate.split(":")[0] !== main) return undefined;

  const advisor = [BLUE, candidate];
  const chains: ChainMap = { advisor };
  if (cloudFirst) {
    chains["openai-codex/*"] = [candidate];
    chains[roles.advisor!] = advisor;
  }
  return { modelFallback: true, chains };
}

// OMP merges record settings by key. An empty object leaves inherited
// destinations live, and omitted model-kind lists enable built-in backups.
function maskChains(inherited: ChainMap, policy: Exclude<Policy, undefined>): ChainMap {
  const chains: ChainMap = {};
  for (const key of Object.keys(inherited)) chains[key] = [];
  if (policy !== "local") return Object.assign(chains, policy.chains);
  for (const key of ["judge", "web", "image", "speech", "dictation"]) chains[key] = [];
  return chains;
}

function equal(a: unknown, b: unknown) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const left = a as ChainMap, right = b as ChainMap;
  return Object.keys(left).length === Object.keys(right).length &&
    Object.entries(left).every(([key, values]) => values.length === right[key]?.length &&
      values.every((value, i) => value === right[key][i]));
}

/** Owns only the values it installs. A release never clears a changed runtime
 * value; inherited values are restored by clearing the temporary override. */
export function createPolicyController(settings: object, definitions: {
  modelFallback: Setting; contextPromotion: Setting; fallbackChains: Setting;
}) {
  const owned = new Map<Setting, { value: unknown; previous: unknown; runtime: boolean }>();
  let syncing = false;

  function restore() {
    for (const [definition, installed] of owned) {
      if (definition.provenance(settings) !== "runtime" || !equal(definition.get(settings), installed.value)) continue;
      if (installed.runtime) definition.override(settings, installed.previous);
      else definition.clearOverride(settings);
    }
    owned.clear();
  }

  function install(definition: Setting, value: unknown) {
    const runtime = definition.provenance(settings) === "runtime";
    owned.set(definition, { value, runtime, previous: definition.get(settings) });
    definition.override(settings, value);
  }

  function sync(policy: Policy) {
    if (syncing) return;
    const { modelFallback, contextPromotion, fallbackChains } = definitions;
    const protectedMode = policy === "local";
    const chains = policy && maskChains(fallbackChains.get(settings) as ChainMap, policy);
    if (policy && owned.size && [...owned.keys()].every(key => key.provenance(settings) === "runtime") &&
        modelFallback.get(settings) === !protectedMode && equal(fallbackChains.get(settings), chains) &&
        (protectedMode ? owned.has(contextPromotion) && !contextPromotion.get(settings) : !owned.has(contextPromotion))) return;
    syncing = true;
    try {
      restore();
      if (!policy) return;
      const next = maskChains(fallbackChains.get(settings) as ChainMap, policy);
      if (protectedMode) {
        // A pre-existing runtime chain must not defeat a protected preset.
        install(modelFallback, false);
        install(contextPromotion, false);
        install(fallbackChains, next);
      } else if (![modelFallback, fallbackChains].some(key => key.provenance(settings) === "runtime")) {
        install(fallbackChains, next);
        install(modelFallback, true);
      }
    } finally {
      syncing = false;
    }
  }
  return { sync, release: () => sync(undefined) };
}

export default function presetRouting(pi: ExtensionAPI) {
  const settings = pi.pi.settings;
  const roles = lookup("modelRoles")!;
  const modelFallback = lookup("retry.modelFallback")!;
  const contextPromotion = lookup("contextPromotion.enabled")!;
  const fallbackChains = lookup("retry.fallbackChains")!;
  const controller = createPolicyController(settings, { modelFallback, contextPromotion, fallbackChains });

  function sync() {
    const name = settings.sessionModelPreset?.preset ?? "";
    controller.sync(policyFor(name, roles.get(settings)));
  }

  const listeners = [roles.listen(settings, sync)];
  const protect = () => {
    const name = settings.sessionModelPreset?.preset ?? "";
    if (isLocalPresetName(name) || name === "Avanza") controller.sync("local");
  };
  for (const key of [modelFallback, contextPromotion, fallbackChains]) {
    listeners.push(key.listen(settings, protect));
  }
  pi.on("session_start", sync);
  pi.on("session_switch", sync);
  // Startup can substitute an available provider before retry policy is bound.
  // Never send a protected turn on that substitute, including a resumed one.
  pi.on("before_agent_start", (_event, ctx) => {
    const name = settings.sessionModelPreset?.preset ?? "";
    if (!isLocalPresetName(name) && name !== "Avanza") return;
    sync();
    const model = ctx.model;
    const selector = model && `${model.provider}/${model.id}`;
    const allowed = name === "Avanza" ? selector === "google-vertex/gemini-4-neon" :
      isLocalModel(selector) || selector === "apple/on-device";
    if (!allowed) {
      ctx.abort();
      ctx.ui.notify(`Blocked unexpected model for ${name}. Check the selected model and preset.`, "error");
    }
  });
  pi.on("session_shutdown", () => {
    for (const unsubscribe of listeners) unsubscribe();
    controller.release();
  });
}
