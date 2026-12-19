// =========================
// Constants & Config
// =========================
const KM_PER_MILE = 1.60934;

const PRESETS_KM = {
  marathon: 42.195,
  half: 21.0975,
  tenK: 10,
  fiveK: 5,
};

const PRESETS_MILES = {
  marathon: 26.2188,
  half: 13.1094,
  tenK: 6.2137,
  fiveK: 3.1069,
};

const PRESET_DEFAULT_TIMES = {
  marathon: [4, 0, 0],
  half: [1, 50, 0],
  tenK: [0, 50, 0],
  fiveK: [0, 25, 0],
};

// =========================
// State
// =========================
let selectedPreset = null;
let isPaceMode = false;

// =========================
// DOM Elements
// =========================
const elems = {};

document.addEventListener("DOMContentLoaded", () => {
  collectDOMElements();
  attachEventListeners();

  // Set initial default values (5k in 25:00)
  elems.units.value = "km";
  setPreset("fiveK");
});

// =========================
// DOM Access & Events
// =========================
function collectDOMElements() {
  elems.form = document.getElementById("paceForm");
  elems.distance = document.getElementById("distanceInput");
  elems.hours = document.getElementById("hoursInput");
  elems.minutes = document.getElementById("minutesInput");
  elems.seconds = document.getElementById("secondsInput");
  elems.pace = document.getElementById("paceLabel");
  elems.paceInput = document.getElementById("paceInput");
  elems.paceGroup = document.getElementById("paceGroup");
  elems.timeGroup = document.getElementById("timeGroup");
  elems.modeTimeBtn = document.getElementById("modeTimeBtn");
  elems.modePaceBtn = document.getElementById("modePaceBtn");
  elems.resultType = document.getElementById("resultType");
  elems.resultPaceUnits = document.getElementById("resultPaceUnits");
  elems.units = document.getElementById("unitsSelect");

  elems.presetButtons = {
    marathon: document.getElementById("distanceMarathon"),
    half: document.getElementById("distanceHalfMarathon"),
    tenK: document.getElementById("distance10k"),
    fiveK: document.getElementById("distance5k"),
  };
}

function attachEventListeners() {
  elems.form.addEventListener("submit", (e) => {
    e.preventDefault();
  });

  elems.modeTimeBtn.addEventListener("click", () => setMode(false));
  elems.modePaceBtn.addEventListener("click", () => setMode(true));
  elems.paceInput.addEventListener("input", calculatePaceOrTime);

  elems.distance.addEventListener("input", () => {
    selectedPreset = null;
    updatePresetHighlight();
    calculatePaceOrTime();
  });

  ["hours", "minutes", "seconds"].forEach((key) => {
    elems[key].addEventListener("input", calculatePaceOrTime);
  });

  ["distance", "hours", "minutes", "seconds", "paceInput"].forEach((key) => {
    elems[key].addEventListener("focus", () => {
      requestAnimationFrame(() => elems[key].select());
    });
  });

  elems.units.addEventListener("change", handleUnitChange);

  Object.entries(elems.presetButtons).forEach(([key, btn]) => {
    btn.addEventListener("click", () => setPreset(key));
  });
}

// =========================
// Core Logic
// =========================
function setInvalidState(el, isInvalid) {
  el.classList.toggle("is-invalid", isInvalid);
  if (isInvalid) {
    el.setAttribute("aria-invalid", "true");
  } else {
    el.removeAttribute("aria-invalid");
  }
}

function parsePaceSeconds(paceStr) {
  const trimmed = String(paceStr).trim();
  if (/^\d+$/.test(trimmed)) {
    const mins = parseInt(trimmed, 10);
    return mins > 0 ? mins * 60 : null;
  }

  const match = trimmed.match(/^(\d+):([0-5]\d)$/);
  if (!match) return null;

  const mins = parseInt(match[1], 10);
  const secs = parseInt(match[2], 10);
  const total = mins * 60 + secs;
  return total > 0 ? total : null;
}

function formatPace(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${pad(mins)}:${pad(secs)}`;
}

function parseTimeField(raw) {
  const trimmed = String(raw).trim();
  if (trimmed === "") return 0;
  if (!/^\d+$/.test(trimmed)) return null;
  return parseInt(trimmed, 10);
}

function calculatePaceOrTime() {
  const rawDistance = String(elems.distance.value).trim();
  const distance = parseFloat(rawDistance);
  const distanceInvalid =
    rawDistance !== "" && (!Number.isFinite(distance) || distance <= 0);
  setInvalidState(elems.distance, distanceInvalid);

  if (!Number.isFinite(distance) || distance <= 0) {
    elems.pace.textContent = "–";
    return;
  }

  let resultStr = "–";

  if (!isPaceMode) {
    setInvalidState(elems.paceInput, false);

    const hours = parseTimeField(elems.hours.value);
    const minutes = parseTimeField(elems.minutes.value);
    const seconds = parseTimeField(elems.seconds.value);

    setInvalidState(elems.hours, hours === null);
    setInvalidState(elems.minutes, minutes === null);
    setInvalidState(elems.seconds, seconds === null);

    if (hours === null || minutes === null || seconds === null) {
      elems.pace.textContent = "–";
      return;
    }

    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    if (totalSeconds <= 0) {
      elems.pace.textContent = "–";
      return;
    }

    const paceSeconds = Math.round(totalSeconds / distance);
    resultStr = formatPace(paceSeconds);
  } else {
    setInvalidState(elems.hours, false);
    setInvalidState(elems.minutes, false);
    setInvalidState(elems.seconds, false);

    const rawPace = String(elems.paceInput.value).trim();
    const paceSeconds = parsePaceSeconds(rawPace);
    setInvalidState(elems.paceInput, rawPace !== "" && paceSeconds === null);

    if (paceSeconds === null) {
      elems.pace.textContent = "–";
      return;
    }

    const totalSeconds = Math.round(paceSeconds * distance);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    resultStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  // Apply the result and animate
  elems.pace.textContent = resultStr;
  elems.pace.classList.remove("animate");
  void elems.pace.offsetWidth; // force reflow
  elems.pace.classList.add("animate");
}

function setMode(paceMode) {
  if (isPaceMode === paceMode) return;

  const previousResult = elems.pace.textContent;
  isPaceMode = paceMode;

  elems.paceGroup.hidden = !isPaceMode;
  elems.timeGroup.hidden = isPaceMode;

  elems.modeTimeBtn.classList.toggle("active", !isPaceMode);
  elems.modeTimeBtn.setAttribute("aria-pressed", String(!isPaceMode));
  elems.modePaceBtn.classList.toggle("active", isPaceMode);
  elems.modePaceBtn.setAttribute("aria-pressed", String(isPaceMode));

  elems.resultType.textContent = isPaceMode ? "Finish Time" : "Pace";
  elems.resultPaceUnits.hidden = isPaceMode;

  if (isPaceMode) {
    const carriedPace = parsePaceSeconds(previousResult);
    if (carriedPace !== null) {
      const mins = Math.floor(carriedPace / 60);
      const secs = carriedPace % 60;
      elems.paceInput.value = `${mins}:${pad(secs)}`;
    } else if (!String(elems.paceInput.value).trim()) {
      elems.paceInput.value = "5:00";
    }
  } else {
    const finishMatch = String(previousResult).trim().match(/^(\d+):([0-5]\d):([0-5]\d)$/);
    if (finishMatch) {
      setTimeInputs(
        parseInt(finishMatch[1], 10),
        parseInt(finishMatch[2], 10),
        parseInt(finishMatch[3], 10)
      );
    }
  }

  calculatePaceOrTime();
}

function setPreset(name) {
  selectedPreset = name;
  const toKm = elems.units.value === "km";
  elems.distance.value = toKm ? PRESETS_KM[name] : PRESETS_MILES[name];

  if (!isPaceMode && PRESET_DEFAULT_TIMES[name]) {
    setTimeInputs(...PRESET_DEFAULT_TIMES[name]);
  }

  updatePresetHighlight();
  calculatePaceOrTime();
}

// =========================
// Helpers
// =========================
function setTimeInputs(h, m, s) {
  elems.hours.value = h;
  elems.minutes.value = m;
  elems.seconds.value = s;
}

function pad(num) {
  return String(num).padStart(2, "0");
}

function updatePresetHighlight() {
  Object.entries(elems.presetButtons).forEach(([key, btn]) => {
    const isActive = key === selectedPreset;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
}

function handleUnitChange() {
  const toKm = elems.units.value === "km";
  document.querySelectorAll(".paceUnits").forEach((el) => {
    el.textContent = toKm ? "min/km" : "min/mile";
  });

  if (selectedPreset) {
    elems.distance.value = toKm
      ? PRESETS_KM[selectedPreset]
      : PRESETS_MILES[selectedPreset];
  } else {
    const val = parseFloat(elems.distance.value);
    if (Number.isFinite(val) && val > 0) {
      elems.distance.value = toKm
        ? (val * KM_PER_MILE).toFixed(3)
        : (val / KM_PER_MILE).toFixed(3);
    }
  }

  if (isPaceMode) {
    const currentPace = parsePaceSeconds(elems.paceInput.value);
    if (currentPace !== null) {
      const convertedPace = Math.round(
        toKm ? currentPace / KM_PER_MILE : currentPace * KM_PER_MILE
      );
      if (convertedPace > 0) {
        const mins = Math.floor(convertedPace / 60);
        const secs = convertedPace % 60;
        elems.paceInput.value = `${mins}:${pad(secs)}`;
      }
    }
  }

  calculatePaceOrTime();
}
