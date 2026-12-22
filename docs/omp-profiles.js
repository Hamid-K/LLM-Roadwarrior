(() => {
  const key = 'roadwarrior-site-theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let preference = 'system';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'dark') preference = saved;
  } catch {}

  function applyTheme() {
    const mode = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
    if (mode === root.dataset.theme) return;
    root.dataset.theme = mode;
  }

  const roleOrder = ['default', 'plan', 'slow', 'advisor', 'task', 'developer',
    'executor', 'vision', 'judge', 'smol', 'tiny', 'memory', 'commit', 'widget',
    'rw_scout', 'rw_sonic', 'rw_review', 'web', 'hybridLocal'];
  const modelNames = {
    'openai-codex/gpt-6.3-astra': 'Astra 6.3',
    'openai-codex/gpt-6.2-astra': 'Astra 6.2',
    'openai-codex/gpt-6-luna': 'Luna 6',
    'google-vertex/gemini-4-neon': 'Neon',
    'google-vertex/gemini-4-carbon': 'Carbon',
    'google-vertex/gemini-4-hydrogen': 'Hydrogen',
    'google-vertex/gemini-3.5-flash-lite': 'Flash Lite 3.5',
    'apple/on-device': 'Apple AFM',
    'web/parallel': 'Parallel web'
  };
  const localNames = {
    roadwarrior_muse_glimmer: 'Glimmer',
    roadwarrior_qwen4_omlx: 'Qwen4 stock',
    roadwarrior_qwen4_cyber: 'Qwen4 Cyber',
    roadwarrior_cyber_frost: 'Cyber-Frost',
    roadwarrior_mistral5_nano: 'Mistral5 Nano',
    roadwarrior_mistral5_flash: 'Mistral5 Flash',
    roadwarrior_deepseek1214_sushi: 'DeepSeek1214',
    roadwarrior_inkling_mtp: 'Inkling Mini'
  };

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function resolveRole(roles, role) {
    let value = roles[role];
    if (value === undefined) return null;
    const visited = new Set([role]);
    let effort;
    while (true) {
      const match = /:([^:]+)$/.exec(value);
      if (effort === undefined && match) effort = match[1];
      const selector = match ? value.slice(0, match.index) : value;
      if (!selector.startsWith('@')) return {selector, effort};
      const next = selector.slice(1);
      if (visited.has(next) || typeof roles[next] !== 'string') {
        throw new Error('Unresolved role alias: ' + value);
      }
      visited.add(next);
      value = roles[next];
    }
  }

  async function renderMatrix() {
    const status = document.getElementById('matrix-status');
    try {
      const response = await fetch('omp-profiles/presets.json');
      if (!response.ok) throw new Error('Catalog HTTP ' + response.status);
      const {modelPresets} = await response.json();
      const names = Object.keys(modelPresets);
      const present = new Set(names.flatMap(name => Object.keys(modelPresets[name].modelRoles)));
      const roles = [...roleOrder.filter(role => present.has(role)),
        ...[...present].filter(role => !roleOrder.includes(role))];
      const heading = element('tr');
      const profileHeading = element('th', 'Profile');
      profileHeading.scope = 'col';
      heading.append(profileHeading);
      for (const role of roles) {
        const th = element('th', role);
        th.scope = 'col';
        heading.append(th);
      }
      const rows = document.createDocumentFragment();
      for (const name of names) {
        const preset = modelPresets[name];
        const tr = element('tr');
        tr.dataset.profile = name;
        const label = element('th', name);
        label.scope = 'row';
        label.append(element('small', 'Base effort: ' + (preset.defaultThinkingLevel ?? 'inherited')));
        tr.append(label);
        for (const role of roles) {
          const td = element('td');
          td.dataset.role = role;
          const resolved = resolveRole(preset.modelRoles, role);
          if (!resolved) {
            td.className = 'matrix-inherit';
            td.textContent = 'Inherit';
            td.title = 'Not assigned by this preset; the effective session or global role applies.';
          } else {
            const {selector, effort} = resolved;
            const provider = selector.split('/')[0];
            const nameLabel = element('span', modelNames[selector] ?? localNames[provider] ?? selector);
            nameLabel.className = 'matrix-model';
            td.className = provider === 'openai-codex' || provider === 'google-vertex' ? 'matrix-cloud' : '';
            td.dataset.selector = selector;
            td.dataset.effort = effort ?? '';
            td.title = 'Assigned: ' + preset.modelRoles[role] + '\nResolved: ' + selector + (effort ? ':' + effort : '');
            td.append(nameLabel, element('small', effort ?? 'Unsuffixed'));
            if (preset.modelRoles[role].startsWith('@')) {
              td.append(element('small', '↳ ' + preset.modelRoles[role]));
            }
          }
          tr.append(td);
        }
        rows.append(tr);
      }
      document.querySelector('#profile-matrix thead').replaceChildren(heading);
      document.querySelector('#profile-matrix tbody').replaceChildren(rows);
      status.textContent = names.length + ' profiles × ' + roles.length + ' roles';
    } catch (error) {
      status.textContent = 'Could not load presets. Download the JSON or reload this page.';
      console.error('OMP profile matrix:', error);
    }
  }

  applyTheme();
  system.addEventListener('change', applyTheme);
  document.addEventListener('DOMContentLoaded', () => {
    renderMatrix();
    const control = document.getElementById('theme');
    if (!control) return;
    control.value = preference;
    if (control.parentElement) control.parentElement.hidden = false;
    control.addEventListener('change', () => {
      preference = control.value;
      applyTheme();
      try { localStorage.setItem(key, preference); } catch {}
    });
  });
})();
