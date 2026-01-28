import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    createdAt: v.number(),
  }).index("by_clerkId", ["clerkId"]),

  profiles: defineTable({
    userId: v.id("users"),

    // Academic
    educationLevel: v.optional(v.string()),
    major: v.optional(v.string()),
    graduationYear: v.optional(v.number()),

    // Goals
    targetDegree: v.optional(v.string()),
    fieldOfStudy: v.optional(v.string()),
    targetIntake: v.optional(v.string()),
    preferredCountries: v.optional(v.array(v.string())),

    // Budget
    budgetRange: v.optional(v.string()),
    fundingType: v.optional(v.string()),

    // Readiness
    ieltsStatus: v.optional(v.string()),
    greStatus: v.optional(v.string()),
    sopStatus: v.optional(v.string()),

    completed: v.boolean(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  stages: defineTable({
    userId: v.id("users"),
    currentStage: v.number(), // 1 to 4
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  universities: defineTable({
    name: v.string(),
    country: v.string(),
    avgCost: v.string(), // Low | Medium | High
    competitiveness: v.string(), // Easy | Moderate | Hard | Very Hard
    rankingBand: v.string(),
    programs: v.array(v.string()),
    website: v.optional(v.string()),
    scrapedData: v.optional(v.string()),
  }),

  shortlists: defineTable({
    userId: v.id("users"),
    universityId: v.id("universities"),
    category: v.string(), // dream | target | safe
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_uni", ["userId", "universityId"]),

  locks: defineTable({
    userId: v.id("users"),
    universityId: v.id("universities"),
    lockedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_uni", ["userId", "universityId"]),

  tasks: defineTable({
    userId: v.id("users"),
    title: v.string(),
    description: v.string(),
    status: v.string(), // pending | completed
    stage: v.number(),
    generatedBy: v.string(), // ai | system
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});
