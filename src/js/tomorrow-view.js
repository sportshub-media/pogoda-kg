// "Weather tomorrow" pages for the 17 cities (/bishkek/tomorrow, audit: 1,627
// "завтра"/"tomorrow" impressions with no page to land on). One day of hourly
// data becomes a summary, the four parts of the day and an hour-by-hour table.
// Shared by build.js (the HTML written each morning) and tomorrow.js (live data in
// the browser, and the right day after midnight). No imports, so build.js can load
// it the same way as units.js.

const KG_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const KG_WEEKDAYS = ['жекшемби', 'дүйшөмбү', 'шейшемби', 'шаршемби', 'бейшемби', 'жума', 'ишемби'];

export function addDays(isoDate, days) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function bishkekDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bishkek' }).format(now);
}

// "среда, 9 декабря" / "Wednesday 9 December" / "9-декабрь, шаршемби".
export function longDate(isoDate, lang) {
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (lang === 'KG') return `${date.getUTCDate()}-${KG_MONTHS[date.getUTCMonth()]}, ${KG_WEEKDAYS[date.getUTCDay()]}`;
  return new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
}

const signed = value => `${value > 0 ? '+' : ''}${value}`;
const range = (a, b) => (a === b ? `${signed(a)}°` : `${signed(a)}…${signed(b)}°`);
const PARTS = [['part_night', 0, 6, 3], ['part_morning', 6, 12, 9], ['part_day', 12, 18, 15], ['part_evening', 18, 24, 21]];

const SENTENCES = {
  EN: {
    lead: (p, date, cond, max, min) => `Tomorrow, ${date}, in ${p.name}: ${cond}, a high of ${signed(max)}°C and a low of ${signed(min)}°C.`,
    precip: n => `The chance of precipitation is ${n}%.`,
    warmer: n => `The afternoon will be ${n}° warmer than today.`,
    colder: n => `The afternoon will be ${n}° colder than today.`,
    same: () => 'Daytime temperatures will be close to today’s.',
    wind: w => `Wind up to ${w}.`,
    sun: (rise, set) => `Sunrise at ${rise}, sunset at ${set}.`
  },
  RU: {
    lead: (p, date, cond, max, min) => `Завтра, ${date}, в ${p.prep}: ${cond}, днём ${signed(max)}°C, ночью ${signed(min)}°C.`,
    precip: n => `Вероятность осадков — ${n}%.`,
    warmer: n => `Днём будет на ${n}° теплее, чем сегодня.`,
    colder: n => `Днём будет на ${n}° холоднее, чем сегодня.`,
    same: () => 'Днём температура будет примерно как сегодня.',
    wind: w => `Ветер до ${w}.`,
    sun: (rise, set) => `Восход в ${rise}, закат в ${set}.`
  },
  KG: {
    lead: (p, date, cond, max, min) => `Эртең, ${date}, ${p.name}: ${cond}, күндүз ${signed(max)}°C, түнкүсүн ${signed(min)}°C.`,
    precip: n => `Жаан-чачын ыктымалдыгы — ${n}%.`,
    warmer: n => `Күндүз бүгүнкүдөн ${n}° жылуураак болот.`,
    colder: n => `Күндүз бүгүнкүдөн ${n}° суугураак болот.`,
    same: () => 'Күндүзгү температура бүгүнкүгө жакын болот.',
    wind: w => `Шамалдын эң жогорку ылдамдыгы — ${w}.`,
    sun: (rise, set) => `Күн чыгышы — ${rise}, күн батышы — ${set}.`
  }
};

// input: { lang, t (TRANSLATIONS[lang]), place: { name, prep }, date, day: { code, max, min, precip },
//   todayMax, hours: 24 × { temp, code, precip, wind, isDay }, sun: [rise, set] | null,
//   condition(code, isDay) -> { label, svg }, wind(kmh) -> text }
export function tomorrowBlocks({ lang, t, place, date, day, todayMax, hours, sun, condition, wind }) {
  const s = SENTENCES[lang] || SENTENCES.EN;
  const dateText = longDate(date, lang);
  const sentences = [];
  if (day) {
    sentences.push(s.lead(place, dateText, condition(day.code, true).label.toLowerCase(), day.max, day.min), s.precip(day.precip));
    if (Number.isFinite(todayMax)) {
      const diff = day.max - todayMax;
      sentences.push(diff >= 2 ? s.warmer(diff) : diff <= -2 ? s.colder(-diff) : s.same());
    }
  }
  // A word joiner after the slash keeps "м/с" on one line.
  if (hours) sentences.push(s.wind(wind(Math.max(...hours.map(hour => hour.wind))).replace('/', '/\u2060')));
  if (sun) sentences.push(s.sun(sun[0], sun[1]));

  const cell = (code, isDay) => {
    const info = condition(code, isDay);
    return `<td><span class="tomorrow-icon">${info.svg}</span><span class="tomorrow-cond">${info.label}</span></td>`;
  };
  const parts = hours ? PARTS.map(([key, from, to, typical]) => {
    const slice = hours.slice(from, to), temps = slice.map(hour => hour.temp);
    return `<tr><th scope="row">${t[key]}</th>${cell(hours[typical].code, hours[typical].isDay !== 0)}<td>${range(Math.min(...temps), Math.max(...temps))}</td><td>${Math.max(...slice.map(hour => hour.precip))}%</td><td>${wind(Math.max(...slice.map(hour => hour.wind)))}</td></tr>`;
  }).join('') : '';
  const hourly = hours ? hours.map((hour, h) =>
    `<tr><th scope="row">${String(h).padStart(2, '0')}:00</th>${cell(hour.code, hour.isDay !== 0)}<td>${signed(hour.temp)}°</td><td>${hour.precip}%</td><td>${wind(hour.wind)}</td></tr>`).join('') : '';
  return { date: dateText, summary: sentences.join(' '), parts, hourly };
}
