// =============================================================================
// pricing.ts — WindAI pricing information tool
// =============================================================================

export const pricingToolDef = {
  name: "get_windai_pricing",
  description:
    "Get WindAI pricing information for wind resource assessments. " +
    "Shows available credit packages, what's included in each assessment, " +
    "and how to get started.",
  inputSchema: {
    type: "object" as const,
    properties: {},
    required: [],
  },
};

export async function handlePricing() {
  const text =
    `WindAI Pricing\n` +
    `==============\n\n` +
    `Each credit = one full AI-powered wind resource assessment.\n\n` +
    `Credit Packages:\n` +
    `---------------------------------------------------------\n` +
    `| Package      | Credits | Total      | Per Site | Savings |\n` +
    `|--------------|---------|------------|----------|---------|\n` +
    `| Single       |       1 |    $49.99  |  $49.99  |    --   |\n` +
    `| Starter      |      10 |   $449.90  |  $44.99  |   10%   |\n` +
    `| Pro          |      25 |   $999.75  |  $39.99  |   20%   |\n` +
    `| Enterprise   |     100 | $3,499.00  |  $34.99  |   30%   |\n` +
    `---------------------------------------------------------\n\n` +
    `What's included in each assessment:\n` +
    `  - 8,760+ hourly capacity factor predictions\n` +
    `  - Annual Energy Production (AEP) estimate\n` +
    `  - P50/P90 exceedance probabilities\n` +
    `  - Monthly capacity factor profiles\n` +
    `  - Diurnal (hourly) patterns\n` +
    `  - Mean capacity factor and wind speed\n` +
    `  - Interactive charts and data visualization\n` +
    `  - Exportable CSV data\n` +
    `  - Powered by 391-feature deep learning model\n` +
    `  - Trained on 10M+ real wind farm observations from 289 farms\n\n` +
    `How it works:\n` +
    `  1. Sign up: https://windai.tech/signup\n` +
    `  2. Buy credits: https://windai.tech/credits\n` +
    `  3. Run assessment: Use this tool with your API key, or at https://windai.tech/predict\n\n` +
    `Free tools available (no account needed):\n` +
    `  - get_wind_estimate: Basic wind speed estimate for any location\n` +
    `  - compare_wind_sites: Compare wind potential at up to 5 locations\n\n` +
    `Custom volumes or enterprise needs? Contact: contact@windai.tech\n\n` +
    `Learn more: https://windai.tech?utm_source=mcp`;

  const jsonResult = {
    packages: [
      {
        name: "Single",
        credits: 1,
        total_price_usd: 49.99,
        per_site_usd: 49.99,
        savings_percent: 0,
      },
      {
        name: "Starter",
        credits: 10,
        total_price_usd: 449.90,
        per_site_usd: 44.99,
        savings_percent: 10,
      },
      {
        name: "Pro",
        credits: 25,
        total_price_usd: 999.75,
        per_site_usd: 39.99,
        savings_percent: 20,
      },
      {
        name: "Enterprise",
        credits: 100,
        total_price_usd: 3499.00,
        per_site_usd: 34.99,
        savings_percent: 30,
      },
    ],
    included_per_assessment: [
      "8,760+ hourly capacity factor predictions",
      "Annual Energy Production (AEP) estimate",
      "P50/P90 exceedance probabilities",
      "Monthly capacity factor profiles",
      "Diurnal (hourly) patterns",
      "Mean capacity factor and wind speed",
      "Interactive charts and CSV export",
    ],
    links: {
      signup: "https://windai.tech/signup",
      buy_credits: "https://windai.tech/credits",
      run_assessment: "https://windai.tech/predict",
      api_docs: "https://windai.tech/api-docs",
      contact: "contact@windai.tech",
    },
  };

  return {
    content: [
      {
        type: "text" as const,
        text: text + "\n\n" + JSON.stringify(jsonResult, null, 2),
      },
    ],
  };
}
