(() => {
  "use strict";

  const app = window.Lostedu;
  const { $ } = app.helpers;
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
    const callout = register
      ? `<div class="demo-callout demo-callout-note">Tạo tài khoản mới sẽ lưu trên Supabase và có thể sử dụng trên các thiết bị khác.</div>`
      : `<div class="demo-callout"><b>Tài khoản Lostedu</b><small class="demo-note">Đăng nhập bằng tài khoản đã đăng ký trên hệ thống. Quyền quản trị được cấp trong cấu hình Supabase.</small></div>`;
    app.features.posts.openModal(`<div class="eyebrow">CỘNG ĐỒNG TRƯỜNG MÌNH</div><h2 class="modal-heading">${register ? "Tạo tài khoản mới" : "Chào mừng bạn trở lại"}</h2><p class="modal-copy">${register ? "Tạo tài khoản để đăng tin và kết nối với cộng đồng." : "Đăng nhập để quản lý tin đăng và giúp đồ thất lạc về đúng chủ."}</p><div class="auth-tabs"><button type="button" class="${register ? "" : "active"}" data-auth-mode="login">Đăng nhập</button><button type="button" class="${register ? "active" : ""}" data-auth-mode="register">Đăng ký</button></div><form id="auth-form" novalidate><div class="form-grid">${register ? '<label class="form-field full-field">Họ và tên<input name="name" required maxlength="60" autocomplete="name" placeholder="Tên của bạn"></label>' : ""}<label class="form-field full-field">Email trường học<input name="email" type="email" required maxlength="120" autocomplete="email" placeholder="ban@truong.edu.vn"></label><label class="form-field full-field">Mật khẩu<input name="password" type="password" required minlength="6" maxlength="128" autocomplete="${register ? "new-password" : "current-password"}" placeholder="Ít nhất 6 ký tự"></label></div><div class="form-error" id="form-error" role="alert"></div><button class="button button-primary" type="submit" style="width:100%;margin-top:5px">${register ? "Tạo tài khoản" : "Đăng nhập"} <span>→</span></button></form>${callout}`);
  }

  async function setUserFromAuth(user) {
    if (!user) {
      app.currentUser = null;
      updateAccountUI();
      return;
    }
    const client = app.requireSupabase();
    const { data: profile, error } = await client.from("profiles")
      .select("id,email,display_name,role")
      .eq("id", user.id)
      .single();
    if (error) throw new Error(`Không thể tải hồ sơ tài khoản: ${error.message}`);
    app.currentUser = {
      id: user.id,
      email: profile.email,
      name: profile.display_name,
      role: profile.role
    };
    updateAccountUI();
  }

  async function handleAuth(event) {
    event.preventDefault();
    const form = $("#auth-form");
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim().toLocaleLowerCase("vi");
    const password = String(formData.get("password") || "");
    const name = String(formData.get("name") || "").trim();
    const error = $("#form-error");
    if (!form.reportValidity()) return;
    error.textContent = "";
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;

    try {
      const client = app.requireSupabase();
      if (currentAuthMode === "register") {
        const { data, error: signUpError } = await client.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name },
            emailRedirectTo: `${location.origin}${location.pathname}`
          }
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          app.features.posts.closeModal();
          app.showToast("Đã tạo tài khoản. Hãy xác nhận email để đăng nhập.");
          return;
        }
        await setUserFromAuth(data.user);
      } else {
        const { data, error: signInError } = await client.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        await setUserFromAuth(data.user);
      }

      await app.loadData();
      await app.features.stories.loadReadState();
      app.features.posts.populateLocations();
      app.features.posts.renderListings();
      await app.subscribeRealtime();
      app.features.posts.closeModal();
      app.showToast(`Xin chào ${app.currentUser.name}!`);
      app.showUnreadNotifications().catch(app.reportRemoteError);
      if (app.currentUser.role === "admin" && location.hash === "#admin") app.features.admin.showAdmin();
      else if (location.hash === "#my-posts") app.features.posts.showMyPosts();
    } catch (authError) {
      console.error("Không thể xác thực tài khoản Lostedu:", authError);
      error.textContent = authError.message || "Không thể đăng nhập. Vui lòng kiểm tra tài khoản và thử lại.";
    } finally {
      if (submit.isConnected) submit.disabled = false;
    }
  }

  async function restoreSession() {
    const client = app.requireSupabase();
    const { data, error } = await client.auth.getSession();
    if (error) throw new Error(`Không thể khôi phục phiên đăng nhập: ${error.message}`);
    if (!data.session) {
      app.currentUser = null;
      updateAccountUI();
      return;
    }
    await setUserFromAuth(data.session.user);
  }

  async function logout() {
    try {
      const client = app.requireSupabase();
      const { error } = await client.auth.signOut();
      if (error) throw error;
      await app.stopRealtime();
      app.currentUser = null;
      app.state.notifications = [];
      app.state.listings = [];
      updateAccountUI();
      app.features.posts.showHome();
      await app.loadData();
      await app.features.stories.loadReadState();
      app.features.posts.populateLocations();
      app.features.posts.renderListings();
      app.showToast("Bạn đã đăng xuất.");
    } catch (error) {
      app.reportRemoteError(error);
    }
  }

  app.features.auth = { updateAccountUI, authModal, handleAuth, restoreSession, logout };
})();
