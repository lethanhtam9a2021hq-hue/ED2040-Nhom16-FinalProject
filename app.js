(() => {
  "use strict";

  const app = window.Lostedu;
  const { $, scrollToSection } = app.helpers;
  const { auth, images, posts, stories, admin } = app.features;
  let scrollNavigationTimer;
  let dataLoaded = false;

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
    updateActiveNavigation();
  }

  function updateActiveNavigation() {
    const hash = location.hash || "#home";
    let selector = '.nav-link[data-page="home"]';
    if (hash === "#feed/lost") selector = '.nav-link[data-filter-type="lost"]';
    else if (hash === "#feed/found") selector = '.nav-link[data-filter-type="found"]';
    else if (hash === "#my-posts") selector = '.nav-link[data-page="my-posts"]';
    else if (hash === "#guide") selector = ".nav-link[data-guide]";
    else if (hash === "#admin") selector = '.nav-link[data-page="admin"]';

    const links = document.querySelectorAll("#main-nav .nav-link");
    let activeLink = document.querySelector(selector);
    if (!activeLink || activeLink.hidden) activeLink = document.querySelector('#main-nav .nav-link[data-page="home"]');
    links.forEach((link) => link.classList.toggle("active", link === activeLink));

    const indicator = $("#nav-indicator");
    const nav = $("#main-nav");
    const navRow = $("#nav-row");
    const label = activeLink?.querySelector(".nav-link-label");
    if (!indicator || !nav || !navRow || !label || nav.getClientRects().length === 0) {
      if (indicator) indicator.style.width = "0px";
      return;
    }

    const isMobile = window.matchMedia("(max-width: 900px)").matches;
    const origin = isMobile ? nav : navRow;
    const originRect = origin.getBoundingClientRect();
    const labelRect = label.getBoundingClientRect();
    const x = labelRect.left - originRect.left;
    const y = labelRect.bottom - originRect.top + (isMobile ? 2 : 6);
    indicator.style.width = `${labelRect.width}px`;
    indicator.style.transform = `translate(${x}px, ${y}px)`;
  }

  function navigateToHash(hash) {
    if (location.hash === hash) {
      posts.route();
      updateActiveNavigation();
    } else {
      location.hash = hash;
    }
  }

  function feedHashForType() {
    const type = $("#type-filter").value;
    return type === "lost" || type === "found" ? `#feed/${type}` : "#feed";
  }

  function syncNavigationHashToScroll() {
    if (location.hash === "#admin" || location.hash === "#my-posts" || location.hash.startsWith("#detail/")) return;
    const headerHeight = $(".topbar").getBoundingClientRect().height;
    const threshold = Math.max(headerHeight + 100, window.innerHeight * 0.78);
    let hash = "#home";
    if ($("#guide").getBoundingClientRect().top <= threshold) hash = "#guide";
    else if ($("#feed").getBoundingClientRect().top <= threshold) hash = feedHashForType();
    if (location.hash !== hash) history.replaceState(history.state, "", hash);
    updateActiveNavigation();
  }

  function scheduleScrollNavigationSync() {
    clearTimeout(scrollNavigationTimer);
    scrollNavigationTimer = setTimeout(syncNavigationHashToScroll, 140);
  }

  function applyCategoryFilter(categoryId) {
    $("#category-filter").value = categoryId;
    posts.renderListings();
    scrollToSection("#feed");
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
    if (target.matches('a[href="#home"]')) {
      event.preventDefault();
      if (target.closest("#nav-row")) {
        $("#nav-row").classList.remove("is-open");
        $("#menu-toggle").setAttribute("aria-expanded", "false");
        $("#menu-toggle").setAttribute("aria-label", "Mở menu");
      }
      navigateToHash("#home");
      return;
    }
    if (target.closest("#main-nav")) {
      event.preventDefault();
      $("#nav-row").classList.remove("is-open");
      $("#menu-toggle").setAttribute("aria-expanded", "false");
      $("#menu-toggle").setAttribute("aria-label", "Mở menu");
      navigateToHash(target.getAttribute("href"));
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
      posts.openModal('<div class="lost-tips-content"><div class="eyebrow">MẸO AN TOÀN</div><h2 class="modal-heading">Mẹo nhắc nhở</h2><p class="modal-copy">Nhớ lại thời gian và khu vực cuối cùng bạn còn giữ món đồ. Hỏi phòng bảo vệ hoặc văn phòng trường, sau đó đăng tin kèm ảnh và đặc điểm nhận dạng.</p><div class="demo-callout"><b>Để an toàn:</b> Không công khai số điện thoại cá nhân, mật khẩu hoặc toàn bộ thông tin trên giấy tờ. Khi nhận đồ, hãy hẹn ở nơi đông người và xác minh đặc điểm riêng.</div></div>');
      return;
    }
    if (target.hasAttribute("data-category-filter")) {
      applyCategoryFilter(target.dataset.categoryFilter);
      return;
    }

    if (target.id === "latest-post-card") stories.openStoryViewer();
    if (target.hasAttribute("data-story-close")) stories.closeStoryViewer();
    if (target.hasAttribute("data-story-skip")) stories.skipStoryQueue();
    if (target.hasAttribute("data-story-previous")) stories.showPreviousStory();
    if (target.hasAttribute("data-story-next")) stories.showNextStory();
    if (target.hasAttribute("data-story-explore")) {
      stories.closeStoryViewer(false);
      $("#type-filter").value = "all";
      navigateToHash("#feed");
      return;
    }
    if (target.hasAttribute("data-story-detail")) {
      const id = target.dataset.storyDetail;
      stories.closeStoryViewer(false);
      location.hash = `#detail/${encodeURIComponent(id)}`;
      return;
    }

    if (target.id === "auth-button") auth.authModal("login");
    if (["create-button", "hero-create", "feed-create", "guide-create", "empty-create"].includes(target.id)) posts.createModal();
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
    if (target.hasAttribute("data-admin-detail")) {
      admin.showPendingDetail(target.dataset.adminDetail);
      return;
    }
    if (target.hasAttribute("data-admin-back")) {
      admin.showAdmin();
      return;
    }
    if (target.hasAttribute("data-approve")) admin.handleApprove(target.dataset.approve, true);
    if (target.hasAttribute("data-reject") && confirm("Từ chối tin đăng này? Tin vẫn sẽ được lưu trong hệ thống.")) {
      admin.handleApprove(target.dataset.reject, false);
    }

    if (target.hasAttribute("data-page")) {
      if (target.dataset.page === "admin") admin.showAdmin();
      else if (target.dataset.page === "my-posts") posts.showMyPosts();
      else posts.showHome();
      updateActiveNavigation();
    }
    if (target.id === "clear-filters" || target.id === "empty-clear") {
      $("#search-input").value = "";
      $("#type-filter").value = "all";
      $("#place-filter").value = "all";
      $("#category-filter").value = "all";
      posts.renderListings();
      navigateToHash("#feed");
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
    if (event.key === "Enter" && event.target.matches("#search-input")) {
      event.preventDefault();
      navigateToHash(feedHashForType());
      return;
    }
    if (event.key === "Escape" && !$("#modal-backdrop").hidden) posts.closeModal();
  }

  function handleSubmit(event) {
    if (event.target.id === "auth-form") auth.handleAuth(event);
    if (event.target.id === "listing-form") posts.handleListingSubmit(event);
  }

  function handleChange(event) {
    if (event.target.matches("#type-filter")) {
      posts.renderListings();
      navigateToHash(feedHashForType());
    } else if (event.target.matches("#place-filter, #category-filter")) posts.renderListings();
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
  window.addEventListener("hashchange", () => {
    if (!dataLoaded) return;
    posts.route();
    updateActiveNavigation();
  });
  window.addEventListener("resize", updateActiveNavigation);
  window.addEventListener("scroll", scheduleScrollNavigationSync, { passive: true });

  updateActiveNavigation();
  if (document.fonts?.ready) document.fonts.ready.then(updateActiveNavigation);
  animateHeroStats();

  async function initializeApp() {
    try {
      await auth.restoreSession();
      await app.loadData();
      await stories.loadReadState();
      auth.updateAccountUI();
      posts.populateLocations();
      posts.renderListings();
      posts.route();
      updateActiveNavigation();
      dataLoaded = true;
      await app.subscribeRealtime();
      if (app.currentUser) {
        try {
          await app.showUnreadNotifications();
        } catch (error) {
          app.reportRemoteError(error);
        }
      }
    } catch (error) {
      app.reportRemoteError(error);
      $("#results-count").textContent = "Chưa thể kết nối bảng tin";
      $("#empty-title").textContent = "Không thể tải dữ liệu Lostedu";
      $("#empty-copy").textContent = error.message || "Kiểm tra cấu hình Supabase và tải lại trang.";
      $("#empty-feed").hidden = false;
      $("#listing-grid").hidden = true;
    }
  }

  initializeApp();
})();
