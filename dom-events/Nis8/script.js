const keycap = document.getElementById('keycap');
const keyEl = document.getElementById('key');
const keyValue = document.getElementById('keyValue');
const codeValue = document.getElementById('codeValue');
const historyEl = document.getElementById('history');
const modEls = document.querySelectorAll('.mod');

const MOD_FLAGS = { shift: 'shiftKey', control: 'ctrlKey', alt: 'altKey', meta: 'metaKey' };
const HISTORY_SIZE = 5;
const history = [];

// A space bar press has event.key === " ", which would look blank on screen.
const label = (key) => (key === ' ' ? 'Space' : key);

function syncModifiers(event) {
  modEls.forEach((el) => {
    el.classList.toggle('active', Boolean(event[MOD_FLAGS[el.dataset.mod]]));
  });
}

function renderHistory() {
  historyEl.replaceChildren(
    ...history.map((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    })
  );
}

window.addEventListener('keydown', (event) => {
  // Stop Space / arrows from scrolling the page while we visualise them.
  if (event.code === 'Space' || event.code.startsWith('Arrow')) {
    event.preventDefault();
  }

  const text = label(event.key);
  keyEl.textContent = text;
  keyValue.textContent = event.key === ' ' ? '" " (Space)' : event.key;
  codeValue.textContent = event.code;
  keycap.classList.add('pressed');
  syncModifiers(event);

  if (!event.repeat) {
    history.unshift(text);
    history.length = Math.min(history.length, HISTORY_SIZE);
    renderHistory();
  }
});

window.addEventListener('keyup', (event) => {
  keycap.classList.remove('pressed');
  syncModifiers(event);
});

// If the tab loses focus while a key is held, no keyup arrives - reset the UI.
window.addEventListener('blur', () => {
  keycap.classList.remove('pressed');
  modEls.forEach((el) => el.classList.remove('active'));
});
