export interface WeatherInfo {
  tempC: number;
  tempF: number;
  feelsLikeC: number;
  windSpeedKmH: number;
  pressureHPa: number;
  condition: string;
  icon: "sun" | "wind" | "snow" | "cloud" | "cloud-snow";
  statusDescription: string;
}

export function getPeakWeather(peakId: string, heightMeters: number): WeatherInfo {
  // Use a hash of peakId and current UTC date/hour to get a stable but changing seed hourly
  const date = new Date();
  const seedString = `${peakId}-${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}-${date.getUTCHours()}`;
  
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash << 5) - hash + seedString.charCodeAt(i);
    hash |= 0;
  }

  // Linear congruential pseudo-random number generator
  const rng = () => {
    const x = Math.sin(hash++) * 10000;
    return x - Math.floor(x);
  };

  // Higher peaks are colder: Everest (8848m) vs Shishapangma (8027m)
  const heightFactor = (heightMeters - 8000) / 850; // 0 to 1 scale for 8000ers
  
  // Altitude temperature lapse rate: standard -6.5C per 1,000m. 
  // For summits, standard temperatures average -25C to -38C.
  const baseTempC = -26 - (heightFactor * 10); // -26C to -36C base temp
  const tempVariance = rng() * 8 - 4; // +/- 4C variance
  const tempC = Math.round(baseTempC + tempVariance);
  const tempF = Math.round((tempC * 9) / 5 + 32);

  // High altitude wind speed (affected by jet streams): 20 to 110+ km/h
  const baseWindSpeed = 20 + (heightFactor * 30); // 20 to 50 km/h base
  const windVariance = rng() * 60; // 0 to 60 km/h variance
  const windSpeedKmH = Math.round(baseWindSpeed + windVariance);

  // Standard Wind Chill formula
  // T_wc = 13.12 + 0.6215 * T - 11.37 * (V^0.16) + 0.3965 * T * (V^0.16)
  // where V is wind speed in km/h, T is temperature in Celsius
  let feelsLikeC = tempC;
  if (windSpeedKmH > 4.8 && tempC < 10) {
    feelsLikeC = Math.round(
      13.12 +
        0.6215 * tempC -
        11.37 * Math.pow(windSpeedKmH, 0.16) +
        0.3965 * tempC * Math.pow(windSpeedKmH, 0.16)
    );
  }

  // Barometric Pressure: P = 1013.25 * (1 - 0.0065 * h / 288.15)^5.255
  // Everest (8848m) ~315 hPa, Shishapangma (8027m) ~354 hPa
  const pressureHPa = Math.round(
    1013.25 * Math.pow(1 - (0.0065 * heightMeters) / 288.15, 5.255)
  );

  // Map RNG to standard Himalayan weather conditions based on wind and temp intensity
  let condition = "Clear / Winds";
  let icon: "sun" | "wind" | "snow" | "cloud" | "cloud-snow" = "wind";
  let statusDescription = "Suitable for ascent window with caution.";

  const val = rng();
  if (windSpeedKmH > 80) {
    if (val < 0.5) {
      condition = "Blizzard";
      icon = "cloud-snow";
      statusDescription = "EXTREME DANGER: Hurricane-force winds and whiteout. Avoid ascent.";
    } else {
      condition = "Gale Winds";
      icon = "wind";
      statusDescription = "HIGH RISK: Jet stream winds exceed safe climbing limits.";
    }
  } else if (windSpeedKmH > 45) {
    if (val < 0.35) {
      condition = "Heavy Snow";
      icon = "snow";
      statusDescription = "CAUTION: Rapid accumulation, routes and ropes may be buried.";
    } else if (val < 0.7) {
      condition = "Freezing Fog";
      icon = "cloud";
      statusDescription = "CAUTION: Extreme cold and visibility below 10m. Navigational hazard.";
    } else {
      condition = "Clear / High Winds";
      icon = "wind";
      statusDescription = "Standard summit winds. Monitor frostbite risks closely.";
    }
  } else {
    if (val < 0.3) {
      condition = "Light Snow";
      icon = "snow";
      statusDescription = "Favorable window with manageable snowfall.";
    } else {
      condition = "Clear / Calm";
      icon = "sun";
      statusDescription = "OPTIMAL: Rare calm weather window. Excellent summit opportunity.";
    }
  }

  return {
    tempC,
    tempF,
    feelsLikeC,
    windSpeedKmH,
    pressureHPa,
    condition,
    icon,
    statusDescription,
  };
}
