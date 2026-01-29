import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/* ---------------- GET ---------------- */

export const get = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("profiles")
      .withIndex("by_user", q => q.eq("userId", args.userId))
      .first();
  },
});

/* ---------------- SHARED VALIDATOR ---------------- */

const profilePatch = v.object({
  // Academic
  highestEducation: v.optional(v.string()),
  major: v.optional(v.string()),
  completionYear: v.optional(v.number()),

  // Goals
  targetDegree: v.optional(v.string()),
  fieldOfStudy: v.optional(v.string()),
  plannedStart: v.optional(v.string()),
  preferredCountries: v.optional(v.array(v.string())),

  // Budget ✅ UPDATED
  budgetRange: v.optional(
    v.object({
      min: v.number(), // INR
      max: v.number(), // INR
    })
  ),
  fundingType: v.optional(v.string()),

  // Readiness
  ieltsStatus: v.optional(v.string()),
  greStatus: v.optional(v.string()),
  sopStatus: v.optional(v.string()),

  // Onboarding system
  onboardingStep: v.optional(v.number()),
  onboardingMode: v.optional(v.string()),

  completed: v.optional(v.boolean()),
});

/* ---------------- UPSERT ---------------- */

export const upsert = mutation({
  args: {
    userId: v.id("users"),
    data: profilePatch,
  },
  handler: async (ctx, { userId, data }) => {
    const existing = await ctx.db
      .query("profiles")
      .withIndex("by_user", q => q.eq("userId", userId))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        ...data,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    return await ctx.db.insert("profiles", {
      userId,
      completed: false,
      updatedAt: Date.now(),
      ...data,
    });
  },
});

/* ---------------- MARK COMPLETED ---------------- */

export const markCompleted = mutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", q => q.eq("userId", userId))
      .first();

    if (!profile) throw new Error("Profile not found");

    await ctx.db.patch(profile._id, {
      completed: true,
      onboardingStep: 4,
      updatedAt: Date.now(),
    });
  },
});
