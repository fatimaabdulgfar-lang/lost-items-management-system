import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth } from "./guard.js";

async function init() {
  const ctx = await requireAuth({ active: "search" });
  if (!ctx) return;
  const user = ctx.user;

  const urlParams = new URLSearchParams(window.location.search);
  const itemId = urlParams.get("id");
  const alertBox = qs("page-alert");

  if (!itemId) {
    showAlert(alertBox, "لم يتم تحديد العنصر المطلوب.", "error");
    return;
  }

  try {
    const item = await convex.query(api.items.getById, {
      token: getToken(),
      itemId: itemId,
    });

    if (!item) {
      showAlert(alertBox, "عذراً، هذا العنصر غير موجود أو تم حذفه.", "error");
      return;
    }

    if (qs("item-title")) qs("item-title").textContent = item.itemName || item.title || "—";
    if (qs("item-status")) qs("item-status").innerHTML = statusBadge(item.status);
    if (qs("item-category")) qs("item-category").textContent = categoryLabel(item.category) || item.category || "—";
    if (qs("item-date")) qs("item-date").textContent = formatDate(item.itemDate || item.item_date);
    if (qs("item-location")) qs("item-location").textContent = locationLabel(item.location) || item.location || "—";
    if (qs("item-created")) qs("item-created").textContent = formatDate(item._creationTime || item.created_at);
    if (qs("item-description")) qs("item-description").textContent = item.description || "لا يوجد وصف إضافي.";

    const gallery = qs("gallery");
    if (gallery && item.imageUrls && item.imageUrls.length > 0) {
      gallery.innerHTML = item.imageUrls
        .map((url) => '<a href="' + escapeHtml(url) + '" target="_blank"><img src="' + escapeHtml(url) + '" alt=""></a>')
        .join("");
    }

    const reporterBlock = qs("reporter-block");
    const reporterNote = qs("reporter-note");
    if (item.reporter) {
      if (reporterBlock) reporterBlock.classList.remove("hidden");
      if (qs("reporter-name")) qs("reporter-name").textContent = item.reporter.name;
      if (qs("reporter-role")) qs("reporter-role").textContent = roleLabel(item.reporter.role);
      if (item.reporter.email) {
        if (qs("reporter-email-row")) qs("reporter-email-row").classList.remove("hidden");
        if (qs("reporter-email")) qs("reporter-email").textContent = item.reporter.email;
      } else {
        if (reporterNote) reporterNote.classList.remove("hidden");
      }
    }

    const isOwnerOrStaff = ["security", "admin"].includes(user.role);
    const statusForm = qs("status-form");
    if (statusForm && isOwnerOrStaff && item.status === "returned") {
      const rows = [
        [TEXT.recipientName, item.recipientName],
        [TEXT.recipientId, item.recipientId],
        [TEXT.recipientPhone, item.recipientPhone],
        [TEXT.recipientNotes, item.returnNotes],
        [CURRENT_LANG === "ar" ? "سلّمه" : "Returned by", item.returnedByName],
        [CURRENT_LANG === "ar" ? "تاريخ التسليم" : "Return date", item.returnedAt && formatDate(item.returnedAt)],
      ].filter((r) => r[1]);
      if (rows.length) {
        statusForm.insertAdjacentHTML(
          "afterend",
          '<div class="card"><h2>' + escapeHtml(TEXT.recipientDetailsTitle) + "</h2>" +
            rows.map((r) => "<p><strong>" + escapeHtml(r[0]) + ":</strong> " + escapeHtml(r[1]) + "</p>").join("") +
            "</div>"
        );
      }
    } else if (statusForm && isOwnerOrStaff) {
      statusForm.classList.remove("hidden");
      if (qs("new-status")) qs("new-status").value = item.status;

const returnDetails = qs("return-details");
const returnAlert = qs("return-alert");

const toggleReturnDetails = () => {
  const isReturned = qs("new-status")?.value === "returned";

  returnDetails?.classList.toggle("hidden", !isReturned);

  ["recipient-name", "recipient-id", "return-notes"].forEach((id) => {
    const field = qs(id);
    if (field) field.required = isReturned;
  });
};

if (qs("recipient-name"))
  qs("recipient-name").value = item.recipientName || "";

if (qs("recipient-id"))
  qs("recipient-id").value = item.recipientId || "";

if (qs("recipient-phone"))
  qs("recipient-phone").value = item.recipientPhone || "";

if (qs("return-notes"))
  qs("return-notes").value = item.returnNotes || "";

qs("new-status")?.addEventListener("change", toggleReturnDetails);
toggleReturnDetails();

      statusForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nextStatus = qs("new-status")?.value;

if (
  nextStatus === "returned" &&
  (
    !qs("recipient-name")?.value.trim() ||
    !qs("recipient-id")?.value.trim() ||
    !qs("return-notes")?.value.trim()
  )
) {
  showAlert(
    returnAlert,
    (TEXT.recipientRequired || "Please enter the recipient name and ID."),
    "error"
  );
  return;
}

        const btn = statusForm.querySelector('button[type="submit"]');
        setBusy(btn, true, TEXT.loading);
        try {
          await convex.mutation(api.items.updateStatus, {
            token: getToken(),
            itemId: itemId,
            status: nextStatus,
              ...(nextStatus === "returned" ? {
                recipientName: qs("recipient-name")?.value.trim(),
                recipientId: qs("recipient-id")?.value.trim(),
                recipientPhone: qs("recipient-phone")?.value.trim() || "",
                returnNotes: qs("return-notes")?.value.trim() || "",
              } : {}),
          });
          if (nextStatus === "returned") {
            window.location.reload();
            return;
          }
          showAlert(alertBox, TEXT.itemUpdated || "تم تحديث حالة العنصر بنجاح", "success");
          if (qs("item-status")) qs("item-status").innerHTML = statusBadge(nextStatus);
        } catch (err) {
          showAlert(alertBox, errorMessage(err), "error");
        } finally {
          setBusy(btn, false);
        }
      });
    }

    loadMatches(itemId);

  } catch (err) {
    console.error(err);
    showAlert(alertBox, errorMessage(err), "error");
  }
}

async function loadMatches(itemId) {
  const matchesEl = qs("matches");
  if (!matchesEl) return;
  matchesEl.innerHTML = '<p class="muted">' + escapeHtml(TEXT.loading || "جاري البحث عن مطابقات محتملة...") + '</p>';

  try {
    const matches = await convex.query(api.items.getMatches, {
      token: getToken(),
      itemId: itemId,
    });

    if (!matches || !matches.length) {
      matchesEl.innerHTML = '<p class="muted">' + escapeHtml(TEXT.noMatchesFound || "لا توجد مطابقات محتملة مسجلة حالياً.") + '</p>';
      return;
    }

    matchesEl.innerHTML = '<div class="grid grid-2">' + matches.map((m) => {
      return (
        '<div class="card" style="padding:14px; border:1px solid var(--lavender-light); background:var(--primary-soft);">' +
        '<div style="display:flex; justify-content:space-between; align-items:center;">' +
        '<strong>' + escapeHtml(m.itemName) + '</strong>' +
        '<span class="badge" style="background:var(--primary); color:#fff;">' + m.score + '% تطابق</span>' +
        '</div>' +
        '<p class="meta" style="margin:6px 0;">' +
        escapeHtml(categoryLabel(m.category) || m.category) + ' · ' +
        escapeHtml(locationLabel(m.location) || m.location) + '<br>' +
        formatDate(m.itemDate) +
        '</p>' +
        '<a class="btn btn-outline btn-sm" href="item-details.html?id=' + encodeURIComponent(m.otherId) + '">عرض التفاصيل</a>' +
        '</div>'
      );
    }).join("") + '</div>';

  } catch (err) {
    matchesEl.innerHTML = '<p class="muted">تعذر جلب المطابقات.</p>';
  }
}

init();