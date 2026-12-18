const keyCard = document.getElementById("keyCard");
const bigKey = document.getElementById("bigKey");
const eventKeyEl = document.getElementById("eventKey");
const eventCodeEl = document.getElementById("eventCode");
const historyStrip = document.getElementById("historyStrip");
const modPills = document.querySelectorAll(".mod-pill");

const history = [];

function formatKey(key) {
  if (key === " ") return "Space";
  return key;
}

function updateModifiers(e) {
  modPills.forEach((pill) => {
    const mod = pill.dataset.mod;
    const isActive =
      (mod === "Shift" && e.shiftKey) ||
      (mod === "Control" && e.ctrlKey) ||
      (mod === "Alt" && e.altKey) ||
      (mod === "Meta" && e.metaKey);
    pill.classList.toggle("active", isActive);
  });
}

function clearModifiers() {
  modPills.forEach((pill) => pill.classList.remove("active"));
}

function renderHistory() {
  historyStrip.innerHTML = "";
  if (history.length === 0) {
    historyStrip.innerHTML = '<span class="empty">No keys pressed yet</span>';
    return;
  }
  history.forEach((item) => {
    const chip = document.createElement("span");
    chip.className = "history-chip";
    chip.textContent = item;
    historyStrip.appendChild(chip);
  });
}

window.addEventListener("keydown", (e) => {
  const displayKey = formatKey(e.key);
  bigKey.textContent = displayKey;
  eventKeyEl.textContent = e.key === " " ? '" " (Space)' : e.key;
  eventCodeEl.textContent = e.code;

  keyCard.classList.add("pressed");
  updateModifiers(e);

  if (!e.repeat) {
    history.unshift(displayKey);
    if (history.length > 5) history.pop();
    renderHistory();
  }
});

window.addEventListener("keyup", (e) => {
  keyCard.classList.remove("pressed");
  updateModifiers(e);
});

window.addEventListener("blur", () => {
  keyCard.classList.remove("pressed");
  clearModifiers();
});
