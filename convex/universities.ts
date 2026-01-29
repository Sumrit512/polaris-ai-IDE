import { query } from "./_generated/server";
import { v } from "convex/values";

export const matchForUser = query({
  args: { userId: v.id("users") },

  handler: async (ctx, { userId }) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", q => q.eq("userId", userId))
      .first();

    if (!profile) return [];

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

    const universities = await ctx.db.query("universities").collect();

    return universities.map((u) => {
      const reasons: string[] = [];

      if (!u.degreeLevels.includes(targetDegree))
        reasons.push("Degree not supported");

      if (!u.programs.includes(field))
        reasons.push("Program not offered");

      if (!countries.includes(u.country))
        reasons.push("Country not preferred");

      if (budget.max < u.minBudget)
        reasons.push("Budget too low");

      if (u.minIELTS && ielts !== "Completed")
        reasons.push("IELTS not completed");

      return {
        ...u,
        eligible: reasons.length === 0,
        reasons,
      };
    });
  },
});
