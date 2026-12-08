// City FAQs must agree with the climate table shown on the same page
// (src/data/climate-normals.json). The audit found Karakol's FAQ saying July was
// "+17…+18°C" next to a table with 22.4°C highs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CITY_FAQ } from '../src/js/faq-data.js';

const CLIMATE = JSON.parse(readFileSync(new URL('../src/data/climate-normals.json', import.meta.url), 'utf8')).cities;
const NUM = '([+\\-−]?\\d+(?:[.,]\\d+)?)';
const toNumber = text => Number(text.replace('−', '-').replace(',', '.'));

// "highs average about +22°C" / "днём в среднем около +22°C" / "күндүз орточо +22°C".
const LABELS = {
  EN: { high: new RegExp(`\\bhighs? (?:average |of |around |about |near )*${NUM}`, 'gi'), low: new RegExp(`\\blows? (?:average |of |around |about |near )*${NUM}`, 'gi') },
  RU: { high: new RegExp(`днём (?:в среднем |около |примерно |до )*${NUM}`, 'gi'), low: new RegExp(`ночью (?:в среднем |около |примерно |до )*${NUM}`, 'gi') },
  KG: { high: new RegExp(`күндүз(?:ү)? (?:орточо |болжол менен )*${NUM}`, 'gi'), low: new RegExp(`түнкүсүн (?:орточо |болжол менен )*${NUM}`, 'gi') }
};
const SEASONS = [
  { months: [0], words: /january|январ/i },
  { months: [6], words: /july|июл/i },
  { months: [11, 0, 1], words: /winter|зим|кыш/i },
  { months: [5, 6, 7], words: /summer|лет|жай/i }
];

function seasonOf(question, answer) {
  return SEASONS.find(season => season.words.test(answer) && season.months.length === 1)
    || SEASONS.find(season => season.words.test(question) && season.months.length === 3);
}

const cases = Object.entries(CITY_FAQ).flatMap(([cityId, byLang]) =>
  Object.entries(byLang).flatMap(([lang, list]) => list.map(item => ({ cityId, lang, ...item }))));

test('every city FAQ has a climate table to check against', () => {
  for (const cityId of Object.keys(CITY_FAQ)) assert.ok(CLIMATE[cityId], `${cityId} missing from climate-normals.json`);
});

test('labelled highs and lows in city FAQs match the climate table within 2°C', () => {
  let checked = 0;
  for (const { cityId, lang, q, a } of cases) {
    const season = seasonOf(q, a);
    if (!season) continue;
    const months = season.months.map(m => CLIMATE[cityId].months[m]);
    for (const [kind, re] of Object.entries(LABELS[lang])) {
      for (const match of a.matchAll(re)) {
        const claimed = toNumber(match[1]);
        const values = months.map(m => (kind === 'high' ? m.max : m.min));
        const lo = Math.min(...values) - 2, hi = Math.max(...values) + 2;
        assert.ok(claimed >= lo && claimed <= hi, `${cityId} ${lang} ${kind} ${claimed}°C outside ${lo.toFixed(1)}…${hi.toFixed(1)}: "${q}"`);
        checked++;
      }
    }
  }
  assert.ok(checked >= 40, `only ${checked} labelled values found`);
});

test('no seasonal FAQ temperature is far outside that season in the table', () => {
  for (const { cityId, lang, q, a } of cases) {
    const season = SEASONS.find(s => s.months.length === 3 && s.words.test(q));
    if (!season) continue;
    const months = season.months.map(m => CLIMATE[cityId].months[m]);
    const lo = Math.min(...months.map(m => m.min)) - 10, hi = Math.max(...months.map(m => m.max)) + 10;
    // Every number written just before a degree sign ("+17...+18°C" gives 17 and 18).
    const values = a.split('°').slice(0, -1).flatMap(part => [...part.slice(-16).matchAll(/[+\-−]?\d+(?:[.,]\d+)?/g)].map(m => toNumber(m[0])));
    for (const value of values) assert.ok(value >= lo && value <= hi, `${cityId} ${lang} ${value}°C outside ${lo.toFixed(1)}…${hi.toFixed(1)}: "${q}"`);
  }
});

test('every seasonal FAQ answer that gives temperatures states its average high and low', () => {
  for (const { cityId, lang, q, a } of cases) {
    if (!a.includes('°') || !SEASONS.some(s => s.months.length === 3 && s.words.test(q))) continue;
    for (const [kind, re] of Object.entries(LABELS[lang])) {
      assert.ok([...a.matchAll(re)].length > 0, `${cityId} ${lang}: no labelled ${kind} in "${q}"`);
    }
  }
});
