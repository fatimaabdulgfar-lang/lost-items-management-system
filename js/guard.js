import { convex, getToken, clearSession } from "./convex-client.js";
import { api } from "../../convex/_generated/api.js";

export async function requireAuth(options = {}) {
  const token = getToken();
  if (!token) {
    window.location.href = "login.html";
    return null;
  }

  let user = null;
  try {
    user = await convex.query(api.users.me, { token });
  } catch (e) {
    console.error(e);
  }
  if (!user) {
    clearSession();
    window.location.href = "login.html";
    return null;
  }

  if (options.roles && !options.roles.includes(user.role)) {
    window.location.href = "dashboard.html";
    return null;
  }

  // نفس أسماء الحقول اللي تتوقعها ui.js
  const profile = {
    id: user.id,
    full_name: user.fullName,
    email: user.email,
    role: user.role,
  };
  renderAppLayout(profile, { active: options.active || "dashboard" });
  return { user, profile };
}

export async function handleLogout() {
  try {
    await convex.mutation(api.users.logout, { token: getToken() });
  } catch (e) {}
  clearSession();
  window.location.href = "login.html";
}

// زر الخروج في ui.js يستدعي handleLogout كدالة عامة
window.requireAuth = requireAuth;
window.handleLogout = handleLogout;