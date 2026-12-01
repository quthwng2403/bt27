/* =========================================================
   JAVA LEARNING HUB - Exercises Library & Teacher CRUD (exercises.js)
   ========================================================= */

(function (global) {
  /* ---------- 1. STUDENT / PUBLIC PRACTICE PAGE (bai-tap.html) ---------- */
  function initPracticePage() {
    const grid = document.getElementById("exerciseGrid");
    if (!grid) return;

    const searchInput = document.getElementById("searchExerciseInput");
    const levelTabs = document.querySelectorAll(".filter-tab[data-level]");
    let currentLevel = "Tất cả";

    function render() {
      const keyword = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const all = JLHStorage.getExercises();
      const filtered = all.filter((ex) => {
        const matchLevel = currentLevel === "Tất cả" || ex.level === currentLevel;
        const matchKey = !keyword ||
          ex.title.toLowerCase().includes(keyword) ||
          ex.description.toLowerCase().includes(keyword) ||
          ex.id.toLowerCase().includes(keyword);
        return matchLevel && matchKey;
      });

      const countEl = document.getElementById("exerciseResultCount");
      if (countEl) countEl.textContent = `Hiển thị ${filtered.length} / ${all.length} bài tập`;

      if (!filtered.length) {
        grid.innerHTML = `<div class="card-static text-center" style="grid-column: 1 / -1; padding: 40px;">
          <p class="text-muted">Không tìm thấy bài tập nào phù hợp với từ khóa hoặc mức độ đã chọn.</p>
        </div>`;
        return;
      }

      grid.innerHTML = filtered.map((ex) => `
        <div class="card" style="display:flex; flex-direction:column;">
          <div class="flex-between mb-1">
            <span class="badge ${JLHMain.getLevelBadgeClass(ex.level)}">${JLHMain.escapeHtml(ex.level)}</span>
            <span class="text-muted" style="font-size:0.82rem; font-family:var(--font-mono);">${JLHMain.escapeHtml(ex.id)} • ${(ex.testCases || []).length} test</span>
          </div>
          <h3 style="color:var(--navy); font-size:1.1rem; margin: 6px 0 8px;">${JLHMain.escapeHtml(ex.title)}</h3>
          <p class="text-muted" style="font-size:0.9rem; flex:1;">${JLHMain.escapeHtml(ex.description)}</p>
          <div class="io-example-grid mt-2 mb-2">
            <div class="io-box">
              <h5>Ví dụ Input</h5>
              <pre>${JLHMain.escapeHtml(ex.sampleInput || (ex.testCases[0] ? ex.testCases[0].input : ""))}</pre>
            </div>
            <div class="io-box">
              <h5>Ví dụ Output</h5>
              <pre>${JLHMain.escapeHtml(ex.sampleOutput || (ex.testCases[0] ? ex.testCases[0].expectedOutput : ""))}</pre>
            </div>
          </div>
          <div class="flex gap-sm mt-1" style="flex-wrap:wrap;">
            <a href="lam-bai.html?mode=practice&exerciseId=${encodeURIComponent(ex.id)}" class="btn btn-primary btn-sm" style="flex:1;">💻 Làm bài ngay</a>
            <button type="button" class="btn btn-ghost btn-sm btn-view-solution" data-id="${JLHMain.escapeHtml(ex.id)}">👁 Lời giải</button>
          </div>
        </div>
      `).join("");

      grid.querySelectorAll(".btn-view-solution").forEach((btn) => {
        btn.addEventListener("click", () => openSolutionModal(btn.dataset.id));
      });
    }

    function openSolutionModal(id) {
      const ex = JLHStorage.getExerciseById(id);
      if (!ex) return;
      const modal = document.getElementById("solutionModal");
      document.getElementById("solModalTitle").textContent = `${ex.id} - ${ex.title}`;
      document.getElementById("solModalBody").innerHTML = `
        <p class="mb-2"><strong>Đề bài:</strong> ${JLHMain.escapeHtml(ex.description)}</p>
        <p class="mb-1"><strong>Đầu vào:</strong> ${JLHMain.escapeHtml(ex.inputDesc || "Theo mô tả đề bài.")}</p>
        <p class="mb-2"><strong>Đầu ra:</strong> ${JLHMain.escapeHtml(ex.outputDesc || "Theo kết quả mong đợi.")}</p>
        <h4 style="color:var(--navy); margin-bottom:8px;">Lời giải Java tham khảo:</h4>
        <pre class="code-block"><code>${JLHMain.escapeHtml(ex.solutionCode || "// Giáo viên chưa cập nhật lời giải tham khảo cho bài tập này.")}</code></pre>
      `;
      modal.classList.add("open");
    }

    levelTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        levelTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        currentLevel = tab.dataset.level;
        render();
      });
    });

    if (searchInput) searchInput.addEventListener("input", render);
    const closeBtn = document.getElementById("closeSolutionModal");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => document.getElementById("solutionModal").classList.remove("open"));
    }

    render();
  }

  /* ---------- 2. TEACHER EXERCISE MANAGEMENT (quan-ly-bai-tap.html) ---------- */
  function initTeacherExerciseManager() {
    const form = document.getElementById("exerciseManagerForm");
    if (!form) return;
    if (!JLHAuth.requireTeacher()) return;

    const tcContainer = document.getElementById("testCaseRowsContainer");
    const tableBody = document.getElementById("teacherExerciseTableBody");
    const searchInput = document.getElementById("teacherExSearch");
    const levelFilter = document.getElementById("teacherExLevelFilter");
    const formTitle = document.getElementById("exerciseFormHeading");
    const editIdInput = document.getElementById("editExerciseId");
    const btnCancelEdit = document.getElementById("btnCancelExEdit");

    function createTestCaseRow(tc = { input: "", expectedOutput: "", points: 2 }) {
      const count = tcContainer.querySelectorAll(".tc-builder-row").length;
      if (count >= 5) {
        JLHMain.showToast("Mỗi bài tập tối đa 5 bộ test (tổng 10 điểm).", "error");
        return;
      }
      const row = document.createElement("div");
      row.className = "tc-builder-row";
      row.innerHTML = `
        <div>
          <label class="form-label" style="font-size:0.8rem;">Input (Test ${count + 1})</label>
          <textarea class="form-control tc-input" rows="2" placeholder="Ví dụ: 5 7" required>${JLHMain.escapeHtml(tc.input)}</textarea>
        </div>
        <div>
          <label class="form-label" style="font-size:0.8rem;">Expected Output</label>
          <textarea class="form-control tc-output" rows="2" placeholder="Ví dụ: 12" required>${JLHMain.escapeHtml(tc.expectedOutput)}</textarea>
        </div>
        <div>
          <label class="form-label" style="font-size:0.8rem;">Điểm</label>
          <input type="number" class="form-control tc-points" min="1" max="10" step="0.5" value="${tc.points || 2}" required />
        </div>
        <div style="padding-top:24px;">
          <button type="button" class="btn btn-danger btn-sm btn-remove-tc" title="Xóa test">✕</button>
        </div>
      `;
      row.querySelector(".btn-remove-tc").addEventListener("click", () => {
        if (tcContainer.querySelectorAll(".tc-builder-row").length <= 1) {
          JLHMain.showToast("Bài tập cần có ít nhất 1 bộ test.", "error");
          return;
        }
        row.remove();
        renumberTestLabels();
      });
      tcContainer.appendChild(row);
    }

    function renumberTestLabels() {
      tcContainer.querySelectorAll(".tc-builder-row").forEach((row, idx) => {
        const lbl = row.querySelector("label");
        if (lbl) lbl.textContent = `Input (Test ${idx + 1})`;
      });
    }

    function resetForm() {
      form.reset();
      editIdInput.value = "";
      formTitle.textContent = "➕ Thêm bài tập mới";
      btnCancelEdit.classList.add("hidden");
      tcContainer.innerHTML = "";
      for (let i = 0; i < 5; i++) {
        createTestCaseRow({ input: "", expectedOutput: "", points: 2 });
      }
    }

    function loadIntoForm(ex) {
      editIdInput.value = ex.id;
      formTitle.textContent = `✏️ Chỉnh sửa bài tập (${ex.id})`;
      btnCancelEdit.classList.remove("hidden");
      document.getElementById("exTitle").value = ex.title;
      document.getElementById("exLevel").value = ex.level;
      document.getElementById("exDescription").value = ex.description;
      document.getElementById("exInputDesc").value = ex.inputDesc || "";
      document.getElementById("exOutputDesc").value = ex.outputDesc || "";
      document.getElementById("exSampleInput").value = ex.sampleInput || "";
      document.getElementById("exSampleOutput").value = ex.sampleOutput || "";
      document.getElementById("exSolutionCode").value = ex.solutionCode || "";

      tcContainer.innerHTML = "";
      (ex.testCases || []).forEach((tc) => createTestCaseRow(tc));
      if (!ex.testCases || !ex.testCases.length) createTestCaseRow();
      window.scrollTo({ top: 120, behavior: "smooth" });
    }

    function renderTable() {
      const kw = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const lv = levelFilter ? levelFilter.value : "Tất cả";
      const list = JLHStorage.getExercises().filter((ex) => {
        const okLv = lv === "Tất cả" || ex.level === lv;
        const okKw = !kw || ex.title.toLowerCase().includes(kw) || ex.id.toLowerCase().includes(kw);
        return okLv && okKw;
      });

      if (!list.length) {
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Chưa có bài tập phù hợp.</td></tr>`;
        return;
      }

      tableBody.innerHTML = list.map((ex) => {
        const totalPts = (ex.testCases || []).reduce((s, t) => s + (Number(t.points) || 2), 0);
        return `
          <tr>
            <td style="font-family:var(--font-mono); font-weight:700;">${JLHMain.escapeHtml(ex.id)}</td>
            <td>
              <strong>${JLHMain.escapeHtml(ex.title)}</strong>
              <div class="text-muted" style="font-size:0.82rem;">${JLHMain.escapeHtml(ex.description.slice(0, 75))}${ex.description.length > 75 ? "..." : ""}</div>
            </td>
            <td><span class="badge ${JLHMain.getLevelBadgeClass(ex.level)}">${JLHMain.escapeHtml(ex.level)}</span></td>
            <td>${(ex.testCases || []).length} test</td>
            <td><strong>${totalPts} đ</strong></td>
            <td>
              <div class="flex gap-sm">
                <button type="button" class="btn btn-outline btn-sm btn-edit-ex" data-id="${ex.id}">Sửa</button>
                <button type="button" class="btn btn-danger btn-sm btn-del-ex" data-id="${ex.id}">Xóa</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");

      tableBody.querySelectorAll(".btn-edit-ex").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ex = JLHStorage.getExerciseById(btn.dataset.id);
          if (ex) loadIntoForm(ex);
        });
      });
      tableBody.querySelectorAll(".btn-del-ex").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.id;
          if (!confirm(`Bạn có chắc chắn muốn xóa bài tập ${id}?`)) return;
          const remaining = JLHStorage.getExercises().filter((e) => e.id !== id);
          JLHStorage.saveExercises(remaining);
          renderTable();
          JLHMain.showToast(`Đã xóa bài tập ${id}.`, "success");
        });
      });
    }

    document.getElementById("btnAddTestCase").addEventListener("click", () => {
      createTestCaseRow({ input: "", expectedOutput: "", points: 2 });
    });

    btnCancelEdit.addEventListener("click", resetForm);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const rows = tcContainer.querySelectorAll(".tc-builder-row");
      const testCases = [];
      rows.forEach((row) => {
        const inp = row.querySelector(".tc-input").value.trim();
        const out = row.querySelector(".tc-output").value.trim();
        const pts = parseFloat(row.querySelector(".tc-points").value) || 2;
        if (out !== "") {
          testCases.push({ input: inp, expectedOutput: out, points: pts });
        }
      });

      if (!testCases.length) {
        JLHMain.showToast("Vui lòng nhập ít nhất 1 bộ test hợp lệ.", "error");
        return;
      }

      const list = JLHStorage.getExercises();
      const editId = editIdInput.value.trim();
      const payload = {
        id: editId || JLHStorage.generateId("EX"),
        title: document.getElementById("exTitle").value.trim(),
        level: document.getElementById("exLevel").value,
        chapter: 2,
        description: document.getElementById("exDescription").value.trim(),
        inputDesc: document.getElementById("exInputDesc").value.trim(),
        outputDesc: document.getElementById("exOutputDesc").value.trim(),
        sampleInput: document.getElementById("exSampleInput").value.trim() || testCases[0].input,
        sampleOutput: document.getElementById("exSampleOutput").value.trim() || testCases[0].expectedOutput,
        starterCode: `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Viết lời giải Java tại đây\n        \n    }\n}`,
        solutionCode: document.getElementById("exSolutionCode").value.trim(),
        testCases
      };

      if (editId) {
        const idx = list.findIndex((item) => item.id === editId);
        if (idx >= 0) list[idx] = { ...list[idx], ...payload };
        JLHMain.showToast(`Đã cập nhật bài tập ${editId}!`, "success");
      } else {
        list.unshift(payload);
        JLHMain.showToast(`Đã thêm bài tập mới ${payload.id}!`, "success");
      }

      JLHStorage.saveExercises(list);
      resetForm();
      renderTable();
    });

    if (searchInput) searchInput.addEventListener("input", renderTable);
    if (levelFilter) levelFilter.addEventListener("change", renderTable);

    resetForm();
    renderTable();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPracticePage();
    initTeacherExerciseManager();
  });

  global.JLHExercises = { initPracticePage, initTeacherExerciseManager };
})(window);
