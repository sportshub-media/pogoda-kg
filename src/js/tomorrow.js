// Pogoda Kg - /bishkek/tomorrow etc. build.js writes the page from the morning
// snapshot; this replaces the summary and both tables with the live Open-Meteo
// forecast, which also gives the right day when the page was built yesterday.
import { initTheme } from './theme.js';
import { TRANSLATIONS, getCurrentLang, initLangSwitcher } from './i18n.js';
import { WMO_WEATHER_CODES } from './config.js';
import { formatWind } from './units.js';
import { addDays, bishkekDate, tomorrowBlocks } from './tomorrow-view.js';

const NOTE = {
  EN: time => `Live Open-Meteo forecast, loaded at ${time} (UTC+6).`,
  RU: time => `Актуальный прогноз Open-Meteo, загружен в ${time} (UTC+6).`,
  KG: time => `Open-Meteo акыркы божомолу, ${time} (UTC+6) жүктөлгөн.`
};

// Same night icons as api.js.
function condition(code, isDay, t) {
  const info = WMO_WEATHER_CODES[code] || { labelKey: 'cond_unknown', svg: '<span aria-hidden="true">—</span>' };
  let { svg, labelKey } = info;
  if (!isDay && [0, 1, 2].includes(code)) {
    svg = `<img src="/assets/animated/${code === 0 ? 'night' : `cloudy-night-${code}`}.svg" class="weather-anim-icon" width="64" height="64" alt="">`;
    if (code === 0) labelKey = 'cond_clear_night';
  }
  return { label: t[labelKey] || '', svg: svg.replace('<img ', '<img loading="lazy" ').replace(/ alt="[^"]*"/, ' alt=""') };
}

async function refresh() {
  const page = document.getElementById('tomorrowPage');
  const lat = Number(page?.dataset.lat), lon = Number(page?.dataset.lon);
  if (!page || !Number.isFinite(lat) || !Number.isFinite(lon)) return;
  const params = new URLSearchParams({
    latitude: lat, longitude: lon,
    hourly: 'temperature_2m,weather_code,precipitation_probability,wind_speed_10m,is_day',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
    forecast_days: '3', timezone: 'Asia/Bishkek', wind_speed_unit: 'kmh'
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let data;
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal });
    if (!response.ok) return;
    data = await response.json();
  } catch { return; } finally { clearTimeout(timeout); }

  const today = bishkekDate(), date = addDays(today, 1);
  const dayIndex = data.daily?.time?.indexOf(date) ?? -1;
  const first = data.hourly?.time?.findIndex(time => time.startsWith(date)) ?? -1;
  if (dayIndex < 0 || first < 0 || data.hourly.time.length < first + 24) return;
  const { daily, hourly } = data;
  const round = Math.round;
  const lang = getCurrentLang(), t = TRANSLATIONS[lang] || TRANSLATIONS.KG;
  const blocks = tomorrowBlocks({
    lang, t, place: { name: page.dataset.name, prep: page.dataset.prep }, date,
    day: { code: daily.weather_code[dayIndex], max: round(daily.temperature_2m_max[dayIndex]), min: round(daily.temperature_2m_min[dayIndex]), precip: daily.precipitation_probability_max[dayIndex] ?? 0 },
    todayMax: round(daily.temperature_2m_max[daily.time.indexOf(today)]),
    hours: Array.from({ length: 24 }, (_, h) => ({
      temp: round(hourly.temperature_2m[first + h]), code: hourly.weather_code[first + h],
      precip: hourly.precipitation_probability[first + h] ?? 0, wind: round(hourly.wind_speed_10m[first + h]), isDay: hourly.is_day[first + h]
    })),
    sun: [daily.sunrise[dayIndex].slice(11), daily.sunset[dayIndex].slice(11)],
    condition: (code, isDay) => condition(code, isDay, t),
    wind: kmh => formatWind(kmh, lang)
  });
  document.getElementById('tomorrowDate').textContent = blocks.date;
  document.getElementById('tomorrowSummary').textContent = blocks.summary;
  document.getElementById('tomorrowParts').innerHTML = blocks.parts;
  document.getElementById('tomorrowHourly').innerHTML = blocks.hourly;
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Bishkek' }).format(new Date());
  document.getElementById('tomorrowNote').textContent = (NOTE[lang] || NOTE.KG)(time);
  // The other cities' values came from the build; after midnight they are for the wrong day.
  if (page.dataset.date !== date) document.querySelectorAll('.tomorrow-other li span').forEach(span => span.remove());
}

document.addEventListener('DOMContentLoaded', () => { initTheme(); initLangSwitcher(); refresh(); });
