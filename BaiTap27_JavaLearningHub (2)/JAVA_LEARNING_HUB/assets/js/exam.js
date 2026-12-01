/* =========================================================
   JAVA LEARNING HUB - Quiz, Exam, Workspace & Results (exam.js)
   Handles: kiem-tra.html, thi.html, lam-bai.html,
            quan-ly-de-thi.html, ket-qua.html, quan-ly-ket-qua.html
   ========================================================= */

(function (global) {
  /* ---------- HELPER: Pre-fill Student Identity ---------- */
  function prefillStudentFields(nameId, mssvId) {
    const user = JLHAuth.getCurrentUser();
    const nameEl = document.getElementById(nameId);
    const idEl = document.getElementById(mssvId);
    if (user) {
      if (nameEl && !nameEl.value) nameEl.value = user.fullName || "";
      if (idEl && !idEl.value) idEl.value = user.studentId || "";
    }
  }

  /* ---------- 1. STUDENT QUIZ PAGE (kiem-tra.html) ---------- */
  function initQuizSelectionPage() {
    const testSelect = document.getElementById("selectQuizAssessment");
    if (!testSelect) return;

    prefillStudentFields("quizStudentName", "quizStudentId");
    const assignedTests = JLHStorage.getTests().filter((t) => t.assigned);
    const listArea = document.getElementById("quizExerciseListArea");
    const cardsBox = document.getElementById("quizExerciseCards");
    const metaBox = document.getElementById("quizMetaSummary");

    if (!assignedTests.length) {
      testSelect.innerHTML = `<option value="">-- Chưa có đề kiểm tra nào được giao --</option>`;
      return;
    }

    testSelect.innerHTML = `<option value="">-- Chọn đề kiểm tra được giao --</option>` +
      assignedTests.map((t) => `<option value="${t.id}">${JLHMain.escapeHtml(t.title)} (${t.level} • ${t.duration} phút)</option>`).join("");

    document.getElementById("btnLoadQuizExercises").addEventListener("click", () => {
      const sName = document.getElementById("quizStudentName").value.trim();
      const sId = document.getElementById("quizStudentId").value.trim().toUpperCase();
      const testId = testSelect.value;

      if (!sName || !sId) {
        JLHMain.showToast("Vui lòng nhập đầy đủ Họ tên và Mã số sinh viên!", "error");
        return;
      }
      if (!testId) {
        JLHMain.showToast("Vui lòng chọn một đề kiểm tra!", "error");
        return;
      }
      if (JLHAuth.isStudent()) {
        JLHAuth.updateStudentProfile(sName, sId);
      }

      const test = JLHStorage.getTestById(testId);
      if (!test) return;

      const exercises = test.exerciseIds.map((id) => JLHStorage.getExerciseById(id)).filter(Boolean);
      metaBox.innerHTML = `
        <div class="alert alert-info">
          <strong>Đề kiểm tra:</strong> ${JLHMain.escapeHtml(test.title)} &nbsp;|&nbsp;
          <strong>Thời gian:</strong> ${test.duration} phút &nbsp;|&nbsp;
          <strong>Sinh viên:</strong> ${JLHMain.escapeHtml(sName)} (${JLHMain.escapeHtml(sId)})
        </div>
      `;

      cardsBox.innerHTML = exercises.map((ex, idx) => `
        <div class="card" style="display:flex; flex-direction:column;">
          <div class="flex-between mb-1">
            <span class="badge badge-navy">Bài ${idx + 1}</span>
            <span class="badge ${JLHMain.getLevelBadgeClass(ex.level)}">${JLHMain.escapeHtml(ex.level)}</span>
          </div>
          <h3 style="color:var(--navy); margin:6px 0;">${JLHMain.escapeHtml(ex.title)}</h3>
          <p class="text-muted" style="font-size:0.9rem; flex:1;">${JLHMain.escapeHtml(ex.description)}</p>
          <a href="lam-bai.html?mode=test&testId=${encodeURIComponent(test.id)}&exerciseId=${encodeURIComponent(ex.id)}&studentName=${encodeURIComponent(sName)}&studentId=${encodeURIComponent(sId)}"
             class="btn btn-primary btn-sm mt-2">✏️ Chọn bài này để làm</a>
        </div>
      `).join("");

      listArea.classList.remove("hidden");
    });
  }

  /* ---------- 2. STUDENT EXAM PAGE (thi.html) ---------- */
  function initExamSelectionPage() {
    const examSelect = document.getElementById("selectFinalExam");
    if (!examSelect) return;

    prefillStudentFields("examStudentName", "examStudentId");
    const assignedExams = JLHStorage.getExams().filter((e) => e.assigned);
    const previewBox = document.getElementById("examPreviewBox");

    if (!assignedExams.length) {
      examSelect.innerHTML = `<option value="">-- Chưa có đề thi nào được giao --</option>`;
      return;
    }

    examSelect.innerHTML = `<option value="">-- Chọn đề thi được giao --</option>` +
      assignedExams.map((e) => `<option value="${e.id}">${JLHMain.escapeHtml(e.title)} (${e.exerciseIds.length} bài • ${e.duration} phút)</option>`).join("");

    examSelect.addEventListener("change", () => {
      const exam = JLHStorage.getExamById(examSelect.value);
      if (!exam) {
        previewBox.classList.add("hidden");
        return;
      }
      const exList = exam.exerciseIds.map((id) => JLHStorage.getExerciseById(id)).filter(Boolean);
      previewBox.innerHTML = `
        <div class="card-static mt-2" style="background: var(--blue-soft); border-color:#BFDBFE;">
          <div class="flex-between mb-1">
            <strong style="color:var(--navy);">${JLHMain.escapeHtml(exam.title)}</strong>
            <span class="badge ${JLHMain.getLevelBadgeClass(exam.level)}">${JLHMain.escapeHtml(exam.level)}</span>
          </div>
          <p class="text-muted" style="font-size:0.9rem;">Thời gian làm bài: <strong>${exam.duration} phút</strong> • Số lượng: <strong>${exList.length} bài tập</strong> (mỗi bài 5 bộ test, thang điểm 10).</p>
          <ul class="lesson-bullets mt-1">
            ${exList.map((e, i) => `<li><strong>Bài ${i + 1}:</strong> ${JLHMain.escapeHtml(e.title)} (${JLHMain.escapeHtml(e.level)})</li>`).join("")}
          </ul>
        </div>
      `;
      previewBox.classList.remove("hidden");
    });

    document.getElementById("btnStartExam").addEventListener("click", () => {
      const sName = document.getElementById("examStudentName").value.trim();
      const sId = document.getElementById("examStudentId").value.trim().toUpperCase();
      const examId = examSelect.value;

      if (!sName || !sId) {
        JLHMain.showToast("Vui lòng nhập đầy đủ Họ tên và Mã số sinh viên!", "error");
        return;
      }
      if (!examId) {
        JLHMain.showToast("Vui lòng chọn đề thi trước khi bắt đầu!", "error");
        return;
      }
      if (JLHAuth.isStudent()) {
        JLHAuth.updateStudentProfile(sName, sId);
      }
      window.location.href = `lam-bai.html?mode=exam&examId=${encodeURIComponent(examId)}&studentName=${encodeURIComponent(sName)}&studentId=${encodeURIComponent(sId)}`;
    });
  }

  /* ---------- 3. CODING & AUTO-GRADING WORKSPACE (lam-bai.html) ---------- */
  function initCodingWorkspace() {
    const editor = document.getElementById("codeEditor");
    if (!editor) return;

    const mode = JLHMain.getQueryParam("mode") || "practice";
    const testId = JLHMain.getQueryParam("testId");
    const examId = JLHMain.getQueryParam("examId");
    const exerciseId = JLHMain.getQueryParam("exerciseId");

    const session = JLHAuth.getCurrentUser();
    let studentName = JLHMain.getQueryParam("studentName") || (session ? session.fullName : "Khách thực hành");
    let studentId = JLHMain.getQueryParam("studentId") || (session ? session.studentId : "GUEST");

    let assessmentTitle = "Luyện tập tự do";
    let assessmentId = "PRACTICE";
    let durationMinutes = 0;
    let exercises = [];

    if (mode === "exam" && examId) {
      const exam = JLHStorage.getExamById(examId);
      if (exam) {
        assessmentTitle = exam.title;
        assessmentId = exam.id;
        durationMinutes = Number(exam.duration) || 45;
        exercises = exam.exerciseIds.map((id) => JLHStorage.getExerciseById(id)).filter(Boolean);
      }
    } else if (mode === "test" && testId) {
      const test = JLHStorage.getTestById(testId);
      if (test) {
        assessmentTitle = test.title;
        assessmentId = test.id;
        durationMinutes = Number(test.duration) || 15;
      }
      const ex = JLHStorage.getExerciseById(exerciseId) || JLHStorage.getExercises()[0];
      if (ex) exercises = [ex];
    } else {
      const ex = JLHStorage.getExerciseById(exerciseId) || JLHStorage.getExercises()[0];
      if (ex) exercises = [ex];
    }

    if (!exercises.length) {
      document.getElementById("problemTitle").textContent = "Không tìm thấy bài tập.";
      return;
    }

    // Store per-exercise code drafts in memory
    const codeMap = {};
    exercises.forEach((ex) => {
      codeMap[ex.id] = ex.starterCode || `import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}`;
    });

    let activeIndex = 0;
    let timerInterval = null;
    let remainingSeconds = durationMinutes * 60;
    let submittedExam = false;

    // Header info
    document.getElementById("wsStudentInfo").textContent = `${studentName} (${studentId})`;
    document.getElementById("wsAssessmentInfo").textContent =
      `${mode === "exam" ? "Thi" : mode === "test" ? "Kiểm tra" : "Luyện tập"}: ${assessmentTitle}`;

    // Multi-exercise tabs for Exam mode
    const tabsContainer = document.getElementById("examExerciseTabs");
    if (exercises.length > 1) {
      tabsContainer.classList.remove("hidden");
    }

    function renderExerciseTabs() {
      if (exercises.length <= 1) return;
      tabsContainer.innerHTML = exercises.map((ex, idx) => `
        <button type="button" class="filter-tab ${idx === activeIndex ? "active" : ""}" data-idx="${idx}">
          Bài ${idx + 1}: ${JLHMain.escapeHtml(ex.title)}
        </button>
      `).join("");
      tabsContainer.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          codeMap[exercises[activeIndex].id] = editor.value;
          activeIndex = parseInt(btn.dataset.idx, 10);
          renderCurrentExercise();
        });
      });
    }

    function renderCurrentExercise() {
      const ex = exercises[activeIndex];
      document.getElementById("problemTitle").textContent =
        exercises.length > 1 ? `Bài ${activeIndex + 1}/${exercises.length}: ${ex.title}` : ex.title;
      const badge = document.getElementById("problemLevelBadge");
      badge.className = "badge " + JLHMain.getLevelBadgeClass(ex.level);
      badge.textContent = ex.level;
      document.getElementById("problemDescription").textContent = ex.description;
      document.getElementById("problemInputDesc").textContent = ex.inputDesc || "Đọc từ System.in";
      document.getElementById("problemOutputDesc").textContent = ex.outputDesc || "In ra System.out";
      document.getElementById("sampleInputPre").textContent = ex.sampleInput || (ex.testCases[0] ? ex.testCases[0].input : "");
      document.getElementById("sampleOutputPre").textContent = ex.sampleOutput || (ex.testCases[0] ? ex.testCases[0].expectedOutput : "");
      editor.value = codeMap[ex.id];
      renderExerciseTabs();
    }

    // Countdown timer
    const timerBox = document.getElementById("examTimerBox");
    const timerValue = document.getElementById("examTimerValue");
    if (durationMinutes > 0) {
      timerBox.classList.remove("hidden");
      const updateTimerText = () => {
        const m = Math.floor(remainingSeconds / 60);
        const s = remainingSeconds % 60;
        timerValue.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        if (remainingSeconds <= 120) timerBox.classList.add("urgent");
      };
      updateTimerText();
      timerInterval = setInterval(() => {
        remainingSeconds--;
        updateTimerText();
        if (remainingSeconds <= 0) {
          clearInterval(timerInterval);
          if (!submittedExam) {
            JLHMain.showToast("Hết thời gian làm bài! Hệ thống tự động nộp bài.", "error");
            handleSubmit(true);
          }
        }
      }, 1000);
    }

    // Tab indentation support inside textarea
    editor.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        editor.value = editor.value.substring(0, start) + "    " + editor.value.substring(end);
        editor.selectionStart = editor.selectionEnd = start + 4;
      }
    });

    // Run sample button (Chạy thử)
    document.getElementById("btnRunSample").addEventListener("click", () => {
      const ex = exercises[activeIndex];
      codeMap[ex.id] = editor.value;
      const sampleIn = ex.sampleInput || (ex.testCases[0] ? ex.testCases[0].input : "");
      const sampleOut = ex.sampleOutput || (ex.testCases[0] ? ex.testCases[0].expectedOutput : "");
      const runRes = JLHGrading.runSingle(editor.value, sampleIn);

      const panel = document.getElementById("gradingResultPanel");
      panel.classList.remove("hidden");

      if (runRes.ok) {
        const matched = runRes.output.trim() === sampleOut.trim();
        panel.innerHTML = `
          <div class="alert ${matched ? "alert-success" : "alert-warning"}">
            <strong>Kết quả chạy thử (Sample Test):</strong> ${matched ? "✓ Khớp với ví dụ mẫu!" : "⚠ Đầu ra chưa khớp với ví dụ mẫu."}
          </div>
          <div class="testcase-io">
            <div><strong>Input mẫu:</strong><pre>${JLHMain.escapeHtml(sampleIn)}</pre></div>
            <div><strong>Mong đợi:</strong><pre>${JLHMain.escapeHtml(sampleOut)}</pre></div>
            <div><strong>Thực tế:</strong><pre>${JLHMain.escapeHtml(runRes.output || "(trống)")}</pre></div>
          </div>
        `;
      } else {
        panel.innerHTML = `
          <div class="alert alert-danger">
            <strong>Lỗi chạy thử:</strong> ${JLHMain.escapeHtml(runRes.error)}
          </div>
        `;
      }
    });

    // Clear button (Xóa nội dung)
    document.getElementById("btnClearCode").addEventListener("click", () => {
      if (!confirm("Bạn muốn xóa nội dung code hiện tại và khôi phục khung mẫu?")) return;
      const ex = exercises[activeIndex];
      editor.value = ex.starterCode || "";
      codeMap[ex.id] = editor.value;
      JLHMain.showToast("Đã đặt lại khung mã nguồn mẫu.");
    });

    // Submit & Auto-Grade (Nộp bài)
    function handleSubmit(isAuto = false) {
      const currentEx = exercises[activeIndex];
      codeMap[currentEx.id] = editor.value;

      if (!isAuto && mode === "exam" && exercises.length > 1) {
        if (!confirm(`Bạn muốn nộp toàn bộ ${exercises.length} bài tập trong đề thi ngay bây giờ?`)) return;
      }

      if (timerInterval) clearInterval(timerInterval);
      submittedExam = true;

      const panel = document.getElementById("gradingResultPanel");
      panel.classList.remove("hidden");

      if (exercises.length === 1) {
        const ex = exercises[0];
        const report = JLHGrading.gradeExercise(codeMap[ex.id], ex);

        // Save to LocalStorage
        JLHStorage.addResult({
          id: JLHStorage.generateId("RES"),
          studentName,
          studentId,
          type: mode === "test" ? "Kiểm tra" : "Luyện tập",
          assessmentId,
          assessmentTitle,
          exerciseId: ex.id,
          exerciseTitle: ex.title,
          completedCount: report.status === "Hoàn thành" ? 1 : 0,
          totalExercises: 1,
          passedTests: report.passedCount,
          totalTests: report.totalTests,
          score: report.score,
          maxScore: report.maxScore,
          status: report.status,
          submittedAt: JLHMain.formatNow(),
          code: codeMap[ex.id],
          details: report.details
        });

        renderSingleGradeReport(panel, report);
      } else {
        // Multi-exercise exam grading
        const reports = exercises.map((ex) => ({
          ex,
          report: JLHGrading.gradeExercise(codeMap[ex.id], ex)
        }));
        const totalPassed = reports.reduce((s, r) => s + r.report.passedCount, 0);
        const totalTests = reports.reduce((s, r) => s + r.report.totalTests, 0);
        const avgScore = Math.round((reports.reduce((s, r) => s + r.report.score, 0) / exercises.length) * 10) / 10;
        const completedCount = reports.filter((r) => r.report.status === "Hoàn thành").length;
        const overallStatus = avgScore >= 5 ? "Hoàn thành" : "Chưa đạt";

        const combinedCode = reports.map((r, i) => `// ===== BÀI ${i + 1}: ${r.ex.title} (${r.report.score}/10) =====\n${codeMap[r.ex.id]}`).join("\n\n");

        JLHStorage.addResult({
          id: JLHStorage.generateId("RES"),
          studentName,
          studentId,
          type: "Thi",
          assessmentId,
          assessmentTitle,
          exerciseId: exercises.map((e) => e.id).join(", "),
          exerciseTitle: exercises.map((e) => e.title).join("; "),
          completedCount,
          totalExercises: exercises.length,
          passedTests: totalPassed,
          totalTests,
          score: avgScore,
          maxScore: 10,
          status: overallStatus,
          submittedAt: JLHMain.formatNow(),
          code: combinedCode,
          details: reports.flatMap((r, i) =>
            r.report.details.map((d) => ({ ...d, index: `B${i + 1}-T${d.index}` }))
          )
        });

        panel.innerHTML = `
          <div class="score-banner ${overallStatus === "Hoàn thành" ? "pass" : "fail"}">
            <div>
              <div style="font-size:0.9rem; opacity:0.9;">KẾT QUẢ BÀI THI (${exercises.length} BÀI TẬP)</div>
              <div class="score-big">${avgScore} / 10 điểm</div>
            </div>
            <div style="text-align:right;">
              <div><strong>Trạng thái:</strong> ${overallStatus}</div>
              <div>Test đạt: <strong>${totalPassed}/${totalTests}</strong> • Bài đạt: <strong>${completedCount}/${exercises.length}</strong></div>
            </div>
          </div>
          ${reports.map((r, idx) => `
            <div class="card-static mb-2">
              <div class="flex-between mb-1">
                <strong>Bài ${idx + 1}: ${JLHMain.escapeHtml(r.ex.title)}</strong>
                <span class="badge ${r.report.status === "Hoàn thành" ? "badge-success" : "badge-danger"}">
                  ${r.report.score}/${r.report.maxScore} điểm (${r.report.passedCount}/${r.report.totalTests} test)
                </span>
              </div>
              ${renderTestCaseItemsHtml(r.report.details)}
            </div>
          `).join("")}
          <div class="mt-2">
            <a href="ket-qua.html" class="btn btn-navy btn-sm">📊 Xem lịch sử kết quả</a>
          </div>
        `;
      }

      JLHMain.showToast("Đã chấm điểm và lưu kết quả vào LocalStorage!", "success");
      panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function renderTestCaseItemsHtml(details) {
      return `<div class="testcase-list">` + details.map((d) => `
        <div class="testcase-item ${d.passed ? "pass" : "fail"}">
          <div class="flex-between">
            <strong>Test #${d.index}</strong>
            <span class="badge ${d.passed ? "badge-success" : "badge-danger"}">
              ${d.passed ? `✓ Đúng (+${d.points} đ)` : `✕ Sai (0/${d.maxPoints} đ)`}
            </span>
          </div>
          <div class="testcase-io">
            <div><strong>Input:</strong><pre>${JLHMain.escapeHtml(d.input)}</pre></div>
            <div><strong>Expected:</strong><pre>${JLHMain.escapeHtml(d.expectedOutput)}</pre></div>
            <div><strong>Actual:</strong><pre>${JLHMain.escapeHtml(d.actualOutput)}</pre></div>
          </div>
        </div>
      `).join("") + `</div>`;
    }

    function renderSingleGradeReport(panel, report) {
      const isPass = report.status === "Hoàn thành";
      panel.innerHTML = `
        <div class="score-banner ${isPass ? "pass" : "fail"}">
          <div>
            <div style="font-size:0.88rem; opacity:0.9;">KẾT QUẢ CHẤM TỰ ĐỘNG</div>
            <div class="score-big">${report.score} / ${report.maxScore} điểm</div>
          </div>
          <div style="text-align:right;">
            <div><strong>Trạng thái:</strong> ${report.status}</div>
            <div>Test thành công: <strong>${report.passedCount}</strong> | Thất bại: <strong>${report.failedCount}</strong></div>
          </div>
        </div>
        ${report.unsupportedNotice ? `<div class="alert alert-warning">${JLHMain.escapeHtml(report.unsupportedNotice)}</div>` : ""}
        ${renderTestCaseItemsHtml(report.details)}
        <div class="flex gap-sm mt-2" style="flex-wrap:wrap;">
          <a href="ket-qua.html" class="btn btn-navy btn-sm">📊 Xem lịch sử nộp bài</a>
          <a href="bai-tap.html" class="btn btn-ghost btn-sm">← Về danh sách bài tập</a>
        </div>
      `;
    }

    document.getElementById("btnSubmitCode").addEventListener("click", () => handleSubmit(false));

    // Backend compiler adapter config modal
    const btnCfg = document.getElementById("btnCompilerConfig");
    const cfgModal = document.getElementById("compilerConfigModal");
    if (btnCfg && cfgModal) {
      btnCfg.addEventListener("click", () => {
        const cfg = JLHStorage.getCompilerConfig();
        document.getElementById("compilerBackendUrl").value = cfg.backendUrl || "";
        document.getElementById("compilerApiKey").value = cfg.apiKey || "";
        cfgModal.classList.add("open");
      });
      document.getElementById("closeCompilerModal").addEventListener("click", () => cfgModal.classList.remove("open"));
      document.getElementById("compilerConfigForm").addEventListener("submit", (e) => {
        e.preventDefault();
        JLHStorage.saveCompilerConfig({
          mode: "browser-safe-js",
          backendUrl: document.getElementById("compilerBackendUrl").value.trim(),
          apiKey: document.getElementById("compilerApiKey").value.trim()
        });
        cfgModal.classList.remove("open");
        JLHMain.showToast("Đã lưu cấu hình Backend Java Compiler Adapter!", "success");
      });
    }

    renderCurrentExercise();
  }

  /* ---------- 4. TEACHER TEST & EXAM MANAGER (quan-ly-de-thi.html) ---------- */
  function initTeacherAssessmentManager() {
    const quizForm = document.getElementById("createQuizForm");
    const examForm = document.getElementById("createExamForm");
    if (!quizForm || !examForm) return;
    if (!JLHAuth.requireTeacher()) return;

    const quizExContainer = document.getElementById("quizExerciseCheckboxes");
    const examExContainer = document.getElementById("examExerciseCheckboxes");
    const quizLevelFilter = document.getElementById("quizLevelFilter");
    const examLevelFilter = document.getElementById("examLevelFilter");

    function renderCheckboxPool(container, levelVal, nameAttr) {
      const list = JLHStorage.getExercises().filter((e) => levelVal === "Tất cả" || e.level === levelVal);
      if (!list.length) {
        container.innerHTML = `<p class="text-muted">Không có bài tập nào ở mức độ này.</p>`;
        return;
      }
      container.innerHTML = list.map((ex) => `
        <label style="display:flex; align-items:center; gap:10px; padding:8px 10px; border:1px solid var(--border); border-radius:8px; margin-bottom:6px; cursor:pointer; background:var(--white);">
          <input type="checkbox" name="${nameAttr}" value="${ex.id}" />
          <span style="flex:1;"><strong>${JLHMain.escapeHtml(ex.id)}</strong> – ${JLHMain.escapeHtml(ex.title)}</span>
          <span class="badge ${JLHMain.getLevelBadgeClass(ex.level)}">${JLHMain.escapeHtml(ex.level)}</span>
        </label>
      `).join("");
    }

    function renderTables() {
      const quizBody = document.getElementById("quizListTableBody");
      const examBody = document.getElementById("examListTableBody");
      const tests = JLHStorage.getTests();
      const exams = JLHStorage.getExams();

      quizBody.innerHTML = tests.length ? tests.map((t) => `
        <tr>
          <td><strong>${JLHMain.escapeHtml(t.title)}</strong></td>
          <td><span class="badge ${JLHMain.getLevelBadgeClass(t.level)}">${JLHMain.escapeHtml(t.level)}</span></td>
          <td>${t.exerciseIds.length} bài</td>
          <td>${t.duration} phút</td>
          <td><span class="badge ${t.assigned ? "badge-success" : "badge-warning"}">${t.assigned ? "Đã giao SV" : "Bản nháp"}</span></td>
          <td>
            <div class="flex gap-sm">
              <button type="button" class="btn btn-outline btn-sm btn-toggle-quiz" data-id="${t.id}">${t.assigned ? "Thu hồi" : "Giao đề"}</button>
              <button type="button" class="btn btn-danger btn-sm btn-del-quiz" data-id="${t.id}">Xóa</button>
            </div>
          </td>
        </tr>
      `).join("") : `<tr><td colspan="6" class="text-center text-muted">Chưa có đề kiểm tra nào.</td></tr>`;

      examBody.innerHTML = exams.length ? exams.map((e) => `
        <tr>
          <td><strong>${JLHMain.escapeHtml(e.title)}</strong></td>
          <td><span class="badge ${JLHMain.getLevelBadgeClass(e.level)}">${JLHMain.escapeHtml(e.level)}</span></td>
          <td>${e.exerciseIds.length} bài</td>
          <td>${e.duration} phút</td>
          <td><span class="badge ${e.assigned ? "badge-success" : "badge-warning"}">${e.assigned ? "Đã giao SV" : "Bản nháp"}</span></td>
          <td>
            <div class="flex gap-sm">
              <button type="button" class="btn btn-outline btn-sm btn-toggle-exam" data-id="${e.id}">${e.assigned ? "Thu hồi" : "Giao đề"}</button>
              <button type="button" class="btn btn-danger btn-sm btn-del-exam" data-id="${e.id}">Xóa</button>
            </div>
          </td>
        </tr>
      `).join("") : `<tr><td colspan="6" class="text-center text-muted">Chưa có đề thi nào.</td></tr>`;

      quizBody.querySelectorAll(".btn-toggle-quiz").forEach((btn) => {
        btn.addEventListener("click", () => {
          const all = JLHStorage.getTests();
          const item = all.find((x) => x.id === btn.dataset.id);
          if (item) item.assigned = !item.assigned;
          JLHStorage.saveTests(all);
          renderTables();
          JLHMain.showToast(item.assigned ? "Đã giao đề kiểm tra cho sinh viên!" : "Đã chuyển về bản nháp.", "success");
        });
      });

      quizBody.querySelectorAll(".btn-del-quiz").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!confirm("Xóa đề kiểm tra này?")) return;
          JLHStorage.saveTests(JLHStorage.getTests().filter((x) => x.id !== btn.dataset.id));
          renderTables();
          JLHMain.showToast("Đã xóa đề kiểm tra.");
        });
      });

      examBody.querySelectorAll(".btn-toggle-exam").forEach((btn) => {
        btn.addEventListener("click", () => {
          const all = JLHStorage.getExams();
          const item = all.find((x) => x.id === btn.dataset.id);
          if (item) item.assigned = !item.assigned;
          JLHStorage.saveExams(all);
          renderTables();
          JLHMain.showToast(item.assigned ? "Đã giao đề thi cho sinh viên!" : "Đã chuyển đề thi về bản nháp.", "success");
        });
      });

      examBody.querySelectorAll(".btn-del-exam").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!confirm("Xóa đề thi này?")) return;
          JLHStorage.saveExams(JLHStorage.getExams().filter((x) => x.id !== btn.dataset.id));
          renderTables();
          JLHMain.showToast("Đã xóa đề thi.");
        });
      });
    }

    quizLevelFilter.addEventListener("change", () => renderCheckboxPool(quizExContainer, quizLevelFilter.value, "quizExIds"));
    examLevelFilter.addEventListener("change", () => renderCheckboxPool(examExContainer, examLevelFilter.value, "examExIds"));

    quizForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const selected = Array.from(quizForm.querySelectorAll('input[name="quizExIds"]:checked')).map((i) => i.value);
      if (!selected.length) {
        JLHMain.showToast("Vui lòng chọn ít nhất 1 bài tập cho đề kiểm tra!", "error");
        return;
      }
      const list = JLHStorage.getTests();
      list.unshift({
        id: JLHStorage.generateId("TEST"),
        title: document.getElementById("quizTitle").value.trim(),
        level: quizLevelFilter.value === "Tất cả" ? "Tổng hợp" : quizLevelFilter.value,
        duration: parseInt(document.getElementById("quizDuration").value, 10) || 15,
        exerciseIds: selected,
        assigned: document.getElementById("quizAssignNow").checked,
        createdAt: JLHMain.formatNow()
      });
      JLHStorage.saveTests(list);
      quizForm.reset();
      renderCheckboxPool(quizExContainer, "Tất cả", "quizExIds");
      renderTables();
      JLHMain.showToast("Đã tạo và lưu đề kiểm tra vào LocalStorage!", "success");
    });

    examForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const selected = Array.from(examForm.querySelectorAll('input[name="examExIds"]:checked')).map((i) => i.value);
      if (selected.length < 2 || selected.length > 3) {
        JLHMain.showToast("Đề thi bắt buộc gồm từ 2 đến 3 bài tập!", "error");
        return;
      }
      const list = JLHStorage.getExams();
      list.unshift({
        id: JLHStorage.generateId("EXAM"),
        title: document.getElementById("examTitle").value.trim(),
        level: document.getElementById("examLevelSelect").value,
        duration: parseInt(document.getElementById("examDuration").value, 10) || 60,
        exerciseIds: selected,
        assigned: document.getElementById("examAssignNow").checked,
        createdAt: JLHMain.formatNow()
      });
      JLHStorage.saveExams(list);
      examForm.reset();
      renderCheckboxPool(examExContainer, "Tất cả", "examExIds");
      renderTables();
      JLHMain.showToast("Đã tạo và lưu đề thi vào LocalStorage!", "success");
    });

    renderCheckboxPool(quizExContainer, "Tất cả", "quizExIds");
    renderCheckboxPool(examExContainer, "Tất cả", "examExIds");
    renderTables();
  }

  /* ---------- 5. RESULTS PAGES (ket-qua.html & quan-ly-ket-qua.html) ---------- */
  function initResultsPage(isTeacherMode) {
    const tbody = document.getElementById("resultsTableBody");
    if (!tbody) return;
    if (isTeacherMode && !JLHAuth.requireTeacher()) return;

    const searchInput = document.getElementById("resultSearchInput");
    const scoreFilter = document.getElementById("resultScoreFilter");
    const typeFilter = document.getElementById("resultTypeFilter");
    const modal = document.getElementById("resultDetailModal");

    function render() {
      const kw = (searchInput ? searchInput.value : "").trim().toLowerCase();
      const sf = scoreFilter ? scoreFilter.value : "all";
      const tf = typeFilter ? typeFilter.value : "all";
      const user = JLHAuth.getCurrentUser();

      let list = JLHStorage.getResults();
      if (!isTeacherMode && user && user.role === "student" && !kw) {
        // Show all or prioritize current student; let's allow filtering by own MSSV toggle if needed
      }

      const filtered = list.filter((r) => {
        const matchKw = !kw ||
          r.studentName.toLowerCase().includes(kw) ||
          r.studentId.toLowerCase().includes(kw) ||
          r.assessmentTitle.toLowerCase().includes(kw) ||
          r.exerciseTitle.toLowerCase().includes(kw);
        const matchType = tf === "all" || r.type === tf;
        let matchScore = true;
        if (sf === "high") matchScore = r.score >= 8;
        else if (sf === "pass") matchScore = r.score >= 5;
        else if (sf === "fail") matchScore = r.score < 5;
        return matchKw && matchType && matchScore;
      });

      // Summary KPI cards if present
      const kpiTotal = document.getElementById("kpiTotalSubmissions");
      const kpiAvg = document.getElementById("kpiAvgScore");
      const kpiPass = document.getElementById("kpiPassRate");
      if (kpiTotal) kpiTotal.textContent = filtered.length;
      if (kpiAvg) {
        const avg = filtered.length ? (filtered.reduce((s, r) => s + Number(r.score), 0) / filtered.length).toFixed(1) : "0.0";
        kpiAvg.textContent = avg + " / 10";
      }
      if (kpiPass) {
        const passCnt = filtered.filter((r) => r.status === "Hoàn thành").length;
        const pct = filtered.length ? Math.round((passCnt / filtered.length) * 100) : 0;
        kpiPass.textContent = pct + "%";
      }

      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted" style="padding:32px;">Chưa có lịch sử nộp bài phù hợp.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((r) => `
        <tr>
          <td style="font-family:var(--font-mono); font-weight:700;">${JLHMain.escapeHtml(r.studentId)}</td>
          <td><strong>${JLHMain.escapeHtml(r.studentName)}</strong></td>
          <td>
            <span class="badge ${r.type === "Thi" ? "badge-hard" : r.type === "Kiểm tra" ? "badge-medium" : "badge-navy"}">${JLHMain.escapeHtml(r.type)}</span>
            <div style="margin-top:4px; font-weight:600;">${JLHMain.escapeHtml(r.assessmentTitle)}</div>
            <div class="text-muted" style="font-size:0.8rem;">${JLHMain.escapeHtml(r.exerciseTitle)}</div>
          </td>
          <td>${r.completedCount}/${r.totalExercises} bài (${r.passedTests}/${r.totalTests} test)</td>
          <td><strong style="font-size:1.05rem; color:${r.score >= 5 ? "var(--green)" : "var(--red)"};">${r.score} / ${r.maxScore}</strong></td>
          <td style="font-size:0.84rem; white-space:nowrap;">${JLHMain.escapeHtml(r.submittedAt)}</td>
          <td><span class="badge ${r.status === "Hoàn thành" ? "badge-success" : "badge-danger"}">${JLHMain.escapeHtml(r.status)}</span></td>
          <td>
            <button type="button" class="btn btn-outline btn-sm btn-view-res" data-id="${r.id}">Chi tiết</button>
          </td>
        </tr>
      `).join("");

      tbody.querySelectorAll(".btn-view-res").forEach((btn) => {
        btn.addEventListener("click", () => {
          const rec = JLHStorage.getResults().find((x) => x.id === btn.dataset.id);
          if (!rec || !modal) return;
          document.getElementById("resModalTitle").textContent = `Chi tiết bài làm – ${rec.studentName} (${rec.studentId})`;
          document.getElementById("resModalBody").innerHTML = `
            <div class="alert ${rec.status === "Hoàn thành" ? "alert-success" : "alert-danger"}">
              <strong>${JLHMain.escapeHtml(rec.assessmentTitle)}</strong> — Điểm: <strong>${rec.score}/${rec.maxScore}</strong> (${rec.passedTests}/${rec.totalTests} test đúng) • Nộp lúc: ${JLHMain.escapeHtml(rec.submittedAt)}
            </div>
            <h4 style="color:var(--navy); margin-bottom:8px;">Mã nguồn sinh viên đã nộp:</h4>
            <pre class="code-block mb-2"><code>${JLHMain.escapeHtml(rec.code || "// Không có mã nguồn")}</code></pre>
            ${rec.details && rec.details.length ? `
              <h4 style="color:var(--navy); margin-bottom:8px;">Chi tiết từng bộ test:</h4>
              <div class="testcase-list">
                ${rec.details.map((d) => `
                  <div class="testcase-item ${d.passed ? "pass" : "fail"}">
                    <div class="flex-between">
                      <strong>Test #${d.index}</strong>
                      <span class="badge ${d.passed ? "badge-success" : "badge-danger"}">${d.passed ? "Đúng" : "Sai"} (${d.points} đ)</span>
                    </div>
                    <div class="testcase-io">
                      <div><strong>Input:</strong><pre>${JLHMain.escapeHtml(d.input)}</pre></div>
                      <div><strong>Expected:</strong><pre>${JLHMain.escapeHtml(d.expectedOutput)}</pre></div>
                      <div><strong>Actual:</strong><pre>${JLHMain.escapeHtml(d.actualOutput)}</pre></div>
                    </div>
                  </div>
                `).join("")}
              </div>
            ` : ""}
          `;
          modal.classList.add("open");
        });
      });
    }

    if (searchInput) searchInput.addEventListener("input", render);
    if (scoreFilter) scoreFilter.addEventListener("change", render);
    if (typeFilter) typeFilter.addEventListener("change", render);
    const closeModalBtn = document.getElementById("closeResultModal");
    if (closeModalBtn && modal) {
      closeModalBtn.addEventListener("click", () => modal.classList.remove("open"));
    }

    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initQuizSelectionPage();
    initExamSelectionPage();
    initCodingWorkspace();
    initTeacherAssessmentManager();

    const page = document.body.dataset.page;
    if (page === "student-results") initResultsPage(false);
    if (page === "teacher-results") initResultsPage(true);
  });

  global.JLHExam = { initQuizSelectionPage, initExamSelectionPage, initCodingWorkspace };
})(window);
