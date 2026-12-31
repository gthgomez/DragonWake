# DW23 run manifest

- Starting head (verified live): PR #25 OPEN @ f88f67cc0b2da7cdc33b9f049d51be05eb5d70a3, base dw21-ember-p0-p6
- Branch: dw22-highmarch-painted (existing PR head; fast-forward pushes only)
- Evaluator: SYNTHETIC_AGENT; blind playtest isolated (subagent, UI-only)
- Viewports: 390x844 primary; dw21 suite covers 360x800, 915x412, 1024x768; 1440x900 via ages/dw22 specs
- Device: emulation only (no physical S25 available) — labeled
- Attacks/marches/grants: ACCELERATED local setup (DEV_FAST_TIME=1 disposable server), labeled in specs
- Tools audit: Blender absent (install needs ~1.1GB vs 1.2GB free); AGES zip 42MB not streamable via MCP base64, no local Drive token. P2 tool requirement INCOMPLETE.
- Perf (shipped build, this host): 7.06MB transferred to Castle scene, 60fps rAF; JS 421.8kB (DW22: 408.2kB, 6.52MB)
- Evidence: castle-civilians-390.png, shipped-390.png, journey-end-*.png, journey webm, ASSET_MANIFEST.csv (updated), blender-source/ (editable .blend + make.py from DW-Blender.zip)
- Logs: /tmp/opencode/dw23/logs/ (server, web, full e2e)
- Full suite in-suite: 35 passed / 1 skipped / 2 did-not-run / 2 failed (alpha-r1 strict-mode locator — scoped + rerun green; north-star renderer crash — rerun green). Log: /tmp/opencode/dw23/logs/e2e-full.log
- Camera experiment: 140% portrait zoom FAILED dw21 plot-2 taps; reverted to proven 150% (recorded in castle.css comment)
