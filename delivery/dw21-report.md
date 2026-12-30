# DragonWake 2.1 — "A kingdom worth coming home to" (local branch dw21-ember-p0-p6)

Mission: Drive `DragonWake-2.1-Muse-XHigh.txt` (read in full via Drive MCP).
Baseline: PR #23 `dw2-ember-p0-p5` @ dab5291 (verified OPEN, head unchanged
at start; local branch `dw21-ember-p0-p6` from that commit;
nothing pushed/published, per mission authorization).
Run manifest: `delivery/evidence/20261230-dw21/MANIFEST.md`.
Evaluator class: SYNTHETIC_AGENT only. No human playtester, no physical
devices, no PostgreSQL on this host (disk 95% full) — labeled below.

Overall: **PARTIAL** — P2, P3 (core chain), P4 are implemented and
demonstrated; P1's integrated art is improved in place but the
painted/Blender/hybrid district comparison is still open (Blender not
run: apt needs ~863 MB on a 95%-full shared disk); P5 is implemented at
payload+render level with server tests, not re-proven in a two-session
browser run this session; PG restart + physical devices unverified.

## P0 — What a player actually sees — DONE (synthetic)

Reproduced the reviewed build first: fresh guest at 390×844 had the
settlement starting at **y=1138** (brief said ~1034), desktop y=648 —
nav, duplicated notices and the objective card stacked above the city.
After P2: phone scene top ~340 with Forge-Heart, Homes, Watch, resources
and the next-action objective all in the first screen at scrollY=0
(asserted in `dw21-p0-p6.spec.ts`). Before/after captures (same fresh
state/viewports, distinct hashes) in the run manifest.

## P1 — Illustrated world, editable — PARTIAL (integrated art improved; comparison open)

Kept the editable layered-SVG terrain (truthful: no baked UI/state) and
enriched it in place: cobble streets now run dock → lower town → Homes →
Forge-Heart through the actual anchor coords; forge terrace gained ember
glow + smoke; background cottages are timber/stone with lit windows and
chimneys; the Watch tower is darker against the pale ridge with a
stick-nest perch, banner and lantern, and slot 7's ground contact moved
to the tower base (was mid-tower); foundations are stone-ringed packed
earth instead of flat plates; a working dock sits inside the portrait
window. Honest limitation: still flat vector work — richer than DW2.0's
plateau, not a painting. **Blender/painted/hybrid district comparison:
OPEN** — exact next step on a host with disk: render the
Homes/Forge-Heart/Watch district from `castleSceneLayout.ts` anchors,
swap in as backdrop variant, recapture 390×844 + 1440×900, compare
against `screenshots/after-fresh-*` in the manifest.

## P2 — Kingdom first, taps true — DONE (synthetic, 4 viewports)

- Chrome: single-row scrollable tabs (44px kept), toasts are a fixed
  bottom-corner overlay with pinned readable ink (pointer-events none —
  cannot push the world or steal scene taps), status banner deduped
  against identical toasts, objective is a compact strip, phone HUD
  drops brand/duplicate icon controls so all five resources fit.
- Camera: portrait stage is taller (1672/1350) with a 1.5× scene zoom
  into the inhabited district; slots 1/2 anchors spread to match other
  pairs. Desktop/landscape unchanged.
- Proof (`dw21-p0-p6.spec.ts`): viewport asserted at tap time; centres
  AND ±16px horizontal offsets select their own plot for all 12 plots
  at 390×844, 360×800, 915×412, 1024×768 fresh, plus populated
  (Homes/Barracks/Watch) at 390×844. DW2.0's 19/48 offset failures do
  not reproduce. Remaining ambiguity: diagonal (±16,±16) taps were not
  asserted; nearest-centre remains the selector, with the Structures
  select as the named alternative.

## P3 — One real discovery connects the world — DONE core (accelerated proof)

Audit found three loosely-coupled systems and several leaks; fixed the
browser-verifiable ones:
- Fresh guest: `/dragon/clues` no longer lists all four clue types
  after one grant (generic-counter filter bug); Knowledge Watch banner
  now says "No sign, yet" until evidence is earned (was asserting a
  find for everyone); copy no longer claims scouting alone brings a sign.
- Victory dispatch (War) renders the server-sent `clueDrop` with the
  camp coords it was taken at — evidence in the report, not just data.
- Bestiary entries carry `lastSeen` provenance (camp tile + report id)
  derived server-side from the player's victory reports — same
  camp→entry mapping as the grant path, survives reload without schema
  change — with a "Show on Realm" jump (shared App locator) to that
  exact tile (two nearby camps stay distinguishable by tile/report).
- Proof (accelerated, labeled): fresh guest clues [] → API-dispatched
  camp victory → clueDrop in War → lastSeen in Bestiary → Realm tile
  selected → reload persists. Unassisted UI journey remains
  `closed-mockup-v1.spec.ts` (see P6).
- Not done: scout-landing itself granting a sign (product decision —
  server change; copy now tells the truth either way); stale-intel
  parity on War cards (Realm already ages camps; wilds partial).

## P4 — Scar advice + homecoming — DONE (unit + server parity; staging pre-existing)

Confirmed live bug: KnowledgeView's preview added reserve
`man_at_arms` to melee mass though the muster never sends them
(10 levy/10 bowmen + 20 reserves flipped the warning, submitted force
identical). Fix: `lib/scar.ts` builds ONE composition used by both the
preview and the Face button; warning derives from the sent company
only (empty force now warns too). Tests: reserves-invariance,
threshold flip on a sent unit (10v10 covered → 10v30 exposed), scout
cap; server parity pin (`living.test.ts`) proves the same numbers
survive/routed-by-beat-1 only when actually sent. Staged beats, skip,
reduced-motion and the roost dragon states were DW2.0 work retained;
pose selection remains unit-pinned (`roostPresence.test.ts`).

## P5 — Ford/Brinehold consequence — IMPLEMENTED (payload+render; browser two-session not re-run)

- Map crossings payload now carries `stationed` (owner's Fen Wyrm at
  the ford); Realm crossing detail states blockade on/off and the
  home-waters exposure on recall — previously only the Castle panel knew.
- City scout intel now surfaces the server's nested dragon summary in
  the browser (was dropped by `formatIntel`): rivals/allies scouting a
  pacted Brinehold read "away at the crossing" / "in home waters";
  same fix un-hides Home-Guard degraded intel. Owner-only crossing
  visibility and free/exclusive station+recall remain server-tested
  (`living.test.ts` incl. stranger-sees-nothing).
- Not re-proven this session: live two-browser owner/rival sessions
  (server payload + formatter unit are proven; the browser path is the
  same formatter War/Alliance already render).

## P6 — Proof — see counts below

- Unit: combat 20/20; server 231 passed + 5 PG-skipped (was 230+5;
  +1 new parity pin); web 61/61 (was 56; +4 scar, +1 intel).
- Typecheck: all packages. Production build: web+server pass.
- Browser: `dw21-p0-p6.spec.ts` 5/5 (above). Full existing Playwright
  suite first run: 17 passed / 4 failed / 1 skipped. All four failures
  were DW2.1-intentional changes, since fixed and re-run green:
  three specs probed the old always-claiming Watch heading (probes now
  accept either state heading), and north-star's dragon-roost test hit
  the host's documented full-Chrome renderer crash in-sequence —
  passes standalone (2m). The F3 notice-rail test was updated to the
  DW2.1 overlay contract (fixed, pointer-transparent, tap-through
  asserted) and passes; every other spec (ages, alpha-r1 journey,
  alpha-r2, audit-remediation 10/10, campaign, closed-mockup,
  dw2-p0-p5, r3-*, sprite-preview) passes.
- PG restart: NOT verified (no local PG; the 5 skips are the honest
  PG-gated tests, as on any PG-less checkout). Physical ROG-14/S25:
  NOT available — emulation only. Human playtest: none.

## What changed after playing
1. Toasts moved from top overlay to bottom corner — arrival toasts were
   white-outing the objective strip they precede.
2. Portrait zoom went 1.3× → taller stage + 1.5× after ±16px on plot 1
   still lost to plot 3 at 1.3× (26px centres).
3. Foundations went too dark (black craters) in the first art pass;
   settled on stone-rimmed packed earth.

## Reproduce / next steps
- Play: `pnpm dev` → http://localhost:5173 (DEV_FAST_TIME=1 in
  `.env.example`; server alone :3001/health). Phone opening is the
  390×844 Castle view.
- Blender district comparison (P1 open item) — see P1 above.
- PG: `docker compose up -d db` + `REQUIRE_PG=1 pnpm --filter
  @dragonwake/server test` on a host with disk.
- Two-session rival-ford browser proof (P5) and a human blind playtest
  (Lab protocol) remain the honest open gates.
