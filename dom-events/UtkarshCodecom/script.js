const HISTORY_LIMIT = 5;

// Keys that would scroll the page while someone is testing them.
const SCROLL_KEYS = [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

const keycap = document.getElementById("keycap");
const keycapLabel = document.getElementById("keycap-label");
const keyValue = document.getElementById("key-value");
const codeValue = document.getElementById("code-value");
const hint = document.getElementById("hint");
const historyList = document.getElementById("history");
const modifierCaps = document.querySelectorAll(".modifier");

const heldCodes = new Set();
const history = [];

// event.key for the space bar is " ", which would look blank on screen.
function readableKey(key) {
  return key === " " ? "Space" : key;
}

function updateModifiers(event) {
  modifierCaps.forEach((cap) => {
    const isHeld = event.getModifierState(cap.dataset.modifier);
    cap.classList.toggle("is-active", isHeld);
  });
}

function updateKeycap() {
  keycap.classList.toggle("is-pressed", heldCodes.size > 0);
}

function renderHistory() {
  const items = history.map(({ key, code }) => {
    const item = document.createElement("li");
    const keyText = document.createElement("span");
    const codeText = document.createElement("span");

    keyText.className = "history-key";
    keyText.textContent = key;
    codeText.className = "history-code";
    codeText.textContent = code;
    item.title = `${key} (${code})`;

    item.append(keyText, codeText);
    return item;
  });

  historyList.replaceChildren(...items);
}

function releaseAll() {
  heldCodes.clear();
  modifierCaps.forEach((cap) => cap.classList.remove("is-active"));
  updateKeycap();
}

window.addEventListener("keydown", (event) => {
  const isShortcut = event.ctrlKey || event.metaKey || event.altKey;
  if (SCROLL_KEYS.includes(event.key) && !isShortcut) {
    event.preventDefault();
  }

  updateModifiers(event);

  // Holding a key fires keydown again and again; only the first one counts.
  if (event.repeat) return;

  const key = readableKey(event.key);
  const code = event.code || "(none)";

  heldCodes.add(event.code);
  updateKeycap();

  keycapLabel.textContent = key;
  keycapLabel.classList.toggle("is-long", key.length > 3);
  keyValue.textContent = key;
  codeValue.textContent = code;
  hint.textContent = "Hold Shift, Ctrl, Alt or Meta to light them up";

  history.unshift({ key, code });
  history.length = Math.min(history.length, HISTORY_LIMIT);
  renderHistory();
});

window.addEventListener("keyup", (event) => {
  updateModifiers(event);
  heldCodes.delete(event.code);

  // macOS never sends keyup for keys released while Meta (Cmd) is held.
  if (event.key === "Meta") heldCodes.clear();

  updateKeycap();
});

// Switching tabs or windows mid-press means the keyup never reaches us.
window.addEventListener("blur", releaseAll);
