import { z } from "zod";
import { reportDate, type ReportInput } from "./validation";

export const laReference = {
  dataset: "era5_land",
  timezone: "America/Los_Angeles",
  requestedLatitude: 34.0522,
  requestedLongitude: -118.2437,
} as const;

const dailyResponse = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.literal(laReference.timezone),
  daily_units: z.object({
    temperature_2m_min: z.literal("°C"),
    temperature_2m_max: z.literal("°C"),
  }),
  daily: z.object({
    time: z.array(reportDate).length(1),
    temperature_2m_min: z.array(z.number()).length(1),
    temperature_2m_max: z.array(z.number()).length(1),
  }),
});

export async function fetchLaWeather(date: string, request = fetch) {
  reportDate.parse(date);
  const url = new URL("https://archive-api.open-meteo.com/v1/archive");
  url.search = new URLSearchParams({
    latitude: String(laReference.requestedLatitude),
    longitude: String(laReference.requestedLongitude),
    start_date: date,
    end_date: date,
    daily: "temperature_2m_min,temperature_2m_max",
    timezone: laReference.timezone,
    models: laReference.dataset,
    temperature_unit: "celsius",
  }).toString();
  const response = await request(url, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Open-Meteo returned HTTP ${response.status} for ${date}.`);

  const { latitude, longitude, daily } = dailyResponse.parse(await response.json());
  const [minimumC] = daily.temperature_2m_min;
  const [maximumC] = daily.temperature_2m_max;
  if (daily.time[0] !== date || minimumC > maximumC) throw new Error(`Invalid LA weather for ${date}.`);

  return {
    reportDate: date, ...laReference, gridLatitude: latitude, gridLongitude: longitude, minimumC, maximumC,
    fetchedAt: new Date(),
  };
}

export function fahrenheit(celsius: number) {
  return celsius * 9 / 5 + 32;
}

export function dailyComparison(
  report: Pick<ReportInput, "temperatureF" | "temperatureKind">,
  reference: Pick<Awaited<ReturnType<typeof fetchLaWeather>>, "minimumC" | "maximumC">,
) {
  if (report.temperatureF === null) return null;
  let referenceC: number;
  if (report.temperatureKind === "high") referenceC = reference.maximumC;
  else if (report.temperatureKind === "low") referenceC = reference.minimumC;
  else return null;

  const deltaF = report.temperatureF - fahrenheit(referenceC);
  return { deltaF, largeDifference: Math.abs(deltaF) >= 10, metric: report.temperatureKind };
}
