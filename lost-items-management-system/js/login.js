import { convex, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";

document.addEventListener("DOMContentLoaded", function () {
  if (typeof renderPublicLayout === "function") {
    renderPublicLayout({ active: "login" });
  }
  var hint = qs("email-hint");
  if (hint && typeof universityEmailHint === "function") {
    hint.textContent = universityEmailHint();
  }
});

document.getElementById("login-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const alertBox = qs("page-alert");
  const btn = qs("submit-btn");

  try {
    if (btn && typeof setBusy === "function") setBusy(btn, true, TEXT.loading);
    const res = await convex.mutation(api.users.login, { email, password });
    localStorage.setItem("token", res.token);
    localStorage.setItem("user", JSON.stringify(res.user));

    const role = res.user.role;
    window.location.href =
      role === "admin"
        ? "admin.html"
        : role === "security"
          ? "report-found.html"
          : "dashboard.html";
  } catch (err) {
    const msg = errorMessage(err);
    if (alertBox && typeof showAlert === "function") showAlert(alertBox, msg, "error");
    else alert(msg);
  } finally {
    if (btn && typeof setBusy === "function") setBusy(btn, false);
  }
});