import { showWeatherError, weatherStatus } from './weather-status.js';
// Pogoda Kg - Compact live-weather badge for pages with no forecast display of
// their own (FAQ, blog, contact, map, legal pages, 404). Always shows Bishkek,
// the site's default city, in the header.
import { REFRESH_MS, fetchWeatherData } from './api.js';
import { DEFAULT_CITY } from './config.js';
import { TRANSLATIONS, getCurrentLang } from './i18n.js';

let currentData = null;
let refreshStarted = false;

function render(lang) {
  const el = document.getElementById('miniWeatherWidget');
  if (!el || !currentData) return;
  const t = TRANSLATIONS[lang] || TRANSLATIONS.EN;
  const current = currentData.current;
  // Docked in the header (audit R6), so it names the city and links to its page.
  const name = lang === 'EN' ? DEFAULT_CITY.name : lang === 'RU' ? DEFAULT_CITY.ruName || DEFAULT_CITY.nativeName : DEFAULT_CITY.nativeName;
  el.innerHTML = `<a class="mini-weather-link" href="${lang === 'KG' ? '' : `/${lang.toLowerCase()}`}/${DEFAULT_CITY.id}">
    <div class="mini-weather-icon">${current.svg}</div>
    <div class="mini-weather-col">
      <div class="mini-weather-temp">${current.temp > 0 ? '+' : ''}${current.temp}°</div>
      <div class="mini-weather-feels">${name}</div>
    </div></a>`;
  el.title = `${t.feels_like} ≈ ${current.feelsLike > 0 ? '+' : ''}${current.feelsLike}° · ${weatherStatus(currentData)}`;
  el.classList.add('is-loaded');
}

export async function initMiniWeather() {
  const el = document.getElementById('miniWeatherWidget');
  if (!el) return;
  if (!refreshStarted) {
    refreshStarted = true;
    setInterval(() => { if (!document.hidden) initMiniWeather(); }, REFRESH_MS);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) initMiniWeather(); });
  }
  try {
    currentData = await fetchWeatherData(DEFAULT_CITY.lat, DEFAULT_CITY.lon);
    render(getCurrentLang());
  } catch { currentData = null; showWeatherError(el, initMiniWeather); }
}

export function refreshMiniWeather(lang) {
  render(lang);
}
