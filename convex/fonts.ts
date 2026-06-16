import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const listFonts = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("fonts").collect();
  },
});

export const saveFont = mutation({
  args: {
    name: v.string(),
    baseFont: v.string(),
    adjustments: v.any(),
    userId: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("fonts", args);
  },
});
