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
import { villageArtSrc } from "../../../lib/highMarchArt";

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

/** A tiny cloaked walker, drawn at ~18px in scene space. */
function Walker({ fill }: { fill: string }) {
  return (
    <g>
      <ellipse cx={0} cy={14} rx={9} ry={3} fill="rgba(0,0,0,0.35)" />
      <path d="M0 -16 q7 4 6 14 l7 16 h-6 l-4 -10 -3 10 h-6 l1 -16 q-2 -10 5 -14Z" fill={fill} />
      <circle cx={1} cy={-17} r={4} fill="#c9a582" />
    </g>
  );
}

const STREET =
  "M1425 715 L1280 640 L1120 560 L940 585 L760 545 L640 470 L575 405 L500 540 L415 545 L330 520 L265 480";
const WATCH_LANE = "M640 470 L800 500 L950 495 L1045 480";
const HARBOR_LOOP =
  "M1310 585 q55 -14 105 0 q-50 16 -105 0 M1310 585 q55 14 105 0";

export function SceneAmbient() {
  const reduced = usePrefersReducedMotion();
  const cart = villageArtSrc("cart");
  const sail = villageArtSrc("sailboat");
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
            <image href={sail} x={1330} y={520} width={110} height={123} opacity={0.95} />
          ) : (
            <g className="ambient-sail">
              <animateMotion dur="38s" repeatCount="indefinite" path={HARBOR_LOOP} />
              <image href={sail} x={-52} y={-58} width={104} height={116} opacity={0.95} />
            </g>
          )}
        </g>
      )}

      {/* Walkers + cart along the streets; staggered so the town breathes
          rather than marching in lockstep. */}
      {reduced ? (
        <>
          <g transform="translate(760 545)"><Walker fill="#5b4a36" /></g>
          <g transform="translate(415 545)"><Walker fill="#4a3b2c" /></g>
          {cart && <image href={cart} x={980} y={540} width={64} height={46} opacity={0.9} />}
        </>
      ) : (
        <>
          <g>
            <animateMotion dur="64s" repeatCount="indefinite" path={STREET} />
            <Walker fill="#5b4a36" />
          </g>
          <g>
            <animateMotion dur="64s" begin="-29s" repeatCount="indefinite" path={STREET} />
            <Walker fill="#33413a" />
          </g>
          <g>
            <animateMotion dur="52s" begin="-12s" repeatCount="indefinite" path={WATCH_LANE} />
            <Walker fill="#6b4a2f" />
          </g>
          {cart && (
            <g>
              <animateMotion dur="86s" begin="-40s" repeatCount="indefinite" path={STREET} />
              <image href={cart} x={-30} y={-22} width={60} height={44} opacity={0.9} />
            </g>
          )}
        </>
      )}
    </svg>
  );
}
