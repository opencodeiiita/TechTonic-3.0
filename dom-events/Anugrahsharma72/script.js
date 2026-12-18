"use strict";

const MAX_HISTORY = 5;

const els = {
  bigKey: document.getElementById("bigKey"),
  bigKeyLabel: document.getElementById("bigKeyLabel"),
  outKey: document.getElementById("outKey"),
  outCode: document.getElementById("outCode"),
  outRepeat: document.getElementById("outRepeat"),
  outLocation: document.getElementById("outLocation"),
  history: document.getElementById("history"),
};


const modifiers = [
  { el: document.getElementById("modShift"), prop: "shiftKey" },
  { el: document.getElementById("modControl"), prop: "ctrlKey" },
  { el: document.getElementById("modAlt"), prop: "altKey" },
  { el: document.getElementById("modMeta"), prop: "metaKey" },
];

const LOCATIONS = ["standard", "left", "right", "numpad"];


const BLOCKED_DEFAULTS = new Set([
  " ", "Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
  "Backspace", "Enter", "/", "'", "Alt", "ContextMenu", "PageUp", "PageDown",
]);

const heldCodes = new Set();
const history = [];


function displayKey(key) {
  if (key === " ") return "Space";
  if (key === "") return "(empty)";
  return key;
}


function rawKey(key) {
  return JSON.stringify(key);
}


function syncModifiers(event) {
  for (const { el, prop } of modifiers) {
    el.classList.toggle("active", event[prop]);
  }
}

function setValue(el, text) {
  el.textContent = text;
  el.classList.remove("empty");
}

function renderReadout(event) {
  const label = displayKey(event.key);

  els.bigKeyLabel.textContent = label;
  els.bigKeyLabel.classList.remove("placeholder");
  els.bigKeyLabel.classList.toggle("long", label.length > 3);

  const keyText = event.key === " " ? `Space  ${rawKey(event.key)}` : label;
  setValue(els.outKey, keyText);
  setValue(els.outCode, event.code || "(none)");
  setValue(els.outRepeat, String(event.repeat));
  setValue(els.outLocation, `${event.location} (${LOCATIONS[event.location] || "unknown"})`);
}

function activeModifierText(event) {
  const names = [];
  if (event.ctrlKey) names.push("Ctrl");
  if (event.altKey) names.push("Alt");
  if (event.shiftKey) names.push("Shift");
  if (event.metaKey) names.push("Meta");
  return names.join("+");
}

function addToHistory(event) {
  history.unshift({
    key: displayKey(event.key),
    code: event.code,
    mods: activeModifierText(event),
  });
  history.length = Math.min(history.length, MAX_HISTORY);
  renderHistory();
}

function renderHistory() {
  const items = history.map((entry, index) => {
    const li = document.createElement("li");
    if (index === 0) li.classList.add("fresh");

    const key = document.createElement("span");
    key.className = "h-key";
    key.textContent = entry.key;

    const code = document.createElement("span");
    code.className = "h-code";
    code.textContent = entry.code;

    const mods = document.createElement("span");
    mods.className = "h-mods";
    mods.textContent = entry.mods;

    li.append(key, code, mods);
    return li;
  });
  els.history.replaceChildren(...items);
}

window.addEventListener("keydown", (event) => {
  if (BLOCKED_DEFAULTS.has(event.key) && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
  }

  heldCodes.add(event.code);
  els.bigKey.classList.add("pressed");
  syncModifiers(event);
  renderReadout(event);

  
  if (!event.repeat) addToHistory(event);
});

window.addEventListener("keyup", (event) => {
  heldCodes.delete(event.code);
  syncModifiers(event);

  
  if (heldCodes.size === 0) els.bigKey.classList.remove("pressed");
});


window.addEventListener("blur", () => {
  heldCodes.clear();
  els.bigKey.classList.remove("pressed");
  for (const { el } of modifiers) el.classList.remove("active");
});
