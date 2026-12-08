// "14 days" pages for the biggest cities (/bishkek/14-days; audit: queries like
// "погода на 14 дней" had no page to land on). Fourteen daily rows and a short
// summary that compares the coming week with the month's ERA5 average.
// Shared by build.js (the HTML written each morning) and long.js (live data in the
// browser). No imports, so build.js can load it the same way as units.js.

export const LONG_CITIES = ['bishkek', 'osh', 'jalal-abad', 'karakol', 'tokmok'];
export const LONG_DAYS = 14;

const KG_MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const KG_WEEKDAYS = ['жекшемби', 'дүйшөмбү', 'шейшемби', 'шаршемби', 'бейшемби', 'жума', 'ишемби'];
const RU_MONTHS_PREP = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const signed = value => `${value > 0 ? '+' : ''}${value}`;
const ruPlural = (n, [one, few, many]) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many);
const utc = iso => new Date(`${iso}T12:00:00Z`);

// Row label: "Wed 9 Dec" / "ср, 9 дек." / "9-декабрь, шаршемби".
function rowDate(iso, lang) {
  const date = utc(iso);
  if (lang === 'KG') return `${date.getUTCDate()}-${KG_MONTHS[date.getUTCMonth()]}, ${KG_WEEKDAYS[date.getUTCDay()]}`;
  return new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date);
}

// In a sentence: "9 December" / "9 декабря" / "9-декабрь".
function dayMonth(iso, lang) {
  const date = utc(iso);
  if (lang === 'KG') return `${date.getUTCDate()}-${KG_MONTHS[date.getUTCMonth()]}`;
  return new Intl.DateTimeFormat(lang === 'RU' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(date);
}

const COPY = {
  EN: {
    cols: ['Date', 'Weather', 'Day / night', 'Precipitation', 'Wind'],
    range: (p, hiLo, hiHi, loLo, loHi) => `Over the next ${LONG_DAYS} days in ${p.name}, daytime highs range from ${signed(hiLo)}°C to ${signed(hiHi)}°C and night lows from ${signed(loLo)}°C to ${signed(loHi)}°C.`,
    extremes: (warmDate, warm, coldDate, cold) => `The warmest day looks to be ${warmDate} (${signed(warm)}°C), the coldest night ${coldDate} (${signed(cold)}°C).`,
    wet: n => (n === 0 ? 'No day has a high chance of rain or snow (60% or more).' : `${n} of the ${LONG_DAYS} days ${n === 1 ? 'has' : 'have'} a high chance of rain or snow (60% or more).`),
    normal: (month, max, min, diff) => `The ${EN_MONTHS[month]} average is a high of ${signed(max)}°C and a low of ${signed(min)}°C, so ${diff >= 2 ? `the coming week looks about ${diff}° warmer than usual` : diff <= -2 ? `the coming week looks about ${-diff}° colder than usual` : 'the coming week looks close to normal'}.`,
    later: 'Days 8–14 show the trend: a forecast this far ahead often shifts by several degrees, so check again closer to the date.',
    mm: 'mm'
  },
  RU: {
    cols: ['Дата', 'Погода', 'День / ночь', 'Осадки', 'Ветер'],
    range: (p, hiLo, hiHi, loLo, loHi) => `В ближайшие ${LONG_DAYS} дней в ${p.prep} днём от ${signed(hiLo)}°C до ${signed(hiHi)}°C, ночью от ${signed(loLo)}°C до ${signed(loHi)}°C.`,
    extremes: (warmDate, warm, coldDate, cold) => `Самый тёплый день, по прогнозу, — ${warmDate} (${signed(warm)}°C), самая холодная ночь — ${coldDate} (${signed(cold)}°C).`,
    wet: n => (n === 0 ? 'Высокой вероятности дождя или снега (60% и больше) нет ни в один из дней.' : `Высокая вероятность дождя или снега (60% и больше) — в ${n} ${ruPlural(n, ['день', 'дня', 'дней'])} из ${LONG_DAYS}.`),
    normal: (month, max, min, diff) => `В среднем в ${RU_MONTHS_PREP[month]} днём ${signed(max)}°C, ночью ${signed(min)}°C, поэтому ${diff >= 2 ? `ближайшая неделя, похоже, будет примерно на ${diff}° теплее обычного` : diff <= -2 ? `ближайшая неделя, похоже, будет примерно на ${-diff}° холоднее обычного` : 'ближайшая неделя близка к норме'}.`,
    later: 'Дни 8–14 показывают тенденцию: прогноз на такой срок часто меняется на несколько градусов, поэтому уточняйте его ближе к дате.',
    mm: 'мм'
  },
  KG: {
    cols: ['Күн', 'Аба ырайы', 'Күндүз / түн', 'Жаан-чачын', 'Шамал'],
    range: (p, hiLo, hiHi, loLo, loHi) => `${p.name}: кийинки ${LONG_DAYS} күндө күндүзгү температура ${signed(hiLo)}…${signed(hiHi)}°C, түнкү температура ${signed(loLo)}…${signed(loHi)}°C.`,
    extremes: (warmDate, warm, coldDate, cold) => `Эң жылуу күн — ${warmDate} (${signed(warm)}°C), эң суук түн — ${coldDate} (${signed(cold)}°C).`,
    wet: n => (n === 0 ? 'Жаан же кар жаашынын ыктымалдыгы жогору (60% же андан көп) болгон күн жок.' : `${LONG_DAYS} күндүн ${n} күнүндө жаан же кар жаашынын ыктымалдыгы жогору (60% же андан көп).`),
    normal: (month, max, min, diff) => `${KG_MONTHS[month][0].toUpperCase()}${KG_MONTHS[month].slice(1)} айында орточо күндүз ${signed(max)}°C, түнкүсүн ${signed(min)}°C, ошондуктан ${diff >= 2 ? `алдыдагы жума адаттагыдан ${diff}° чамасында жылуураак болушу мүмкүн` : diff <= -2 ? `алдыдагы жума адаттагыдан ${-diff}° чамасында суугураак болушу мүмкүн` : 'алдыдагы жума нормага жакын'}.`,
    later: '8–14-күндөр тенденцияны гана көрсөтөт: мындай мөөнөткө божомол көп учурда бир нече градуска өзгөрөт, ошондуктан датага жакындаганда кайра текшериңиз.',
    mm: 'мм'
  }
};

export const longColumns = lang => (COPY[lang] || COPY.KG).cols;

// days: [{ date, code, max, min, precip (%), mm, wind (km/h) }] from today on.
// normal: { month (0-11), max, min } from climate-normals.json, or null.
// condition(code) → { label, svg }; wind(kmh) → text; labels: { today, tomorrow }.
export function longBlocks({ lang, place, days, normal, condition, wind, labels }) {
  const copy = COPY[lang] || COPY.KG;
  const list = days.slice(0, LONG_DAYS);
  if (!list.length) return { summary: '', rows: '' };
  const highs = list.map(d => d.max), lows = list.map(d => d.min);
  const warm = list.reduce((a, b) => (b.max > a.max ? b : a));
  const cold = list.reduce((a, b) => (b.min < a.min ? b : a));
  const wetDays = list.filter(d => (d.precip ?? 0) >= 60).length;
  const sentences = [
    copy.range(place, Math.min(...highs), Math.max(...highs), Math.min(...lows), Math.max(...lows)),
    copy.extremes(dayMonth(warm.date, lang), warm.max, dayMonth(cold.date, lang), cold.min),
    copy.wet(wetDays)
  ];
  if (normal) {
    const week = list.slice(0, 7);
    const diff = Math.round(week.reduce((sum, d) => sum + d.max, 0) / week.length - normal.max);
    sentences.push(copy.normal(normal.month, Math.round(normal.max), Math.round(normal.min), diff));
  }
  const mm = value => (value >= 0.1 ? `, ${lang === 'EN' ? value.toFixed(1) : value.toFixed(1).replace('.', ',')} ${copy.mm}` : '');
  const rows = list.map((d, i) => {
    const info = condition(d.code);
    const label = i === 0 ? `${labels.today}, ${dayMonth(d.date, lang)}` : i === 1 ? `${labels.tomorrow}, ${dayMonth(d.date, lang)}` : rowDate(d.date, lang);
    const divider = i === 7 ? `<tr class="long-divider"><td colspan="5">${copy.later}</td></tr>` : '';
    return `${divider}<tr${i >= 7 ? ' class="long-later"' : ''}><th scope="row">${label}</th><td class="long-cond"><span class="long-cond-inner">${info.svg}<span>${info.label}</span></span></td><td><strong>${signed(d.max)}°</strong> / ${signed(d.min)}°</td><td>${d.precip ?? 0}%${mm(d.mm ?? 0)}</td><td class="col-wind">${wind(d.wind)}</td></tr>`;
  }).join('');
  return { summary: sentences.join(' '), rows };
}
