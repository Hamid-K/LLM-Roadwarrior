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

  applyTheme();
  system.addEventListener('change', applyTheme);
  document.addEventListener('DOMContentLoaded', () => {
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
