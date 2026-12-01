// ============================================================================
// MAIN.JS - Điều hướng responsive & hồ sơ người chơi mặc định
// ============================================================================

const DEFAULT_PLAYER = {
  name: "Nguyễn Quốc Thắng",
  mssv: "231A011030"
};

const PLAYER_STORAGE_KEY = "ttt_baitap26_player_v1";

function getPlayerProfile() {
  try {
    const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PLAYER };
    const parsed = JSON.parse(raw);
    return {
      name: (parsed.name && String(parsed.name).trim()) || DEFAULT_PLAYER.name,
      mssv: (parsed.mssv && String(parsed.mssv).trim()) || DEFAULT_PLAYER.mssv
    };
  } catch {
    return { ...DEFAULT_PLAYER };
  }
}

function savePlayerProfile(name, mssv) {
  const cleanProfile = {
    name: (name || "").trim() || DEFAULT_PLAYER.name,
    mssv: (mssv || "").trim() || DEFAULT_PLAYER.mssv
  };
  localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(cleanProfile));
  return cleanProfile;
}

document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }
});
