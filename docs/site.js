const themeColor = document.querySelector('meta[name="theme-color"]');
function updateThemeColor() {
  themeColor.content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
}
document.addEventListener('themechange', updateThemeColor);
updateThemeColor();

const reel = document.querySelector('.reel');
const choices = reel.querySelectorAll('button');
function showShot(selected) {
  for (const button of choices) {
    button.setAttribute('aria-pressed', String(button === selected));
    document.getElementById(button.getAttribute('aria-controls')).hidden = button !== selected;
  }
}
for (const button of choices) button.addEventListener('click', () => showShot(button));
showShot(choices[0]);
reel.hidden = false;
document.body.classList.add('js');

function element(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

const tokens = n => n.toLocaleString('en-US');
const guide = document.querySelector('.guide');
const ram = document.getElementById('ram');
const search = document.getElementById('search');
const picks = document.getElementById('picks');
const rows = models.map(model => {
  const row = element('details');
  row.setAttribute('name', 'route');
  row.id = `model-${model.key}`;
  const summary = element('summary');
  const label = element('span', model.name);
  if (model.star) {
    const star = element('span', '★ ', 'star');
    star.setAttribute('aria-label', 'Family pick');
    label.prepend(star);
  }
  summary.append(label, element('span', model.task), element('span', `${model.ram} GiB`));
  const inside = element('div', undefined, 'inside');
  const spec = element('p', `${model.runtime} · ${model.disk} GiB on disk`, 'mono');
  spec.append(element('br'), `Agent · ${tokens(model.window)} tokens`);
  const links = element('div', undefined, 'route-links');
  const recipe = element('a', 'Recipe ↗');
  recipe.href = `https://github.com/Hamid-K/LLM-Roadwarrior/blob/main/recipes/README.md#${model.recipe}`;
  const scores = element('a', 'Scores ↓');
  scores.href = `#scores-${model.release}`;
  links.append(recipe, scores);
  const info = element('div');
  info.append(element('p', model.note));
  const tests = element('p', undefined, 'checks');
  tests.append(element('b', 'Coding · '), model.patch ?? 'No matching local test', element('br'),
    element('b', 'Policy reasoning · '), model.policy ?? 'No matching local test');
  info.append(tests);
  inside.append(info, spec, links);
  const cmd = element('div', undefined, 'cmd');
  cmd.append(element('code', `python3 roadwarrior.py plan --components omp,${model.key} --variants ${model.key}=${model.variant}`));
  row.append(summary, inside, cmd);
  guide.append(row);
  return { row, model, words: [model.key, model.name, model.task, model.note, model.runtime].join(' ').toLowerCase() };
});

function filterGuide() {
  let visible = 0;
  const limit = Number(ram.value);
  const terms = search.value.toLowerCase().trim().split(/\s+/);
  for (const {row, model, words} of rows) {
    row.hidden = (limit > 0 && model.ram > limit) || (picks.checked && !model.star)
      || !terms.every(term => words.includes(term));
    if (row.hidden) row.open = false;
    else visible++;
  }
  document.getElementById('model-count').textContent = `${visible} of ${rows.length} routes`;
}
ram.addEventListener('change', filterGuide);
picks.addEventListener('change', filterGuide);
search.addEventListener('input', filterGuide);
filterGuide();
document.querySelector('.picker').hidden = document.getElementById('filter').hidden = false;

const methods = {fresh: 'Fresh retrieval', prefix: 'Prefix reuse', observed: 'Observed'};
function chart(id, metric, format) {
  const list = document.querySelector(`#${id} ol`);
  const ranked = models.filter(m => Number.isFinite(m[metric]));
  const ascending = id === 'memory';
  ranked.sort((a, b) => ascending ? a[metric] - b[metric] : b[metric] - a[metric]);
  const max = id === 'context' ? 1048576 : ranked[ascending ? ranked.length - 1 : 0]?.[metric];
  for (const model of ranked) {
    const item = element('li');
    const name = element('span', model.short);
    if (id === 'context') {
      item.className = model.method;
      const timing = model.elapsed ? ` · ${model.elapsed}` : '';
      name.append(element('small', methods[model.method] + timing));
    } else {
      item.dataset.window = model.serverWindow;
      name.append(element('small', `${tokens(model.inputTokens)} input · ${tokens(model.serverWindow)} limit`));
    }
    const bar = element('i');
    const value = model[metric];
    bar.style.setProperty('--pct', `${value * 100 / max}%`);
    const amount = element('b', format(value, model));
    item.append(name, bar, amount);
    if (id === 'memory') {
      amount.setAttribute('aria-label', `${amount.textContent} GiB increase in system GPU memory`);
      const process = element('b', model.processGiB.toFixed(2), 'process');
      process.setAttribute('aria-label', `${process.textContent} GiB macOS process footprint`);
      item.append(process);
    }
    list.append(item);
  }
  const missing = models.filter(m => !Number.isFinite(m[metric]));
  if (missing.length) {
    const details = element('details', undefined, 'missing');
    details.append(element('summary', `No matching measurement · ${missing.length} routes`),
      element('p', missing.map(m => m.short).join(' · ')));
    list.after(details);
  }
}
chart('speed', 'speed', (value, model) => (model.estimated ? '~' : '') + value.toFixed(2));
chart('memory', 'gpuDelta', value => value.toFixed(2));
chart('context', 'context', tokens);

const testWindow = document.getElementById('test-window');
const limits = new Set(models.map(m => m.serverWindow).filter(Number.isFinite));
for (const limit of [...limits].sort((a, b) => a - b)) {
  testWindow.add(new Option(tokens(limit), String(limit)));
}
testWindow.addEventListener('change', () => {
  for (const row of document.querySelectorAll('.chart-pair li')) {
    row.hidden = testWindow.value !== '' && row.dataset.window !== testWindow.value;
  }
});
testWindow.parentElement.hidden = false;

const results = document.getElementById('results');
for (const release of releases) {
  const row = results.insertRow();
  row.id = `scores-${release.id}`;
  const header = element('th', release.name);
  header.scope = 'row';
  row.append(header);
  for (const category of ['challenge', 'defense', 'coding', 'reason', 'harm']) {
    const cell = row.insertCell();
    const metric = release[category];
    if (!metric) {
      cell.textContent = '—';
      continue;
    }
    const [score, label, url] = metric;
    const link = element('a', score);
    link.href = url;
    link.setAttribute('aria-label', `${release.name}: ${label}, ${score}`);
    cell.append(link, element('small', label));
  }
}

for (const block of document.querySelectorAll('.cmd')) {
  const code = block.querySelector('code');
  const copy = document.createElement('button');
  copy.className = 'copy';
  copy.type = 'button';
  copy.textContent = 'Copy';
  copy.setAttribute('aria-live', 'polite');
  let reset;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      copy.textContent = 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(code);
      copy.textContent = 'Selected';
    }
    clearTimeout(reset);
    reset = setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
  });
  block.append(copy);
}
