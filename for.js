console.log("Mood AI Studio initializing...");

const STORAGE_KEY = "moodExplorer.lastMood";
const HISTORY_KEY = "moodExplorer.history";
const TTS_KEY = "moodExplorer.ttsEnabled";
const MAX_HISTORY = 6;

const aiPrefixes = [
  " AI says:",
  "✨ Pro Tip:",
  "🔍 Insight:",
  "💡 Quick thought:",
  "🧠 Headspace:",
];

const DARK_MODE_KEY = "moodExplorer.darkMode";

let ttsEnabled = true;
let darkModeEnabled = false;
let currentAudio = null;
let particleCanvas = null;
let particleCtx = null;
let particles = [];
let particleAnimationId = null;
let particleOptions = {
  count: 64,
  speed: 0.35,
  size: 2.6,
  color: "200,200,200",
};
let pointer = { x: 0.5, y: 0.5 };

const moods = {
  happy: {
    title: "Happy",
    emoji: "😄",
    responses: [
      "You’re radiating good energy — keep riding the wave!",
      "A small win today can build momentum for tomorrow.",
      "Happiness is a signal that you're doing something right; celebrate it!",
    ],
    suggestions: [
      "Share your joy: send a message or call someone who makes you smile.",
      "Use this energy to start something new (even a small sketch or note).",
    ],
    accent: "#ffe8a3",
    gradient: "linear-gradient(135deg, #fffae6 0%, #ffe8a3 100%)",
    toneHz: 880,
    sounds: [
      "sounds/happy-1.mp2",
      "sounds/happy-2.mp2",
      "sounds/happy-3.mp2",
    ],
    particleColor: "255, 210, 110",
    particleCount: 70,
    backgroundImage: "background/happy.jpg",
  },
  sad: {
    title: "Sad",
    emoji: "😢",
    responses: [
      "It’s okay to feel low; feelings are information, not instructions.",
      "Softness and self-compassion can be the most powerful tools today.",
      "You don't have to fix everything at once — just one gentle step forward.",
    ],
    suggestions: [
      "Try a mindful breathing exercise for 2 minutes.",
      "Write down one thing you can do to support yourself right now.",
    ],
    accent: "#b4d2ff",
    gradient: "linear-gradient(135deg, #dfefff 0%, #b4d2ff 100%)",
    toneHz: 220,
    sounds: [
      "sounds/sad-1.mp2",
      "sounds/sad-2.mp2",
      "sounds/sad-3.mp2",
    ],
    particleColor: "140, 173, 255",
    particleCount: 56,
    backgroundImage: "background/sad.jpg",
  },
  angry: {
    title: "Angry",
    emoji: "😡",
    responses: [
      "Anger can be energy; try to steer it toward something you can control.",
      "A few deep breaths and a moment of space can shift the entire mood.",
      "Notice what’s underneath the anger — is it hurt, stress, or something else?",
    ],
    suggestions: [
      "Try a quick physical reset — stretch, walk, or shake it out.",
      "Name one thing you can change right now and let the rest go.",
    ],
    accent: "#ffb5b5",
    gradient: "linear-gradient(135deg, #ffe6e6 0%, #ffb5b5 100%)",
    toneHz: 440,
    sounds: [
      "sounds/angry-1.mp2",
      "sounds/angry-2.mp2",
      "sounds/angry-3.mp2",
    ],
    particleColor: "255, 140, 140",
    particleCount: 64,
    backgroundImage: "background/angry.jpg",
  },
  tired: {
    title: "Tired",
    emoji: "😴",
    responses: [
      "A short break and some water can reboot your energy quickly.",
      "Reminder: rest isn’t wasted time — it’s part of the process.",
      "If possible, step outside for a few minutes; fresh air helps reset the brain.",
    ],
    suggestions: [
      "Try a 5‑minute stretch or breathing break to reset your focus.",
      "Set a timer for a quick power nap; it can boost clarity without derailing the day.",
    ],
    accent: "#d7b5ff",
    gradient: "linear-gradient(135deg, #f2e6ff 0%, #d7b5ff 100%)",
    toneHz: 330,
    sounds: [
      "sounds/tired-1.mp2",
      "sounds/tired-2.mp2",
      "sounds/tired-3.mp2",
    ],
    particleColor: "170, 140, 255",
    particleCount: 52,
    backgroundImage: "background/tired.jpg",
  },
  focus: {
    title: "Focus",
    emoji: "🎯",
    responses: [
      "Set a clear next step and lock in for 10 minutes — momentum follows.",
      "A focused sprint followed by a brief reset is often more powerful than long effort.",
    ],
    suggestions: [
      "Pick one task and break it into two smaller, clearly defined steps.",
      "Silence notifications and set a timer for a deep work block.",
    ],
    accent: "#a0d7ff",
    gradient: "linear-gradient(135deg, #e8f7ff 0%, #a0d7ff 100%)",
    toneHz: 620,
    sounds: [
      "sounds/focus-1.mp2",
      "sounds/focus-2.mp2",
    ],
    particleColor: "130, 200, 255",
    particleCount: 72,
    backgroundImage: "background/focus.jpg",
  },
  creative: {
    title: "Creative",
    emoji: "🎨",
    responses: [
      "Creativity thrives in play — try a silly idea and see where it goes.",
      "A small creative prompt can unlock a much bigger flow.",
    ],
    suggestions: [
      "Doodle something quickly, even if it’s imperfect.",
      "If you’re stuck, change your environment or grab a new color.",
    ],
    accent: "#ffdfb7",
    gradient: "linear-gradient(135deg, #fff4e6 0%, #ffdfb7 100%)",
    toneHz: 560,
    sounds: [
      "sounds/creative-1.mp2",
      "sounds/creative-2.mp2",
    ],
    particleColor: "255, 200, 140",
    particleCount: 68,
    backgroundImage: "background/creative.jpg",
  },
  relaxed: {
    title: "Relaxed",
    emoji: "🌿",
    responses: [
      "Grounding and calm are in reach — breathe; you’re doing enough.",
      "Calm isn’t a lack of activity; it’s choosing gentle clarity.",
    ],
    suggestions: [
      "Play a calm track, light a candle, or simply close your eyes for a moment.",
      "Write one thing you're grateful for right now.",
    ],
    accent: "#bde8d2",
    gradient: "linear-gradient(135deg, #eaf9f0 0%, #bde8d2 100%)",
    toneHz: 480,
    sounds: [
      "sounds/relaxed-1.mp2",
      "sounds/relaxed-2.mp2",
    ],
    particleColor: "165, 220, 185",
    particleCount: 58,
    backgroundImage: "background/relaxed.jpg",
  },
  busy: {
    title: "Busy",
    emoji: "⚡",
    responses: [
      "You’re juggling a lot — a quick checkpoint to prioritize helps.",
      "Try identifying the most impactful task and give it a small block of focus.",
    ],
    suggestions: [
      "Make a short list of what must happen today vs what can wait.",
      "Pause for a moment and pick one thing to finish next.",
    ],
    accent: "#ffcc9e",
    gradient: "linear-gradient(135deg, #fff2e6 0%, #ffcc9e 100%)",
    toneHz: 720,
    sounds: [
      "sounds/busy-1.mp2",
      "sounds/busy-2.mp2",
    ],
    particleColor: "255, 180, 110",
    particleCount: 78,
    backgroundImage: "background/busy.jpg",
  },
  reset: {
    title: "Ready",
    emoji: "🔄",
    responses: ["Choose a mood to see a tip, quote, or friendly AI response."],
    suggestions: [
      "Tap a preset or enter a custom mood to get a tailored response.",
      "You can toggle narration (🔊) or explore the history section.",
    ],
    accent: "#f4f4f4",
    gradient: "linear-gradient(135deg, #fafafa 0%, #f4f4f4 100%)",
    toneHz: 520,
    sounds: [
      "sounds/reset-1.mp2",
      "sounds/reset-2.mp2",
    ],
    particleColor: "200, 200, 200",
    particleCount: 50,
    backgroundImage: "background/reset.jpg",
  },
};

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function getMoodConfig(key, customLabel) {
  if (moods[key]) return moods[key];

  if (!customLabel) return moods.reset;

  const normalized = customLabel.trim();
  return {
    title: normalized,
    emoji: "🤖",
    responses: [
      `You described your mood as "${normalized}"; what does it want you to notice?`,
      `When you're feeling ${normalized}, it can help to write one small action you can take.`,
      `The vibe of ${normalized} might be a clue — what feels most important right now?`,
    ],
    accent: "#8fb1ff",
    gradient: "linear-gradient(135deg, #e8f0ff 0%, #c8d8ff 100%)",
    toneHz: 520,
    backgroundImage: "background/custom.jpg",
  };
}

function setTheme(config) {
  const root = document.documentElement;
  root.style.setProperty("--page-bg", config.gradient);
  root.style.setProperty("--accent", config.accent);
  root.style.setProperty("--text", config.textColor || "#0d0d0d");

  if (config.backgroundImage) {
    setBackgroundImage(config.backgroundImage);
  } else {
    setBackgroundImage(null);
  }
}

function setBackgroundImage(src) {
  const root = document.documentElement;
  if (!src) {
    root.style.setProperty("--bg-image", "none");
    return;
  }

  const img = new Image();
  img.onload = () => root.style.setProperty("--bg-image", `url('${src}')`);
  img.onerror = () => root.style.setProperty("--bg-image", "none");
  img.src = src;
  document.documentElement.style.transition = "background 0.5s ease";
}

function typeText(element, text, speed = 25) {
  return new Promise((resolve) => {
    element.textContent = "";
    let i = 0;
    const interval = setInterval(() => {
      element.textContent += text[i] || "";
      i += 1;
      if (i > text.length) {
        clearInterval(interval);
        resolve();
      }
    }, speed);
  });
}

function formatMessage(config, response) {
  const suggestions = (config.suggestions || []).length
    ? `<ul class="suggestions">${config.suggestions
        .map((s) => `<li>${s}</li>`)
        .join("")}</ul>`
    : "";

  return `
    <div class="result-header">
      <span class="result-emoji">${config.emoji}</span>
      <div>
        <h2>${config.title}</h2>
      </div>
    </div>
    <div class="result-body">
      <p>${response}</p>
      ${suggestions}
    </div>`;
}

async function loadAudio(src) {
  return new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = src;

    const cleanup = () => {
      audio.removeEventListener("canplaythrough", onLoad);
      audio.removeEventListener("error", onError);
    };

    const onLoad = () => {
      cleanup();
      resolve(audio);
    };

    const onError = () => {
      cleanup();
      reject(new Error("Audio failed to load"));
    };

    audio.addEventListener("canplaythrough", onLoad, { once: true });
    audio.addEventListener("error", onError, { once: true });
    audio.load();
  });
}

function playTone(frequency, duration = 0.22) {
  if (!window.AudioContext && !window.webkitAudioContext) return;

  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.12, ctx.currentTime);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function initParticles() {
  particleCanvas = document.getElementById("particleCanvas");
  if (!particleCanvas) return;

  if (particleAnimationId) {
    cancelAnimationFrame(particleAnimationId);
    particleAnimationId = null;
  }

  particleCtx = particleCanvas.getContext("2d");
  resizeParticles();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeParticles, 200);
  });

  window.addEventListener("mousemove", (event) => {
    pointer.x = event.clientX / window.innerWidth;
    pointer.y = event.clientY / window.innerHeight;
  });

  createParticles();
  animateParticles();
}

function resizeParticles() {
  if (!particleCanvas) return;

  const ratio = window.devicePixelRatio || 1;
  particleCanvas.width = Math.floor(window.innerWidth * ratio);
  particleCanvas.height = Math.floor(window.innerHeight * ratio);
  particleCanvas.style.width = `${window.innerWidth}px`;
  particleCanvas.style.height = `${window.innerHeight}px`;

  if (particleCtx) {
    particleCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
}

function setParticleTheme(config) {
  particleOptions.color = config.particleColor || "200,200,200";
  particleOptions.count = config.particleCount || 64;
  particleOptions.speed = config.particleSpeed || 0.35;
  particleOptions.size = config.particleSize || 2.6;
  createParticles();
}

function createParticles() {
  if (!particleCtx) return;
  particles = Array.from({ length: particleOptions.count }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * particleOptions.speed,
    vy: (Math.random() - 0.5) * particleOptions.speed,
    size: 1 + Math.random() * particleOptions.size,
    alpha: 0.18 + Math.random() * 0.38,
  }));
}

function animateParticles() {
  if (!particleCtx || !particleCanvas) return;

  const width = particleCanvas.width / (window.devicePixelRatio || 1);
  const height = particleCanvas.height / (window.devicePixelRatio || 1);

  particleCtx.clearRect(0, 0, width, height);
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;

    // wrap
    if (p.x < 0) p.x = 1;
    if (p.x > 1) p.x = 0;
    if (p.y < 0) p.y = 1;
    if (p.y > 1) p.y = 0;

    const offsetX = (pointer.x - 0.5) * 60;
    const offsetY = (pointer.y - 0.5) * 60;
    const px = p.x * width + offsetX;
    const py = p.y * height + offsetY;

    particleCtx.beginPath();
    particleCtx.arc(px, py, p.size, 0, Math.PI * 2);
    particleCtx.fillStyle = `rgba(${particleOptions.color}, ${p.alpha})`;
    particleCtx.fill();
  });

  particleAnimationId = requestAnimationFrame(animateParticles);
}

async function playMoodSound(key, config) {
  const moodConfig = config || moods[key] || {};
  const candidates = Array.isArray(moodConfig.sounds)
    ? [...moodConfig.sounds]
    : [`sounds/${key}.mp2`, `sounds/${key}.mp3`];

  // Shuffle to randomly pick a variation
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }

  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  for (const candidate of candidates) {
    try {
      const audio = await loadAudio(candidate);
      audio.volume = 0.7;
      currentAudio = audio;
      await audio.play();
      return;
    } catch {
      // try next file
    }
  }

  const freq = moodConfig?.toneHz || 520;
  playTone(freq);
}

function showHint(text) {
  const hint = document.getElementById("hint");
  hint.textContent = text;
}

async function showMood(key, options = {}) {
  const result = document.getElementById("result");
  const moodKey = key;
  const customLabel = options.label;
  // Smart custom mood detection
if (!moods[moodKey] && customLabel) {
  const lower = customLabel.toLowerCase();

  if (lower.includes("stress") || lower.includes("tension")) {
    options.label = "Stressed 😖";
  } else if (lower.includes("love")) {
    options.label = "Loved ❤️";
  } else if (lower.includes("motivation")) {
    options.label = "Motivated 🚀";
  }
}
  const config = getMoodConfig(moodKey, customLabel);

  setStatus(`Mood: ${config.title}`);
  setTheme(config);
  setParticleTheme(config);
  showHint("Thinking...");
  result.classList.add("pulsing");

  const prompt = `${pick(aiPrefixes)}\n${pick(config.responses)}`;

  // Build skeleton and type the chosen response
  result.innerHTML = formatMessage(config, "…");
  const paragraph = result.querySelector("p");
  await typeText(paragraph, prompt, 20);

  result.classList.remove("pulsing");
  showHint("Tip: click another mood, use a preset, or try a new custom mood.");

  if (moods[moodKey] && moodKey !== "reset") {
    saveLastMood(moodKey);
    updateHistory(moodKey);
  }

  speakText(prompt);
  playMoodSound(moodKey, config);
  // 🎮 Mini game for angry mood
if (moodKey === "angry") {
  let clicks = 0;

  const gameBtn = document.createElement("button");
  gameBtn.textContent = "Click to release anger 😤";
  gameBtn.style.marginTop = "15px";

  gameBtn.onclick = () => {
    clicks++;

    if (clicks >= 10) {
      alert("Feeling better now? 😊");
      gameBtn.remove();
    }
  };

  result.appendChild(gameBtn);
}
}

function saveLastMood(key) {
  try {
    localStorage.setItem(STORAGE_KEY, key);
  } catch {
    // ignore storage errors
  }
}

function loadLastMood() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveTtsEnabled(value) {
  try {
    localStorage.setItem(TTS_KEY, value ? "1" : "0");
  } catch {
    // ignore
  }
}

function loadTtsEnabled() {
  try {
    return localStorage.getItem(TTS_KEY) !== "0";
  } catch {
    return true;
  }
}

function updateTtsToggle(button, enabled) {
  if (!button) return;
  button.setAttribute("aria-pressed", enabled ? "true" : "false");
  button.textContent = enabled ? "🔊 Narration (On)" : "🔇 Narration (Off)";
}

function saveDarkModeEnabled(value) {
  try {
    localStorage.setItem(DARK_MODE_KEY, value ? "1" : "0");
  } catch {
    // ignore
  }
}

function loadDarkModeEnabled() {
  try {
    return localStorage.getItem(DARK_MODE_KEY) === "1";
  } catch {
    return false;
  }
}

function updateDarkModeToggle(button, enabled) {
  if (!button) return;
  button.setAttribute("aria-pressed", enabled ? "true" : "false");
  button.textContent = enabled ? "🌙 Dark Mode" : "☀️ Light Mode";
}

function applyDarkMode(enabled) {
  document.body.classList.toggle("dark", !!enabled);
}

function speakText(text) {
  if (!ttsEnabled || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1.05;
  utterance.pitch = 1.0;
  utterance.volume = 0.9;
  window.speechSynthesis.speak(utterance);
}

function updateHistory(key) {
  const isKnown = Boolean(moods[key]);
  if (!isKnown || key === "reset") return;

  let history = [];
  try {
    history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch {
    history = [];
  }

  history = history.filter((item) => item !== key);
  history.unshift(key);
  history = history.slice(0, MAX_HISTORY);

  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // ignore
  }

  renderHistory(history);
  // Analytics
const counts = {};
history.forEach(m => {
  counts[m] = (counts[m] || 0) + 1;
});

const topMood = Object.keys(counts).reduce((a, b) =>
  counts[a] > counts[b] ? a : b
);

console.log("Most used mood:", topMood);
}

function renderHistory(history = []) {
  const historyRoot = document.getElementById("history");
  const list = historyRoot.querySelector("ul");

  if (!history.length) {
    historyRoot.hidden = true;
    return;
  }

  historyRoot.hidden = false;
  list.innerHTML = history
    .map((key) => {
      const mood = moods[key];
      if (!mood) return "";
      return `<li><button type=\"button\" class=\"history-btn\" data-mood=\"${key}\">${mood.emoji} ${mood.title}</button></li>`;
    })
    .join("");
}

function attachHandlers() {
  const buttons = Array.from(document.querySelectorAll("[data-mood]"));
  buttons.forEach((button) => {
    button.addEventListener("click", () => showMood(button.dataset.mood));
  });

  const analyzeBtn = document.getElementById("analyzeBtn");
  const moodInput = document.getElementById("moodInput");
  const ttsToggle = document.getElementById("ttsToggle");
  const darkBtn = document.getElementById("darkMode");

  ttsEnabled = loadTtsEnabled();
  updateTtsToggle(ttsToggle, ttsEnabled);

  darkModeEnabled = loadDarkModeEnabled();
  updateDarkModeToggle(darkBtn, darkModeEnabled);
  applyDarkMode(darkModeEnabled);

  ttsToggle.addEventListener("click", () => {
    ttsEnabled = !ttsEnabled;
    updateTtsToggle(ttsToggle, ttsEnabled);
    saveTtsEnabled(ttsEnabled);
  });

  darkBtn.addEventListener("click", () => {
    darkModeEnabled = !darkModeEnabled;
    updateDarkModeToggle(darkBtn, darkModeEnabled);
    applyDarkMode(darkModeEnabled);
    saveDarkModeEnabled(darkModeEnabled);
  });

  analyzeBtn.addEventListener("click", () => {
    const value = moodInput.value.trim();
    if (!value) return;
    showMood(value.toLowerCase(), { label: value });
    moodInput.value = "";
  });

  moodInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      analyzeBtn.click();
    }
  });

  document.getElementById("history").addEventListener("click", (event) => {
    const mood = event.target.getAttribute("data-mood");
    if (mood) {
      showMood(mood);
    }
  });
}

function setStatus(text, type = "info") {
  const status = document.getElementById("status");
  if (!status) return;
  status.textContent = text;
  status.dataset.status = type;
}

window.addEventListener("error", (event) => {
  setStatus("An error occurred; open the console for details.", "error");
  console.error(event.error || event.message);
});

function showError(error) {
  console.error(error);
  setStatus("Something went wrong. Check the console for details.", "error");
  const result = document.getElementById("result");
  if (result) {
    result.innerHTML = `<div class="result-header"><span class="result-emoji">⚠️</span><div><h2>Oops!</h2><p>Something went wrong. Open the browser console for details.</p></div></div>`;
  }
}

function init() {
  try {
    setStatus("Initializing...");
    attachHandlers();
    initParticles();

    const lastMood = loadLastMood() || "reset";
    showMood(lastMood);

    const history = (() => {
      try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
      } catch {
        return [];
      }
    })();
    renderHistory(history);

    setStatus("Ready — pick a mood!", "success");
  } catch (err) {
    showError(err);
  }
}

window.addEventListener("DOMContentLoaded", init);
