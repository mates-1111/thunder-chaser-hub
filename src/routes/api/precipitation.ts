import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { createForecastGrid, FORECAST_MODELS } from "@/lib/precipitation";

const requestSchema = z.object({
  model: z.enum(["aladin", "ecmwf", "gfs"]),
  lat: z.coerce.number().min(48.5).max(51.1).optional(),
  lng: z.coerce.number().min(12.05).max(18.9).optional(),
}).refine((data) => (data.lat === undefined) === (data.lng === undefined));
const seriesSchema = z.object({
  hourly: z.object({
    time: z.array(z.number()).length(48),
    precipitation: z.array(z.number().nullable()).length(48),
    temperature_2m: z.array(z.number().nullable()).length(48),
  }),
});

export const Route = createFileRoute("/api/precipitation")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const input = requestSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
        if (!input.success) return Response.json({ message: "Neplatný model nebo poloha mimo ČR." }, { status: 400 });
        const { model, lat, lng } = input.data;
        const points = lat !== undefined && lng !== undefined ? [{ lat, lng }] : createForecastGrid();
        const params = new URLSearchParams({
          latitude: points.map((point) => point.lat).join(","),
          longitude: points.map((point) => point.lng).join(","),
          hourly: "precipitation,temperature_2m", forecast_hours: "48",
          timeformat: "unixtime", models: FORECAST_MODELS[model].api,
        });
        try {
          const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
            signal: AbortSignal.timeout(25000), headers: { accept: "application/json" },
          });
          if (!response.ok) return Response.json({ message: response.status === 429
            ? "Open-Meteo dosáhlo limitu požadavků. Zkuste to prosím později."
            : `Model ${FORECAST_MODELS[model].label} je nyní nedostupný. Zkuste jiný model.` }, { status: 503 });
          const raw: unknown = await response.json();
          const data = z.array(seriesSchema).length(points.length).parse(Array.isArray(raw) ? raw : [raw]);
          return Response.json({ model, points: data.map((series, index) => ({
            ...points[index], times: series.hourly.time,
            precipitation: series.hourly.precipitation, temperature: series.hourly.temperature_2m,
          })) }, { headers: { "cache-control": "public, max-age=900, stale-while-revalidate=900" } });
        } catch (error) {
          console.error("Precipitation forecast unavailable", error);
          return Response.json({ message: "Předpověď se nepodařilo načíst. Zkuste to znovu." }, { status: 503 });
        }
      },
    },
  },
});