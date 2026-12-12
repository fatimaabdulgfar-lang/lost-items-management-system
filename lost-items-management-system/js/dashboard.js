import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth } from "./guard.js";

async function loadNotifications() {
  const box = qs("notifications-list");
  if (!box) return;
  try {
    const list = await convex.query(api.notifications.list, { token: getToken() });
    const unread = (list || []).some((n) => !n.isRead);
    qs("btn-read-all")?.classList.toggle("hidden", !unread);
    if (!list || !list.length) {
      box.innerHTML = "<p class=\"muted\">" + escapeHtml(TEXT.noNotifications || "") + "</p>";
      return;
    }
    box.innerHTML = list
      .map(function (n) {
        const single = n.kind === "new_lost" || n.kind === "found_owner" || n.kind === "returned_owner";
        const text =
          n.kind === "new_lost" ? (CURRENT_LANG === "ar" ? "بلاغ مفقود جديد:" : "New lost report:") :
          n.kind === "match_owner" ? TEXT.notifMatchOwner :
          n.kind === "found_owner" ? TEXT.notifFoundOwner :
          n.kind === "returned_owner" ? TEXT.notifReturnedOwner :
          TEXT.notifMatchSecurity;
        const names = single
          ? " «" + escapeHtml(n.itemName) + "» "
          : " «" + escapeHtml(n.itemName) + "» ↔ «" + escapeHtml(n.otherName) + "» ";
        return (
          '<div style="padding: 8px 0; border-bottom: 1px solid var(--line);' +
          (n.isRead ? "" : " font-weight: 600;") +
          '">' +
          escapeHtml(text) +
          names +
          '<a href="item-details.html?id=' + encodeURIComponent(n.itemId) + '">' +
          escapeHtml(TEXT.view || "View") +
          "</a> <small>" + escapeHtml(formatDate(n.createdAt)) + "</small></div>"
        );
      })
      .join("");
  } catch (e) {
    console.error(e);
  }
}

async function init() {
  const ctx = await requireAuth({ active: "dashboard" });
  if (!ctx) return;
  const profile = ctx.profile;

  qs("user-name").textContent = profile.full_name;
  qs("user-role").textContent = roleLabel(profile.role);

  const studentStaff = profile.role === "student" || profile.role === "staff";
  qs("actions-student").classList.toggle("hidden", !studentStaff);
  qs("actions-security").classList.toggle("hidden", profile.role !== "security");
  qs("actions-admin").classList.toggle("hidden", profile.role !== "admin");

  loadNotifications();
  qs("btn-read-all")?.addEventListener("click", async () => {
    try {
      await convex.mutation(api.notifications.markAllRead, { token: getToken() });
      await loadNotifications();
    } catch (e) {
      showAlert(qs("page-alert"), errorMessage(e), "error");
    }
  });

  try {
    const s = await convex.query(api.items.dashboardStats, { token: getToken() });
    qs("stat-lost").textContent = String(s.lost);
    qs("stat-found").textContent = String(s.found);
    qs("stat-returned").textContent = String(s.returned);
    qs("stat-mine").textContent = String(s.mine);
    try {
      qs("stat-matches").textContent = String(await convex.query(api.items.matchCount, { token: getToken() }));
    } catch (e) {
      qs("stat-matches").textContent = "0";
    }
  } catch (e) {
    showAlert(qs("page-alert"), errorMessage(e), "error");
  }
}

init();