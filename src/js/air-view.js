// Air quality pages for Bishkek and Osh (/bishkek/air-quality; audit, 90 days).
// Values are the CAMS model forecast from the Open-Meteo air quality API, always
// labelled as a model estimate: in winter smog stations in Bishkek usually read
// higher. Shared by build.js (HTML written each morning) and air.js (live data in the
// browser). No imports, so build.js can load it the same way as long-view.js.

export const AIR_CITIES = ['bishkek', 'osh'];
export const AIR_HOURS = 48;
// WHO 2021 air quality guideline for 24-hour mean PM2.5, µg/m³.
export const WHO_PM25_24H = 15;

// US EPA AQI bands: upper bound of each band.
const BAND_TOPS = [50, 100, 150, 200, 300, Infinity];
export const BAND_COLORS = ['#00e400', '#ffff00', '#ff7e00', '#ff0000', '#8f3f97', '#7e0023'];
export const aqiBand = aqi => BAND_TOPS.findIndex(top => aqi <= top);

const KG_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];

export const AIR_COPY = {
  EN: {
    bands: ['Good', 'Moderate', 'Unhealthy for sensitive groups', 'Unhealthy', 'Very unhealthy', 'Hazardous'],
    advice: [
      'Air quality is satisfactory.',
      'Unusually sensitive people should consider limiting long or heavy exertion outdoors.',
      'People with heart or lung disease, older adults and children should limit long or heavy exertion outdoors.',
      'Everyone should limit long or heavy exertion outdoors; sensitive groups should avoid it.',
      'Everyone should avoid long or heavy exertion outdoors; sensitive groups should stay indoors.',
      'Everyone should avoid physical activity outdoors.'
    ],
    cols: ['Time', 'PM2.5, µg/m³', 'PM10, µg/m³', 'US AQI'],
    now: (p, pm25, aqi, band) => `The CAMS model puts PM2.5 in ${p.name} at about ${pm25} µg/m³ now, a US AQI of ${aqi} (${band.toLowerCase()}).`,
    peak: (when, pm25, aqi, band) => `Over the next 48 hours the model's highest value comes ${when}: PM2.5 up to ${pm25} µg/m³, AQI ${aqi} (${band.toLowerCase()}).`,
    who: avg => `The model's average for the next 24 hours is ${avg} µg/m³; the WHO guideline for a 24-hour average is ${WHO_PM25_24H} µg/m³.`,
    today: 'Today', tomorrow: 'Tomorrow'
  },
  RU: {
    bands: ['Хорошо', 'Умеренно', 'Вредно для чувствительных групп', 'Вредно', 'Очень вредно', 'Опасно'],
    advice: [
      'Качество воздуха удовлетворительное.',
      'Особо чувствительным людям стоит ограничить долгие и тяжёлые нагрузки на улице.',
      'Людям с болезнями сердца и лёгких, пожилым и детям стоит ограничить долгие и тяжёлые нагрузки на улице.',
      'Всем стоит ограничить долгие и тяжёлые нагрузки на улице, чувствительным группам — избегать их.',
      'Всем стоит избегать долгих и тяжёлых нагрузок на улице, чувствительным группам — оставаться в помещении.',
      'Всем стоит избегать физической активности на улице.'
    ],
    cols: ['Время', 'PM2.5, мкг/м³', 'PM10, мкг/м³', 'Индекс US AQI'],
    now: (p, pm25, aqi, band) => `По модели CAMS сейчас в ${p.prep} PM2.5 около ${pm25} мкг/м³, индекс US AQI ${aqi} (${band.toLowerCase()}).`,
    peak: (when, pm25, aqi, band) => `В ближайшие 48 часов наибольшее значение по модели — ${when}: PM2.5 до ${pm25} мкг/м³, AQI ${aqi} (${band.toLowerCase()}).`,
    who: avg => `Среднее по модели за ближайшие сутки — ${avg} мкг/м³; рекомендация ВОЗ для среднесуточного PM2.5 — ${WHO_PM25_24H} мкг/м³.`,
    today: 'Сегодня', tomorrow: 'Завтра'
  },
  KG: {
    bands: ['Жакшы', 'Орточо', 'Сезгич адамдар үчүн зыяндуу', 'Ден соолукка зыяндуу', 'Абдан зыяндуу', 'Коркунучтуу'],
    advice: [
      'Абанын сапаты канааттандырарлык.',
      'Өтө сезгич адамдар көчөдөгү узак жана оор жүктөмдү азайтканы оң.',
      'Жүрөк же өпкө оорулары бар адамдар, кары-картаңдар жана балдар көчөдөгү узак жана оор жүктөмдү азайтканы оң.',
      'Баары көчөдөгү узак жана оор жүктөмдү азайтканы, сезгич адамдар андан качканы оң.',
      'Баары көчөдөгү узак жана оор жүктөмдөн качканы, сезгич адамдар үйдө калганы оң.',
      'Баары көчөдөгү дене кыймылынан качканы оң.'
    ],
    cols: ['Убакыт', 'PM2.5, мкг/м³', 'PM10, мкг/м³', 'US AQI индекси'],
    now: (p, pm25, aqi, band) => `CAMS моделине ылайык, азыр ${p.name} шаарында PM2.5 болжол менен ${pm25} мкг/м³, US AQI индекси ${aqi} (${band.toLowerCase()}).`,
    peak: (when, pm25, aqi, band) => `Кийинки 48 саатта модель боюнча эң жогорку маани — ${when}: PM2.5 ${pm25} мкг/м³ чейин, AQI ${aqi} (${band.toLowerCase()}).`,
    who: avg => `Кийинки суткадагы модель боюнча орточо маани — ${avg} мкг/м³; ДСУнун суткалык орточо PM2.5 боюнча сунушу — ${WHO_PM25_24H} мкг/м³.`,
    today: 'Бүгүн', tomorrow: 'Эртең'
  }
};

export const airColumns = lang => AIR_COPY[lang].cols;

// "Today 15:00" / "Сегодня 15:00" / "10 Dec, 03:00".
function hourLabel(iso, todayIso, lang) {
  const copy = AIR_COPY[lang];
  const date = iso.slice(0, 10), time = iso.slice(11, 16);
  const next = new Date(`${todayIso}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  if (date === todayIso) return `${copy.today} ${time}`;
  if (date === next.toISOString().slice(0, 10)) return `${copy.tomorrow} ${time}`;
  const d = new Date(`${date}T12:00:00Z`);
  if (lang === 'KG') return `${d.getUTCDate()}-${KG_MONTHS[d.getUTCMonth()]}, ${time}`;
  return `${new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d)}, ${time}`;
}

// In a sentence: "today at 15:00" / "сегодня в 15:00" / "бүгүн саат 15:00".
function whenText(iso, todayIso, lang) {
  const date = iso.slice(0, 10), time = iso.slice(11, 16);
  const next = new Date(`${todayIso}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const rel = date === todayIso ? 0 : date === next.toISOString().slice(0, 10) ? 1 : null;
  const d = new Date(`${date}T12:00:00Z`);
  if (lang === 'KG') return `${rel === 0 ? 'бүгүн' : rel === 1 ? 'эртең' : `${d.getUTCDate()}-${KG_MONTHS[d.getUTCMonth()]},`} саат ${time}`;
  if (lang === 'RU') return `${rel === 0 ? 'сегодня' : rel === 1 ? 'завтра' : new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)} в ${time}`;
  return `${rel === 0 ? 'today' : rel === 1 ? 'tomorrow' : `on ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)}`} at ${time}`;
}

const decimal = (value, lang) => (lang === 'EN' ? String(value) : String(value).replace('.', ','));
const round1 = value => Math.round(value * 10) / 10;

export function bandChip(aqi, lang) {
  const band = aqiBand(aqi);
  return `<span class="aqi-chip aqi-${band}">${aqi}</span> <span class="aqi-band">${AIR_COPY[lang].bands[band]}</span>`;
}

// hours: [{ time: 'YYYY-MM-DDTHH:00', pm25, pm10, aqi }] in Bishkek time, from the
// current hour on. Returns the summary text, the table rows (every 3 hours) and the
// current values.
export function airBlocks({ lang, place, hours }) {
  const copy = AIR_COPY[lang];
  const valid = hours.filter(h => h.pm25 != null && h.aqi != null).slice(0, AIR_HOURS);
  if (!valid.length) return { summary: '', rows: '', now: null };
  const now = valid[0];
  const todayIso = now.time.slice(0, 10);
  const peak = valid.reduce((a, b) => (b.aqi > a.aqi ? b : a));
  const day = valid.slice(0, 24);
  const avg = round1(day.reduce((sum, h) => sum + h.pm25, 0) / day.length);
  const summary = [
    copy.now(place, decimal(round1(now.pm25), lang), now.aqi, copy.bands[aqiBand(now.aqi)]),
    peak !== now ? copy.peak(whenText(peak.time, todayIso, lang), decimal(round1(peak.pm25), lang), peak.aqi, copy.bands[aqiBand(peak.aqi)]) : '',
    day.length >= 24 ? copy.who(decimal(avg, lang)) : ''
  ].filter(Boolean).join(' ');
  const rows = valid.filter((h, i) => i === 0 || Number(h.time.slice(11, 13)) % 3 === 0).map(h =>
    `<tr><th scope="row">${hourLabel(h.time, todayIso, lang)}</th><td>${decimal(round1(h.pm25), lang)}</td><td>${h.pm10 == null ? '—' : decimal(round1(h.pm10), lang)}</td><td>${bandChip(h.aqi, lang)}</td></tr>`).join('');
  return { summary, rows, now };
}
