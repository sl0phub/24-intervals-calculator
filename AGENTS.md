# AGENTS.md

## Purpose
Static training-plan page: input a target 2.4km time, output interval session targets (6×400, 3×800, 2×1200, ladders), based on the Daniels/Gilbert VDOT model. See `README.md` for the formulas.

## Constraints
- Plain JavaScript and HTML only. No frameworks, bundlers, npm dependencies or build step.
- No persistence: no localStorage, cookies, or network calls.
- Input is a single `m:ss` time; keep the UI minimal.

## Layout
- `index.html` – the only page (markup, styles, form handler); loads `vdot.js`. Must stay mobile-friendly (viewport meta, cards instead of wide tables).
- `vdot.js` – all math and formatting. Keep it free of DOM access so it works in the browser (via `<script>`) and in Node (`module.exports`).

- `.github/workflows/pages.yml` – GitHub Pages deploy. Any new file the page needs must be added to its `cp` line.

## Conventions
- Keep formulas in `vdot.js` and update `README.md` if they change.
- Constants (race distance, lap length, round counts, interval intensity) live at the top of `vdot.js`.

## Verifying changes
No test suite. Sanity check from the repo root:

```sh
node -e "const v=require('./vdot.js'); console.log(v.calculate(630))"
```

Reference point: VDOT 50 gives a 400m interval pace of about 1:32.
