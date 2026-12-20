const form = document.querySelector('form');
const text = document.querySelector('#text');
const voiceSelect = document.querySelector('#voice');
const rate = document.querySelector('#rate');
const pitch = document.querySelector('#pitch');
const speakButton = document.querySelector('#speak');
const stopButton = document.querySelector('#stop');
const status = document.querySelector('#status');
const synthesis = window.speechSynthesis;
let voices = [];
let active = null;

function updateVoices() {
  const selected = voiceSelect.value;
  voices = synthesis.getVoices();
  voiceSelect.replaceChildren(new Option('System default', ''));
  for (const voice of voices) {
    voiceSelect.add(new Option(voice.name + ' (' + voice.lang + ')', voice.voiceURI));
  }
  if (voices.some(voice => voice.voiceURI === selected)) voiceSelect.value = selected;
}

function finish(utterance, message) {
  if (active !== utterance) return;
  active = null;
  stopButton.disabled = true;
  status.textContent = message;
}

if (synthesis && window.SpeechSynthesisUtterance) {
  updateVoices();
  synthesis.addEventListener('voiceschanged', updateVoices);
} else {
  speakButton.disabled = true;
  status.textContent = 'Speech synthesis is unavailable in this browser.';
}

rate.addEventListener('input', () => {
  document.querySelector('#rate-value').value = rate.value + '×';
});
pitch.addEventListener('input', () => {
  document.querySelector('#pitch-value').value = pitch.value;
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (speakButton.disabled) return;
  const message = text.value.trim();
  if (!message) {
    status.textContent = 'Enter some text to read.';
    text.focus();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(message);
  const voice = voices.find(item => item.voiceURI === voiceSelect.value);
  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  }
  utterance.rate = Number(rate.value);
  utterance.pitch = Number(pitch.value);
  utterance.onend = () => finish(utterance, 'Playback finished.');
  utterance.onerror = () => finish(utterance, 'Could not play speech. Try another voice.');
  active = utterance;
  synthesis.cancel();
  stopButton.disabled = false;
  status.textContent = 'Speaking…';
  synthesis.speak(utterance);
});

stopButton.addEventListener('click', () => {
  finish(active, 'Playback stopped.');
  synthesis.cancel();
});
window.addEventListener('pagehide', () => {
  if (active) synthesis.cancel();
});
