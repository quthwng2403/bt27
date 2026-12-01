/* =========================================================
   JAVA LEARNING HUB - Shared UI Utilities (main.js)
   ========================================================= */

(function (global) {
  const JLHMain = {
    escapeHtml(str) {
      if (str === null || str === undefined) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    },

    formatNow() {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    },

    getLevelBadgeClass(level) {
      switch (level) {
        case "Dễ": return "badge-easy";
        case "Trung bình": return "badge-medium";
        case "Khó": return "badge-hard";
        case "Nâng cao": return "badge-advanced";
        default: return "badge-navy";
      }
    },

    showToast(message, type = "info") {
      let container = document.getElementById("toastContainer");
      if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        container.className = "toast-container";
        document.body.appendChild(container);
      }
      const toast = document.createElement("div");
      toast.className = `toast ${type}`;
      toast.textContent = message;
      container.appendChild(toast);

      setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(20px)";
        toast.style.transition = "all 0.25s ease";
        setTimeout(() => toast.remove(), 260);
      }, 3200);
    },

    getQueryParam(name) {
      const params = new URLSearchParams(window.location.search);
      return params.get(name);
    },

    initNavbar() {
      const toggle = document.getElementById("navToggle");
      const menu = document.getElementById("navMenu");
      if (toggle && menu) {
        toggle.addEventListener("click", () => {
          menu.classList.toggle("open");
          toggle.setAttribute("aria-expanded", menu.classList.contains("open"));
        });
      }

      // Highlight current page link
      const current = window.location.pathname.split("/").pop() || "index.html";
      document.querySelectorAll(".nav-link").forEach((link) => {
        const href = link.getAttribute("href");
        if (href === current) {
          link.classList.add("active");
        }
      });

      // Render auth pill
      if (window.JLHAuth) {
        JLHAuth.renderNavAuth();
      }

      // Inject teacher quick link in menu if logged in as teacher
      if (window.JLHAuth && JLHAuth.isTeacher() && menu && !menu.querySelector('a[href="quan-ly-bai-tap.html"]')) {
        const a = document.createElement("a");
        a.href = "quan-ly-bai-tap.html";
        a.className = "nav-link" + (current.startsWith("quan-ly-") ? " active" : "");
        a.innerHTML = "⚙️ Quản trị GV";
        menu.appendChild(a);
      }
    },

    initHomeStats() {
      const exCountEl = document.getElementById("statExerciseCount");
      const testCountEl = document.getElementById("statAssessmentCount");
      const studentCountEl = document.getElementById("statStudentCount");
      if (!window.JLHStorage) return;

      if (exCountEl) {
        exCountEl.textContent = JLHStorage.getExercises().length + "+";
      }
      if (testCountEl) {
        const total = JLHStorage.getTests().length + JLHStorage.getExams().length;
        testCountEl.textContent = total + " đề";
      }
      if (studentCountEl) {
        const users = JLHStorage.getUsers().filter((u) => u.role === "student").length;
        const results = JLHStorage.getResults();
        const uniqueStudents = new Set(results.map((r) => r.studentId));
        studentCountEl.textContent = Math.max(users, uniqueStudents.size, 120) + "+";
      }
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    JLHMain.initNavbar();
    JLHMain.initHomeStats();
  });

  global.JLHMain = JLHMain;
})(window);
