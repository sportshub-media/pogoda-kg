import test from 'node:test';
import assert from 'node:assert/strict';
import { formatWind, formatVisibility, formatPressure, formatElevation, shortWeekday } from '../src/js/units.js';

test('Russian and Kyrgyz pages use m/s, км, mm Hg and a decimal comma (audit R4)', () => {
  assert.equal(formatWind(18, 'EN'), '18 km/h');
  assert.equal(formatWind(18, 'RU'), '5 м/с');
  assert.equal(formatWind(18, 'KG'), '5 м/с');
  assert.equal(formatVisibility(200, 'RU'), '0,2 км');
  assert.equal(formatVisibility(200, 'EN'), '0.2 km');
  assert.equal(formatVisibility(24140, 'KG'), '24 км');
  assert.equal(formatVisibility(null, 'RU'), '—');
  assert.equal(formatPressure(925, 'RU'), '694 мм рт. ст.');
  assert.equal(formatPressure(925, 'EN'), '925 hPa');
  assert.equal(formatElevation('3,180 m', 'RU'), '3 180 м');
  assert.equal(formatElevation('3,180 m', 'EN'), '3,180 m');
});

test('Kyrgyz weekday names do not fall back to English', () => {
  assert.equal(shortWeekday('2026-12-09', 'KG'), 'шарш.');
  assert.equal(shortWeekday('2026-12-13', 'KG'), 'жек.');
  assert.equal(shortWeekday('2026-12-09', 'RU'), 'ср');
});
