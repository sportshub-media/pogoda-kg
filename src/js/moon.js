// Moon phase, illumination, moonrise and moonset for a place, computed locally
// (no API). Formulas from Vladimir Agafonkin's SunCalc (BSD-2-Clause), based on
// "Astronomical Algorithms" by Jean Meeus; accurate to a few minutes, which is
// what a weather page needs. Times are for Kyrgyzstan (UTC+6, no daylight saving).

const PI = Math.PI, sin = Math.sin, cos = Math.cos, tan = Math.tan, asin = Math.asin, atan = Math.atan2, acos = Math.acos;
const RAD = PI / 180;
const DAY_MS = 86400000, J1970 = 2440588, J2000 = 2451545;
const OBLIQUITY = RAD * 23.4397;
const UTC_OFFSET_HOURS = 6;

const toDays = date => date.valueOf() / DAY_MS - 0.5 + J1970 - J2000;
const rightAscension = (l, b) => atan(sin(l) * cos(OBLIQUITY) - tan(b) * sin(OBLIQUITY), cos(l));
const declination = (l, b) => asin(sin(b) * cos(OBLIQUITY) + cos(b) * sin(OBLIQUITY) * sin(l));
const altitude = (H, phi, dec) => asin(sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(H));
const siderealTime = (d, lw) => RAD * (280.16 + 360.9856235 * d) - lw;
const refraction = h => 0.0002967 / tan(Math.max(h, 0) + 0.00312536 / (Math.max(h, 0) + 0.08901179));

function sunCoords(d) {
  const M = RAD * (357.5291 + 0.98560028 * d);
  const L = M + RAD * (1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M)) + RAD * 102.9372 + PI;
  return { dec: declination(L, 0), ra: rightAscension(L, 0) };
}

function moonCoords(d) {
  const L = RAD * (218.316 + 13.176396 * d);
  const M = RAD * (134.963 + 13.064993 * d);
  const F = RAD * (93.272 + 13.229350 * d);
  const l = L + RAD * 6.289 * sin(M);
  const b = RAD * 5.128 * sin(F);
  return { ra: rightAscension(l, b), dec: declination(l, b), dist: 385001 - 20905 * cos(M) };
}

function moonAltitude(date, lat, lon) {
  const d = toDays(date), c = moonCoords(d);
  const h = altitude(siderealTime(d, RAD * -lon) - c.ra, RAD * lat, c.dec);
  return h + refraction(h);
}

// phase: 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter.
export function moonIllumination(date) {
  const d = toDays(date), s = sunCoords(d), m = moonCoords(d), sunDist = 149598000;
  const phi = acos(sin(s.dec) * sin(m.dec) + cos(s.dec) * cos(m.dec) * cos(s.ra - m.ra));
  const inc = atan(sunDist * sin(phi), m.dist - sunDist * cos(phi));
  const angle = atan(cos(s.dec) * sin(s.ra - m.ra), sin(s.dec) * cos(m.dec) - cos(s.dec) * sin(m.dec) * cos(s.ra - m.ra));
  return { fraction: (1 + cos(inc)) / 2, phase: 0.5 + 0.5 * inc * (angle < 0 ? -1 : 1) / PI };
}

// Rise/set during the local (UTC+6) calendar day that contains `date`. Either can be
// missing: about once a month the Moon does not rise (or set) on a given day.
export function moonTimes(date, lat, lon) {
  const local = new Date(date.valueOf() + UTC_OFFSET_HOURS * 3600000);
  const start = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - UTC_OFFSET_HOURS * 3600000;
  const at = hours => new Date(start + hours * 3600000);
  const hc = 0.133 * RAD;
  let h0 = moonAltitude(at(0), lat, lon) - hc, rise, set, ye;
  for (let i = 1; i <= 24; i += 2) {
    const h1 = moonAltitude(at(i), lat, lon) - hc;
    const h2 = moonAltitude(at(i + 1), lat, lon) - hc;
    const a = (h0 + h2) / 2 - h1, b = (h2 - h0) / 2, xe = -b / (2 * a);
    ye = (a * xe + b) * xe + h1;
    const disc = b * b - 4 * a * h1;
    let roots = 0, x1 = 0, x2 = 0;
    if (disc >= 0) {
      const dx = Math.sqrt(disc) / (Math.abs(a) * 2);
      x1 = xe - dx; x2 = xe + dx;
      if (Math.abs(x1) <= 1) roots++;
      if (Math.abs(x2) <= 1) roots++;
      if (x1 < -1) x1 = x2;
    }
    if (roots === 1) {
      if (h0 < 0) rise = i + x1; else set = i + x1;
    } else if (roots === 2) {
      rise = i + (ye < 0 ? x2 : x1);
      set = i + (ye < 0 ? x1 : x2);
    }
    if (rise !== undefined && set !== undefined) break;
    h0 = h2;
  }
  return { rise: rise !== undefined ? at(rise) : null, set: set !== undefined ? at(set) : null, alwaysUp: rise === undefined && set === undefined && ye > 0 };
}

// Index into PHASE_NAMES: new, waxing crescent, first quarter, waxing gibbous,
// full, waning gibbous, last quarter, waning crescent.
export function phaseIndex(phase) {
  if (phase < 0.03 || phase >= 0.97) return 0;
  if (phase < 0.22) return 1;
  if (phase < 0.28) return 2;
  if (phase < 0.47) return 3;
  if (phase < 0.53) return 4;
  if (phase < 0.72) return 5;
  if (phase < 0.78) return 6;
  return 7;
}

// The next moment after `date` when the phase reaches `target` (0 = new, 0.5 = full).
// "Past the target" grows from 0 to 1 over a lunar month and drops back to 0 at the
// target, so step 6 hours until it drops, then halve the interval.
export function nextPhase(date, target) {
  const past = t => (moonIllumination(new Date(t)).phase - target + 1) % 1;
  let lo = date.valueOf(), prev = past(lo);
  for (let step = 0; step < 4 * 31; step++) {
    const hi = lo + 6 * 3600000, now = past(hi);
    if (now < prev) {
      let a = lo, b = hi;
      for (let k = 0; k < 20; k++) { const mid = (a + b) / 2; if (past(mid) > 0.5) a = mid; else b = mid; }
      return new Date(b);
    }
    lo = hi; prev = now;
  }
  return null;
}

// Inline SVG of the Moon's lit part (northern-hemisphere view: waxing is lit on the right).
export function moonSvg(phase, fraction, size = 56) {
  const r = 24, c = 28, top = `${c},${c - r}`, bottom = `${c},${c + r}`;
  const rx = Math.abs(2 * fraction - 1) * r;
  const waxing = phase < 0.5, gibbous = fraction > 0.5;
  const limb = `A ${r} ${r} 0 0 ${waxing ? 1 : 0} ${bottom}`;
  const terminator = `A ${rx.toFixed(2)} ${r} 0 0 ${waxing === gibbous ? 1 : 0} ${top}`;
  const lit = fraction < 0.01 ? '' : fraction > 0.99
    ? `<circle cx="${c}" cy="${c}" r="${r}" fill="#F8E7A1"/>`
    : `<path d="M ${top} ${limb} ${terminator} Z" fill="#F8E7A1"/>`;
  return `<svg class="moon-phase-icon" width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="#334155" stroke="#94A3B8" stroke-width="1.5"/>${lit}</svg>`;
}
