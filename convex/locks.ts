import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const lock = mutation({
  args: {
    userId: v.id("users"),
    universityId: v.id("universities"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("locks", {
      ...args,
      lockedAt: Date.now(),
    });
  },
});
