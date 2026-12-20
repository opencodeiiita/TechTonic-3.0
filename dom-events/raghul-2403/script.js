const keyLabel = document.querySelector('#key');
const codeLabel = document.querySelector('#code');
const historyList = document.querySelector('#history');
const modifiers = document.querySelectorAll('[data-mod]');
const recent = [];

function readableKey(key) {
  return key === ' ' ? 'Space' : key;
}

function updateModifiers(event) {
  for (const modifier of modifiers) {
    modifier.classList.toggle('active', Boolean(event[modifier.dataset.mod]));
  }
}

function renderHistory() {
  historyList.replaceChildren(...recent.map(key => {
    const item = document.createElement('li');
    item.textContent = key;
    return item;
  }));
}

window.addEventListener('keydown', event => {
  keyLabel.textContent = readableKey(event.key);
  codeLabel.textContent = event.code || 'Unknown';
  updateModifiers(event);
  if (!event.repeat) {
    recent.unshift(readableKey(event.key));
    recent.splice(5);
    renderHistory();
  }
});

window.addEventListener('keyup', updateModifiers);
window.addEventListener('blur', () => {
  modifiers.forEach(modifier => modifier.classList.remove('active'));
});
