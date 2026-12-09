(() => {
  "use strict";

  const app = window.Lostedu;
  const { $ } = app.helpers;
  const { auth, images, posts, stories, admin } = app.features;

  function closeAccountMenu() {
    $("#account-dropdown").hidden = true;
    $("#account-button").setAttribute("aria-expanded", "false");
  }

  function toggleMobileMenu() {
    const navRow = $("#nav-row");
    const toggle = $("#menu-toggle");
    const isOpen = navRow.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Đóng menu" : "Mở menu");
  }

  function applyCategoryFilter(category) {
    $("#category-filter").value = category;
    posts.renderListings();
    $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function animateHeroStats() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll(".quick-stats strong").forEach((counter) => {
      const target = Number(counter.textContent);
      if (!Number.isFinite(target) || target <= 0) return;
      const startedAt = performance.now();
      const duration = 850;
      counter.textContent = "0";
      const tick = (now) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        counter.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function handleClick(event) {
    const target = event.target.closest("button, a");
    if (!target) return;

    if (target.id !== "account-button" && !target.closest("#account-menu")) closeAccountMenu();
    if (target.id === "menu-toggle") {
      toggleMobileMenu();
      return;
    }
    if (target.id === "account-button") {
      const dropdown = $("#account-dropdown");
      dropdown.hidden = !dropdown.hidden;
      target.setAttribute("aria-expanded", String(!dropdown.hidden));
      return;
    }
    if (target.hasAttribute("data-logout")) {
      if (confirm("Bạn muốn đăng xuất khỏi tài khoản này?")) auth.logout();
      closeAccountMenu();
      return;
    }
    if (target.id === "register-button") {
      auth.authModal("register");
      return;
    }
    if (target.hasAttribute("data-lost-tips")) {
      posts.openModal('<div class="eyebrow">MẸO AN TOÀN</div><h2 class="modal-heading">Bình tĩnh, mình sẽ cùng tìm lại</h2><p class="modal-copy">Nhớ lại thời gian và khu vực cuối cùng bạn còn giữ món đồ. Hỏi phòng bảo vệ hoặc văn phòng trường, sau đó đăng tin kèm ảnh và đặc điểm nhận dạng.</p><div class="demo-callout"><b>Để an toàn:</b> Không công khai số điện thoại cá nhân, mật khẩu hoặc toàn bộ thông tin trên giấy tờ. Khi nhận đồ, hãy hẹn ở nơi đông người và xác minh đặc điểm riêng.</div>');
      return;
    }
    if (target.hasAttribute("data-filter-type")) {
      event.preventDefault();
      $("#type-filter").value = target.dataset.filterType;
      posts.renderListings();
      $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
      $("#nav-row").classList.remove("is-open");
      $("#menu-toggle").setAttribute("aria-expanded", "false");
      return;
    }
    if (target.hasAttribute("data-category-filter")) {
      applyCategoryFilter(target.dataset.categoryFilter);
      return;
    }
    if (target.closest("#main-nav")) {
      $("#nav-row").classList.remove("is-open");
      $("#menu-toggle").setAttribute("aria-expanded", "false");
    }

    if (target.id === "latest-post-card") stories.openStoryViewer();
    if (target.hasAttribute("data-story-close")) stories.closeStoryViewer();
    if (target.hasAttribute("data-story-skip")) stories.skipStoryQueue();
    if (target.hasAttribute("data-story-previous")) stories.showPreviousStory();
    if (target.hasAttribute("data-story-next")) stories.showNextStory();
    if (target.hasAttribute("data-story-explore")) {
      stories.closeStoryViewer(false);
      location.hash = "#feed";
      return;
    }
    if (target.hasAttribute("data-story-detail")) {
      const id = target.dataset.storyDetail;
      stories.closeStoryViewer(false);
      location.hash = `#detail/${encodeURIComponent(id)}`;
      return;
    }

    if (target.id === "auth-button") auth.authModal("login");
    if (["create-button", "hero-create", "feed-create", "guide-create"].includes(target.id)) posts.createModal();
    if (target.id === "modal-close" || target.hasAttribute("data-close-modal")) posts.closeModal();
    if (target.hasAttribute("data-auth-mode")) auth.authModal(target.dataset.authMode);

    if (target.hasAttribute("data-pick-image")) {
      const input = target.dataset.pickImage === "camera" ? $("#camera-image-input") : $("#library-image-input");
      if (input) input.click();
    }
    if (target.hasAttribute("data-remove-image")) {
      images.removeSelectedImage(target.dataset.removeImage, Number(target.dataset.imageIndex));
    }
    if (target.hasAttribute("data-edit-listing")) {
      const item = app.state.listings.find((listing) => listing.id === target.dataset.editListing);
      if (item) posts.createModal(item);
    }
    if (target.hasAttribute("data-mark-found")) posts.markFound(target.dataset.markFound);

    if (target.hasAttribute("data-copy-contact")) {
      const value = target.dataset.copyContact;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(() => app.showToast("Đã sao chép thông tin liên hệ.")).catch((error) => {
          console.error("Không thể sao chép thông tin liên hệ:", error);
          app.showToast(`Thông tin liên hệ: ${value}`);
        });
      } else app.showToast(`Thông tin liên hệ: ${value}`);
    }
    if (target.hasAttribute("data-approve")) admin.handleApprove(target.dataset.approve, true);
    if (target.hasAttribute("data-reject") && confirm("Từ chối và xóa tin đăng này?")) {
      admin.handleApprove(target.dataset.reject, false);
    }

    if (target.hasAttribute("data-page")) {
      if (target.dataset.page === "admin") admin.showAdmin();
      else if (target.dataset.page === "my-posts") posts.showMyPosts();
      else posts.showHome();
    }
    if (target.id === "clear-filters" || target.id === "empty-clear") {
      $("#search-input").value = "";
      $("#type-filter").value = "all";
      $("#place-filter").value = "all";
      $("#category-filter").value = "all";
      posts.renderListings();
    }
  }

  function handleKeydown(event) {
    if (!$("#story-viewer").hidden) {
      if (event.key === "Escape") stories.closeStoryViewer();
      else if (event.key === "ArrowRight") {
        event.preventDefault();
        stories.showNextStory();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stories.showPreviousStory();
      }
      return;
    }
    if (event.key === "Escape" && !$("#modal-backdrop").hidden) posts.closeModal();
  }

  function handleSubmit(event) {
    if (event.target.id === "auth-form") auth.handleAuth(event);
    if (event.target.id === "listing-form") posts.handleListingSubmit(event);
  }

  function handleChange(event) {
    if (event.target.matches("#type-filter, #place-filter, #category-filter")) posts.renderListings();
    if (event.target.matches("#library-image-input, #camera-image-input")) {
      const files = Array.from(event.target.files || []);
      event.target.value = "";
      images.addSelectedImages(files);
    }
  }

  document.addEventListener("click", handleClick);
  document.addEventListener("keydown", handleKeydown);
  document.addEventListener("submit", handleSubmit);
  document.addEventListener("change", handleChange);
  $("#search-input").addEventListener("input", posts.renderListings);
  $("#story-stage").addEventListener("click", stories.moveStoryFromStage);
  $("#story-stage").addEventListener("pointerdown", stories.startStoryGesture);
  $("#story-stage").addEventListener("pointermove", stories.trackStoryGesture);
  $("#story-stage").addEventListener("pointerup", stories.endStoryGesture);
  $("#story-stage").addEventListener("pointercancel", stories.endStoryGesture);
  $("#modal-backdrop").addEventListener("click", (event) => {
    if (event.target === $("#modal-backdrop")) posts.closeModal();
  });
  window.addEventListener("hashchange", posts.route);

  app.loadData();
  auth.updateAccountUI();
  posts.populateLocations();
  posts.renderListings();
  posts.route();
  animateHeroStats();
})();
