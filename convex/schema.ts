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

  completed: v.boolean(),
  updatedAt: v.number(),
}).index("by_user", ["userId"]),


assistant_sessions: defineTable({
  userId: v.id("users"),
  step: v.number(),
  history: v.array(v.any()),
  muted: v.boolean(),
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

  degreeLevels: v.array(v.string()),     // ["Bachelor","Master"]
  programs: v.array(v.string()),         // ["Computer Science","Business"]

  minBudget: v.number(),                  // INR per year
  minIELTS: v.optional(v.number()),       // eg 6.5
  requiresGRE: v.boolean(),

  rankingBand: v.string(),                // Top 50 | 100 | 500
  competitiveness: v.string(),            // Easy | Moderate | Hard

  website: v.optional(v.string()),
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

  status: v.string(),        // pending | completed
  stage: v.number(),         // onboarding | eligibility | application | visa
  generatedBy: v.string(),   // system | ai | user

  createdAt: v.number(),
})
  .index("by_user", ["userId"]),


});
