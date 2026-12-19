const synth = window.speechSynthesis;

const textInput = document.getElementById("textInput");
const charCount = document.getElementById("charCount");
const voiceSelect = document.getElementById("voiceSelect");
const rateRange = document.getElementById("rateRange");
const rateValue = document.getElementById("rateValue");
const pitchRange = document.getElementById("pitchRange");
const pitchValue = document.getElementById("pitchValue");
const volumeRange = document.getElementById("volumeRange");
const volumeValue = document.getElementById("volumeValue");
const speakBtn = document.getElementById("speakBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");
const resetBtn = document.getElementById("resetBtn");
const statusPill = document.getElementById("statusPill");
const statusText = document.getElementById("statusText");
const unsupportedBanner = document.getElementById("unsupportedBanner");

let voices = [];

function setStatus(state, label) {
  statusPill.dataset.state = state;
  statusText.textContent = label;
}

function updateCharCount() {
  const len = textInput.value.length;
  charCount.textContent = `${len} ${len === 1 ? "char" : "chars"}`;
}

function updateSliderOutputs() {
  rateValue.textContent = `${Number(rateRange.value).toFixed(1)}x`;
  pitchValue.textContent = Number(pitchRange.value).toFixed(1);
  volumeValue.textContent = `${Math.round(Number(volumeRange.value) * 100)}%`;
}

function populateVoices() {
  if (!synth) return;
  const available = synth.getVoices();
  if (!available.length) return;

  const previousSelection = voiceSelect.value;
  voices = [...available].sort((a, b) => a.name.localeCompare(b.name));
  voiceSelect.innerHTML = "";

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " — Default" : ""}`;
    voiceSelect.appendChild(option);
  });

  if (previousSelection && voices[Number(previousSelection)]) {
    voiceSelect.value = previousSelection;
  } else {
    const defaultIndex = voices.findIndex((voice) => voice.default);
    voiceSelect.value = String(defaultIndex >= 0 ? defaultIndex : 0);
  }
}

function syncButtons(isSpeaking, isPaused) {
  pauseBtn.disabled = !isSpeaking;
  stopBtn.disabled = !isSpeaking && !isPaused;
  pauseBtn.textContent = isPaused ? "Resume" : "Pause";
}

function speak() {
  if (!synth) return;
  const text = textInput.value.trim();
  if (!text) {
    setStatus("idle", "Enter text first");
    textInput.focus();
    return;
  }

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const selectedVoice = voices[Number(voiceSelect.value)];
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.rate = Number(rateRange.value);
  utterance.pitch = Number(pitchRange.value);
  utterance.volume = Number(volumeRange.value);

  utterance.onstart = () => {
    setStatus("speaking", "Speaking");
    syncButtons(true, false);
  };

  utterance.onpause = () => {
    setStatus("paused", "Paused");
    syncButtons(true, true);
  };

  utterance.onresume = () => {
    setStatus("speaking", "Speaking");
    syncButtons(true, false);
  };

  utterance.onend = () => {
    setStatus("idle", "Ready");
    syncButtons(false, false);
  };

  utterance.onerror = (event) => {
    if (event.error === "canceled" || event.error === "interrupted") return;
    setStatus("idle", `Error: ${event.error}`);
    syncButtons(false, false);
  };

  synth.speak(utterance);
}

function togglePause() {
  if (!synth || !synth.speaking) return;
  if (synth.paused) {
    synth.resume();
  } else {
    synth.pause();
  }
}

function stopSpeaking() {
  if (!synth) return;
  synth.cancel();
  setStatus("idle", "Ready");
  syncButtons(false, false);
}

function resetControls() {
  stopSpeaking();
  rateRange.value = "1";
  pitchRange.value = "1";
  volumeRange.value = "1";
  updateSliderOutputs();
}

if (!synth || typeof SpeechSynthesisUtterance === "undefined") {
  unsupportedBanner.hidden = false;
  speakBtn.disabled = true;
  voiceSelect.disabled = true;
  setStatus("idle", "Unsupported");
} else {
  populateVoices();
  if ("onvoiceschanged" in synth) {
    synth.onvoiceschanged = populateVoices;
  }
}

textInput.addEventListener("input", updateCharCount);
rateRange.addEventListener("input", updateSliderOutputs);
pitchRange.addEventListener("input", updateSliderOutputs);
volumeRange.addEventListener("input", updateSliderOutputs);

speakBtn.addEventListener("click", speak);
pauseBtn.addEventListener("click", togglePause);
stopBtn.addEventListener("click", stopSpeaking);
resetBtn.addEventListener("click", resetControls);

document.querySelectorAll(".preset-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    textInput.value = chip.dataset.sample || "";
    updateCharCount();
  });
});

updateCharCount();
updateSliderOutputs();
