const keyCard = document.getElementById("keyCard");
const keyDisplay = document.getElementById("keyDisplay");
const codeDisplay = document.getElementById("codeDisplay");
const historyStrip = document.getElementById("historyStrip");

const modifiers = {
  Shift: document.getElementById("modShift"),
  Control: document.getElementById("modControl"),
  Alt: document.getElementById("modAlt"),
  Meta: document.getElementById("modMeta"),
};

const history = [];

function formatKey(key) {
  if (key === " ") return "Space";
  return key;
}

function updateModifiers(event) {
  modifiers.Shift.classList.toggle("active", event.shiftKey);
  modifiers.Control.classList.toggle("active", event.ctrlKey);
  modifiers.Alt.classList.toggle("active", event.altKey);
  modifiers.Meta.classList.toggle("active", event.metaKey);
}

function renderHistory() {
  historyStrip.innerHTML = "";
  if (history.length === 0) {
    historyStrip.innerHTML = '<span class="empty-note">No keys pressed yet</span>';
    return;
  }

  history.forEach((item) => {
    const pill = document.createElement("span");
    pill.className = "history-pill";
    pill.textContent = item;
    historyStrip.appendChild(pill);
  });
}

window.addEventListener("keydown", (event) => {
  const displayKey = formatKey(event.key);

  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
    event.preventDefault();
  }

  keyDisplay.textContent = displayKey;
  codeDisplay.textContent = event.code;
  keyCard.classList.add("pressed");
  updateModifiers(event);

  if (!event.repeat) {
    history.unshift(displayKey);
    if (history.length > 5) {
      history.pop();
    }
    renderHistory();
  }
});

window.addEventListener("keyup", (event) => {
  keyCard.classList.remove("pressed");
  updateModifiers(event);
});
