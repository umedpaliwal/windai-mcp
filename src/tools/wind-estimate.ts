// =============================================================================
// wind-estimate.ts — Free wind resource estimate tool
//
// Uses Open-Meteo Historical API (no API key required).
// Returns mean wind speed, IEC class, wind quality, and monthly breakdown.
// =============================================================================

import { fetchWindData } from "../lib/wind-math.js";

export const windEstimateToolDef = {
  name: "get_wind_estimate",
  description:
    "Get an approximate wind resource estimate for any location on Earth. " +
    "Returns mean wind speed, IEC wind class, wind quality assessment, " +
    "monthly wind speeds, and wind power density. " +
    "Uses 3 years of historical reanalysis data (2021-2023). " +
    "Free, no API key required.",
  inputSchema: {
    type: "object" as const,
    properties: {
      latitude: {
        type: "number",
        description: "Latitude of the site (-90 to 90)",
      },
      longitude: {
        type: "number",
        description: "Longitude of the site (-180 to 180)",
      },
      hub_height: {
        type: "number",
        description:
          "Hub height in meters (default: 100). Typical range: 60-170m.",
      },
    },
    required: ["latitude", "longitude"],
  },
};

export async function handleWindEstimate(args: Record<string, unknown>) {
  const latitude = args.latitude as number;
  const longitude = args.longitude as number;
  const hubHeight = (args.hub_height as number) ?? 100;

  // Validate inputs
  if (latitude < -90 || latitude > 90) {
    return {
      content: [
        {
          type: "text" as const,
          text: "Error: latitude must be between -90 and 90.",
        },
      ],
      isError: true,
    };
  }
  if (longitude < -180 || longitude > 180) {
    return {
      content: [
        {
          type: "text" as const,
          text: "Error: longitude must be between -180 and 180.",
        },
      ],
      isError: true,
    };
  }
  if (hubHeight < 1 || hubHeight > 300) {
    return {
      content: [
        {
          type: "text" as const,
          text: "Error: hub_height must be between 1 and 300 meters.",
        },
      ],
      isError: true,
    };
  }

  try {
    const data = await fetchWindData(latitude, longitude, hubHeight);

    const monthNames = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    const monthlyBreakdown = data.monthlyMeanSpeeds
      .map((speed, i) => `  ${monthNames[i]}: ${speed} m/s`)
      .join("\n");

    const result = {
      location: { latitude, longitude },
      hub_height_m: hubHeight,
      mean_wind_speed_ms: data.hubHeightSpeed,
      mean_speed_10m_ms: data.meanSpeed10m,
      mean_speed_100m_ms: data.meanSpeed100m,
      shear_exponent: data.shearExponent,
      iec_wind_class: data.iecClass,
      wind_quality: data.windQuality,
      wind_power_density_wm2: data.windPowerDensityValue,
      monthly_mean_speeds_ms: data.monthlyMeanSpeeds,
      data_points_analyzed: data.dataPoints,
      data_source: "Open-Meteo ERA5 Historical Reanalysis (2021-2023)",
    };

    const text =
      `Wind Resource Estimate\n` +
      `======================\n` +
      `Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}\n` +
      `Hub Height: ${hubHeight}m\n\n` +
      `Mean Wind Speed: ${data.hubHeightSpeed} m/s\n` +
      `IEC Wind Class: ${data.iecClass}\n` +
      `Wind Quality: ${data.windQuality}\n` +
      `Wind Power Density: ${data.windPowerDensityValue} W/m2\n` +
      `Shear Exponent: ${data.shearExponent}\n\n` +
      `Monthly Mean Wind Speeds (at ${hubHeight}m):\n` +
      `${monthlyBreakdown}\n\n` +
      `Data: ${data.dataPoints.toLocaleString()} hourly observations from ERA5 (2021-2023)\n\n` +
      `---\n` +
      `This is a free estimate based on reanalysis data. ` +
      `For detailed hourly ML predictions, capacity factor, AEP (annual energy production), ` +
      `P50/P90, and bankable assessment reports from our deep learning model trained on ` +
      `10M+ real wind farm observations:\n` +
      `https://windai.tech/predict?lat=${latitude}&lon=${longitude}&utm_source=mcp\n\n` +
      JSON.stringify(result, null, 2);

    return {
      content: [{ type: "text" as const, text }],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text" as const,
          text: `Error fetching wind data: ${message}`,
        },
      ],
      isError: true,
    };
  }
}
