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
  links.append(recipe);
  if (model.release) {
    const scores = element('a', 'Scores ↓');
    scores.href = `#scores-${model.release}`;
    links.append(scores);
  }
  if (model.key === 'qwen4-cyber' || model.key === 'qwen4-cyber-omlx') {
    const compare = element('a', 'Engines ↓');
    compare.href = '#cyber';
    links.append(compare);
  }
  const info = element('div');
  info.append(element('p', model.note));
  const tests = element('p', undefined, 'checks');
  tests.append(element('b', 'Coding · '), model.patch ?? 'No matching local test', element('br'),
    element('b', 'Policy reasoning · '), model.policy ?? 'No matching local test');
  info.append(tests);
  inside.append(info, spec, links);
  const cmd = element('div', undefined, 'cmd');
  const component = model.component ?? model.key;
  cmd.append(element('code', `python3 roadwarrior.py plan --components omp,${component} --variants ${component}=${model.variant}`));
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
const chartSpecs = [
  {id: 'speed', metric: 'speed', format: (value, model) => (model.estimated ? '~' : '') + value.toFixed(2)},
  {id: 'memory', metric: 'gpuDelta', format: value => value.toFixed(2)},
  {id: 'context', metric: 'context', format: tokens}
];
const chartSearch = document.getElementById('chart-search');
const chartOrder = document.getElementById('chart-order');
const testWindow = document.getElementById('test-window');
const collator = new Intl.Collator('en', {numeric: true, sensitivity: 'base'});
for (const chart of chartSpecs) {
  const {id, metric, format} = chart;
  const list = chart.list = document.querySelector(`#${id} ol`);
  chart.records = [];
  chart.empty = element('p', 'No matching measurements for these filters.', 'muted');
  list.after(chart.empty);
  const ranked = models.filter(model => Number.isFinite(model[metric]));
  const scale = id === 'context' ? 1048576 : Math.max(...ranked.map(model => model[metric]));
  for (const model of ranked) {
    const item = element('li');
    const name = element('span', model.name);
    const engine = element('small', `${model.runtime} · ${model.variant}`, 'engine');
    name.append(engine);
    if (id === 'context') {
      item.className = model.method ?? '';
      const timing = model.elapsed ? ` · ${model.elapsed}` : '';
      name.append(element('small', `${methods[model.method] ?? 'Observed'}${timing}`));
    } else {
      item.dataset.window = model.serverWindow;
      name.append(element('small', `${tokens(model.inputTokens)} input · ${tokens(model.serverWindow)} server limit`));
    }
    const bar = element('i');
    const value = model[metric];
    bar.style.setProperty('--pct', `${value * 100 / scale}%`);
    const amount = element('b', format(value, model));
    item.append(name, bar, amount);
    if (id === 'memory') {
      amount.setAttribute('aria-label', `${amount.textContent} GiB increase in system GPU memory`);
      const process = element('b', model.processGiB.toFixed(2), 'process');
      process.setAttribute('aria-label', `${process.textContent} GiB macOS process footprint`);
      item.append(process);
    }
    const words = [model.key, model.name, model.short, model.runtime, model.variant].join(' ').toLowerCase();
    chart.records.push({item, model, words});
  }
  const missing = models.filter(model => !Number.isFinite(model[metric]));
  if (missing.length) {
    const details = element('details', undefined, 'missing');
    details.append(element('summary', `No matching measurement · ${missing.length} routes`),
      element('p', missing.map(model => `${model.name} (${model.runtime ?? 'runtime not recorded'})`).join(' · ')));
    list.after(details);
  }
}
function orderCharts() {
  const order = chartOrder.value;
  for (const {id, records, metric, list} of chartSpecs) {
    records.sort(({model: a}, {model: b}) => {
      const byName = collator.compare(a.name, b.name);
      const byRuntime = collator.compare(a.runtime, b.runtime);
      const byMetric = id === 'memory' ? a[metric] - b[metric] : b[metric] - a[metric];
      if (order === 'runtime') return byRuntime || byName || byMetric;
      if (order === 'model') return byName || byRuntime || byMetric;
      return byMetric || byName || byRuntime;
    });
    list.replaceChildren(...records.map(record => record.item));
  }
}
function filterCharts() {
  const terms = chartSearch.value.toLowerCase().trim().split(/\s+/);
  for (const {records, empty} of chartSpecs) {
    let count = 0;
    for (const {item, words} of records) {
      item.hidden = !terms.every(term => words.includes(term)) ||
        (item.dataset.window !== undefined && testWindow.value !== '' && item.dataset.window !== testWindow.value);
      if (!item.hidden) count++;
    }
    empty.hidden = count > 0;
  }
}
const limits = new Set(models.map(m => m.serverWindow).filter(Number.isFinite));
for (const limit of [...limits].sort((a, b) => a - b)) {
  testWindow.add(new Option(tokens(limit), String(limit)));
}
chartSearch.addEventListener('input', filterCharts);
chartOrder.addEventListener('change', orderCharts);
testWindow.addEventListener('change', filterCharts);
orderCharts();
filterCharts();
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
