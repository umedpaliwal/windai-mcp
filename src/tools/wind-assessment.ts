// =============================================================================
// wind-assessment.ts — Paid full AI-powered wind resource assessment tool
//
// Proxies to the WindAI API at windai.tech/api/predict.
// Requires a WindAI API key (Bearer token auth).
// =============================================================================

const WINDAI_API_URL = "https://windai.tech/api/predict";

export const windAssessmentToolDef = {
  name: "get_wind_farm_assessment",
  description:
    "Run a full WindAI AI-powered wind resource assessment using our deep learning model " +
    "trained on 10M+ hourly observations from 289 wind farms. " +
    "Returns hourly capacity factors (8,760+ hours), AEP, P50/P90, monthly and diurnal profiles, " +
    "and comprehensive wind farm performance metrics. " +
    "Requires a WindAI API key (get one at https://windai.tech/account).",
  inputSchema: {
    type: "object" as const,
    properties: {
      latitude: {
        type: "number",
        description: "Latitude of the wind farm site (-90 to 90)",
      },
      longitude: {
        type: "number",
        description: "Longitude of the wind farm site (-180 to 180)",
      },
      hub_height: {
        type: "number",
        description: "Turbine hub height in meters (default: 100)",
      },
      rated_power: {
        type: "number",
        description: "Turbine rated power in kW (e.g., 3000 for a 3 MW turbine)",
      },
      rotor_diameter: {
        type: "number",
        description: "Rotor diameter in meters (e.g., 126)",
      },
      swept_area: {
        type: "number",
        description:
          "Swept area in m2. If not provided, calculated from rotor_diameter.",
      },
      turbines_count: {
        type: "number",
        description: "Number of turbines in the wind farm (default: 1)",
      },
      total_power: {
        type: "number",
        description:
          "Total farm rated power in kW. If not provided, calculated as rated_power * turbines_count.",
      },
      api_key: {
        type: "string",
        description:
          "WindAI API key (starts with 'wai_'). Get one at https://windai.tech/account",
      },
    },
    required: ["latitude", "longitude", "api_key"],
  },
};

export async function handleWindAssessment(args: Record<string, unknown>) {
  const apiKey = args.api_key as string | undefined;

  // Check for API key
  if (!apiKey || !apiKey.trim()) {
    return {
      content: [
        {
          type: "text" as const,
          text:
            "This tool requires a WindAI API key to run a full AI-powered assessment.\n\n" +
            "How to get an API key:\n" +
            "1. Create a free account at https://windai.tech/signup\n" +
            "2. Go to https://windai.tech/account to generate your API key\n" +
            "3. Purchase assessment credits at https://windai.tech/credits\n" +
            "   - Single assessment: $49.99\n" +
            "   - Starter (10 assessments): $449.90 (10% off)\n" +
            "   - Pro (25 assessments): $999.75 (20% off)\n" +
            "   - Enterprise (100 assessments): $3,499.00 (30% off)\n\n" +
            "Once you have a key, pass it as the api_key parameter.\n\n" +
            "In the meantime, you can use the free 'get_wind_estimate' tool for a basic estimate " +
            "based on reanalysis data.",
        },
      ],
      isError: true,
    };
  }

  const latitude = args.latitude as number;
  const longitude = args.longitude as number;
  const hubHeight = (args.hub_height as number) ?? 100;
  const ratedPower = args.rated_power as number | undefined;
  const rotorDiameter = args.rotor_diameter as number | undefined;
  const turbinesCount = (args.turbines_count as number) ?? 1;

  // Calculate derived values
  const sweptArea =
    (args.swept_area as number | undefined) ??
    (rotorDiameter ? Math.PI * Math.pow(rotorDiameter / 2, 2) : undefined);

  const totalPower =
    (args.total_power as number | undefined) ??
    (ratedPower ? ratedPower * turbinesCount : undefined);

  // Validate inputs
  if (latitude < -90 || latitude > 90) {
    return {
      content: [
        { type: "text" as const, text: "Error: latitude must be between -90 and 90." },
      ],
      isError: true,
    };
  }
  if (longitude < -180 || longitude > 180) {
    return {
      content: [
        { type: "text" as const, text: "Error: longitude must be between -180 and 180." },
      ],
      isError: true,
    };
  }

  // Build request body
  const requestBody: Record<string, unknown> = {
    latitude,
    longitude,
    hub_height: hubHeight,
    turbines_count: turbinesCount,
  };
  if (ratedPower !== undefined) requestBody.rated_power = ratedPower;
  if (rotorDiameter !== undefined) requestBody.rotor_diameter = rotorDiameter;
  if (sweptArea !== undefined) requestBody.swept_area = sweptArea;
  if (totalPower !== undefined) requestBody.total_power = totalPower;

  try {
    const response = await fetch(WINDAI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (response.status === 401) {
      return {
        content: [
          {
            type: "text" as const,
            text:
              "Authentication failed: Invalid or revoked API key.\n\n" +
              "Please check your API key and try again. You can manage your keys at:\n" +
              "https://windai.tech/account",
          },
        ],
        isError: true,
      };
    }

    if (response.status === 402) {
      return {
        content: [
          {
            type: "text" as const,
            text:
              "No assessment credits remaining.\n\n" +
              "Purchase more credits at: https://windai.tech/credits\n" +
              "  - Single assessment: $49.99\n" +
              "  - Starter (10): $449.90\n" +
              "  - Pro (25): $999.75\n" +
              "  - Enterprise (100): $3,499.00",
          },
        ],
        isError: true,
      };
    }

    if (!response.ok) {
      const errorText = await response.text();
      return {
        content: [
          {
            type: "text" as const,
            text: `WindAI API error (${response.status}): ${errorText}`,
          },
        ],
        isError: true,
      };
    }

    const result = await response.json();

    const text =
      `WindAI Full Assessment Results\n` +
      `==============================\n` +
      `Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}\n` +
      `Hub Height: ${hubHeight}m\n` +
      (ratedPower ? `Rated Power: ${ratedPower} kW\n` : "") +
      (rotorDiameter ? `Rotor Diameter: ${rotorDiameter}m\n` : "") +
      `Turbines: ${turbinesCount}\n\n` +
      `Powered by WindAI's deep learning model (391-feature neural network,\n` +
      `trained on 10M+ hourly observations from 289 wind farms across 8 countries).\n\n` +
      `Full results:\n` +
      JSON.stringify(result, null, 2) +
      `\n\n---\n` +
      `View interactive results and export reports at: https://windai.tech\n` +
      `API documentation: https://windai.tech/api-docs`;

    return {
      content: [{ type: "text" as const, text }],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text" as const,
          text: `Error connecting to WindAI API: ${message}\n\nPlease try again later or check https://windai.tech for service status.`,
        },
      ],
      isError: true,
    };
  }
}
