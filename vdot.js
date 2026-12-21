// Daniels/Gilbert VDOT model. Pure functions, no DOM access.

const RACE_DISTANCE_M = 2400;
const LAP_M = 400;
const ROUND_OPTIONS = [4, 3, 2, 1];
// Daniels' interval (I) pace corresponds to ~100% of VDOT (velocity at VO2max).
const INTERVAL_INTENSITY = 1.0;

// Oxygen cost of running at velocity v (m/min), ml/kg/min.
function oxygenCost(v) {
  return -4.6 + 0.182258 * v + 0.000104 * v * v;
}

// Fraction of VO2max sustainable for a race lasting t minutes.
function fractionOfVo2max(t) {
  return 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);
}

// VDOT from a race of distanceM metres run in timeSec seconds.
function vdotFromRace(distanceM, timeSec) {
  const t = timeSec / 60;
  const v = distanceM / t;
  return oxygenCost(v) / fractionOfVo2max(t);
}

// Velocity (m/min) needed to run at a given VO2 (inverse of oxygenCost).
function velocityFromVo2(vo2) {
  const a = 0.000104, b = 0.182258, c = -4.6 - vo2;
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}

// Seconds for one 400m interval lap at the given VDOT.
function intervalLapSec(vdot) {
  const v = velocityFromVo2(vdot * INTERVAL_INTENSITY);
  return (LAP_M / v) * 60;
}

// Time (seconds) to race distanceM at the given VDOT. VDOT falls as time
// grows, so bisection on the race time converges.
function raceTimeSec(distanceM, vdot) {
  let lo = 10, hi = 7200;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (vdotFromRace(distanceM, mid) > vdot) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

// Stretch lap (seconds per 400m) for a set of `rounds` laps: the all-out
// average lap for that distance, capped so it is never slower than I pace.
function stretchLapSec(rounds, vdot) {
  return Math.min(raceTimeSec(rounds * LAP_M, vdot) / rounds, intervalLapSec(vdot));
}

// Full result for a 2.4km goal time (seconds).
function calculate(goalSec) {
  const vdot = vdotFromRace(RACE_DISTANCE_M, goalSec);
  const lapSec = intervalLapSec(vdot);
  return {
    vdot,
    lapSec,
    rounds: ROUND_OPTIONS.map((n) => ({ rounds: n, distanceM: n * LAP_M, totalSec: n * lapSec,
      stretchLapSec: stretchLapSec(n, vdot), stretchSec: n * stretchLapSec(n, vdot) })),
  };
}

// Format seconds as m:ss.s (or m:ss when whole === true).
function formatTime(sec) {
  const total = Math.round(sec * 10) / 10;
  const m = Math.floor(total / 60);
  const s = (total - m * 60).toFixed(1).padStart(4, "0");
  return `${m}:${s}`;
}

// Parse "m:ss" or "mm:ss" into seconds; returns NaN if invalid.
// Also accepts "10" (-> 10:00), "10.30" and "1030" / "930" (-> 10:30 / 9:30).
function parseTime(str) {
  const norm = String(str).trim().replace(/^(\d{1,2})$/, "$1:00").replace(/^(\d{1,2})\.?(\d{2})$/, "$1:$2");
  const match = /^(\d{1,2}):([0-5]\d)$/.exec(norm);
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
}

if (typeof module !== "undefined") {
  module.exports = { calculate, raceTimeSec, stretchLapSec, vdotFromRace, intervalLapSec, formatTime, parseTime };
}
