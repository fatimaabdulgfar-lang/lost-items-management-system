import { mutation, query, internalMutation } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { hashPassword, randomHex, requireUser } from "./lib";

const ALLOWED_DOMAIN = "";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

export const register = mutation({
  args: {
    fullName: v.string(),
    email: v.string(),
    password: v.string(),
    role: v.union(v.literal("student"), v.literal("staff")),
  },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    if (ALLOWED_DOMAIN && !email.endsWith("@" + ALLOWED_DOMAIN)) {
      throw new ConvexError("يجب استخدام البريد الجامعي @" + ALLOWED_DOMAIN);
    }
    if (args.password.length < 6) {
      throw new ConvexError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
    }
    if (!args.fullName.trim()) {
      throw new ConvexError("الاسم مطلوب");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) {
      throw new ConvexError("البريد الإلكتروني مسجل مسبقاً، يمكنك تسجيل الدخول مباشرة");
    }

    const salt = randomHex(16);
    const passwordHash = await hashPassword(args.password, salt);
    await ctx.db.insert("users", {
      fullName: args.fullName.trim(),
      email,
      passwordHash,
      salt,
      role: args.role,
      isActive: true,
    });
    return true;
  },
});

export const login = mutation({
  args: { email: v.string(), password: v.string() },
  handler: async (ctx, args) => {
    const email = args.email.trim().toLowerCase();
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    const bad = new ConvexError("البريد الإلكتروني أو كلمة المرور غير صحيحة");
    if (!user || !user.isActive) throw bad;
    const hash = await hashPassword(args.password, user.salt);
    if (hash !== user.passwordHash) throw bad;

    const token = randomHex(32);
    await ctx.db.insert("sessions", {
      userId: user._id,
      token,
      expiresAt: Date.now() + SESSION_MS,
    });
    return {
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role },
    };
  },
});

export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const s = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
    if (s) await ctx.db.delete(s._id);
    return true;
  },
});

export const me = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const s = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
    if (!s || s.expiresAt < Date.now()) return null;
    const u = await ctx.db.get(s.userId);
    if (!u || !u.isActive) return null;
    return { id: u._id, fullName: u.fullName, email: u.email, role: u.role };
  },
});

export const updateProfile = mutation({
  args: { token: v.string(), fullName: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const fullName = args.fullName.trim();
    if (!fullName) throw new ConvexError("الاسم مطلوب");
    await ctx.db.patch(user._id, { fullName });
    return true;
  },
});

export const changePassword = mutation({
  args: { token: v.string(), currentPassword: v.string(), newPassword: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const currentHash = await hashPassword(args.currentPassword, user.salt);
    if (currentHash !== user.passwordHash) throw new ConvexError("كلمة المرور الحالية غير صحيحة");
    if (args.newPassword.length < 6) throw new ConvexError("كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
    if (args.newPassword === args.currentPassword) {
      throw new ConvexError("كلمة المرور الجديدة يجب أن تختلف عن الحالية");
    }
    const salt = randomHex(16);
    const passwordHash = await hashPassword(args.newPassword, salt);
    await ctx.db.patch(user._id, { salt, passwordHash });
    const sessions = await ctx.db
      .query("sessions")
      .filter((q) => q.eq(q.field("userId"), user._id))
      .collect();
    for (const s of sessions) {
      if (s.token !== args.token) await ctx.db.delete(s._id);
    }
    return true;
  },
});

export const deleteUserByEmail = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.trim().toLowerCase()))
      .unique();
    if (user) {
      const sessions = await ctx.db
        .query("sessions")
        .withIndex("by_token")
        .filter((q) => q.eq(q.field("userId"), user._id))
        .collect();
      for (const s of sessions) await ctx.db.delete(s._id);
      await ctx.db.delete(user._id);
      return true;
    }
    return false;
  },
});

export const setRoleByEmail = internalMutation({
  args: {
    email: v.string(),
    role: v.union(v.literal("student"), v.literal("staff"), v.literal("security"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email.trim().toLowerCase()))
      .unique();
    if (!user) throw new ConvexError("المستخدم غير موجود");
    await ctx.db.patch(user._id, { role: args.role });
    return true;
  },
});