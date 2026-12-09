(() => {
  "use strict";

  const app = window.Lostedu;
  const { $, scrollToSection, escapeHTML, today, dateLabel, makeId, listingImages, isPublicListing } = app.helpers;
  const { MAX_LISTING_IMAGES, locations, categories } = app.constants;

  function populateLocations() {
    const places = [...new Set(app.state.listings.filter(isPublicListing).map((item) => item.location).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
    $("#place-filter").innerHTML = '<option value="all">Toàn trường</option>' + places.map((place) => `<option value="${escapeHTML(place)}">${escapeHTML(place)}</option>`).join("");
    const titles = [...new Set(app.state.listings.filter(isPublicListing).map((item) => item.title))];
    $("#search-suggestions").innerHTML = titles.map((title) => `<option value="${escapeHTML(title)}"></option>`).join("");
  }

  function renderListings() {
    const query = $("#search-input").value.trim().toLocaleLowerCase("vi");
    const type = $("#type-filter").value;
    const place = $("#place-filter").value;
    const categoryId = $("#category-filter").value;
    const listings = app.state.listings.filter(isPublicListing)
      .filter((item) => !query || `${item.title} ${item.description} ${item.location} ${item.category} ${item.owner}`.toLocaleLowerCase("vi").includes(query))
      .filter((item) => type === "all" || item.type === type)
      .filter((item) => place === "all" || item.location === place)
      .filter((item) => categoryId === "all" || item.categoryId === categoryId)
      .sort((a, b) => (a.state === "found") - (b.state === "found") || b.createdAt.localeCompare(a.createdAt));
    $("#results-count").textContent = `${listings.length} tin đang hiển thị`;
    $("#listing-grid").innerHTML = listings.map((item, index) => {
      const images = listingImages(item);
      const image = images.length ? `<img src="${escapeHTML(images[0])}" alt="${escapeHTML(item.title)}">` : `<div class="card-placeholder tone-${index % 4}" aria-hidden="true">${escapeHTML(item.emoji || "📦")}</div>`;
      const status = item.state === "found" ? '<span class="listing-badge done">ĐÃ TÌM THẤY</span>' : `<span class="listing-badge ${item.type === "lost" ? "lost" : ""}">${item.type === "lost" ? "ĐANG TÌM ĐỒ MẤT" : "ĐÃ NHẶT ĐƯỢC"}</span>`;
      return `<a class="listing-card" href="#detail/${encodeURIComponent(item.id)}" aria-label="Xem tin: ${escapeHTML(item.title)}"><div class="card-image">${image}${status}${images.length ? `<span class="card-photo-count">Ảnh ${images.length}</span>` : ""}</div><div class="card-body"><div class="card-meta"><span class="card-category">${escapeHTML(item.category)}</span><span>${dateLabel(item.date)}</span></div><h3>${escapeHTML(item.title)}</h3><p class="card-description">${escapeHTML(item.description)}</p><div class="card-footer"><span><i>⌖</i>${escapeHTML(item.location)}</span><span class="card-arrow">→</span></div></div></a>`;
    }).join("");
    $("#empty-feed").hidden = listings.length > 0;
    $("#listing-grid").hidden = listings.length === 0;
    const categoryHasListings = categoryId !== "all" && app.state.listings.some((item) => isPublicListing(item) && item.categoryId === categoryId);
    const emptyByCategory = categoryId !== "all" && !categoryHasListings;
    $("#empty-title").textContent = emptyByCategory ? "Chưa có tin nào thuộc danh mục này" : "Chưa tìm thấy tin phù hợp";
    $("#empty-copy").textContent = emptyByCategory
      ? "Hãy đăng tin để cộng đồng cùng giúp bạn tìm hoặc trả lại món đồ."
      : "Thử đổi từ khóa hoặc bộ lọc nhé.";
    $("#empty-clear").hidden = emptyByCategory;
    $("#empty-create").hidden = !emptyByCategory;
    document.querySelectorAll("[data-category-filter]").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.categoryFilter === categoryId && categoryId !== "all");
    });
    app.features.stories.renderLatestListing();
    app.updateStats();
  }

  function openModal(content) {
    $("#modal-content").innerHTML = content;
    const heading = $("#modal-content .modal-heading, #modal-content .detail-title");
    if (heading) heading.id = "modal-title";
    $("#modal-backdrop").hidden = false;
    document.body.style.overflow = "hidden";
    $("#modal-close").focus();
  }

  function closeModal() {
    app.features.images.reset();
    $("#modal-backdrop").hidden = true;
    document.body.style.overflow = "";
    $("#modal-content").innerHTML = "";
  }

  function createModal(existing = null) {
    if (!app.currentUser) {
      app.features.auth.authModal("login");
      app.showToast("Đăng nhập để đăng tin nhé.");
      return;
    }
    if (existing && existing.ownerEmail !== app.currentUser.email) {
      app.showToast("Bạn chỉ có thể chỉnh sửa tin do mình đăng.");
      return;
    }
    app.features.images.reset(existing ? listingImages(existing) : []);
    const editing = Boolean(existing);
    const editCopy = existing?.status === "pending"
      ? "Tin vẫn sẽ ở trạng thái chờ duyệt sau khi sửa."
      : editing
        ? "Nội dung tin được cập nhật mà không thay đổi trạng thái duyệt."
        : "Tin đăng sẽ được admin duyệt trước khi xuất hiện công khai.";
    openModal(`<div class="eyebrow">CHIA SẺ VỚI CỘNG ĐỒNG</div><h2 class="modal-heading">${editing ? "Chỉnh sửa tin đăng" : "Đăng tin thất lạc"}</h2><p class="modal-copy">${editCopy}</p><form id="listing-form" data-edit-id="${editing ? escapeHTML(existing.id) : ""}" novalidate><div class="form-grid"><label class="form-field">Loại tin<select name="type" required><option value="lost">Mình làm mất đồ</option><option value="found">Mình nhặt được đồ</option></select></label><label class="form-field">Danh mục<select name="category" required>${categories.map(({ id, label }) => `<option value="${escapeHTML(id)}">${escapeHTML(label)}</option>`).join("")}</select></label><label class="form-field full-field">Tên món đồ<input name="title" required maxlength="80" placeholder="Ví dụ: Bình nước màu xanh"></label><label class="form-field">Địa điểm<select name="location" required>${locations.map((place) => `<option>${escapeHTML(place)}</option>`).join("")}</select></label><label class="form-field">Ngày mất / nhặt<input name="date" type="date" max="${today()}" value="${today()}" required></label><label class="form-field full-field">Mô tả<span class="form-hint">Mô tả đặc điểm để xác nhận món đồ. Tránh đăng thông tin nhạy cảm.</span><textarea name="description" required maxlength="500" placeholder="Màu sắc, đặc điểm nhận dạng, thời gian..."></textarea></label><label class="form-field full-field">Thông tin liên hệ<input name="contact" required maxlength="120" placeholder="Email trường học hoặc nơi có thể nhận đồ"><span class="form-hint">Thông tin này hiển thị công khai trong tin đăng.</span></label><div class="form-field full-field image-upload-field"><div class="image-upload-heading"><span>Ảnh món đồ <small>(tối đa 3 ảnh)</small></span><span id="image-count">0/3 ảnh</span></div><div class="image-upload-actions"><button class="button button-outline" type="button" data-pick-image="library">Chọn từ thư viện</button><button class="button button-outline" type="button" data-pick-image="camera">Chụp bằng camera</button><input id="library-image-input" type="file" accept="image/*" multiple hidden><input id="camera-image-input" type="file" accept="image/*" capture="environment" multiple hidden></div><span class="form-hint">Ảnh được nén trước khi tải lên Supabase Storage; mỗi ảnh tối đa 8 MB.</span><div class="image-preview-grid" id="image-preview-grid"></div></div></div><div class="form-error" id="form-error" role="alert"></div><div class="modal-actions"><button class="button button-outline" type="button" data-close-modal>Hủy</button><button class="button button-primary" type="submit">${editing ? "Lưu thay đổi" : "Gửi tin chờ duyệt"} <span>→</span></button></div></form>`);
    const imageHint = $(".image-upload-field .form-hint");
    imageHint.textContent = "Bắt buộc đính kèm ít nhất 1 ảnh chụp hoặc chọn từ thư viện. Tối đa 3 ảnh, mỗi ảnh không quá 8 MB.";
    if (existing) {
      const form = $("#listing-form");
      form.elements.namedItem("type").value = existing.type;
      form.elements.namedItem("category").value = existing.categoryId;
      form.elements.namedItem("title").value = existing.title;
      form.elements.namedItem("location").value = existing.location;
      form.elements.namedItem("date").value = existing.date;
      form.elements.namedItem("description").value = existing.description;
      form.elements.namedItem("contact").value = existing.contact;
    }
    app.features.images.renderImagePreviews();
  }

  async function handleListingSubmit(event) {
    event.preventDefault();
    const form = $("#listing-form");
    if (!form.reportValidity()) return;
    if (app.features.images.processing) {
      $("#form-error").textContent = "Vui lòng đợi ảnh xử lý xong rồi gửi tin.";
      return;
    }
    const images = app.features.images.selectedImages();
    if (images.length === 0) {
      $("#form-error").textContent = "Vui lòng đính kèm ít nhất 1 ảnh bằng cách chụp hoặc chọn từ thư viện.";
      $(".image-upload-field").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const formData = new FormData(form);
    const category = categories.find((option) => option.id === String(formData.get("category")));
    if (!category) {
      $("#form-error").textContent = "Vui lòng chọn một danh mục hợp lệ.";
      return;
    }
    const editId = form.dataset.editId;
    const existingIndex = editId ? app.state.listings.findIndex((listing) => listing.id === editId && listing.ownerEmail === app.currentUser.email) : -1;
    if (editId && existingIndex < 0) {
      $("#form-error").textContent = "Không tìm thấy tin đăng của bạn để chỉnh sửa.";
      return;
    }
    const previous = existingIndex >= 0 ? app.state.listings[existingIndex] : null;
    const item = {
      ...(previous || {}),
      id: previous ? previous.id : makeId(),
      type: String(formData.get("type")),
      categoryId: category.id,
      title: String(formData.get("title")).trim(),
      category: category.label,
      location: String(formData.get("location")),
      date: String(formData.get("date")),
      description: String(formData.get("description")).trim(),
      contact: String(formData.get("contact")).trim(),
      owner: app.currentUser.name,
      ownerEmail: app.currentUser.email,
      emoji: formData.get("type") === "lost" ? "🔎" : "📦",
      images: previous ? listingImages(previous) : [],
      image: previous ? listingImages(previous)[0] || "" : "",
      status: previous ? previous.status : "pending",
      state: previous ? previous.state : "active",
      createdAt: previous ? previous.createdAt : new Date().toISOString(),
      updatedAt: previous ? new Date().toISOString() : undefined
    };
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    $("#form-error").textContent = "";
    let uploadedImages = [];
    try {
      const upload = await app.features.images.uploadSelectedImages(app.currentUser.id, item.id);
      uploadedImages = upload.uploadedUrls;
      item.images = upload.urls;
      item.image = upload.urls[0] || "";
      await app.saveListing(item);
    } catch (error) {
      if (uploadedImages.length) {
        try {
          await app.features.images.removeStoredImages(uploadedImages, app.currentUser.id);
        } catch (cleanupError) {
          console.error("Không thể dọn ảnh của tin chưa lưu:", cleanupError);
          $("#form-error").textContent = `${error.message} Không thể dọn ảnh đã tải lên: ${cleanupError.message}`;
          submit.disabled = false;
          return;
        }
      }
      console.error("Không thể lưu tin Lostedu:", error);
      $("#form-error").textContent = error.message || "Không thể lưu tin. Vui lòng thử lại.";
      submit.disabled = false;
      return;
    }
    if (previous) {
      const removedImages = listingImages(previous).filter((image) => !item.images.includes(image));
      try {
        await app.features.images.removeStoredImages(removedImages, app.currentUser.id);
      } catch (error) {
        app.reportRemoteError(error);
      }
    }
    closeModal();
    populateLocations();
    renderListings();
    if (location.hash === "#my-posts" || previous) {
      location.hash = "#my-posts";
      showMyPosts();
    }
    const successMessage = previous
      ? previous.status === "pending"
        ? "Đã lưu thay đổi; tin vẫn chờ admin duyệt."
        : "Đã cập nhật nội dung tin."
      : "Đã gửi tin! Tin sẽ xuất hiện sau khi admin duyệt.";
    app.showToast(successMessage);
  }

  function showDetail(id) {
    const item = app.state.listings.find((listing) => listing.id === id && isPublicListing(listing));
    if (!item) {
      showHome();
      app.showToast("Không tìm thấy tin đăng này.");
      return;
    }
    app.features.stories.markPostsRead([item]);
    const images = listingImages(item).slice(0, MAX_LISTING_IMAGES);
    const image = images.length
      ? `<div class="detail-gallery">${images.map((src, index) => `<img src="${escapeHTML(src)}" alt="${escapeHTML(item.title)} — ảnh ${index + 1}">`).join("")}</div>`
      : `<div class="detail-image"><div class="card-placeholder">${escapeHTML(item.emoji || "📦")}</div></div>`;
    const canToggleFound = app.currentUser
      && app.currentUser.email === item.ownerEmail
      && isPublicListing(item);
    const canEdit = app.currentUser && app.currentUser.email === item.ownerEmail;
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.contact);
    const contactAction = isEmail ? `<a class="button button-primary" href="mailto:${encodeURIComponent(item.contact)}">Gửi email <span>→</span></a>` : `<button class="button button-primary" type="button" data-copy-contact="${escapeHTML(item.contact)}">Sao chép <span>→</span></button>`;
    [".hero", ".quick-stats", ".feed-section", ".kindness-banner"].forEach((selector) => $(selector).classList.add("page-hidden"));
    const detailPage = $("#detail-page");
    detailPage.hidden = false;
    $("#my-posts-view").hidden = true;
    detailPage.innerHTML = `<a class="detail-back" href="#home">← Quay lại bảng tin</a><article class="detail-page-card">${image}<div class="detail-page-content"><div class="detail-meta"><span class="listing-badge ${item.state === "found" ? "done" : item.type === "lost" ? "lost" : ""}" style="position:static">${item.state === "found" ? "ĐÃ TÌM THẤY" : item.type === "lost" ? "ĐANG TÌM ĐỒ MẤT" : "ĐÃ NHẶT ĐƯỢC"}</span><span>${escapeHTML(item.category)}</span></div><h1 class="detail-title">${escapeHTML(item.title)}</h1><p class="detail-description">${escapeHTML(item.description)}</p><div class="detail-info"><div><span>ĐỊA ĐIỂM</span><strong>⌖ ${escapeHTML(item.location)}</strong></div><div><span>NGÀY ĐĂNG</span><strong>${dateLabel(item.date)}</strong></div><div><span>NGƯỜI ĐĂNG</span><strong>${escapeHTML(item.owner)}</strong></div><div><span>TRẠNG THÁI</span><strong>${item.state === "found" ? "Đã tìm thấy" : "Đang hoạt động"}</strong></div></div><div class="contact-box"><div><small>LIÊN HỆ NGƯỜI ĐĂNG / NƠI GIỮ ĐỒ</small><strong>${escapeHTML(item.contact)}</strong></div>${contactAction}</div>${canEdit || canToggleFound ? `<div class="modal-actions">${canEdit ? `<button class="button button-outline" type="button" data-edit-listing="${escapeHTML(item.id)}">✎ Sửa tin</button>` : ""}${canToggleFound ? `<button class="button button-outline" type="button" data-mark-found="${escapeHTML(item.id)}">${item.state === "found" ? "↺ Mở lại tin" : "✓ Đánh dấu đã tìm thấy"}</button>` : ""}</div>` : ""}</div></article>`;
    document.title = `${item.title} — Lostedu`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showMyPosts() {
    if (!app.currentUser) {
      app.features.auth.authModal("login");
      app.showToast("Đăng nhập bằng tài khoản người dùng để xem tin của bạn.");
      return;
    }
    [".hero", ".quick-stats", ".feed-section", ".kindness-banner"].forEach((selector) => $(selector).classList.add("page-hidden"));
    $("#detail-page").hidden = true;
    const view = $("#my-posts-view");
    view.hidden = false;
    const items = app.state.listings.filter((item) => item.ownerEmail === app.currentUser.email)
      .sort((a, b) => (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || ""));
    view.innerHTML = `<a class="detail-back" href="#home">← Quay lại bảng tin</a><div class="eyebrow">KHÔNG GIAN CỦA BẠN</div><h1>Tin đăng của tôi</h1><p>Quản lý và chỉnh sửa các tin bạn đã đăng.</p><div class="my-posts-list">${items.length ? items.map((item) => {
      const images = listingImages(item);
      const thumb = images.length ? `<img src="${escapeHTML(images[0])}" alt="">` : `<span>${escapeHTML(item.emoji || "📦")}</span>`;
      const statusOptions = {
        pending: { label: "Chờ duyệt", className: "pending" },
        approved: { label: "Đã duyệt", className: "approved" },
        rejected: { label: "Bị từ chối", className: "rejected" },
        resolved: { label: "Đã tìm thấy", className: "resolved" },
        hidden: { label: "Đã ẩn", className: "hidden" }
      };
      const status = statusOptions[item.status] || { label: "Không xác định", className: "unknown" };
      return `<article class="my-post-row"><div class="my-post-thumb">${thumb}</div><div class="my-post-copy"><div class="my-post-meta"><span class="my-post-status ${status.className}">${status.label}</span><span class="my-post-date">${dateLabel(item.date)}</span></div><h2>${escapeHTML(item.title)}</h2><p>${escapeHTML(item.location)} · ${images.length} ảnh</p></div><div class="my-post-actions">${item.status === "approved" ? `<a class="button button-outline" href="#detail/${encodeURIComponent(item.id)}">Xem tin</a>` : ""}<button class="button button-primary" type="button" data-edit-listing="${escapeHTML(item.id)}">Sửa tin</button></div></article>`;
    }).join("") : '<div class="admin-empty">Bạn chưa đăng tin nào.</div>'}</div>`;
    document.title = "Tin của tôi — Lostedu";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showHome() {
    [".hero", ".quick-stats", ".feed-section", ".kindness-banner"].forEach((selector) => $(selector).classList.remove("page-hidden"));
    $("#detail-page").hidden = true;
    $("#my-posts-view").hidden = true;
    const admin = $("#admin-view");
    if (admin) admin.classList.add("page-hidden");
    document.title = "Lostedu - Tìm đồ thất lạc";
    renderListings();
  }

  async function markFound(id) {
    const item = app.state.listings.find((listing) => listing.id === id);
    if (!item || !app.currentUser || item.ownerEmail !== app.currentUser.email) return;
    try {
      const nextState = item.state === "found" ? "active" : "found";
      await app.updateListingState(id, nextState);
      renderListings();
      showDetail(item.id);
      app.showToast(nextState === "found" ? "Tuyệt vời! Tin đã được đánh dấu tìm thấy." : "Đã mở lại tin đăng.");
    } catch (error) {
      app.reportRemoteError(error);
    }
  }

  function route() {
    const hash = location.hash;
    if (hash === "#admin") app.features.admin.showAdmin();
    else if (hash === "#my-posts") showMyPosts();
    else if (hash.startsWith("#detail/")) {
      let id;
      try {
        id = decodeURIComponent(hash.slice("#detail/".length));
      } catch (error) {
        console.error("Đường dẫn tin đăng không hợp lệ:", error);
        showHome();
        scrollToSection("#home");
        app.showToast("Đường dẫn tin đăng không hợp lệ.");
        return;
      }
      showDetail(id);
    } else if (hash === "#feed/lost" || hash === "#feed/found") {
      $("#type-filter").value = hash === "#feed/lost" ? "lost" : "found";
      showHome();
      scrollToSection("#feed");
    } else if (hash === "#feed") {
      showHome();
      scrollToSection("#feed");
    } else if (hash === "#guide") {
      showHome();
      scrollToSection("#guide");
    } else {
      showHome();
      if (hash === "#home" || !hash) scrollToSection("#home");
    }
  }

  app.features.posts = {
    populateLocations,
    renderListings,
    openModal,
    closeModal,
    createModal,
    handleListingSubmit,
    showDetail,
    showMyPosts,
    showHome,
    markFound,
    route
  };
})();
