// =============================================================================
// model-info.ts — WindAI model information tool
// =============================================================================

export const modelInfoToolDef = {
  name: "get_windai_model_info",
  description:
    "Get information about WindAI's machine learning model, including architecture, " +
    "training data, accuracy metrics, and validation results. " +
    "Useful for understanding the methodology behind WindAI predictions.",
  inputSchema: {
    type: "object" as const,
    properties: {},
    required: [],
  },
};

export async function handleModelInfo() {
  const text =
    `WindAI Model Information\n` +
    `========================\n\n` +
    `Architecture:\n` +
    `  - Type: Deep neural network (fully connected)\n` +
    `  - Layers: 6-layer network (391 -> 768 -> 256 -> 256 -> 128 -> 64 -> 1)\n` +
    `  - Activation: GELU\n` +
    `  - Regularization: Batch Normalization + Dropout\n` +
    `  - Input features: 391\n` +
    `  - Output: Hourly capacity factor (0-1)\n\n` +
    `Training Data:\n` +
    `  - 10M+ hourly observations\n` +
    `  - 289 wind farms across 8 countries\n` +
    `  - Countries: Australia, Brazil, UK, Belgium, Denmark, Canada, New Zealand, USA\n` +
    `  - Time period: Multi-year historical records\n\n` +
    `Input Features (391 total):\n` +
    `  - ERA5 reanalysis: 6 variables x 16 spatial grid points (96 features)\n` +
    `    * Wind speed (u, v components) at 10m and 100m\n` +
    `    * Temperature at 2m\n` +
    `    * Surface pressure\n` +
    `  - MERRA2 reanalysis: Additional atmospheric variables\n` +
    `  - Boundary layer height\n` +
    `  - Terrain: Elevation and slope from Copernicus DEM\n` +
    `  - Turbine specifications: Hub height, rated power, rotor diameter, swept area\n` +
    `  - Temporal encoding: Hour of day, day of year, year (cyclical encoding)\n\n` +
    `Accuracy Metrics (held-out test set):\n` +
    `  - RMSE: 0.1477 (capacity factor units, scale 0-1)\n` +
    `  - R-squared: 0.777\n` +
    `  - Evaluated on wind farms NOT seen during training\n\n` +
    `Key Advantages:\n` +
    `  - Works for any location on Earth (not limited to training sites)\n` +
    `  - Supports any turbine configuration (59+ models in database)\n` +
    `  - Hourly resolution (8,760+ predictions per assessment)\n` +
    `  - Captures spatial wind patterns via multi-point ERA5 grid\n` +
    `  - Accounts for terrain effects and atmospheric boundary layer\n\n` +
    `Methodology:\n` +
    `  - The model learns the complex relationship between atmospheric conditions,\n` +
    `    terrain, and turbine specifications to predict how much of a turbine's\n` +
    `    rated capacity will be utilized each hour.\n` +
    `  - Predictions are aggregated to produce annual energy production (AEP),\n` +
    `    P50/P90 exceedance probabilities, and seasonal/diurnal patterns.\n\n` +
    `Research & Validation:\n` +
    `  - Full methodology: https://windai.tech/research\n` +
    `  - Research paper: https://windai.tech/research/paper\n` +
    `  - Blog & case studies: https://windai.tech/blog\n\n` +
    `---\n` +
    `Try WindAI: https://windai.tech?utm_source=mcp\n` +
    `API Documentation: https://windai.tech/api-docs`;

  const jsonResult = {
    model: {
      type: "Deep Neural Network",
      architecture: "6-layer fully connected (391->768->256->256->128->64->1)",
      activation: "GELU",
      regularization: ["Batch Normalization", "Dropout"],
      input_features: 391,
      output: "Hourly capacity factor (0-1)",
    },
    training_data: {
      total_observations: "10M+",
      wind_farms: 289,
      countries: [
        "Australia",
        "Brazil",
        "United Kingdom",
        "Belgium",
        "Denmark",
        "Canada",
        "New Zealand",
        "United States",
      ],
    },
    features: {
      era5: "6 variables x 16 spatial grid points",
      merra2: "Additional atmospheric variables",
      terrain: "Elevation and slope from Copernicus DEM",
      boundary_layer: "Boundary layer height",
      turbine_specs: "Hub height, rated power, rotor diameter, swept area",
      temporal: "Cyclical hour/day/year encoding",
    },
    accuracy: {
      rmse: 0.1477,
      r_squared: 0.777,
      evaluation: "Held-out test set (unseen wind farms)",
    },
    links: {
      research: "https://windai.tech/research",
      paper: "https://windai.tech/research/paper",
      api_docs: "https://windai.tech/api-docs",
      website: "https://windai.tech",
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
