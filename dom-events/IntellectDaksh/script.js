const keycap = document.getElementById("keycap");
const keyLabel = document.getElementById("key-label");
const valKey = document.getElementById("val-key");
const valCode = document.getElementById("val-code");
const valLoc = document.getElementById("val-loc");
const valRepeat = document.getElementById("val-repeat");
const historyList = document.getElementById("history");

const mods = {
  ctrl: document.getElementById("mod-ctrl"),
  shift: document.getElementById("mod-shift"),
  alt: document.getElementById("mod-alt"),
  meta: document.getElementById("mod-meta"),
};

const locNames = ["Standard", "Left", "Right", "Numpad"];
const recent = [];

function syncModifiers(e) {
  mods.ctrl.classList.toggle("active", e.ctrlKey);
  mods.shift.classList.toggle("active", e.shiftKey);
  mods.alt.classList.toggle("active", e.altKey);
  mods.meta.classList.toggle("active", e.metaKey);
}

window.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.key === "Tab") e.preventDefault();

  const displayKey = e.key === " " ? "Space" : e.key;
  keyLabel.textContent = displayKey;
  keycap.classList.add("pressed");

  valKey.textContent = e.key === " " ? '" " (Space)' : e.key;
  valCode.textContent = e.code;
  valLoc.textContent = `${e.location} (${locNames[e.location] || "Other"})`;
  valRepeat.textContent = String(e.repeat);
  syncModifiers(e);

  if (!e.repeat) {
    recent.unshift(`${displayKey} [${e.code}]`);
    if (recent.length > 8) recent.pop();
    historyList.innerHTML = recent.map((item) => `<li>${item}</li>`).join("");
  }
});

window.addEventListener("keyup", (e) => {
  keycap.classList.remove("pressed");
  syncModifiers(e);
});
