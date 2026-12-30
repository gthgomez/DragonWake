# RUN MANIFEST — 20261230-0730-synth-dw2

| Field | Value |
| --- | --- |
| RUN_ID | 20261230-0730-synth-dw2 |
| Date | 2026-12-30 |
| Evaluator class | SYNTHETIC_AGENT (developer-driven browser journeys; no human playtest) |
| Baseline commit | 0d99e925 (audit checkout) |
| Implementation branch | dw2-ember-p0-p5 (local only, no remote writes) |
| Environment | Node 24, pnpm, local in-memory server (DEV_FAST_TIME=1), headless Chromium via Playwright; disk at 100% (229 MB free at start) constrained several checks below |
| SCREENSHOT DIRECTORY | raw captures local/untracked (/tmp/opencode/dw-evidence); curated promotions in docs/competitive/evidence/dragonwake/2026-12-30_* |

## Curated captures (promoted, referenced by the DW2 report)

- `2026-12-30_castle_1440x900_before.png` — baseline fresh guest (painted UI in plate + live HUD double interface).
- `2026-12-30_castle-study-cleaned_1440x900.png` — Candidate A in-game study (cleaned painted plate, quick repaint).
- `2026-12-30_castle_1440x900_after.png` — integrated layered SVG backdrop + static chrome.
- `2026-12-30_castle-dragon_1440x900_after.png` — named hatchling homecoming (scene dragon = card art).
- `2026-12-30_castle-dragon-away_1440x900_after.png` — same capital on Home Guard (perch empty, scene-dragon count 0).
- `2026-12-30_castle-homes_1440x900_after.png` — ordinary-controls journey Homes L2.

## Journeys run (all synthetic, labeled)

- Baseline reproduction: Forge-Heart inspector offered 200/200, click → HTTP 400 "That structure cannot be raised here." Mobile 390px hit centres under HUD layers.
- After: guest → Homes → raise Homes → Farmland → Archery (ordinary controls, fast-time server).
- Forge-Heart truth: UI queue at 1000/1000/600/200 once; generic endpoint SLOT_BUSY while busy; generic queues L3 at 1500/1500/900/300; busy survives fresh load.
- Twelve-plot centre taps: 12/12 at 360x800, 390x844, 915x412 (viewport asserted before every tap); 1024x768 11/12 in one run (slot 4 flake under scroll-settle; structures list covers it).
- Dragon: seeded expedition (API grants — accelerated, labeled) → Scar staged replay → naming → scene/card art agreement; Home Guard empties the scene; Yard restores it.
- Repo e2e: new dw2-p0-p5.spec.ts 3/3; north-star-v2-visual and alpha journeys noted in the report.

## Unverified / blocked in this environment

- Blender candidate B: apt install needs ~863 MB; volume was 100% full. Exact unverified comparison: Blender modular render vs cleaned plate vs integrated SVG.
- PostgreSQL restart: no local PG (apt won't fit; embedded-postgres postinstall blocked by disk). pg-persist tests skip (5) exactly as on a PG-less checkout; persistence code paths untouched by DW2.
- Physical ROG-14 / S25 Ultra: not connected. All mobile evidence is emulation (asserted viewports), not hardware.
- Human playtest: none. All experience claims are SYNTHETIC_AGENT hypotheses.
