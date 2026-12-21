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
function chart(metric, format) {
  const list = document.querySelector(`#${metric} ol`);
  const ranked = models.filter(m => Number.isFinite(m[metric]));
  const direction = metric === 'memory' ? 1 : -1;
  ranked.sort((a, b) => direction * (a[metric] - b[metric]));
  const max = metric === 'context' ? 1048576 : Math.max(...ranked.map(m => m[metric]));
  for (const model of ranked) {
    const item = element('li');
    const name = element('span', model.short);
    if (metric === 'context') {
      item.className = model.method;
      const timing = model.elapsed ? ` · ${model.elapsed}` : '';
      name.append(element('small', methods[model.method] + timing));
    }
    const bar = element('i');
    bar.style.setProperty('--pct', `${model[metric] * 100 / max}%`);
    const amount = element('b', format(model));
    if (metric === 'memory') {
      amount.setAttribute('aria-label', `${amount.textContent} GiB physical footprint`);
      const gpu = element('b', model.gpu.toFixed(2), 'gpu');
      gpu.setAttribute('aria-label', `${gpu.textContent} GiB change in system GPU memory`);
      item.append(name, bar, amount, gpu);
    } else {
      item.append(name, bar, amount);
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
chart('speed', m => (m.estimated ? '~' : '') + m.speed.toFixed(2));
chart('memory', m => m.memory.toFixed(2));
chart('context', m => tokens(m.context));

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
