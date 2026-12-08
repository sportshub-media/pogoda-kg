import { weatherText, weatherStatus } from './weather-status.js';
// Pogoda Kg - Interactive Weather Map Controller
import { ALL_LOCATIONS } from './config.js';
import { REFRESH_MS, fetchCurrentBatch } from './api.js';
import { initTheme } from './theme.js';
import { initLangSwitcher, TRANSLATIONS, getCurrentLang, getRegionName } from './i18n.js';
import { initMiniWeather, refreshMiniWeather } from './mini-weather.js';
import { formatWind } from './units.js';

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
  leafletMap.on('zoomend', declutterLabels);
  window.addEventListener('resize', declutterLabels);
  await renderMarkers();
}

async function renderMarkers() {
  if (!markersLayer || !leafletMap) return;

  const version = ++renderVersion;

  const lang = getCurrentLang();
  const langPrefix = lang === 'KG' ? '' : `/${lang.toLowerCase()}`;

  // Every city and village gets the same labelled marker and popup, from one
  // batched request.
  let summaries = null;
  try { summaries = await fetchCurrentBatch(ALL_LOCATIONS); } catch {}
  if (version !== renderVersion) return;
  markersLayer.clearLayers();
  const results = ALL_LOCATIONS.map((city, index) => ({ city, data: summaries && summaries[index] }));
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

    const marker = L.marker([city.lat, city.lon], { icon: customIcon, title: `${displayName}: ${data.current.temp}°C`, village: Boolean(city.kind) }).addTo(markersLayer);

    marker.bindPopup(`
      <div style="padding:8px; font-family:sans-serif; text-align:center;">
        <p style="font-size:12px">${weatherStatus(data)}</p>
        <h3 style="margin:0 0 4px 0; font-size:18px;">${displayName} <small>(${getCurrentLang() === 'EN' ? city.nativeName : city.name})</small></h3>
        <div style="font-size:12px; color:#64748B;">${getRegionName(city, lang)}</div>
        <div style="font-size:32px; font-weight:800; color:#FF9F43; margin:8px 0;">${data.current.temp}°C</div>
        <div style="font-size:14px; font-weight:600;">${getConditionStr(data.current.conditionKey)}</div>
        <div style="font-size:12px; margin-top:8px; display:flex; justify-content:space-around;">
          <span>💨 ${formatWind(data.current.windSpeed, lang)}</span>
          <span>💧 ${data.current.humidity}%</span>
        </div>
        <a href="${langPrefix}/${city.id}" style="display:inline-block; margin-top:12px; background:#FF9F43; color:white; padding:6px 14px; border-radius:16px; font-size:12px; text-decoration:none; font-weight:700;">${TRANSLATIONS[lang].view_forecast_btn}</a>
      </div>
    `);
  }
  declutterLabels();
}

// 61 labels don't fit side by side at country zoom. Every place has the same label as
// Bishkek; the 17 city labels always show (as before), and a village label that would
// cover another label shrinks to an orange dot until zooming in gives it room. The dot
// opens the same popup.
function declutterLabels() {
  if (!markersLayer) return;
  const placed = [], villages = [];
  markersLayer.eachLayer(marker => {
    const el = marker.getElement && marker.getElement();
    if (!el || !el.firstElementChild) return;
    el.classList.remove('is-collapsed');
    if (marker.options.village) villages.push(el);
    else placed.push(el.firstElementChild.getBoundingClientRect());
  });
  const gap = 3;
  for (const el of villages) {
    const box = el.firstElementChild.getBoundingClientRect();
    const hit = placed.some(b => box.left < b.right + gap && box.right > b.left - gap && box.top < b.bottom + gap && box.bottom > b.top - gap);
    if (hit) el.classList.add('is-collapsed');
    else placed.push(box);
  }
}
