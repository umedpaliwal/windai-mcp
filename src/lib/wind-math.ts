// =============================================================================
// wind-math.ts — Wind energy math utilities for WindAI MCP Server
//
// Adapted from the main WindAI app (windai.tech).
// Pure TypeScript, zero external dependencies.
// =============================================================================

/** Standard air density at sea level, 15 C [kg/m^3] */
const RHO_STANDARD = 1.225;

// =============================================================================
// Wind Shear / Power Law Extrapolation
// =============================================================================

/**
 * Extrapolate wind speed to a different height using the power law.
 *
 * Formula: v(z) = v(z_ref) * (z / z_ref) ^ alpha
 */
export function extrapolateWindSpeed(
  speedAtRef: number,
  refHeight: number,
  targetHeight: number,
  shearExponent: number,
): number {
  if (speedAtRef <= 0 || refHeight <= 0 || targetHeight <= 0) return 0;
  return speedAtRef * Math.pow(targetHeight / refHeight, shearExponent);
}

// =============================================================================
// Wind Power Density
// =============================================================================

/**
 * Calculate wind power density.
 *
 * Formula: WPD = 0.5 * rho * v^3 [W/m^2]
 */
export function windPowerDensity(
  speed: number,
  airDensityValue: number = RHO_STANDARD,
): number {
  if (speed <= 0) return 0;
  return 0.5 * airDensityValue * Math.pow(speed, 3);
}

// =============================================================================
// IEC Wind Classification
// =============================================================================

/**
 * Classify a site's mean wind speed according to IEC 61400 wind classes.
 */
export function classifyIEC(speed: number): string {
  if (speed >= 10) return "I (High)";
  if (speed >= 8.5) return "II (Medium)";
  if (speed >= 7.5) return "III (Low)";
  if (speed >= 6.0) return "IV (Very Low)";
  return "S (Below standard)";
}

/**
 * Return a qualitative wind quality label based on mean speed.
 */
export function windQualityLabel(speed: number): string {
  if (speed >= 8.5) return "Excellent";
  if (speed >= 7.0) return "Good";
  if (speed >= 5.5) return "Moderate";
  return "Low";
}

// =============================================================================
// Open-Meteo Data Fetching & Processing
// =============================================================================

interface OpenMeteoHourly {
  time: string[];
  wind_speed_10m: (number | null)[];
  wind_speed_100m: (number | null)[];
}

export interface WindDataResult {
  meanSpeed10m: number;
  meanSpeed100m: number;
  shearExponent: number;
  hubHeightSpeed: number;
  monthlyMeanSpeeds: number[];
  windPowerDensityValue: number;
  iecClass: string;
  windQuality: string;
  dataPoints: number;
}

/**
 * Fetch wind data from Open-Meteo Historical API and compute statistics.
 *
 * Uses 3 years of hourly data (2021-2023) at 10m and 100m heights,
 * then extrapolates to the requested hub height using the power law.
 */
export async function fetchWindData(
  latitude: number,
  longitude: number,
  hubHeight: number,
): Promise<WindDataResult> {
  const apiUrl =
    `https://archive-api.open-meteo.com/v1/archive?` +
    `latitude=${latitude}&longitude=${longitude}` +
    `&start_date=2021-01-01&end_date=2023-12-31` +
    `&hourly=wind_speed_10m,wind_speed_100m&wind_speed_unit=ms&timezone=UTC`;

  const res = await fetch(apiUrl);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Open-Meteo API error: ${res.status} — ${text}`);
  }

  const json = await res.json();
  const hourly = json.hourly as OpenMeteoHourly;

  if (!hourly || !hourly.wind_speed_10m || !hourly.wind_speed_100m) {
    throw new Error("No wind data returned for this location.");
  }

  // Compute statistics
  let sum10 = 0;
  let sum100 = 0;
  let validCount = 0;
  const monthlySums: number[] = new Array(12).fill(0);
  const monthlyCounts: number[] = new Array(12).fill(0);

  for (let i = 0; i < hourly.time.length; i++) {
    const v10 = hourly.wind_speed_10m[i];
    const v100 = hourly.wind_speed_100m[i];
    if (v10 == null || v100 == null) continue;

    sum10 += v10;
    sum100 += v100;
    validCount++;

    const month = parseInt(hourly.time[i].substring(5, 7), 10) - 1;
    monthlySums[month] += v100;
    monthlyCounts[month]++;
  }

  if (validCount === 0) {
    throw new Error("No valid wind data points for this location.");
  }

  const meanSpeed10m = sum10 / validCount;
  const meanSpeed100m = sum100 / validCount;

  // Shear exponent: alpha = ln(v100/v10) / ln(100/10)
  const logRatio =
    meanSpeed10m > 0
      ? Math.log(meanSpeed100m / meanSpeed10m) / Math.log(100 / 10)
      : 0.14;
  // Constrain to reasonable range
  const shearExponent = Math.max(0.10, Math.min(0.6, logRatio));

  // Extrapolate to hub height
  const hubHeightSpeed = extrapolateWindSpeed(meanSpeed10m, 10, hubHeight, shearExponent);

  // Monthly mean speeds at hub height
  const monthlyMeanSpeeds = monthlySums.map((sum, i) => {
    if (monthlyCounts[i] === 0) return 0;
    const monthlyMean100m = sum / monthlyCounts[i];
    const monthlyMean10m = monthlyMean100m / Math.pow(100 / 10, shearExponent);
    return parseFloat(
      (extrapolateWindSpeed(monthlyMean10m, 10, hubHeight, shearExponent)).toFixed(2),
    );
  });

  // Wind Power Density at hub height
  const wpd = windPowerDensity(hubHeightSpeed);

  return {
    meanSpeed10m: parseFloat(meanSpeed10m.toFixed(2)),
    meanSpeed100m: parseFloat(meanSpeed100m.toFixed(2)),
    shearExponent: parseFloat(shearExponent.toFixed(3)),
    hubHeightSpeed: parseFloat(hubHeightSpeed.toFixed(2)),
    monthlyMeanSpeeds,
    windPowerDensityValue: parseFloat(wpd.toFixed(1)),
    iecClass: classifyIEC(hubHeightSpeed),
    windQuality: windQualityLabel(hubHeightSpeed),
    dataPoints: validCount,
  };
}
