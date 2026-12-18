const textEl = document.getElementById('text');
const voiceEl = document.getElementById('voice');
const pitchEl = document.getElementById('pitch');
const rateEl = document.getElementById('rate');
const pitchOut = document.getElementById('pitchOut');
const rateOut = document.getElementById('rateOut');
const statusEl = document.getElementById('status');
const buttons = {
  speak: document.getElementById('speak'),
  pause: document.getElementById('pause'),
  resume: document.getElementById('resume'),
  stop: document.getElementById('stop'),
};

if (!('speechSynthesis' in window)) {
  statusEl.textContent = 'Sorry, your browser does not support the Web Speech API.';
  Object.values(buttons).forEach((b) => (b.disabled = true));
  voiceEl.disabled = true;
} else {
  init();
}

function init() {
  const synth = window.speechSynthesis;
  let voices = [];
  let current = null; // keep a reference so the utterance is not garbage-collected mid-speech

  function loadVoices() {
    voices = synth.getVoices();
    voiceEl.replaceChildren(
      ...voices.map((voice, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${voice.name} (${voice.lang})`;
        option.selected = voice.default;
        return option;
      })
    );
  }

  function setIdle() {
    buttons.pause.disabled = true;
    buttons.resume.disabled = true;
    buttons.stop.disabled = true;
    buttons.speak.disabled = false;
  }

  function speak() {
    const text = textEl.value.trim();
    if (!text) {
      statusEl.textContent = 'Please type something to speak.';
      return;
    }

    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices[voiceEl.value];
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    }
    utterance.pitch = Number(pitchEl.value);
    utterance.rate = Number(rateEl.value);

    utterance.onstart = () => {
      statusEl.textContent = 'Speaking...';
      buttons.pause.disabled = false;
      buttons.stop.disabled = false;
    };
    utterance.onend = () => {
      statusEl.textContent = 'Done.';
      setIdle();
    };
    utterance.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        statusEl.textContent = `Speech error: ${e.error}`;
      }
      setIdle();
    };

    current = utterance;
    synth.speak(utterance);
  }

  loadVoices();
  synth.addEventListener('voiceschanged', loadVoices);

  pitchEl.addEventListener('input', () => (pitchOut.textContent = Number(pitchEl.value).toFixed(1)));
  rateEl.addEventListener('input', () => (rateOut.textContent = Number(rateEl.value).toFixed(1)));

  buttons.speak.addEventListener('click', speak);
  buttons.pause.addEventListener('click', () => {
    synth.pause();
    buttons.pause.disabled = true;
    buttons.resume.disabled = false;
    statusEl.textContent = 'Paused.';
  });
  buttons.resume.addEventListener('click', () => {
    synth.resume();
    buttons.pause.disabled = false;
    buttons.resume.disabled = true;
    statusEl.textContent = 'Speaking...';
  });
  buttons.stop.addEventListener('click', () => {
    synth.cancel();
    statusEl.textContent = 'Stopped.';
    setIdle();
  });

  setIdle();
}
