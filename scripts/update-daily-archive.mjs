// Keeps the monthly "forecast vs actual" archive behind /daily/YYYY-MM.
// One file per month in src/data/daily-archive/, one line per day:
//   "2026-12-07": {"forecast": {"bishkek": [max, min, rainChance%, code]},
//                  "actual":   {"bishkek": [max, min, precipMm, code]}, "post": 1}
// "forecast" is what the site published that day. "actual" is the ERA5 reanalysis
// (Open-Meteo era5_seamless: ERA5-Land temperatures, ERA5 precipitation), which is
// built from station, satellite and other observations and is independent of the
// forecast model; it arrives about 5 days after the day. (The forecast API's
// past_days values are the forecast model itself, so they cannot serve as "actual".)
// "post": 1 marks days that had a dated blog post, which now 301s to the month page.
//   node scripts/update-daily-archive.mjs             today's forecast + actuals for the last 3 weeks
//   node scripts/update-daily-archive.mjs --backfill  rebuild from the old dated posts + every past day
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { KYRGYZSTAN_CITIES } from '../src/js/config.js';

const BACKFILL = process.argv.includes('--backfill');
const DIR = new URL('../src/data/daily-archive/', import.meta.url);
const SNAPSHOT = new URL('../src/data/forecast-snapshot.json', import.meta.url);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(new Date());
const round1 = value => (value == null ? null : Math.round(value * 10) / 10);

async function loadMonths() {
  const months = {};
  await mkdir(DIR, { recursive: true });
  for (const file of (await readdir(DIR)).filter(name => /^\d{4}-\d{2}\.json$/.test(name))) {
    const data = JSON.parse(await readFile(new URL(file, DIR), 'utf8'));
    months[data.month] = data;
  }
  return months;
}

const dayEntry = (months, date) => {
  const month = date.slice(0, 7);
  months[month] ||= { month, days: {} };
  return (months[month].days[date] ||= {});
};

// One day per line keeps the daily git diff to a line or two.
async function saveMonths(months) {
  for (const { month, days } of Object.values(months)) {
    const lines = Object.keys(days).sort().map(date => `  ${JSON.stringify(date)}: ${JSON.stringify(days[date])}`);
    await writeFile(new URL(`${month}.json`, DIR), `{\n "month": ${JSON.stringify(month)},\n "days": {\n${lines.join(',\n')}\n }\n}\n`);
  }
}

// ERA5 daily values for the finished days in [start, end] (Bishkek time); days
// ERA5 does not cover yet come back as null and are skipped.
async function fetchActuals(start, end) {
  const params = new URLSearchParams({
    latitude: KYRGYZSTAN_CITIES.map(city => city.lat).join(','), longitude: KYRGYZSTAN_CITIES.map(city => city.lon).join(','),
    daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code',
    models: 'era5_seamless', timezone: 'Asia/Bishkek', start_date: start, end_date: end
  });
  const response = await fetch(`https://archive-api.open-meteo.com/v1/archive?${params}`);
  if (!response.ok) throw new Error(`Open-Meteo returned ${response.status}`);
  const payload = await response.json();
  const records = Array.isArray(payload) ? payload : [payload];
  if (records.length !== KYRGYZSTAN_CITIES.length) throw new Error('Incomplete Open-Meteo response');
  const byDate = {};
  KYRGYZSTAN_CITIES.forEach((city, index) => {
    const d = records[index].daily;
    d.time.forEach((date, i) => {
      if (date >= today || d.temperature_2m_max[i] == null) return;
      (byDate[date] ||= {})[city.id] = [Math.round(d.temperature_2m_max[i]), Math.round(d.temperature_2m_min[i]), round1(d.precipitation_sum[i] ?? 0), d.weather_code[i] ?? null];
    });
  });
  return byDate;
}

// The old dated posts: a 5-city list (Sept–Nov) or the 17-city table (from 22 Nov).
const LIST_WORDS = { clear: 0, 'mostly clear': 1, 'partly cloudy': 2, overcast: 3, foggy: 45, drizzly: 51, rainy: 61, snowy: 71, showery: 80, unavailable: null };
const TABLE_WORDS = { clear: 0, 'mostly clear': 1, 'partly cloudy': 2, overcast: 3, fog: 45, drizzle: 51, 'freezing drizzle': 56, rain: 61, 'heavy rain': 65, 'freezing rain': 66, snow: 71, 'heavy snow': 75, 'snow grains': 77, showers: 80, 'heavy showers': 82, 'snow showers': 85, thunderstorm: 95, 'thunderstorm, hail': 96, 'no data': null };
const temp = text => Number(text.replace('+', ''));

function parsePost(html) {
  const byName = Object.fromEntries(KYRGYZSTAN_CITIES.map(city => [city.name, city.id]));
  const forecast = {};
  for (const m of html.matchAll(/<li><strong>([^<:]+):<\/strong> ([+-]?\d+)°C \/ ([+-]?\d+)°C, rain chance (\d+)%, ([a-z ]+)\.<\/li>/g)) {
    if (!byName[m[1]] || !(m[5] in LIST_WORDS)) throw new Error(`Unknown city or sky: ${m[0]}`);
    forecast[byName[m[1]]] = [temp(m[2]), temp(m[3]), Number(m[4]), LIST_WORDS[m[5]]];
  }
  for (const m of html.matchAll(/<tr><td><a href="\/([a-z-]+)">[^<]+<\/a><\/td><td>[^<]*<\/td><td>([+-]?\d+)°C \/ ([+-]?\d+)°C<\/td><td>(\d+)%[^<]*<\/td><td>[^<]*<\/td><td>([^<]+)<\/td><\/tr>/g)) {
    if (!(m[5] in TABLE_WORDS)) throw new Error(`Unknown sky: ${m[5]}`);
    forecast[m[1]] = [temp(m[2]), temp(m[3]), Number(m[4]), TABLE_WORDS[m[5]]];
  }
  return forecast;
}

const months = await loadMonths();

if (BACKFILL) {
  const { BLOG_POSTS } = await import('../src/js/blog-posts-data.js');
  for (const post of BLOG_POSTS) {
    const match = post.slug.match(/^daily-weather-forecast-kyrgyzstan-(\d{4}-\d{2}-\d{2})$/);
    if (!match) continue;
    const forecast = parsePost(post.translations.EN.content);
    if (!Object.keys(forecast).length) throw new Error(`No forecast found in ${post.slug}`);
    Object.assign(dayEntry(months, match[1]), { forecast, post: 1 });
  }
}

// Today's forecast as published this morning: the first run of the day wins,
// so a later manual run cannot swap in a closer-to-the-event forecast.
// Only a snapshot taken today counts (if the morning update failed, it is older).
const snapshot = JSON.parse(await readFile(SNAPSHOT, 'utf8'));
const snapshotDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(new Date(snapshot.generatedAt));
const entry = dayEntry(months, today);
if (!entry.forecast && snapshotDay === today) {
  const forecast = {};
  for (const city of KYRGYZSTAN_CITIES) {
    const day = (snapshot.cities[city.id] || []).find(d => d.date === today);
    if (day) forecast[city.id] = [day.max, day.min, day.precip ?? 0, day.code ?? null];
  }
  if (Object.keys(forecast).length) entry.forecast = forecast;
}

// ERA5 values are preliminary for a while, so the last 3 weeks are refreshed daily.
// Only days the site published a forecast for (or already holds) are kept.
const addDays = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const held = Object.values(months).flatMap(m => Object.keys(m.days)).sort();
const start = BACKFILL ? held[0] : addDays(today, -21);
if (BACKFILL) for (const m of Object.values(months)) for (const day of Object.values(m.days)) delete day.actual;
// In the daily run a failed ERA5 request must not lose today's forecast: the
// missing days are filled on a later run.
let actuals = {};
try {
  actuals = await fetchActuals(start, addDays(today, -1));
} catch (error) {
  if (BACKFILL) throw error;
  console.warn(`Daily archive: no ERA5 values this run (${error.message}).`);
}
for (const [date, actual] of Object.entries(actuals)) {
  const day = months[date.slice(0, 7)]?.days[date];
  if (day) day.actual = actual;
}

// Key order inside a day: forecast, actual, post.
for (const month of Object.values(months)) {
  for (const [date, day] of Object.entries(month.days)) {
    if (!day.forecast && !day.actual) { delete month.days[date]; continue; }
    month.days[date] = Object.fromEntries(['forecast', 'actual', 'post'].filter(key => day[key] != null).map(key => [key, day[key]]));
  }
}
await saveMonths(months);
const count = Object.values(months).reduce((sum, m) => sum + Object.keys(m.days).length, 0);
console.log(`Daily archive: ${Object.keys(months).length} months, ${count} days (today ${today}).`);
