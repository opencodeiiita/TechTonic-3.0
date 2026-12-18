const keycap = document.getElementById("keycap");
const keyLabel = document.getElementById("key-label");
const keyValue = document.getElementById("key-value");
const codeValue = document.getElementById("code-value");
const historyList = document.getElementById("history");
const modifierEls = document.querySelectorAll(".modifiers li");

const HISTORY_SIZE = 5;
const history = [];

// Space has an empty-looking event.key, so give it a readable name.
function displayName(key) {
  if (key === " ") return "Space";
  return key;
}

function updateModifiers(event) {
  const state = {
    Shift: event.shiftKey,
    Control: event.ctrlKey,
    Alt: event.altKey,
    Meta: event.metaKey,
  };
  modifierEls.forEach((el) => {
    el.classList.toggle("active", state[el.dataset.mod]);
  });
}

function renderHistory() {
  historyList.replaceChildren(
    ...history.map((name) => {
      const li = document.createElement("li");
      li.textContent = name;
      return li;
    })
  );
}

window.addEventListener("keydown", (event) => {
  // Stop Space and arrow keys from scrolling the page.
  if (event.key === " " || event.key.startsWith("Arrow")) {
    event.preventDefault();
  }

  const name = displayName(event.key);
  keyLabel.textContent = name;
  keyValue.textContent = JSON.stringify(event.key);
  codeValue.textContent = event.code || "-";
  keycap.classList.add("pressed");
  updateModifiers(event);

  if (!event.repeat) {
    history.unshift(name);
    history.length = Math.min(history.length, HISTORY_SIZE);
    renderHistory();
  }
});

window.addEventListener("keyup", (event) => {
  keycap.classList.remove("pressed");
  updateModifiers(event);
});

// Releasing keys while the window is in the background never fires keyup.
window.addEventListener("blur", () => {
  keycap.classList.remove("pressed");
  modifierEls.forEach((el) => el.classList.remove("active"));
});
