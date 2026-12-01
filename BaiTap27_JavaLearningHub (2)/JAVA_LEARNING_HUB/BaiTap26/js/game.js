// ============================================================================
// GAME.JS - Cơ chế game phản xạ chuột 3 Level, thời gian, đổi màu nền & âm thanh
// ============================================================================

const POINTS_PER_HIT = 10;

const LEVEL_CONFIGS = {
  1: {
    level: 1,
    name: "LEVEL 1 – EASY",
    hudClass: "level-1",
    targetSize: 84,
    spawnIntervalMs: 1150,
    targetLifetimeMs: 1500
  },
  2: {
    level: 2,
    name: "LEVEL 2 – MEDIUM",
    hudClass: "level-2",
    targetSize: 64,
    spawnIntervalMs: 800,
    targetLifetimeMs: 1000
  },
  3: {
    level: 3,
    name: "LEVEL 3 – HARD",
    hudClass: "level-3",
    targetSize: 46,
    spawnIntervalMs: 500,
    targetLifetimeMs: 600
  }
};

const ARENA_THEMES = [
  "theme-midnight",
  "theme-ocean",
  "theme-plum",
  "theme-slate",
  "theme-indigo-glow"
];

let audioCtx = null;
let soundEnabled = true;

function playTone(freq, durationSec = 0.09, type = "sine") {
  if (!soundEnabled) return;
  try {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + durationSec);
  } catch {
    // Bỏ qua nếu trình duyệt chặn âm thanh
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const arenaStage = document.getElementById("arenaStage");
  if (!arenaStage) return;

  const scoreDisplay = document.getElementById("scoreDisplay");
  const timerDisplay = document.getElementById("timerDisplay");
  const levelDisplay = document.getElementById("levelDisplay");
  const levelHudCard = document.getElementById("levelHudCard");
  const levelBanner = document.getElementById("levelBanner");
  const arenaOverlay = document.getElementById("arenaOverlay");
  const overlayTitle = document.getElementById("overlayTitle");
  const overlayText = document.getElementById("overlayText");

  const presetBtns = document.querySelectorAll(".preset-btn");
  const customSecondsInput = document.getElementById("customSecondsInput");
  const startGameBtn = document.getElementById("startGameBtn");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const gameOverCard = document.getElementById("gameOverCard");

  const finalScoreText = document.getElementById("finalScoreText");
  const maxLevelText = document.getElementById("maxLevelText");
  const playedDurationText = document.getElementById("playedDurationText");

  const changeBgBtn = document.getElementById("changeBgBtn");
  const playerInfoBtn = document.getElementById("playerInfoBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");

  const playerModal = document.getElementById("playerModal");
  const closePlayerModalBtn = document.getElementById("closePlayerModalBtn");
  const okPlayerModalBtn = document.getElementById("okPlayerModalBtn");
  const playerEditForm = document.getElementById("playerEditForm");
  const inputPlayerName = document.getElementById("inputPlayerName");
  const inputPlayerMssv = document.getElementById("inputPlayerMssv");
  const modalPlayerName = document.getElementById("modalPlayerName");
  const modalPlayerMssv = document.getElementById("modalPlayerMssv");

  let selectedDuration = 30;
  let remainingSeconds = 30;
  let score = 0;
  let currentLevel = 1;
  let highestLevel = 1;
  let isPlaying = false;
  let themeIndex = 0;
  let bannerTimerId = null;

  let countdownIntervalId = null;
  let spawnIntervalId = null;
  let activeTargetTimeoutId = null;

  function syncPlayerModalView() {
    const profile = getPlayerProfile();
    if (modalPlayerName) modalPlayerName.textContent = profile.name;
    if (modalPlayerMssv) modalPlayerMssv.textContent = profile.mssv;
    if (inputPlayerName) inputPlayerName.value = profile.name;
    if (inputPlayerMssv) inputPlayerMssv.value = profile.mssv;
  }

  function openPlayerModal() {
    syncPlayerModalView();
    playerModal.classList.remove("hidden");
  }

  function closePlayerModal() {
    playerModal.classList.add("hidden");
  }

  changeBgBtn.addEventListener("click", () => {
    arenaStage.classList.remove(...ARENA_THEMES);
    themeIndex = (themeIndex + 1) % ARENA_THEMES.length;
    arenaStage.classList.add(ARENA_THEMES[themeIndex]);
    playTone(520, 0.06, "triangle");
  });

  playerInfoBtn.addEventListener("click", openPlayerModal);
  closePlayerModalBtn.addEventListener("click", closePlayerModal);
  okPlayerModalBtn.addEventListener("click", closePlayerModal);
  playerModal.addEventListener("click", (e) => {
    if (e.target === playerModal) closePlayerModal();
  });

  playerEditForm.addEventListener("submit", (e) => {
    e.preventDefault();
    savePlayerProfile(inputPlayerName.value, inputPlayerMssv.value);
    syncPlayerModalView();
    closePlayerModal();
  });

  soundToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.textContent = soundEnabled ? "Âm thanh: Bật" : "Âm thanh: Tắt";
    soundToggleBtn.setAttribute("aria-pressed", String(soundEnabled));
    if (soundEnabled) playTone(660, 0.08, "sine");
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isPlaying) return;
      const secs = Number(btn.dataset.seconds);
      setSelectedDuration(secs, btn);
    });
  });

  customSecondsInput.addEventListener("change", () => {
    if (isPlaying) return;
    const raw = Number(customSecondsInput.value);
    const clamped = Number.isFinite(raw) ? Math.min(300, Math.max(5, Math.round(raw))) : 30;
    setSelectedDuration(clamped, null);
  });

  function setSelectedDuration(seconds, matchingPresetBtn) {
    selectedDuration = seconds;
    remainingSeconds = seconds;
    customSecondsInput.value = String(seconds);
    timerDisplay.textContent = `${remainingSeconds}s`;
    timerDisplay.classList.remove("urgent");

    presetBtns.forEach((b) => b.classList.remove("active"));
    if (matchingPresetBtn) {
      matchingPresetBtn.classList.add("active");
    } else {
      presetBtns.forEach((b) => {
        if (Number(b.dataset.seconds) === seconds) b.classList.add("active");
      });
    }
  }

  function setConfigLocked(locked) {
    customSecondsInput.disabled = locked;
    startGameBtn.disabled = locked;
    presetBtns.forEach((b) => {
      b.disabled = locked;
    });
  }

  function applyLevelState(levelNum, announceUpgrade = false) {
    const cfg = LEVEL_CONFIGS[levelNum];
    if (!cfg) return;

    currentLevel = cfg.level;
    if (cfg.level > highestLevel) {
      highestLevel = cfg.level;
    }

    levelDisplay.textContent = cfg.name;
    levelHudCard.classList.remove("level-1", "level-2", "level-3");
    levelHudCard.classList.add(cfg.hudClass);

    if (announceUpgrade) {
      showLevelBanner(`Lên cấp! Bạn đã chuyển sang ${cfg.name} — Mục tiêu nhỏ hơn và xuất hiện nhanh hơn!`);
      playTone(880, 0.14, "triangle");
    }

    if (isPlaying) {
      restartSpawnerForCurrentLevel();
    }
  }

  function showLevelBanner(message) {
    levelBanner.textContent = message;
    levelBanner.classList.remove("hidden");
    clearTimeout(bannerTimerId);
    bannerTimerId = setTimeout(() => {
      levelBanner.classList.add("hidden");
    }, 2800);
  }

  function checkLevelProgression() {
    if (currentLevel >= 3) return;
    const possibleTargetsInLevel = Math.max(
      1,
      Math.floor((selectedDuration * 1000) / LEVEL_CONFIGS[currentLevel].spawnIntervalMs)
    );
    const maxScoreForLevel = possibleTargetsInLevel * POINTS_PER_HIT;
    const upgradeThreshold = (2 / 3) * maxScoreForLevel;

    if (score > upgradeThreshold) {
      applyLevelState(currentLevel + 1, true);
    }
  }

  function clearActiveTarget() {
    clearTimeout(activeTargetTimeoutId);
    const existingTarget = arenaStage.querySelector(".target-btn");
    if (existingTarget) {
      existingTarget.remove();
    }
  }

  function spawnTarget() {
    if (!isPlaying) return;
    clearActiveTarget();

    const cfg = LEVEL_CONFIGS[currentLevel];
    const size = cfg.targetSize;
    const pad = 10;
    const maxLeft = Math.max(pad, arenaStage.clientWidth - size - pad);
    const maxTop = Math.max(pad, arenaStage.clientHeight - size - pad);

    const left = Math.floor(pad + Math.random() * (maxLeft - pad + 1));
    const top = Math.floor(pad + Math.random() * (maxTop - pad + 1));

    const target = document.createElement("button");
    target.type = "button";
    target.className = "target-btn";
    target.style.width = `${size}px`;
    target.style.height = `${size}px`;
    target.style.left = `${left}px`;
    target.style.top = `${top}px`;
    target.setAttribute("aria-label", `Mục tiêu cấp ${currentLevel}, cộng ${POINTS_PER_HIT} điểm`);
    target.textContent = `+${POINTS_PER_HIT}`;

    target.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!isPlaying) return;

      const rect = arenaStage.getBoundingClientRect();
      createRipple(e.clientX - rect.left, e.clientY - rect.top);

      score += POINTS_PER_HIT;
      scoreDisplay.textContent = String(score);
      playTone(720 + currentLevel * 120, 0.08, "sine");

      target.remove();
      clearTimeout(activeTargetTimeoutId);
      checkLevelProgression();
    });

    arenaStage.appendChild(target);

    activeTargetTimeoutId = setTimeout(() => {
      if (target.isConnected) {
        target.remove();
      }
    }, cfg.targetLifetimeMs);
  }

  function createRipple(x, y) {
    const ripple = document.createElement("span");
    ripple.className = "hit-ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    arenaStage.appendChild(ripple);
    setTimeout(() => ripple.remove(), 420);
  }

  function restartSpawnerForCurrentLevel() {
    clearInterval(spawnIntervalId);
    const cfg = LEVEL_CONFIGS[currentLevel];
    spawnTarget();
    spawnIntervalId = setInterval(() => {
      if (isPlaying) spawnTarget();
    }, cfg.spawnIntervalMs);
  }

  function startGame() {
    clearInterval(countdownIntervalId);
    clearInterval(spawnIntervalId);
    clearActiveTarget();

    const inputVal = Number(customSecondsInput.value);
    const validDuration = Number.isFinite(inputVal)
      ? Math.min(300, Math.max(5, Math.round(inputVal)))
      : selectedDuration;
    setSelectedDuration(validDuration, null);

    score = 0;
    currentLevel = 1;
    highestLevel = 1;
    remainingSeconds = selectedDuration;
    isPlaying = true;

    scoreDisplay.textContent = "0";
    timerDisplay.textContent = `${remainingSeconds}s`;
    timerDisplay.classList.remove("urgent");
    levelBanner.classList.add("hidden");
    gameOverCard.classList.add("hidden");
    arenaOverlay.classList.add("hidden");

    arenaStage.classList.remove("locked");
    setConfigLocked(true);
    applyLevelState(1, false);
    playTone(587, 0.12, "triangle");

    countdownIntervalId = setInterval(() => {
      remainingSeconds -= 1;
      if (remainingSeconds <= 0) {
        remainingSeconds = 0;
        timerDisplay.textContent = "0s";
        finishGame();
        return;
      }
      timerDisplay.textContent = `${remainingSeconds}s`;
      if (remainingSeconds <= 5) {
        timerDisplay.classList.add("urgent");
        playTone(440, 0.06, "sine");
      }
    }, 1000);
  }

  function finishGame() {
    isPlaying = false;
    clearInterval(countdownIntervalId);
    clearInterval(spawnIntervalId);
    clearActiveTarget();

    arenaStage.classList.add("locked");
    timerDisplay.classList.remove("urgent");
    setConfigLocked(false);

    const bestLevelCfg = LEVEL_CONFIGS[highestLevel] || LEVEL_CONFIGS[1];
    finalScoreText.textContent = String(score);
    maxLevelText.textContent = bestLevelCfg.name;
    playedDurationText.textContent = `${selectedDuration}s`;

    overlayTitle.textContent = "Trò chơi đã kết thúc";
    overlayText.textContent = "Thao tác trong khu vực chơi đã khóa. Xem tổng kết bên dưới hoặc nhấn Chơi lại.";
    arenaOverlay.classList.remove("hidden");
    gameOverCard.classList.remove("hidden");

    playTone(330, 0.22, "sawtooth");

    const profile = getPlayerProfile();
    addScoreToTop5({
      name: profile.name,
      mssv: profile.mssv,
      score,
      levelLabel: bestLevelCfg.name,
      levelNumber: highestLevel,
      duration: selectedDuration
    });
  }

  startGameBtn.addEventListener("click", startGame);
  playAgainBtn.addEventListener("click", startGame);
});
