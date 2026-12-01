/* =========================================================
   JAVA LEARNING HUB - Authentication & RBAC (auth.js)
   ========================================================= */

(function (global) {
  const JLHAuth = {
    getCurrentUser() {
      return window.JLHStorage ? window.JLHStorage.getSession() : null;
    },

    isLoggedIn() {
      return !!this.getCurrentUser();
    },

    isTeacher() {
      const user = this.getCurrentUser();
      return !!(user && user.role === "teacher");
    },

    isStudent() {
      const user = this.getCurrentUser();
      return !!(user && user.role === "student");
    },

    login(username, password) {
      const users = JLHStorage.getUsers();
      const found = users.find(
        (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
      );
      if (!found) {
        return { ok: false, message: "Tên đăng nhập hoặc mật khẩu không chính xác!" };
      }
      const session = {
        username: found.username,
        role: found.role,
        fullName: found.fullName,
        studentId: found.studentId || "",
        email: found.email || "",
        loginAt: new Date().toLocaleString("vi-VN")
      };
      JLHStorage.setSession(session);
      return { ok: true, user: session };
    },

    registerStudent({ username, password, fullName, studentId }) {
      const users = JLHStorage.getUsers();
      const cleanUser = username.trim().toLowerCase();
      if (!cleanUser || !password || !fullName.trim() || !studentId.trim()) {
        return { ok: false, message: "Vui lòng nhập đầy đủ thông tin bắt buộc." };
      }
      if (password.length < 6) {
        return { ok: false, message: "Mật khẩu phải có ít nhất 6 ký tự." };
      }
      if (users.some((u) => u.username.toLowerCase() === cleanUser)) {
        return { ok: false, message: "Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác." };
      }
      const newUser = {
        username: cleanUser,
        password,
        role: "student",
        fullName: fullName.trim(),
        studentId: studentId.trim().toUpperCase(),
        email: cleanUser + "@javalearninghub.edu.vn"
      };
      users.push(newUser);
      JLHStorage.saveUsers(users);
      return { ok: true, user: newUser };
    },

    updateStudentProfile(fullName, studentId) {
      const session = this.getCurrentUser();
      if (!session) return;
      session.fullName = fullName.trim() || session.fullName;
      session.studentId = studentId.trim().toUpperCase() || session.studentId;
      JLHStorage.setSession(session);

      const users = JLHStorage.getUsers();
      const idx = users.findIndex((u) => u.username === session.username);
      if (idx >= 0) {
        users[idx].fullName = session.fullName;
        users[idx].studentId = session.studentId;
        JLHStorage.saveUsers(users);
      }
    },

    logout(redirectUrl = "login.html") {
      JLHStorage.clearSession();
      window.location.href = redirectUrl;
    },

    requireTeacher() {
      const user = this.getCurrentUser();
      if (!user || user.role !== "teacher") {
        window.location.href = "login.html?required=teacher&redirect=" + encodeURIComponent(window.location.pathname.split("/").pop());
        return false;
      }
      return true;
    },

    renderNavAuth() {
      const container = document.getElementById("navAuthArea");
      if (!container) return;
      const user = this.getCurrentUser();

      if (!user) {
        container.innerHTML = `
          <a href="login.html" class="btn btn-accent btn-sm">Đăng nhập</a>
        `;
        return;
      }

      const roleLabel = user.role === "teacher" ? "Giáo viên" : "Sinh viên";
      const dashLink = user.role === "teacher" ? "quan-ly-bai-tap.html" : "ket-qua.html";
      const dashTitle = user.role === "teacher" ? "Quản trị GV" : "Lịch sử điểm";

      container.innerHTML = `
        <a href="${dashLink}" class="nav-user-pill" title="${dashTitle}">
          <span class="role-tag">${roleLabel}</span>
          <span class="user-name-text">${JLHMain.escapeHtml(user.fullName)}</span>
        </a>
        <button type="button" class="btn btn-outline-white btn-sm" id="btnNavLogout">Đăng xuất</button>
      `;

      const btnLogout = document.getElementById("btnNavLogout");
      if (btnLogout) {
        btnLogout.addEventListener("click", () => this.logout("index.html"));
      }
    }
  };

  global.JLHAuth = JLHAuth;
})(window);
