import { weatherText, weatherStatus, showWeatherError } from './weather-status.js';
import { storage, readRecentCities } from './storage.js';
// Pogoda Kg - Main Application Logic
import { KYRGYZSTAN_CITIES, ALL_LOCATIONS, DEFAULT_CITY } from './config.js';
import { moonIllumination, moonTimes, phaseIndex, nextPhase, moonSvg } from './moon.js';
import { REFRESH_MS, fetchWeatherData, fetchCurrentBatch } from './api.js';
import { formatWind, formatVisibility, formatPressure, shortWeekday } from './units.js';
import { initTheme } from './theme.js';
import { TRANSLATIONS, getCurrentLang, initLangSwitcher, getRegionName } from './i18n.js';
import { BLOG_POSTS } from './blog-posts-data.js';
import { initScrollReveal } from './reveal.js';
import { HOME_FAQ, CITY_FAQ } from './faq-data.js';

let currentCity = DEFAULT_CITY;
let weatherCache = {};
// True only on a real dedicated city page (e.g. /bishkek, /en/karakol). The homepage
// itself always shows the generic Kyrgyzstan-wide heading and Bishkek's weather.
let isDedicatedCityPage = false;

document.addEventListener('DOMContentLoaded', () => {
  // Legacy ?city= links now have real pages (e.g. /bishkek, /en/bishkek) — send
  // anyone still landing on the old query-param URL straight to the real page.
  const legacyCityParam = new URLSearchParams(window.location.search).get('city');
  if (legacyCityParam) {
    const legacyCity = ALL_LOCATIONS.find(c => c.id === legacyCityParam.toLowerCase());
    if (legacyCity) {
      const path = window.location.pathname;
      const prefix = path.startsWith('/en') ? '/en' : (path.startsWith('/ru') ? '/ru' : '');
      window.location.replace(`${prefix}/${legacyCity.id}`);
      return;
    }
  }

  initTheme();
  // initLangSwitcher() calls initMobileMenu() itself (same as every other page's
  // controller) — calling it again here double-attaches the toggle's click
  // listener, which opens then immediately closes the drawer on every click.

  // Read city from URL if passed from map
  const urlParams = new URLSearchParams(window.location.search);
  const cityParam = urlParams.get('city');

  const pathParts = window.location.pathname.split('/').filter(p => p.length > 0 && p !== 'en' && p !== 'ru' && p !== 'kg');
  const pathCity = pathParts[0] ? pathParts[0].replace('.html', '') : null;

  if (cityParam) {
    const found = ALL_LOCATIONS.find(c => c.id === cityParam);
    if (found) currentCity = found;
  } else if (pathCity) {
    const found = ALL_LOCATIONS.find(c => c.id === pathCity);
    if (found) {
      currentCity = found;
      isDedicatedCityPage = true;
    }
  }

  initLangSwitcher((lang) => {
    updateCityInfoDisplay(currentCity);
    renderNewsGrid(lang);
    renderFAQ(lang);
    if (weatherCache[currentCity.id]) {
      const data = weatherCache[currentCity.id];
      renderHeroCard(currentCity, data);
      renderHourlyForecast(data.hourly);
      renderTodayDetails(currentCity, data.current);
      renderWeeklyForecast(data.weekly);
      renderRecentSearches();
    }
    renderOtherCities();
  });
  renderNewsGrid(getCurrentLang());
  renderFAQ(getCurrentLang());
  setupSearch();
  setupHourlySlider();
  setupOtherCitiesScroll();
  renderOtherCities();
  loadCityWeather(currentCity);
  initScrollReveal();
  setInterval(() => { if (!document.hidden) { loadCityWeather(currentCity); renderOtherCities(); } }, REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadCityWeather(currentCity); });
});

const windText = kmh => formatWind(kmh, getCurrentLang());

function getCityName(city) {
  const lang = getCurrentLang();
  return lang === 'RU' ? ruCity(city).nom : lang === 'KG' ? city.nativeName : city.name;
}

function getConditionStr(conditionKey) {
  const lang = getCurrentLang();
  return TRANSLATIONS[lang]?.[conditionKey] || weatherText('unknown');
}

// Every city has its own dedicated, statically-generated page — switching cities from
// search, recent searches, or the "Other Cities" list should navigate there for real
// instead of swapping content in place, which left the URL/heading out of sync with
// what was actually displayed.
function navigateToCityPage(city) {
  const lang = getCurrentLang();
  const prefix = lang === 'KG' ? '' : `/${lang.toLowerCase()}`;
  window.location.href = `${prefix}/${city.id}`;
}

// 2. Load and render weather for a selected city
export async function loadCityWeather(city) {
  currentCity = city;
  updateCityInfoDisplay(city);
  saveRecentSearch(city);

  // Check cache first or fetch live
  try {
  const data = await fetchWeatherData(city.lat, city.lon);
  weatherCache[city.id] = data;

  renderHeroCard(city, data);
  renderHourlyForecast(data.hourly);
  renderTodayDetails(city, data.current);
  renderWeeklyForecast(data.weekly);
  renderRecentSearches();
  } catch {
    // build.js put the morning snapshot (labelled with its time) into the page: keep
    // it when the live request fails, and only clear what has no snapshot behind it.
    const hasSnapshot = id => document.getElementById(id)?.dataset.snapshot === 'true';
    if (!hasSnapshot('heroWeatherCard')) showWeatherError(document.getElementById('heroWeatherCard'), () => loadCityWeather(city));
    for (const id of ['hourlyCardsContainer', 'sunArcContainer']) if (!hasSnapshot(id)) document.getElementById(id)?.replaceChildren();
    // Keep the build-time 7-day snapshot (still labelled with its issue time) if live data never loaded.
    if (!document.getElementById('weeklySnapshotNote')) document.getElementById('weeklyForecastContainer')?.replaceChildren();
    for (const id of ['detailWindValue', 'detailHumidityValue', 'detailVisibilityValue', 'detailPressureValue']) {
      const el = document.getElementById(id); if (el && !hasSnapshot(id)) el.textContent = '—';
    }
    delete weatherCache[city.id];
    renderRecentSearches();
  }
}

// Same map as RU_CITY_FORMS in build.js — Russian city names with the prepositional
// case, so RU pages don't show the Kyrgyz spelling and match how people search.
const RU_CITY_FORMS = {
  'bishkek':    { nom: 'Бишкек',      prep: 'Бишкеке' },
  'osh':        { nom: 'Ош',          prep: 'Оше' },
  'jalal-abad': { nom: 'Джалал-Абад', prep: 'Джалал-Абаде' },
  'karakol':    { nom: 'Каракол',     prep: 'Караколе' },
  'tokmok':     { nom: 'Токмок',      prep: 'Токмоке' },
  'uzgen':      { nom: 'Узген',       prep: 'Узгене' },
  'kara-balta': { nom: 'Кара-Балта',  prep: 'Кара-Балте' },
  'balykchy':   { nom: 'Балыкчы',     prep: 'Балыкчы' },
  'naryn':      { nom: 'Нарын',       prep: 'Нарыне' },
  'talas':       { nom: 'Талас',       prep: 'Таласе' },
  'batken':      { nom: 'Баткен',      prep: 'Баткене' },
  'cholpon-ata': { nom: 'Чолпон-Ата',  prep: 'Чолпон-Ате' },
  'kant':        { nom: 'Кант',        prep: 'Канте' },
  'kemin':       { nom: 'Кемин',       prep: 'Кемине' },
  'kyzyl-kiya':  { nom: 'Кызыл-Кия',   prep: 'Кызыл-Кие' },
  'toktogul':    { nom: 'Токтогул',    prep: 'Токтогуле' },
  'razzakov':    { nom: 'Раззаков',    prep: 'Раззакове' }
};

// Towns carry their own prepositional form (config.js ruPrep). Villages have only a
// nominative Russian name, so they read "в селе X" rather than a guessed case
// ending. Same as build.js.
function ruCity(city) {
  if (RU_CITY_FORMS[city.id]) return RU_CITY_FORMS[city.id];
  if (city.ruPrep) return { nom: city.ruName, prep: city.ruPrep };
  if (city.ruName) return { nom: city.ruName, prep: `${city.kind === 'district' ? 'жилмассиве' : 'селе'} ${city.ruName}` };
  return { nom: city.nativeName || city.name, prep: city.nativeName || city.name };
}

// config.js stores image paths relative ("assets/images/x.webp"). On the
// language-prefixed pages (/ru/…, /en/…) a relative URL resolves to
// /ru/assets/… and 404s, so always resolve it from the site root.
function cityImageUrl(city) {
  if (!city) return '';
  if (!city.image) return '/assets/images/hero_mountains.webp'; // villages have no photo of their own
  const image = city.image.replace(/\.jpg$/, ".webp");
  return image.startsWith("/") ? image : `/${image}`;
}

// Same wording as getCityHeroContent() in build.js, kept in sync so the hero heading/intro
// baked into each static city page still matches after a client-side language or city switch.
function getCityHeroContent(lang, city) {
  const en = city.name;
  const native = city.nativeName || city.name;

  if (lang === 'EN') {
    return {
      title: `${en} Weather Forecast`,
      desc: `Get the latest real-time weather forecast for ${en}, Kyrgyzstan — current temperature, precipitation, wind speed, and a detailed 7-day outlook, updated every 15 minutes.`
    };
  }
  if (lang === 'RU') {
    const ru = ruCity(city);
    return {
      title: `Погода в ${ru.prep}`,
      desc: `Актуальный прогноз погоды в ${ru.prep}, Киргизия: температура, осадки, скорость ветра, почасовой прогноз и подробный прогноз на неделю, обновляется каждые 15 минут.`
    };
  }
  return {
    title: `${native} аба ырайынын божомолу`,
    desc: `${native} үчүн азыркы аба ырайынын божомолу: температура, жаан-чачын, шамал ылдамдыгы жана 7 күндүк так божомол, ар 15 мүнөт сайын жаңыртылат.`
  };
}

// Same wording as getCitySectionTitles() in build.js — including the description
// paragraphs, not just the headings, so a client-side language switch doesn't fall
// back to the generic (non-city-specific) sentence baked into the static HTML.
function getCitySectionTitles(lang, city) {
  const en = city.name;
  const native = city.nativeName || city.name;

  if (lang === 'EN') {
    return {
      hourly: `Hourly Update for ${en}`,
      hourlyDesc: `Track ${en}'s hour-by-hour forecast — temperature, precipitation chance, and wind, updated every 15 minutes.`,
      todayDetails: `Today Weather Details for ${en}`,
      todayDetailsDesc: `A closer look at current conditions in ${en} — wind speed, humidity, visibility, and today's daylight hours.`,
      weekly: `Weekly Weather Forecast for ${en}`,
      weeklyDesc: `See how the week ahead looks in ${en} — daily highs and lows, conditions, and precipitation chances for the next 7 days.`
    };
  }
  if (lang === 'RU') {
    const ru = ruCity(city);
    return {
      hourly: `Почасовой прогноз погоды в ${ru.prep}`,
      hourlyDesc: `Следите за почасовым прогнозом в ${ru.prep}: температура, вероятность осадков и ветер — обновляется каждые 15 минут.`,
      todayDetails: `Погода в ${ru.prep} сегодня — подробности`,
      todayDetailsDesc: `Подробный обзор текущих условий в ${ru.prep}: скорость ветра, влажность, видимость и продолжительность светового дня.`,
      weekly: `Прогноз погоды в ${ru.prep} на неделю`,
      weeklyDesc: `Узнайте, какой будет неделя в ${ru.prep}: дневные температуры, погодные условия и вероятность осадков на ближайшие 7 дней.`
    };
  }
  return {
    hourly: `Сааттык божомол — ${native}`,
    hourlyDesc: `${native} үчүн сааттык божомолду көзөмөлдөңүз: температура, жамгыр ыктымалдыгы жана шамал ар 15 мүнөт сайын жаңыртылат.`,
    todayDetails: `Бүгүнкү аба ырайы чоо-жайы — ${native}`,
    todayDetailsDesc: `${native} үчүн азыркы шарттардын толук сереби: шамал ылдамдыгы, нымдуулук, көрүнүү аралыгы жана бүгүнкү күндүн узактыгы.`,
    weekly: `Бир жумалык божомол — ${native}`,
    weeklyDesc: `${native} үчүн алдыдагы жуманы билиңиз: күндүзгү жана түнкү температуралар, аба ырайы шарттары жана 7 күндүк шамал көрсөткүчтөрү.`
  };
}

// Same rendering as renderNewsGridHTML() in build.js — the homepage's "Latest
// Weather Forecast News" grid used to be 5 hardcoded English cards that never
// changed language on a client-side switch. Re-rendering it here from
// BLOG_POSTS keeps it correct after a switch, matching what build.js already
// server-renders on first load.
function renderNewsGrid(lang) {
  const grid = document.getElementById('newsBentoGrid');
  if (!grid) return;

  grid.innerHTML = BLOG_POSTS.slice(0, 5).map((post, i) => {
    const data = post.translations[lang] || post.translations.EN;
    const isFeatured = i === 0;
    return `
      <a class="news-card${isFeatured ? ' news-card-featured' : ''}" href="/blog/${post.slug}">
        <img src="${post.image.replace(/\.jpg$/, ".webp")}" alt="${data.title}" class="news-card-img" loading="lazy" width="1536" height="1024">
        <div class="news-card-overlay">
          <h3 class="news-title">${data.title}</h3>
          ${isFeatured ? `<p style="font-size:14px; margin-bottom:12px; opacity:0.9; display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden;">${data.excerpt}</p>` : ''}
          <div class="news-meta">
            <span><svg class="icon"><use href="#icon-user"></use></svg> ${data.author}</span>
            <span><svg class="icon"><use href="#icon-${isFeatured ? 'clock' : 'calendar'}"></use></svg> ${data.date}</span>
          </div>
        </div>
      </a>`;
  }).join('\n');
}

// Same rendering as renderFAQHTML() in build.js — shows the Kyrgyzstan-wide
// FAQ on the homepage, or the current city's own FAQ on a dedicated city
// page. Re-rendered here so a language switch updates it correctly instead
// of leaving it in whichever language the page was originally served in.
function renderFAQ(lang) {
  const container = document.getElementById('faqContainer');
  if (!container) return;

  const cityFaq = isDedicatedCityPage && CITY_FAQ[currentCity.id];
  // Village pages have an FAQ generated by build.js from their own data; keep it.
  if (isDedicatedCityPage && !cityFaq) return;
  const faqList = cityFaq ? (cityFaq[lang] || cityFaq.EN) : (HOME_FAQ[lang] || HOME_FAQ.EN);

  container.innerHTML = faqList.map(item => `
      <details class="faq-item">
        <summary class="faq-question">${item.q}</summary>
        <div class="faq-answer">${item.a}</div>
      </details>`).join('\n');
}

// Update city titles across sections
function updateCityInfoDisplay(city) {
  document.querySelectorAll('.current-city-name').forEach(el => {
    el.textContent = getCityName(city);
  });
  document.querySelectorAll('.current-city-region').forEach(el => {
    const lang = getCurrentLang();
    el.textContent = `${getRegionName(city, lang)}, ${TRANSLATIONS[lang].kyrgyzstan_label}`;
  });

  // The homepage keeps its generic, translated Kyrgyzstan-wide heading and always
  // shows Bishkek — only a real dedicated city page gets city-named headings.
  if (!isDedicatedCityPage) return;

  const lang = getCurrentLang();

  const hero = getCityHeroContent(lang, city);
  const heroTitleEl = document.querySelector('.hero-title');
  if (heroTitleEl) heroTitleEl.textContent = hero.title;
  const heroDescEl = document.querySelector('.hero-desc');
  if (heroDescEl) heroDescEl.textContent = hero.desc;

  const sections = getCitySectionTitles(lang, city);
  const hourlyTitleEl = document.getElementById('hourlyUpdateTitle');
  if (hourlyTitleEl) hourlyTitleEl.textContent = sections.hourly;
  const hourlyDescEl = document.getElementById('hourlyUpdateDesc');
  if (hourlyDescEl) hourlyDescEl.textContent = sections.hourlyDesc;
  const todayDetailsTitleEl = document.getElementById('todayDetailsTitle');
  if (todayDetailsTitleEl) todayDetailsTitleEl.textContent = sections.todayDetails;
  const todayDetailsDescEl = document.getElementById('todayDetailsDesc');
  if (todayDetailsDescEl) todayDetailsDescEl.textContent = sections.todayDetailsDesc;
  const weeklyTitleEl = document.getElementById('weeklyForecastTitle');
  if (weeklyTitleEl) weeklyTitleEl.textContent = sections.weekly;
  const weeklyDescEl = document.getElementById('weeklyForecastDesc');
  if (weeklyDescEl) weeklyDescEl.textContent = sections.weeklyDesc;
}

// Render Hero Section Weather Card
// First phone screen (audit 8.7): the next six hours and tomorrow inside the hero
// card, as build.js writes them from the morning snapshot.
const signedTemp = value => `${value > 0 ? '+' : ''}${value}°`;
function nextHoursHTML(hourly, t) {
  const hours = (hourly || []).slice(1, 7);
  if (!hours.length) return '';
  const icon = svg => svg.replace('<img ', '<img loading="lazy" ').replace(/ alt="[^"]*"/, ' alt=""');
  return `<ul class="card-next-hours" aria-label="${t.next_hours}">${hours.map(h => `<li><span class="nh-time">${h.time}</span>${icon(h.svg)}<span class="nh-temp">${signedTemp(h.temp)}</span></li>`).join('')}</ul>`;
}
function tomorrowChipHTML(city, day, t, lang) {
  if (!day || !Number.isFinite(day.maxTemp)) return '';
  const text = `${t.tomorrow}: ${signedTemp(day.maxTemp)} / ${signedTemp(day.minTemp)}`;
  if (city.kind) return `<p class="card-tomorrow">${text}</p>`;
  return `<a class="card-tomorrow" href="${lang === 'KG' ? '' : `/${lang.toLowerCase()}`}/${city.id}/tomorrow">${text} →</a>`;
}

function renderHeroCard(city, data) {
  const current = data.current;
  const today = data.weekly[0]; // Assuming weekly[0] is today to get Min/Max and Precip
  
  const heroCard = document.getElementById('heroWeatherCard');
  if (!heroCard) return;

  const lang = getCurrentLang();
  const t = TRANSLATIONS[lang];

  heroCard.innerHTML = `
    <p class="weather-status" role="status">${weatherStatus(data)}</p>
    <div class="card-top-row">
      <div class="city-title-new">${getCityName(city)}</div>
    </div>
    
    <div class="card-main-row">
      <div class="weather-icon-new">
        ${current.svg}
      </div>
      <div class="card-temp-col">
        <div class="big-temp-new">${current.temp > 0 ? '+' : ''}${current.temp}°</div>
        <div class="feels-like-new">${t.feels_like || 'Feels like'} &approx; ${current.feelsLike > 0 ? '+' : ''}${current.feelsLike}°</div>
      </div>
    </div>
    ${nextHoursHTML(data.hourly, t)}
    ${tomorrowChipHTML(city, data.weekly && data.weekly[1], t, lang)}

    <div class="card-divider"></div>

    <div class="card-minmax-row">
      <div class="minmax-col">
        <div class="minmax-label"><svg class="icon" style="color:#93C5FD; margin-right:4px;"><use href="#icon-moon"></use></svg>${t.min_temp || 'MIN'}</div>
        <div class="minmax-value">${today.minTemp > 0 ? '+' : ''}${today.minTemp}°</div>
      </div>
      <div class="minmax-vert-divider"></div>
      <div class="minmax-col">
        <div class="minmax-label"><svg class="icon" style="color:#FF9F43; margin-right:4px;"><use href="#icon-sun"></use></svg>${t.max_temp || 'MAX'}</div>
        <div class="minmax-value">${today.maxTemp > 0 ? '+' : ''}${today.maxTemp}°</div>
      </div>
    </div>

    <div class="card-divider"></div>

    <div class="card-metrics-row">
      <div class="metric-left">
        <svg class="icon" style="color:#00A2FF;"><use href="#icon-droplet"></use></svg> 
        <span>${t.precip_label || 'Precipitation'}</span>
      </div>
      <div class="metric-right">${today.precip}%</div>
    </div>

    <div class="card-divider"></div>

    <div class="card-metrics-row">
      <div class="metric-left">
        <svg class="icon" style="color:#94A3B8;"><use href="#icon-wind"></use></svg> 
        <span>${t.wind_label || 'Wind'}</span>
      </div>
      <div class="metric-right">${windText(current.windSpeed)}</div>
    </div>
  `;
}

// Render Hourly Forecast Cards into Slider
function renderHourlyForecast(hourlyList) {
  const container = document.getElementById('hourlyCardsContainer');
  if (!container) return;

  container.innerHTML = '';
  hourlyList.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'hourly-card';
    card.innerHTML = `
      <div class="hourly-time">${index === 0 ? weatherText('now') : item.time}</div>
      <div class="hourly-icon">${item.svg}</div>
      <div class="hourly-temp">${item.temp}°</div>
      <div class="hourly-condition">${getConditionStr(item.conditionKey)}</div>
      <div class="hourly-details">
        <span>💧 ${item.precip}%</span>
        <span>💨 ${windText(item.wind)}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

// "693 мм рт. ст.": the number large, the unit small, so four cards fit side by side.
function setDetailValue(element, text) {
  const [, number, unit] = text.match(/^(\S+)\s(.+)$/) || [, text, ''];
  element.textContent = number;
  if (unit) {
    const small = document.createElement('small');
    small.className = 'detail-unit';
    small.textContent = ` ${unit}`;
    element.append(small);
  }
}

// Render Today Weather Details Grid (Wind, Humidity, Visibility, Pressure, Sun Arc)
function renderTodayDetails(city, current) {
  // Update Wind Card
  const windValue = document.getElementById('detailWindValue');
  if (windValue) setDetailValue(windValue, windText(current.windSpeed));

  // Update Humidity Card
  const humValue = document.getElementById('detailHumidityValue');
  if (humValue) humValue.textContent = `${current.humidity}%`;

  // Update Visibility Card
  const visValue = document.getElementById('detailVisibilityValue');
  if (visValue) setDetailValue(visValue, formatVisibility(current.visibility, getCurrentLang()));

  const pressureValue = document.getElementById('detailPressureValue');
  if (pressureValue) setDetailValue(pressureValue, formatPressure(current.pressure, getCurrentLang()));

  // Render Sun Arc Gauge
  renderSunArcGauge(current.sunrise, current.sunset, current.sunProgress);
  renderMoon(city);
}

// Moon phase, illumination, moonrise/moonset (UTC+6) and the next full and new moon,
// computed in moon.js for the city's coordinates.
function renderMoon(city) {
  const container = document.getElementById('moonContainer');
  if (!container) return;
  const t = TRANSLATIONS[getCurrentLang()];
  const now = new Date();
  const { phase, fraction } = moonIllumination(now);
  const times = moonTimes(now, city.lat, city.lon);
  const locale = { KG: 'ky-KG', RU: 'ru-RU', EN: 'en-GB' }[getCurrentLang()];
  const clock = date => date ? new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Bishkek' }).format(date) : '—';
  // Browsers have no Kyrgyz month names, so KG uses the site's "24-декабрь" form.
  const KG_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const day = date => {
    if (!date) return '—';
    if (getCurrentLang() !== 'KG') return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'Asia/Bishkek' }).format(date);
    const [, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(date).split('-').map(Number);
    return `${d}-${KG_MONTHS[m - 1]}`;
  };
  const item = (label, value) => `<div class="moon-item"><span>${label}</span><strong>${value}</strong></div>`;
  container.innerHTML = `
    <div class="moon-wrapper">
      <div class="moon-phase">${moonSvg(phase, fraction)}<div><strong>${t.moon_phases[phaseIndex(phase)]}</strong><span>${t.moon_illuminated}: ${Math.round(fraction * 100)}%</span></div></div>
      <div class="moon-grid">
        ${item(t.moonrise_label, clock(times.rise))}
        ${item(t.moonset_label, clock(times.set))}
        ${item(t.next_full_moon, day(nextPhase(now, 0.5)))}
        ${item(t.next_new_moon, day(nextPhase(now, 0)))}
      </div>
    </div>`;
}

// Render SVG Sun Arc Meter
function renderSunArcGauge(sunrise, sunset, progressPercent) {
  const container = document.getElementById('sunArcContainer');
  if (!container) return;

  // Arc math calculations
  const angle = (progressPercent / 100) * 180;
  const rad = (180 - angle) * (Math.PI / 180);
  const r = 80;
  const cx = 100;
  const cy = 90;
  const sunX = cx + r * Math.cos(rad);
  const sunY = cy - r * Math.sin(rad);

  const lang = getCurrentLang();
  const sunriseLabel = TRANSLATIONS[lang] && TRANSLATIONS[lang].sunrise_label ? TRANSLATIONS[lang].sunrise_label : 'Sunrise';
  const sunsetLabel = TRANSLATIONS[lang] && TRANSLATIONS[lang].sunset_label ? TRANSLATIONS[lang].sunset_label : 'Sunset';

  container.innerHTML = `
    <div class="sun-arc-wrapper">
      <svg class="sun-arc-svg" viewBox="0 0 200 110">
        <!-- Background Track Arc -->
        <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="var(--border)" stroke-width="6" stroke-linecap="round" />
        <!-- Progress Colored Arc -->
        <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="#FF9F43" stroke-width="6" stroke-dasharray="251" stroke-dashoffset="${251 - (251 * progressPercent / 100)}" stroke-linecap="round" />
        <!-- Sun Marker Circle -->
        <circle cx="${sunX}" cy="${sunY}" r="9" fill="#FF9F43" stroke="#FFFFFF" stroke-width="2" />
      </svg>
      <div class="sun-times">
        <div class="sun-time-item">
          <span>${sunriseLabel}</span>
          <strong>${sunrise}</strong>
        </div>
        <div class="sun-time-item" style="text-align:right;">
          <span>${sunsetLabel}</span>
          <strong>${sunset}</strong>
        </div>
      </div>
    </div>
  `;
}

// Render 10 Day Forecast (Pills)
function renderWeeklyForecast(weeklyList) {
  const container = document.getElementById('weeklyForecastContainer');
  if (!container) return;

  // The build-time snapshot's "forecast issued at" note no longer applies to live data.
  document.getElementById('weeklySnapshotNote')?.remove();
  container.innerHTML = '';
  weeklyList.forEach((item, index) => {
    const pill = document.createElement('div');
    pill.className = 'ten-day-pill';
    
    // Add little raindrops if precipitation probability is high
    let precipHtml = '';
    if (item.precip > 20) {
      precipHtml = `<div style="color:#00c6ff; font-size:10px; margin-top:-10px; margin-bottom:5px;">💧 ${item.precip}%</div>`;
    }

    const lang = getCurrentLang();
    const todayStr = TRANSLATIONS[lang]?.today || "Today";
    const dayName = index === 0 ? todayStr : shortWeekday(item.date, lang);

    pill.innerHTML = `
      <div class="ten-day-day">${dayName}</div>
      <div class="ten-day-divider"></div>
      <div class="ten-day-icon">${item.svg}</div>
      ${precipHtml}
      <div class="ten-day-temp">${item.maxTemp}° / ${item.minTemp}°</div>
    `;
    container.appendChild(pill);
  });
}

// Render Other Cities Section
async function renderOtherCities() {
  const container = document.getElementById('otherCountriesContainer');
  if (!container) return;

  // Every other place with a page — the 17 cities first, then the villages — from
  // one small batched request.
  const otherCities = ALL_LOCATIONS.filter(c => c.id !== currentCity.id);
  const lang = getCurrentLang();
  let summaries = null;
  try { summaries = await fetchCurrentBatch(otherCities); } catch {}
  // No live data: keep the build's morning-forecast cards (audit R1) rather than
  // replacing them with an error message.
  if (!summaries && container.children.length) { renderRecentSearches(); return; }
  const results = otherCities.map((city, index) => ({ city, data: summaries && summaries[index] }));
  container.replaceChildren(); // cleared only now, so overlapping refreshes can't double the cards

  for (const { city, data } of results) {
    if (!data || !data.current) {
      const link = document.createElement('a');
      link.className = 'other-country-card';
      link.href = `${lang === 'KG' ? '' : '/' + lang.toLowerCase()}/${city.id}`;
      link.innerHTML = `<div class="other-country-info"><div class="other-country-name">${TRANSLATIONS[lang].kyrgyzstan_label}</div><div class="other-country-city">${getCityName(city)}</div></div>`;
      container.append(link);
      continue;
    }

    const card = document.createElement('a');
    card.className = 'other-country-card';
    card.title = weatherStatus(data);
    card.href = `${getCurrentLang() === 'KG' ? '' : '/' + getCurrentLang().toLowerCase()}/${city.id}`;

    const conditionName = getConditionStr(data.current.conditionKey);

    card.innerHTML = `
      <div class="other-country-info">
        <div class="other-country-name">${TRANSLATIONS[lang].kyrgyzstan_label}</div>
        <div class="other-country-city">${getCityName(city)}</div>
        <div class="other-country-cond">${conditionName}</div>
      </div>
      <div class="other-country-weather">
        <div class="other-country-icon">${data.current.svg}</div>
        <div style="text-align:right;">
          <div class="other-country-temp">${data.current.temp}°</div>
          <div class="other-country-min">${data.weekly[0].minTemp}°</div>
        </div>
      </div>
    `;

    container.appendChild(card);
  }
  renderRecentSearches();
}

// 3. Search Bar logic for 10 Kyrgyzstan locations
function setupSearch() {
  const searchInput = document.getElementById('locationSearchInput');
  const dropdown = document.getElementById('searchResultsDropdown');

  if (!searchInput || !dropdown) return;

  searchInput.setAttribute('aria-label', TRANSLATIONS[getCurrentLang()].search_placeholder);
  searchInput.setAttribute('aria-controls', 'searchResultsDropdown');
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Escape') dropdown.classList.remove('active');
    if (e.key === 'ArrowDown' || e.key === 'Enter') {
      const first = dropdown.querySelector('a');
      if (first) { e.preventDefault(); if (e.key === 'Enter') first.click(); else first.focus(); }
    }
  });
  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();
    if (!query) {
      dropdown.classList.remove('active');
      return;
    }

    // Cities come first in ALL_LOCATIONS, so a region search lists them before villages.
    const matches = ALL_LOCATIONS.filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.nativeName.toLowerCase().includes(query) ||
      ruCity(c).nom.toLowerCase().includes(query) ||
      (c.akaRu || '').toLowerCase().includes(query) ||
      (c.akaEn || '').toLowerCase().includes(query) ||
      c.region.toLowerCase().includes(query) ||
      getRegionName(c).toLowerCase().includes(query)
    ).slice(0, 12);

    const lang = getCurrentLang();
    if (matches.length === 0) {
      dropdown.innerHTML = `<div class="search-result-item" style="cursor:default;">${TRANSLATIONS[lang].search_no_results}</div>`;
    } else {
      dropdown.innerHTML = matches.map(city => `
        <a class="search-result-item" data-city-id="${city.id}" href="${lang === 'KG' ? '' : '/' + lang.toLowerCase()}/${city.id}">
          <div>
            <strong>${getCityName(city)}</strong> <small>(${lang === 'EN' ? city.nativeName : city.name})</small>
            <div style="font-size:12px; color:var(--text-sub);">${getRegionName(city, lang)}</div>
          </div>
          <span style="font-size:12px; font-weight:600; color:var(--primary);">${TRANSLATIONS[lang].select_label}</span>
        </a>
      `).join('');
    }

    dropdown.classList.add('active');
  });

  const initialQuery = new URLSearchParams(location.search).get('search') || new URLSearchParams(location.search).get('q');
  if (initialQuery) { searchInput.value = initialQuery; searchInput.dispatchEvent(new Event('input')); searchInput.focus(); }

  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove('active');
      dropdown.innerHTML = '';
    }
  });
}

// 4. Hourly Forecast Slider Scroll Buttons
function setupHourlySlider() {
  const container = document.getElementById('hourlyCardsContainer');
  const btnLeft = document.getElementById('scrollLeftBtn');
  const btnRight = document.getElementById('scrollRightBtn');

  // Page by exactly the cards in view, so the track always stops on a card edge.
  const page = () => {
    const [a, b] = container.children;
    if (!a || !b) return container.clientWidth;
    const step = b.offsetLeft - a.offsetLeft;
    return step * Math.max(1, Math.floor((container.clientWidth + 2) / step));
  };

  if (btnLeft && container) {
    btnLeft.addEventListener('click', () => {
      container.scrollBy({ left: -page(), behavior: 'smooth' });
    });
  }

  if (btnRight && container) {
    btnRight.addEventListener('click', () => {
      container.scrollBy({ left: page(), behavior: 'smooth' });
    });
  }
}

// 5. Manage Recent Searches LocalStorage
function saveRecentSearch(city) {
  let recents = readRecentCities(ALL_LOCATIONS);
  recents = recents.filter(c => c.id !== city.id);
  recents.unshift(city);
  if (recents.length > 4) recents = recents.slice(0, 4);
  storage.setItem('pogoda_recents', JSON.stringify(recents));
}

function renderRecentSearches() {
  const container = document.getElementById('recentSearchContainer');
  if (!container) return;

  // The section ships hidden (audit R14: an empty "no recent searches" block on
  // every first visit); it only appears once the visitor has opened a place.
  // The place being viewed is saved as a recent search too; listing it on its own page is noise.
  const recents = readRecentCities(ALL_LOCATIONS).filter(city => !currentCity || city.id !== currentCity.id);
  const section = container.closest('section');
  if (section) section.hidden = recents.length === 0;
  if (recents.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = '';
  recents.forEach(city => {
    const data = weatherCache[city.id];
    const card = document.createElement('a');
    card.href = `${getCurrentLang() === 'KG' ? '' : '/' + getCurrentLang().toLowerCase()}/${city.id}`;
    card.className = 'hourly-card';
    card.style.cssText = `
      cursor: pointer;
      position: relative;
      overflow: hidden;
      min-width: 160px;
      background: linear-gradient(to top, rgba(15,23,42,0.9), rgba(15,23,42,0.4)), url('${cityImageUrl(city)}') center/cover no-repeat;
      color: white;
      border-color: rgba(255,255,255,0.2);
    `;
    card.innerHTML = `
      <div style="font-size:16px; font-weight:700;">${getCityName(city)}</div>
      <div style="font-size:11px; opacity:0.85;">${getRegionName(city)}</div>
      <div style="font-size:26px; font-weight:800; margin:6px 0; color:#FF9F43;">${data ? data.current.temp + '°' : '--'}</div>
      <div style="font-size:12px; font-weight:600; background:rgba(0,0,0,0.5); padding:2px 8px; border-radius:10px;">${data ? getConditionStr(data.current.conditionKey) : TRANSLATIONS[getCurrentLang()].view_forecast_short}</div>
    `;
    container.appendChild(card);
  });
}

// Horizontal Scrolling for Other Cities
function setupOtherCitiesScroll() {
  const container = document.getElementById('otherCountriesContainer');
  const btnLeft = document.getElementById('btnOtherLeft');
  const btnRight = document.getElementById('btnOtherRight');
  
  if (btnLeft && container) {
    btnLeft.addEventListener('click', (e) => {
      e.preventDefault();
      container.scrollBy({ left: -360, behavior: 'smooth' });
    });
  }
  
  if (btnRight && container) {
    btnRight.addEventListener('click', (e) => {
      e.preventDefault();
      container.scrollBy({ left: 360, behavior: 'smooth' });
    });
  }
}
