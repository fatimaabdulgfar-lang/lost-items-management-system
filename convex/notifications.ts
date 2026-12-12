import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./lib";

export const list = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(30);
    const out = [];
    for (const n of rows) {
      const item = await ctx.db.get(n.itemId);
      if (!item) continue;
      const other = n.otherItemId ? await ctx.db.get(n.otherItemId) : null;
      if (n.otherItemId && !other) continue;
      out.push({
        id: n._id,
        kind: n.kind,
        isRead: n.isRead,
        createdAt: n._creationTime,
        itemId: n.itemId,
        itemName: item.itemName,
        otherItemId: n.otherItemId,
        otherName: other ? other.itemName : "",
      });
    }
    return out;
  },
});

export const markAllRead = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    for (const n of rows) {
      if (!n.isRead) await ctx.db.patch(n._id, { isRead: true });
    }
    return true;
  },
});
