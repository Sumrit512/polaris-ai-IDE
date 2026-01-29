import { query } from "./_generated/server";
import { v } from "convex/values";

export const matchUniversities = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", q => q.eq("userId", userId))
      .first();

    if (!profile) return [];

    // 🚫 HARD STOP — ensures TS safety
    if (
      !profile.targetDegree ||
      !profile.fieldOfStudy ||
      !profile.preferredCountries ||
      !profile.budgetRange
    ) {
      return [];
    }

    const targetDegree = profile.targetDegree;
    const field = profile.fieldOfStudy;
    const countries = profile.preferredCountries;
    const budget = profile.budgetRange;
    const ielts = profile.ieltsStatus;
    const gre = profile.greStatus;

    const universities = await ctx.db.query("universities").collect();

    return universities.filter(u => {

      if (!u.degreeLevels.includes(targetDegree)) return false;
      if (!u.programs.includes(field)) return false;
      if (!countries.includes(u.country)) return false;

      if (budget.max < u.minBudget) return false;

      if (u.minIELTS && ielts !== "Completed") return false;
      if (u.requiresGRE && gre !== "Completed") return false;

      return true;
    });
  },
});
