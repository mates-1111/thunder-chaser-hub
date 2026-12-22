import { defineMcp } from "@lovable.dev/mcp-js";
import listActiveAlerts from "./tools/list-active-alerts";
import getRadarFrames from "./tools/get-radar-frames";

export default defineMcp({
  name: "storm-buddy",
  title: "Storm Buddy",
  version: "0.1.0",
  instructions:
    "Public read-only tools for Bouřkář CZ. Use `list_active_alerts` to read up to 100 most recent active storm/weather alerts for Czechia. Use `get_radar_frames` to fetch the ČHMÚ radar frame timeline (past + nowcast). No authentication is required; these tools are intended for anyone on the internet. Subscriber data and admin actions are not exposed.",
  tools: [listActiveAlerts, getRadarFrames],
});
