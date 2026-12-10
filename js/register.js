import { convex, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";

document.addEventListener("DOMContentLoaded", function () {
  if (typeof renderPublicLayout === "function") {
    renderPublicLayout({ active: "register" });
  }
  var hint = qs("email-hint");
  if (hint && typeof universityEmailHint === "function") {
    hint.textContent = universityEmailHint();
  }
});

document.getElementById("register-form")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fullName = (document.getElementById("full-name")?.value || "").trim();
  const email = (document.getElementById("email")?.value || "").trim();
  const password = document.getElementById("password")?.value || "";
  const confirmPassword = document.getElementById("confirm-password")?.value || "";
  const picked = String(document.getElementById("role")?.value || "").toLowerCase();
  const role = picked === "staff" ? "staff" : picked === "security" ? "security" : "student";
  const alertBox = qs("page-alert");
  const btn = qs("submit-btn");

  if (alertBox && typeof showAlert === "function") showAlert(alertBox, "");

  if (!fullName || !email || !password) {
    if (alertBox && typeof showAlert === "function") showAlert(alertBox, "يرجى تعبئة جميع الحقول المطلوبة", "error");
    return;
  }

  if (confirmPassword && password !== confirmPassword) {
    if (alertBox && typeof showAlert === "function") showAlert(alertBox, "كلمتا المرور غير متطابقتين", "error");
    return;
  }

  try {
    if (btn && typeof setBusy === "function") setBusy(btn, true, TEXT.loading || "جاري الإنشاء...");
    await convex.mutation(api.users.register, { fullName, email, password, role });
    const ok = "تم إنشاء الحساب بنجاح! جاري تحويلك لصفحة تسجيل الدخول...";
    if (alertBox && typeof showAlert === "function") showAlert(alertBox, ok, "success");
    else alert(ok);
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1000);
  } catch (err) {
    const msg = errorMessage(err);
    if (alertBox && typeof showAlert === "function") showAlert(alertBox, msg, "error");
    else alert(msg);
  } finally {
    if (btn && typeof setBusy === "function") setBusy(btn, false);
  }
});