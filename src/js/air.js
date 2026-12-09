// /bishkek/air-quality: refreshes the summary and the 48-hour table with the latest
// CAMS model run from the Open-Meteo air quality API. The server-rendered values stay
// if the request fails.
import { initTheme } from './theme.js';
import { getCurrentLang, initLangSwitcher } from './i18n.js';
import { airBlocks } from './air-view.js';

const NOTE = {
  EN: time => `Model values updated at ${time} (UTC+6).`,
  RU: time => `Значения модели обновлены в ${time} (UTC+6).`,
  KG: time => `Моделдин маанилери саат ${time} жаңыланды (UTC+6).`
};

async function refresh(page) {
  const lang = getCurrentLang() || 'KG';
  const params = new URLSearchParams({
    latitude: page.dataset.lat, longitude: page.dataset.lon,
    hourly: 'pm2_5,pm10,us_aqi', forecast_days: '3', timezone: 'Asia/Bishkek'
  });
  const response = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${params}`);
  if (!response.ok) throw new Error(`Open-Meteo air quality returned ${response.status}`);
  const { hourly } = await response.json();
  const nowIso = `${new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 13)}:00`;
  const hours = hourly.time.map((time, i) => ({
    time,
    pm25: hourly.pm2_5[i] == null ? null : Math.round(hourly.pm2_5[i] * 10) / 10,
    pm10: hourly.pm10[i] == null ? null : Math.round(hourly.pm10[i] * 10) / 10,
    aqi: hourly.us_aqi[i] == null ? null : Math.round(hourly.us_aqi[i])
  })).filter(h => h.time >= nowIso);
  const blocks = airBlocks({ lang, place: { name: page.dataset.name, prep: page.dataset.prep }, hours });
  if (!blocks.rows) return;
  document.getElementById('airSummary').textContent = blocks.summary;
  document.getElementById('airRows').innerHTML = blocks.rows;
  document.getElementById('airNote').textContent = NOTE[lang](new Date(Date.now() + 6 * 3600e3).toISOString().slice(11, 16));
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initLangSwitcher();
  const page = document.getElementById('airPage');
  if (page) refresh(page).catch(() => {});
});
