import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth } from "./guard.js";

async function init() {
  const ctx = await requireAuth({ active: "lost", roles: ["student", "staff"] });
  if (!ctx) return;

  fillSelect(qs("category"), ITEM_CATEGORIES, TEXT.selectCategory || "—");
  fillSelect(qs("location-select"), CAMPUS_LOCATIONS, TEXT.selectLocation || "—");

  const form = qs("lost-form");
  const alertBox = qs("page-alert");
  const submitBtn = qs("submit-btn");

  const imagesInput = qs("images");
  const maxImagesMsg = () =>
    (TEXT.maxImagesExceeded || "You can attach at most {n} images.").replace(/\{n\}/g, APP_CONFIG.maxImagesPerItem);
  imagesInput?.addEventListener("change", () => {
    if (imagesInput.files.length > APP_CONFIG.maxImagesPerItem) {
      showAlert(alertBox, maxImagesMsg(), "error");
      imagesInput.value = "";
    } else {
      showAlert(alertBox, "");
    }
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    showAlert(alertBox, "");

    if (imagesInput && imagesInput.files.length > APP_CONFIG.maxImagesPerItem) {
      showAlert(alertBox, maxImagesMsg(), "error");
      return;
    }

    const itemName = (qs("title")?.value || "").trim();
    const category = qs("category")?.value || "";
    const description = (qs("description")?.value || "").trim();
    const itemDate = qs("item-date")?.value || "";
    let location = qs("location-select")?.value || "";
    if (location === "Other") {
      const other = (qs("location-other")?.value || "").trim();
      if (!other) {
        showAlert(alertBox, TEXT.otherLocationRequired || "يرجى كتابة الموقع عند اختيار Other", "error");
        return;
      }
      location = other;
    }

    if (!itemName || !category || !description || !itemDate || !location) {
      showAlert(alertBox, TEXT.fillAllFields || "يرجى تعبئة جميع الحقول المطلوبة", "error");
      return;
    }

    setBusy(submitBtn, true, TEXT.loading);
    try {
      const itemId = await convex.mutation(api.items.reportLost, {
        token: getToken(),
        itemName,
        category,
        description,
        itemDate,
        location,
      });

      const fileInput = qs("images");
      if (fileInput && fileInput.files && fileInput.files.length > 0) {
        const storageIds = [];
        for (const file of Array.from(fileInput.files).slice(0, APP_CONFIG.maxImagesPerItem)) {
          if (file.type && file.type.startsWith("image/")) {
            const uploadUrl = await convex.mutation(api.items.generateUploadUrl, { token: getToken() });
            const postResult = await fetch(uploadUrl, {
              method: "POST",
              headers: { "Content-Type": file.type },
              body: file,
            });
            const resJson = await postResult.json();
            if (resJson && resJson.storageId) {
              storageIds.push(resJson.storageId);
            }
          }
        }
        if (storageIds.length > 0) {
          await convex.mutation(api.items.saveItemImages, {
            token: getToken(),
            itemId,
            storageIds,
          });
        }
      }

      showAlert(alertBox, TEXT.lostReportSaved || "تم إرسال بلاغ المفقودات بنجاح", "success");
      form.reset();
      setTimeout(() => {
        window.location.href = "my-reports.html";
      }, 800);
    } catch (err) {
      showAlert(alertBox, errorMessage(err) || TEXT.couldNotSaveLostReport, "error");
    } finally {
      setBusy(submitBtn, false);
    }
  });
}

init();