# DW22 High March run manifest

- Baseline branch/SHA: `dw21-ember-p0-p5` PR #24 head `f729e221c166bc010197ac6fdbd64e32495896bd` (OPEN, stacked on PR #23 `dab5291`; verified via `gh pr view` at start). Not merged, so branch from f729e22.
- Work branch: `dw22-highmarch-painted` (local only; no remote writes).
- Kit verification: DW-Muse.zip SHA-256 `ade2d1e8c8bf6c271495c7c9bb2101d8fce82bbbc5ac620084cb61ad5e951b5f` — exact match with the brief. All 129 catalog file hashes verified on disk after copy; all distinct.
- Drive inputs used: DW-Muse.zip (runtime kit), DW-Board.png / DW-Phone.png (painted targets), DW-Captures.zip (baseline current/paint frames + capture.py state guide), DW-Blender.zip (model exports compared; byte-identical to kit model files). DW-AGES.zip and DW-Originals-* were inventoried in Drive but not needed for integration (existing exports sufficed); not downloaded.
- Evaluator class: SYNTHETIC_AGENT. Blind playtest: isolated subagent against the unmodified running game (phone 390x844, UI only) — trace summarized in the report; its server was the pre-existing dev instance, which picked up HMR edits late in the session, so its last screenshots may reflect early DW22 code. Labeled gap.
- Servers for verification: disposable local API (memory store, DEV_FAST_TIME=1) + Vite dev on the standard 5173/3001 proxy pair. Accelerated/labeled setup (API builds, admin grant with dragon counters) was used ONLY on this disposable server for settled/drake states; the happy-path build proof (dw22-highmarch.spec) uses ordinary UI controls.
- No physical device: S25 Ultra not available on this host; phone evidence is emulation (390x844 touch/mobile UA) — labeled, not device evidence.
- PostgreSQL: not available on this host (disk 96% full at start, ~1.7G free); PG-gated server tests skip (5), same as DW2.1 report.

## Evidence layout
- `baseline/` — PR#24 current-game frames from DW-Captures.zip (arrival/settled/drake, 390+1440).
- `target/` — painted targets (DW-Phone/DW-Board boards + paint frames from DW-Captures.zip).
- `final/` — DW22 shipped-runtime frames (no preview injection): arrival, settled, drake scenes, construction.
- `ASSET_MANIFEST.csv` / `.md` — per-file consumer/trigger/tested-state/evidence or hold reason (129 files).
- `logs/` — test/build logs. Large binaries (frames, video) stay in this local review folder and are excluded from Git; this manifest + asset manifest are tracked.

## Results (2026-12-31 run)
- Typecheck: all packages pass. Unit: web 73/73; server 231 passed + 5 PG-skipped; combat/content/shared pass (pnpm -r).
- Browser full suite: 35 passed, 1 skipped, 2 failed in-suite. Both failures rerun standalone green: ages-vale-drake (filename pins updated to promoted kit poses; wounded flow exercised) and dw21 landscape taps (passed standalone twice; in-suite failure under parallel evidence-script load).
- DW22 spec (new): 3/3 — painted runtime loads, UI build→scaffold→complete→reload, blocked-input negative control fails then passes (note: disposable server map filled with test guests mid-run — "map full" — fresh server rerun green).
- Production build: passes; shipped-build arrival captured from `vite preview` :4173 with painted terrain/buildings served (no preview.js anywhere in runtime).
- Rollback build (`VITE_HIGHMARCH_ART=0`): legacy atlas buildings + SVG terrain, zero highmarch images — captured.
- Bugs found by play and fixed: hook-after-conditional-return crash on dragon departure (Home Guard); wyrmling scale cropping at scene top (0.72); wounded flight-pose resolver leak; portrait camera narrowing measured to break western plot taps (kept proven 1.5x camera, nudged slot 7 anchor instead).
- Untested/gaps: no physical S25 (emulation only, labeled); no PG restart; bronze/gold tiers unit+file verified, not reached in a browser session without altering progression; wounded *scene* pose (card verified via AGES spec screenshots); fen swim/guard rendered only if pact/crossing states reached (resolver unit-tested); video reviewed via captured stills (no ffmpeg on host for frame extraction).
