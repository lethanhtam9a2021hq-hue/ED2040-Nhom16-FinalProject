(() => {
  "use strict";

  const MAX_LISTING_IMAGES = 3;
  const MAX_IMAGE_FILE_SIZE = 8 * 1024 * 1024;
  const MAX_IMAGE_DATA_SIZE = 700000;
  const MAX_LISTING_IMAGE_DATA_SIZE = 1800000;
  const locations = ["Thư viện", "Sân trường", "Căn tin", "Phòng học", "Nhà xe", "Hành lang"];
  const categories = [
    { id: "student-card", label: "Thẻ SV/CCCD" },
    { id: "wallet-money", label: "Ví/Tiền" },
    { id: "electronics", label: "Điện thoại/Thiết bị" },
    { id: "keys", label: "Chìa khóa" },
    { id: "books-supplies", label: "Sách vở/Dụng cụ" },
    { id: "bags", label: "Balo/Túi" },
    { id: "clothing-accessories", label: "Quần áo/Phụ kiện" },
    { id: "other", label: "Khác" }
  ];
  const $ = (selector, root = document) => root.querySelector(selector);
  const scrollToSection = (selector) => {
    const target = $(selector);
    if (!target) return;
    if (target.matches(".topbar")) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const headerHeight = $(".topbar")?.getBoundingClientRect().height || 0;
    const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top - headerHeight - 8);
    window.scrollTo({ top, behavior: "smooth" });
  };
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
  const makeId = () => crypto.randomUUID();
  const listingImages = (item) => {
    const images = Array.isArray(item.images) ? item.images : item.image ? [item.image] : [];
    return images.filter((image) => typeof image === "string" && /^https?:\/\//i.test(image));
  };
  const normalizeCategoryText = (value) => String(value || "")
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
  const inferCategoryId = (item) => {
    const inferFromText = (value) => {
      const text = normalizeCategoryText(value);
      const words = text.split(/[^a-z0-9]+/);
      const has = (terms) => terms.some((term) => term.includes(" ") ? text.includes(term) : words.includes(term));
      if (has(["the sinh vien", "the sv", "cccd", "can cuoc", "chung minh nhan dan"])) return "student-card";
      if (has(["vi", "tien", "wallet"])) return "wallet-money";
      if (has(["dien thoai", "tai nghe", "laptop", "may tinh", "tablet", "sac du phong", "thiet bi", "headphone"])) return "electronics";
      if (has(["chia khoa", "chum khoa"])) return "keys";
      if (has(["balo", "ba lo", "tui xach", "cap sach", "backpack"])) return "bags";
      if (has(["quan ao", "phu kien", "mu", "non", "khan", "giay", "dep"])) return "clothing-accessories";
      if (has(["sach", "so tay", "but", "vo", "dung cu hoc tap", "book", "notebook"])) return "books-supplies";
      return "";
    };
    const fromTitle = inferFromText(item.title);
    if (fromTitle) return fromTitle;
    const fromDetails = inferFromText(item.description);
    if (fromDetails) return fromDetails;
    if (item.category === "Đồ dùng học tập") return "books-supplies";
    if (item.category === "Thiết bị") return "electronics";
    return "other";
  };
  const migrateListingCategory = (item) => {
    const category = categories.find((option) => option.id === item.categoryId)
      || categories.find((option) => option.label === item.category)
      || categories.find((option) => option.id === inferCategoryId(item));
    const changed = item.categoryId !== category.id || item.category !== category.label;
    item.categoryId = category.id;
    item.category = category.label;
    return changed;
  };
  const categoryTone = (categoryId) => ({
    "student-card": "school",
    "wallet-money": "personal",
    electronics: "device",
    keys: "personal",
    "books-supplies": "school",
    bags: "personal",
    "clothing-accessories": "personal",
    "Đồ dùng học tập": "school",
    "Đồ cá nhân": "personal",
    "Thiết bị": "device"
  })[categoryId] || "other";
  const avatarTone = (name) => {
    const value = Array.from(name || "?").reduce((sum, character) => sum + character.codePointAt(0), 0);
    return value % 5;
  };
  const postTimestamp = (item) => Date.parse(item.createdAt || item.date) || 0;
  const postTimeLabel = (item) => {
    const timestamp = postTimestamp(item);
    if (!timestamp) return dateLabel(item.date);
    const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
    if (minutes < 1) return "Vừa xong";
    if (minutes < 60) return `${minutes} phút trước`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} giờ trước`;
    if (hours < 48) return "Hôm qua";
    return dateLabel(item.date);
  };

  const config = window.LOSTEDU_SUPABASE_CONFIG || {};
  const isPlaceholder = (value) => typeof value !== "string" || !value.trim() || value.includes("YOUR_");
  const supabaseClient = window.supabase && !isPlaceholder(config.url) && !isPlaceholder(config.anonKey)
    ? window.supabase.createClient(config.url, config.anonKey)
    : null;
  const app = {
    constants: {
      MAX_LISTING_IMAGES, MAX_IMAGE_FILE_SIZE, MAX_IMAGE_DATA_SIZE, MAX_LISTING_IMAGE_DATA_SIZE,
      locations, categories
    },
    helpers: {
      $, scrollToSection, escapeHTML, today, dateLabel, makeId, listingImages,
      categoryTone, migrateListingCategory, avatarTone, postTimestamp, postTimeLabel,
      isPublicListing: (item) => item.status === "approved" || item.status === "resolved"
    },
    state: { listings: [], notifications: [] },
    currentUser: null,
    features: {},
    supabase: supabaseClient
  };

  let toastTimer;

  app.showToast = (message) => {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  };

  app.requireSupabase = () => {
    if (!window.supabase) throw new Error("Không tải được thư viện Supabase. Kiểm tra kết nối mạng rồi tải lại trang.");
    if (!supabaseClient) throw new Error("Chưa cấu hình Supabase. Hãy điền Project URL và anon key trong supabase-config.js.");
    return supabaseClient;
  };

  app.listingFromRow = (row) => {
    const status = row.status === "approved" && row.item_state === "found" ? "resolved" : row.status;
    const item = {
      id: row.id,
      type: row.type,
      title: row.title,
      categoryId: row.category_id,
      category: row.category,
      location: row.location,
      date: row.lost_date,
      description: row.description,
      contact: row.contact,
      owner: row.owner_name,
      ownerEmail: app.currentUser && row.owner_id === app.currentUser.id ? app.currentUser.email : "",
      ownerId: row.owner_id,
      emoji: row.emoji,
      images: Array.isArray(row.images) ? row.images : [],
      image: Array.isArray(row.images) ? row.images[0] || "" : "",
      status,
      state: status === "resolved" || row.item_state === "found" ? "found" : "active",
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
    migrateListingCategory(item);
    return item;
  };

  app.loadData = async () => {
    const client = app.requireSupabase();
    const { data, error } = await client.from("listings").select("*").order("created_at", { ascending: false });
    if (error) throw new Error(`Không thể tải bảng tin: ${error.message}`);
    app.state.listings = await app.features.images.signListingImages(data.map(app.listingFromRow));
    return app.state.listings;
  };

  app.saveListing = async (item) => {
    const client = app.requireSupabase();
    if (!app.currentUser) throw new Error("Bạn cần đăng nhập trước khi lưu tin.");
    const existing = app.state.listings.some((listing) => listing.id === item.id);
    const row = {
      type: item.type,
      title: item.title,
      category_id: item.categoryId,
      category: item.category,
      location: item.location,
      lost_date: item.date,
      description: item.description,
      contact: item.contact,
      owner_name: item.owner,
      emoji: item.emoji,
      images: app.features.images.toStoredImageUrls(item.images),
      status: item.status,
      item_state: item.state || "active",
      owner_id: app.currentUser.id
    };
    const request = existing
      ? client.from("listings").update(row).eq("id", item.id)
      : client.from("listings").insert({ ...row, id: item.id });
    const { data, error } = await request.select("*").single();
    if (error) throw new Error(`Không thể lưu tin lên Supabase: ${error.message}`);
    const [saved] = await app.features.images.signListingImages([app.listingFromRow(data)]);
    const index = app.state.listings.findIndex((listing) => listing.id === saved.id);
    if (index < 0) app.state.listings.unshift(saved);
    else app.state.listings[index] = saved;
    return saved;
  };

  app.updateListingState = async (id, state) => {
    const client = app.requireSupabase();
    const status = state === "found" ? "resolved" : "approved";
    const { data, error } = await client.from("listings")
      .update({ status, item_state: state })
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw new Error(`Không thể cập nhật trạng thái tin: ${error.message}`);
    const [updated] = await app.features.images.signListingImages([app.listingFromRow(data)]);
    const index = app.state.listings.findIndex((item) => item.id === id);
    if (index >= 0) app.state.listings[index] = updated;
    return updated;
  };

  app.updateListingStatus = async (id, status) => {
    const client = app.requireSupabase();
    const itemState = status === "resolved" ? "found" : status === "approved" ? "active" : undefined;
    const updates = itemState ? { status, item_state: itemState } : { status };
    const { data, error } = await client.from("listings").update(updates).eq("id", id).select("*").single();
    if (error) throw new Error(`Không thể duyệt tin: ${error.message}`);
    const [updated] = await app.features.images.signListingImages([app.listingFromRow(data)]);
    const index = app.state.listings.findIndex((item) => item.id === id);
    if (index >= 0) app.state.listings[index] = updated;
    return updated;
  };

  app.deleteListing = async (id) => {
    const client = app.requireSupabase();
    const { error } = await client.from("listings").delete().eq("id", id);
    if (error) throw new Error(`Không thể xóa tin: ${error.message}`);
    app.state.listings = app.state.listings.filter((item) => item.id !== id);
  };

  app.loadReadIds = async () => {
    const client = app.requireSupabase();
    if (!app.currentUser) return [];
    const { data, error } = await client.from("listing_reads").select("listing_id").eq("user_id", app.currentUser.id);
    if (error) throw new Error(`Không thể tải trạng thái tin đã đọc: ${error.message}`);
    return data.map((row) => row.listing_id);
  };

  app.saveReadIds = async (ids) => {
    if (!app.currentUser || !ids.length) return;
    const client = app.requireSupabase();
    const rows = ids.map((listingId) => ({ user_id: app.currentUser.id, listing_id: listingId }));
    const { error } = await client.from("listing_reads").upsert(rows, {
      onConflict: "user_id,listing_id",
      ignoreDuplicates: true
    });
    if (error) throw new Error(`Không thể đồng bộ tin đã đọc: ${error.message}`);
  };

  app.loadUnreadNotifications = async () => {
    if (!app.currentUser) return [];
    const client = app.requireSupabase();
    const { data, error } = await client.from("notifications")
      .select("id,title,message,created_at")
      .is("read_at", null)
      .order("created_at", { ascending: false })
      .limit(10);
    if (error) throw new Error(`Không thể tải thông báo: ${error.message}`);
    app.state.notifications = data;
    return data;
  };

  app.markNotificationsRead = async (ids) => {
    if (!app.currentUser || !ids.length) return;
    const client = app.requireSupabase();
    const { error } = await client.from("notifications").update({ read_at: new Date().toISOString() }).in("id", ids);
    if (error) throw new Error(`Không thể cập nhật trạng thái thông báo: ${error.message}`);
  };

  app.showUnreadNotifications = async () => {
    const notifications = await app.loadUnreadNotifications();
    if (!notifications.length) return;
    const newest = notifications[0];
    const remaining = notifications.length - 1;
    app.showToast(`${remaining ? `${remaining + 1} thông báo chưa đọc. ` : ""}${newest.title}: ${newest.message}`);
    await app.markNotificationsRead([newest.id]);
    app.state.notifications = notifications.slice(1);
  };

  let liveChannel = null;
  app.stopRealtime = async () => {
    if (!liveChannel || !supabaseClient) return;
    await supabaseClient.removeChannel(liveChannel);
    liveChannel = null;
  };

  app.subscribeRealtime = async () => {
    const client = app.requireSupabase();
    await app.stopRealtime();
    liveChannel = client.channel(`lostedu-live-${app.currentUser ? app.currentUser.id : "public"}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "listings" }, async () => {
        try {
          await app.loadData();
          app.features.posts.populateLocations();
          app.features.posts.renderListings();
          if (location.hash === "#admin") app.features.admin.showAdmin();
          else if (location.hash === "#my-posts") app.features.posts.showMyPosts();
          else if (location.hash.startsWith("#detail/")) app.features.posts.route();
        } catch (error) {
          app.reportRemoteError(error);
        }
      });
    if (app.currentUser) {
      liveChannel
        .on("postgres_changes", {
          event: "INSERT",
          schema: "public",
          table: "listing_reads",
          filter: `user_id=eq.${app.currentUser.id}`
        }, (payload) => app.features.stories.applyRemoteRead(payload.new.listing_id))
        .on("postgres_changes", {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${app.currentUser.id}`
        }, async (payload) => {
          app.showToast(`${payload.new.title}: ${payload.new.message}`);
          try {
            await app.markNotificationsRead([payload.new.id]);
          } catch (error) {
            app.reportRemoteError(error);
          }
        });
    }
    liveChannel.subscribe((status, error) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        app.reportRemoteError(error || new Error(`Kết nối cập nhật trực tiếp bị gián đoạn (${status}).`));
      }
    });
  };

  app.reportRemoteError = (error) => {
    console.error("Lỗi đồng bộ Lostedu:", error);
    app.showToast(error.message || "Không thể đồng bộ dữ liệu với Supabase.");
  };

  app.updateStats = () => {
    const published = app.state.listings.filter(app.helpers.isPublicListing);
    const open = published.filter((item) => item.status === "approved");
    const returned = published.filter((item) => item.status === "resolved");
    $("#stat-open").textContent = open.length;
    $("#stat-returned").textContent = returned.length;
    $("#stat-members").textContent = new Set(published.map((item) => item.owner)).size;
    $("#hero-total").textContent = open.length;
    const pendingCount = app.state.listings.filter((item) => item.status === "pending").length;
    const pendingBadge = $("#pending-count");
    pendingBadge.textContent = pendingCount > 9 ? "9+" : String(pendingCount);
    pendingBadge.hidden = pendingCount === 0;
  };

  window.Lostedu = app;
})();
