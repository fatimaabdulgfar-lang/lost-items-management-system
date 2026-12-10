import { convex, getToken, errorMessage } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";
import { requireAuth, handleLogout } from "./guard.js";

async function init() {
  const ctx = await requireAuth({ active: "profile" });
  if (!ctx) return;
  const user = ctx.user;
  const profile = ctx.profile;

  if (qs("full-name-view")) qs("full-name-view").textContent = profile.full_name;
  if (qs("email-view")) qs("email-view").textContent = profile.email;
  if (qs("role-view")) qs("role-view").textContent = roleLabel(profile.role);
  if (qs("created-view")) qs("created-view").textContent = formatDate(user._creationTime || Date.now());
  if (qs("full-name")) qs("full-name").value = profile.full_name;

  const extraLogout = qs("logout-extra");
  if (extraLogout) extraLogout.addEventListener("click", handleLogout);

  const form = qs("profile-form");
  const alertBox = qs("page-alert");

  form?.addEventListener("submit", async function (event) {
    event.preventDefault();
    const nextName = (qs("full-name")?.value || "").trim();
    if (!nextName) {
      showAlert(alertBox, TEXT.fullNameRequired || "الاسم مطلوب", "error");
      return;
    }
    const btn = form.querySelector('button[type="submit"]');
    setBusy(btn, true, TEXT.loading);
    try {
      await convex.mutation(api.users.updateProfile, {
        token: getToken(),
        fullName: nextName,
      });
      showAlert(alertBox, TEXT.profileUpdated || "تم تحديث الملف الشخصي بنجاح", "success");
      if (qs("full-name-view")) qs("full-name-view").textContent = nextName;
      profile.full_name = nextName;
      user.fullName = nextName;
      localStorage.setItem("user", JSON.stringify(user));
      renderAppLayout(profile, { active: "profile" });
    } catch (error) {
      showAlert(alertBox, errorMessage(error) || TEXT.couldNotUpdateProfile, "error");
    } finally {
      setBusy(btn, false);
    }
  });

  // ===== تغيير كلمة المرور (لكل الأدوار) =====
  const pwForm = qs("password-form");
  pwForm?.addEventListener("submit", async function (event) {
    event.preventDefault();
    const current = qs("current-password").value;
    const next = qs("new-password").value;
    const confirmNext = qs("confirm-new-password").value;
    if (next.length < 6) {
      showAlert(alertBox, TEXT.passwordTooShort || "كلمة المرور قصيرة", "error");
      return;
    }
    if (next !== confirmNext) {
      showAlert(alertBox, TEXT.passwordsMismatch || "كلمتا المرور غير متطابقتين", "error");
      return;
    }
    const btn = pwForm.querySelector('button[type="submit"]');
    setBusy(btn, true, TEXT.loading);
    try {
      await convex.mutation(api.users.changePassword, {
        token: getToken(),
        currentPassword: current,
        newPassword: next,
      });
      showAlert(alertBox, TEXT.passwordChanged || "تم تغيير كلمة المرور", "success");
      pwForm.reset();
    } catch (error) {
      showAlert(alertBox, errorMessage(error) || TEXT.couldNotChangePassword, "error");
    } finally {
      setBusy(btn, false);
    }
  });
}

init();
