import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, hashPassword, randomHex } from "./lib";

export const stats = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireUser(ctx, args.token, ["admin"]);
    const items = await ctx.db.query("items").collect();
    const users = await ctx.db.query("users").collect();
    const count = (s: string) => items.filter((i) => i.status === s).length;
    return {
      totalItems: items.length,
      lostCount: count("lost") + count("potential_match"),
      foundCount: count("found"),
      returnedCount: count("returned"),
      totalUsers: users.length,
    };
  },
});

export const listUsers = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireUser(ctx, args.token, ["admin"]);
    const users = await ctx.db.query("users").order("desc").collect();
    return users.map((u) => ({
      id: u._id,
      fullName: u.fullName,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      createdAt: u._creationTime,
    }));
  },
});

export const setRole = mutation({
  args: {
    token: v.string(),
    userId: v.id("users"),
    role: v.union(v.literal("student"), v.literal("staff"), v.literal("security"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    await requireUser(ctx, args.token, ["admin"]);
    await ctx.db.patch(args.userId, { role: args.role });
    return true;
  },
});

export const deleteItem = mutation({
  args: { token: v.string(), itemId: v.id("items") },
  handler: async (ctx, args) => {
    await requireUser(ctx, args.token, ["admin"]);
    await ctx.db.delete(args.itemId);
    return true;
  },
});

const roleArg = v.union(v.literal("student"), v.literal("staff"), v.literal("security"), v.literal("admin"));

export const createUser = mutation({
  args: {
    token: v.string(),
    fullName: v.string(),
    email: v.string(),
    password: v.string(),
    role: roleArg,
  },
  handler: async (ctx, args) => {
    await requireUser(ctx, args.token, ["admin"]);
    const email = args.email.trim().toLowerCase();
    if (!args.fullName.trim()) throw new ConvexError("الاسم مطلوب");
    if (args.password.length < 6) throw new ConvexError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
    const existing = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) throw new ConvexError("البريد الإلكتروني مسجل مسبقاً");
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

export const updateUser = mutation({
  args: {
    token: v.string(),
    userId: v.id("users"),
    fullName: v.string(),
    email: v.string(),
    role: roleArg,
    password: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await requireUser(ctx, args.token, ["admin"]);
    const target = await ctx.db.get(args.userId);
    if (!target) throw new ConvexError("المستخدم غير موجود");
    const email = args.email.trim().toLowerCase();
    if (!args.fullName.trim()) throw new ConvexError("الاسم مطلوب");
    if (admin._id === target._id && args.role !== "admin") {
      throw new ConvexError("لا يمكنك تغيير دور حسابك الحالي");
    }
    if (email !== target.email) {
      const dup = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", email))
        .unique();
      if (dup) throw new ConvexError("البريد الإلكتروني مسجل مسبقاً");
    }
    const patch: {
      fullName: string;
      email: string;
      role: typeof args.role;
      salt?: string;
      passwordHash?: string;
    } = {
      fullName: args.fullName.trim(),
      email,
      role: args.role,
    };
    if (args.password && args.password.length > 0) {
      if (args.password.length < 6) throw new ConvexError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      const salt = randomHex(16);
      patch.salt = salt;
      patch.passwordHash = await hashPassword(args.password, salt);
    }
    await ctx.db.patch(args.userId, patch);
    return true;
  },
});

export const deleteUser = mutation({
  args: { token: v.string(), userId: v.id("users") },
  handler: async (ctx, args) => {
    const admin = await requireUser(ctx, args.token, ["admin"]);
    if (admin._id === args.userId) throw new ConvexError("لا يمكنك حذف حسابك الحالي");
    const sessions = await ctx.db
      .query("sessions")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();
    for (const s of sessions) await ctx.db.delete(s._id);
    await ctx.db.delete(args.userId);
    return true;
  },
});
