(() => {
  "use strict";

  const app = window.Lostedu;
  const { $, escapeHTML } = app.helpers;
  const { MAX_LISTING_IMAGES, MAX_IMAGE_FILE_SIZE, MAX_IMAGE_DATA_SIZE, MAX_LISTING_IMAGE_DATA_SIZE } = app.constants;
  let imageSelection = { existing: [], added: [] };
  let imageProcessing = false;
  let imageSelectionVersion = 0;

  function reset(existing = []) {
    imageSelectionVersion += 1;
    imageProcessing = false;
    imageSelection = { existing: existing.slice(), added: [] };
    renderImagePreviews();
  }

  function selectedImages() {
    return [...imageSelection.existing, ...imageSelection.added];
  }

  async function uploadSelectedImages(userId, listingId) {
    const client = app.requireSupabase();
    const uploadedPaths = [];
    const uploadedUrls = [];
    try {
      for (const dataUrl of imageSelection.added) {
        const response = await fetch(dataUrl);
        if (!response.ok) throw new Error("Không thể chuẩn bị ảnh để tải lên.");
        const blob = await response.blob();
        const path = `${userId}/${listingId}/${crypto.randomUUID()}.jpg`;
        const { error } = await client.storage.from("listing-images").upload(path, blob, {
          contentType: "image/jpeg",
          upsert: false
        });
        if (error) throw new Error(`Không thể tải ảnh lên Supabase: ${error.message}`);
        uploadedPaths.push(path);
        uploadedUrls.push(client.storage.from("listing-images").getPublicUrl(path).data.publicUrl);
      }
      return {
        urls: [...imageSelection.existing, ...uploadedUrls],
        uploadedPaths,
        uploadedUrls
      };
    } catch (error) {
      if (uploadedPaths.length) {
        const { error: cleanupError } = await client.storage.from("listing-images").remove(uploadedPaths);
        if (cleanupError) {
          console.error("Không thể dọn ảnh tải lên chưa sử dụng:", cleanupError);
          throw new Error(`${error.message} Dọn ảnh tạm cũng thất bại: ${cleanupError.message}`);
        }
      }
      throw error;
    }
  }

  function storagePathFromUrl(url) {
    const marker = "/storage/v1/object/";
    const index = url.indexOf(marker);
    if (index < 0) return null;
    try {
      const objectPath = url.slice(index + marker.length).split("?")[0];
      const match = objectPath.match(/^(?:public|sign)\/listing-images\/(.+)$/);
      return match ? decodeURIComponent(match[1]) : null;
    } catch (error) {
      console.error("Đường dẫn ảnh Supabase không hợp lệ:", error);
      return null;
    }
  }

  function toStoredImageUrls(urls) {
    const storage = app.requireSupabase().storage.from("listing-images");
    return urls.map((url) => {
      const path = storagePathFromUrl(url);
      return path ? storage.getPublicUrl(path).data.publicUrl : url;
    });
  }

  async function signListingImages(items) {
    const records = [];
    items.forEach((item, itemIndex) => {
      (Array.isArray(item.images) ? item.images : []).forEach((url, imageIndex) => {
        const path = typeof url === "string" ? storagePathFromUrl(url) : null;
        if (path) records.push({ itemIndex, imageIndex, path });
      });
    });
    if (!records.length) return items;

    const { data, error } = await app.requireSupabase().storage.from("listing-images")
      .createSignedUrls(records.map((record) => record.path), 3600);
    if (error) throw new Error(`Không thể tải ảnh tin đăng từ Supabase: ${error.message}`);

    const signedUrls = new Map();
    records.forEach((record, index) => {
      const signedUrl = data?.[index]?.signedUrl;
      if (!signedUrl) {
        throw new Error(`Không thể tạo liên kết xem ảnh: ${data?.[index]?.error || "không có URL ảnh"}`);
      }
      signedUrls.set(`${record.itemIndex}:${record.imageIndex}`, signedUrl);
    });

    return items.map((item, itemIndex) => {
      const images = (Array.isArray(item.images) ? item.images : []).map((url, imageIndex) =>
        signedUrls.get(`${itemIndex}:${imageIndex}`) || url
      );
      return { ...item, images, image: images[0] || "" };
    });
  }

  async function removeStoredImages(urls, userId) {
    const paths = urls.map(storagePathFromUrl)
      .filter((path) => path && path.startsWith(`${userId}/`));
    if (!paths.length) return;
    const { error } = await app.requireSupabase().storage.from("listing-images").remove(paths);
    if (error) throw new Error(`Không thể xóa ảnh cũ khỏi Supabase Storage: ${error.message}`);
  }

  function removeSelectedImage(type, index) {
    const collection = type === "existing" ? imageSelection.existing : imageSelection.added;
    collection.splice(index, 1);
    $("#form-error").textContent = "";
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
      app.showToast("Đang xử lý ảnh, vui lòng đợi một chút.");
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

  app.features.images = {
    reset,
    selectedImages,
    uploadSelectedImages,
    signListingImages,
    toStoredImageUrls,
    removeStoredImages,
    removeSelectedImage,
    renderImagePreviews,
    addSelectedImages,
    get processing() { return imageProcessing; }
  };
})();
