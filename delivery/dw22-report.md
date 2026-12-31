# DragonWake 2.2 — High March painted world (local branch dw22-highmarch-painted)

Mission: DW22 brief (Drive DW-Muse.zip kit, SHA-256 verified `ade2d1e8…951b5f`).
Baseline: PR #24 `dw21-ember-p0-p6` @ `f729e221` (OPEN, stacked on #23; verified live).
Run manifest + evidence: `delivery/evidence/20261231-dw22-highmarch/` (gallery.html).
Evaluator class: SYNTHETIC_AGENT. Blind playtest: isolated subagent, UI-only, phone — its
verdict on the *unmodified* game: objective banner carried it to a build in 3 taps, but
the settlement read static, completion showed no visible change, and no townsfolk moved.
That is the gap this slice closes.

## Playable result

Open Castle on a phone and the painted mountain harbor is the game: alpine capital
(and tidal Brinehold by city kind) via `SceneTerrain`, 13 buildings × 3 painted tiers
resolved from authoritative level through `castleBuildingArt` (rivetworks included —
the legacy atlas never shipped it), painted foundations on empty plots, scaffold art +
progress while building, and level pips on the world. The kingdom lives at rest:
walkers and a cart work the streets between the plot anchors, chimney smoke drifts from
the terrain hamlets, dock/bridge lanterns flicker, a sailboat works the harbor —
all pointer-transparent, reduced-motion aware. The named dragon sits feet-and-shadow
on the Watch nest (same individual/pose family in scene, roost card, study and
reports; injured pose when wounded), breathes with a rigid bob, and flies the authored
flight pose out/in on Home Guard transitions — nothing renders while away.

**Biggest remaining visual mismatch:** on the portrait phone camera the grown
wyrmling's head touches the top scene edge, and the harbor is only partly in the
portrait window (the proven 1.5× DW2.1 camera was kept because narrowing it measurably
broke western-plot taps; slot 7 was nudged left instead). Bronze/gold tiers are
unit/file-verified but were not reached in a browser session without altering
progression.

## Surfaces wired (see ASSET_MANIFEST.csv, 129 files: 118 wired, 11 held)
HUD resource/food icons; muster-unit and battle-loss thumbnails; commander portraits;
clue icons in Knowledge + War dispatch; field art per revealed tile kind (fog rules
untouched — unknown tiles get no art); Fen Wyrm coil/guard/alert/swim by pact/crossing
state; village cart/sailboat ambient. Held honestly: 3 Blender model exports (painted
kept — nest legible on the model, palette clashes), 6 village set-pieces the terrain
already depicts, scroll/hammer icons with no truthful consumer.

## Verification (all on disposable local server unless noted)
- Typecheck all packages; unit web 73/73, server 231 + 5 PG-skips (no PG on this host).
- Full Playwright suite: 35 passed / 1 skipped / 2 failed in-suite; both failures
  rerun standalone green (AGES pins updated to promoted poses — that spec also
  exercises the wounded card; dw21 landscape taps — in-suite flake under parallel load).
- New `dw22-highmarch.spec.ts` 3/3: painted runtime loads, ordinary-UI upgrade shows
  scaffold → completes → survives reload, blocked-input negative control fails the
  selection assertion then passes when restored.
- Shipped `vite preview` build captured (terrain/buildings from /art/highmarch/);
  rollback build `VITE_HIGHMARCH_ART=0` captured serving legacy atlas + SVG terrain.
- Play-found bugs fixed: hooks-after-conditional-return crash on dragon departure;
  wyrmling cropped at scene top (scale 0.72); wounded flight-pose leak in resolver.
- Video: phone journey webm in the review folder (UI entry → ambient → build → Realm).
- Not verified: physical S25 (emulation only), PG restart, bronze/gold in-browser,
  wounded scene pose (card verified), fen pact visuals beyond resolver units.

## Reproduce
```
pnpm install
pnpm dev            # server :3001 (DEV_FAST_TIME=1 per .env.example) + web :5173
# rollback check: VITE_HIGHMARCH_ART=0 pnpm --filter @dragonwake/web build && vite preview
pnpm --filter @dragonwake/web exec playwright test e2e/dw22-highmarch.spec.ts
```
Stage reached: **candidate promoted to default runtime** with build-time rollback
(env flag + legacy files retained) per the kit README's promotion notes; no preview.js,
no screenshot backgrounds, no capture-only routes in the delivered runtime.
