const SCROLL_KEYS = [" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];
const MODIFIER_KEYS = ["Shift", "Control", "Alt", "Meta"];
const LOCATIONS = ["standard", "left", "right", "numpad"];

const display = document.getElementById("display");
const glyph = document.getElementById("glyph");
const state = document.getElementById("state");
const keyValue = document.getElementById("key-value");
const codeValue = document.getElementById("code-value");
const locationValue = document.getElementById("location-value");
const repeatValue = document.getElementById("repeat-value");
const modifierItems = document.getElementById("mods").children;
const heldList = document.getElementById("held");
const slots = document.querySelectorAll("#history li");

let history = [];
let heldCode = null;
let repeats = 0;
const held = new Map();

// event.key is " " for the space bar, which would show as an empty box.
function readable(key) {
  return key === " " ? "Space" : key;
}

function showKey(key, code) {
  glyph.textContent = key;
  glyph.classList.toggle("small", key.length > 3);
  keyValue.textContent = key;
  codeValue.textContent = code;
}

function paintModifiers(event) {
  for (const item of modifierItems) {
    item.classList.toggle("on", event.getModifierState(item.dataset.modifier));
  }
}

// Every key still down gets a chip, so Shift + A stays visible as a pair.
function paintHeld() {
  heldList.innerHTML = "";

  if (!held.size) {
    const empty = document.createElement("span");
    empty.className = "empty";
    empty.textContent = "nothing held";
    heldList.append(empty);
    return;
  }

  for (const key of held.values()) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = key;
    heldList.append(chip);
  }
}

function paintHistory() {
  slots.forEach((slot, index) => {
    const entry = history[index];
    const keySlot = slot.querySelector(".slot-key");
    keySlot.textContent = entry ? entry.key : "-";
    keySlot.classList.toggle("long", entry ? entry.key.length > 5 : false);
    slot.querySelector(".slot-code").textContent = entry ? entry.code : "";
  });
}

function releaseKey() {
  display.classList.remove("down");
  state.textContent = "released";
  heldCode = null;
}

window.addEventListener("keydown", (event) => {
  // Ctrl, Alt or Meta means the browser shortcut should win over scrolling.
  const shortcut = event.ctrlKey || event.altKey || event.metaKey;
  if (SCROLL_KEYS.includes(event.key) && !shortcut) {
    event.preventDefault();
  }

  paintModifiers(event);

  // A held key fires keydown again and again, so only the first one is a new press.
  if (event.repeat) {
    repeats += 1;
    repeatValue.textContent = String(repeats);
    return;
  }

  const key = readable(event.key);
  const code = event.code || "(none)";

  heldCode = event.code;
  repeats = 0;
  repeatValue.textContent = "0";
  locationValue.textContent = LOCATIONS[event.location] || "standard";
  display.classList.add("down");
  state.textContent = "held";
  showKey(key, code);

  held.set(event.code, key);
  paintHeld();

  // Modifiers light up above, so they don't need to eat a history slot as well.
  if (!MODIFIER_KEYS.includes(event.key)) {
    history.unshift({ key, code });
    history = history.slice(0, 5);
    paintHistory();
  }
});

window.addEventListener("keyup", (event) => {
  paintModifiers(event);

  held.delete(event.code);
  paintHeld();

  if (event.code === heldCode) {
    showKey(readable(event.key), event.code || "(none)");
    releaseKey();
  }

  // On macOS a key released while Cmd is down never sends its own keyup.
  if (event.key === "Meta") {
    for (const item of modifierItems) item.classList.remove("on");
    held.clear();
    paintHeld();
    if (heldCode) releaseKey();
  }
});

// Switching tabs or windows mid-press means the keyup never reaches the page.
window.addEventListener("blur", () => {
  for (const item of modifierItems) item.classList.remove("on");
  held.clear();
  paintHeld();
  display.classList.remove("down");
  glyph.textContent = "?";
  glyph.classList.remove("small");
  keyValue.textContent = "-";
  codeValue.textContent = "-";
  locationValue.textContent = "-";
  repeatValue.textContent = "-";
  state.textContent = "waiting";
  heldCode = null;
});
