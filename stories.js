(() => {
  "use strict";

  const app = window.Lostedu;
  const { $, escapeHTML, listingImages, categoryTone, avatarTone, postTimestamp, postTimeLabel } = app.helpers;
  const { READS_KEY } = app.constants;

  let storyPosts = [];
  let storyIndex = 0;
  let storyTransitioning = false;
  let storyTransitionTimer = 0;
  let storyTransitionToken = 0;
  let storyGesture = null;
  let storySeenPostIds = new Set();
  let suppressStoryClickUntil = 0;
  let readStorageWarningShown = false;
  let storyPreviousBodyOverflow = "";
  let preloadedStoryImage = null;

  function readStorageKey() {
    const identity = app.currentUser ? `user:${app.currentUser.email.toLocaleLowerCase("vi")}` : "guest";
    return `${READS_KEY}:${identity}`;
  }

  function reportReadStorageError(error) {
    console.error("Không thể cập nhật trạng thái đã đọc:", error);
    if (!readStorageWarningShown) {
      app.showToast("Không thể lưu trạng thái tin đã đọc trên thiết bị này.");
      readStorageWarningShown = true;
    }
  }

  function loadReadState() {
    try {
      const saved = localStorage.getItem(readStorageKey());
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new TypeError("Danh sách tin đã đọc không hợp lệ");
      }
      return parsed;
    } catch (error) {
      reportReadStorageError(error);
      return {};
    }
  }

  function saveReadState(readState) {
    try {
      localStorage.setItem(readStorageKey(), JSON.stringify(readState));
      return true;
    } catch (error) {
      reportReadStorageError(error);
      return false;
    }
  }

  function publicPostsNewestFirst() {
    return app.state.listings
      .filter((item) => item.status === "approved")
      .slice()
      .sort((a, b) => postTimestamp(b) - postTimestamp(a));
  }

  function unreadPosts(posts = publicPostsNewestFirst()) {
    const readState = loadReadState();
    return posts.filter((item) => {
      const isOwnPost = app.currentUser && item.ownerEmail === app.currentUser.email;
      return !isOwnPost && !Object.prototype.hasOwnProperty.call(readState, item.id);
    });
  }

  function markPostsRead(posts) {
    const readablePosts = posts.filter((item) => item.status === "approved"
      && !(app.currentUser && item.ownerEmail === app.currentUser.email));
    if (!readablePosts.length) return true;

    const readState = loadReadState();
    const readAt = new Date().toISOString();
    let changed = false;
    readablePosts.forEach((item) => {
      if (!Object.prototype.hasOwnProperty.call(readState, item.id)) {
        readState[item.id] = readAt;
        changed = true;
      }
    });
    if (!changed) return true;
    if (!saveReadState(readState)) return false;
    renderLatestListing();
    return true;
  }

  function renderLatestListing() {
    const approved = publicPostsNewestFirst();
    const unread = unreadPosts(approved);
    const latest = unread[0] || approved[0];
    const card = $("#latest-post-card");
    const empty = $("#latest-post-empty");
    if (!latest) {
      card.hidden = true;
      empty.hidden = false;
      return;
    }

    const images = listingImages(latest);
    const image = images.length
      ? `<img src="${escapeHTML(images[0])}" alt="">`
      : `<span class="latest-post-emoji">${escapeHTML(latest.emoji || "📦")}</span>`;
    const imageContainer = $("#latest-post-image");
    imageContainer.className = `latest-post-image${images.length ? "" : ` story-tone-${categoryTone(latest.category)}`}`;
    imageContainer.innerHTML = image;
    $("#latest-post-unread").textContent = unread.length ? `🔔 ${unread.length}` : "✓ Đã xem hết";
    const recentCount = approved.filter((item) => postTimestamp(item) >= Date.now() - 24 * 60 * 60 * 1000).length;
    $("#latest-post-new").textContent = `✨ ${recentCount >= 10 ? "10+" : recentCount}`;
    $("#latest-post-title").textContent = latest.title;
    $("#latest-post-avatar").textContent = Array.from(latest.owner || "?")[0].toLocaleUpperCase("vi");
    $("#latest-post-avatar").className = `latest-post-avatar avatar-tone-${avatarTone(latest.owner)}`;
    card.dataset.postId = latest.id;
    card.setAttribute("aria-label", unread.length
      ? `Mở tin chưa đọc mới nhất: ${latest.title}. Còn ${unread.length} tin chưa đọc.`
      : `Tin mới nhất: ${latest.title}. Đã xem hết tin mới.`);
    card.hidden = false;
    empty.hidden = true;
  }

  function renderStoryProgress() {
    $("#story-progress").innerHTML = storyPosts.map((item) => {
      const read = storySeenPostIds.has(item.id);
      return `<span class="story-progress-segment${read ? " is-read" : ""}" aria-label="${read ? "Đã xem" : "Chưa xem"}: ${escapeHTML(item.title)}"><span></span></span>`;
    }).join("");
    $("#story-previous").disabled = storyIndex <= 0;
  }

  function preloadStoryImage(index) {
    const item = storyPosts[index];
    const source = item && listingImages(item)[0];
    if (!source) return;
    preloadedStoryImage = new Image();
    preloadedStoryImage.src = source;
  }

  function storyCardMarkup(item) {
    const image = listingImages(item)[0];
    const photo = image
      ? `<img class="story-image" src="${escapeHTML(image)}" alt="">`
      : `<div class="story-image story-tone-${categoryTone(item.category)}"><span>${escapeHTML(item.emoji || "📦")}</span></div>`;
    const typeLabel = item.type === "lost" ? "Mất đồ" : "Nhặt được";
    const ownerInitial = Array.from(String(item.owner || "?"))[0].toLocaleUpperCase("vi");
    const detailId = escapeHTML(item.id);
    return `<article class="story-card"><div class="story-media">${photo}</div><div class="story-shade"></div><div class="story-content"><div class="story-meta"><span class="story-type ${item.type === "lost" ? "is-lost" : ""}">${typeLabel}</span><span>${escapeHTML(postTimeLabel(item))}</span></div><div class="story-caption"><div class="story-owner"><span class="story-avatar avatar-tone-${avatarTone(item.owner)}">${escapeHTML(ownerInitial)}</span><strong>${escapeHTML(item.owner || "Người đăng")}</strong></div><h2>${escapeHTML(item.title)}</h2><p>${escapeHTML(item.description)}</p><div class="story-location">⌖ ${escapeHTML(item.location)}</div><button class="story-detail-button" type="button" data-story-detail="${detailId}">Xem chi tiết <span>→</span></button></div></div></article>`;
  }

  function renderStoryComplete() {
    storyTransitionToken += 1;
    clearTimeout(storyTransitionTimer);
    storyTransitioning = false;
    storyIndex = storyPosts.length;
    renderStoryProgress();
    $("#story-skip").hidden = true;
    $("#story-previous").hidden = true;
    $("#story-next").hidden = true;
    $("#story-stage").innerHTML = '<div class="story-complete"><span>🎉</span><h2>Bạn đã xem hết tin mới</h2><p>Không còn tin chưa đọc nào. Hãy quay lại sau để xem tin mới nhé.</p><div><button class="button button-outline" type="button" data-story-close>Đóng</button><button class="button button-primary" type="button" data-story-explore>Khám phá bảng tin</button></div></div>';
  }

  function showStoryAt(nextIndex, direction = 1) {
    if (storyTransitioning || nextIndex < 0) return;
    if (nextIndex >= storyPosts.length) {
      renderStoryComplete();
      return;
    }

    const item = storyPosts[nextIndex];
    const stage = $("#story-stage");
    const previous = $(".story-card", stage);
    const render = () => {
      storyIndex = nextIndex;
      storySeenPostIds.add(item.id);
      markPostsRead([item]);
      renderStoryProgress();
      $("#story-skip").hidden = false;
      $("#story-previous").hidden = false;
      $("#story-next").hidden = false;
      $("#story-next").setAttribute("aria-label", storyIndex === storyPosts.length - 1 ? "Hoàn tất" : "Tin tiếp theo");
      stage.innerHTML = storyCardMarkup(item);
      const slide = $(".story-card", stage);
      slide.classList.add(direction > 0 ? "story-enter-right" : "story-enter-left");
      requestAnimationFrame(() => slide.classList.remove("story-enter-right", "story-enter-left"));
      preloadStoryImage(nextIndex + 1);
    };

    if (!previous) {
      render();
      return;
    }
    storyTransitioning = true;
    previous.classList.add(direction > 0 ? "story-exit-left" : "story-exit-right");
    const transitionToken = ++storyTransitionToken;
    clearTimeout(storyTransitionTimer);
    storyTransitionTimer = setTimeout(() => {
      if (transitionToken !== storyTransitionToken) return;
      storyTransitioning = false;
      render();
    }, 170);
  }

  function openStoryViewer() {
    storyPosts = unreadPosts();
    storyIndex = 0;
    storySeenPostIds = new Set();
    storyTransitioning = false;
    const viewer = $("#story-viewer");
    storyPreviousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    viewer.hidden = false;
    viewer.focus();
    $("#story-skip").hidden = storyPosts.length === 0;
    $("#story-previous").hidden = storyPosts.length === 0;
    $("#story-next").hidden = storyPosts.length === 0;
    if (storyPosts.length) showStoryAt(0);
    else renderStoryComplete();
  }

  function closeStoryViewer(restoreFocus = true) {
    storyTransitionToken += 1;
    clearTimeout(storyTransitionTimer);
    storyTransitioning = false;
    storyGesture = null;
    $("#story-viewer").hidden = true;
    $("#story-stage").innerHTML = "";
    $("#story-progress").innerHTML = "";
    storyPosts = [];
    storySeenPostIds.clear();
    document.body.style.overflow = storyPreviousBodyOverflow;
    if (restoreFocus && !$("#latest-post-card").hidden) $("#latest-post-card").focus();
  }

  function skipStoryQueue() {
    if (!markPostsRead(storyPosts)) return;
    storyPosts.forEach((item) => storySeenPostIds.add(item.id));
    renderStoryComplete();
  }

  function showPreviousStory() {
    showStoryAt(storyIndex - 1, -1);
  }

  function showNextStory() {
    showStoryAt(storyIndex + 1, 1);
  }

  function moveStoryFromStage(event) {
    if (Date.now() < suppressStoryClickUntil || event.target.closest("button")) return;
    const bounds = $("#story-stage").getBoundingClientRect();
    const offset = event.clientX - bounds.left;
    if (offset <= bounds.width / 3) showStoryAt(storyIndex - 1, -1);
    else if (offset >= bounds.width * 2 / 3) showStoryAt(storyIndex + 1, 1);
  }

  function startStoryGesture(event) {
    if ($("#story-viewer").hidden || event.target.closest("button")) return;
    storyGesture = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY };
    $("#story-stage").setPointerCapture(event.pointerId);
  }

  function trackStoryGesture(event) {
    if (!storyGesture || event.pointerId !== storyGesture.pointerId) return;
    const deltaX = event.clientX - storyGesture.startX;
    const slide = $(".story-card", $("#story-stage"));
    if (slide && Math.abs(deltaX) > 5) {
      slide.classList.add("is-dragging");
      slide.style.setProperty("--story-drag-x", `${deltaX}px`);
    }
  }

  function endStoryGesture(event) {
    if (!storyGesture || event.pointerId !== storyGesture.pointerId) return;
    const deltaX = event.clientX - storyGesture.startX;
    const deltaY = event.clientY - storyGesture.startY;
    const slide = $(".story-card", $("#story-stage"));
    if (slide) {
      slide.classList.remove("is-dragging");
      slide.style.removeProperty("--story-drag-x");
    }
    storyGesture = null;
    if (Math.abs(deltaX) > 60 && Math.abs(deltaX) > Math.abs(deltaY)) {
      suppressStoryClickUntil = Date.now() + 400;
      showStoryAt(storyIndex + (deltaX < 0 ? 1 : -1), deltaX < 0 ? 1 : -1);
    } else if (deltaY > 90 && deltaY > Math.abs(deltaX)) {
      suppressStoryClickUntil = Date.now() + 400;
      closeStoryViewer();
    }
  }

  app.features.stories = {
    renderLatestListing,
    unreadPosts,
    markPostsRead,
    openStoryViewer,
    closeStoryViewer,
    skipStoryQueue,
    showPreviousStory,
    showNextStory,
    moveStoryFromStage,
    startStoryGesture,
    trackStoryGesture,
    endStoryGesture
  };
})();
