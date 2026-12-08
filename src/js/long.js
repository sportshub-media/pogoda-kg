// Pogoda Kg - /bishkek/14-days etc. build.js writes the page from the morning
// snapshot; this replaces the summary and the table with the live Open-Meteo
// forecast, which also starts the list on the right day after midnight.
import { initTheme } from './theme.js';
import { TRANSLATIONS, getCurrentLang, initLangSwitcher } from './i18n.js';
import { WMO_WEATHER_CODES } from './config.js';
import { formatWind } from './units.js';
import { LONG_DAYS, longBlocks } from './long-view.js';

const NOTE = {
  EN: time => `Live Open-Meteo forecast, loaded at ${time} (UTC+6).`,
  RU: time => `Актуальный прогноз Open-Meteo, загружен в ${time} (UTC+6).`,
  KG: time => `Open-Meteo акыркы божомолу, ${time} (UTC+6) жүктөлгөн.`
};

function condition(code, t) {
  const info = WMO_WEATHER_CODES[code] || { labelKey: 'cond_unknown', svg: '<span aria-hidden="true">—</span>' };
  return { label: t[info.labelKey] || '', svg: info.svg.replace('<img ', '<img loading="lazy" ').replace(/ alt="[^"]*"/, ' alt=""') };
}

async function refresh() {
  const page = document.getElementById('longPage');
  const lat = Number(page?.dataset.lat), lon = Number(page?.dataset.lon);
  if (!page || !Number.isFinite(lat) || !Number.isFinite(lon)) return;
  const params = new URLSearchParams({
    latitude: lat, longitude: lon,
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max',
    forecast_days: String(LONG_DAYS), timezone: 'Asia/Bishkek', wind_speed_unit: 'kmh'
  });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  let data;
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal });
    if (!response.ok) return;
    data = await response.json();
  } catch { return; } finally { clearTimeout(timeout); }

  const daily = data.daily;
  if (!daily?.time?.length) return;
  const round = Math.round;
  const days = daily.time.map((date, i) => ({
    date, code: daily.weather_code[i], max: round(daily.temperature_2m_max[i]), min: round(daily.temperature_2m_min[i]),
    precip: daily.precipitation_probability_max[i] ?? 0, mm: round((daily.precipitation_sum[i] ?? 0) * 10) / 10, wind: round(daily.wind_speed_10m_max[i])
  }));
  const { normMonth, normMax, normMin } = page.dataset;
  // The month's average only applies while the list still starts in that month.
  const month = Number(days[0].date.slice(5, 7)) - 1;
  const normal = normMonth !== undefined && Number(normMonth) === month ? { month, max: Number(normMax), min: Number(normMin) } : null;
  const lang = getCurrentLang(), t = TRANSLATIONS[lang] || TRANSLATIONS.KG;
  const blocks = longBlocks({
    lang, place: { name: page.dataset.name, prep: page.dataset.prep }, days, normal,
    labels: { today: t.today, tomorrow: t.tomorrow },
    condition: code => condition(code, t),
    wind: kmh => formatWind(kmh, lang)
  });
  document.getElementById('longSummary').textContent = blocks.summary;
  document.getElementById('longRows').innerHTML = blocks.rows;
  const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Bishkek' }).format(new Date());
  document.getElementById('longNote').textContent = (NOTE[lang] || NOTE.KG)(time);
}

document.addEventListener('DOMContentLoaded', () => { initTheme(); initLangSwitcher(); refresh(); });
