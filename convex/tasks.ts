import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const generateFromEligibility = mutation({
  args: { userId: v.id("users") },

  handler: async (ctx, { userId }) => {
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", q => q.eq("userId", userId))
      .first();

    if (!profile) throw new Error("Profile not found");

    const universities = await ctx.db.query("universities").collect();

    // 🧹 Clear old system tasks
    const old = await ctx.db
      .query("tasks")
      .withIndex("by_user", q => q.eq("userId", userId))
      .collect();

    for (const t of old) {
      if (t.generatedBy === "system") {
        await ctx.db.delete(t._id);
      }
    }

    const tasks = new Set<string>();

    for (const u of universities) {

      if (u.minIELTS && profile.ieltsStatus !== "Completed") {
        tasks.add("Complete IELTS exam");
      }

      if (u.requiresGRE && profile.greStatus !== "Completed") {
        tasks.add("Prepare and complete GRE exam");
      }

      if (profile.budgetRange && profile.budgetRange.max < u.minBudget) {
        tasks.add("Explore scholarships and education loans");
      }

      if (profile.sopStatus !== "Completed") {
        tasks.add("Prepare Statement of Purpose");
      }
    }

    for (const title of tasks) {
      await ctx.db.insert("tasks", {
        userId,
        title,
        description: "System generated blocking requirement",
        status: "pending",
        stage: 2,
        generatedBy: "system",
        createdAt: Date.now(),
      });
    }

    return { created: tasks.size };
  },
});


/* ---------------- GET USER TASKS ---------------- */

export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    return await ctx.db
      .query("tasks")
      .withIndex("by_user", q => q.eq("userId", userId))
      .collect();
  },
});


/* ---------------- TOGGLE TASK ---------------- */

export const toggle = mutation({
  args: { taskId: v.id("tasks") },
  handler: async (ctx, { taskId }) => {
    const task = await ctx.db.get(taskId);
    if (!task) throw new Error("Task not found");

    await ctx.db.patch(taskId, {
      status: task.status === "completed" ? "pending" : "completed",
    });
  },
});
