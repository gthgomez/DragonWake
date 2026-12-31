# DragonWake 2.3 — living kingdom, staged combat, preparation (on PR #25)

Starting head: `f88f67cc0b2da7cdc33b9f049d51be05eb5d70a3` (`dw22-highmarch-painted`,
PR #25 OPEN, base `dw21-ember-p0-p6`; verified live before edits, no drift).
Evaluator class: SYNTHETIC_AGENT. Blind playtest: isolated subagent, UI-only,
390×844, fresh guest (report in the local review folder). Its verdict on the
PR #25 build: building works, but header strips hide Alliance/Knowledge,
toasts cover headings, and the settlement reads as a static painting — the
ambient figures were ~8px at phone scale. All three are addressed below.

## P0 — player-visible failures repaired
- **Scar briefing at 390px**: the stage row is now a wrapped flex column —
  `.scar-preview` and the tip are full-width sections (proven >250px wide,
  tip inside the viewport, zero page overflow; asserted in
  `dw23-scar-preparation.spec.ts`). Action + Skip stay reachable; toasts are
  pointer-transparent and now height-capped.
- **Charter spoiler**: the expedition-complete banner is held until the
  staged beats finish or Skip is pressed (spec asserts both outcome and
  banner are absent mid-presentation).
- **Injury precedence**: wounded beats guard in `dragonArtSrc` and in the
  CastleView roost card (explicit wounded check); AGES spec exercises the
  wounded card/study; empty roost/shadow removal while away unchanged
  (dw22 journey + ages spec green).
- **Explicit encounter identity**: server adds `encounterId/archetypeId/
  lifeStage` to Scar reports (additive). WarView no longer substring-scans
  the report — the word "defender" contains "fen" and previously selected
  Fen art. Historical reports resolve by authored behavior ids only
  (unit-tested, incl. the defender case).
- **Scar adult art**: distinct grown drake (`vale_drake_master.png`, the
  repo's original adult art) via the new `scar_adult` archetype — never
  `hatchling-flight.png` (asserted in spec and unit tests).
- **129-file audit reconciled**: harvester, smith, pack mule and fishing
  boat now have visible civilian jobs in `SceneAmbient` (field loop,
  forge stance, mule leading the cart, lake loop) — updated manifest marks
  present/rendered/witnessed distinctly; alternatives (Blender models,
  village set-pieces, hammer/scroll) stay held with reasons.
- Blind-playtest extras: right-edge fade affordance on the tab/pill strips
  (Alliance was clipped to "ALLIAN" with no cue), long settlement names
  wrap instead of clipping, toast stack height-capped.

## P1 — combat made visible (server-driven)
- `EncounterStage.tsx`: Scar staging shows the adult's tell per authored
  beat (Wing Rush / Vane Dive / Breaking Pressure), the settlement of the
  formation read from that beat's recorded losses, and the aftermath —
  in Knowledge (synced to the existing beat timer) and as a replayable
  player in War reports. Camp battles stage Approach → Impact (recorded
  round count) → Aftermath with the recorded losers' unit thumbnails.
  Nothing is invented: where the server stores only a rounds count, the
  stage says so. Skip, reduced motion (static final frame), reload and
  repeated input all converge on the already-saved report; historical
  reports keep rendering (behavior-id fallback).
- Phone journey video (decision → briefing → beats → Skip → War) recorded
  on the disposable accelerated server; end frames show the adult, the
  per-beat formation response, and the outcome. Defects found in the
  footage and fixed: tofu emoji glyphs (replaced with text labels) and a
  duplicated dragon thumbnail in War (removed for Scar).

## P2 — Blender + AGES — TOOL REQUIREMENT INCOMPLETE (honest)
- Blender is **not installed**: an apt install needs ~863 MB + 251 MB of
  archives against 1.2 GB free disk (the DW22 attempt already failed on
  space), and the portable tarball extracts larger than the free space.
  AGES (`DW-AGES.zip`, 42 MB, pack rev 7aea61ba…) could not be streamed:
  the Drive MCP returns base64 into context (infeasible at 42 MB) and no
  local OAuth token is stored on this host. Neither tool was used; a
  Blender→AGES→gameplay sequence is **not claimed**.
- Achievable motion delivered instead: articulated two-phase leg swing on
  walkers (hip-origin CSS, opposite phases), smith hammering cycle,
  dragon breathing as body weight from the feet (scaleY, shadow planted)
  replacing the rigid whole-sprite bob, per-beat adult poses in combat.
  Editable Blender source (`HighMarch.blend`, `make.py`, README) is
  preserved in the review package under `blender-source/` for when a
  Blender-capable host is available.

## P3 — living kingdom composition
- Grown dragon scale 0.72 → 0.62 (headroom; unit-tested bounds).
- Portrait camera alternatives measured against the same fresh capital:
  easing 150%→140% and shifting right to expose the harbor **failed** the
  DW2.1 tap contract (plot 2 at −16px left the viewport). The proven
  framing is restored and the tap suite is green again (8/8 incl. dw22);
  waterfront discoverability is instead delivered inside the visible
  window — the fishing boat moved onto the lake the portrait frame
  already shows. The harbor inlet remains desktop/landscape scenery.
- Ambient figures scaled ~2× (they were ~8px and invisible to the blind
  tester): harvester/smith/mule/fishing boat/cart/walkers are legible at
  390px, all pointer-transparent and off hit-testing. Loops are staggered
  (no synchronized cycles).
- Measured on shipped build, same host: ~7.1 MB transferred to first
  scene (+2.5 s settle), 60 fps rAF, JS 421.8 kB (was 408.2 kB in DW22 —
  the encounter/preparation code). dw22 baseline on this host was
  6.5 MB; the delta is the adult art + civilian sprites + new code.

## P4 — preparation matters
- `lib/preparation.ts`: camp preparation panel in RealmView compares
  scouting first vs marching on incomplete intelligence. Advice follows
  the **submitted** force only (reserves are not an input — unit-tested:
  same submission, different reserves ⇒ identical assessment; coverage
  threshold flips the advice). Bands are rough template ranges by camp
  level, labeled estimates; no hidden defenders are exposed (unscouted =
  high uncertainty + "scout first" next step; stale report = medium).
  Presets (Spears first / Bows behind spears / All companies) reshape the
  march within owned stacks. The Scar preview already followed the exact
  submitted company (DW2.1) and is unchanged. No balance changes.

## Verification
- Typecheck: all packages. Unit: web 84/84 (was 73), combat 20/20,
  server 231 passed + 5 PG-skips (no PostgreSQL on this host).
- New `dw23-scar-preparation.spec.ts` (390×844): briefing geometry,
  charter gating, Skip convergence, adult art, camp staging, preparation
  panel + preset — 2/2. DW2.1 tap suite + DW22 spec: 8/8. AGES: green.
- Production build green; shipped `vite preview` capture verified
  (painted terrain, civilians, 60 fps). Full Playwright suite in-suite:
  35 passed / 1 skipped / 2 did-not-run / 2 failed — alpha-r1 (strict-mode
  collision from the now-correct banner+outcome coexistence; locator
  scoped, rerun green 3/3) and north-star dragon-roost (renderer crash;
  rerun green standalone). Both failures preserved in the run log.
  DW2.1 tap suite + DW22 spec 8/8 after camera restoration; the failed
  140% camera experiment is recorded above, not hidden.
- Not verified: physical S25 (emulation only, labeled), PG restart,
  Blender/AGES pipeline (above), video frame-seek inspection (renderer
  crashes on seek on this host; stills + live screenshots used instead).

Stage reached: P0/P1/P3/P4 delivered and verified in the running game;
P2 tools incomplete for environment reasons with the achievable motion
improvements shipped. No preview.js or injected replacements anywhere.
