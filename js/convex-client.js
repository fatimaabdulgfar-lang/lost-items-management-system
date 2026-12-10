import { ConvexClient } from "convex/browser";

const url =
  (typeof window !== "undefined" && window.CONVEX_URL) ||
  (typeof CONVEX_URL !== "undefined" ? CONVEX_URL : "");

export const convex = new ConvexClient(url);

export function getToken() {
  return localStorage.getItem("token");
}

export function errorMessage(err) {
  if (err && err.data) {
    return String(err.data);
  }
  const m = String((err && err.message) || err || "");
  const c = m.indexOf("ConvexError: ");
  if (c >= 0) {
    return m.slice(c + 13).split("\n")[0].trim();
  }
  const i = m.indexOf("Uncaught Error: ");
  const s = i >= 0 ? m.slice(i + 16) : m;
  return s.split("\n")[0].trim() || "حدث خطأ غير متوقع";
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}