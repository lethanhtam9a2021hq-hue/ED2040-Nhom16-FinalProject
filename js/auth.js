(() => {
  "use strict";

  const app = window.Lostedu;
  const { $ } = app.helpers;
  const { ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_KEY } = app.constants;
  let currentAuthMode = "login";

  function updateAccountUI() {
    const authButton = $("#auth-button");
    const registerButton = $("#register-button");
    const accountMenu = $("#account-menu");
    const accountButton = $("#account-button");
    const adminLink = $(".admin-nav");
    const myPostsLink = $(".my-posts-nav");
    const accountAdminLink = $(".account-admin-link");
    if (!app.currentUser) {
      authButton.hidden = false;
      registerButton.hidden = false;
      accountMenu.hidden = true;
      $("#account-dropdown").hidden = true;
      adminLink.hidden = true;
      myPostsLink.hidden = true;
      accountAdminLink.hidden = true;
      return;
    }
    authButton.hidden = true;
    registerButton.hidden = true;
    accountMenu.hidden = false;
    accountButton.setAttribute("aria-expanded", "false");
    accountButton.textContent = app.currentUser.name.slice(0, 1).toLocaleUpperCase("vi");
    accountButton.title = `${app.currentUser.name} · Mở menu tài khoản`;
    adminLink.hidden = app.currentUser.role !== "admin";
    myPostsLink.hidden = false;
    accountAdminLink.hidden = app.currentUser.role !== "admin";
  }

  function authModal(mode = "login") {
    currentAuthMode = mode;
    const register = mode === "register";
    app.features.posts.openModal(`<div class="eyebrow">CỘNG ĐỒNG TRƯỜNG MÌNH</div><h2 class="modal-heading">${register ? "Tạo tài khoản mới" : "Chào mừng bạn trở lại"}</h2><p class="modal-copy">${register ? "Tạo tài khoản để đăng tin và kết nối với cộng đồng." : "Đăng nhập để quản lý tin đăng và giúp đồ thất lạc về đúng chủ."}</p><div class="auth-tabs"><button type="button" class="${register ? "" : "active"}" data-auth-mode="login">Đăng nhập</button><button type="button" class="${register ? "active" : ""}" data-auth-mode="register">Đăng ký</button></div><form id="auth-form" novalidate><div class="form-grid">${register ? '<label class="form-field full-field">Họ và tên<input name="name" required maxlength="60" autocomplete="name" placeholder="Tên của bạn"></label>' : ""}<label class="form-field full-field">Email trường học<input name="email" type="email" required maxlength="120" autocomplete="email" placeholder="ban@truong.edu.vn"></label><label class="form-field full-field">Mật khẩu<input name="password" type="password" required minlength="6" maxlength="128" autocomplete="${register ? "new-password" : "current-password"}" placeholder="Ít nhất 6 ký tự"></label></div><div class="form-error" id="form-error" role="alert"></div><button class="button button-primary" type="submit" style="width:100%;margin-top:5px">${register ? "Tạo tài khoản" : "Đăng nhập"} <span>→</span></button></form><div class="demo-callout"><b>Tài khoản admin demo:</b> ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}<br>Tài khoản và dữ liệu chỉ được lưu trên trình duyệt này; đây chưa phải hệ thống xác thực an toàn có máy chủ.</div>`);
  }

  function handleAuth(event) {
    event.preventDefault();
    const form = $("#auth-form");
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim().toLocaleLowerCase("vi");
    const password = String(formData.get("password") || "");
    const name = String(formData.get("name") || "").trim();
    const error = $("#form-error");
    if (!form.reportValidity()) return;
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      app.currentUser = { email, name: "Quản trị viên", role: "admin" };
    } else if (currentAuthMode === "register") {
      if (app.state.users.some((user) => user.email === email)) {
        error.textContent = "Email này đã có tài khoản. Hãy đăng nhập nhé.";
        return;
      }
      if (password.length < 6) {
        error.textContent = "Mật khẩu cần có ít nhất 6 ký tự.";
        return;
      }
      const user = { email, password, name, role: "student" };
      app.state.users.push(user);
      if (!app.saveData()) {
        app.state.users = app.state.users.filter((item) => item.email !== email);
        return;
      }
      app.currentUser = { email, name, role: "student" };
    } else {
      const user = app.state.users.find((item) => item.email === email && item.password === password);
      if (!user) {
        error.textContent = "Email hoặc mật khẩu chưa chính xác.";
        return;
      }
      app.currentUser = { email: user.email, name: user.name, role: user.role };
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(app.currentUser));
    updateAccountUI();
    app.features.posts.closeModal();
    app.features.posts.renderListings();
    app.showToast(`Xin chào ${app.currentUser.name}!`);
    if (app.currentUser.role === "admin" && location.hash === "#admin") app.features.admin.showAdmin();
    else if (location.hash === "#my-posts") app.features.posts.showMyPosts();
  }

  function logout() {
    app.currentUser = null;
    sessionStorage.removeItem(SESSION_KEY);
    updateAccountUI();
    app.features.posts.showHome();
    app.showToast("Bạn đã đăng xuất.");
  }

  app.features.auth = { updateAccountUI, authModal, handleAuth, logout };
})();
