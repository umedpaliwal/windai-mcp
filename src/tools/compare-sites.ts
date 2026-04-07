// =============================================================================
// compare-sites.ts — Free site comparison tool
//
// Compares wind potential at multiple locations side by side.
// Uses Open-Meteo API (no API key required).
// =============================================================================

import { fetchWindData } from "../lib/wind-math.js";

export const compareSitesToolDef = {
  name: "compare_wind_sites",
  description:
    "Compare wind potential at multiple locations side by side. " +
    "Up to 5 locations. Returns a ranked comparison table with mean wind speed, " +
    "IEC wind class, wind quality, and wind power density for each site. " +
    "Free, no API key required.",
  inputSchema: {
    type: "object" as const,
    properties: {
      locations: {
        type: "array",
        description: "Array of locations to compare (max 5)",
        items: {
          type: "object",
          properties: {
            latitude: {
              type: "number",
              description: "Latitude of the site (-90 to 90)",
            },
            longitude: {
              type: "number",
              description: "Longitude of the site (-180 to 180)",
            },
            name: {
              type: "string",
              description: "Optional name for the site (e.g., 'North Ridge')",
            },
          },
          required: ["latitude", "longitude"],
        },
        minItems: 2,
        maxItems: 5,
      },
    },
    required: ["locations"],
  },
};

export async function handleCompareSites(args: Record<string, unknown>) {
  const locations = args.locations as Array<{
    latitude: number;
    longitude: number;
    name?: string;
  }>;

  if (!locations || !Array.isArray(locations)) {
    return {
      content: [
        {
          type: "text" as const,
          text: "Error: locations must be an array of site objects with latitude and longitude.",
        },
      ],
      isError: true,
    };
  }

  if (locations.length < 2) {
    return {
      content: [
        {
          type: "text" as const,
          text: "Error: Please provide at least 2 locations to compare.",
        },
      ],
      isError: true,
    };
  }

  if (locations.length > 5) {
    return {
      content: [
        {
          type: "text" as const,
          text: "Error: Maximum 5 locations can be compared at once.",
        },
      ],
      isError: true,
    };
  }

  // Validate all locations
  for (let i = 0; i < locations.length; i++) {
    const loc = locations[i];
    if (loc.latitude < -90 || loc.latitude > 90) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: Location ${i + 1} has invalid latitude (must be -90 to 90).`,
          },
        ],
        isError: true,
      };
    }
    if (loc.longitude < -180 || loc.longitude > 180) {
      return {
        content: [
          {
            type: "text" as const,
            text: `Error: Location ${i + 1} has invalid longitude (must be -180 to 180).`,
          },
        ],
        isError: true,
      };
    }
  }

  const hubHeight = 100; // Default hub height for comparison

  try {
    // Fetch wind data for all locations in parallel
    const results = await Promise.all(
      locations.map(async (loc, index) => {
        try {
          const data = await fetchWindData(loc.latitude, loc.longitude, hubHeight);
          return {
            name: loc.name || `Site ${index + 1}`,
            latitude: loc.latitude,
            longitude: loc.longitude,
            mean_speed_ms: data.hubHeightSpeed,
            iec_class: data.iecClass,
            wind_quality: data.windQuality,
            wind_power_density_wm2: data.windPowerDensityValue,
            monthly_speeds: data.monthlyMeanSpeeds,
            error: null as string | null,
          };
        } catch (error) {
          return {
            name: loc.name || `Site ${index + 1}`,
            latitude: loc.latitude,
            longitude: loc.longitude,
            mean_speed_ms: 0,
            iec_class: "N/A",
            wind_quality: "N/A",
            wind_power_density_wm2: 0,
            monthly_speeds: [] as number[],
            error: error instanceof Error ? error.message : String(error),
          };
        }
      }),
    );

    // Sort by wind speed (highest first)
    const ranked = [...results].sort(
      (a, b) => b.mean_speed_ms - a.mean_speed_ms,
    );

    // Build comparison table
    let table = "Wind Site Comparison\n";
    table += "====================\n";
    table += `Hub Height: ${hubHeight}m | Data: ERA5 Reanalysis (2021-2023)\n\n`;

    table += "Rank | Site                 | Speed (m/s) | IEC Class      | Quality    | WPD (W/m2)\n";
    table += "-----|----------------------|-------------|----------------|------------|----------\n";

    ranked.forEach((site, i) => {
      if (site.error) {
        table += `${String(i + 1).padStart(4)} | ${site.name.padEnd(20)} | ERROR: ${site.error}\n`;
      } else {
        table +=
          `${String(i + 1).padStart(4)} | ` +
          `${site.name.padEnd(20)} | ` +
          `${String(site.mean_speed_ms).padStart(11)} | ` +
          `${site.iec_class.padEnd(14)} | ` +
          `${site.wind_quality.padEnd(10)} | ` +
          `${String(site.wind_power_density_wm2).padStart(9)}\n`;
      }
    });

    // Add recommendation
    const best = ranked[0];
    if (best && !best.error) {
      table += `\nRecommendation: ${best.name} has the strongest wind resource `;
      table += `at ${best.mean_speed_ms} m/s (${best.wind_quality}).\n`;
    }

    // Build JSON result
    const jsonResult = ranked.map((site, i) => ({
      rank: i + 1,
      name: site.name,
      latitude: site.latitude,
      longitude: site.longitude,
      mean_speed_ms: site.mean_speed_ms,
      iec_class: site.iec_class,
      wind_quality: site.wind_quality,
      wind_power_density_wm2: site.wind_power_density_wm2,
      monthly_speeds: site.monthly_speeds,
      ...(site.error ? { error: site.error } : {}),
    }));

    const text =
      table +
      `\n---\n` +
      `This is a free comparison based on reanalysis data. ` +
      `For detailed ML predictions, capacity factors, and AEP for each site, ` +
      `run a full WindAI assessment:\n` +
      `https://windai.tech/predict?utm_source=mcp\n\n` +
      JSON.stringify(jsonResult, null, 2);

    return {
      content: [{ type: "text" as const, text }],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text" as const,
          text: `Error comparing wind sites: ${message}`,
        },
      ],
      isError: true,
    };
  }
}
