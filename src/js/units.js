// One unit system per language (audit R4): Russian and Kyrgyz pages use m/s,
// mm Hg, "км"/"м" and a decimal comma, like Kyrgyzhydromet; English keeps km/h
// and hPa. Values arrive from api.js in km/h, metres and hPa. build.js mirrors
// these rules for server-rendered text.
const comma = (text, lang) => (lang === 'EN' ? text : text.replace('.', ','));

export function formatWind(kmh, lang) {
  if (!Number.isFinite(kmh)) return '—';
  return lang === 'EN' ? `${Math.round(kmh)} km/h` : `${Math.round(kmh / 3.6)} м/с`;
}

export function formatVisibility(metres, lang) {
  if (!Number.isFinite(metres)) return '—';
  const km = metres / 1000;
  const text = km >= 10 ? String(Math.round(km)) : km.toFixed(1);
  return `${comma(text, lang)} ${lang === 'EN' ? 'km' : 'км'}`;
}

// Station-level pressure, as local forecasts quote it (Bishkek ≈ 690–700 mm Hg).
export function formatPressure(hpa, lang) {
  if (!Number.isFinite(hpa)) return '—';
  if (lang === 'EN') return `${Math.round(hpa)} hPa`;
  return `${Math.round(hpa * 0.750062)} ${lang === 'RU' ? 'мм рт. ст.' : 'мм сым. мам.'}`;
}

// "3,180 m" -> "3 180 м" on Russian and Kyrgyz pages.
export function formatElevation(text, lang) {
  return lang === 'EN' ? text : String(text).replace(',', ' ').replace(/ m$/, ' м');
}

// Browsers have no Kyrgyz locale data, so Intl falls back to English ("Thu").
const KG_WEEKDAYS = ['жек.', 'дүй.', 'шейш.', 'шарш.', 'бейш.', 'жума', 'ишм.'];
export function shortWeekday(isoDate, lang) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (lang === 'KG') return KG_WEEKDAYS[date.getUTCDay()];
  return new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { weekday: 'short', timeZone: 'UTC' }).format(date);
}
