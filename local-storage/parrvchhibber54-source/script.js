"use strict";

// One namespace keeps this submission independent of other notes apps.
const STORAGE_KEY = "quick-notes.parrvchhibber54-source.v1";
const COLORS = new Set(["sand", "sage", "sky", "rose"]);
const DEFAULT_STATE = { notes: [], theme: "light" };
let storageFailed = false;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { ...DEFAULT_STATE, notes: [] };

    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || !Array.isArray(saved.notes)) {
      throw new Error("Invalid saved notes");
    }

    const ids = new Set();
    const notes = saved.notes.filter((note) => {
      if (!note || typeof note.id !== "string" || ids.has(note.id) ||
          typeof note.text !== "string" || !note.text.trim() ||
          !COLORS.has(note.color)) return false;
      ids.add(note.id);
      return true;
    });

    return { notes, theme: saved.theme === "dark" ? "dark" : "light" };
  } catch {
    storageFailed = true;
    return { ...DEFAULT_STATE, notes: [] };
  }
}

const state = loadState();
// Execute before the body is parsed to avoid a flash of the wrong theme.
document.documentElement.dataset.theme = state.theme;

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("note-form");
  const text = document.getElementById("note-text");
  const error = document.getElementById("form-error");
  const warning = document.getElementById("storage-warning");
  const themeToggle = document.getElementById("theme-toggle");
  const list = document.getElementById("notes-list");
  const count = document.getElementById("note-count");
  const empty = document.getElementById("empty-state");

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      storageFailed = false;
    } catch {
      storageFailed = true;
    }
    warning.hidden = !storageFailed;
  }

  function renderTheme() {
    const dark = state.theme === "dark";
    document.documentElement.dataset.theme = state.theme;
    themeToggle.setAttribute("aria-checked", String(dark));
  }

  function renderNotes() {
    const fragment = document.createDocumentFragment();

    for (const note of state.notes) {
      const card = document.createElement("li");
      card.className = "note";
      card.dataset.color = note.color;
      card.dataset.noteId = note.id;

      const content = document.createElement("p");
      content.className = "note-text";
      content.textContent = note.text; // Treat user input as text, never HTML.

      const footer = document.createElement("div");
      footer.className = "note-footer";
      const tag = document.createElement("span");
      tag.className = "note-tag";
      tag.textContent = note.color;

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete-button";
      remove.dataset.deleteId = note.id;
      remove.textContent = "Delete";
      remove.setAttribute("aria-label", "Delete note: " + note.text.slice(0, 45));

      footer.append(tag, remove);
      card.append(content, footer);
      fragment.append(card);
    }

    list.replaceChildren(fragment);
    count.textContent = `${state.notes.length} ${state.notes.length === 1 ? "note" : "notes"}`;
    empty.hidden = state.notes.length !== 0;
  }

  function clearError() {
    error.hidden = true;
    text.removeAttribute("aria-invalid");
  }

  function uniqueId() {
    // Check for collisions even in browsers without crypto.randomUUID().
    let id;
    do {
      id = globalThis.crypto?.randomUUID?.() ??
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    } while (state.notes.some((note) => note.id === id));
    return id;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = text.value.trim();
    if (!value) {
      error.hidden = false;
      text.setAttribute("aria-invalid", "true");
      text.focus();
      return;
    }

    const chosen = form.querySelector('input[name="color"]:checked')?.value;
    state.notes.push({ id: uniqueId(), text: value, color: COLORS.has(chosen) ? chosen : "sand" });
    persist();
    renderNotes();
    clearError();
    text.value = "";
    text.focus();
  });

  text.addEventListener("input", clearError);

  list.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-delete-id]");
    if (!button || !list.contains(button)) return;

    const index = state.notes.findIndex((note) => note.id === button.dataset.deleteId);
    if (index === -1) return;

    state.notes.splice(index, 1);
    persist();
    renderNotes();
    // Move focus to an available control after the deleted card disappears.
    const buttons = list.querySelectorAll("button[data-delete-id]");
    (buttons[Math.min(index, buttons.length - 1)] ?? text).focus();
  });

  themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    renderTheme();
    persist();
  });

  warning.hidden = !storageFailed;
  renderTheme();
  renderNotes();
});
