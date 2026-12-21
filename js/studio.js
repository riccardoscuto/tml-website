'use strict';
const pressed = button => button.getAttribute('aria-pressed') === 'true';
const setPressed = (button, on) => button.setAttribute('aria-pressed', String(on));
const all = (root, selector) => Array.from(root.querySelectorAll(selector));

for (const lab of all(document, '.lab')) {
  const tabs = all(lab, '[data-choice]');
  const panels = all(lab, '[data-model]');
  const status = lab.querySelector('[role=status]');
  const hasHashes = lab.classList.contains('large');

  function update(panel) {
    const buttons = all(panel, '[data-bit]');
    const state = buttons.map(button => Number(pressed(button))).join('');
    const image = panel.querySelector('.model img');
    const material = panel.dataset.model;
    const url = 'assets/v2/' + material + state + '.webp';
    if (image.getAttribute('src') !== url) image.src = url;
    const summary = buttons.map(b => b.textContent + (pressed(b) ? ' on' : ' off')).join(', ');
    image.dataset.description ||= image.alt;
    image.alt = image.dataset.description + '. ' + summary;
    status.textContent = image.alt;
  }
  function select(key) {
    if (!tabs.some(t => t.dataset.choice === key)) return;
    for (const tab of tabs) setPressed(tab, tab.dataset.choice === key);
    for (const panel of panels) {
      panel.hidden = panel.dataset.model !== key;
      if (!panel.hidden) update(panel);
    }
  }
  tabs.forEach(tab => tab.addEventListener('click', () => {
    const key = tab.dataset.choice;
    select(key);
    if (hasHashes && location.hash !== '#' + key) location.hash = key;
  }));
  panels.forEach(panel => {
    for (const b of all(panel, '[data-bit]')) b.addEventListener('click', () => {
      setPressed(b, !pressed(b));
      update(panel);
    });
  });
  const fromUrl = () => select(location.hash.slice(1) || tabs[0].dataset.choice);
  if (hasHashes) {
    fromUrl();
    window.addEventListener('hashchange', fromUrl);
  } else select(tabs[0].dataset.choice);
}

for (const button of all(document, '[data-compare]')) {
  button.addEventListener('click', () => {
    setPressed(button, !pressed(button));
    const image = button.closest('article').querySelector('img');
    image.src = 'assets/v2/' + button.dataset.compare + (pressed(button) ? '' : '_before') + '.webp';
    image.alt = button.closest('article').querySelector('h3').textContent + ' with ' +
      button.textContent + (pressed(button) ? ' on' : ' off');
  });
}
const filters = all(document, '[data-filter]');
filters.forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.filter;
  filters.forEach(item => setPressed(item, item === button));
  let count = 0;
  for (const card of all(document, '[data-type]')) {
    card.hidden = key !== 'all' && card.dataset.type !== key;
    if (!card.hidden) count++;
  }
  document.getElementById('filter-info').textContent = count + (count === 1 ? ' preset shown' : ' presets shown');
}));

const clay = document.getElementById('clay');
if (clay) {
  const toggles = all(clay, '[data-value]');
  for (const button of toggles) button.addEventListener('click', () => {
    setPressed(button, !pressed(button));
    const on = toggles.filter(pressed);
    const bits = on.reduce((sum, item) => sum + Number(item.dataset.value), 0);
    const image = clay.querySelector('img');
    image.src = 'assets/v2/tide' + bits + '.webp';
    image.alt = 'Clay detail' + (bits ? ' with ' + on.map(item => item.textContent).join(' and ') : ' alone');
  });
}
