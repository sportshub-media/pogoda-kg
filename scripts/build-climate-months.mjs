// One-off (re-run yearly at most): per-month climate statistics for the cities
// that have month pages (/bishkek/climate/january etc.), from 10 years of daily
// ERA5 data via Open-Meteo's historical weather API. (No sunshine: ERA5's
// sunshine_duration ran well above station values, e.g. 6.7 h vs ~4 h a day in
// Bishkek in January.) Writes
// src/data/climate-months.json, which build.js renders next to the monthly
// averages in climate-normals.json.
//   node scripts/build-climate-months.mjs
import { writeFile } from 'node:fs/promises';
import { ALL_LOCATIONS } from '../src/js/config.js';
import { LONG_CITIES } from '../src/js/long-view.js';

const START = '2016-01-01', END = '2025-12-31', PERIOD = '2016–2025';
const OUT = new URL('../src/data/climate-months.json', import.meta.url);
const round1 = value => Math.round(value * 10) / 10;
const pct = (n, total) => Math.round((100 * n) / total);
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
    const wait = response.status === 429 ? 5 * 60000 : 15000 * attempt;
    console.log(`${city.id}: HTTP ${response.status}, retrying in ${Math.round(wait / 1000)} s`);
    await sleep(wait);
  }
}

const cities = {};
for (const id of LONG_CITIES) {
  const city = ALL_LOCATIONS.find(place => place.id === id);
  const { daily } = await fetchCity(city);
  const months = Array.from({ length: 12 }, () => ({ days: [], years: {} }));
  daily.time.forEach((date, i) => {
    const max = daily.temperature_2m_max[i], min = daily.temperature_2m_min[i];
    if (max == null || min == null) return;
    const month = months[Number(date.slice(5, 7)) - 1];
    const day = { date, max, min, mm: daily.precipitation_sum[i] ?? 0, snow: daily.snowfall_sum[i] ?? 0 };
    month.days.push(day);
    (month.years[date.slice(0, 4)] ||= []).push(day);
  });
  cities[id] = months.map(({ days, years }) => {
    const n = days.length;
    const hottest = days.reduce((a, b) => (b.max > a.max ? b : a));
    const coldest = days.reduce((a, b) => (b.min < a.min ? b : a));
    const yearly = Object.entries(years).map(([year, list]) => ({
      year, max: round1(list.reduce((s, d) => s + d.max, 0) / list.length), min: round1(list.reduce((s, d) => s + d.min, 0) / list.length),
      mm: Math.round(list.reduce((s, d) => s + d.mm, 0))
    }));
    const warmYear = yearly.reduce((a, b) => (b.max > a.max ? b : a));
    const coldYear = yearly.reduce((a, b) => (b.max < a.max ? b : a));
    return {
      frostPct: pct(days.filter(d => d.min < 0).length, n),
      icePct: pct(days.filter(d => d.max < 0).length, n),
      hotPct: pct(days.filter(d => d.max >= 30).length, n),
      wetPct: pct(days.filter(d => d.mm >= 1).length, n),
      snowPct: pct(days.filter(d => d.snow >= 0.5).length, n),
      recMax: [round1(hottest.max), hottest.date],
      recMin: [round1(coldest.min), coldest.date],
      warmYear: [warmYear.year, warmYear.max],
      coldYear: [coldYear.year, coldYear.max]
    };
  });
  console.log(`${id}: done`);
}

await writeFile(OUT, `${JSON.stringify({
  source: 'Open-Meteo historical weather API (ERA5 / ERA5-Land reanalysis)',
  period: PERIOD,
  generatedAt: new Date().toISOString(),
  cities
}, null, 1)}\n`);
