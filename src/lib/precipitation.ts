export const FORECAST_MODELS = {
  aladin: { label: "ALADIN", api: "chmi_aladin_seamless" },
  ecmwf: { label: "ECMWF", api: "ecmwf_ifs025" },
  gfs: { label: "GFS", api: "gfs_seamless" },
} as const;
export type ForecastModel = keyof typeof FORECAST_MODELS;
export const FORECAST_BOUNDS: [[number, number], [number, number]] = [[48.5, 12.05], [51.1, 18.9]];
export const GRID_COLUMNS = 15;
export const GRID_ROWS = 10;
export type ForecastPoint = { lat: number; lng: number };
export type ForecastSeries = ForecastPoint & {
  times: number[];
  precipitation: (number | null)[];
  temperature: (number | null)[];
};
export const PRECIPITATION_LEGEND = [
  { min: 0.1, color: "#93c5fd", label: "0,1–1" },
  { min: 1, color: "#3b82f6", label: "1–2,5" },
  { min: 2.5, color: "#2563eb", label: "2,5–5" },
  { min: 5, color: "#4338ca", label: "5–10" },
  { min: 10, color: "#9333ea", label: "10+" },
];

export function precipitationColor(value: number | null | undefined): string | null {
  if (value == null || !Number.isFinite(value) || value < 0.1) return null;
  return [...PRECIPITATION_LEGEND].reverse().find((step) => value >= step.min)?.color ?? null;
}

export function createForecastGrid(): ForecastPoint[] {
  const [[south, west], [north, east]] = FORECAST_BOUNDS;
  return Array.from({ length: GRID_ROWS * GRID_COLUMNS }, (_, index) => ({
    lat: Number((south + (Math.floor(index / GRID_COLUMNS) + 0.5) * (north - south) / GRID_ROWS).toFixed(4)),
    lng: Number((west + (index % GRID_COLUMNS + 0.5) * (east - west) / GRID_COLUMNS).toFixed(4)),
  }));
}

export function forecastTime(time: number): string {
  return new Date(time * 1000).toLocaleString("cs-CZ", {
    timeZone: "Europe/Prague", weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export async function loadPrecipitation(model: ForecastModel, signal: AbortSignal, point?: ForecastPoint): Promise<ForecastSeries[]> {
  const params = new URLSearchParams({ model });
  if (point) {
    params.set("lat", point.lat.toFixed(4));
    params.set("lng", point.lng.toFixed(4));
  }
  const response = await fetch(`/api/precipitation?${params}`, { signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message ?? "Předpověď se nepodařilo načíst.");
  return data.points;
}