import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, longDate, tomorrowBlocks } from '../src/js/tomorrow-view.js';
import { TRANSLATIONS } from '../src/js/i18n.js';

const hours = Array.from({ length: 24 }, (_, h) => ({ temp: h < 12 ? -5 + h : 6, code: h === 15 ? 61 : 3, precip: h === 15 ? 70 : 10, wind: h === 9 ? 18 : 7, isDay: h >= 8 && h < 18 ? 1 : 0 }));
const input = lang => ({
  lang, t: TRANSLATIONS[lang], place: { name: lang === 'EN' ? 'Bishkek' : 'Бишкек', prep: 'Бишкеке' }, date: '2026-12-09',
  day: { code: 61, max: 6, min: -5, precip: 70 }, todayMax: 2, hours, sun: ['08:20', '17:27'],
  condition: (code) => ({ label: code === 61 ? (lang === 'EN' ? 'Rain' : 'Дождь') : 'X', svg: '' }),
  wind: kmh => (lang === 'EN' ? `${kmh} km/h` : `${Math.round(kmh / 3.6)} м/с`)
});

test('dates: month end and Kyrgyz day names', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(longDate('2026-12-09', 'KG'), '9-декабрь, шаршемби');
  assert.match(longDate('2026-12-09', 'RU'), /среда, 9 декабря/);
});

test('summary compares with today and gives wind and sun times', () => {
  const ru = tomorrowBlocks(input('RU'));
  assert.match(ru.summary, /в Бишкеке: дождь, днём \+6°C, ночью -5°C/);
  assert.match(ru.summary, /на 4° теплее/);
  assert.match(ru.summary, /Ветер до 5 м\/⁠с/);
  assert.match(ru.summary, /Восход в 08:20, закат в 17:27/);
  assert.match(tomorrowBlocks({ ...input('EN'), todayMax: 9 }).summary, /3° colder than today/);
});

test('four parts of the day and 24 hourly rows', () => {
  const { parts, hourly } = tomorrowBlocks(input('EN'));
  assert.equal(parts.match(/<tr>/g).length, 4);
  assert.equal(hourly.match(/<tr>/g).length, 24);
  // Afternoon (12–18) carries the 15:00 rain: 70%.
  assert.match(parts.split('</tr>')[2], /70%/);
  // Night is 00–06: temperatures -5…0.
  assert.match(parts.split('</tr>')[0], /-5…0°/);
});
