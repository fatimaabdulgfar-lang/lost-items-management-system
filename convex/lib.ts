import { QueryCtx, MutationCtx } from "./_generated/server";
import { Doc } from "./_generated/dataModel";

export type Role = "student" | "staff" | "security" | "admin";

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");

export function randomHex(size = 16): string {
  const arr = new Uint8Array(size);
  crypto.getRandomValues(arr);
  return toHex(arr);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

export async function requireUser(
  ctx: QueryCtx | MutationCtx,
  token: string,
  roles?: Role[]
): Promise<Doc<"users">> {
  const session = await ctx.db
    .query("sessions")
    .withIndex("by_token", (q) => q.eq("token", token))
    .unique();
  if (!session || session.expiresAt < Date.now()) {
    throw new Error("انتهت الجلسة، سجّلي الدخول من جديد");
  }
  const user = await ctx.db.get(session.userId);
  if (!user || !user.isActive) throw new Error("الحساب غير مفعّل");
  if (roles && !roles.includes(user.role)) throw new Error("ليس لديك صلاحية لهذا الإجراء");
  return user;
}