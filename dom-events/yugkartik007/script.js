/* WD-03 — Keyboard Event Visualizer | Aesthetic Edition
 * Author: yugkartik007
 * Clean, functional, purposeful
 */

(function () {
  'use strict';

  // ── DOM ────────────────────────────────────────────────
  const keyValueEl = document.getElementById('key-value');
  const codeValueEl = document.getElementById('code-value');
  const whichValueEl = document.getElementById('which-value');
  const locationValueEl = document.getElementById('location-value');
  const keycapEl = document.getElementById('keycap');
  const keycapTextEl = document.getElementById('keycap-text');
  const keycapShadowEl = document.getElementById('keycap-shadow');
  const keyDetailsEl = document.getElementById('key-details');
  const detailRepeatEl = document.getElementById('detail-repeat');
  const detailTimeEl = document.getElementById('detail-time');
  const detailComposeEl = document.getElementById('detail-compose');
  const modsGrid = document.getElementById('mods-grid');
  const modCountEl = document.getElementById('mod-count');
  const historyEl = document.getElementById('history');
  const clearHistoryBtn = document.getElementById('clear-history');
  const keyCountEl = document.getElementById('key-count');
  const keyboardMap = document.getElementById('keyboard-map');

  // ── STATE ──────────────────────────────────────────────
  const activeModifiers = new Map();
  let keyPressCount = 0;
  const keyMapElements = new Map();

  // ── KEYBOARD LAYOUT: ANSI 104-key, 60-col system ──
  const LAYOUT = [
    // Row 1: Function
    [{c:'Escape',l:'Esc'}, {empty:1,w:2}, {c:'F1',l:'F1'}, {c:'F2',l:'F2'}, {c:'F3',l:'F3'}, {c:'F4',l:'F4'}, {empty:1,w:2}, {c:'F5',l:'F5'}, {c:'F6',l:'F6'}, {c:'F7',l:'F7'}, {c:'F8',l:'F8'}, {empty:1,w:2}, {c:'F9',l:'F9'}, {c:'F10',l:'F10'}, {c:'F11',l:'F11'}, {c:'F12',l:'F12'}, {empty:1,w:2}, {c:'PrintScreen',l:'PrtSc'}, {c:'ScrollLock',l:'ScrlLk'}, {c:'Pause',l:'Pause'}],
    // Row 2: Numbers
    [{c:'Backquote',l:'`',w:4,s:'~'}, {c:'Digit1',l:'1',s:'!'}, {c:'Digit2',l:'2',s:'@'}, {c:'Digit3',l:'3',s:'#'}, {c:'Digit4',l:'4',s:'$'}, {c:'Digit5',l:'5',s:'%'}, {c:'Digit6',l:'6',s:'^'}, {c:'Digit7',l:'7',s:'&'}, {c:'Digit8',l:'8',s:'*'}, {c:'Digit9',l:'9',s:'('}, {c:'Digit0',l:'0',s:')'}, {c:'Minus',l:'-',s:'_'}, {c:'Equal',l:'=',s:'+'}, {c:'Backspace',l:'Backspace',w:8}],
    // Row 3: QWERTY
    [{c:'Tab',l:'Tab',w:6}, {c:'KeyQ',l:'Q'}, {c:'KeyW',l:'W'}, {c:'KeyE',l:'E'}, {c:'KeyR',l:'R'}, {c:'KeyT',l:'T'}, {c:'KeyY',l:'Y'}, {c:'KeyU',l:'U'}, {c:'KeyI',l:'I'}, {c:'KeyO',l:'O'}, {c:'KeyP',l:'P'}, {c:'BracketLeft',l:'[',s:'{'}, {c:'BracketRight',l:']',s:'}'}, {c:'Backslash',l:'\\',w:6,s:'|'}],
    // Row 4: Home row
    [{c:'CapsLock',l:'Caps',w:7,mod:1}, {c:'KeyA',l:'A'}, {c:'KeyS',l:'S'}, {c:'KeyD',l:'D'}, {c:'KeyF',l:'F'}, {c:'KeyG',l:'G'}, {c:'KeyH',l:'H'}, {c:'KeyJ',l:'J'}, {c:'KeyK',l:'K'}, {c:'KeyL',l:'L'}, {c:'Semicolon',l:';',s:':'}, {c:'Quote',l:'\'',s:'"'}, {c:'Enter',l:'Enter',w:9}],
    // Row 5: Shift row
    [{c:'ShiftLeft',l:'Shift',w:9,mod:1}, {c:'KeyZ',l:'Z'}, {c:'KeyX',l:'X'}, {c:'KeyC',l:'C'}, {c:'KeyV',l:'V'}, {c:'KeyB',l:'B'}, {c:'KeyN',l:'N'}, {c:'KeyM',l:'M'}, {c:'Comma',l:',',s:'<'}, {c:'Period',l:'.',s:'>'}, {c:'Slash',l:'/',s:'?'}, {c:'ShiftRight',l:'Shift',w:11,mod:1}],
    // Row 6: Bottom
    [{c:'ControlLeft',l:'Ctrl',w:5,mod:1}, {c:'MetaLeft',l:'Win',w:5,mod:1}, {c:'AltLeft',l:'Alt',w:5,mod:1}, {c:'Space',l:'Space',w:25}, {c:'AltRight',l:'Alt',w:5,mod:1}, {c:'MetaRight',l:'Win',w:5,mod:1}, {c:'ControlRight',l:'Ctrl',w:5,mod:1}, {empty:1,w:2}],
  ];

  // ── HELPERS ────────────────────────────────────────────
  const fmtKey = k => {
    if (k === ' ') return 'Space';
    const m = { Escape:'Escape', Enter:'Enter', Tab:'Tab', Backspace:'Backspace', Delete:'Delete',
      ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→', CapsLock:'CapsLock',
      ContextMenu:'Menu', PrintScreen:'PrtSc', ScrollLock:'ScrlLk', Pause:'Pause',
      Insert:'Ins', Home:'Home', End:'End', PageUp:'PgUp', PageDown:'PgDn', NumLock:'NumLk',
      Control:'Ctrl', Meta:'Win', Alt:'Alt', Shift:'Shift', Space:'Space' };
    return m[k] || (k.length === 1 ? k.toUpperCase() : k);
  };
  const fmtLoc = l => ({0:'Standard',1:'Left',2:'Right',3:'Numpad'}[l] || 'Standard');
  const fmtTime = ts => new Date(ts).toLocaleTimeString(undefined, {hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3});
  const cols = w => {
    const map = {0.5:2, 1.25:5, 1.5:6, 1.75:7, 2:8, 2.25:9, 2.75:11, 6.25:25};
    return map[w] || (w * 4) || 4;
  };

  // ── RENDER KEYBOARD MAP ────────────────────────────────
  function renderMap() {
    keyboardMap.innerHTML = '';
    LAYOUT.forEach(row => {
      row.forEach(key => {
        if (key.empty) {
          const sp = document.createElement('div');
          sp.className = 'kb-key empty';
          sp.style.gridColumn = `span ${cols(key.w)}`;
          keyboardMap.appendChild(sp);
          return;
        }
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kb-key' + (key.mod ? ' mod' : '');
        btn.dataset.code = key.c;
        btn.setAttribute('aria-label', key.l || key.c);
        btn.style.gridColumn = `span ${cols(key.w)}`;

        const label = document.createElement('span');
        label.textContent = key.l || key.c.replace('Key','').replace('Digit','');
        btn.appendChild(label);

        if (key.s) {
          const sl = document.createElement('span');
          sl.style.cssText = 'font-size:0.5rem;opacity:0.35;position:absolute;top:2px;right:2px;';
          sl.textContent = key.s;
          btn.appendChild(sl);
        }

        btn.addEventListener('click', () => window.dispatchEvent(new KeyboardEvent('keydown',{code:key.c,bubbles:true})));
        keyboardMap.appendChild(btn);
        keyMapElements.set(key.c, {el: btn});
      });
    });
  }

  // ── MODIFIERS ──────────────────────────────────────────
  function setMod(code, on) {
    const existing = activeModifiers.get(code);
    if (on) {
      if (!existing) {
        const btn = modsGrid.querySelector(`[data-code="${code}"]`);
        if (btn) {
          activeModifiers.set(code, {el: btn});
          btn.classList.add('active');
          btn.setAttribute('aria-pressed','true');
          const map = keyMapElements.get(code);
          if (map) map.el.classList.add('active');
        }
      }
    } else if (existing) {
      activeModifiers.delete(code);
      existing.el.classList.remove('active');
      existing.el.setAttribute('aria-pressed','false');
      const map = keyMapElements.get(code);
      if (map) map.el.classList.remove('active');
    }
    modCountEl.textContent = activeModifiers.size;
  }

  function setCaps(locked) {
    const btn = modsGrid.querySelector('[data-code="CapsLock"]');
    const map = keyMapElements.get('CapsLock');
    if (btn) {
      if (locked) { btn.classList.add('locked'); btn.setAttribute('aria-pressed','true'); }
      else { btn.classList.remove('locked'); btn.setAttribute('aria-pressed','false'); }
    }
    if (map) {
      if (locked) map.el.classList.add('locked');
      else map.el.classList.remove('locked');
    }
  }

  // ── KEY DISPLAY ────────────────────────────────────────
  function showKey(e) {
    const k = fmtKey(e.key);
    const c = e.code;
    const w = e.which || e.keyCode || '—';
    const loc = fmtLoc(e.location);

    // Values
    keyValueEl.textContent = k;
    keyValueEl.classList.add('flash');
    keyValueEl.removeAttribute('data-placeholder');

    codeValueEl.textContent = c;
    whichValueEl.textContent = w;
    locationValueEl.textContent = loc;

    // Keycap
    keycapTextEl.textContent = k.length > 3 ? k.slice(0,3) : k;
    keycapEl.classList.add('pressed');

    // Details
    detailRepeatEl.textContent = e.repeat ? 'true' : 'false';
    detailTimeEl.textContent = fmtTime(e.timeStamp);
    detailComposeEl.textContent = e.isComposing ? 'true' : 'false';
    keyDetailsEl.hidden = false;

    // Reset animations
    setTimeout(() => {
      keyValueEl.classList.remove('flash');
      keycapEl.classList.remove('pressed');
    }, 220);

    // Map highlight
    const map = keyMapElements.get(c);
    if (map) {
      map.el.classList.add('active');
      setTimeout(() => map.el.classList.remove('active'), 180);
    }
  }

  // ── HISTORY ────────────────────────────────────────────
  function addHistory(e) {
    const empty = historyEl.querySelector('.history__empty');
    if (empty) empty.remove();

    const li = document.createElement('li');
    li.className = 'history__item';
    li.innerHTML = `<span>${fmtKey(e.key)}</span><span class="history__time">${fmtTime(e.timeStamp)}</span>`;
    historyEl.insertBefore(li, historyEl.firstChild);

    while (historyEl.children.length > 10) historyEl.removeChild(historyEl.lastChild);
  }

  function clearHistory() {
    historyEl.innerHTML = `
      <li class="history__empty">
        <svg class="history__empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h12M6 12h9M6 16h7"/></svg>
        <span>Press keys to see history…</span>
      </li>`;
  }

  // ── COUNT ──────────────────────────────────────────────
  function incCount() {
    keyPressCount++;
    keyCountEl.textContent = keyPressCount;
  }

  // ── EVENTS ─────────────────────────────────────────────
  const MOD_CODES = ['ControlLeft','ControlRight','ShiftLeft','ShiftRight','AltLeft','AltRight','MetaLeft','MetaRight'];

  function onDown(e) {
    if (MOD_CODES.includes(e.code)) setMod(e.code, true);
    if (e.code === 'CapsLock') setCaps(e.getModifierState('CapsLock'));
    showKey(e);
    addHistory(e);
    incCount();
  }

  function onUp(e) {
    if (MOD_CODES.includes(e.code)) setMod(e.code, false);
  }

  // ── INIT ───────────────────────────────────────────────
  function init() {
    renderMap();
    clearHistoryBtn.addEventListener('click', clearHistory);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    document.addEventListener('click', () => document.body.focus());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();