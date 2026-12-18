"use strict";

const keyValue = document.getElementById("key-value");
const codeValue = document.getElementById("code-value");
const stateValue = document.getElementById("state-value");
const historyList = document.getElementById("history");
const modifierEls = document.querySelectorAll(".mod");

const MAX_HISTORY = 5;
const history = [];

// Keys whose default browser action (scrolling, etc.) would get in the way.
const BLOCKED_DEFAULTS = new Set([
  " ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
]);

// Make keys readable: Space would otherwise show up blank.
function formatKey(key) {
  if (key === " ") return "Space";
  if (key === "") return "Unidentified";
  return key;
}

function renderReadout(event, state) {
  keyValue.textContent = formatKey(event.key);
  codeValue.textContent = event.code || "Unidentified";
  stateValue.textContent = state;
  keyValue.classList.toggle("is-down", state === "down");
  codeValue.classList.toggle("is-down", state === "down");
}

// Read modifier state straight from the event so it can never get stuck.
function renderModifiers(event) {
  const held = {
    Shift: event.shiftKey,
    Control: event.ctrlKey,
    Alt: event.altKey,
    Meta: event.metaKey,
  };
  modifierEls.forEach((el) => {
    el.classList.toggle("active", Boolean(held[el.dataset.mod]));
  });
}

function clearModifiers() {
  modifierEls.forEach((el) => el.classList.remove("active"));
}

function renderHistory() {
  historyList.replaceChildren();
  history.forEach((key) => {
    const li = document.createElement("li");
    li.textContent = key;
    historyList.appendChild(li);
  });
}

function addToHistory(key) {
  history.unshift(formatKey(key));
  if (history.length > MAX_HISTORY) history.pop();
  renderHistory();
}

window.addEventListener("keydown", (event) => {
  if (BLOCKED_DEFAULTS.has(event.key)) event.preventDefault();

  renderReadout(event, "down");
  renderModifiers(event);

  // Holding a key fires repeated keydowns; only log the first press.
  if (!event.repeat) addToHistory(event.key);
});

window.addEventListener("keyup", (event) => {
  renderReadout(event, "up");
  renderModifiers(event);
});

// If the window loses focus mid-press, keyup never arrives; reset the UI.
window.addEventListener("blur", () => {
  clearModifiers();
  stateValue.textContent = "idle";
  keyValue.classList.remove("is-down");
  codeValue.classList.remove("is-down");
});
