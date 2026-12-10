import { convex, getToken } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";

document.addEventListener("DOMContentLoaded", function () {
  if (typeof renderPublicLayout === "function") {
    renderPublicLayout({ active: "home" });
  }

  const token = getToken();
  if (token) {
    const note = qs("logged-in-note");
    if (note) note.classList.remove("hidden");
    const dash = qs("dashboard-link");
    if (dash) dash.classList.remove("hidden");
  }

  loadPublicStats();
});

async function loadPublicStats() {
  const box = qs("home-stats");
  try {
    const s = await convex.query(api.items.publicStats, {});
    qs("pstat-total").textContent = String(s.total);
    qs("pstat-returned").textContent = String(s.returned);
    qs("pstat-found").textContent = String(s.found);
    qs("pstat-matching").textContent = String(s.matching);
  } catch (e) {
    console.error(e);
    if (box) box.classList.add("hidden"); // إذا لم تتوفر الإحصائيات نخفي القسم بدل عرض أرقام خاطئة
  }
}
