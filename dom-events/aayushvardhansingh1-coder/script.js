// DOM Elements
const displayCard = document.getElementById("display-card");
const keyPreview = document.getElementById("key-preview");
const keyValue = document.getElementById("key-value");
const codeValue = document.getElementById("code-value");
const historyStrip = document.getElementById("history-strip");

// Modifier badges map
const modifierMap = {
  Shift: document.getElementById("mod-shift"),
  Control: document.getElementById("mod-control"),
  Alt: document.getElementById("mod-alt"),
  Meta: document.getElementById("mod-meta"),
};

// State for last 5 keys
let keyHistory = [];

// Helper to format key text cleanly (handles Space showing blank)
function formatKeyName(key) {
  if (key === " ") return "Space";
  return key;
}

// Render history strip
function renderHistory() {
  historyStrip.innerHTML = "";

  if (keyHistory.length === 0) {
    const emptyMsg = document.createElement("span");
    emptyMsg.className = "empty-history";
    emptyMsg.textContent = "No keys pressed yet";
    historyStrip.appendChild(emptyMsg);
    return;
  }

  keyHistory.forEach((key) => {
    const badge = document.createElement("span");
    badge.className = "history-item";
    badge.textContent = key;
    historyStrip.appendChild(badge);
  });
}

// Update modifier visual states
function updateModifiers(event) {
  modifierMap.Shift.classList.toggle("active", event.shiftKey);
  modifierMap.Control.classList.toggle("active", event.ctrlKey);
  modifierMap.Alt.classList.toggle("active", event.altKey);
  modifierMap.Meta.classList.toggle("active", event.metaKey);
}

// Handle keydown
window.addEventListener("keydown", (event) => {
  // Prevent Space/Arrows from scrolling the page
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
    event.preventDefault();
  }

  const formattedKey = formatKeyName(event.key);

  // Update UI immediately
  displayCard.classList.add("pressed");
  keyPreview.textContent = formattedKey;
  keyValue.textContent = formattedKey;
  codeValue.textContent = event.code;

  // Update modifiers
  updateModifiers(event);

  // Add to history only on initial press (ignore auto-repeat while held)
  if (!event.repeat) {
    keyHistory.unshift(formattedKey);
    keyHistory = keyHistory.slice(0, 5); // Keep last 5
    renderHistory();
  }
});

// Handle keyup
window.addEventListener("keyup", (event) => {
  const formattedKey = formatKeyName(event.key);

  // Remove pressed effect when the main displayed key is released
  if (keyPreview.textContent === formattedKey) {
    displayCard.classList.remove("pressed");
  }

  // Update modifiers (clears released modifier)
  updateModifiers(event);
});

// Reset everything if window loses focus while keys are held
window.addEventListener("blur", () => {
  displayCard.classList.remove("pressed");
  Object.values(modifierMap).forEach((badge) => badge.classList.remove("active"));
});