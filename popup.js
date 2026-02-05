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
  countdownOpacity: 0.92,
  countdownShape: "rounded"
};

const enabledEl = document.getElementById("enabled");
const sizeEl = document.getElementById("size");
const sizeValueEl = document.getElementById("sizeValue");
const themeEl = document.getElementById("theme");
const opacityEl = document.getElementById("opacity");
const opacityValueEl = document.getElementById("opacityValue");
const shapeEl = document.getElementById("shape");
const timelineTypeEl = document.getElementById("timelineType");
const timelineTitleEl = document.getElementById("timelineTitle");
const timelineDateEl = document.getElementById("timelineDate");
const birthDateEl = document.getElementById("birthDate");
const lifeExpectancyEl = document.getElementById("lifeExpectancy");
const targetDateField = document.getElementById("targetDateField");
const birthDateField = document.getElementById("birthDateField");
const lifeExpectancyField = document.getElementById("lifeExpectancyField");
const timerStartEl = document.getElementById("timerStart");
const timerStopEl = document.getElementById("timerStop");
const timerStatusEl = document.getElementById("timerStatus");
const characterCategoryEl = document.getElementById("characterCategory");
const characterGridEl = document.getElementById("characterGrid");
const characterPreviewEl = document.getElementById("characterPreview");
const characterNameEl = document.getElementById("characterName");

function updateSizeLabel(value) {
  sizeValueEl.textContent = `${value}px`;
}

function populateSelect(selectEl, options) {
  selectEl.innerHTML = "";
  options.forEach((option) => {
    const opt = document.createElement("option");
    opt.value = option.id;
    opt.textContent = option.label;
    selectEl.appendChild(opt);
  });
}

function categorizeCharacter(charId) {
  if (['cat', 'fox', 'bunny'].includes(charId)) return 'base';
  if (['lantern', 'lion', 'firecracker'].includes(charId)) return 'festive';
  if (charId === 'monster-cat') return 'animated';
  if (['zombie', 'train-zombie', 'queen-aura'].includes(charId)) return 'special';
  if (charId.startsWith('cute-')) return 'cute';
  if (charId.startsWith('char-')) return 'custom';
  return 'base';
}

let currentCharacter = DEFAULTS.character;

function renderCharacterGrid(category = 'all') {
  characterGridEl.innerHTML = '';
  const acb = globalThis.ACB || {};
  const characters = acb.characterList || [];

  const filteredChars = category === 'all'
    ? characters
    : characters.filter(char => categorizeCharacter(char.id) === category);

  filteredChars.forEach(char => {
    const item = document.createElement('div');
    item.className = 'character-item';
    if (char.id === currentCharacter) {
      item.classList.add('selected');
    }

    const img = document.createElement('img');
    img.src = chrome.runtime.getURL(char.file);
    img.alt = char.label;
    img.draggable = false;

    const charCategory = categorizeCharacter(char.id);
    if (charCategory === 'animated') {
      const badge = document.createElement('span');
      badge.className = 'character-badge animated';
      badge.textContent = '动画';
      item.appendChild(badge);
    }

    item.appendChild(img);
    item.title = char.label;

    item.addEventListener('click', () => {
      currentCharacter = char.id;
      saveSettings({ character: char.id });
      updateCharacterPreview(char);
      renderCharacterGrid(category);
    });

    characterGridEl.appendChild(item);
  });
}

function updateCharacterPreview(char) {
  const previewChar = characterPreviewEl.querySelector('.preview-char');
  previewChar.style.backgroundImage = `url("${chrome.runtime.getURL(char.file)}")`;
  characterNameEl.textContent = char.label;
}


function formatDHMS(msLeft) {
  const totalSeconds = Math.max(0, Math.floor(msLeft / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function updateTimerStatus(settings) {
  if (!settings.countdownActive) {
    timerStatusEl.textContent = "未开启";
    return;
  }
  const msLeft = settings.countdownEnd - Date.now();
  if (msLeft <= 0) {
    timerStatusEl.textContent = "已结束";
    return;
  }
  timerStatusEl.textContent = `运行中 ${formatDHMS(msLeft)}`;
}

function updateOpacityLabel(value) {
  const pct = Math.round(Number(value) * 100);
  opacityValueEl.textContent = `${pct}%`;
}

function updateTimelineFields(type) {
  const isDeath = type === "death";
  targetDateField.style.display = isDeath ? "none" : "grid";
  birthDateField.style.display = isDeath ? "grid" : "none";
  lifeExpectancyField.style.display = isDeath ? "grid" : "none";
  if (!timelineTitleEl.value.trim()) {
    const titles = {
      death: "死亡倒计时",
      wedding: "结婚倒计时",
      college: "上大学倒计时",
      work: "工作倒计时",
      custom: "倒计时"
    };
    timelineTitleEl.value = titles[type] || "倒计时";
  }
}

function loadSettings() {
  chrome.storage.local.get(DEFAULTS, (settings) => {
    enabledEl.checked = settings.enabled;
    sizeEl.value = settings.size;
    updateSizeLabel(settings.size);
    themeEl.value = settings.theme || DEFAULTS.theme;
    if (!themeEl.value && themeEl.options.length) {
      themeEl.value = themeEl.options[0].value;
    }
    opacityEl.value = settings.countdownOpacity ?? DEFAULTS.countdownOpacity;
    updateOpacityLabel(opacityEl.value);
    shapeEl.value = settings.countdownShape || DEFAULTS.countdownShape;
    if (!shapeEl.value && shapeEl.options.length) {
      shapeEl.value = shapeEl.options[0].value;
    }
    timelineTypeEl.value = settings.countdownMode || DEFAULTS.countdownMode;
    timelineTitleEl.value = settings.countdownTitle || DEFAULTS.countdownTitle;
    timelineDateEl.value = settings.countdownEnd
      ? new Date(settings.countdownEnd).toISOString().slice(0, 16)
      : "";
    birthDateEl.value = settings.birthDate || "";
    lifeExpectancyEl.value =
      settings.lifeExpectancyYears || DEFAULTS.lifeExpectancyYears;
    updateTimelineFields(timelineTypeEl.value);
    updateTimerStatus(settings);

    currentCharacter = settings.character || DEFAULTS.character;
    renderCharacterGrid('all');
    const acb = globalThis.ACB || {};
    const selectedChar = (acb.characterList || []).find(c => c.id === currentCharacter);
    if (selectedChar) {
      updateCharacterPreview(selectedChar);
    }
  });
}

function saveSettings(patch) {
  chrome.storage.local.set(patch);
}

enabledEl.addEventListener("change", () => {
  saveSettings({ enabled: enabledEl.checked });
});

sizeEl.addEventListener("input", () => {
  updateSizeLabel(sizeEl.value);
});

sizeEl.addEventListener("change", () => {
  saveSettings({ size: Number(sizeEl.value) });
});


themeEl.addEventListener("change", () => {
  saveSettings({ theme: themeEl.value });
});

opacityEl.addEventListener("input", () => {
  updateOpacityLabel(opacityEl.value);
});

opacityEl.addEventListener("change", () => {
  saveSettings({ countdownOpacity: Number(opacityEl.value) });
});

shapeEl.addEventListener("change", () => {
  saveSettings({ countdownShape: shapeEl.value });
});

timerStartEl.addEventListener("click", () => {
  const type = timelineTypeEl.value;
  const title = timelineTitleEl.value.trim() || "倒计时";
  let countdownEnd = 0;
  let countdownStart = Date.now();
  const patch = {
    countdownActive: true,
    countdownTitle: title,
    countdownMode: type
  };

  if (type === "death") {
    const birthValue = birthDateEl.value;
    const lifeYears = Math.max(40, Number(lifeExpectancyEl.value) || 80);
    const birthDate = new Date(birthValue);
    if (!birthValue || Number.isNaN(birthDate.getTime())) {
      timerStatusEl.textContent = "请填写有效出生日期";
      return;
    }
    const end = new Date(birthDate);
    end.setFullYear(end.getFullYear() + lifeYears);
    countdownEnd = end.getTime();
    countdownStart = birthDate.getTime();
    patch.birthDate = birthValue;
    patch.lifeExpectancyYears = lifeYears;
  } else {
    const targetValue = timelineDateEl.value;
    const targetDate = new Date(targetValue);
    if (!targetValue || Number.isNaN(targetDate.getTime())) {
      timerStatusEl.textContent = "请选择目标时间";
      return;
    }
    countdownEnd = targetDate.getTime();
    patch.countdownStart = countdownStart;
  }

  patch.countdownEnd = countdownEnd;
  patch.countdownStart = countdownStart;
  saveSettings(patch);
  updateTimerStatus({ countdownActive: true, countdownEnd });
});

timerStopEl.addEventListener("click", () => {
  saveSettings({ countdownActive: false, countdownEnd: 0 });
  updateTimerStatus({ countdownActive: false, countdownEnd: 0 });
});

timelineTypeEl.addEventListener("change", () => {
  updateTimelineFields(timelineTypeEl.value);
});

characterCategoryEl.addEventListener("change", () => {
  renderCharacterGrid(characterCategoryEl.value);
});

const acb = globalThis.ACB || {};
populateSelect(themeEl, acb.themeList || []);
populateSelect(shapeEl, acb.shapeList || []);
loadSettings();
