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

const ram = document.getElementById('ram');
const rows = document.querySelectorAll('.guide details');
function filterByMemory() {
  let visible = 0;
  for (const row of rows) {
    row.hidden = Number(ram.value) > 0 && Number(row.dataset.ram) > Number(ram.value);
    if (row.hidden) row.open = false;
    else visible++;
  }
  document.getElementById('model-count').textContent = `${visible} of ${rows.length} family picks`;
}
ram.addEventListener('change', filterByMemory);
filterByMemory();
document.getElementById('filter').hidden = false;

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
