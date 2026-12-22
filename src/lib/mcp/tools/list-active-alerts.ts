import { defineTool } from "@lovable.dev/mcp-js";
import { supabaseAnon } from "../supabase";
import { z } from "zod";

export default defineTool({
  name: "list_active_alerts",
  title: "List active storm alerts",
  description:
    "Return currently active weather/storm alerts published on Bouřkář CZ (level 1–5, description, target city, optional geographic radius). Public data — same info shown on the website.",
  inputSchema: {
    type: z
      .enum(["all", "long", "short"])
      .optional()
      .describe("Filter by alert type. 'long' = long-range forecast, 'short' = short-range storm. Defaults to all."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ type }) => {
    const supabase = supabaseAnon();
    let query = supabase.from("alerts")
      .select("id,type,level,name,description,city,lat,lng,radius_km,starts_at,expires_at,created_at")
      .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
      .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(100);
    if (type && type !== "all") query = query.eq("type", type);
    const { data, error } = await query;
    if (error) {
      return { content: [{ type: "text", text: `Query error: ${error.message}` }], isError: true };
    }
    const now = Date.now();
    const active = (data ?? []).filter(
      (a: { expires_at: string | null }) => !a.expires_at || new Date(a.expires_at).getTime() > now,
    );
    return {
      content: [{ type: "text", text: JSON.stringify(active) }],
      structuredContent: { alerts: active.map((alert) => ({ ...alert })), count: active.length, limit: 100 },
    };
  },
});
