/**
 * SceneAmbient — the kingdom living at rest (DW22).
 *
 * Decorative only: every layer is pointer-events:none and lives outside
 * hit testing. Walkers and a cart follow the street anchors the plots sit
 * on (dock → lower town → Homes → Forge-Heart, and the Watch lane), kept
 * off buildings by construction (paths pass anchor-to-anchor along the
 * lanes in the painted terrain). Chimney smoke drifts from the fixed
 * hamlets baked into the terrain scenery, lanterns flicker at the dock
 * and bridge, and a sailboat works the harbor. Reduced motion renders
 * the same figures held still; hidden tabs throttle CSS animations.
 */
import { useEffect, useState } from "react";
import { civilianArtSrc, villageArtSrc } from "../../../lib/highMarchArt";

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const fn = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, []);
  return reduced;
}

/**
 * A tiny cloaked walker with articulated legs (DW23 P2 fallback: leg swing
 * via CSS transform-origin at the hip, opposite phases — contact stride
 * instead of a rigid sliding bob). Drawn at ~18px in scene space.
 */
function Walker({ fill }: { fill: string }) {
  return (
    <g>
      <ellipse className="walker-shadow" cx={0} cy={14} rx={9} ry={3} fill="rgba(0,0,0,0.35)" />
      <path d="M0 -16 q7 4 6 14 l1 4 -2 12 q-3 -3 -4 -10 q-3 -9 5 -20Z" fill={fill} />
      <path className="walker-leg walker-leg-a" d="M-2 2 l-4 12 h5 l2 -9 Z" fill={fill} />
      <path className="walker-leg walker-leg-b" d="M3 2 l4 12 h-5 l-3 -9 Z" fill={fill} />
      <circle cx={1} cy={-17} r={4} fill="#c9a582" />
    </g>
  );
}

const FIELD_LOOP =
  "M180 600 L260 625 L330 600 L300 570 L210 565 Z";
/* DW23 P3: the fishing boat works the lake inside the proven portrait
   window (x .04–.71, y .02–.98) — the harbor inlet itself (x>.8) stays
   desktop/landscape scenery after the 140% camera test failed taps. */
const FISHING_LOOP =
  "M840 205 q110 -18 220 0 q-110 20 -220 0 M840 205 q110 18 220 0";

const STREET =
  "M1425 715 L1280 640 L1120 560 L940 585 L760 545 L640 470 L575 405 L500 540 L415 545 L330 520 L265 480";
const WATCH_LANE = "M640 470 L800 500 L950 495 L1045 480";
const HARBOR_LOOP =
  "M1310 585 q55 -14 105 0 q-50 16 -105 0 M1310 585 q55 14 105 0";

export function SceneAmbient() {
  const reduced = usePrefersReducedMotion();
  const cart = villageArtSrc("cart");
  const sail = villageArtSrc("sailboat");
  // DW23 P0/P3: visible civilian jobs from the kit's townsfolk sprites.
  const harvester = civilianArtSrc("harvester");
  const smith = civilianArtSrc("smith");
  const packMule = civilianArtSrc("pack_mule");
  const fishingBoat = civilianArtSrc("fishing_boat");
  return (
    <svg
      className="scene-ambient"
      viewBox="0 0 1672 941"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {/* Lantern glow at dock + bridge (flicker is CSS, transform/opacity only) */}
      <g className="ambient-lanterns" fill="#ffcf7d">
        <circle cx={1408} cy={688} r={6} />
        <circle cx={1332} cy={648} r={5} />
        <circle cx={1520} cy={560} r={5} />
        <circle cx={590} cy={400} r={5} />
      </g>

      {/* Chimney smoke from the fixed hamlets in the painted scenery */}
      <g className="ambient-smoke">
        <circle cx={205} cy={652} r={9} style={{ "--i": 0 } as React.CSSProperties} />
        <circle cx={205} cy={652} r={9} style={{ "--i": 1 } as React.CSSProperties} />
        <circle cx={205} cy={652} r={9} style={{ "--i": 2 } as React.CSSProperties} />
        <circle cx={1095} cy={752} r={10} style={{ "--i": 1 } as React.CSSProperties} />
        <circle cx={1095} cy={752} r={10} style={{ "--i": 3 } as React.CSSProperties} />
        <circle cx={1095} cy={752} r={10} style={{ "--i": 2 } as React.CSSProperties} />
      </g>

      {/* Harbor sailboat, working a short loop off the quay */}
      {sail && (
        <g>
          {reduced ? (
            <image href={sail} x={1300} y={495} width={170} height={190} opacity={0.95} />
          ) : (
            <g className="ambient-sail">
              <animateMotion dur="38s" repeatCount="indefinite" path={HARBOR_LOOP} />
              <image href={sail} x={-80} y={-90} width={160} height={178} opacity={0.95} />
            </g>
          )}
        </g>
      )}

      {/* DW23 P0/P3: civilian jobs with their own routes/anchors.
          Harvester works the west field loop; the smith stands at the
          Forge-Heart lane hammering; the pack mule leads the cart's
          street route; the fishing boat works the near harbor loop. */}
      {harvester && (
        reduced ? (
          <image href={harvester} x={195} y={520} width={92} height={125} opacity={0.92} data-testid="ambient-harvester" />
        ) : (
          <g data-testid="ambient-harvester">
            <animateMotion dur="46s" repeatCount="indefinite" path={FIELD_LOOP} rotate="0" />
            <image href={harvester} x={-42} y={-108} width={84} height={115} opacity={0.92} />
          </g>
        )
      )}
      {smith && (
        <g className="ambient-smith" data-testid="ambient-smith">
          <image href={smith} x={488} y={400} width={88} height={135} opacity={0.95} />
        </g>
      )}
      {fishingBoat && (
        reduced ? (
          <image href={fishingBoat} x={880} y={140} width={150} height={120} opacity={0.92} data-testid="ambient-fishing-boat" />
        ) : (
          <g data-testid="ambient-fishing-boat">
            <animateMotion dur="54s" begin="-18s" repeatCount="indefinite" path={FISHING_LOOP} />
            <image href={fishingBoat} x={-72} y={-58} width={144} height={115} opacity={0.92} />
          </g>
        )
      )}
      {packMule && !reduced && (
        <g data-testid="ambient-pack-mule">
          <animateMotion dur="86s" begin="-37s" repeatCount="indefinite" path={STREET} />
          <image href={packMule} x={-14} y={-52} width={104} height={88} opacity={0.92} />
        </g>
      )}

      {/* Walkers + cart along the streets; staggered so the town breathes
          rather than marching in lockstep. */}
      {reduced ? (
        <>
          <g transform="translate(760 545) scale(1.9)"><Walker fill="#5b4a36" /></g>
          <g transform="translate(415 545) scale(1.9)"><Walker fill="#4a3b2c" /></g>
          {packMule && <image href={packMule} x={1032} y={500} width={104} height={88} opacity={0.9} data-testid="ambient-pack-mule" />}
          {cart && <image href={cart} x={950} y={515} width={120} height={86} opacity={0.9} />}
        </>
      ) : (
        <>
          <g>
            <animateMotion dur="64s" repeatCount="indefinite" path={STREET} />
            <g transform="scale(1.9)"><Walker fill="#5b4a36" /></g>
          </g>
          <g>
            <animateMotion dur="64s" begin="-29s" repeatCount="indefinite" path={STREET} />
            <g transform="scale(1.9)"><Walker fill="#33413a" /></g>
          </g>
          <g>
            <animateMotion dur="52s" begin="-12s" repeatCount="indefinite" path={WATCH_LANE} />
            <g transform="scale(1.9)"><Walker fill="#6b4a2f" /></g>
          </g>
          {cart && (
            <g>
              <animateMotion dur="86s" begin="-40s" repeatCount="indefinite" path={STREET} />
              <image href={cart} x={-56} y={-40} width={112} height={80} opacity={0.9} />
            </g>
          )}
        </>
      )}
    </svg>
  );
}
