// =============================================================================
// types.ts — Shared types for WindAI MCP Server
// =============================================================================

export interface WindEstimateInput {
  latitude: number;
  longitude: number;
  hub_height?: number;
}

export interface WindEstimateResult {
  latitude: number;
  longitude: number;
  hub_height: number;
  mean_speed_ms: number;
  mean_speed_10m: number;
  mean_speed_100m: number;
  shear_exponent: number;
  iec_class: string;
  wind_quality: string;
  wind_power_density_wm2: number;
  monthly_speeds: number[];
  data_points: number;
  source: string;
  cta: string;
}

export interface WindAssessmentInput {
  latitude: number;
  longitude: number;
  hub_height?: number;
  rated_power?: number;
  rotor_diameter?: number;
  swept_area?: number;
  turbines_count?: number;
  total_power?: number;
  api_key: string;
}

export interface SiteLocation {
  latitude: number;
  longitude: number;
  name?: string;
}

export interface CompareSitesInput {
  locations: SiteLocation[];
}

export interface SiteComparison extends WindEstimateResult {
  name: string;
  rank: number;
}

export interface OpenMeteoHourly {
  time: string[];
  wind_speed_10m: (number | null)[];
  wind_speed_100m: (number | null)[];
}
