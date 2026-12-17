import { mutation, query, MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./lib";
import { Doc, Id } from "./_generated/dataModel";

const itemFields = {
  itemName: v.string(),
  category: v.string(),
  description: v.string(),
  itemDate: v.string(),
  location: v.string(),
};

async function notifyStatusChange(
  ctx: MutationCtx,
  item: Doc<"items">,
  newStatus: "lost" | "found" | "potential_match" | "returned",
  actorId: Id<"users">
) {
  if (item.userId === actorId) return;
  const wasLostSide = item.status === "lost" || item.status === "potential_match";
  let kind: "found_owner" | "returned_owner" | null = null;
  if (newStatus === "found" && wasLostSide) kind = "found_owner";
  else if (newStatus === "returned" && item.status !== "returned") kind = "returned_owner";
  if (!kind) return;
  const k = kind;
  const existing = await ctx.db
    .query("notifications")
    .withIndex("by_user", (q) => q.eq("userId", item.userId))
    .filter((q) => q.and(q.eq(q.field("itemId"), item._id), q.eq(q.field("kind"), k)))
    .first();
  if (existing) return;
  await ctx.db.insert("notifications", { userId: item.userId, itemId: item._id, kind: k, isRead: false });
}

function visibleTo(item: Doc<"items">, user: Doc<"users">) {
  if (user.role === "security" || user.role === "admin") return item;
  const { recipientName, recipientId, recipientPhone, returnNotes, returnedByName, ...safe } = item;
  return safe;
}

type Recipient = { recipientName?: string; recipientId?: string; recipientPhone?: string; returnNotes?: string };

function returnPatch(r: Recipient, actor: Doc<"users">) {
  const recipientName = r.recipientName?.trim();
  const recipientId = r.recipientId?.trim();
  const returnNotes = r.returnNotes?.trim();
  if (!recipientName || !recipientId || !returnNotes) {
    throw new Error("يرجى إدخال اسم المستلم ورقمه وتعليق التسليم");
  }
  return {
    recipientName, recipientId, returnNotes,
    recipientPhone: r.recipientPhone?.trim() || undefined,
    returnedAt: Date.now(),
    returnedByName: actor.fullName,
  };
}

export const reportLost = mutation({
  args: { token: v.string(), ...itemFields },
  handler: async (ctx, { token, ...data }) => {
    const user = await requireUser(ctx, token, ["student", "staff"]);
    const id = await ctx.db.insert("items", { ...data, userId: user._id, status: "lost" });
    await runMatching(ctx, id);
    for (const u of await ctx.db.query("users").collect()) {
      if (u.isActive && (u.role === "security" || u.role === "admin")) {
        await ctx.db.insert("notifications", { userId: u._id, itemId: id, kind: "new_lost", isRead: false });
      }
    }
    return id;
  },
});

export const reportFound = mutation({
  args: { token: v.string(), ...itemFields },
  handler: async (ctx, { token, ...data }) => {
    const user = await requireUser(ctx, token, ["security", "admin"]);
    const id = await ctx.db.insert("items", { ...data, userId: user._id, status: "found" });
    await runMatching(ctx, id);
    return id;
  },
});

export const search = query({
  args: {
    token: v.string(),
    date: v.optional(v.string()),
    searchTerm: v.optional(v.string()),
    category: v.optional(v.string()),
    location: v.optional(v.string()),
    status: v.optional(
      v.union(v.literal("lost"), v.literal("found"), v.literal("potential_match"), v.literal("returned"))
    ),
  },
  handler: async (ctx, args) => {
    const viewer = await requireUser(ctx, args.token);
    const st = args.status;
    const items = st
      ? await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", st)).order("desc").collect()
      : await ctx.db.query("items").order("desc").collect();

    const term = args.searchTerm?.trim().toLowerCase();
    const loc = args.location?.trim().toLowerCase();
    const filtered = items.filter(
      (i) =>
        (!term || i.itemName.toLowerCase().includes(term) || i.description.toLowerCase().includes(term)) &&
        (!args.category || i.category === args.category) &&
        (!loc || i.location.toLowerCase().includes(loc)) &&
        (!args.date || i.itemDate === args.date)
    );

    return await Promise.all(
      filtered.map(async (i) => {
        const firstImg = await ctx.db
          .query("itemImages")
          .withIndex("by_item", (q) => q.eq("itemId", i._id))
          .first();
        let preview_url = "";
        if (firstImg) {
          preview_url = (await ctx.storage.getUrl(firstImg.storageId)) || "";
        }
        return {
          ...visibleTo(i, viewer),
          id: i._id,
          title: i.itemName,
          item_date: i.itemDate,
          preview_url,
        };
      })
    );
  },
});

export const getMine = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const items = await ctx.db
      .query("items")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();

    return items.map((i) => ({
      ...visibleTo(i, user),
      id: i._id,
      title: i.itemName,
      item_date: i.itemDate,
    }));
  },
});

export const getById = query({
  args: { token: v.string(), itemId: v.id("items") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const item = await ctx.db.get(args.itemId);
    if (!item) return null;

    const reporter = await ctx.db.get(item.userId);
    const isPrivileged =
      user && (item.userId === user._id || ["security", "admin"].includes(user.role));

    const images = await ctx.db
      .query("itemImages")
      .withIndex("by_item", (q) => q.eq("itemId", item._id))
      .collect();

    const imageUrls = (
      await Promise.all(images.map((img) => ctx.storage.getUrl(img.storageId)))
    ).filter((url): url is string => Boolean(url));

    return {
      ...visibleTo(item, user),
      id: item._id,
      title: item.itemName,
      item_date: item.itemDate,
      imageUrls,
      reporter: reporter
        ? {
            name: reporter.fullName,
            role: reporter.role,
            email: isPrivileged ? reporter.email : undefined,
          }
        : null,
    };
  },
});

export const getItemById = getById;

export const updateStatus = mutation({
  args: {
    token: v.string(),
    itemId: v.id("items"),
    status: v.union(v.literal("lost"), v.literal("found"), v.literal("potential_match"), v.literal("returned")),
    recipientName: v.optional(v.string()),
    recipientId: v.optional(v.string()),
    recipientPhone: v.optional(v.string()),
    returnNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireUser(ctx, args.token, ["security", "admin"]);
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("العنصر غير موجود");
    const extra = args.status === "returned" ? returnPatch(args, actor) : {};
    await notifyStatusChange(ctx, item, args.status, actor._id);
    await ctx.db.patch(args.itemId, {
      status: args.status,
      ...extra,
    });
    return true;
  },
});

export const markAsFound = mutation({
  args: { token: v.string(), itemId: v.id("items") },
  handler: async (ctx, args) => {
    const actor = await requireUser(ctx, args.token, ["security", "admin"]);
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("العنصر غير موجود");
    if (item.status !== "lost" && item.status !== "potential_match") throw new Error("هذا العنصر ليس بحالة مفقود");
    await notifyStatusChange(ctx, item, "found", actor._id);
    await ctx.db.patch(args.itemId, { status: "found" });
    return true;
  },
});

export const markReturned = mutation({
  args: {
    token: v.string(), itemId: v.id("items"),
    recipientName: v.string(), recipientId: v.string(),
    recipientPhone: v.optional(v.string()), returnNotes: v.string(),
  },
  handler: async (ctx, args) => {
    const actor = await requireUser(ctx, args.token, ["security", "admin"]);
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("العنصر غير موجود");
    await notifyStatusChange(ctx, item, "returned", actor._id);
    await ctx.db.patch(args.itemId, { status: "returned", ...returnPatch(args, actor) });
    return true;
  },
});

export const dashboardStats = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const items = await ctx.db.query("items").collect();
    const count = (s: string) => items.filter((i) => i.status === s).length;
    return {
      lost: count("lost") + count("potential_match"),
      found: count("found"),
      returned: count("returned"),
      mine: items.filter((i) => i.userId === user._id).length,
    };
  },
});

export const getMatches = query({
  args: { token: v.string(), itemId: v.id("items") },
  handler: async (ctx, args) => {
    await requireUser(ctx, args.token);
    const item = await ctx.db.get(args.itemId);
    if (!item) return [];

    const isLostSide = item.status === "lost" || item.status === "potential_match";
    const candidates = isLostSide
      ? await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "found")).collect()
      : [
          ...(await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "lost")).collect()),
          ...(await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "potential_match")).collect()),
        ];

    const matches = [];
    for (const other of candidates) {
      let score = 0;
      if (item.category && item.category.trim().toLowerCase() === other.category.trim().toLowerCase()) {
        score += 40;
      }
      if (item.location && other.location) {
        const locA = item.location.trim().toLowerCase();
        const locB = other.location.trim().toLowerCase();
        if (locA === locB) score += 25;
        else if (locA.includes(locB) || locB.includes(locA)) score += 18;
      }
      if (item.itemDate && other.itemDate) {
        const diffDays = Math.abs(new Date(item.itemDate).getTime() - new Date(other.itemDate).getTime()) / 86400000;
        if (diffDays <= 2) score += 20;
        else if (diffDays <= 7) score += 14;
        else if (diffDays <= 14) score += 8;
        else if (diffDays <= 30) score += 4;
      }
      const wordsA = new Set(item.itemName.toLowerCase().split(/\s+/).filter((w) => w.length > 2));
      const wordsB = new Set(other.itemName.toLowerCase().split(/\s+/).filter((w) => w.length > 2));
      let common = 0;
      wordsA.forEach((w) => {
        if (wordsB.has(w)) common++;
      });
      score += Math.min(10, common * 5);

      if (item.category === other.category && score >= 54) {
        matches.push({
          otherId: other._id,
          itemName: other.itemName,
          category: other.category,
          location: other.location,
          itemDate: other.itemDate,
          status: other.status,
          score: Math.min(100, Math.round(score)),
        });
      }
    }

    return matches.sort((a, b) => b.score - a.score);
  },
});

export const generateUploadUrl = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    await requireUser(ctx, args.token);
    return await ctx.storage.generateUploadUrl();
  },
});

export const saveItemImages = mutation({
  args: {
    token: v.string(),
    itemId: v.id("items"),
    storageIds: v.array(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const item = await ctx.db.get(args.itemId);
    if (!item) throw new Error("العنصر غير موجود");
    if (item.userId !== user._id && !["security", "admin"].includes(user.role)) {
      throw new Error("ليس لديك صلاحية لإضافة صور لهذا العنصر");
    }
    if (args.storageIds.length > 4) throw new Error("الحد الأقصى 4 صور");
    for (const storageId of args.storageIds) {
      await ctx.db.insert("itemImages", {
        itemId: args.itemId,
        storageId,
      });
    }
    return true;
  },
});

function scoreMatch(a: Doc<"items">, b: Doc<"items">): number {
  let score = 0;
  if (a.category && a.category.trim().toLowerCase() === b.category.trim().toLowerCase()) score += 40;
  if (a.location && b.location) {
    const x = a.location.trim().toLowerCase();
    const y = b.location.trim().toLowerCase();
    if (x === y) score += 25;
    else if (x.includes(y) || y.includes(x)) score += 18;
  }
  if (a.itemDate && b.itemDate) {
    const d = Math.abs(new Date(a.itemDate).getTime() - new Date(b.itemDate).getTime()) / 86400000;
    if (d <= 2) score += 20;
    else if (d <= 7) score += 14;
    else if (d <= 14) score += 8;
    else if (d <= 30) score += 4;
  }
  const wa = new Set(a.itemName.toLowerCase().split(/\s+/).filter((w) => w.length > 2));
  const wb = new Set(b.itemName.toLowerCase().split(/\s+/).filter((w) => w.length > 2));
  let common = 0;
  wa.forEach((w) => {
    if (wb.has(w)) common++;
  });
  return score + Math.min(10, common * 5);
}

export const matchCount = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx, args.token);
    const lost = [
      ...(await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "lost")).collect()),
      ...(await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "potential_match")).collect()),
    ];
    const found = await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "found")).collect();
    const privileged = user.role === "security" || user.role === "admin";
    const base = privileged ? found : lost.filter((i) => i.userId === user._id);
    const others = privileged ? lost : found;
    return base.filter((i) => others.some((o) => i.category === o.category && scoreMatch(i, o) >= 54)).length;
  },
});

async function notifyOnce(
  ctx: MutationCtx,
  userId: Id<"users">,
  itemId: Id<"items">,
  otherItemId: Id<"items">,
  kind: "match_owner" | "match_security"
) {
  const existing = await ctx.db
    .query("notifications")
    .withIndex("by_user", (q) => q.eq("userId", userId))
    .filter((q) =>
      q.and(q.eq(q.field("itemId"), itemId), q.eq(q.field("otherItemId"), otherItemId), q.eq(q.field("kind"), kind))
    )
    .first();
  if (existing) return;
  await ctx.db.insert("notifications", { userId, itemId, otherItemId, kind, isRead: false });
}

async function runMatching(ctx: MutationCtx, itemId: Id<"items">): Promise<number> {
  const item = await ctx.db.get(itemId);
  if (!item) return 0;
  const isFound = item.status === "found";
  const candidates = isFound
    ? [
        ...(await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "lost")).collect()),
        ...(await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "potential_match")).collect()),
      ]
    : await ctx.db.query("items").withIndex("by_status", (q) => q.eq("status", "found")).collect();

  let count = 0;
  for (const other of candidates) {
    const lostItem = isFound ? other : item;
    const foundItem = isFound ? item : other;
    if (lostItem.category !== foundItem.category || scoreMatch(lostItem, foundItem) < 54) continue;
    count++;
    if (lostItem.status === "lost") {
      await ctx.db.patch(lostItem._id, { status: "potential_match" });
    }
    await notifyOnce(ctx, lostItem.userId, lostItem._id, foundItem._id, "match_owner");
    await notifyOnce(ctx, foundItem.userId, foundItem._id, lostItem._id, "match_security");
  }
  return count;
}

export const updateItem = mutation({
  args: { token: v.string(), itemId: v.id("items"), ...itemFields },
  handler: async (ctx, { token, itemId, ...data }) => {
    await requireUser(ctx, token, ["admin"]);
    const item = await ctx.db.get(itemId);
    if (!item) throw new Error("العنصر غير موجود");
    if (!data.itemName.trim()) throw new Error("اسم العنصر مطلوب");
    await ctx.db.patch(itemId, {
      itemName: data.itemName.trim(),
      category: data.category,
      description: data.description.trim(),
      itemDate: data.itemDate,
      location: data.location.trim(),
    });
    return true;
  },
});

export const publicStats = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("items").collect();
    const count = (st: string) => items.filter((i) => i.status === st).length;
    return {
      total: items.length,
      returned: count("returned"),
      found: count("found"),
      matching: count("potential_match"),
    };
  },
});
