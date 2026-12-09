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
  const sampleListings = [
    { id: "sample-1", type: "lost", title: "Ví vải màu xanh lá", categoryId: "wallet-money", category: "Ví/Tiền", location: "Thư viện", date: "2026-11-25", description: "Mình làm rơi ví vải xanh lá, bên trong có thẻ xe buýt và một tấm ảnh nhỏ. Có thể rơi ở khu bàn đọc tầng 2. Nếu bạn nhặt được, nhắn mình với nhé!", contact: "linh.nguyen@sv.truong.edu.vn", owner: "Linh Nguyễn", emoji: "👛", image: "", status: "approved", createdAt: "2026-11-25T09:30:00.000Z" },
    { id: "sample-2", type: "found", title: "Bình nước giữ nhiệt", categoryId: "other", category: "Khác", location: "Sân trường", date: "2026-11-25", description: "Nhặt được bình nước màu kem gần ghế đá dưới cây phượng sau giờ thể dục. Mình đang giữ ở phòng Đoàn, bạn nào mất hãy mô tả thêm đặc điểm để nhận lại nha.", contact: "doantruong@truong.edu.vn", owner: "Minh Anh", emoji: "🧴", image: "", status: "approved", createdAt: "2026-11-25T08:15:00.000Z" },
    { id: "sample-3", type: "lost", title: "Tai nghe không dây màu trắng", categoryId: "electronics", category: "Điện thoại/Thiết bị", location: "Căn tin", date: "2026-11-24", description: "Mình để quên hộp tai nghe màu trắng ở căn tin vào giờ trưa. Hộp có dán một sticker hình quả dâu ở mặt sau. Ai thấy cho mình xin tin nhé.", contact: "thao.pham@sv.truong.edu.vn", owner: "Thảo Phạm", emoji: "🎧", image: "", status: "approved", createdAt: "2026-11-24T11:40:00.000Z" },
    { id: "sample-4", type: "found", title: "Thẻ sinh viên", categoryId: "student-card", category: "Thẻ SV/CCCD", location: "Nhà xe", date: "2026-11-24", description: "Nhặt được một thẻ sinh viên ở khu nhà xe B. Mình đã gửi bảo vệ nhà xe. Bạn nào bị mất có thể liên hệ và mô tả đúng thông tin trên thẻ để nhận lại.", contact: "Bảo vệ nhà xe B", owner: "Bảo vệ nhà xe", emoji: "💳", image: "", status: "approved", createdAt: "2026-11-24T07:20:00.000Z" },
    { id: "sample-5", type: "lost", title: "Sổ tay bìa nâu", categoryId: "books-supplies", category: "Sách vở/Dụng cụ", location: "Phòng học", date: "2026-11-23", description: "Sổ tay bìa da màu nâu, có ghi tên Mai ở trang đầu. Mình có thể đã để quên ở phòng học A203. Ai nhặt được cho mình xin lại, cảm ơn nhiều!", contact: "mai.vo@sv.truong.edu.vn", owner: "Mai Võ", emoji: "📔", image: "", status: "approved", createdAt: "2026-11-23T14:10:00.000Z" },
    { id: "sample-6", type: "found", title: "Ô gấp màu vàng", categoryId: "other", category: "Khác", location: "Hành lang", date: "2026-11-23", description: "Mình nhặt được một chiếc ô gấp màu vàng ở hành lang khu A sau cơn mưa. Hiện đang để ở quầy trực văn phòng khoa.", contact: "vanphongkhoa@truong.edu.vn", owner: "Văn phòng khoa", emoji: "☂️", image: "", status: "approved", createdAt: "2026-11-23T10:05:00.000Z" },
    { id: "sample-7", type: "found", title: "Chùm chìa khóa nhỏ", categoryId: "keys", category: "Chìa khóa", location: "Thư viện", date: "2026-11-26", description: "Chùm chìa khóa có móc khóa hình ngôi sao, nhặt gần quầy mượn sách. Nhắn mình để xác nhận nhé.", contact: "thu.tran@sv.truong.edu.vn", owner: "Thu Trần", emoji: "🔑", image: "", status: "approved", createdAt: "2026-11-26T03:24:00.000Z" }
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
  const makeId = () => `post-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const listingImages = (item) => {
    const images = Array.isArray(item.images) ? item.images : item.image ? [item.image] : [];
    return images.filter((image) => typeof image === "string" && image.startsWith("data:image/"));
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

  const app = {
    constants: {
      DATA_KEY, USERS_KEY, SESSION_KEY, READS_KEY, ADMIN_EMAIL, ADMIN_PASSWORD,
      MAX_LISTING_IMAGES, MAX_IMAGE_FILE_SIZE, MAX_IMAGE_DATA_SIZE, MAX_LISTING_IMAGE_DATA_SIZE,
      locations, categories, sampleListings
    },
    helpers: { $, scrollToSection, escapeHTML, today, dateLabel, makeId, listingImages, categoryTone, migrateListingCategory, avatarTone, postTimestamp, postTimeLabel },
    state: { listings: sampleListings, users: [] },
    currentUser: null,
    features: {}
  };

  let toastTimer;

  app.showToast = (message) => {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  };

  app.loadData = () => {
    let needsSave = false;
    try {
      const saved = localStorage.getItem(DATA_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (!parsed || !Array.isArray(parsed.listings)) throw new TypeError("Dữ liệu tin đăng không hợp lệ");
        app.state.listings = parsed.listings;
      } else {
        app.state.listings = sampleListings;
        needsSave = true;
      }
      app.state.listings.forEach((item) => {
        if (migrateListingCategory(item)) needsSave = true;
      });
      const savedUsers = localStorage.getItem(USERS_KEY);
      if (savedUsers) {
        const parsedUsers = JSON.parse(savedUsers);
        if (!Array.isArray(parsedUsers)) throw new TypeError("Dữ liệu tài khoản không hợp lệ");
        app.state.users = parsedUsers;
      }
      if (needsSave) app.saveData();
    } catch (error) {
      console.error("Không thể tải dữ liệu Lost & Found:", error);
      app.showToast("Không thể đọc dữ liệu đã lưu. Kiểm tra bộ nhớ trình duyệt.");
    }
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (session && (session.role === "admin" || app.state.users.some((user) => user.email === session.email))) app.currentUser = session;
      else if (session) sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      console.error("Không thể khôi phục phiên đăng nhập:", error);
      sessionStorage.removeItem(SESSION_KEY);
    }
  };

  app.saveData = () => {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify({ listings: app.state.listings }));
      localStorage.setItem(USERS_KEY, JSON.stringify(app.state.users));
    } catch (error) {
      console.error("Không thể lưu dữ liệu Lost & Found:", error);
      app.showToast("Không thể lưu dữ liệu. Có thể bộ nhớ trình duyệt đã đầy.");
      return false;
    }
    return true;
  };

  app.updateStats = () => {
    const approved = app.state.listings.filter((item) => item.status === "approved");
    const open = approved.filter((item) => item.state !== "found");
    const returned = approved.filter((item) => item.state === "found");
    $("#stat-open").textContent = open.length;
    $("#stat-returned").textContent = returned.length;
    $("#stat-members").textContent = new Set(approved.map((item) => item.owner)).size;
    $("#hero-total").textContent = open.length;
    const pendingCount = app.state.listings.filter((item) => item.status === "pending").length;
    const pendingBadge = $("#pending-count");
    pendingBadge.textContent = pendingCount > 9 ? "9+" : String(pendingCount);
    pendingBadge.hidden = pendingCount === 0;
  };

  window.Lostedu = app;
})();
