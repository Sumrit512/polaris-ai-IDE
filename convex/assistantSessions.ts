import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("assistant_sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
  },
});


export const upsert = mutation({
  args: {
    userId: v.id("users"),
    step: v.number(),
    history: v.array(v.any()),
    muted: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("assistant_sessions")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        step: args.step,
        history: args.history,
        muted: args.muted,
        updatedAt: Date.now(), // ✅ server sets it
      });
    } else {
      await ctx.db.insert("assistant_sessions", {
        userId: args.userId,
        step: args.step,
        history: args.history,
        muted: args.muted,
        updatedAt: Date.now(), // ✅ server sets it
      });
    }
  },
});


export const clear = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const existing = await ctx.db
      .query("assistant_sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
    }
  },
});
