(() => {
  "use strict";

  const DATA_KEY = "tim-do-that-lac-data-v1";
  const USERS_KEY = "tim-do-that-lac-users-v1";
  const SESSION_KEY = "tim-do-that-lac-session-v1";
  const READS_KEY = "lostedu-post-reads-v1";
  const ADMIN_EMAIL = "admin@truong.edu.vn";
  const ADMIN_PASSWORD = "admin123";
  const MAX_LISTING_IMAGES = 3;
  const MAX_IMAGE_FILE_SIZE = 8 * 1024 * 1024;
  const MAX_IMAGE_DATA_SIZE = 700000;
  const MAX_LISTING_IMAGE_DATA_SIZE = 1800000;
  const locations = ["Thư viện", "Sân trường", "Căn tin", "Phòng học", "Nhà xe", "Hành lang"];
  const categories = ["Đồ dùng học tập", "Đồ cá nhân", "Thiết bị", "Khác"];
  const sampleListings = [
    { id: "sample-1", type: "lost", title: "Ví vải màu xanh lá", category: "Đồ cá nhân", location: "Thư viện", date: "2026-11-25", description: "Mình làm rơi ví vải xanh lá, bên trong có thẻ xe buýt và một tấm ảnh nhỏ. Có thể rơi ở khu bàn đọc tầng 2. Nếu bạn nhặt được, nhắn mình với nhé!", contact: "linh.nguyen@sv.truong.edu.vn", owner: "Linh Nguyễn", emoji: "👛", image: "", status: "approved", createdAt: "2026-11-25T09:30:00.000Z" },
    { id: "sample-2", type: "found", title: "Bình nước giữ nhiệt", category: "Đồ cá nhân", location: "Sân trường", date: "2026-11-25", description: "Nhặt được bình nước màu kem gần ghế đá dưới cây phượng sau giờ thể dục. Mình đang giữ ở phòng Đoàn, bạn nào mất hãy mô tả thêm đặc điểm để nhận lại nha.", contact: "doantruong@truong.edu.vn", owner: "Minh Anh", emoji: "🧴", image: "", status: "approved", createdAt: "2026-11-25T08:15:00.000Z" },
    { id: "sample-3", type: "lost", title: "Tai nghe không dây màu trắng", category: "Thiết bị", location: "Căn tin", date: "2026-11-24", description: "Mình để quên hộp tai nghe màu trắng ở căn tin vào giờ trưa. Hộp có dán một sticker hình quả dâu ở mặt sau. Ai thấy cho mình xin tin nhé.", contact: "thao.pham@sv.truong.edu.vn", owner: "Thảo Phạm", emoji: "🎧", image: "", status: "approved", createdAt: "2026-11-24T11:40:00.000Z" },
    { id: "sample-4", type: "found", title: "Thẻ sinh viên", category: "Đồ dùng học tập", location: "Nhà xe", date: "2026-11-24", description: "Nhặt được một thẻ sinh viên ở khu nhà xe B. Mình đã gửi bảo vệ nhà xe. Bạn nào bị mất có thể liên hệ và mô tả đúng thông tin trên thẻ để nhận lại.", contact: "Bảo vệ nhà xe B", owner: "Bảo vệ nhà xe", emoji: "💳", image: "", status: "approved", createdAt: "2026-11-24T07:20:00.000Z" },
    { id: "sample-5", type: "lost", title: "Sổ tay bìa nâu", category: "Đồ dùng học tập", location: "Phòng học", date: "2026-11-23", description: "Sổ tay bìa da màu nâu, có ghi tên Mai ở trang đầu. Mình có thể đã để quên ở phòng học A203. Ai nhặt được cho mình xin lại, cảm ơn nhiều!", contact: "mai.vo@sv.truong.edu.vn", owner: "Mai Võ", emoji: "📔", image: "", status: "approved", createdAt: "2026-11-23T14:10:00.000Z" },
    { id: "sample-6", type: "found", title: "Ô gấp màu vàng", category: "Đồ cá nhân", location: "Hành lang", date: "2026-11-23", description: "Mình nhặt được một chiếc ô gấp màu vàng ở hành lang khu A sau cơn mưa. Hiện đang để ở quầy trực văn phòng khoa.", contact: "vanphongkhoa@truong.edu.vn", owner: "Văn phòng khoa", emoji: "☂️", image: "", status: "approved", createdAt: "2026-11-23T10:05:00.000Z" },
    { id: "sample-7", type: "found", title: "Chùm chìa khóa nhỏ", category: "Đồ cá nhân", location: "Thư viện", date: "2026-11-26", description: "Chùm chìa khóa có móc khóa hình ngôi sao, nhặt gần quầy mượn sách. Nhắn mình để xác nhận nhé.", contact: "thu.tran@sv.truong.edu.vn", owner: "Thu Trần", emoji: "🔑", image: "", status: "approved", createdAt: "2026-11-26T03:24:00.000Z" }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const today = () => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };
  const dateLabel = (value) => {
    if (!value) return "Không rõ";
    const date = new Date(`${value}T12:00:00`);
    return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
  };
  const makeId = () => `post-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const listingImages = (item) => {
    const images = Array.isArray(item.images) ? item.images : item.image ? [item.image] : [];
    return images.filter((image) => typeof image === "string" && image.startsWith("data:image/"));
  };
  let state = { listings: sampleListings, users: [] };
  let currentUser = null;
  let toastTimer;
  let currentAuthMode = "login";
  let imageSelection = { existing: [], added: [] };
  let imageProcessing = false;
  let imageSelectionVersion = 0;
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

  function loadData() {
    try {
      const saved = localStorage.getItem(DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed || !Array.isArray(parsed.listings)) throw new TypeError("Dữ liệu tin đăng không hợp lệ");
        state.listings = parsed.listings;
      } else {
        state.listings = sampleListings;
        saveData();
      }
      const savedUsers = localStorage.getItem(USERS_KEY);
      if (savedUsers) {
        const parsedUsers = JSON.parse(savedUsers);
        if (!Array.isArray(parsedUsers)) throw new TypeError("Dữ liệu tài khoản không hợp lệ");
        state.users = parsedUsers;
      }
    } catch (error) {
      console.error("Không thể tải dữ liệu Lost & Found:", error);
      showToast("Không thể đọc dữ liệu đã lưu. Kiểm tra bộ nhớ trình duyệt.");
    }
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (session && (session.role === "admin" || state.users.some((user) => user.email === session.email))) currentUser = session;
      else if (session) sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.error("Không thể khôi phục phiên đăng nhập:", error);
      sessionStorage.removeItem(SESSION_KEY);
    }
  }

  function saveData() {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify({ listings: state.listings }));
      localStorage.setItem(USERS_KEY, JSON.stringify(state.users));
    } catch (error) {
      console.error("Không thể lưu dữ liệu Lost & Found:", error);
      showToast("Không thể lưu dữ liệu. Có thể bộ nhớ trình duyệt đã đầy.");
      return false;
    }
    return true;
  }

  function showToast(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function updateAccountUI() {
    const authButton = $("#auth-button");
    const accountButton = $("#account-button");
    const adminLink = $(".admin-nav");
    const myPostsLink = $(".my-posts-nav");
    if (!currentUser) {
      authButton.hidden = false;
      accountButton.hidden = true;
      adminLink.hidden = true;
      myPostsLink.hidden = true;
      return;
    }
    authButton.hidden = true;
    accountButton.hidden = false;
    accountButton.textContent = currentUser.name.slice(0, 1).toLocaleUpperCase("vi");
    accountButton.title = `${currentUser.name} · Nhấn để đăng xuất`;
    adminLink.hidden = currentUser.role !== "admin";
    myPostsLink.hidden = false;
  }

  function updateStats() {
    const approved = state.listings.filter((item) => item.status === "approved");
    const open = approved.filter((item) => item.state !== "found");
    const returned = approved.filter((item) => item.state === "found");
    $("#stat-open").textContent = open.length;
    $("#stat-returned").textContent = returned.length;
    $("#stat-members").textContent = new Set(approved.map((item) => item.owner)).size;
    $("#hero-total").textContent = open.length;
    const pendingCount = state.listings.filter((item) => item.status === "pending").length;
    const pendingBadge = $("#pending-count");
    pendingBadge.textContent = pendingCount > 9 ? "9+" : String(pendingCount);
    pendingBadge.hidden = pendingCount === 0;
  }

  function readStorageKey() {
    const identity = currentUser ? `user:${currentUser.email.toLocaleLowerCase("vi")}` : "guest";
    return `${READS_KEY}:${identity}`;
  }

  function reportReadStorageError(error) {
    console.error("Không thể cập nhật trạng thái đã đọc:", error);
    if (!readStorageWarningShown) {
      showToast("Không thể lưu trạng thái tin đã đọc trên thiết bị này.");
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

  function postTimestamp(item) {
    return Date.parse(item.createdAt || item.date) || 0;
  }

  function publicPostsNewestFirst() {
    return state.listings
      .filter((item) => item.status === "approved")
      .slice()
      .sort((a, b) => postTimestamp(b) - postTimestamp(a));
  }

  function unreadPosts(posts = publicPostsNewestFirst()) {
    const readState = loadReadState();
    return posts.filter((item) => {
      const isOwnPost = currentUser && item.ownerEmail === currentUser.email;
      return !isOwnPost && !Object.prototype.hasOwnProperty.call(readState, item.id);
    });
  }

  function markPostsRead(posts) {
    const readablePosts = posts.filter((item) => item.status === "approved"
      && !(currentUser && item.ownerEmail === currentUser.email));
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

  function categoryTone(category) {
    return ({
      "Đồ dùng học tập": "school",
      "Đồ cá nhân": "personal",
      "Thiết bị": "device"
    })[category] || "other";
  }

  function avatarTone(name) {
    const value = Array.from(name || "?").reduce((sum, character) => sum + character.codePointAt(0), 0);
    return value % 5;
  }

  function postTimeLabel(item) {
    const timestamp = postTimestamp(item);
    if (!timestamp) return dateLabel(item.date);
    const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} giờ trước`;
    if (hours < 48) return "Hôm qua";
    return dateLabel(item.date);
  }

  function populateLocations() {
    const places = [...new Set(state.listings.filter((item) => item.status === "approved").map((item) => item.location).filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));
    $("#place-filter").innerHTML = '<option value="all">Toàn trường</option>' + places.map((place) => `<option value="${escapeHTML(place)}">${escapeHTML(place)}</option>`).join("");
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
    $("#story-progress").innerHTML = storyPosts.map((item, index) => {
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
    if (storyPosts.length) {
      showStoryAt(0);
    } else {
      renderStoryComplete();
    }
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

  function renderListings() {
    const query = $("#search-input").value.trim().toLocaleLowerCase("vi");
    const type = $("#type-filter").value;
    const place = $("#place-filter").value;
    const category = $("#category-filter").value;
    const listings = state.listings.filter((item) => item.status === "approved")
      .filter((item) => !query || `${item.title} ${item.description} ${item.location} ${item.category} ${item.owner}`.toLocaleLowerCase("vi").includes(query))
      .filter((item) => type === "all" || item.type === type)
      .filter((item) => place === "all" || item.location === place)
      .filter((item) => category === "all" || item.category === category)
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
    renderLatestListing();
    updateStats();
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
    imageSelectionVersion += 1;
    imageProcessing = false;
    imageSelection = { existing: [], added: [] };
    $("#modal-backdrop").hidden = true;
    document.body.style.overflow = "";
    $("#modal-content").innerHTML = "";
  }

  function authModal(mode = "login") {
    currentAuthMode = mode;
    const register = mode === "register";
    openModal(`<div class="eyebrow">CỘNG ĐỒNG TRƯỜNG MÌNH</div><h2 class="modal-heading">${register ? "Tạo tài khoản mới" : "Chào mừng bạn trở lại"}</h2><p class="modal-copy">${register ? "Tạo tài khoản để đăng tin và kết nối với cộng đồng." : "Đăng nhập để quản lý tin đăng và giúp đồ thất lạc về đúng chủ."}</p><div class="auth-tabs"><button type="button" class="${register ? "" : "active"}" data-auth-mode="login">Đăng nhập</button><button type="button" class="${register ? "active" : ""}" data-auth-mode="register">Đăng ký</button></div><form id="auth-form" novalidate><div class="form-grid">${register ? '<label class="form-field full-field">Họ và tên<input name="name" required maxlength="60" autocomplete="name" placeholder="Tên của bạn"></label>' : ""}<label class="form-field full-field">Email trường học<input name="email" type="email" required maxlength="120" autocomplete="email" placeholder="ban@truong.edu.vn"></label><label class="form-field full-field">Mật khẩu<input name="password" type="password" required minlength="6" maxlength="128" autocomplete="${register ? "new-password" : "current-password"}" placeholder="Ít nhất 6 ký tự"></label></div><div class="form-error" id="form-error" role="alert"></div><button class="button button-primary" type="submit" style="width:100%;margin-top:5px">${register ? "Tạo tài khoản" : "Đăng nhập"} <span>→</span></button></form><div class="demo-callout"><b>Tài khoản admin demo:</b> ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}<br>Tài khoản và dữ liệu chỉ được lưu trên trình duyệt này; đây chưa phải hệ thống xác thực an toàn có máy chủ.</div>`);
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
      currentUser = { email, name: "Quản trị viên", role: "admin" };
    } else if (currentAuthMode === "register") {
      if (state.users.some((user) => user.email === email)) {
        error.textContent = "Email này đã có tài khoản. Hãy đăng nhập nhé.";
        return;
      }
      if (password.length < 6) {
        error.textContent = "Mật khẩu cần có ít nhất 6 ký tự.";
        return;
      }
      const user = { email, password, name, role: "student" };
      state.users.push(user);
      if (!saveData()) {
        state.users = state.users.filter((item) => item.email !== email);
        return;
      }
      currentUser = { email, name, role: "student" };
    } else {
      const user = state.users.find((item) => item.email === email && item.password === password);
      if (!user) {
        error.textContent = "Email hoặc mật khẩu chưa chính xác.";
        return;
      }
      currentUser = { email: user.email, name: user.name, role: user.role };
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
    updateAccountUI();
    closeModal();
    renderListings();
    showToast(`Xin chào ${currentUser.name}!`);
    if (currentUser.role === "admin" && location.hash === "#admin") showAdmin();
    else if (location.hash === "#my-posts") showMyPosts();
  }

  function createModal(existing = null) {
    if (!currentUser) {
      authModal("login");
      showToast("Đăng nhập để đăng tin nhé.");
      return;
    }
    if (existing && existing.ownerEmail !== currentUser.email) {
      showToast("Bạn chỉ có thể chỉnh sửa tin do mình đăng.");
      return;
    }
    imageSelection = { existing: existing ? listingImages(existing) : [], added: [] };
    imageProcessing = false;
    imageSelectionVersion += 1;
    const editing = Boolean(existing);
    openModal(`<div class="eyebrow">CHIA SẺ VỚI CỘNG ĐỒNG</div><h2 class="modal-heading">${editing ? "Chỉnh sửa tin đăng" : "Đăng tin thất lạc"}</h2><p class="modal-copy">${editing ? "Tin đã sửa sẽ cần admin duyệt lại trước khi hiển thị." : "Tin đăng sẽ được admin duyệt trước khi xuất hiện công khai."}</p><form id="listing-form" data-edit-id="${editing ? escapeHTML(existing.id) : ""}" novalidate><div class="form-grid"><label class="form-field">Loại tin<select name="type" required><option value="lost">Mình làm mất đồ</option><option value="found">Mình nhặt được đồ</option></select></label><label class="form-field">Danh mục<select name="category" required>${categories.map((category) => `<option>${escapeHTML(category)}</option>`).join("")}</select></label><label class="form-field full-field">Tên món đồ<input name="title" required maxlength="80" placeholder="Ví dụ: Bình nước màu xanh"></label><label class="form-field">Địa điểm<select name="location" required>${locations.map((place) => `<option>${escapeHTML(place)}</option>`).join("")}</select></label><label class="form-field">Ngày mất / nhặt<input name="date" type="date" max="${today()}" value="${today()}" required></label><label class="form-field full-field">Mô tả<span class="form-hint">Mô tả đặc điểm để xác nhận món đồ. Tránh đăng thông tin nhạy cảm.</span><textarea name="description" required maxlength="500" placeholder="Màu sắc, đặc điểm nhận dạng, thời gian..."></textarea></label><label class="form-field full-field">Thông tin liên hệ<input name="contact" required maxlength="120" placeholder="Email trường học hoặc nơi có thể nhận đồ"><span class="form-hint">Thông tin này hiển thị công khai trong tin đăng.</span></label><div class="form-field full-field image-upload-field"><div class="image-upload-heading"><span>Ảnh món đồ <small>(tối đa 3 ảnh)</small></span><span id="image-count">0/3 ảnh</span></div><div class="image-upload-actions"><button class="button button-outline" type="button" data-pick-image="library">Chọn từ thư viện</button><button class="button button-outline" type="button" data-pick-image="camera">Chụp bằng camera</button><input id="library-image-input" type="file" accept="image/*" multiple hidden><input id="camera-image-input" type="file" accept="image/*" capture="environment" multiple hidden></div><span class="form-hint">Mỗi ảnh tối đa 8 MB; ảnh được nén trước khi lưu trên thiết bị này.</span><div class="image-preview-grid" id="image-preview-grid"></div></div></div><div class="form-error" id="form-error" role="alert"></div><div class="modal-actions"><button class="button button-outline" type="button" data-close-modal>Hủy</button><button class="button button-primary" type="submit">${editing ? "Lưu thay đổi" : "Gửi tin chờ duyệt"} <span>→</span></button></div></form>`);
    const imageHint = $(".image-upload-field .form-hint");
    imageHint.textContent = "Bắt buộc đính kèm ít nhất 1 ảnh chụp hoặc chọn từ thư viện. Tối đa 3 ảnh, mỗi ảnh không quá 8 MB.";
    if (existing) {
      const form = $("#listing-form");
      form.elements.namedItem("type").value = existing.type;
      form.elements.namedItem("category").value = existing.category;
      form.elements.namedItem("title").value = existing.title;
      form.elements.namedItem("location").value = existing.location;
      form.elements.namedItem("date").value = existing.date;
      form.elements.namedItem("description").value = existing.description;
      form.elements.namedItem("contact").value = existing.contact;
    }
    renderImagePreviews();
  }

  function renderImagePreviews() {
    const previewGrid = $("#image-preview-grid");
    if (!previewGrid) return;
    const images = [
      ...imageSelection.existing.map((src, index) => ({ src, type: "existing", index })),
      ...imageSelection.added.map((src, index) => ({ src, type: "added", index }))
    ];
    previewGrid.innerHTML = images.map((image, index) => `<div class="image-preview-item"><img src="${escapeHTML(image.src)}" alt="Ảnh món đồ ${index + 1}"><button type="button" data-remove-image="${image.type}" data-image-index="${image.index}" aria-label="Xóa ảnh ${index + 1}">×</button></div>`).join("");
    const imageCount = $("#image-count");
    if (imageCount) imageCount.textContent = `${images.length}/${MAX_LISTING_IMAGES} ảnh`;
    const full = images.length >= MAX_LISTING_IMAGES || imageProcessing;
    document.querySelectorAll("[data-pick-image]").forEach((button) => {
      button.disabled = full;
    });
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("Vui lòng chọn tệp ảnh hợp lệ."));
        return;
      }
      if (file.size > MAX_IMAGE_FILE_SIZE) {
        reject(new Error("Ảnh cần nhỏ hơn 8 MB."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh."));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error("Tệp ảnh không đọc được."));
        image.onload = () => {
          const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d");
          if (!context) {
            reject(new Error("Trình duyệt không hỗ trợ xử lý ảnh."));
            return;
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL("image/jpeg", 0.72);
          if (compressed.length > MAX_IMAGE_DATA_SIZE) {
            reject(new Error("Ảnh sau khi nén vẫn quá lớn. Hãy chọn ảnh khác nhỏ hơn."));
            return;
          }
          resolve(compressed);
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  async function addSelectedImages(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    if (imageProcessing) {
      showToast("Đang xử lý ảnh, vui lòng đợi một chút.");
      return;
    }
    if (imageSelection.existing.length + imageSelection.added.length + files.length > MAX_LISTING_IMAGES) {
      $("#form-error").textContent = `Mỗi tin chỉ được đính kèm tối đa ${MAX_LISTING_IMAGES} ảnh.`;
      return;
    }
    const selectionVersion = imageSelectionVersion;
    imageProcessing = true;
    renderImagePreviews();
    $("#form-error").textContent = "";
    try {
      const compressedImages = await Promise.all(files.map(compressImage));
      if (selectionVersion !== imageSelectionVersion || !$("#listing-form")) return;
      const totalSize = [...imageSelection.existing, ...imageSelection.added, ...compressedImages]
        .reduce((sum, image) => sum + image.length, 0);
      if (totalSize > MAX_LISTING_IMAGE_DATA_SIZE) {
        throw new Error("Tổng dung lượng ảnh quá lớn. Hãy chọn ảnh nhỏ hơn.");
      }
      imageSelection.added.push(...compressedImages);
      renderImagePreviews();
    } catch (error) {
      if (selectionVersion !== imageSelectionVersion || !$("#listing-form")) return;
      console.error("Không thể xử lý ảnh tin đăng:", error);
      $("#form-error").textContent = error.message || "Không thể xử lý ảnh.";
    } finally {
      if (selectionVersion === imageSelectionVersion) {
        imageProcessing = false;
        renderImagePreviews();
      }
    }
  }

  function handleListingSubmit(event) {
    event.preventDefault();
    const form = $("#listing-form");
    if (!form.reportValidity()) return;
    if (imageProcessing) {
      $("#form-error").textContent = "Vui lòng đợi ảnh xử lý xong rồi gửi tin.";
      return;
    }
    if (imageSelection.existing.length + imageSelection.added.length === 0) {
      $("#form-error").textContent = "Vui lòng đính kèm ít nhất 1 ảnh bằng cách chụp hoặc chọn từ thư viện.";
      $(".image-upload-field").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const formData = new FormData(form);
    const editId = form.dataset.editId;
    const existingIndex = editId ? state.listings.findIndex((listing) => listing.id === editId && listing.ownerEmail === currentUser.email) : -1;
    if (editId && existingIndex < 0) {
      $("#form-error").textContent = "Không tìm thấy tin đăng của bạn để chỉnh sửa.";
      return;
    }
    const previous = existingIndex >= 0 ? state.listings[existingIndex] : null;
    const images = [...imageSelection.existing, ...imageSelection.added];
    const item = {
      ...(previous || {}),
      id: previous ? previous.id : makeId(),
      type: String(formData.get("type")),
      title: String(formData.get("title")).trim(),
      category: String(formData.get("category")),
      location: String(formData.get("location")),
      date: String(formData.get("date")),
      description: String(formData.get("description")).trim(),
      contact: String(formData.get("contact")).trim(),
      owner: currentUser.name,
      ownerEmail: currentUser.email,
      emoji: formData.get("type") === "lost" ? "🔎" : "📦",
      images,
      image: images[0] || "",
      status: "pending",
      createdAt: previous ? previous.createdAt : new Date().toISOString(),
      updatedAt: previous ? new Date().toISOString() : undefined
    };
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    if (previous) state.listings[existingIndex] = item;
    else state.listings.unshift(item);
    if (!saveData()) {
      if (previous) state.listings[existingIndex] = previous;
      else state.listings = state.listings.filter((listing) => listing.id !== item.id);
      $("#form-error").textContent = "Không thể lưu tin. Hãy giảm dung lượng ảnh rồi thử lại.";
      submit.disabled = false;
      return;
    }
    closeModal();
    renderListings();
    if (location.hash === "#my-posts" || previous) {
      location.hash = "#my-posts";
      showMyPosts();
    }
    showToast(previous ? "Đã gửi thay đổi để admin duyệt." : "Đã gửi tin! Tin sẽ xuất hiện sau khi admin duyệt.");
  }

  function showDetail(id) {
    const item = state.listings.find((listing) => listing.id === id && listing.status === "approved");
    if (!item) {
      showHome();
      showToast("Không tìm thấy tin đăng này.");
      return;
    }
    markPostsRead([item]);
    const images = listingImages(item).slice(0, MAX_LISTING_IMAGES);
    const image = images.length
      ? `<div class="detail-gallery">${images.map((src, index) => `<img src="${escapeHTML(src)}" alt="${escapeHTML(item.title)} — ảnh ${index + 1}">`).join("")}</div>`
      : `<div class="detail-image"><div class="card-placeholder">${escapeHTML(item.emoji || "📦")}</div></div>`;
    const canMarkFound = currentUser && currentUser.email === item.ownerEmail && item.state !== "found";
    const canEdit = currentUser && currentUser.email === item.ownerEmail;
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.contact);
    const contactAction = isEmail ? `<a class="button button-primary" href="mailto:${encodeURIComponent(item.contact)}">Gửi email <span>→</span></a>` : `<button class="button button-primary" type="button" data-copy-contact="${escapeHTML(item.contact)}">Sao chép <span>→</span></button>`;
    [".hero", ".quick-stats", ".feed-section", ".kindness-banner"].forEach((selector) => $(selector).classList.add("page-hidden"));
    const detailPage = $("#detail-page");
    detailPage.hidden = false;
    $("#my-posts-view").hidden = true;
    detailPage.innerHTML = `<a class="detail-back" href="#home">← Quay lại bảng tin</a><article class="detail-page-card">${image}<div class="detail-page-content"><div class="detail-meta"><span class="listing-badge ${item.state === "found" ? "done" : item.type === "lost" ? "lost" : ""}" style="position:static">${item.state === "found" ? "ĐÃ TÌM THẤY" : item.type === "lost" ? "ĐANG TÌM ĐỒ MẤT" : "ĐÃ NHẶT ĐƯỢC"}</span><span>${escapeHTML(item.category)}</span></div><h1 class="detail-title">${escapeHTML(item.title)}</h1><p class="detail-description">${escapeHTML(item.description)}</p><div class="detail-info"><div><span>ĐỊA ĐIỂM</span><strong>⌖ ${escapeHTML(item.location)}</strong></div><div><span>NGÀY ĐĂNG</span><strong>${dateLabel(item.date)}</strong></div><div><span>NGƯỜI ĐĂNG</span><strong>${escapeHTML(item.owner)}</strong></div><div><span>TRẠNG THÁI</span><strong>${item.state === "found" ? "Đã tìm thấy" : "Đang hoạt động"}</strong></div></div><div class="contact-box"><div><small>LIÊN HỆ NGƯỜI ĐĂNG / NƠI GIỮ ĐỒ</small><strong>${escapeHTML(item.contact)}</strong></div>${contactAction}</div>${canEdit || canMarkFound ? `<div class="modal-actions">${canEdit ? `<button class="button button-outline" type="button" data-edit-listing="${escapeHTML(item.id)}">✎ Sửa tin</button>` : ""}${canMarkFound ? `<button class="button button-outline" type="button" data-mark-found="${escapeHTML(item.id)}">✓ Đánh dấu đã tìm thấy</button>` : ""}</div>` : ""}</div></article>`;
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.page === "home"));
    document.title = `${item.title} — Lostedu`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showMyPosts() {
    if (!currentUser) {
      authModal("login");
      showToast("Đăng nhập bằng tài khoản người dùng để xem tin của bạn.");
      return;
    }
    [".hero", ".quick-stats", ".feed-section", ".kindness-banner"].forEach((selector) => $(selector).classList.add("page-hidden"));
    $("#detail-page").hidden = true;
    const view = $("#my-posts-view");
    view.hidden = false;
    const items = state.listings.filter((item) => item.ownerEmail === currentUser.email)
      .sort((a, b) => (b.updatedAt || b.createdAt || "").localeCompare(a.updatedAt || a.createdAt || ""));
    view.innerHTML = `<a class="detail-back" href="#home">← Quay lại bảng tin</a><div class="eyebrow">KHÔNG GIAN CỦA BẠN</div><h1>Tin đăng của tôi</h1><p>Quản lý và chỉnh sửa các tin bạn đã đăng.</p><div class="my-posts-list">${items.length ? items.map((item) => {
      const images = listingImages(item);
      const thumb = images.length ? `<img src="${escapeHTML(images[0])}" alt="">` : `<span>${escapeHTML(item.emoji || "📦")}</span>`;
      const status = item.status === "pending" ? "ĐANG CHỜ DUYỆT" : item.state === "found" ? "ĐÃ TÌM THẤY" : "ĐANG HIỂN THỊ";
      return `<article class="my-post-row"><div class="my-post-thumb">${thumb}</div><div class="my-post-copy"><div class="my-post-meta">${status} · ${dateLabel(item.date)}</div><h2>${escapeHTML(item.title)}</h2><p>${escapeHTML(item.location)} · ${images.length} ảnh</p></div><div class="my-post-actions">${item.status === "approved" ? `<a class="button button-outline" href="#detail/${encodeURIComponent(item.id)}">Xem tin</a>` : ""}<button class="button button-primary" type="button" data-edit-listing="${escapeHTML(item.id)}">Sửa tin</button></div></article>`;
    }).join("") : '<div class="admin-empty">Bạn chưa đăng tin nào.</div>'}</div>`;
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.page === "my-posts"));
    document.title = "Tin của tôi — Lostedu";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showAdmin() {
    if (!currentUser || currentUser.role !== "admin") {
      authModal("login");
      showToast("Đăng nhập bằng tài khoản admin để duyệt tin.");
      return;
    }
    const pending = state.listings.filter((item) => item.status === "pending")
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

  function showHome() {
    [".hero", ".quick-stats", ".feed-section", ".kindness-banner"].forEach((selector) => $(selector).classList.remove("page-hidden"));
    $("#detail-page").hidden = true;
    $("#my-posts-view").hidden = true;
    const admin = $("#admin-view");
    if (admin) admin.classList.add("page-hidden");
    document.querySelectorAll(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.page === "home"));
    document.title = "Lostedu - Tìm đồ thất lạc";
    renderListings();
  }

  function handleApprove(id, approved) {
    const index = state.listings.findIndex((item) => item.id === id && item.status === "pending");
    if (index < 0) return;
    const item = state.listings[index];
    if (approved) item.status = "approved";
    else state.listings.splice(index, 1);
    if (!saveData()) {
      if (approved) item.status = "pending";
      else state.listings.splice(index, 0, item);
      return;
    }
    renderListings();
    showAdmin();
    showToast(approved ? "Tin đã được duyệt và hiển thị trên bảng tin." : "Tin đã bị từ chối.");
  }

  function route() {
    if (location.hash === "#admin") showAdmin();
    else if (location.hash === "#my-posts") showMyPosts();
    else if (location.hash.startsWith("#detail/")) {
      let id;
      try {
        id = decodeURIComponent(location.hash.slice("#detail/".length));
      } catch (error) {
        console.error("Đường dẫn tin đăng không hợp lệ:", error);
        showHome();
        showToast("Đường dẫn tin đăng không hợp lệ.");
        return;
      }
      showDetail(id);
    } else showHome();
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("button, a");
    if (!target) return;
    if (target.id === "latest-post-card") openStoryViewer();
    if (target.hasAttribute("data-story-close")) closeStoryViewer();
    if (target.hasAttribute("data-story-skip")) skipStoryQueue();
    if (target.hasAttribute("data-story-previous")) showStoryAt(storyIndex - 1, -1);
    if (target.hasAttribute("data-story-next")) showStoryAt(storyIndex + 1, 1);
    if (target.hasAttribute("data-story-explore")) {
      closeStoryViewer(false);
      location.hash = "#feed";
      return;
    }
    if (target.hasAttribute("data-story-detail")) {
      const id = target.dataset.storyDetail;
      closeStoryViewer(false);
      location.hash = `#detail/${encodeURIComponent(id)}`;
      return;
    }
    if (target.id === "auth-button") authModal("login");
    if (target.id === "account-button") {
      if (confirm("Bạn muốn đăng xuất khỏi tài khoản này?")) {
        currentUser = null;
        sessionStorage.removeItem(SESSION_KEY);
        updateAccountUI();
        showHome();
        showToast("Bạn đã đăng xuất.");
      }
    }
    if (["create-button", "hero-create", "feed-create", "guide-create"].includes(target.id)) createModal();
    if (target.id === "modal-close" || target.hasAttribute("data-close-modal")) closeModal();
    if (target.hasAttribute("data-auth-mode")) authModal(target.dataset.authMode);
    if (target.hasAttribute("data-pick-image")) {
      const input = target.dataset.pickImage === "camera" ? $("#camera-image-input") : $("#library-image-input");
      if (input) input.click();
    }
    if (target.hasAttribute("data-remove-image")) {
      const collection = target.dataset.removeImage === "existing" ? imageSelection.existing : imageSelection.added;
      collection.splice(Number(target.dataset.imageIndex), 1);
      $("#form-error").textContent = "";
      renderImagePreviews();
    }
    if (target.hasAttribute("data-edit-listing")) {
      const item = state.listings.find((listing) => listing.id === target.dataset.editListing);
      if (item) createModal(item);
    }
    if (target.hasAttribute("data-mark-found")) {
      const item = state.listings.find((listing) => listing.id === target.dataset.markFound);
      if (item && currentUser && item.ownerEmail === currentUser.email) {
        item.state = "found";
        if (saveData()) {
          renderListings();
          showDetail(item.id);
          showToast("Tuyệt vời! Tin đã được đánh dấu tìm thấy.");
        }
      }
    }
    if (target.hasAttribute("data-copy-contact")) {
      const value = target.dataset.copyContact;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(() => showToast("Đã sao chép thông tin liên hệ.")).catch((error) => {
          console.error("Không thể sao chép thông tin liên hệ:", error);
          showToast(`Thông tin liên hệ: ${value}`);
        });
      } else showToast(`Thông tin liên hệ: ${value}`);
    }
    if (target.hasAttribute("data-approve")) handleApprove(target.dataset.approve, true);
    if (target.hasAttribute("data-reject")) {
      if (confirm("Từ chối và xóa tin đăng này?")) handleApprove(target.dataset.reject, false);
    }
    if (target.hasAttribute("data-page")) {
      if (target.dataset.page === "admin") showAdmin();
      else if (target.dataset.page === "my-posts") showMyPosts();
      else showHome();
    }
    if (target.id === "clear-filters" || target.id === "empty-clear") {
      $("#search-input").value = "";
      $("#type-filter").value = "all";
      $("#place-filter").value = "all";
      $("#category-filter").value = "all";
      renderListings();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (!$("#story-viewer").hidden) {
      if (event.key === "Escape") closeStoryViewer();
      else if (event.key === "ArrowRight") {
        event.preventDefault();
        showStoryAt(storyIndex + 1, 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        showStoryAt(storyIndex - 1, -1);
      }
      return;
    }
    if (event.key === "Escape" && !$("#modal-backdrop").hidden) closeModal();
  });

  document.addEventListener("submit", (event) => {
    if (event.target.id === "auth-form") handleAuth(event);
    if (event.target.id === "listing-form") handleListingSubmit(event);
  });

  document.addEventListener("change", (event) => {
    if (event.target.matches("#type-filter, #place-filter, #category-filter")) renderListings();
    if (event.target.matches("#library-image-input, #camera-image-input")) {
      const files = Array.from(event.target.files || []);
      event.target.value = "";
      addSelectedImages(files);
    }
  });
  $("#search-input").addEventListener("input", renderListings);
  $("#story-stage").addEventListener("click", moveStoryFromStage);
  $("#story-stage").addEventListener("pointerdown", startStoryGesture);
  $("#story-stage").addEventListener("pointermove", trackStoryGesture);
  $("#story-stage").addEventListener("pointerup", endStoryGesture);
  $("#story-stage").addEventListener("pointercancel", endStoryGesture);
  $("#modal-backdrop").addEventListener("click", (event) => {
    if (event.target === $("#modal-backdrop")) closeModal();
  });
  window.addEventListener("hashchange", route);

  loadData();
  updateAccountUI();
  populateLocations();
  renderListings();
  route();
})();
