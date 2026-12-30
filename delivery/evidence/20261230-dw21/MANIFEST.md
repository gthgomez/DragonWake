# DW2.1 run manifest — 2026-12-30 (synthetic agent, this host)

Baseline: PR #23 `dw21-ember-p0-p5` @ dab5291f87a568aecb777d4f979cbc243143a660
Working branch: `dw21-ember-p0-p6` (local only; nothing pushed)
Evaluator class: SYNTHETIC_AGENT (developer-run browser, headless Chromium
via Playwright; no human playtester; no physical ROG-14 / S25 Ultra).
Server: in-memory DB, DEV_FAST_TIME=1 except where a test says otherwise.
PostgreSQL: not available on this host (disk 95% full) — PG restart check
remains unverified, same as DW2.0.

## Before/after (same fresh-guest state, asserted viewports)

| Capture | Before (dab5291) | After (DW2.1) |
|---|---|---|
| 390×844 | screenshots/before-fresh-390x844.png — settlement starts y=1138 | screenshots/after-fresh-390x844.png — settlement in first screen |
| 1440×900 | screenshots/before-fresh-1440x900.png — settlement y=648 | screenshots/after-fresh-1440x900.png — settlement y≈442 |

Measured scene-top (`.castle-scene` rect, scrollY=0): phone 1138→~340;
desktop 648→442. MD5 (after): 390 cdde8c89…, 1440 00a6cc38…;
before: 390 41e36cab…, 1440 d5ea1bc3… (all distinct — no duplicate-image
claim; the DW2.0 study/after pair was byte-identical, see dw2-report).

## Tests

- `apps/web/e2e/dw21-p0-p6.spec.ts` (new): phone-opening bounds;
  centres + ±16px offsets at 390×844, 360×800, 915×412, 1024×768 (fresh);
  populated centres/offsets at 390×844; P3 chain (accelerated setup).
- New unit pins: web `lib/scar.test.ts` (4), server
  `dragons/living.test.ts` parity case, web `format.test.ts` dragon-intel
  case. Full-suite counts in delivery/dw21-report.md.

Raw screenshots stay local/untracked per docs/competitive/evidence/README.md;
this manifest is the tracked record.
