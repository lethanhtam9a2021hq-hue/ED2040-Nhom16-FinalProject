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
    removeSelectedImage,
    renderImagePreviews,
    addSelectedImages,
    get processing() { return imageProcessing; }
  };
})();
