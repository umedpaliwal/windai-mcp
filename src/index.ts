#!/usr/bin/env node

// =============================================================================
// WindAI MCP Server — AI-powered wind resource assessment tools
//
// Provides wind energy tools for AI assistants (Claude, ChatGPT, Cursor, etc.)
// via the Model Context Protocol (MCP).
//
// Tools:
//   - get_wind_estimate      (free) — Quick wind speed estimate for any location
//   - get_wind_farm_assessment (paid) — Full ML-powered assessment with API key
//   - compare_wind_sites     (free) — Compare wind potential at multiple sites
//   - get_windai_pricing     (free) — Pricing information
//   - get_windai_model_info  (free) — Model architecture and accuracy details
//
// https://windai.tech
// =============================================================================

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

// Tool definitions and handlers
import { windEstimateToolDef, handleWindEstimate } from "./tools/wind-estimate.js";
import { windAssessmentToolDef, handleWindAssessment } from "./tools/wind-assessment.js";
import { compareSitesToolDef, handleCompareSites } from "./tools/compare-sites.js";
import { pricingToolDef, handlePricing } from "./tools/pricing.js";
import { modelInfoToolDef, handleModelInfo } from "./tools/model-info.js";

// =============================================================================
// Initialize MCP Server
// =============================================================================

const server = new Server(
  {
    name: "windai-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

// =============================================================================
// Tool Listing
// =============================================================================

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      windEstimateToolDef,
      windAssessmentToolDef,
      compareSitesToolDef,
      pricingToolDef,
      modelInfoToolDef,
    ],
  };
});

// =============================================================================
// Tool Execution
// =============================================================================

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "get_wind_estimate":
      return handleWindEstimate(args ?? {});

    case "get_wind_farm_assessment":
      return handleWindAssessment(args ?? {});

    case "compare_wind_sites":
      return handleCompareSites(args ?? {});

    case "get_windai_pricing":
      return handlePricing();

    case "get_windai_model_info":
      return handleModelInfo();

    default:
      throw new McpError(
        ErrorCode.MethodNotFound,
        `Unknown tool: ${name}. Available tools: get_wind_estimate, get_wind_farm_assessment, compare_wind_sites, get_windai_pricing, get_windai_model_info`,
      );
  }
});

// =============================================================================
// Start Server
// =============================================================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  // Use stderr for logging — stdout is reserved for MCP JSON-RPC protocol
  console.error("WindAI MCP Server running on stdio");
  console.error("Tools: get_wind_estimate, get_wind_farm_assessment, compare_wind_sites, get_windai_pricing, get_windai_model_info");
}

main().catch((error) => {
  console.error("Fatal error starting WindAI MCP Server:", error);
  process.exit(1);
});
