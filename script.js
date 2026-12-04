const frstinput = document.getElementById("frstinput");
const secinput = document.getElementById("secinput");
const calculateButton = document.getElementById("calculate");
const result = document.getElementById("result");
const resultLabel = document.getElementById("result-label");
const secondLabel = document.getElementById("second-label");
const secondPrefix = document.getElementById("second-prefix");
const errorMessage = document.getElementById("error-message");
const weightModeButton = document.getElementById("weight-mode");
const amountModeButton = document.getElementById("amount-mode");
const inputGroups = document.querySelectorAll(".input-group");

let activeInput = frstinput;
let currentMode = "weight";

function setActiveInput(input) {
    activeInput = input;
    inputGroups.forEach((group) => {
        group.classList.toggle("active", group.contains(input));
    });
}

[frstinput, secinput].forEach((input) => {
    input.addEventListener("focus", () => setActiveInput(input));
    input.addEventListener("input", () => {
        const cleanedValue = input.value.replace(/[^\d.]/g, "");
        const decimalIndex = cleanedValue.indexOf(".");
        const normalizedValue = decimalIndex === -1
            ? cleanedValue
            : cleanedValue.slice(0, decimalIndex + 1) +
              cleanedValue.slice(decimalIndex + 1).replace(/\./g, "");
        if (input.value !== normalizedValue) {
            input.value = normalizedValue;
        }
        input.removeAttribute("aria-invalid");
        clearError();
        resetResult();
    });
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            calculate();
        }
    });
});

document.querySelectorAll("[data-key]").forEach((button) => {
    button.addEventListener("click", () => {
        const key = button.dataset.key;
        if (key === "clear") {
            frstinput.value = "";
            secinput.value = "";
            frstinput.removeAttribute("aria-invalid");
            secinput.removeAttribute("aria-invalid");
            setActiveInput(frstinput);
            clearError();
            resetResult();
            return;
        } else if (key === "backspace") {
            activeInput.value = activeInput.value.slice(0, -1);
        } else if (key === "." && !activeInput.value.includes(".")) {
            activeInput.value += activeInput.value === "" ? "0." : ".";
        } else if (/^\d$/.test(key)) {
            activeInput.value += key;
        }
        activeInput.dispatchEvent(new Event("input", { bubbles: true }));
    });
});

function updateMode(mode) {
    currentMode = mode;
    const isWeightMode = mode === "weight";
    weightModeButton.classList.toggle("is-active", isWeightMode);
    weightModeButton.setAttribute("aria-pressed", String(isWeightMode));
    amountModeButton.classList.toggle("is-active", !isWeightMode);
    amountModeButton.setAttribute("aria-pressed", String(!isWeightMode));

    if (isWeightMode) {
        secondLabel.textContent = "Kitne rupaye ka?";
        secondPrefix.textContent = "₹";
        secinput.placeholder = "Jaise 100";
        secinput.setAttribute("aria-label", "Rupaye mein amount");
        calculateButton.textContent = "Weight nikalein";
    } else {
        secondLabel.textContent = "Kitna weight?";
        secondPrefix.textContent = "kg";
        secinput.placeholder = "Jaise 0.5";
        secinput.setAttribute("aria-label", "Kilogram mein weight");
        calculateButton.textContent = "Total amount nikalein";
    }

    secinput.value = "";
    secinput.removeAttribute("aria-invalid");
    clearError();
    resetResult();
}

weightModeButton.addEventListener("click", () => updateMode("weight"));
amountModeButton.addEventListener("click", () => updateMode("amount"));
calculateButton.addEventListener("click", calculate);
setActiveInput(frstinput);

function getValidNumbers() {
    const a = Number(frstinput.value);
    const b = Number(secinput.value);
    const validRate = frstinput.value.trim() !== "" && Number.isFinite(a) && a > 0;
    const validValue = secinput.value.trim() !== "" && Number.isFinite(b) && b > 0;

    frstinput.toggleAttribute("aria-invalid", !validRate);
    secinput.toggleAttribute("aria-invalid", !validValue);

    if (!validRate || !validValue) {
        showError(!validRate
            ? "Sahi rate daalein (0 se zyada)."
            : "Sahi amount ya weight daalein (0 se zyada).");
        setActiveInput(!validRate ? frstinput : secinput);
        return null;
    }
    return { a, b };
}

function calculate() {
    const values = getValidNumbers();
    if (!values) {
        return;
    }
    const { a, b } = values;

    if (currentMode === "weight") {
        const grams = (b / a) * 1000;
        if (!Number.isFinite(grams)) {
            showError("Yeh values calculate nahi ho pa rahi hain. Thodi chhoti values daalein.");
            return;
        }
        result.textContent = grams >= 1000
            ? `${(grams / 1000).toLocaleString("en-IN", { maximumFractionDigits: 3 })} kg`
            : `${grams.toLocaleString("en-IN", { maximumFractionDigits: 2 })} g`;
        resultLabel.textContent = "Aapko itna weight milega";
    } else {
        const total = a * b;
        if (!Number.isFinite(total)) {
            showError("Yeh values calculate nahi ho pa rahi hain. Thodi chhoti values daalein.");
            return;
        }
        result.textContent = `₹${total.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
        resultLabel.textContent = "Kul amount";
    }
    clearError();
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.hidden = false;
    result.textContent = "—";
    resultLabel.textContent = "Pehle values check karein";
}

function clearError() {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
}

function resetResult() {
    result.textContent = "—";
    resultLabel.textContent = "Aapka result yahan dikhega";
}
