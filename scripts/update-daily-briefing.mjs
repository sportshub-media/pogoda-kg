import { mkdir, writeFile } from 'node:fs/promises';
import { ALL_LOCATIONS } from '../src/js/config.js';
import { KYRGYZSTAN_PASSES } from '../src/js/passes-data.js';
import { LONG_CITIES, LONG_DAYS } from '../src/js/long-view.js';
import { AIR_CITIES } from '../src/js/air-view.js';

const cities = [
  ['bishkek', 'Bishkek', 'Бишкек', 42.8746, 74.5698],
  ['osh', 'Osh', 'Ош', 40.514, 72.8161],
  ['karakol', 'Karakol', 'Каракол', 42.4907, 78.3936],
  ['naryn', 'Naryn', 'Нарын', 41.4287, 75.9911],
  ['jalal-abad', 'Jalal-Abad', 'Жалал-Абад', 40.9333, 72.9833]
];
const params = new URLSearchParams({
  latitude: cities.map(city => city[3]).join(','), longitude: cities.map(city => city[4]).join(','),
  current: 'temperature_2m,weather_code', daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
  forecast_days: '1', timezone: 'Asia/Bishkek'
});
const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
if (!response.ok) throw new Error(`Open-Meteo returned ${response.status}`);
const weather = await response.json();
const records = Array.isArray(weather) ? weather : [weather];
if (records.length !== cities.length) throw new Error('Incomplete weather data');
const brief = {
  generatedAt: new Date().toISOString(),
  cities: cities.map((city, index) => ({
    id: city[0], en: city[1], kg: city[2], ru: city[2],
    temp: Math.round(records[index].current.temperature_2m),
    high: Math.round(records[index].daily.temperature_2m_max[0]),
    low: Math.round(records[index].daily.temperature_2m_min[0]),
    precip: records[index].daily.precipitation_probability_max[0],
    code: records[index].current.weather_code
  }))
};
const output = `// Generated at ${brief.generatedAt}; do not edit by hand.\nexport const DAILY_BRIEFING = ${JSON.stringify(brief, null, 2)};\n`;
await writeFile(new URL('../src/js/daily-briefing-data.js', import.meta.url), output);

// 7-day forecast for every city and village page. build.js renders it into the HTML so the
// forecast can be read without JavaScript (SEO audit C2); the browser replaces it
// with live data. Best-effort: on failure the previous snapshot is kept rather
// than blocking the daily briefing.
try {
  const snapshotParams = new URLSearchParams({
    latitude: ALL_LOCATIONS.map(city => city.lat).join(','), longitude: ALL_LOCATIONS.map(city => city.lon).join(','),
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max', forecast_days: '7', timezone: 'Asia/Bishkek'
  });
  const snapshotResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${snapshotParams}`);
  if (!snapshotResponse.ok) throw new Error(`Open-Meteo returned ${snapshotResponse.status}`);
  const snapshotJson = await snapshotResponse.json();
  const forecasts = Array.isArray(snapshotJson) ? snapshotJson : [snapshotJson];
  if (forecasts.length !== ALL_LOCATIONS.length || forecasts.some(record => !record.daily?.time?.length)) throw new Error('Incomplete forecast data');
  const snapshot = {
    generatedAt: brief.generatedAt,
    cities: Object.fromEntries(ALL_LOCATIONS.map((city, index) => {
      const daily = forecasts[index].daily;
      return [city.id, daily.time.map((date, day) => ({
        date, code: daily.weather_code[day],
        max: Math.round(daily.temperature_2m_max[day]), min: Math.round(daily.temperature_2m_min[day]),
        precip: daily.precipitation_probability_max[day]
      }))];
    }))
  };
  // Mountain passes: 3 days, with snowfall and wind, for /passes.
  try {
    const passParams = new URLSearchParams({
      latitude: KYRGYZSTAN_PASSES.map(pass => pass.lat).join(','), longitude: KYRGYZSTAN_PASSES.map(pass => pass.lon).join(','),
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum,wind_speed_10m_max', forecast_days: '3', timezone: 'Asia/Bishkek'
    });
    const passResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${passParams}`);
    if (!passResponse.ok) throw new Error(`Open-Meteo returned ${passResponse.status}`);
    const passJson = await passResponse.json();
    const passRecords = Array.isArray(passJson) ? passJson : [passJson];
    if (passRecords.length !== KYRGYZSTAN_PASSES.length) throw new Error('Incomplete pass data');
    snapshot.passes = Object.fromEntries(KYRGYZSTAN_PASSES.map((pass, index) => {
      const daily = passRecords[index].daily;
      return [pass.id, { gridElevation: Math.round(passRecords[index].elevation), days: daily.time.map((date, day) => ({
        date, code: daily.weather_code[day],
        max: Math.round(daily.temperature_2m_max[day]), min: Math.round(daily.temperature_2m_min[day]),
        precip: daily.precipitation_probability_max[day], snowCm: Math.round(daily.snowfall_sum[day] * 10) / 10,
        wind: Math.round(daily.wind_speed_10m_max[day])
      })) }];
    }));
  } catch (error) {
    console.warn(`Pass snapshot not updated: ${error.message}`);
  }
  // 14 days for the biggest cities, for /bishkek/14-days etc. (long-view.js).
  try {
    const longCities = LONG_CITIES.map(id => ALL_LOCATIONS.find(city => city.id === id));
    const longParams = new URLSearchParams({
      latitude: longCities.map(city => city.lat).join(','), longitude: longCities.map(city => city.lon).join(','),
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
      forecast_days: String(LONG_DAYS), timezone: 'Asia/Bishkek', wind_speed_unit: 'kmh'
    });
    const longResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${longParams}`);
    if (!longResponse.ok) throw new Error(`Open-Meteo returned ${longResponse.status}`);
    const longJson = await longResponse.json();
    const longRecords = Array.isArray(longJson) ? longJson : [longJson];
    if (longRecords.length !== longCities.length || longRecords.some(record => record.daily?.time?.length !== LONG_DAYS)) throw new Error('Incomplete 14-day data');
    snapshot.long = Object.fromEntries(longCities.map((city, index) => {
      const daily = longRecords[index].daily;
      return [city.id, daily.time.map((date, day) => ({
        date, code: daily.weather_code[day],
        max: Math.round(daily.temperature_2m_max[day]), min: Math.round(daily.temperature_2m_min[day]),
        precip: daily.precipitation_probability_max[day] ?? 0, mm: Math.round((daily.precipitation_sum[day] ?? 0) * 10) / 10,
        wind: Math.round(daily.wind_speed_10m_max[day])
      }))];
    }));
  } catch (error) {
    console.warn(`14-day snapshot not updated: ${error.message}`);
  }
  // Air quality for Bishkek and Osh: the CAMS model via Open-Meteo, hourly, for
  // /bishkek/air-quality (air-view.js). A model estimate, labelled as such on the page.
  try {
    const airCities = AIR_CITIES.map(id => ALL_LOCATIONS.find(city => city.id === id));
    const airParams = new URLSearchParams({
      latitude: airCities.map(city => city.lat).join(','), longitude: airCities.map(city => city.lon).join(','),
      hourly: 'pm2_5,pm10,us_aqi', forecast_days: '3', timezone: 'Asia/Bishkek'
    });
    const airResponse = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${airParams}`);
    if (!airResponse.ok) throw new Error(`Open-Meteo air quality returned ${airResponse.status}`);
    const airJson = await airResponse.json();
    const airRecords = Array.isArray(airJson) ? airJson : [airJson];
    if (airRecords.length !== airCities.length || airRecords.some(record => !record.hourly?.time?.length)) throw new Error('Incomplete air quality data');
    snapshot.air = Object.fromEntries(airCities.map((city, index) => {
      const hourly = airRecords[index].hourly;
      return [city.id, hourly.time.map((time, i) => ({
        time,
        pm25: hourly.pm2_5[i] == null ? null : Math.round(hourly.pm2_5[i] * 10) / 10,
        pm10: hourly.pm10[i] == null ? null : Math.round(hourly.pm10[i] * 10) / 10,
        aqi: hourly.us_aqi[i] == null ? null : Math.round(hourly.us_aqi[i])
      }))];
    }));
  } catch (error) {
    console.warn(`Air quality snapshot not updated: ${error.message}`);
  }
  await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
  await writeFile(new URL('../src/data/forecast-snapshot.json', import.meta.url), `${JSON.stringify(snapshot, null, 1)}\n`);
} catch (error) {
  console.warn(`Forecast snapshot not updated: ${error.message}`);
}

// Conditions at the time of the run plus 48 hourly steps (today and tomorrow) for
// every place, so build.js can put today's values, the 24-hour strip and the
// "tomorrow" pages in the HTML (audit: they were drawn only by JavaScript). One
// compact line per place keeps the daily diff readable. Best-effort, like above.
try {
  const hourlyParams = new URLSearchParams({
    latitude: ALL_LOCATIONS.map(city => city.lat).join(','), longitude: ALL_LOCATIONS.map(city => city.lon).join(','),
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m,surface_pressure',
    hourly: 'temperature_2m,weather_code,precipitation_probability,wind_speed_10m,visibility,is_day',
    daily: 'sunrise,sunset', forecast_days: '2', timezone: 'Asia/Bishkek', wind_speed_unit: 'kmh'
  });
  const hourlyResponse = await fetch(`https://api.open-meteo.com/v1/forecast?${hourlyParams}`);
  if (!hourlyResponse.ok) throw new Error(`Open-Meteo returned ${hourlyResponse.status}`);
  const hourlyJson = await hourlyResponse.json();
  const records = Array.isArray(hourlyJson) ? hourlyJson : [hourlyJson];
  if (records.length !== ALL_LOCATIONS.length || records.some(record => record.hourly?.time?.length !== 48 || !record.current)) throw new Error('Incomplete hourly data');
  const round = value => (Number.isFinite(value) ? Math.round(value) : null);
  const places = ALL_LOCATIONS.map((city, index) => {
    const { current, hourly, daily } = records[index];
    const hour = Math.max(0, hourly.time.findIndex(time => time.slice(0, 13) === current.time.slice(0, 13)));
    return [city.id, {
      now: {
        time: current.time, temp: round(current.temperature_2m), feels: round(current.apparent_temperature),
        humidity: round(current.relative_humidity_2m), code: current.weather_code, isDay: current.is_day,
        wind: round(current.wind_speed_10m), pressure: round(current.surface_pressure), visibility: round(hourly.visibility[hour])
      },
      start: hourly.time[0],
      temp: hourly.temperature_2m.map(round), code: hourly.weather_code, precip: hourly.precipitation_probability.map(round),
      wind: hourly.wind_speed_10m.map(round), isDay: hourly.is_day,
      sun: daily.time.map((date, day) => [daily.sunrise[day].slice(11), daily.sunset[day].slice(11)])
    }];
  });
  const lines = places.map(([id, place]) => `  ${JSON.stringify(id)}: ${JSON.stringify(place)}`);
  await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
  await writeFile(new URL('../src/data/hourly-snapshot.json', import.meta.url),
    `{\n "generatedAt": ${JSON.stringify(brief.generatedAt)},\n "places": {\n${lines.join(',\n')}\n }\n}\n`);
} catch (error) {
  console.warn(`Hourly snapshot not updated: ${error.message}`);
}

// Official warnings from Kyrgyzhydromet, copied each morning with attribution
// (owner's decision, Dec 2026: meteo.kg sends no CORS headers, so browsers can't
// read it live). Russian and Kyrgyz texts only; meteo.kg has no English text.
// Levels are meteo.kg's map colours: 100 red, 200 orange, 300 yellow, null none.
const METEO_REGIONS = { 'chu.json': 'chuy', 'issyk kyl.json': 'issykkul', 'naryn.json': 'naryn', 'talas.json': 'talas', 'jalal abad.json': 'jalalabad', 'osh.json': 'osh', 'batken.json': 'batken' };
try {
  const getJson = async url => {
    const response = await fetch(url, { headers: { 'User-Agent': 'PogodaKg/1.0 (+https://pogoda.kg)' } });
    if (!response.ok) throw new Error(`${url} returned ${response.status}`);
    return response.json();
  };
  const [ru, kg] = await Promise.all([getJson('https://www.meteo.kg/ru/alarms-data.json'), getJson('https://www.meteo.kg/alarms-data.json')]);
  const regions = {};
  for (const [id, item] of Object.entries(ru || {})) {
    const key = METEO_REGIONS[item.geoJson];
    if (!key) { console.warn(`Unknown meteo.kg region file: ${item.geoJson}`); continue; }
    const kgHazards = kg?.[id]?.hazards || [];
    const list = (item.hazards || []).filter(hazard => hazard.message?.trim()).map((hazard, index) => {
      const kgHazard = kgHazards[index]?.hazadTypeIcon === hazard.hazadTypeIcon ? kgHazards[index] : kgHazards.find(other => other.hazadTypeIcon === hazard.hazadTypeIcon);
      return { level: [100, 200, 300].includes(hazard.hazardLevel) ? hazard.hazardLevel : null, type: hazard.hazadTypeIcon, ru: hazard.message.trim(), kg: kgHazard?.message?.trim() || '' };
    });
    if (list.length) regions[key] = list;
  }
  await writeFile(new URL('../src/data/warnings.json', import.meta.url),
    `${JSON.stringify({ fetchedAt: new Date().toISOString(), source: 'https://www.meteo.kg/ru/alarms', regions }, null, 1)}\n`);
} catch (error) {
  console.warn(`Warnings not updated: ${error.message}`);
}
