const synth = window.speechSynthesis;
const copy = document.querySelector('#copy');
const voice = document.querySelector('#voice');
const pitch = document.querySelector('#pitch');
const rate = document.querySelector('#rate');
const play = document.querySelector('#play');
const stopButton = document.querySelector('#stop');
const message = document.querySelector('#status');
const wave = document.querySelector('#wave');
let voices = [];
let current = null;

for (let i = 0; i < 72; i++) {
  const bar = document.createElement('i');
  bar.style.height = 8 + 88 * Math.abs(Math.sin(i * .21) * Math.cos(i * .54)) + '%';
  bar.style.animationDelay = -i * .17 + 's';
  wave.append(bar);
}

function updateControls() {
  document.querySelector('#count').textContent = copy.value.length + ' / ' + copy.maxLength;
  document.querySelector('#speed').value = Number(rate.value).toFixed(1) + '×';
  document.querySelector('#tone').value = Number(pitch.value).toFixed(1);
}

function loadVoices() {
  const selected = voice.value;
  voices = synth.getVoices();
  voice.replaceChildren(new Option('System default', ''));
  for (const item of voices) {
    voice.add(new Option(item.name + ' (' + item.lang + ')', item.voiceURI));
  }
  if (voices.some(item => item.voiceURI === selected)) voice.value = selected;
}

function finish(label) {
  current = null;
  stopButton.disabled = true;
  wave.classList.remove('playing');
  message.textContent = label;
}

function stopSpeech() {
  if (!current) return;
  finish('Stopped');
  synth.cancel();
}

function speak() {
  if (play.disabled) return;
  stopSpeech();
  const text = copy.value.trim();
  if (!text) {
    message.textContent = 'Enter some text first';
    copy.focus();
    return;
  }

  const speech = new SpeechSynthesisUtterance(text);
  const selected = voices.find(item => item.voiceURI === voice.value);
  if (selected) {
    speech.voice = selected;
    speech.lang = selected.lang;
  }
  speech.pitch = Number(pitch.value);
  speech.rate = Number(rate.value);
  current = speech;
  stopButton.disabled = false;
  message.textContent = 'Starting…';

  // Cancelled speech can fire events after its replacement has started.
  speech.onstart = () => {
    if (current !== speech) return;
    wave.classList.add('playing');
    message.textContent = 'Speaking';
  };
  speech.onend = () => {
    if (current === speech) finish('Finished');
  };
  speech.onerror = () => {
    if (current === speech) finish('Playback failed. Try another voice.');
  };
  try {
    synth.speak(speech);
  } catch {
    finish('Speech unavailable');
  }
}

document.addEventListener('input', updateControls);
updateControls();
document.querySelector('#clear').addEventListener('click', () => {
  stopSpeech();
  copy.value = '';
  updateControls();
  copy.focus();
});

if (synth && window.SpeechSynthesisUtterance) {
  synth.addEventListener('voiceschanged', loadVoices);
  loadVoices();
  play.addEventListener('click', speak);
  stopButton.addEventListener('click', stopSpeech);
  window.addEventListener('pagehide', stopSpeech);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') stopSpeech();
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      if (!event.repeat) speak();
    }
  });
} else {
  play.disabled = voice.disabled = true;
  message.textContent = 'This browser does not support speech.';
}