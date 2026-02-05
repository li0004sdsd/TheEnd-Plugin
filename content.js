const ACB = globalThis.ACB || {};

const DEFAULTS = {
  character: "cat",
  size: 96,
  enabled: true,
  countdownActive: false,
  countdownEnd: 0,
  countdownStart: 0,
  countdownTitle: "倒计时",
  countdownMode: "custom",
  birthDate: "",
  lifeExpectancyYears: 80,
  theme: "ios-light",
  countdownPosX: 24,
  countdownPosY: 24,
  countdownOpacity: 0.92,
  countdownShape: "rounded"
};

const FALLBACK_CHARACTER_LIST = [
  { id: "cat", file: "assets/cat.svg" },
  { id: "fox", file: "assets/fox.svg" },
  { id: "bunny", file: "assets/bunny.svg" },
  { id: "lantern", file: "assets/festive-lantern.svg" },
  { id: "lion", file: "assets/festive-lion.svg" },
  { id: "firecracker", file: "assets/festive-firecracker.svg" }
];

const CHARACTER_LIST = Array.isArray(ACB.characterList)
  ? ACB.characterList
  : FALLBACK_CHARACTER_LIST;

const CHARACTER_URLS = Object.fromEntries(
  CHARACTER_LIST.map((item) => [item.id, chrome.runtime.getURL(item.file)])
);

const MONSTER_CAT_FRAMES = {
  idle: [
    chrome.runtime.getURL("assets/monster-cat-idle-1.svg"),
    chrome.runtime.getURL("assets/monster-cat-idle-2.svg"),
    chrome.runtime.getURL("assets/monster-cat-idle-3.svg")
  ],
  run: [
    chrome.runtime.getURL("assets/monster-cat-run-1.svg"),
    chrome.runtime.getURL("assets/monster-cat-run-2.svg"),
    chrome.runtime.getURL("assets/monster-cat-run-3.svg")
  ]
};

const getThemePalette =
  typeof ACB.getThemePalette === "function"
    ? ACB.getThemePalette
    : (key) => ({
        background: "linear-gradient(90deg, #071327 0%, #0f2f5a 50%, #071327 100%)",
        text: "#dbe8ff",
        title: "#8fc1ff",
        detail: "#a8c6f1",
        border: "rgba(120, 160, 230, 0.35)",
        progressTrack: "rgba(219, 232, 255, 0.2)",
        progressFill:
          "linear-gradient(90deg, #58c2ff 0%, #7b8cff 60%, #ff88d1 100%)",
        alert: "linear-gradient(90deg, #8f2e1d 0%, #e84b2f 50%, #8f2e1d 100%)"
      });

const SHAPE_PRESETS = ACB.shapePresets || {};

let followerEl = null;
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let lastMouseX = 0;
let lastMouseY = 0;
let lastMouseTime = 0;
let velX = 0;
let velY = 0;
let lastDirX = 0;
let lastDirY = 1;
const followDistance = 64;
const wiggleAmp = 6;
const wiggleSpeed = 0.0045;
const wigglePhase = Math.random() * Math.PI * 2;
const driftAmp = 10;
let driftX = 0;
let driftY = 0;
let driftTargetX = (Math.random() - 0.5) * driftAmp * 2;
let driftTargetY = (Math.random() - 0.5) * driftAmp * 2;
let driftNextChange = performance.now() + 600;
let lastMoveTime = 0;
let animMode = "idle";
let animFrame = 0;
let animLastSwap = 0;
let sizePx = DEFAULTS.size;
let enabled = DEFAULTS.enabled;
let currentSettings = { ...DEFAULTS };
let countdownEl = null;
let countdownTimer = null;
let countdownStyleEl = null;
let countdownTitleEl = null;
let countdownStatusEl = null;
let countdownDetailEl = null;
let countdownProgressEl = null;
let countdownProgressFill = null;
let countdownBgEl = null;
let countdownExpanded = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let isDragging = false;
let dragMoved = false;
let speechBubbleEl = null;
let particleContainer = null;

function ensureFollower() {
  if (followerEl) return;
  followerEl = document.createElement("div");
  followerEl.setAttribute("aria-hidden", "true");
  followerEl.style.position = "fixed";
  followerEl.style.left = "0";
  followerEl.style.top = "0";
  followerEl.style.width = `${sizePx}px`;
  followerEl.style.height = `${sizePx}px`;
  followerEl.style.pointerEvents = "auto";
  followerEl.style.zIndex = "2147483647";
  followerEl.style.backgroundRepeat = "no-repeat";
  followerEl.style.backgroundPosition = "center";
  followerEl.style.backgroundSize = "contain";
  followerEl.style.transform = "translate(-9999px, -9999px)";
  followerEl.style.transition = "opacity 120ms ease";
  followerEl.style.opacity = "1";
  followerEl.style.cursor = "pointer";
  document.documentElement.appendChild(followerEl);

  followerEl.addEventListener("click", onCharacterClick);
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  requestAnimationFrame(tick);
}

function ensureCountdown() {
  if (countdownEl) return;
  if (!countdownStyleEl) {
    countdownStyleEl = document.createElement("style");
    countdownStyleEl.textContent = `
      @keyframes acbPulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.02); }
        100% { transform: scale(1); }
      }
      @keyframes acbGlow {
        0% { box-shadow: 0 10px 28px rgba(0,0,0,0.28); }
        50% { box-shadow: 0 14px 32px rgba(0,0,0,0.32); }
        100% { box-shadow: 0 10px 28px rgba(0,0,0,0.28); }
      }
      @keyframes acbBounce {
        0%, 100% { transform: translateY(0); }
        25% { transform: translateY(-10px) scale(1.05); }
        50% { transform: translateY(-5px) scale(1.02); }
        75% { transform: translateY(-7px) scale(1.03); }
      }
    `;
    document.documentElement.appendChild(countdownStyleEl);
  }
  countdownEl = document.createElement("div");
  countdownEl.setAttribute("aria-live", "polite");
  countdownEl.style.position = "fixed";
  countdownEl.style.left = `${currentSettings.countdownPosX || 24}px`;
  countdownEl.style.top = `${currentSettings.countdownPosY || 24}px`;
  countdownEl.style.width = "auto";
  countdownEl.style.maxWidth = "calc(100vw - 24px)";
  countdownEl.style.display = "none";
  countdownEl.style.alignItems = "center";
  countdownEl.style.gap = "18px";
  countdownEl.style.height = "64px";
  countdownEl.style.padding = "0 20px";
  countdownEl.style.justifyContent = "flex-start";
  countdownEl.style.background = "transparent";
  countdownEl.style.color = "#dbe8ff";
  countdownEl.style.fontFamily = "Trebuchet MS, Arial, sans-serif";
  countdownEl.style.fontSize = "16px";
  countdownEl.style.letterSpacing = "0.6px";
  countdownEl.style.zIndex = "2147483647";
  countdownEl.style.pointerEvents = "auto";
  countdownEl.style.boxShadow = "0 10px 28px rgba(0, 0, 0, 0.35)";
  countdownEl.style.border = "1px solid rgba(120, 160, 230, 0.35)";
  countdownEl.style.borderRadius = "12px";
  countdownEl.style.cursor = "pointer";
  countdownEl.style.userSelect = "none";

  const content = document.createElement("div");
  content.style.display = "flex";
  content.style.alignItems = "center";
  content.style.justifyContent = "flex-start";
  content.style.width = "auto";
  content.style.gap = "18px";
  content.style.position = "relative";
  content.style.zIndex = "1";

  countdownBgEl = document.createElement("div");
  countdownBgEl.style.position = "absolute";
  countdownBgEl.style.inset = "0";
  countdownBgEl.style.borderRadius = "12px";
  countdownBgEl.style.zIndex = "0";
  countdownBgEl.style.pointerEvents = "none";
  countdownEl.appendChild(countdownBgEl);

  const left = document.createElement("div");
  left.style.display = "flex";
  left.style.flexDirection = "column";
  left.style.gap = "4px";

  countdownTitleEl = document.createElement("div");
  countdownTitleEl.style.fontWeight = "600";
  countdownTitleEl.style.textTransform = "uppercase";
  countdownTitleEl.style.fontSize = "12px";
  countdownTitleEl.style.letterSpacing = "1.4px";
  countdownTitleEl.style.color = "#8fc1ff";

  countdownStatusEl = document.createElement("div");
  countdownStatusEl.style.fontSize = "18px";
  countdownStatusEl.style.letterSpacing = "0.4px";

  left.appendChild(countdownTitleEl);
  left.appendChild(countdownStatusEl);

  const right = document.createElement("div");
  right.style.display = "flex";
  right.style.flexDirection = "column";
  right.style.alignItems = "flex-end";
  right.style.gap = "6px";
  right.style.marginLeft = "auto";

  countdownDetailEl = document.createElement("div");
  countdownDetailEl.style.fontSize = "12px";
  countdownDetailEl.style.color = "#a8c6f1";
  countdownDetailEl.style.display = "none";

  countdownProgressEl = document.createElement("div");
  countdownProgressEl.style.height = "6px";
  countdownProgressEl.style.width = "180px";
  countdownProgressEl.style.borderRadius = "999px";
  countdownProgressEl.style.background = "rgba(219, 232, 255, 0.2)";
  countdownProgressEl.style.overflow = "hidden";
  countdownProgressEl.style.display = "none";

  const progressFill = document.createElement("div");
  progressFill.style.height = "100%";
  progressFill.style.width = "0%";
  progressFill.style.background =
    "linear-gradient(90deg, #58c2ff 0%, #7b8cff 60%, #ff88d1 100%)";
  progressFill.style.transition = "width 0.2s ease";
  progressFill.setAttribute("data-acb-progress", "true");
  countdownProgressFill = progressFill;
  countdownProgressEl.appendChild(progressFill);

  right.appendChild(countdownDetailEl);
  right.appendChild(countdownProgressEl);

  content.appendChild(left);
  content.appendChild(right);
  countdownEl.appendChild(content);
  document.documentElement.appendChild(countdownEl);

  countdownEl.addEventListener("click", () => {
    if (isDragging || dragMoved) {
      dragMoved = false;
      return;
    }
    countdownExpanded = !countdownExpanded;
    countdownEl.style.height = countdownExpanded ? "96px" : "64px";
    countdownDetailEl.style.display = countdownExpanded ? "block" : "none";
    countdownProgressEl.style.display = countdownExpanded ? "block" : "none";
  });

  countdownEl.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    isDragging = true;
    dragMoved = false;
    countdownEl.style.cursor = "grabbing";
    const rect = countdownEl.getBoundingClientRect();
    dragOffsetX = event.clientX - rect.left;
    dragOffsetY = event.clientY - rect.top;
    countdownEl.setPointerCapture(event.pointerId);
  });

  countdownEl.addEventListener("pointermove", (event) => {
    if (!isDragging) return;
    const maxX = window.innerWidth - countdownEl.offsetWidth - 8;
    const maxY = window.innerHeight - countdownEl.offsetHeight - 8;
    const nextX = Math.min(maxX, Math.max(8, event.clientX - dragOffsetX));
    const nextY = Math.min(maxY, Math.max(8, event.clientY - dragOffsetY));
    if (
      Math.abs(nextX - (parseFloat(countdownEl.style.left) || 0)) > 2 ||
      Math.abs(nextY - (parseFloat(countdownEl.style.top) || 0)) > 2
    ) {
      dragMoved = true;
    }
    countdownEl.style.left = `${nextX}px`;
    countdownEl.style.top = `${nextY}px`;
  });

  const endDrag = (event) => {
    if (!isDragging) return;
    isDragging = false;
    countdownEl.style.cursor = "pointer";
    countdownEl.releasePointerCapture(event.pointerId);
    const rect = countdownEl.getBoundingClientRect();
    chrome.storage.local.set({
      countdownPosX: Math.round(rect.left),
      countdownPosY: Math.round(rect.top)
    });
  };

  countdownEl.addEventListener("pointerup", endDrag);
  countdownEl.addEventListener("pointercancel", endDrag);
}

function clearCountdownTimer() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

function formatDuration(msLeft) {
  const totalSeconds = Math.max(0, Math.floor(msLeft / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  if (days > 0) return `${days}d ${hours}h`;
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return `${hours}h ${minutes}m`;
}

function formatDHMS(msLeft) {
  const totalSeconds = Math.max(0, Math.floor(msLeft / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function computeLifeEnd(birthDate, lifeYears) {
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  const end = new Date(birth);
  end.setFullYear(end.getFullYear() + lifeYears);
  return end;
}

function applyCountdownTheme(theme, opacity) {
  const palette = getThemePalette(theme);
  if (!countdownEl) return palette;
  if (countdownBgEl) {
    countdownBgEl.style.background = palette.background;
    countdownBgEl.style.opacity = String(opacity ?? DEFAULTS.countdownOpacity);
  }
  countdownEl.style.color = palette.text;
  countdownEl.style.border = `1px solid ${palette.border}`;
  applyCountdownShape(currentSettings.countdownShape);
  if (countdownTitleEl) countdownTitleEl.style.color = palette.title;
  if (countdownDetailEl) countdownDetailEl.style.color = palette.detail;
  if (countdownProgressEl) countdownProgressEl.style.background = palette.progressTrack;
  if (countdownProgressFill) countdownProgressFill.style.background = palette.progressFill;
  return palette;
}

function applyCountdownShape(shape) {
  const preset = SHAPE_PRESETS[shape];
  const radius = preset?.radius || (shape === "circle" ? "999px" : shape === "square" ? "4px" : "16px");
  const borderWidth = preset?.borderWidth ?? 1;
  const shadow = preset?.shadow;
  const clipPath = preset?.clipPath || "none";

  if (countdownEl) {
    countdownEl.style.borderRadius = radius;
    countdownEl.style.borderWidth = `${borderWidth}px`;
    if (shadow) countdownEl.style.boxShadow = shadow;
    countdownEl.style.clipPath = clipPath;
  }
  if (countdownBgEl) {
    countdownBgEl.style.borderRadius = radius;
    countdownBgEl.style.clipPath = clipPath;
  }
  if (countdownProgressEl) countdownProgressEl.style.borderRadius = radius;
  if (countdownProgressFill) countdownProgressFill.style.borderRadius = radius;
}

function updateProgress(start, end) {
  if (!countdownProgressEl) return;
  const fill = countdownProgressEl.querySelector("[data-acb-progress]");
  if (!fill) return;
  const pct = getProgressPct(start, end);
  fill.style.width = `${pct.toFixed(1)}%`;
}

function getProgressPct(start, end) {
  if (!start || !end || end <= start) return 0;
  const now = Date.now();
  return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
}

function updateCountdown() {
  if (!countdownEl) return;
  if (!currentSettings.countdownActive) {
    countdownEl.style.display = "none";
    clearCountdownTimer();
    return;
  }

  let endTime = currentSettings.countdownEnd;
  let startTime = currentSettings.countdownStart;
  let title = currentSettings.countdownTitle || "倒计时";

  if (currentSettings.countdownMode === "death") {
    const lifeEnd = computeLifeEnd(
      currentSettings.birthDate,
      Number(currentSettings.lifeExpectancyYears || 80)
    );
    if (lifeEnd) {
      endTime = lifeEnd.getTime();
    }
    if (!currentSettings.countdownTitle || currentSettings.countdownTitle === "倒计时") {
      title = "死亡倒计时";
    }
    if (!startTime && currentSettings.birthDate) {
      const birth = new Date(currentSettings.birthDate).getTime();
      if (!Number.isNaN(birth)) startTime = birth;
    }
  }

  const msLeft = endTime - Date.now();
  if (msLeft <= 0) {
    const palette = applyCountdownTheme(
      currentSettings.theme,
      currentSettings.countdownOpacity
    );
    countdownTitleEl.textContent = title;
    countdownStatusEl.textContent = "时间到 - 你还活着吗？";
    countdownDetailEl.textContent = "0d 0h 0m 0s";
    countdownEl.style.display = "flex";
    countdownEl.style.justifyContent = "center";
    if (countdownBgEl) {
      countdownBgEl.style.background = palette.alert;
    }
    countdownEl.style.animation = "acbPulse 0.6s ease-in-out infinite, acbGlow 1.2s ease-in-out infinite";
    currentSettings.countdownActive = false;
    clearCountdownTimer();
    setTimeout(() => {
      if (countdownEl) countdownEl.style.display = "none";
    }, 2500);
    return;
  }

  const palette = applyCountdownTheme(
    currentSettings.theme,
    currentSettings.countdownOpacity
  );
  countdownTitleEl.textContent = title;
  countdownStatusEl.textContent = formatDHMS(msLeft);
  const pct = getProgressPct(startTime, endTime);
  countdownDetailEl.textContent =
    currentSettings.countdownMode === "death"
      ? `剩余生命 ${formatDHMS(msLeft)} · 进度 ${pct.toFixed(1)}%`
      : `剩余 ${formatDHMS(msLeft)} · 进度 ${pct.toFixed(1)}%`;
  countdownEl.style.display = "flex";
  countdownEl.style.justifyContent = "flex-start";
  if (countdownBgEl) {
    countdownBgEl.style.background = palette.background;
  }
  countdownEl.style.animation = "none";
  updateProgress(startTime, endTime);
}

function removeFollower() {
  if (!followerEl) return;
  window.removeEventListener("mousemove", onMouseMove);
  followerEl.removeEventListener("click", onCharacterClick);
  followerEl.remove();
  followerEl = null;
  if (speechBubbleEl) {
    speechBubbleEl.remove();
    speechBubbleEl = null;
  }
  if (particleContainer) {
    particleContainer.remove();
    particleContainer = null;
  }
}

function onCharacterClick(event) {
  event.stopPropagation();

  const messages = ACB.interactionMessages?.[currentSettings.character]
    || ACB.interactionMessages?.default
    || ["你好！"];

  const message = messages[Math.floor(Math.random() * messages.length)];
  showSpeechBubble(message);
  createParticleEffect(event.clientX, event.clientY);

  if (followerEl) {
    followerEl.style.animation = "acbBounce 0.5s ease";
    setTimeout(() => {
      if (followerEl) followerEl.style.animation = "";
    }, 500);
  }
}

function showSpeechBubble(message) {
  if (speechBubbleEl) {
    speechBubbleEl.remove();
  }

  speechBubbleEl = document.createElement("div");
  speechBubbleEl.style.position = "fixed";
  speechBubbleEl.style.left = "0";
  speechBubbleEl.style.top = "0";
  speechBubbleEl.style.background = "linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%)";
  speechBubbleEl.style.color = "#333";
  speechBubbleEl.style.padding = "10px 16px";
  speechBubbleEl.style.borderRadius = "20px";
  speechBubbleEl.style.fontSize = "14px";
  speechBubbleEl.style.fontWeight = "500";
  speechBubbleEl.style.boxShadow = "0 4px 12px rgba(0,0,0,0.15)";
  speechBubbleEl.style.zIndex = "2147483646";
  speechBubbleEl.style.pointerEvents = "none";
  speechBubbleEl.style.maxWidth = "200px";
  speechBubbleEl.style.wordWrap = "break-word";
  speechBubbleEl.style.border = "2px solid #da5b2a";
  speechBubbleEl.style.opacity = "0";
  speechBubbleEl.style.transition = "opacity 0.3s ease, transform 0.3s ease";
  speechBubbleEl.style.transform = "translate(-50%, -120%) scale(0.8)";
  speechBubbleEl.textContent = message;

  const arrow = document.createElement("div");
  arrow.style.position = "absolute";
  arrow.style.bottom = "-8px";
  arrow.style.left = "50%";
  arrow.style.transform = "translateX(-50%)";
  arrow.style.width = "0";
  arrow.style.height = "0";
  arrow.style.borderLeft = "8px solid transparent";
  arrow.style.borderRight = "8px solid transparent";
  arrow.style.borderTop = "8px solid #da5b2a";
  speechBubbleEl.appendChild(arrow);

  document.documentElement.appendChild(speechBubbleEl);

  setTimeout(() => {
    if (speechBubbleEl) {
      speechBubbleEl.style.opacity = "1";
      speechBubbleEl.style.transform = "translate(-50%, -120%) scale(1)";
    }
  }, 10);

  setTimeout(() => {
    if (speechBubbleEl) {
      speechBubbleEl.style.opacity = "0";
      speechBubbleEl.style.transform = "translate(-50%, -120%) scale(0.8)";
      setTimeout(() => {
        if (speechBubbleEl) {
          speechBubbleEl.remove();
          speechBubbleEl = null;
        }
      }, 300);
    }
  }, 2500);
}

function createParticleEffect(x, y) {
  const emotionEffects = ACB.emotionEffects?.happy || {
    particles: ["✨", "💖", "🌟"],
    color: "#FFD700"
  };

  for (let i = 0; i < 6; i++) {
    const particle = document.createElement("div");
    const emoji = emotionEffects.particles[Math.floor(Math.random() * emotionEffects.particles.length)];

    particle.textContent = emoji;
    particle.style.position = "fixed";
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.fontSize = "20px";
    particle.style.pointerEvents = "none";
    particle.style.zIndex = "2147483645";
    particle.style.opacity = "1";
    particle.style.transition = "all 1s ease-out";

    document.documentElement.appendChild(particle);

    const angle = (Math.PI * 2 * i) / 6;
    const distance = 60 + Math.random() * 40;
    const targetX = x + Math.cos(angle) * distance;
    const targetY = y + Math.sin(angle) * distance - 30;

    requestAnimationFrame(() => {
      particle.style.left = `${targetX}px`;
      particle.style.top = `${targetY}px`;
      particle.style.opacity = "0";
      particle.style.transform = "scale(1.5)";
    });

    setTimeout(() => {
      particle.remove();
    }, 1000);
  }
}

function updateSpeechBubblePosition() {
  if (!speechBubbleEl || !followerEl) return;
  const offsetX = currentX;
  const offsetY = currentY - sizePx / 2 - 20;
  speechBubbleEl.style.left = `${offsetX}px`;
  speechBubbleEl.style.top = `${offsetY}px`;
}

function onMouseMove(event) {
  targetX = event.clientX;
  targetY = event.clientY;
  const now = performance.now();
  lastMoveTime = now;
  if (lastMouseTime) {
    const dt = Math.max(8, now - lastMouseTime);
    velX = (targetX - lastMouseX) / dt;
    velY = (targetY - lastMouseY) / dt;
  }
  lastMouseX = targetX;
  lastMouseY = targetY;
  lastMouseTime = now;
}

function tick() {
  if (!followerEl) return;
  const speed = Math.hypot(velX, velY);
  if (speed > 0.01) {
    lastDirX = velX / speed;
    lastDirY = velY / speed;
  }

  const now = performance.now();
  if (currentSettings.character === "monster-cat") {
    const isMoving = now - lastMoveTime < 180 && speed > 0.02;
    const nextMode = isMoving ? "run" : "idle";
    const swapInterval = isMoving ? 100 : 260;
    if (nextMode !== animMode) {
      animMode = nextMode;
      animFrame = 0;
      animLastSwap = now;
    } else if (now - animLastSwap > swapInterval) {
      animFrame = (animFrame + 1) % MONSTER_CAT_FRAMES[animMode].length;
      animLastSwap = now;
    }
    followerEl.style.backgroundImage = `url(\"${MONSTER_CAT_FRAMES[animMode][animFrame]}\")`;
  }

  const wiggle = Math.sin(now * wiggleSpeed + wigglePhase) * wiggleAmp;
  if (now > driftNextChange) {
    driftTargetX = (Math.random() - 0.5) * driftAmp * 2;
    driftTargetY = (Math.random() - 0.5) * driftAmp * 2;
    driftNextChange = now + 500 + Math.random() * 900;
  }
  driftX += (driftTargetX - driftX) * 0.08;
  driftY += (driftTargetY - driftY) * 0.08;
  const perpX = -lastDirY;
  const perpY = lastDirX;
  const offsetTargetX =
    targetX - lastDirX * followDistance + perpX * wiggle + driftX;
  const offsetTargetY =
    targetY - lastDirY * followDistance + perpY * wiggle + driftY;

  currentX += (offsetTargetX - currentX) * 0.14;
  currentY += (offsetTargetY - currentY) * 0.14;

  const offsetX = currentX - sizePx / 2;
  const offsetY = currentY - sizePx / 2;
  followerEl.style.transform = `translate(${offsetX}px, ${offsetY}px)`;

  updateSpeechBubblePosition();

  requestAnimationFrame(tick);
}

function applySettings(settings) {
  currentSettings = { ...currentSettings, ...settings };
  enabled = currentSettings.enabled ?? DEFAULTS.enabled;
  sizePx = Number(currentSettings.size ?? DEFAULTS.size);

  if (!enabled) {
    removeFollower();
  } else {
    ensureFollower();
    followerEl.style.width = `${sizePx}px`;
    followerEl.style.height = `${sizePx}px`;
    if (currentSettings.character === "monster-cat") {
      animMode = "idle";
      animFrame = 0;
      animLastSwap = performance.now();
      followerEl.style.backgroundImage = `url("${MONSTER_CAT_FRAMES.idle[0]}")`;
    } else {
      const url =
        CHARACTER_URLS[currentSettings.character] || CHARACTER_URLS[DEFAULTS.character];
      followerEl.style.backgroundImage = `url("${url}")`;
    }
  }

  ensureCountdown();
  if (countdownEl && !isDragging) {
    const posX = currentSettings.countdownPosX ?? 24;
    const posY = currentSettings.countdownPosY ?? 24;
    countdownEl.style.left = `${posX}px`;
    countdownEl.style.top = `${posY}px`;
  }
  applyCountdownTheme(currentSettings.theme, currentSettings.countdownOpacity);
  applyCountdownShape(currentSettings.countdownShape);
  updateCountdown();
  if (currentSettings.countdownActive && !countdownTimer) {
    countdownTimer = setInterval(updateCountdown, 250);
  }
}

chrome.storage.local.get(DEFAULTS, applySettings);

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;
  const updated = {};
  if (changes.character) updated.character = changes.character.newValue;
  if (changes.size) updated.size = changes.size.newValue;
  if (changes.enabled) updated.enabled = changes.enabled.newValue;
  if (changes.countdownActive) {
    updated.countdownActive = changes.countdownActive.newValue;
  }
  if (changes.countdownEnd) updated.countdownEnd = changes.countdownEnd.newValue;
  if (changes.countdownStart) {
    updated.countdownStart = changes.countdownStart.newValue;
  }
  if (changes.countdownTitle) {
    updated.countdownTitle = changes.countdownTitle.newValue;
  }
  if (changes.countdownMode) updated.countdownMode = changes.countdownMode.newValue;
  if (changes.birthDate) updated.birthDate = changes.birthDate.newValue;
  if (changes.lifeExpectancyYears) {
    updated.lifeExpectancyYears = changes.lifeExpectancyYears.newValue;
  }
  if (changes.theme) updated.theme = changes.theme.newValue;
  if (changes.countdownPosX) {
    updated.countdownPosX = changes.countdownPosX.newValue;
  }
  if (changes.countdownPosY) {
    updated.countdownPosY = changes.countdownPosY.newValue;
  }
  if (changes.countdownOpacity) {
    updated.countdownOpacity = changes.countdownOpacity.newValue;
  }
  if (changes.countdownShape) {
    updated.countdownShape = changes.countdownShape.newValue;
  }
  applySettings(updated);
});
