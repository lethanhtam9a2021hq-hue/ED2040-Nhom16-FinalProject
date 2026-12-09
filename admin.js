(() => {
  "use strict";

  const app = window.Lostedu;
  const { $, escapeHTML, dateLabel, listingImages } = app.helpers;

  function showAdmin() {
    if (!app.currentUser || app.currentUser.role !== "admin") {
      app.features.auth.authModal("login");
      app.showToast("Đăng nhập bằng tài khoản admin để duyệt tin.");
      return;
    }
    const pending = app.state.listings.filter((item) => item.status === "pending")
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    [".hero", ".quick-stats", ".feed-section", ".kindness-banner"].forEach((selector) => $(selector).classList.add("page-hidden"));
    $("#detail-page").hidden = true;
    $("#my-posts-view").hidden = true;
    let admin = $("#admin-view");
    if (!admin) {
      admin = document.createElement("section");
      admin.id = "admin-view";
      admin.className = "admin-view";
      $("main").appendChild(admin);
    }
    admin.classList.remove("page-hidden");
    admin.innerHTML = `<div class="eyebrow">KHÔNG GIAN QUẢN TRỊ</div><h1>Duyệt tin cộng đồng</h1><p>Xem lại tin đăng trước khi xuất hiện công khai.</p><div class="admin-list">${pending.length ? pending.map((item) => {
      const image = listingImages(item)[0];
      const thumb = image ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(item.title)}">` : `<div class="card-placeholder">${escapeHTML(item.emoji || "📦")}</div>`;
      return `<article class="admin-item"><div class="admin-thumb">${thumb}</div><div><h3>${escapeHTML(item.title)} <span class="listing-badge ${item.type === "lost" ? "lost" : ""}" style="position:static">${item.type === "lost" ? "TÌM ĐỒ MẤT" : "NHẶT ĐƯỢC"}</span></h3><p>${escapeHTML(item.description)}</p><small>${escapeHTML(item.owner)} · ${escapeHTML(item.location)} · ${dateLabel(item.date)} · Liên hệ: ${escapeHTML(item.contact)}</small></div><div class="admin-actions"><button class="button button-danger" type="button" data-reject="${escapeHTML(item.id)}">Từ chối</button><button class="button button-approve" type="button" data-approve="${escapeHTML(item.id)}">Duyệt tin</button></div></article>`;
    }).join("") : '<div class="admin-empty">🎉<br><br>Không còn tin nào đang chờ duyệt.</div>'}</div>`;
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.page === "admin"));
    document.title = "Duyệt tin — Lostedu";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleApprove(id, approved) {
    const index = app.state.listings.findIndex((item) => item.id === id && item.status === "pending");
    if (index < 0) return;
    const item = app.state.listings[index];
    if (approved) item.status = "approved";
    else app.state.listings.splice(index, 1);
    if (!app.saveData()) {
      if (approved) item.status = "pending";
      else app.state.listings.splice(index, 0, item);
      return;
    }
    app.features.posts.renderListings();
    showAdmin();
    app.showToast(approved ? "Tin đã được duyệt và hiển thị trên bảng tin." : "Tin đã bị từ chối.");
  }

  app.features.admin = { showAdmin, handleApprove };
})();
