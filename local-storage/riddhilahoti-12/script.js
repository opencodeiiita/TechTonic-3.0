(() => {
  "use strict";

  // Storage keys used in localStorage
  const STORAGE_KEYS = {
    NOTES: "mindspace_notes_v1",
    THEME: "mindspace_theme_v1"
  };

  const VALID_COLORS = new Set([
    "butter",
    "lavender",
    "mint",
    "peach",
    "sky",
    "rose"
  ]);

  const COLOR_LABELS = {
    butter: "Butter",
    lavender: "Lavender",
    mint: "Mint",
    peach: "Peach",
    sky: "Sky",
    rose: "Rose"
  };

  // Single source of truth for application state
  const state = {
    notes: [],
    theme: "light"
  };

  // Cached DOM references
  const elements = {
    root: document.documentElement,
    noteForm: document.getElementById("note-form"),
    noteInput: document.getElementById("note-input"),
    composerError: document.getElementById("composer-error"),
    notesGrid: document.getElementById("notes-grid"),
    emptyState: document.getElementById("empty-state"),
    noteCount: document.getElementById("note-count"),
    themeToggle: document.getElementById("theme-toggle"),
    themeLabel: document.getElementById("theme-label")
  };

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota or private-mode restrictions gracefully
    }
  }

  function loadNotesFromStorage() {
    const raw = readStorage(STORAGE_KEYS.NOTES);
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .filter(
          (item) =>
            item !== null &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            item.id.trim().length > 0 &&
            typeof item.text === "string" &&
            item.text.trim().length > 0
        )
        .map((item) => ({
          id: item.id,
          text: item.text,
          color: VALID_COLORS.has(item.color) ? item.color : "butter"
        }));
    } catch {
      // Recover safely if stored JSON is corrupted
      return [];
    }
  }

  function saveNotesToStorage() {
    writeStorage(STORAGE_KEYS.NOTES, JSON.stringify(state.notes));
  }

  function loadThemeFromStorage() {
    const saved = readStorage(STORAGE_KEYS.THEME);
    return saved === "dark" ? "dark" : "light";
  }

  function saveThemeToStorage() {
    writeStorage(STORAGE_KEYS.THEME, state.theme);
  }

  function generateNoteId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function getSelectedColor() {
    const checked = elements.noteForm.querySelector('input[name="note-color"]:checked');
    if (checked && VALID_COLORS.has(checked.value)) {
      return checked.value;
    }
    return "butter";
  }

  function showValidationError(message) {
    elements.composerError.textContent = message;
    elements.composerError.hidden = false;
    elements.noteInput.setAttribute("aria-invalid", "true");
  }

  function clearValidationError() {
    if (!elements.composerError.hidden) {
      elements.composerError.textContent = "";
      elements.composerError.hidden = true;
      elements.noteInput.removeAttribute("aria-invalid");
    }
  }

  function createDeleteIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    const paths = [
      "M3 6h18",
      "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6",
      "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"
    ];

    paths.forEach((d) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    });

    return svg;
  }

  function createNoteElement(note) {
    const card = document.createElement("article");
    card.className = `note-card note-card--${note.color}`;
    card.dataset.noteId = note.id;

    const body = document.createElement("p");
    body.className = "note-body";
    body.textContent = note.text;

    const meta = document.createElement("div");
    meta.className = "note-meta";

    const tag = document.createElement("span");
    tag.className = "note-tag";
    tag.textContent = COLOR_LABELS[note.color] || "Butter";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "note-delete-btn";
    deleteBtn.dataset.action = "delete";
    deleteBtn.dataset.noteId = note.id;
    deleteBtn.setAttribute("aria-label", "Delete note");
    deleteBtn.title = "Delete note";
    deleteBtn.appendChild(createDeleteIcon());

    meta.append(tag, deleteBtn);
    card.append(body, meta);
    return card;
  }

  function renderNotes() {
    const count = state.notes.length;
    elements.noteCount.textContent = count === 1 ? "1 note" : `${count} notes`;

    if (count === 0) {
      elements.emptyState.hidden = false;
      elements.notesGrid.hidden = true;
      elements.notesGrid.replaceChildren();
      return;
    }

    elements.emptyState.hidden = true;
    elements.notesGrid.hidden = false;

    const fragment = document.createDocumentFragment();
    state.notes.forEach((note) => {
      fragment.appendChild(createNoteElement(note));
    });
    elements.notesGrid.replaceChildren(fragment);
  }

  function renderTheme() {
    const isDark = state.theme === "dark";
    elements.root.setAttribute("data-theme", state.theme);
    elements.themeToggle.setAttribute("aria-pressed", String(isDark));
    elements.themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
    elements.themeLabel.textContent = isDark ? "Dark" : "Light";
  }

  function addNote(rawText, color) {
    const trimmed = rawText.trim();
    if (trimmed.length === 0) {
      showValidationError("Please write something before adding a note.");
      elements.noteInput.focus();
      return;
    }

    clearValidationError();

    const newNote = {
      id: generateNoteId(),
      text: rawText.trimEnd(),
      color: VALID_COLORS.has(color) ? color : "butter"
    };

    state.notes.unshift(newNote);
    saveNotesToStorage();
    renderNotes();

    elements.noteInput.value = "";
    elements.noteInput.focus();
  }

  function deleteNoteById(noteId) {
    const nextNotes = state.notes.filter((note) => note.id !== noteId);
    if (nextNotes.length === state.notes.length) return;

    state.notes = nextNotes;
    saveNotesToStorage();
    renderNotes();
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveThemeToStorage();
    renderTheme();
  }

  function bindEvents() {
    elements.noteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      addNote(elements.noteInput.value, getSelectedColor());
    });

    elements.noteInput.addEventListener("input", () => {
      if (elements.noteInput.value.trim().length > 0) {
        clearValidationError();
      }
    });

    elements.noteInput.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        addNote(elements.noteInput.value, getSelectedColor());
      }
    });

    elements.notesGrid.addEventListener("click", (event) => {
      const deleteBtn = event.target.closest('[data-action="delete"]');
      if (!deleteBtn) return;

      const { noteId } = deleteBtn.dataset;
      if (noteId) {
        deleteNoteById(noteId);
      }
    });

    elements.themeToggle.addEventListener("click", toggleTheme);
  }

  function init() {
    state.notes = loadNotesFromStorage();
    state.theme = loadThemeFromStorage();

    renderTheme();
    renderNotes();
    bindEvents();
  }

  init();
})();
