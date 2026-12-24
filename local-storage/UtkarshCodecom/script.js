const NOTES_KEY = "quickNotes.notes";
const THEME_KEY = "quickNotes.theme";
const COLORS = ["yellow", "pink", "blue", "green"];

// Single source of truth. The page is always drawn from this array.
let notes = [];

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null; // storage can be blocked (for example private mode)
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // The app keeps working for this visit even if saving fails.
  }
}

function loadNotes() {
  const raw = readStorage(NOTES_KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    // Keep only well-formed notes, so edited or old data cannot break the page.
    return data.filter(
      (n) =>
        n &&
        typeof n.id === "string" &&
        typeof n.text === "string" &&
        n.text.trim() !== "" &&
        COLORS.includes(n.color)
    );
  } catch (error) {
    return [];
  }
}

function saveNotes() {
  writeStorage(NOTES_KEY, JSON.stringify(notes));
}

function savedTheme() {
  const stored = readStorage(THEME_KEY);
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Runs while the <head> is read, before the page is drawn, so the saved theme
// shows immediately and there is no flash of the wrong colours.
document.documentElement.dataset.theme = savedTheme();

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("note-form");
  const textInput = document.getElementById("note-text");
  const errorBox = document.getElementById("form-error");
  const list = document.getElementById("notes");
  const emptyMessage = document.getElementById("empty");
  const themeButton = document.getElementById("theme-toggle");

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  function render() {
    list.replaceChildren();
    for (const note of notes) {
      const item = document.createElement("li");
      item.className = "note " + note.color;
      item.dataset.id = note.id;

      const text = document.createElement("p");
      text.textContent = note.text; // textContent, never innerHTML

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete ghost";
      remove.textContent = "Delete";
      remove.setAttribute("aria-label", "Delete note: " + note.text.slice(0, 40));

      item.append(text, remove);
      list.append(item);
    }
    emptyMessage.hidden = notes.length > 0;
  }

  function renderTheme() {
    const dark = document.documentElement.dataset.theme === "dark";
    themeButton.textContent = dark ? "Light mode" : "Dark mode";
    themeButton.setAttribute("aria-pressed", String(dark));
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = textInput.value.trim();
    if (text === "") {
      showError("Write something first. A blank note can't be saved.");
      textInput.focus();
      return;
    }
    const color = form.elements.color.value;
    notes.push({ id: newId(), text, color: COLORS.includes(color) ? color : "yellow" });
    saveNotes();
    render();
    showError("");
    form.reset();
    textInput.focus();
  });

  textInput.addEventListener("input", () => showError(""));

  list.addEventListener("click", (event) => {
    const button = event.target.closest(".delete");
    if (!button) return;
    const id = button.closest(".note").dataset.id;
    notes = notes.filter((n) => n.id !== id);
    saveNotes();
    render();
  });

  themeButton.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    writeStorage(THEME_KEY, next);
    renderTheme();
  });

  // Keep two open tabs in step with each other.
  window.addEventListener("storage", (event) => {
    if (event.key === NOTES_KEY) {
      notes = loadNotes();
      render();
    } else if (event.key === THEME_KEY) {
      document.documentElement.dataset.theme = savedTheme();
      renderTheme();
    }
  });

  notes = loadNotes();
  render();
  renderTheme();
});
