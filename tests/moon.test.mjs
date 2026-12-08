import test from 'node:test';
import assert from 'node:assert/strict';
import { moonIllumination, moonTimes, phaseIndex, nextPhase } from '../src/js/moon.js';

test('moon phase matches known 2026 full and new moons', () => {
  for (const iso of ['2026-03-03T11:38:00Z', '2026-12-24T01:28:00Z']) {
    const { phase, fraction } = moonIllumination(new Date(iso));
    assert.equal(phaseIndex(phase), 4, iso);
    assert.ok(fraction > 0.99, iso);
  }
  for (const iso of ['2026-08-12T17:37:00Z', '2026-12-09T00:52:00Z']) {
    const { phase, fraction } = moonIllumination(new Date(iso));
    assert.equal(phaseIndex(phase), 0, iso);
    assert.ok(fraction < 0.01, iso);
  }
});

test('next full moon after 8 December 2026 is on 24 December', () => {
  const full = nextPhase(new Date('2026-12-08T06:00:00Z'), 0.5);
  assert.ok(Math.abs(full - new Date('2026-12-24T01:28:00Z')) < 3 * 3600000, full.toISOString());
});

test('moonrise and moonset fall inside the local (UTC+6) day', () => {
  const { rise, set } = moonTimes(new Date('2026-02-07T21:06:00Z'), 42.87, 74.57); // 8 Feb, 03:06 in Bishkek
  const start = Date.parse('2026-02-07T18:00:00Z'), end = start + 86400000;
  for (const time of [rise, set]) assert.ok(time >= start && time < end, String(time));
  assert.ok(rise < set); // waning gibbous: rises after midnight, sets mid-morning
});
