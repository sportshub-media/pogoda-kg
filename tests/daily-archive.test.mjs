import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { KYRGYZSTAN_CITIES } from '../src/js/config.js';

const DIR = new URL('../src/data/daily-archive/', import.meta.url);
const files = readdirSync(DIR).filter(name => name.endsWith('.json'));
const cityIds = new Set(KYRGYZSTAN_CITIES.map(city => city.id));

test('every archive month file is well formed', () => {
  assert.ok(files.length > 0);
  for (const file of files) {
    assert.match(file, /^\d{4}-\d{2}\.json$/);
    const data = JSON.parse(readFileSync(new URL(file, DIR), 'utf8'));
    assert.equal(data.month, file.slice(0, 7));
    for (const [date, day] of Object.entries(data.days)) {
      assert.ok(date.startsWith(`${data.month}-`), `${date} is in ${file}`);
      assert.ok(day.forecast || day.actual, `${date} has data`);
      for (const kind of ['forecast', 'actual']) {
        for (const [id, values] of Object.entries(day[kind] || {})) {
          assert.ok(cityIds.has(id), `${date} ${kind}: unknown city ${id}`);
          assert.equal(values.length, 4, `${date} ${kind} ${id}`);
          assert.ok(Number.isFinite(values[0]) && Number.isFinite(values[1]) && values[0] >= values[1], `${date} ${kind} ${id}: max >= min`);
          assert.ok(Number.isFinite(values[2]) && values[2] >= 0, `${date} ${kind} ${id}: precipitation`);
        }
      }
    }
  }
});
