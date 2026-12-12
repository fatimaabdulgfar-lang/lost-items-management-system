import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth } from "./guard.js";

async function init() {
  const ctx = await requireAuth({ active: "search" });
  if (!ctx) return;

  fillSelect(qs("category"), labelOptions(ITEM_CATEGORIES, CATEGORY_LABELS), TEXT.anyCategory);
  fillSelect(qs("status"), labelOptions(["lost", "potential_match", "found", "returned"], STATUS_LABELS), TEXT.anyStatus);

  qs("search-form")?.addEventListener("submit", function (event) {
    event.preventDefault();
    runSearch();
  });

  qs("reset-btn")?.addEventListener("click", function () {
    qs("search-form").reset();
    runSearch();
  });

  runSearch();
}

async function runSearch() {
  var alertBox = qs("page-alert");
  var results = qs("results");
  if (alertBox) showAlert(alertBox, "");
  if (results) results.innerHTML = '<div class="empty">' + escapeHtml(TEXT.searching || "جاري البحث...") + "</div>";

  try {
    var name = (qs("name")?.value || "").trim();
    var category = qs("category")?.value || undefined;
    var location = (qs("location")?.value || "").trim();
    var status = qs("status")?.value || undefined;

    const items = await convex.query(api.items.search, {
      token: getToken(),
      date: qs("date")?.value || undefined,
      searchTerm: name || undefined,
      category: category || undefined,
      location: location || undefined,
      status: status || undefined,
    });

    if (!items || !items.length) {
      if (results) results.innerHTML = '<div class="empty">' + escapeHtml(TEXT.noResults || "لا توجد نتائج مطابقة.") + "</div>";
      return;
    }

    if (results) results.innerHTML = '<div class="grid grid-3">' + items.map(renderItemCard).join("") + "</div>";
  } catch (error) {
    if (results) results.innerHTML = "";
    if (alertBox) showAlert(alertBox, errorMessage(error) || TEXT.searchFailed, "error");
  }
}

init();
