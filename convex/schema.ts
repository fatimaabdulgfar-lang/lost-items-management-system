import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const role = v.union(
  v.literal("student"),
  v.literal("staff"),
  v.literal("security"),
  v.literal("admin")
);

const status = v.union(
  v.literal("lost"),
  v.literal("found"),
  v.literal("potential_match"),
  v.literal("returned")
);

export default defineSchema({
  users: defineTable({
    fullName: v.string(),
    email: v.string(),
    passwordHash: v.string(),
    salt: v.string(),
    role,
    isActive: v.boolean(),
  }).index("by_email", ["email"]),

  sessions: defineTable({
    userId: v.id("users"),
    token: v.string(),
    expiresAt: v.number(),
  }).index("by_token", ["token"]),

  items: defineTable({
    userId: v.id("users"),
    itemName: v.string(),
    category: v.string(),
    description: v.string(),
    itemDate: v.string(),
    location: v.string(),
    status,
    recipientName: v.optional(v.string()),
    recipientId: v.optional(v.string()),
    recipientPhone: v.optional(v.string()),
    returnNotes: v.optional(v.string()),
    returnedAt: v.optional(v.number()),
    returnedByName: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_user", ["userId"]),

  itemImages: defineTable({
    itemId: v.id("items"),
    storageId: v.id("_storage"),
  }).index("by_item", ["itemId"]),

  notifications: defineTable({
    userId: v.id("users"),
    itemId: v.id("items"),
    otherItemId: v.optional(v.id("items")),
    kind: v.union(
      v.literal("match_owner"),
      v.literal("match_security"),
      v.literal("found_owner"),
      v.literal("returned_owner"),
      v.literal("new_lost")
    ),
    isRead: v.boolean(),
  }).index("by_user", ["userId"]),

  matchRecords: defineTable({
    lostItemId: v.id("items"),
    foundItemId: v.id("items"),
    matchScore: v.number(),
    status: v.union(
      v.literal("possible"),
      v.literal("confirmed"),
      v.literal("rejected")
    ),
  }).index("by_status", ["status"]),
});