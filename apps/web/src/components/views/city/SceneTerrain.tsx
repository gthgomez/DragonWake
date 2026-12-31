/**
 * Settlement backdrop — original layered SVG scene (DW2.0 P1).
 *
 * This replaces the painted environment plate, which baked a second user
 * interface (logo, fake resource totals, command dock, objective card),
 * occupied buildings on every plot, a baked dragon, and a blurred patch
 * where the roost had been emptied. None of that belongs in a playable
 * backdrop: the plate could not tell the truth about game state.
 *
 * The scene is built from editable layers in this one file — sky and sun,
 * far mountains, the fjord and harbor, the high citadel, winding streets,
 * muted background rooftops (kept clear of the twelve interactive anchors),
 * the Watch rise with a deliberately EMPTY perch, and foreground wall and
 * pines. Interactive structure sprites, foundations, inhabitants (the
 * living dragon, when home) and all controls are live DOM above this art.
 *
 * The `brinehold` variant re-skins the same composition as a wetland:
 * channels cut the ground, pilings and a ferry line the water, reeds and
 * extra mist replace the alpine foreground details.
 */
import { memo, useState } from "react";
import { highMarchEnabled, terrainArtSrc } from "../../../lib/highMarchArt";
import { SceneAmbient } from "./SceneAmbient";

type SceneTerrainProps = {
  /** Kept for call-site compatibility; the perch is always drawn empty. */
  emptyRoost?: boolean;
  variant?: "capital" | "brinehold";
};

function House({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  // DW2.1 P1: timber-and-stone cottage — stone footing, warm plaster,
  // two-tone roof, smoking chimney, lit windows. Still background dressing
  // (kept clear of the twelve anchors), but it must read as an inhabited
  // home at phone size, not a brown box.
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={0.85}>
      <ellipse cx={0} cy={5} rx={34} ry={7} fill="rgba(20,16,10,0.45)" />
      <rect x={-24} y={-4} width={48} height={8} fill="#5c554b" />
      <rect x={-22} y={-20} width={44} height={18} fill="#8a7358" />
      <rect x={-22} y={-20} width={44} height={6} fill="#77644c" />
      <path d="M-4 -20 v18 M10 -20 v18" stroke="#4c3f2e" strokeWidth="2.5" />
      <path d="M-30 -18 L0 -40 L30 -18 Z" fill="#4a3b2c" />
      <path d="M0 -40 L30 -18 L14 -18 Z" fill="#5b4936" />
      <rect x={-9} y={-14} width={9} height={14} rx={1} fill="#2b2015" />
      <rect x={12} y={-32} width={6} height={14} fill="#6b5a48" />
      <path d="M15 -34 q4 -8 10 -7 q-3 4 -1 8" stroke="#cfc8b8" strokeWidth="3" fill="none" opacity={0.6} strokeLinecap="round" />
      <rect x={-19} y={-15} width={8} height={9} fill="#ffc978" opacity={0.95} />
      <path d="M-15 -15 v9 M-19 -10.5 h8" stroke="#5a4630" strokeWidth="1.4" />
      <rect x={5} y={-15} width={8} height={9} fill="#e8b96a" opacity={0.8} />
    </g>
  );
}

function Pine({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#1c241b">
      <path d="M0 -120 L26 -52 L12 -52 L34 -6 L-34 -6 L-12 -52 L-26 -52 Z" />
      <rect x={-4} y={-8} width={8} height={14} fill="#2c2117" />
    </g>
  );
}

const LegacySceneTerrain = memo(function LegacySceneTerrain({ variant = "capital" }: SceneTerrainProps) {
  const wetland = variant === "brinehold";
  return (
    <div className="castle-terrain-container" aria-hidden="true">
      <svg
        className="castle-terrain-plate"
        viewBox="0 0 1672 941"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <linearGradient id="dw-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#31405a" />
            <stop offset="42%" stopColor="#6d6f66" />
            <stop offset="72%" stopColor="#a68d64" />
            <stop offset="100%" stopColor="#8a7350" />
          </linearGradient>
          <radialGradient id="dw-sun" cx="41%" cy="15%" r="55%">
            <stop offset="0%" stopColor="rgba(255,232,170,0.55)" />
            <stop offset="35%" stopColor="rgba(255,210,130,0.18)" />
            <stop offset="100%" stopColor="rgba(255,210,130,0)" />
          </radialGradient>
          <linearGradient id="dw-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7e8ea8" />
            <stop offset="100%" stopColor="#54627a" />
          </linearGradient>
          <linearGradient id="dw-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5c6a5e" />
            <stop offset="100%" stopColor="#3e4c40" />
          </linearGradient>
          <linearGradient id="dw-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3d6a72" />
            <stop offset="100%" stopColor="#1e3f49" />
          </linearGradient>
          <linearGradient id="dw-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#77644a" />
            <stop offset="55%" stopColor="#5c4d38" />
            <stop offset="100%" stopColor="#3b3325" />
          </linearGradient>
          <linearGradient id="dw-rock" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6d675c" />
            <stop offset="100%" stopColor="#45423b" />
          </linearGradient>
          <linearGradient id="dw-stone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8b8d90" />
            <stop offset="100%" stopColor="#5b5e60" />
          </linearGradient>
          <radialGradient id="dw-vig" cx="50%" cy="46%" r="78%">
            <stop offset="62%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.4)" />
          </radialGradient>
          <linearGradient id="dw-haze" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(214,190,150,0)" />
            <stop offset="100%" stopColor="rgba(214,190,150,0.14)" />
          </linearGradient>
        </defs>

        {/* ── Sky, sun ── */}
        <rect width="1672" height="941" fill="url(#dw-sky)" />
        <rect width="1672" height="941" fill="url(#dw-sun)" />

        {/* ── Clouds ── */}
        <g fill="#e9e4d4" opacity={0.13}>
          <ellipse cx={280} cy={95} rx={210} ry={26} />
          <ellipse cx={340} cy={78} rx={120} ry={20} />
          <ellipse cx={1250} cy={85} rx={260} ry={30} />
          <ellipse cx={1330} cy={66} rx={140} ry={20} />
          <ellipse cx={880} cy={60} rx={170} ry={20} />
        </g>

        {/* ── Far mountains: faceted slopes, snow only at the true peaks ── */}
        <path
          d="M0 330 L170 165 L290 245 L430 118 L525 205 L645 98 L765 215 L905 145 L1030 265 L1190 185 L1345 305 L1510 215 L1672 330 L1672 560 L0 560 Z"
          fill="url(#dw-far)" opacity={0.85}
        />
        <g fill="#46536a" opacity={0.55}>
          <path d="M170 165 L290 245 L230 300 Z" />
          <path d="M430 118 L525 205 L470 270 Z" />
          <path d="M645 98 L765 215 L700 290 Z" />
          <path d="M905 145 L1030 265 L960 330 Z" />
          <path d="M1190 185 L1345 305 L1270 370 Z" />
          <path d="M1510 215 L1672 330 L1590 400 Z" />
        </g>
        <g fill="#eef1f5" opacity={0.95}>
          <path d="M645 98 L668 128 L652 120 L640 134 L622 118 Z" />
          <path d="M430 118 L450 142 L436 136 L426 148 L412 134 Z" />
        </g>

        {/* ── Mid forested ridge ── */}
        <path
          d="M0 470 L210 340 L410 425 L620 330 L845 445 L1060 355 L1270 470 L1460 385 L1672 480 L1672 941 L0 941 Z"
          fill="url(#dw-mid)" opacity={0.92}
        />
        {/* Pine speckle along the ridge line */}
        <g fill="#2e3d2f" opacity={0.8}>
          {Array.from({ length: 26 }, (_, i) => {
            const x = 30 + i * 64 + (i % 4) * 9;
            const y = 452 - Math.abs(Math.sin(i * 1.35)) * 95;
            const s = 0.55 + (i % 3) * 0.22;
            return <path key={i} d={`M${x} ${y - 34 * s} L${x + 11 * s} ${y} L${x - 11 * s} ${y} Z`} />;
          })}
        </g>

        {/* ── Fjord (right) ── */}
        <path d="M1175 470 L1672 415 L1672 941 L1295 941 C1245 770 1210 605 1175 470 Z" fill="url(#dw-water)" />
        <g stroke="#9fc4c9" strokeWidth="3" opacity={0.35} fill="none">
          <path d="M1330 560 q60 -12 120 0" />
          <path d="M1400 650 q70 -14 140 0" />
          <path d="M1310 760 q80 -16 160 0" />
          <path d="M1440 850 q70 -14 140 0" />
        </g>

        {/* ── Citadel hill + high keep (distant landmark backdrop) ── */}
        <path
          d="M318 492 L392 358 L478 272 L600 232 L742 248 L838 332 L888 438 L862 528 L742 582 L500 598 L388 572 Z"
          fill="url(#dw-rock)"
        />
        <g fill="#4c4840" opacity={0.55}>
          <path d="M478 272 L600 232 L560 360 L470 420 Z" />
          <path d="M742 248 L838 332 L790 450 L690 380 Z" />
          <path d="M388 572 L500 598 L470 470 L392 358 Z" />
        </g>
        <g stroke="#37342e" strokeWidth="4" opacity={0.55} fill="none">
          <path d="M450 380 L520 460 L505 540" />
          <path d="M720 330 L760 430 L730 520" />
          <path d="M600 400 L660 480" />
        </g>
        {/* Terrace the Forge-Heart sprite stands on (slot 0 anchor 570,380×941 scale) */}
        <path d="M452 378 L692 378 L716 398 L428 398 Z" fill="#57503f" />
        <path d="M466 374 L678 374 L692 378 L452 378 Z" fill="#6d6350" />
        <path d="M520 398 L624 398 L632 410 L512 410 Z" fill="#4c4638" />
        <path d="M612 396 q60 40 66 96" stroke="#8a7a5c" strokeWidth="10" fill="none" opacity={0.8} strokeLinecap="round" />
        {/* Distant high-citadel skyline on the hilltop — kept small and back
            so it never collides with the Forge-Heart sprite on the terrace. */}
        <g opacity={0.75}>
          <path d="M448 272 L452 196 L466 196 L470 272 Z" fill="#7d8187" />
          <path d="M452 196 L459 162 L466 196 Z" fill="#4a4d52" />
          <path d="M486 262 L492 178 L508 178 L512 262 Z" fill="#84888d" />
          <path d="M492 178 L500 140 L508 178 Z" fill="#4a4d52" />
          <rect x="470" y="232" width="34" height="40" fill="#7d8187" />
          <rect x="496" y="206" width="5" height="8" fill="#ffcf7d" opacity={0.8} />
          <rect x="458" y="220" width="5" height="8" fill="#ffcf7d" opacity={0.7} />
        </g>

        {/* Waterfall off the citadel hill */}
        <g stroke="#eef4f2" fill="none" opacity={0.55}>
          <path d="M308 345 q16 95 8 185" strokeWidth="11" />
          <path d="M330 350 q14 85 8 165" strokeWidth="6" opacity={0.7} />
        </g>

        {/* ── Town ground, winding road, streets ── */}
        <path
          d="M0 565 C300 505 700 525 1050 565 C1350 600 1550 700 1672 765 L1672 941 L0 941 Z"
          fill="url(#dw-ground)"
        />
        <g fill="none" strokeLinecap="round">
          <path d="M1545 850 C1260 730 1085 705 925 665 C765 625 705 565 645 485 C615 445 595 422 578 400" stroke="#a68d64" strokeWidth="30" opacity={0.9} />
          <path d="M1545 850 C1260 730 1085 705 925 665 C765 625 705 565 645 485 C615 445 595 422 578 400" stroke="#c9b183" strokeWidth="3" strokeDasharray="16 20" opacity={0.5} />
          <path d="M640 485 C485 525 365 605 300 705" stroke="#9a8663" strokeWidth="17" opacity={0.75} />
          <path d="M925 665 C900 720 880 760 885 820" stroke="#9a8663" strokeWidth="14" opacity={0.6} />
          <path d="M120 620 C320 585 520 600 700 575" stroke="#8f7a58" strokeWidth="12" opacity={0.45} />
          <path d="M250 800 C450 760 650 780 820 815" stroke="#8f7a58" strokeWidth="12" opacity={0.4} />
        </g>

        {/* DW2.1 P1 — inhabited streets through the plot district. These
            cobble lanes pass under the live anchors (castleSceneLayout.ts
            slot coords × 1672×941) so foundations and sprites sit ON a
            route — waterfront/dock → lower town → Homes → Forge-Heart —
            instead of scattered on flat dirt. Drawn wide+soft under, then
            a narrower worn centre line. */}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M147 541 L264 463 L289 600 L420 693 L570 690 L480 580 L570 380" stroke="#8d7c5e" strokeWidth="19" opacity={0.38} />
          <path d="M264 463 L369 510 L482 580 L570 690 L781 620 L880 740 L1060 700 L1250 780" stroke="#8d7c5e" strokeWidth="17" opacity={0.32} />
          <path d="M570 380 L632 488 L96 520" stroke="#8d7c5e" strokeWidth="13" opacity={0.28} />
          <path d="M147 541 L264 463 L289 600 L420 693 L570 690 L480 580 L570 380" stroke="#a89472" strokeWidth="7" opacity={0.5} strokeDasharray="10 7" />
          <path d="M264 463 L369 510 L482 580 L570 690 L781 620 L880 740 L1060 700 L1250 780" stroke="#a89472" strokeWidth="6" opacity={0.45} strokeDasharray="10 7" />
        </g>

        {/* Forge-Heart warmth: ember glow + chimney smoke at the terrace
            edge (slot 0 stands at 570,380 — glow sits beside, not under). */}
        <g>
          <ellipse cx={688} cy={392} rx={95} ry={34} fill="#ff9a3c" opacity={0.16} />
          <ellipse cx={688} cy={392} rx={48} ry={18} fill="#ffb45e" opacity={0.22} />
          <path d="M700 360 q10 -26 26 -30 q-8 12 -4 24 q-10 10 -22 6 Z" fill="#d8d2c4" opacity={0.5} />
          <path d="M716 332 q14 -16 30 -14 q-10 10 -10 20 q-12 6 -20 -6 Z" fill="#d8d2c4" opacity={0.35} />
        </g>

        {/* Working dock inside the portrait window: pilings, a moored
            barge and crates where the street from the lower town lands. */}
        <g>
          <path d="M1180 762 L1330 752 L1318 776 L1172 788 Z" fill="#4a3826" />
          <path d="M1180 762 L1330 752 L1326 760 L1176 772 Z" fill="#6b5638" />
          <rect x={1212} y={736} width={9} height={26} fill="#3d2f22" />
          <rect x={1288} y={730} width={9} height={26} fill="#3d2f22" />
          <path d="M1204 786 l10 16 M1306 780 l10 16" stroke="#3d2f22" strokeWidth="6" strokeLinecap="round" />
          <rect x={1240} y={742} width={16} height={14} fill="#7a6242" />
          <rect x={1258} y={744} width={13} height={12} fill="#8a6f4c" />
          <circle cx={1276} cy={750} r={4} fill="#ffb45e" />
          <path d="M1150 800 q60 -10 120 0" stroke="#9fc4c9" strokeWidth="3" fill="none" opacity={0.4} />
        </g>

        {/* Ground texture: worked fields, grass patches, cobble speckle */}
        <g opacity={0.28}>
          <rect x={120} y={730} width={170} height={95} rx={8} fill="#7a6a35" transform="rotate(-4 205 777)" />
          <rect x={120} y={730} width={170} height={95} rx={8} fill="none" stroke="#5c5128" strokeWidth="3" transform="rotate(-4 205 777)" />
          <g stroke="#5c5128" strokeWidth="3">
            <path d="M150 740 L235 815 M185 735 L265 808 M120 765 L205 820" transform="rotate(-4 205 777)" />
          </g>
          <rect x={980} y={790} width={150} height={80} rx={8} fill="#6d6134" transform="rotate(3 1055 830)" />
          <ellipse cx={430} cy={840} rx={130} ry={34} fill="#42502f" />
          <ellipse cx={760} cy={760} rx={110} ry={28} fill="#42502f" />
          <ellipse cx={1400} cy={830} rx={120} ry={30} fill="#3d4c2e" />
          <ellipse cx={240} cy={590} rx={120} ry={26} fill="#4c5a36" />
        </g>
        <g fill="#2f2a20" opacity={0.35}>
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={60 + ((i * 173) % 1550)} cy={600 + ((i * 97) % 300)} r={3 + (i % 4)} />
          ))}
        </g>

        {/* Muted background rooftops — kept clear of the 12 plot anchors */}
        <House x={135} y={372} s={1.15} />
        <House x={262} y={408} s={0.95} flip />
        <House x={748} y={368} s={1.1} />
        <House x={868} y={432} s={0.9} flip />
        <House x={962} y={512} s={1.05} />
        <House x={92} y={492} s={0.85} flip />
        <House x={196} y={652} s={1.0} />
        <House x={318} y={762} s={1.25} flip />
        <House x={712} y={838} s={1.2} />
        <House x={1025} y={748} s={1.1} flip />
        <House x={1248} y={652} s={1.05} />
        <House x={1120} y={780} s={0.9} flip />
        {/* DW2.1 P1: the inhabited Homes row along the lower-town street,
            left of the interactive plots so live cottages overlay cleanly. */}
        <House x={205} y={588} s={1.2} />
        <House x={352} y={652} s={1.0} flip />
        <House x={88} y={690} s={1.3} />

        {/* ── Watch rise: rock, tower, and the deliberately empty perch ── */}
        <path
          d="M952 578 L992 452 L1062 372 L1150 344 L1248 378 L1300 468 L1284 572 L1204 650 L1048 662 L972 634 Z"
          fill="url(#dw-rock)"
        />
        <g fill="#3f3d37" opacity={0.5}>
          <path d="M1062 372 L1150 344 L1170 470 L1080 520 Z" />
          <path d="M972 634 L1048 662 L1090 540 L1000 470 Z" />
        </g>
        <g stroke="#34312b" strokeWidth="4" opacity={0.55} fill="none">
          <path d="M1010 470 q30 60 20 130" />
          <path d="M1210 430 q30 70 10 140" />
          <path d="M1080 560 q50 30 110 25" />
        </g>
        <g>
          {/* DW2.1 P1: darker stone so the tower reads as a silhouette
              against the pale far ridge/sky behind it (the old mid-grey
              stone blended into the mountains and the perch read as a
              floating disc). */}
          <path d="M1022 482 L1036 296 L1148 296 L1162 482 Z" fill="#565a60" stroke="#33363b" strokeWidth="3" />
          <path d="M1092 296 L1104 482 L1162 482 L1148 296 Z" fill="#43464c" opacity={0.75} />
          <path d="M1046 310 L1138 310 L1142 330 L1042 330 Z" fill="#3a3d42" opacity={0.8} />
          <g fill="#33363b">
            <rect x="1034" y="282" width="15" height="18" />
            <rect x="1059" y="282" width="15" height="18" />
            <rect x="1084" y="282" width="15" height="18" />
            <rect x="1109" y="282" width="15" height="18" />
            <rect x="1134" y="282" width="15" height="18" />
          </g>
          <path d="M1078 482 q14 -26 28 0 l0 34 -28 0 Z" fill="#241a12" />
          <rect x="1086" y="340" width="8" height="14" fill="#ffcf7d" opacity={0.95} />
          <rect x="1050" y="392" width="30" height="52" fill="#25382f" opacity={0.95} />
          <path d="M1056 400 q9 7 18 0 l0 30 q-9 6 -18 0 Z" fill="#c9a227" opacity={0.8} />
          {/* Watch banner catching the light — the silhouette's marker */}
          <path d="M1092 296 L1092 252" stroke="#2c2117" strokeWidth="4" />
          <path d="M1092 252 L1124 258 L1092 268 Z" fill="#7a3b2e" opacity={0.9} />
        </g>
        {/* Empty perch: a real, empty nest platform bolted to the tower top —
            no dragon, no blur patch. Dragon homecoming sits at y≈300/941. */}
        <g>
          <path d="M1032 300 L1152 300" stroke="#33291c" strokeWidth="11" strokeLinecap="round" />
          <path d="M1046 308 L1028 336 M1092 310 L1092 340 M1138 308 L1156 336" stroke="#33291c" strokeWidth="8" strokeLinecap="round" />
          <ellipse cx="1092" cy="293" rx="70" ry="13" fill="#42351f" />
          <ellipse cx="1092" cy="288" rx="58" ry="10" fill="#5f4e35" />
          <ellipse cx="1092" cy="286" rx="40" ry="7" fill="#6e5a3f" />
          <g stroke="#2b2114" strokeWidth="4" strokeLinecap="round">
            <path d="M1044 291 l22 -6 M1068 296 l20 -7 M1100 296 l22 -6 M1128 292 l18 -4 M1058 283 l18 -3 M1112 283 l18 -3" />
          </g>
          <path d="M1036 276 q56 -20 112 0" stroke="#8a744e" strokeWidth="6" fill="none" opacity={0.9} />
          <circle cx="1092" cy="330" r="5" fill="#ffb45e" opacity={0.9} />
        </g>

        {/* Bridge to the harbor + ships + right waterfall */}
        <g>
          <path d="M1295 618 L1672 700 L1672 742 L1310 672 Z" fill="#5f5c55" />
          <path d="M1295 618 L1672 700 L1672 714 L1300 640 Z" fill="#7a766c" />
          <g fill="#1e3f49">
            <path d="M1362 668 a34 30 0 0 1 68 0 Z" />
            <path d="M1458 690 a34 30 0 0 1 68 0 Z" />
            <path d="M1554 712 a34 30 0 0 1 68 0 Z" />
          </g>
        </g>
        <g opacity={0.85}>
          <path d="M1388 578 l64 0 -10 22 -44 0 Z" fill="#3a2c1e" />
          <path d="M1418 578 L1418 500 M1418 506 L1446 540 L1418 540 Z M1418 506 L1394 542 L1418 542 Z" stroke="#2c2117" strokeWidth="4" fill="#d8cfc0" />
          <path d="M1538 798 l56 0 -8 19 -40 0 Z" fill="#3a2c1e" />
          <path d="M1564 798 L1564 732 M1564 738 L1588 766 L1564 766 Z" stroke="#2c2117" strokeWidth="4" fill="#cfc4ae" />
        </g>
        <g stroke="#eef4f2" fill="none" opacity={0.5}>
          <path d="M1228 480 q12 120 4 240" strokeWidth="12" />
          <path d="M1246 490 q10 105 4 205" strokeWidth="6" opacity={0.7} />
        </g>

        {/* ── Wetland variant: channels, pilings, ferry, reeds ── */}
        {wetland && (
          <g>
            <rect width="1672" height="941" fill="#2e4a4a" opacity={0.16} />
            <g fill="none" strokeLinecap="round">
              <path d="M-10 648 C380 600 760 685 1180 645 C1360 628 1530 660 1682 700" stroke="#22302a" strokeWidth="58" opacity={0.9} />
              <path d="M-10 648 C380 600 760 685 1180 645 C1360 628 1530 660 1682 700" stroke="#31565e" strokeWidth="44" opacity={0.92} />
              <path d="M300 951 C420 785 680 725 980 800 C1120 835 1260 895 1390 951" stroke="#22302a" strokeWidth="52" opacity={0.9} />
              <path d="M300 951 C420 785 680 725 980 800 C1120 835 1260 895 1390 951" stroke="#31565e" strokeWidth="40" opacity={0.92} />
            </g>
            <g stroke="#9fc4c9" strokeWidth="3" opacity={0.4} fill="none">
              <path d="M180 640 q70 -12 140 0" />
              <path d="M620 672 q80 -14 160 0" />
              <path d="M480 800 q80 -14 160 0" />
            </g>
            {/* Pilings with crossbeams + lanterns along the near bank */}
            {Array.from({ length: 9 }, (_, i) => {
              const x = 150 + i * 150;
              const y = 668 + Math.sin(i * 1.7) * 10;
              return (
                <g key={i} opacity={0.95}>
                  <rect x={x} y={y - 30} width={8} height={44} rx={3} fill="#3d2f22" />
                  <rect x={x + 22} y={y - 26} width={8} height={40} rx={3} fill="#35281c" />
                  <path d={`M${x - 4} ${y - 18} L${x + 36} ${y - 14}`} stroke="#4a3826" strokeWidth="5" />
                  <circle cx={x + 17} cy={y - 8} r="4" fill="#ffb45e" />
                </g>
              );
            })}
            {/* Ferry barge */}
            <g>
              <path d="M1120 712 L1248 712 L1232 742 L1136 742 Z" fill="#4a3826" />
              <rect x="1132" y="688" width="7" height="28" fill="#3d2f22" />
              <rect x="1226" y="688" width="7" height="28" fill="#3d2f22" />
              <path d="M1126 690 L1240 690 L1228 672 L1138 672 Z" fill="#6b5638" />
              <circle cx="1184" cy="700" r="5" fill="#ffb45e" />
            </g>
            {/* Reeds */}
            <g stroke="#2c4632" strokeWidth="4" strokeLinecap="round">
              {Array.from({ length: 14 }, (_, i) => {
                const x = 90 + i * 118 + (i % 3) * 14;
                const y = 700 + (i % 4) * 52;
                return (
                  <g key={i}>
                    <path d={`M${x} ${y} q-4 -34 -12 -48 M${x + 8} ${y} q2 -36 8 -52 M${x + 16} ${y} q8 -30 18 -42`} fill="none" />
                    <rect x={x + 5} y={y - 58} width={6} height={16} rx={3} fill="#4a3826" stroke="none" />
                  </g>
                );
              })}
            </g>
          </g>
        )}

        {/* ── Foreground wall, corner pines ── */}
        <g>
          <path d="M0 888 L1672 866 L1672 941 L0 941 Z" fill="#221d15" opacity={0.92} />
          <g fill="#2c2619">
            {Array.from({ length: 18 }, (_, i) => (
              <rect key={i} x={120 + i * 82} y={862 - i * 0.8} width={26} height={16} />
            ))}
          </g>
          <path d="M40 941 L52 822 L96 822 L108 941 Z" fill="#2b2519" />
          <path d="M1564 941 L1576 806 L1624 806 L1636 941 Z" fill="#2b2519" />
        </g>
        <Pine x={70} y={900} s={1.5} />
        <Pine x={150} y={920} s={1.1} />
        <Pine x={1620} y={905} s={1.45} />
        <Pine x={1545} y={925} s={1.0} />

        {/* ── Atmosphere: mist bands, warm haze, vignette ── */}
        <g fill="#e8e2d2">
          <ellipse cx={520} cy={445} rx={520} ry={42} opacity={wetland ? 0.14 : 0.07} />
          <ellipse cx={1180} cy={665} rx={430} ry={52} opacity={wetland ? 0.16 : 0.08} />
          <ellipse cx={330} cy={775} rx={380} ry={44} opacity={wetland ? 0.15 : 0.06} />
        </g>
        <rect width="1672" height="941" fill="url(#dw-haze)" />
        <rect width="1672" height="941" fill="url(#dw-vig)" />
      </svg>
    </div>
  );
});

/**
 * DW22 High March terrain: the painted valley/harbor plates ship as pure
 * scenery (no baked controls, buildings or dragon — interactive plots,
 * inhabitants and HUD stay live DOM above). The layered SVG above remains
 * the instant rollback when the plate fails to load or the kit is
 * disabled at build time (VITE_HIGHMARCH_ART=0).
 */
export const SceneTerrain = memo(function SceneTerrain({
  emptyRoost,
  variant = "capital",
}: SceneTerrainProps) {
  const [failed, setFailed] = useState(false);
  if (!highMarchEnabled() || failed) {
    return <LegacySceneTerrain emptyRoost={emptyRoost} variant={variant} />;
  }
  return (
    <div className="castle-terrain-container" aria-hidden="true">
      <img
        className="castle-terrain-plate"
        src={terrainArtSrc(variant)}
        alt=""
        draggable={false}
        onError={() => setFailed(true)}
      />
      <SceneAmbient />
    </div>
  );
});
