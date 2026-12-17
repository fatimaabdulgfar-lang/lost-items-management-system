import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth } from "./guard.js";

let currentUser = null;

async function init() {
  const ctx = await requireAuth({ active: "found", roles: ["security", "admin"] });
  if (!ctx) return;
  currentUser = ctx.user;

  await loadLostItems();
  await loadFoundItems();

  setupFoundForm();

  document.addEventListener("click", async (e) => {
    const retBtn = e.target.closest("[data-mark-returned]");
    if (retBtn) {
      const itemId = retBtn.getAttribute("data-mark-returned");
      const recipient = await askRecipient();
      if (!recipient) return;
      try {
        setBusy(retBtn, true, TEXT.loading);
        await convex.mutation(api.items.markReturned, { token: getToken(), itemId, ...recipient });
        alert(TEXT.markedReturnedSuccess || "تم تحديث الحالة إلى «تم التسليم»");
        await loadLostItems();
        await loadFoundItems();
      } catch (err) {
        alert((TEXT.updateFailedPrefix || "فشل التحديث:") + " " + errorMessage(err));
        setBusy(retBtn, false);
      }
      return;
    }

    const btn = e.target.closest("[data-mark-found]");
    if (btn) {
      const itemId = btn.getAttribute("data-mark-found");
      if (!confirm(TEXT.confirmMarkFound || "هل أنت متأكد من تغيير حالة هذا البلاغ إلى «تم العثور عليه»؟")) return;
      try {
        setBusy(btn, true, TEXT.loading);
        await convex.mutation(api.items.markAsFound, {
          token: getToken(),
          itemId,
        });
        alert(TEXT.markedFoundSuccess || "تم تحديث الحالة بنجاح إلى «معثور عليه»");
        await loadLostItems();
        await loadFoundItems();
      } catch (err) {
        alert((TEXT.updateFailedPrefix || "فشل التحديث:") + " " + errorMessage(err));
      } finally {
        setBusy(btn, false);
      }
    }
  });
}

async function loadLostItems() {
  const container = document.getElementById("lost-items-container");
  if (!container) return;

  try {
    const lostOnly = await convex.query(api.items.search, { token: getToken(), status: "lost" });
    const potential = await convex.query(api.items.search, { token: getToken(), status: "potential_match" });
    const items = [].concat(potential || [], lostOnly || []);

    if (!items || !items.length) {
      container.innerHTML =
        "<h2>" + escapeHtml(TEXT.activeLostItemsTitle || "Active Lost Items") + "</h2>" +
        '<div class="card" style="padding: 20px;"><p>' + escapeHtml(TEXT.noActiveLostItems || "No active lost reports.") + "</p></div>";
      return;
    }

    const rows = items.map(function (item) {
      const id = item._id || item.id;
      const title = item.itemName || item.title || "—";
      const cat = categoryLabel(item.category) || item.category || "—";
      const loc = locationLabel(item.location) || item.location || "—";
      const date = formatDate(item.itemDate || item.item_date);

      return (
        "<tr>" +
        "<td><strong>" + escapeHtml(title) + "</strong>" +
        (item.status === "potential_match" ? " " + statusBadge(item.status) : "") + "</td>" +
        "<td>" + escapeHtml(cat) + "</td>" +
        "<td>" + escapeHtml(loc) + "</td>" +
        "<td>" + escapeHtml(date) + "</td>" +
        "<td>" +
        '<button type="button" class="btn btn-primary" data-mark-found="' + escapeHtml(id) + '">' +
        escapeHtml(TEXT.foundBtn || "Found") +
        "</button> " +
        '<a class="btn btn-secondary" href="item-details.html?id=' + encodeURIComponent(id) + '">' +
        escapeHtml(TEXT.view || "View") +
        "</a>" +
        "</td>" +
        "</tr>"
      );
    }).join("");

    container.innerHTML =
      "<h2>" + escapeHtml(TEXT.activeLostItemsTitle || "Active Lost Items") + "</h2>" +
      '<div class="table-wrap card"><table><thead><tr>' +
      "<th>" + escapeHtml(TEXT.colLostItem || "Item") + "</th>" +
      "<th>" + escapeHtml(TEXT.colCategory || "Category") + "</th>" +
      "<th>" + escapeHtml(TEXT.colLocation || "Location") + "</th>" +
      "<th>" + escapeHtml(TEXT.colDateLost || "Date") + "</th>" +
      "<th>" + escapeHtml(TEXT.colAction || "Action") + "</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>";

  } catch (err) {
    console.error("Error loading lost items:", err);
    container.innerHTML = '<div class="alert alert-error">' + escapeHtml(errorMessage(err)) + '</div>';
  }
}

async function loadFoundItems() {
  const container = document.getElementById("found-items-container");
  if (!container) return;

  try {
    const items = await convex.query(api.items.search, {
      token: getToken(),
      status: "found",
    });

    if (!items || !items.length) {
      container.innerHTML =
        "<h2>" + escapeHtml(TEXT.foundItemsListTitle || "Found Items List") + "</h2>" +
        '<div class="card" style="padding: 20px;"><p>' + escapeHtml(TEXT.noFoundItemsYet || "No found items yet.") + "</p></div>";
      return;
    }

    const rows = items.map(function (item) {
      const id = item._id || item.id;
      const title = item.itemName || item.title || "—";
      const cat = categoryLabel(item.category) || item.category || "—";
      const loc = locationLabel(item.location) || item.location || "—";
      const date = formatDate(item.itemDate || item.item_date);

      return (
        "<tr>" +
        "<td><strong>" + escapeHtml(title) + "</strong>" +
        (item.status === "potential_match" ? " " + statusBadge(item.status) : "") + "</td>" +
        "<td>" + escapeHtml(cat) + "</td>" +
        "<td>" + escapeHtml(loc) + "</td>" +
        "<td>" + escapeHtml(date) + "</td>" +
        "<td>" +
        '<button type="button" class="btn btn-primary" data-mark-returned="' + escapeHtml(id) + '">' +
        escapeHtml(TEXT.returnedBtn || "Returned") +
        "</button> " +
        '<a class="btn btn-secondary" href="item-details.html?id=' + encodeURIComponent(id) + '">' +
        escapeHtml(TEXT.view || "View") +
        "</a>" +
        "</td>" +
        "</tr>"
      );
    }).join("");

    container.innerHTML =
      "<h2>" + escapeHtml(TEXT.foundItemsListTitle || "Found Items List") + "</h2>" +
      '<div class="table-wrap card"><table><thead><tr>' +
      "<th>" + escapeHtml(TEXT.colFoundItem || "Item") + "</th>" +
      "<th>" + escapeHtml(TEXT.colCategory || "Category") + "</th>" +
      "<th>" + escapeHtml(TEXT.colLocation || "Location") + "</th>" +
      "<th>" + escapeHtml(TEXT.colDateFound || "Date") + "</th>" +
      "<th>" + escapeHtml(TEXT.colAction || "Action") + "</th>" +
      "</tr></thead><tbody>" + rows + "</tbody></table></div>";

  } catch (err) {
    console.error("Error loading found items:", err);
    container.innerHTML = '<div class="alert alert-error">' + escapeHtml(errorMessage(err)) + '</div>';
  }
}

function setupFoundForm() {
  const form = qs("found-form");
  if (!form) return;
  fillSelect(qs("category"), ITEM_CATEGORIES, TEXT.selectCategory || "—");
  fillSelect(qs("location-select"), CAMPUS_LOCATIONS, TEXT.selectLocation || "—");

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

  form.addEventListener("submit", async (e) => {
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
        showAlert(alertBox, TEXT.otherLocationRequired || "يرجى كتابة المكان", "error");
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
      const itemId = await convex.mutation(api.items.reportFound, {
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
            if (resJson && resJson.storageId) storageIds.push(resJson.storageId);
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

      showAlert(alertBox, TEXT.foundReportSaved || "تم تسجيل العنصر الموجود بنجاح", "success");
      form.reset();
      await showMatches(itemId);
      await loadLostItems();
      await loadFoundItems();
    } catch (err) {
      showAlert(alertBox, errorMessage(err) || TEXT.couldNotSaveFoundReport, "error");
    } finally {
      setBusy(submitBtn, false);
    }
  });
}

async function showMatches(itemId) {
  const box = qs("match-results");
  if (!box) return;
  try {
    const matches = await convex.query(api.items.getMatches, { token: getToken(), itemId });
    if (!matches || !matches.length) {
      box.innerHTML = '<div class="card" style="padding: 20px;"><p>' + escapeHtml(TEXT.noMatchesYet || "") + "</p></div>";
    } else {
      const rows = matches.map(function (m) {
        return (
          "<tr>" +
          "<td><strong>" + escapeHtml(m.itemName) + "</strong></td>" +
          "<td>" + escapeHtml(categoryLabel(m.category) || m.category) + "</td>" +
          "<td>" + escapeHtml(locationLabel(m.location) || m.location) + "</td>" +
          "<td>" + escapeHtml(formatDate(m.itemDate)) + "</td>" +
          "<td>" + escapeHtml(String(m.score)) + "%</td>" +
          "<td>" +
          '<a class="btn btn-secondary" href="item-details.html?id=' + encodeURIComponent(m.otherId) + '">' +
          escapeHtml(TEXT.view || "View") +
          "</a></td></tr>"
        );
      }).join("");
      box.innerHTML =
        "<h2>" + escapeHtml(TEXT.possibleMatchesFound || "") + "</h2>" +
        '<div class="table-wrap card"><table><thead><tr>' +
        "<th>" + escapeHtml(TEXT.colLostItem || "Item") + "</th>" +
        "<th>" + escapeHtml(TEXT.colCategory || "Category") + "</th>" +
        "<th>" + escapeHtml(TEXT.colLocation || "Location") + "</th>" +
        "<th>" + escapeHtml(TEXT.colDateLost || "Date") + "</th>" +
        "<th>%</th>" +
        "<th>" + escapeHtml(TEXT.colAction || "Action") + "</th>" +
        "</tr></thead><tbody>" + rows + "</tbody></table></div>";
    }
    box.classList.remove("hidden");
  } catch (err) {
    console.error("Error loading matches:", err);
  }
}

init();