# DragonWake 2.0 — implementation report (local branch dw2-ember-p0-p5)

Mission: Drive handoff `DragonWake-Muse-Ember-1.1-XHigh.txt` + Dec 30 audit
(`DragonWake-Audit.md`, checkout 0d99e925 = current HEAD at start).
Local branch only — no remote writes, no merges, no deployment.
Run manifest: `delivery/evidence/20261230-0730-synth-dw2/MANIFEST.md`.
Curated captures: `docs/competitive/evidence/dragonwake/2026-12-30_*`.

## P0 — Controls tell the truth — DONE

- Reproduced live first: fresh-guest Forge-Heart inspector offered an
  enabled 200 food / 200 wood "Improve" that returned HTTP 400
  "That structure cannot be raised here."
- One calculation everywhere: server `keepUpgradeCost/keepUpgradeSeconds`
  (world.ts) is the single source; generic `startBuild` delegates
  `forge_heart` (slot 0 only) to the dedicated Keep action; web mirror in
  `lib/format.ts` pinned by tests on both sides. Inspector, ledger section,
  HUD strip button and action hook all show the same cost/duration and the
  same busy / unaffordable / max reasons; other buildings pre-check the
  Keep gate instead of offering a doomed upgrade.
- Build leads to the first free plot (`dw:focus-build`); Raise Homes shows
  both routes (raise cottage or found another — 2 total levels) in the
  inspector and the empty-plot picker.
- Objectives: doctrine step accepts infantry OR archer routes (still earned
  from verified state, never granted); per-step progress evaluation;
  a built Dragon Watch's presence milestone points at missing sign evidence.
- Structures `<select>` is the named alternative to map selection;
  inspector beside canvas on desktop, sheet below on phones with the
  selected structure kept in sight; reduced-motion respected.
- Regression found by playtest and fixed: Shell hid its tab bar on the
  Castle tab (the old HUD supplied it). HUD rewrite initially orphaned
  Lands/Knowledge navigation — Shell now renders the tab nav on every tab.

## P1 — Capital rebuilt — DONE (candidate B unverified, see below)

- Baseline plate removed from the playable backdrop and the public payload
  (painted logo/resources/dock/objective card, baked town, baked dragon,
  blurred roost patch).
- Candidate A (cleaned painted plate): cropped UI bands, cloned the roost
  patch. Captured in-game under identical state/camera/UI
  (`2026-12-30_castle-study-cleaned_1440x900.png`). Verdict: rejected —
  a quick clean leaves seam artifacts and mirrored-text remnants, and even
  a careful repaint keeps baked occupied plots contradicting live state
  (foundations drawn over painted houses). Proper repaint cost is a real
  art commission, not an afternoon script.
- Candidate B (Blender): NOT RUN — this host's volume is 100% full
  (229 MB free); Blender apt install needs ~863 MB. Exact unverified
  comparison: Blender modular render vs cleaned plate vs integrated SVG.
- Integrated choice: original layered SVG backdrop in `SceneTerrain.tsx`
  (sky/sun → far mountains → ridge/forest → fjord, harbor bridge and ships
  → citadel hill and terrace → winding road → muted rooftops kept clear of
  anchors → Watch rise with a deliberately empty perch → foreground wall
  and pines → mist/vignette), Brinehold wetland variant (channels,
  pilings, ferry, reeds). Editable source in-repo; ~0 runtime bytes.
  Honest limitation: flatter/less rich than the painted plate at desktop
  size; it wins on truthfulness (no baked state), phone legibility of the
  live sprites, load cost, and editability. A future art pass can repaint
  this layer stack without touching interaction.
- Layout: HUD is two static strips above the canvas (never overlay);
  fixed a legacy `min-height` that forced a 691 px-wide scene into a
  390 px viewport; scene taps use nearest-hit-centre selection so
  overlapping 44 px hits cannot steal a centre tap.

## P2 — Realm readable — DONE

- Map payload carries per-player scout age per camp/wilderness (derived
  from persisted scout reports — survives reload) and only the owner's
  Fen crossings.
- Map draws settlement roads (nearest-neighbour links between real city
  positions), woodland pines on forest-variant tiles, and a ford marker,
  under the existing march routes/chips. Server coordinates unchanged.
- Tile detail shows intel age/staleness ("scouted 12m ago — may have
  changed") before marching; War reports end with the next legal choice
  (retrain / claim / push harder / re-scout). Report → map link and camera
  preservation were already present and retained.

## P3 — Scar and homecoming — DONE (staging beats fix verified by unit + seeded run)

- Face the Scar now previews the marshalled company against the server's
  own scoring sets (exposed bow line / unanchored column warnings; vane
  tell when recorded), then stages the server's recorded beats skippably
  (reduced-motion shows all at once) ending in the true outcome with
  recovery guidance. No kill/loot promised for surviving; advancement
  rules untouched.
- Scene dragon is the same individual as the roost card: same healthy /
  wounded Vale Drake art (`dragonSceneArt`), life-stage scale, absent
  (count 0) on Home Guard, empty perch in the backdrop. Verified live:
  healthy homecoming screenshot, Home Guard empty, Yard restored.
- Wounded-pose negative control: unit tests pin art selection — a fixed
  healthy sprite (the old bug) fails them.

## P4 — River politically meaningful — DONE

- Brinehold panel states the real consequence of stationing/recall
  (exposure, not cost), disables no-op actions, shows the wyrm chronicle.
  Capital negotiation sequence unchanged (observe → survey → codify →
  yield → pact). Companion vs pact distinction kept in copy.
- Server test: owner-only crossing visibility in living state and map
  payload; stranger sees neither; stationing exclusive and free; recall
  restores. Existing visibility tests (scoutable absence, no verb leak)
  still pass.

## P5 — Proof — DONE except PG/devices/human (below)

- `pnpm -r run test`: combat 20, server 230 passed / 5 PG skipped,
  web 56 passed. New regressions: server Keep/tutorial/presence/Fen
  visibility (11+23 in touched files), web format mirror + roost art.
- `pnpm -r run build` + typechecks: pass.
- Browser (synthetic, labeled): baseline reproduction; fresh-guest
  journey guest → Homes L1/L2 → Farmland → Archery (1/2 on the new
  route-true objective); Forge-Heart truth (single true-cost queue,
  busy agreement, reload persistence); dragon homecoming/away/yard;
  12/12 hit-centre taps at 360x800, 390x844, 915x412 with the actual
  viewport asserted before every tap (1024x768: 11/12 in one run).
- New repo spec `e2e/dw2-p0-p5.spec.ts` (3 tests) passes under the repo
  Playwright config; North Star spec's phone-viewport reset fixed
  (asserts innerWidth/Height before capture/tap) — its reference-captures
  test passes including the asserted-390 mobile capture. Its dragon-roost
  test is blocked in this container by full-Chrome renderer crashes
  ("Target crashed" on second document loads under disk pressure; the
  same scene-dragon behavior is proven by the dw2 spec's negative
  controls, the unit tests, and the seeded driver journey above).
  alpha-r2 awakening spec passes.
- NOT verified here: PostgreSQL restart (no local PG; disk full —
  persistence paths untouched, pg tests skip as on any PG-less checkout);
  physical ROG-14/S25 Ultra (emulation only); human playtest (none —
  synthetic-agent evidence only); Blender candidate (disk, above);
  normal-timer pacing (all browser journeys used DEV_FAST_TIME except
  where noted — accelerated setups are labeled in the manifest).

## Choices that changed after playtesting

1. First mobile tap round failed 0/12 in my driver — root cause was my
   own sheet scroll + a real legacy `min-height` overflow (691 px scene
   in 390 px viewport). Fixed CSS, then nearest-centre taps.
2. Journey exposed the Shell-tab regression (Lands unreachable from
   Castle after HUD removal) — fixed in Shell, not by re-adding HUD tabs.
3. Scar staging first placed inside the expedition stage block; survival
   resets the stage and unmounted it — moved outside the stage ternary.
4. Backdrop went through three visual iterations (snow-cap diamonds,
   floating terrace disc, perch mushroom) before settling; the painted
   study was captured in-game before choosing, per the mission.

## Reproduce outstanding issues

- Full-Chrome renderer crashes on second document load in this
  disk-full container (headless-shell driver unaffected); the dw2 spec
  uses a fresh page for its reload proof. On a healthy host, plain
  `page.reload()` should be restored.
- `pnpm -r run test` PG skips: run with a local PostgreSQL and
  `REQUIRE_PG=1` to close the restart check.
- Blender study: install Blender on a host with disk, render the same
  district from the anchor table in `castleSceneLayout.ts`, swap as
  backdrop, recapture at 390x844/1440x900, compare against
  `2026-12-30_castle-study-cleaned_1440x900.png` and
  `2026-12-30_castle_1440x900_after.png`.
