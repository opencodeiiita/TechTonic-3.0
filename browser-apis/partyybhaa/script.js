
const text = document.getElementById("text");
const voiceSelect = document.getElementById("voice");
const rate = document.getElementById("rate");
const pitch = document.getElementById("pitch");
const rateValue = document.getElementById("rateValue");
const pitchValue = document.getElementById("pitchValue");
const speakButton = document.getElementById("speak");
const stopButton = document.getElementById("stop");
const resetButton = document.getElementById("reset");
const counter = document.getElementById("counter");
const status = document.getElementById("status");
const indicator = document.getElementById("indicator");

const synth = window.speechSynthesis;
const supported = Boolean(
    synth && window.SpeechSynthesisUtterance
);

let voices = [];
let currentUtterance = null;

function setStatus(message, active = false) {
    status.textContent = message;
    indicator.classList.toggle("active", active);
}

function updateControls() {
    counter.textContent = `${text.value.length} characters`;
    rateValue.textContent = `${Number(rate.value).toFixed(1)}x`;
    pitchValue.textContent = Number(pitch.value).toFixed(1);

    speakButton.disabled = !supported || !text.value.trim();
}

function loadVoices() {
    const previousVoice = voiceSelect.value;

    voices = synth.getVoices();

    voiceSelect.replaceChildren(
        new Option("System default", "")
    );

    voices.forEach((voice, index) => {
        const name = `${voice.name} (${voice.lang})`;
        const option = new Option(name, String(index));
        voiceSelect.add(option);
    });

    if (previousVoice !== "" && voices[Number(previousVoice)]) {
        voiceSelect.value = previousVoice;
    }
}

function stopSpeech(message = "Stopped") {
    currentUtterance = null;

    if (supported) {
        synth.cancel();
    }

    stopButton.disabled = true;
    setStatus(message);
}

function speak() {
    if (!supported || !text.value.trim()) {
        return;
    }

    stopSpeech("Preparing speech...");

    const utterance = new SpeechSynthesisUtterance(
        text.value.trim()
    );

    if (voiceSelect.value !== "") {
        const selectedVoice = voices[Number(voiceSelect.value)];

        if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang;
        }
    }

    utterance.rate = Number(rate.value);
    utterance.pitch = Number(pitch.value);

    currentUtterance = utterance;
    stopButton.disabled = false;

    utterance.onstart = () => {
        if (currentUtterance === utterance) {
            setStatus("Speaking...", true);
        }
    };

    utterance.onend = () => {
        if (currentUtterance === utterance) {
            currentUtterance = null;
            stopButton.disabled = true;
            setStatus("Finished speaking");
        }
    };

    utterance.onerror = (event) => {
        if (currentUtterance === utterance) {
            currentUtterance = null;
            stopButton.disabled = true;
            setStatus(`Speech error: ${event.error}`);
        }
    };

    try {
        synth.speak(utterance);
    } catch {
        stopSpeech("Could not start speech");
    }
}

function reset() {
    stopSpeech("Ready");

    text.value = "";
    voiceSelect.value = "";
    rate.value = "1";
    pitch.value = "1";

    updateControls();

    if (!supported) {
        setStatus("Speech synthesis is not supported in this browser");
    }
}

text.addEventListener("input", updateControls);
rate.addEventListener("input", updateControls);
pitch.addEventListener("input", updateControls);

speakButton.addEventListener("click", speak);
stopButton.addEventListener("click", () => stopSpeech());
resetButton.addEventListener("click", reset);

if (supported) {
    loadVoices();
    synth.addEventListener("voiceschanged", loadVoices);
} else {
    setStatus("Speech synthesis is not supported in this browser");
}

updateControls();
