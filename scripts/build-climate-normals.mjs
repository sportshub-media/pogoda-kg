// One-off (re-run yearly at most): monthly climate averages for every city page,
// from Open-Meteo's historical weather API (ERA5 / ERA5-Land reanalysis).
// Writes src/data/climate-normals.json, which build.js renders into each city page.
//   node scripts/build-climate-normals.mjs                      all places, 2016–2025
//   node scripts/build-climate-normals.mjs --missing --years 5  only places not in the file yet
// Open-Meteo counts a 10-year request as ~260 API calls (limits: 600/min, 5,000/hour,
// 10,000/day), so new places are added with --missing, merged into the existing file,
// and each entry records its own period.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { ALL_LOCATIONS } from '../src/js/config.js';

const args = process.argv.slice(2);
const YEARS = Number(args[args.indexOf('--years') + 1]) || 10;
const LAST_YEAR = 2025;
const START = `${LAST_YEAR - YEARS + 1}-01-01`;
const END = `${LAST_YEAR}-12-31`;
const PERIOD = `${START.slice(0, 4)}–${END.slice(0, 4)}`;
const OUT = new URL('../src/data/climate-normals.json', import.meta.url);
const round1 = value => Math.round(value * 10) / 10;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchCity(city) {
  const params = new URLSearchParams({
    latitude: city.lat, longitude: city.lon, start_date: START, end_date: END,
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum',
    timezone: 'Asia/Bishkek'
  });
  for (let attempt = 1; attempt <= 12; attempt++) {
    const response = await fetch(`https://archive-api.open-meteo.com/v1/archive?${params}`);
    if (response.ok) return response.json();
    if (attempt === 12) throw new Error(`${city.id}: Open-Meteo returned ${response.status}`);
    // 429 = rate limit: the hourly window needs minutes, not seconds.
    const wait = response.status === 429 ? 5 * 60000 : 15000 * attempt;
    console.log(`${city.id}: HTTP ${response.status}, retrying in ${Math.round(wait / 1000)} s`);
    await sleep(wait);
  }
}

let existing = { cities: {} };
try { existing = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
const todo = args.includes('--missing') ? ALL_LOCATIONS.filter(city => !existing.cities[city.id]) : ALL_LOCATIONS;
const cities = args.includes('--missing') ? { ...existing.cities } : {};

async function save() {
  await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
  await writeFile(OUT, `${JSON.stringify({
    source: 'Open-Meteo historical weather API (ERA5 / ERA5-Land reanalysis)',
    period: existing.period || PERIOD,
    generatedAt: new Date().toISOString(),
    cities
  }, null, 1)}\n`);
}

for (const city of todo) {
  const { daily, elevation } = await fetchCity(city);
  const months = Array.from({ length: 12 }, () => ({ max: [], min: [], precip: 0, snow: 0, wetDays: 0 }));
  daily.time.forEach((date, i) => {
    const month = months[Number(date.slice(5, 7)) - 1];
    if (daily.temperature_2m_max[i] != null) month.max.push(daily.temperature_2m_max[i]);
    if (daily.temperature_2m_min[i] != null) month.min.push(daily.temperature_2m_min[i]);
    month.precip += daily.precipitation_sum[i] || 0;
    month.snow += daily.snowfall_sum[i] || 0;
    if ((daily.precipitation_sum[i] || 0) >= 1) month.wetDays++;
  });
  const mean = list => list.reduce((sum, value) => sum + value, 0) / list.length;
  cities[city.id] = {
    ...(PERIOD !== existing.period ? { period: PERIOD } : {}),
    gridElevation: Math.round(elevation),
    months: months.map(month => ({
      max: round1(mean(month.max)), min: round1(mean(month.min)),
      precip: Math.round(month.precip / YEARS), snowCm: Math.round(month.snow / YEARS),
      wetDays: Math.round(month.wetDays / YEARS)
    }))
  };
  await save(); // keep progress if a later request fails
  console.log(`${city.id}: done`);
  await sleep(15000);
}
await save();
