import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth } from "./guard.js";

function itemCard(item, canReturn) {
  const id = item._id;
  const name = item.itemName || "—";
  const cat = categoryLabel(item.category) || item.category || "—";
  const loc = locationLabel(item.location) || item.location || "—";
  const date = formatDate(item.itemDate);
  const status = statusBadge(item.status);

  return (
    '<article class="card item-card">' +
    '<div class="body">' +
    "<h3>" +
    escapeHtml(name) +
    "</h3>" +
    '<p class="meta">' +
    escapeHtml(cat) +
    " · " +
    escapeHtml(loc) +
    "<br>" +
    escapeHtml(date) +
    "</p>" +
    status +
    '<div class="card-actions" style="margin-top:0.75rem">' +
    '<a class="btn btn-outline btn-sm" href="item-details.html?id=' +
    encodeURIComponent(id) +
    '">' +
    escapeHtml(TEXT.viewDetails || "عرض التفاصيل") +
    "</a>" +
    (canReturn
      ? ' <button type="button" class="btn btn-gold btn-sm" data-return="' + escapeHtml(id) + '">' +
        escapeHtml(TEXT.markReturnedBtn || "تم التسليم لصاحبه") +
        "</button>"
      : "") +
    "</div>" +
    "</div>" +
    "</article>"
  );
}

async function init() {
  const ctx = await requireAuth({ active: "mine" });
  if (!ctx) return;

  const isSecurity = ctx.profile.role === "security";
  const results = qs("results");
  const alertBox = qs("page-alert");

  // الأمن: صفحة "العناصر الموجودة" تعرض كل العناصر المعثور عليها (وليس بلاغاتهم فقط)
  if (isSecurity) {
    if (qs("page-title")) qs("page-title").textContent = TEXT.foundItemsListTitle;
    const lead = document.querySelector(".page-lead");
    if (lead) lead.textContent = TEXT.foundItemsPageLead;
    document.title = TEXT.foundItemsListTitle;
  }

  async function load() {
    if (results) {
      results.innerHTML = '<div class="empty">' + escapeHtml(TEXT.loading || "جاري التحميل...") + "</div>";
    }
    try {
      const items = isSecurity
        ? await convex.query(api.items.search, { token: getToken(), status: "found" })
        : await convex.query(api.items.getMine, { token: getToken() });
      if (!items || !items.length) {
        if (results) {
          results.innerHTML =
            '<div class="empty">' +
            escapeHtml(isSecurity ? TEXT.noFoundItemsYet : TEXT.noResults || "لا توجد بلاغات بعد.") +
            "</div>";
        }
        return;
      }
      if (results) {
        results.innerHTML =
          '<div class="grid grid-3">' + items.map((i) => itemCard(i, isSecurity)).join("") + "</div>";
        results.querySelectorAll("[data-return]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            setBusy(btn, true, TEXT.loading);
            try {
              await convex.mutation(api.items.markReturned, { token: getToken(), itemId: btn.dataset.return });
              await load();
            } catch (err) {
              setBusy(btn, false);
              showAlert(alertBox, errorMessage(err), "error");
            }
          });
        });
      }
    } catch (err) {
      showAlert(alertBox, errorMessage(err) || TEXT.couldNotLoadRecords, "error");
      if (results) results.innerHTML = "";
    }
  }

  await load();
}

init();
