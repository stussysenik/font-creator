import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  fonts: defineTable({
    name: v.string(),
    baseFont: v.string(),
    adjustments: v.any(), // Bezier point overrides
    userId: v.string(),
  }),
});
