/**
 * MapLore — Geographic Utilities
 * ===============================
 * Lookup tables and helpers for resolving country centroids,
 * region bounding boxes, and historical city coordinates.
 *
 * These are used by the AI command parser, the region picker,
 * and the arrow/route tool when the user references places by name.
 */

// ---------------------------------------------------------------------------
// Country centroids  (ISO 3166-1 alpha-2 → [longitude, latitude])
// ---------------------------------------------------------------------------

/** Approximate geographic center of countries, keyed by ISO alpha-2 code. */
const COUNTRY_CENTROIDS: Record<string, [number, number]> = {
  // Europe
  GB: [-1.5, 53.0],
  FR: [2.5, 46.5],
  DE: [10.5, 51.0],
  IT: [12.5, 42.5],
  ES: [-3.5, 40.0],
  PT: [-8.0, 39.5],
  NL: [5.5, 52.0],
  BE: [4.5, 50.5],
  CH: [8.0, 47.0],
  AT: [14.0, 47.5],
  PL: [19.5, 52.0],
  CZ: [15.5, 49.5],
  SK: [19.5, 48.5],
  HU: [19.5, 47.0],
  RO: [25.0, 46.0],
  BG: [25.5, 42.5],
  GR: [22.0, 39.0],
  RS: [21.0, 44.0],
  HR: [16.0, 45.0],
  BA: [17.5, 44.0],
  AL: [20.0, 41.0],
  MK: [21.5, 41.5],
  ME: [19.0, 42.5],
  XK: [21.0, 42.5],
  SI: [14.5, 46.0],
  SE: [16.0, 62.0],
  NO: [10.0, 64.0],
  FI: [26.0, 64.0],
  DK: [10.0, 56.0],
  IE: [-8.0, 53.5],
  IS: [-19.0, 65.0],
  UA: [31.0, 49.0],
  BY: [28.0, 53.5],
  LT: [24.0, 55.5],
  LV: [24.5, 57.0],
  EE: [25.5, 59.0],
  MD: [29.0, 47.0],

  // Middle East & Central Asia
  TR: [35.0, 39.0],
  IR: [53.0, 32.0],
  IQ: [44.0, 33.0],
  SY: [38.5, 35.0],
  JO: [36.5, 31.0],
  LB: [35.5, 34.0],
  IL: [35.0, 31.5],
  PS: [35.3, 31.9],
  SA: [45.0, 24.0],
  YE: [48.0, 15.5],
  OM: [57.0, 21.0],
  AE: [54.0, 24.0],
  QA: [51.5, 25.5],
  BH: [50.5, 26.0],
  KW: [47.5, 29.5],
  AF: [67.0, 33.5],
  PK: [69.0, 30.0],
  UZ: [64.5, 41.5],
  KZ: [68.0, 48.0],
  TM: [59.0, 39.0],
  KG: [74.5, 41.5],
  TJ: [69.0, 38.5],
  AZ: [48.0, 40.5],
  GE: [43.5, 42.0],
  AM: [44.5, 40.0],

  // South Asia
  IN: [79.0, 22.0],
  BD: [90.5, 24.0],
  LK: [81.0, 7.5],
  NP: [84.0, 28.0],
  BT: [90.5, 27.5],
  MV: [73.0, 3.0],
  MM: [96.0, 20.0],

  // East Asia
  CN: [105.0, 35.0],
  JP: [138.0, 36.0],
  KR: [128.0, 36.0],
  KP: [127.0, 40.0],
  MN: [104.0, 47.0],
  TW: [121.0, 24.0],

  // Southeast Asia
  TH: [101.0, 15.0],
  VN: [106.0, 16.0],
  KH: [105.0, 12.5],
  LA: [103.0, 18.0],
  MY: [102.5, 4.0],
  SG: [104.0, 1.3],
  ID: [118.0, -2.0],
  PH: [122.0, 12.0],

  // Africa
  EG: [30.0, 26.5],
  LY: [18.0, 27.0],
  TN: [9.5, 34.0],
  DZ: [3.0, 28.0],
  MA: [-6.0, 32.0],
  SD: [30.0, 16.0],
  ET: [39.5, 9.0],
  KE: [38.0, 0.5],
  TZ: [35.0, -6.5],
  NG: [8.0, 9.5],
  GH: [-1.5, 7.5],
  ZA: [25.0, -29.0],
  CD: [24.0, -3.0],
  AO: [18.5, -12.5],
  MZ: [35.5, -18.0],

  // Americas
  US: [-98.0, 39.5],
  CA: [-106.0, 56.0],
  MX: [-102.0, 23.5],
  BR: [-51.0, -10.0],
  AR: [-64.0, -34.0],
  CL: [-71.0, -30.0],
  CO: [-73.0, 4.5],
  PE: [-76.0, -10.0],
  VE: [-66.0, 7.0],
  CU: [-79.5, 22.0],

  // Oceania
  AU: [134.0, -25.0],
  NZ: [174.0, -41.0],

  // Russia
  RU: [100.0, 60.0],
};

/**
 * Get the approximate geographic center of a country.
 *
 * @param countryCode ISO 3166-1 alpha-2 code (case-insensitive).
 * @returns [longitude, latitude] or [0, 0] if unknown.
 */
export function getCountryCentroid(countryCode: string): [number, number] {
  return COUNTRY_CENTROIDS[countryCode.toUpperCase()] ?? [0, 0];
}

/**
 * Check whether a country code is known.
 */
export function isKnownCountry(countryCode: string): boolean {
  return countryCode.toUpperCase() in COUNTRY_CENTROIDS;
}

// ---------------------------------------------------------------------------
// Region bounding boxes  ([sw, ne] = [[minLng, minLat], [maxLng, maxLat]])
// ---------------------------------------------------------------------------

const REGION_BOUNDS: Record<string, [[number, number], [number, number]]> = {
  world: [[-180, -85], [180, 85]],
  europe: [[-25, 34], [45, 72]],
  asia: [[25, -10], [150, 55]],
  'south-asia': [[60, 5], [100, 38]],
  'middle-east': [[25, 12], [65, 45]],
  'east-asia': [[95, 18], [150, 55]],
  'southeast-asia': [[90, -12], [145, 25]],
  africa: [[-20, -38], [55, 38]],
  'north-america': [[-170, 15], [-50, 75]],
  'south-america': [[-82, -56], [-34, 13]],
  'central-asia': [[46, 30], [88, 56]],
  mediterranean: [[-6, 28], [42, 48]],
  balkans: [[13, 35], [30, 48]],
  scandinavia: [[4, 54], [32, 72]],
  'british-isles': [[-12, 49], [3, 61]],
};

/**
 * Get the bounding box for a named region.
 *
 * @param regionName Region id (kebab-case, e.g. "south-asia").
 * @returns [[minLng, minLat], [maxLng, maxLat]] or a world-extent fallback.
 */
export function getRegionBounds(
  regionName: string,
): [[number, number], [number, number]] {
  return REGION_BOUNDS[regionName.toLowerCase()] ?? REGION_BOUNDS.world;
}

// ---------------------------------------------------------------------------
// Historical city coordinates  (name → [longitude, latitude])
// ---------------------------------------------------------------------------

/**
 * Lookup table of 60+ major historical cities and their coordinates.
 * Names are stored in lower-case for case-insensitive matching.
 * Alternative historical names are included as separate keys.
 */
const CITY_COORDINATES: Record<string, [number, number]> = {
  // Mediterranean & Near East
  rome: [12.4964, 41.9028],
  athens: [23.7275, 37.9838],
  constantinople: [28.9784, 41.0082],
  istanbul: [28.9784, 41.0082],
  byzantium: [28.9784, 41.0082],
  alexandria: [29.9187, 31.2001],
  carthage: [10.3232, 36.8528],
  jerusalem: [35.2137, 31.7683],
  antioch: [36.1626, 36.2028],
  tyre: [35.1955, 33.2705],
  troy: [26.239, 39.957],
  sparta: [22.4294, 37.0738],
  corinth: [22.8811, 37.9386],
  thebes: [23.3178, 38.3269],
  ephesus: [27.3421, 37.9414],
  palmyra: [38.2668, 34.5514],
  petra: [35.4444, 30.3285],

  // Middle East & Central Asia
  baghdad: [44.3661, 33.3152],
  damascus: [36.2765, 33.5138],
  persepolis: [52.8915, 29.9352],
  isfahan: [51.6776, 32.6546],
  samarkand: [66.9597, 39.6542],
  bukhara: [64.4229, 39.7747],
  mecca: [39.8579, 21.3891],
  medina: [39.6042, 24.4672],
  tehran: [51.3890, 35.6892],
  kabul: [69.1723, 34.5553],
  herat: [62.2000, 34.3500],
  merv: [62.1667, 37.6667],

  // South Asia
  delhi: [77.2090, 28.6139],
  'new delhi': [77.2090, 28.6139],
  agra: [78.0081, 27.1767],
  varanasi: [82.9913, 25.3176],
  kolkata: [88.3639, 22.5726],
  calcutta: [88.3639, 22.5726],
  mumbai: [72.8777, 19.0760],
  bombay: [72.8777, 19.0760],
  lahore: [74.3587, 31.5204],
  karachi: [67.0011, 24.8607],
  gwadar: [62.3254, 25.1216],
  pataliputra: [85.1376, 25.6093],
  taxila: [72.8333, 33.7833],
  ujjain: [75.7885, 23.1765],
  vijayanagara: [76.4600, 15.3350],

  // East Asia
  beijing: [116.4074, 39.9042],
  peking: [116.4074, 39.9042],
  shanghai: [121.4737, 31.2304],
  nanjing: [118.7969, 32.0603],
  xian: [108.9402, 34.2658],
  "chang'an": [108.9402, 34.2658],
  hangzhou: [120.1551, 30.2741],
  guangzhou: [113.2644, 23.1291],
  kyoto: [135.7681, 35.0116],
  tokyo: [139.6917, 35.6895],
  edo: [139.6917, 35.6895],
  seoul: [126.9780, 37.5665],
  hanseong: [126.9780, 37.5665],
  karakorum: [102.8333, 47.2000],

  // Europe
  london: [-0.1278, 51.5074],
  paris: [2.3522, 48.8566],
  berlin: [13.4050, 52.5200],
  vienna: [16.3738, 48.2082],
  madrid: [-3.7038, 40.4168],
  lisbon: [-9.1393, 38.7223],
  amsterdam: [4.9041, 52.3676],
  moscow: [37.6173, 55.7558],
  'st. petersburg': [30.3609, 59.9311],
  'saint petersburg': [30.3609, 59.9311],
  stockholm: [18.0686, 59.3293],
  warsaw: [21.0122, 52.2297],
  prague: [14.4378, 50.0755],
  budapest: [19.0402, 47.4979],
  bucharest: [26.1025, 44.4268],
  belgrade: [20.4489, 44.7866],
  florence: [11.2558, 43.7696],
  venice: [12.3155, 45.4408],
  naples: [14.2681, 40.8518],
  seville: [-5.9845, 37.3891],
  granada: [-3.5986, 37.1773],
  cologne: [6.9603, 50.9375],
  hamburg: [9.9937, 53.5511],
  munich: [11.5820, 48.1351],
  nuremberg: [11.0767, 49.4521],
  edinburgh: [-3.1883, 55.9533],
  dublin: [-6.2603, 53.3498],
  oslo: [10.7522, 59.9139],
  copenhagen: [12.5683, 55.6761],
  helsinki: [24.9384, 60.1699],
  krakow: [19.9450, 50.0647],
  kiev: [30.5234, 50.4501],
  kyiv: [30.5234, 50.4501],
  minsk: [27.5615, 53.9045],
  riga: [24.1052, 56.9496],
  tallinn: [24.7536, 59.4370],
  vilnius: [25.2797, 54.6872],

  // Africa
  cairo: [31.2357, 30.0444],
  timbuktu: [-3.0074, 16.7735],
  marrakech: [-7.9811, 31.6295],
  fez: [-5.0003, 34.0181],
  'addis ababa': [38.7578, 9.0192],
  zanzibar: [39.1880, -6.1659],
  nairobi: [36.8219, -1.2921],
  cape_town: [18.4241, -33.9249],
  'cape town': [18.4241, -33.9249],
  tunis: [10.1815, 36.8065],
  algiers: [3.0588, 36.7538],
  tripoli: [13.1913, 32.9022],

  // Americas
  'new york': [-74.0060, 40.7128],
  washington: [-77.0369, 38.9072],
  'mexico city': [-99.1332, 19.4326],
  tenochtitlan: [-99.1332, 19.4326],
  cusco: [-71.9675, -13.5320],
  'buenos aires': [-58.3816, -34.6037],
  lima: [-77.0428, -12.0464],
  havana: [-82.3666, 23.1136],
  'rio de janeiro': [-43.1729, -22.9068],
  boston: [-71.0589, 42.3601],
  philadelphia: [-75.1652, 39.9526],
  'san francisco': [-122.4194, 37.7749],
  chicago: [-87.6298, 41.8781],
  montreal: [-73.5673, 45.5017],
  quebec: [-71.2075, 46.8139],
};

/**
 * Look up the coordinates of a city by name.
 *
 * @param cityName City name (case-insensitive).
 * @returns [longitude, latitude] or `null` if not found.
 */
export function getCityCoordinates(cityName: string): [number, number] | null {
  return CITY_COORDINATES[cityName.toLowerCase()] ?? null;
}

/**
 * Search cities by partial name match.
 *
 * @param query Partial name to search for (case-insensitive).
 * @param limit Maximum number of results (default 10).
 * @returns Array of { name, coordinates } matches.
 */
export function searchCities(
  query: string,
  limit: number = 10,
): { name: string; coordinates: [number, number] }[] {
  const q = query.toLowerCase();
  const results: { name: string; coordinates: [number, number] }[] = [];

  for (const [name, coords] of Object.entries(CITY_COORDINATES)) {
    if (name.includes(q)) {
      // Capitalize the name for display
      const displayName = name
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
      results.push({ name: displayName, coordinates: coords });
      if (results.length >= limit) break;
    }
  }

  return results;
}

/**
 * Get all available city names.
 */
export function getAllCityNames(): string[] {
  return Object.keys(CITY_COORDINATES).map((name) =>
    name
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' '),
  );
}

// ---------------------------------------------------------------------------
// Distance & geometry helpers
// ---------------------------------------------------------------------------

/**
 * Calculate the great-circle distance between two points using the
 * Haversine formula.
 *
 * @param from [longitude, latitude] start.
 * @param to   [longitude, latitude] end.
 * @returns Distance in kilometres.
 */
export function haversineDistance(
  from: [number, number],
  to: [number, number],
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(to[1] - from[1]);
  const dLon = toRad(to[0] - from[0]);
  const lat1 = toRad(from[1]);
  const lat2 = toRad(to[1]);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate the midpoint between two [longitude, latitude] coordinates.
 */
export function midpoint(
  a: [number, number],
  b: [number, number],
): [number, number] {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

/**
 * Calculate the bearing (initial heading) from point A to point B.
 *
 * @returns Bearing in degrees (0 = north, 90 = east, etc.).
 */
export function bearing(
  from: [number, number],
  to: [number, number],
): number {
  const dLon = toRad(to[0] - from[0]);
  const lat1 = toRad(from[1]);
  const lat2 = toRad(to[1]);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  return ((toDeg(Math.atan2(y, x)) % 360) + 360) % 360;
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}
