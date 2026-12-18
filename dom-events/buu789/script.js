
const keyDisplay = document.getElementById("key");
const codeDisplay = document.getElementById("code");
const historyDisplay = document.getElementById("history");

const modifiers = {
    Shift: document.getElementById("shift"),
    Control: document.getElementById("control"),
    Alt: document.getElementById("alt"),
    Meta: document.getElementById("meta")
};

let keyHistory = [];

function formatKey(key) {
    if (key === " ") return "Space";
    return key;
}

function updateModifiers(event) {
    modifiers.Shift.classList.toggle("active", event.shiftKey);
    modifiers.Control.classList.toggle("active", event.ctrlKey);
    modifiers.Alt.classList.toggle("active", event.altKey);
    modifiers.Meta.classList.toggle("active", event.metaKey);
}

function updateHistory(key) {
    keyHistory.unshift(key);
    keyHistory = keyHistory.slice(0, 5);

    historyDisplay.innerHTML = "";

    keyHistory.forEach((item) => {
        const keyElement = document.createElement("span");
        keyElement.classList.add("history-key");
        keyElement.textContent = item;
        historyDisplay.appendChild(keyElement);
    });
}

window.addEventListener("keydown", (event) => {
    event.preventDefault();

    keyDisplay.textContent = formatKey(event.key);
    codeDisplay.textContent = event.code;

    updateModifiers(event);

    if (!event.repeat) {
        updateHistory(formatKey(event.key));
    }
});

window.addEventListener("keyup", (event) => {
    updateModifiers(event);
});

window.addEventListener("blur", () => {
    Object.values(modifiers).forEach((element) => {
        element.classList.remove("active");
    });
});
