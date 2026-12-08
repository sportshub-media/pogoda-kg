import { weatherText, weatherStatus } from './weather-status.js';
// Pogoda Kg - Interactive Weather Map Controller
import { KYRGYZSTAN_CITIES, KYRGYZSTAN_VILLAGES } from './config.js';
import { REFRESH_MS, fetchWeatherData, fetchCurrentBatch } from './api.js';
import { initTheme } from './theme.js';
import { initLangSwitcher, TRANSLATIONS, getCurrentLang, getRegionName } from './i18n.js';
import { initMiniWeather, refreshMiniWeather } from './mini-weather.js';

let leafletMap = null;
let markersLayer = null;
let renderVersion = 0;

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMiniWeather();
  // Pass a callback to re-render markers when language changes
  initLangSwitcher((lang) => {
    if (leafletMap) renderMarkers();
    refreshMiniWeather(lang);
  });
  initKyrgyzstanMap();
  setInterval(() => { if (!document.hidden) renderMarkers(); }, REFRESH_MS);
});

function getConditionStr(conditionKey) {
  const lang = getCurrentLang();
  return TRANSLATIONS[lang] && TRANSLATIONS[lang][conditionKey] ? TRANSLATIONS[lang][conditionKey] : conditionKey;
}

function getCityName(city) {
  const lang = getCurrentLang();
  if (lang === 'RU') return city.ruName || ({ 'jalal-abad': 'Джалал-Абад', uzgen: 'Узген' })[city.id] || city.nativeName;
  return lang === 'KG' ? city.nativeName : city.name;
}

async function initKyrgyzstanMap() {
  const mapContainer = document.getElementById('kyrgyzstanWeatherMap');
  if (!mapContainer || typeof L === 'undefined') return;

  // Initialize Leaflet Map over Kyrgyzstan
  leafletMap = L.map('kyrgyzstanWeatherMap').setView([41.5000, 74.8000], 7);
  // Drop Leaflet's default "🇺🇦 Leaflet" branding prefix, keep only our own attribution.
  leafletMap.attributionControl.setPrefix(false);

  // Add OpenStreetMap base tile layer
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '© OpenStreetMap contributors | Pogoda Kg'
  }).addTo(leafletMap);

  markersLayer = L.layerGroup().addTo(leafletMap);
  await renderMarkers();
}

async function renderMarkers() {
  if (!markersLayer || !leafletMap) return;

  const version = ++renderVersion;
  markersLayer.clearLayers();

  const lang = getCurrentLang();
  const langPrefix = lang === 'KG' ? '' : `/${lang.toLowerCase()}`;

  const [results, villageWeather] = await Promise.all([
    Promise.all(KYRGYZSTAN_CITIES.map(async city => {
      try { return { city, data: await fetchWeatherData(city.lat, city.lon) }; }
      catch { return { city, data: null }; }
    })),
    fetchCurrentBatch(KYRGYZSTAN_VILLAGES).catch(() => null)
  ]);
  if (version !== renderVersion) return;

  // Villages: small dots under the city labels; name and temperature on hover/tap.
  KYRGYZSTAN_VILLAGES.forEach((village, index) => {
    const weather = villageWeather && villageWeather[index];
    const name = getCityName(village);
    const temp = weather ? `${weather.temp}°C` : weatherText('unavailable');
    L.circleMarker([village.lat, village.lon], { radius: 6, color: '#FFFFFF', weight: 2, fillColor: '#FF9F43', fillOpacity: 1 })
      .addTo(markersLayer)
      .bindTooltip(`${name}: ${temp}`, { direction: 'top', offset: [0, -6] })
      .bindPopup(`
      <div style="padding:8px; font-family:sans-serif; text-align:center;">
        <h3 style="margin:0 0 4px 0; font-size:16px;">${name}</h3>
        <div style="font-size:12px; color:#64748B;">${getRegionName(village, lang)}</div>
        <div style="font-size:28px; font-weight:800; color:#FF9F43; margin:8px 0;">${temp}</div>
        ${weather ? `<div style="font-size:14px; font-weight:600;">${getConditionStr(weather.conditionKey)}</div>
        <div style="font-size:12px; margin-top:6px;">💨 ${weather.windSpeed} ${TRANSLATIONS[lang]?.wind_unit || "km/h"}</div>` : ''}
        <a href="${langPrefix}/${village.id}" style="display:inline-block; margin-top:12px; background:#FF9F43; color:white; padding:6px 14px; border-radius:16px; font-size:12px; text-decoration:none; font-weight:700;">${TRANSLATIONS[lang].view_forecast_btn}</a>
      </div>`);
  });
  for (const {city, data} of results) {
    if (!data) {
      L.marker([city.lat, city.lon]).addTo(markersLayer).bindPopup(`${getCityName(city)}: ${weatherText('unavailable')}`);
      continue;
    }
    const displayName = getCityName(city);
    
    // Custom HTML Marker Icon. No fixed iconSize — labels vary a lot in length
    // (city name + temperature), so the pill must size itself to its own text
    // instead of being stretched/clipped to a fixed box.
    const customIcon = L.divIcon({
      className: 'custom-weather-marker',
      html: `
        <div style="display:inline-block; background:var(--primary); color:white; padding:6px 12px; border-radius:20px; font-weight:700; font-size:13px; box-shadow:0 4px 12px rgba(0,0,0,0.3); white-space:nowrap; border:2px solid white; transform:translate(-50%, -50%);">
          ${displayName}: ${data.current.temp}°C
        </div>
      `
    });

    const marker = L.marker([city.lat, city.lon], { icon: customIcon }).addTo(markersLayer);

    marker.bindPopup(`
      <div style="padding:8px; font-family:sans-serif; text-align:center;">
        <p style="font-size:12px">${weatherStatus(data)}</p>
        <h3 style="margin:0 0 4px 0; font-size:18px;">${displayName} <small>(${getCurrentLang() === 'EN' ? city.nativeName : city.name})</small></h3>
        <div style="font-size:12px; color:#64748B;">${getRegionName(city, lang)}</div>
        <div style="font-size:32px; font-weight:800; color:#FF9F43; margin:8px 0;">${data.current.temp}°C</div>
        <div style="font-size:14px; font-weight:600;">${getConditionStr(data.current.conditionKey)}</div>
        <div style="font-size:12px; margin-top:8px; display:flex; justify-content:space-around;">
          <span>💨 ${data.current.windSpeed} ${TRANSLATIONS[lang]?.wind_unit || "km/h"}</span>
          <span>💧 ${data.current.humidity}%</span>
        </div>
        <a href="${langPrefix}/${city.id}" style="display:inline-block; margin-top:12px; background:#FF9F43; color:white; padding:6px 14px; border-radius:16px; font-size:12px; text-decoration:none; font-weight:700;">${TRANSLATIONS[lang].view_forecast_btn}</a>
      </div>
    `);
  }
}
