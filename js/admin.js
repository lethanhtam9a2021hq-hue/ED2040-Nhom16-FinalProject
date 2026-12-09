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
    admin.innerHTML = `<div class="eyebrow">KHÔNG GIAN QUẢN TRỊ</div><h1>Duyệt tin cộng đồng</h1><p>Xem lại tin đăng trước khi xuất hiện công khai.</p><div class="admin-list" id="admin-list">${pending.length ? pending.map((item) => {
      const image = listingImages(item)[0];
      const thumb = image ? `<img src="${escapeHTML(image)}" alt="${escapeHTML(item.title)}">` : `<div class="card-placeholder">${escapeHTML(item.emoji || "📦")}</div>`;
      return `<article class="admin-item"><button class="admin-item-open" type="button" data-admin-detail="${escapeHTML(item.id)}"><span class="admin-thumb">${thumb}</span><span class="admin-item-copy"><strong>${escapeHTML(item.title)}</strong><span class="listing-badge ${item.type === "lost" ? "lost" : ""}" style="position:static">${item.type === "lost" ? "TÌM ĐỒ MẤT" : "NHẶT ĐƯỢC"}</span><small>${escapeHTML(item.owner)} · ${escapeHTML(item.location)} · ${dateLabel(item.date)}</small></span><span class="admin-item-open-label">Xem chi tiết →</span></button></article>`;
    }).join("") : '<div class="admin-empty">🎉<br><br>Không còn tin nào đang chờ duyệt.</div>'}</div>`;
    admin.insertAdjacentHTML("beforeend", '<div class="admin-detail" id="admin-detail" hidden></div>');
    document.title = "Duyệt tin — Lostedu";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showPendingDetail(id) {
    if (!app.currentUser || app.currentUser.role !== "admin") {
      showAdmin();
      return;
    }
    const item = app.state.listings.find((listing) => listing.id === id && listing.status === "pending");
    const detail = $("#admin-detail");
    const list = $("#admin-list");
    if (!item || !detail || !list) {
      app.showToast("Tin chờ duyệt không còn khả dụng. Hãy tải lại danh sách.");
      return;
    }
    const images = listingImages(item);
    const gallery = images.length
      ? `<div class="admin-detail-gallery">${images.map((image, index) => `<img src="${escapeHTML(image)}" alt="Ảnh ${index + 1} của ${escapeHTML(item.title)}">`).join("")}</div>`
      : `<div class="admin-detail-no-image">${escapeHTML(item.emoji || "📦")} Chưa có ảnh đính kèm</div>`;
    list.hidden = true;
    detail.hidden = false;
    detail.innerHTML = `<button class="admin-detail-back" type="button" data-admin-back>← Quay lại danh sách tin chờ duyệt</button><article class="admin-detail-card"><div class="eyebrow">CHI TIẾT TIN CHỜ DUYỆT</div><div class="admin-detail-heading"><h2>${escapeHTML(item.title)}</h2><span class="listing-badge ${item.type === "lost" ? "lost" : ""}" style="position:static">${item.type === "lost" ? "TÌM ĐỒ MẤT" : "NHẶT ĐƯỢC"}</span></div>${gallery}<p class="admin-detail-description">${escapeHTML(item.description)}</p><dl class="admin-detail-info"><div><dt>Người đăng</dt><dd>${escapeHTML(item.owner)}</dd></div><div><dt>Liên hệ</dt><dd>${escapeHTML(item.contact)}</dd></div><div><dt>Địa điểm</dt><dd>${escapeHTML(item.location)}</dd></div><div><dt>Ngày mất / nhặt</dt><dd>${dateLabel(item.date)}</dd></div><div><dt>Danh mục</dt><dd>${escapeHTML(item.category)}</dd></div></dl><div class="admin-detail-actions"><button class="button button-danger" type="button" data-reject="${escapeHTML(item.id)}">Từ chối tin</button><button class="button button-approve" type="button" data-approve="${escapeHTML(item.id)}">Duyệt tin</button></div></article>`;
  }

  async function handleApprove(id, approved) {
    if (!app.currentUser || app.currentUser.role !== "admin") {
      app.showToast("Đăng nhập bằng tài khoản admin để duyệt tin.");
      return;
    }
    const item = app.state.listings.find((listing) => listing.id === id && listing.status === "pending");
    if (!item) return;
    try {
      if (approved) await app.updateListingStatus(id, "approved");
      else await app.updateListingStatus(id, "rejected");
      app.features.posts.renderListings();
      showAdmin();
      app.showToast(approved ? "Tin đã được duyệt và hiển thị trên bảng tin." : "Tin đã bị từ chối.");
    } catch (error) {
      app.reportRemoteError(error);
    }
  }

  app.features.admin = { showAdmin, showPendingDetail, handleApprove };
})();
