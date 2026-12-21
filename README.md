# 2.4km Interval Calculator

A small static page (`index.html`) that turns a target 2.4km time into 400m interval training sessions, using the Daniels/Gilbert **VDOT** model. Plain HTML and JavaScript, no build step, no dependencies, no storage.

## Usage

Open `index.html` in a browser. Enter your target 2.4km time as `mm`, `mm:ss`, `mm.ss` or `mmss` (e.g. `10`, `10:30`, `10.30`, `1030`; a leading zero on the minutes is optional) and press Show.

You get your VDOT and target times for 6×400, 3×800, 2×1200 and the 4-3-2-1 and 3-2-1 ladders.

## How it works

1. **VDOT from race time** (`t` in minutes, `v = 2400 / t` in m/min):
   - `VO2 = -4.60 + 0.182258·v + 0.000104·v²`
   - `%VO2max = 0.8 + 0.1894393·e^(-0.012778·t) + 0.2989558·e^(-0.1932605·t)`
   - `VDOT = VO2 / %VO2max`
2. **Interval pace**: Daniels' I-pace is the velocity at 100% of VDOT. Solve the VO2 quadratic for `v` with `VO2 = VDOT`, then `400m time = 400 / v`.
3. **Stretch time (the target)**: the all-out average 400m lap for that distance, capped so it is never slower than I pace. I pace is shown in brackets as the slowest acceptable time. **All-out time per distance**: for N × 400m, solve for the race time `t` that gives the same VDOT (bisection). Distances below ~1500m are outside the model's calibrated range, so treat 400m and 800m as estimates.
4. **N rounds (I pace)** = N × the 400m rep time (4, 3, 2, 1).

Assumption: the VDOT model gives one interval pace, so each rep is the same time regardless of how many rounds you do. Rest between reps is not included in the totals.

## Files

- `index.html` – mobile-friendly training plan page: explains stretch time and I pace, and shows targets for 6×400, 3×800, 2×1200 and the 4-3-2-1 and 3-2-1 ladders
- `vdot.js` – calculation logic (pure functions, also importable in Node for testing)

Note: the 6×400m stretch is set halfway between I pace and a single all-out 400m, because 6 laps all-out equals your 2.4km pace, which is about I pace and leaves no stretch.

## Deployment

`.github/workflows/pages.yml` publishes `index.html` and `vdot.js` to GitHub Pages on each push to `main`. One-time setup: in the repo, go to Settings → Pages and set Source to "GitHub Actions". If you add files the page needs, add them to the `cp` line in the workflow.
