const keyVisual = document.getElementById("key-visual");
const keySymbol = document.getElementById("key-symbol");
const eventKeyEl = document.getElementById("event-key");
const eventCodeEl = document.getElementById("event-code");
const historyStrip = document.getElementById("history-strip");

const modifierElements = {
  shift: document.getElementById("mod-shift"),
  ctrl: document.getElementById("mod-ctrl"),
  alt: document.getElementById("mod-alt"),
  meta: document.getElementById("mod-meta"),
};

const keyHistory = [];

function formatKeyLabel(key) {
  if (key === " ") return "Space";
  return key;
}

function updateModifiers(event) {
  modifierElements.shift.classList.toggle("active", event.shiftKey);
  modifierElements.ctrl.classList.toggle("active", event.ctrlKey);
  modifierElements.alt.classList.toggle("active", event.altKey);
  modifierElements.meta.classList.toggle("active", event.metaKey);
}

function updateHistory(displayKey) {
  keyHistory.unshift(displayKey);
  if (keyHistory.length > 5) {
    keyHistory.pop();
  }

  historyStrip.innerHTML = "";
  keyHistory.forEach((item) => {
    const badge = document.createElement("span");
    badge.className = "history-item";
    badge.textContent = item;
    historyStrip.appendChild(badge);
  });
}

window.addEventListener("keydown", (event) => {
  event.preventDefault();

  const cleanKey = formatKeyLabel(event.key);

  keySymbol.textContent = cleanKey;
  eventKeyEl.textContent = cleanKey;
  eventCodeEl.textContent = event.code;

  keyVisual.classList.add("pressed");
  updateModifiers(event);

  if (!event.repeat) {
    updateHistory(cleanKey);
  }
});

window.addEventListener("keyup", (event) => {
  keyVisual.classList.remove("pressed");
  updateModifiers(event);
});

window.addEventListener("blur", () => {
  keyVisual.classList.remove("pressed");
  Object.values(modifierElements).forEach((el) => el.classList.remove("active"));
});