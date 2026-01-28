import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("stages")
      .withIndex("by_user", q => q.eq("userId", userId))
      .first();
  },
});

export const set = mutation({
  args: { userId: v.id("users"), stage: v.number() },
  handler: async (ctx, { userId, stage }) => {
    const existing = await ctx.db
      .query("stages")
      .withIndex("by_user", q => q.eq("userId", userId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, { currentStage: stage, updatedAt: Date.now() });
    } else {
      await ctx.db.insert("stages", { userId, currentStage: stage, updatedAt: Date.now() });
    }
  },
});
