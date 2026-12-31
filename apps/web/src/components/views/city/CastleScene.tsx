import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import type { City, QueueJob } from "../../../lib/types";
import { buildingName } from "../../../lib/labels";
import { fmtEta } from "../../../lib/format";
import { castleBuildingArt, type SceneArt } from "../../../lib/castleSceneAssets";
import { plotFoundationSrc, scaffoldArtSrc } from "../../../lib/highMarchArt";
import { depthZ, sceneAnchorForSlot } from "./castleSceneLayout";
import { shouldRenderRoostDragon } from "./roostPresence";
import { SceneTerrain } from "./SceneTerrain";

type Building = City["buildings"][number];

export type RoostDragon = {
  /** Slot of the Dragon Watch roost, or null if not built. */
  slot: number | null;
  imageSrc: string;
  /** Flight pose for departure/return transitions (same individual). */
  flightSrc?: string;
  /** Legacy art served if the painted pose fails to load. */
  fallbackSrc?: string;
  alt: string;
  /** The dragon is on the approaches (roost empty). */
  away: boolean;
  /** Scene scale: a hatchling is visibly smaller than a grown dragon. */
  scale?: number;
  /** Actual physical state ("healthy" | "wounded") for verification. */
  state?: string;
};

type CastleSceneProps = {
  city: City;
  jobs: QueueJob[];
  now: number;
  selectedSlot: number | null;
  onSelectSlot: (slot: number) => void;
  dragon?: RoostDragon | null;
};

/** A built structure whose asset is unknown or failed — never an empty plot. */
function UnknownStructure() {
  return (
    <span className="scene-unknown" aria-hidden="true">
      <svg viewBox="0 0 60 48" focusable="false">
        <ellipse cx="30" cy="43" rx="20" ry="4.5" fill="rgba(0,0,0,.45)" />
        <path d="M14 30 30 22 46 30 30 38Z" fill="#8a8271" />
        <path d="M14 30v6l16 8V38Z" fill="#6b6455" />
        <path d="M46 30v6l-16 8V38Z" fill="#5a5446" />
        <path d="M18 24 30 14 42 24 30 30Z" fill="#7b5a34" />
        <path d="M18 24v5l12 6V30Z" fill="#5f4526" />
        <path d="M42 24v5l-12 6V30Z" fill="#4d3720" />
        <path d="M30 14v-6" stroke="#3f2f1c" strokeWidth="1.6" />
        <path d="M30 8h5l-1.4 2 1.4 2h-5Z" fill="#a2743a" />
        <rect x="26" y="27" width="8" height="9" rx="1" fill="#2b2318" />
      </svg>
    </span>
  );
}

function PlotArt({ art }: { art: SceneArt }) {
  const [src, setSrc] = useState(art.src);
  const [failed, setFailed] = useState(false);
  useEffect(() => { setSrc(art.src); setFailed(false); }, [art.src]);
  if (failed) return <UnknownStructure />;
  return (
    <img
      className="scene-building"
      src={src}
      alt=""
      draggable={false}
      data-art-source={src === art.src ? art.source : "legacy-fallback"}
      onError={() => {
        // Rollback chain: painted kit -> legacy atlas -> honest glyph.
        if (art.fallbackSrc && src !== art.fallbackSrc) setSrc(art.fallbackSrc);
        else setFailed(true);
      }}
      style={{
        // Map the asset's normalized ground-contact anchor onto the button's
        // bottom-centre: anchor[0] horizontally, anchor[1] vertically.
        transform: `translate(${-art.anchor[0] * 100}%, ${(1 - art.anchor[1]) * 100}%)`,
      }}
    />
  );
}

/** Cleared-plot foundation: painted plot art over the CSS earth fallback. */
function PlotFoundation({ slot }: { slot: number }) {
  const [failed, setFailed] = useState(false);
  const src = plotFoundationSrc(slot);
  return (
    <>
      <span className="scene-foundation" aria-hidden="true" />
      {src && !failed && (
        <img
          className="scene-foundation-art"
          src={src}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
        />
      )}
    </>
  );
}

function Scaffold({ pct }: { pct: number }) {
  return (
    <span className="city-scaffold" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <path d="M5 20V9M19 20V9M5 12h14M5 16h14M9 9v11M15 9v11" />
      </svg>
      <span className="city-build-progress">
        <span className="city-build-progress-fill" style={{ width: `${pct}%` }} />
      </span>
    </span>
  );
}

type DragonPhase = "roost" | "leaving" | "arriving";

/**
 * The dragon as a physical inhabitant of the Watch nest (DW22).
 * Rendered inside the skyreost plot button so feet/shadow stay registered
 * to the nest across tiers and cameras. Departure and return play the
 * authored flight pose once (2.4s); the rest pose breathes with a rigid
 * bob (no whole-image stretching). Reload or a fresh state change cancels
 * timers and lands on authoritative presence — never a phantom dragon:
 * while away beyond the transition window nothing renders, shadow incl.
 */
function RoostDragonFigure({ dragon }: { dragon: RoostDragon }) {
  const [phase, setPhase] = useState<DragonPhase>("roost");
  const prevPresent = useRef<boolean | null>(null);
  const present = !dragon.away && dragon.slot != null;

  const reducedMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const was = prevPresent.current;
    prevPresent.current = present;
    if (was === null || was === present || reducedMotion()) {
      setPhase(present ? "roost" : "roost");
      return;
    }
    setPhase(present ? "arriving" : "leaving");
    const t = window.setTimeout(() => setPhase("roost"), 2400);
    return () => window.clearTimeout(t);
  }, [present]);

  const [errSrc, setErrSrc] = useState<string | null>(null);
  useEffect(() => { setErrSrc(null); }, [dragon.imageSrc, dragon.flightSrc]);
  if (!present && phase !== "leaving") return null;
  const flying = phase !== "roost";
  const src = flying && dragon.flightSrc ? dragon.flightSrc : dragon.imageSrc;
  const shownSrc = errSrc && dragon.fallbackSrc ? dragon.fallbackSrc : src;
  return (
    <span
      className={`scene-dragon-wrap scene-dragon-${phase}`}
      aria-hidden="true"
      style={{ width: `${205 * (dragon.scale ?? 1)}%` }}
    >
      <span className="scene-dragon-shadow-anchored" />
      <img
        className="scene-dragon scene-dragon-roost"
        src={shownSrc}
        alt={dragon.alt}
        draggable={false}
        data-testid="scene-dragon"
        data-dragon-state={dragon.state ?? ""}
        data-dragon-phase={phase}
        onError={() => dragon.fallbackSrc && setErrSrc(dragon.fallbackSrc)}
        style={{ opacity: flying ? undefined : 1 }}
      />
    </span>
  );
}

export function CastleScene({
  city,
  jobs,
  now,
  selectedSlot,
  onSelectSlot,
  dragon,
}: CastleSceneProps) {
  const bySlot = useMemo(() => {
    const m = new Map<number, Building>();
    for (const b of city.buildings) m.set(b.slotIndex, b);
    return m;
  }, [city.buildings]);

  const jobsBySlot = useMemo(() => {
    const m = new Map<number, QueueJob>();
    for (const j of jobs) {
      if (j.kind !== "build") continue;
      m.set(Number(j.payload.slotIndex), j);
    }
    return m;
  }, [jobs]);

  const slots = useMemo(() => {
    let max = -1;
    for (const b of city.buildings) max = Math.max(max, b.slotIndex);
    for (const j of jobs) {
      if (j.kind !== "build") continue;
      const idx = Number(j.payload.slotIndex);
      if (Number.isFinite(idx)) max = Math.max(max, idx);
    }
    return Array.from({ length: Math.max(12, max + 1) }, (_, i) => i);
  }, [city.buildings, jobs]);

  const hasDragon = shouldRenderRoostDragon(dragon);

  /**
   * Nearest-hit-centre selection (DW2.0 P0). At phone scale the 44px hit
   * ellipses of neighbouring plots overlap, so DOM z-order alone made a
   * tap on Homes' centre select the empty plot behind it. The scene picks
   * the hit whose centre is nearest the tap — a centre tap always selects
   * its own plot, at every viewport. Keyboard activation (click at 0,0 on
   * a focused plot button) selects that button's slot directly.
   */
  const onSceneClick = (e: MouseEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    if (e.clientX === 0 && e.clientY === 0) {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>("button.scene-plot");
      if (btn?.dataset.slot !== undefined) onSelectSlot(Number(btn.dataset.slot));
      return;
    }
    let best: number | null = null;
    let bestD = Infinity;
    container.querySelectorAll<HTMLSpanElement>(".scene-hit").forEach((hit, i) => {
      const r = hit.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== null) onSelectSlot(slots[best] ?? best);
  };

  return (
    <div
      className="castle-scene"
      style={{ aspectRatio: "1672 / 941" }}
      data-testid="castle-scene"
      onClick={onSceneClick}
    >
      <SceneTerrain
        emptyRoost={!hasDragon}
        variant={city.kind === "brinehold" ? "brinehold" : "capital"}
      />

      {slots.map((slot) => {
        const b = bySlot.get(slot);
        const job = jobsBySlot.get(slot);
        const a = sceneAnchorForSlot(slot);
        const isSel = slot === selectedSlot;
        const total = job ? Math.max(1, job.finishesAt - job.startedAt) : 1;
        const pct = job
          ? Math.min(100, Math.round(((total - Math.max(0, job.finishesAt - now)) / total) * 100))
          : 0;
        const art = b ? castleBuildingArt(b.buildingType, b.level) : undefined;
        const name = job ? buildingName(String(job.payload.buildingType)) : b ? buildingName(b.buildingType) : null;
        const aria = job
          ? `${name} under construction, ${fmtEta(Math.max(0, job.finishesAt - now))} remaining`
          : b
            ? `${name}, level ${b.level}`
            : `Empty plot ${slot}`;

        return (
          <button
            key={slot}
            type="button"
            className={[
              "scene-plot",
              b ? "scene-plot-built" : "scene-plot-empty",
              isSel ? "scene-plot-selected" : "",
              job ? "scene-plot-building" : "",
              `scene-kind-${a.kind}`,
            ]
              .filter(Boolean)
              .join(" ")}
            style={
              art
                ? {
                    left: `${a.x * 100}%`,
                    top: `${a.y * 100}%`,
                    width: `calc(${art.widthPct}% * ${a.scale})`,
                    aspectRatio: String(art.aspect),
                    zIndex: depthZ(a) + (b || job ? 0 : 400),
                  }
                : {
                    left: `${a.x * 100}%`,
                    top: `${a.y * 100}%`,
                    width: `${12 * a.scale}%`,
                    aspectRatio: b ? "1.2" : "1.3",
                    zIndex: depthZ(a) + (b || job ? 0 : 400),
                  }
            }
            aria-label={aria}
            aria-pressed={isSel}
            data-slot={slot}
          >
            {/* Interaction is a base hit region, not the sprite's full
                transparent bounding box — overlapping tall sprites must not
                steal each other's clicks. Empty plots sit above neighbours so
                a cleared foundation is always discoverable. */}
            <span className="scene-hit" aria-hidden="true" />
            <span className="scene-contact" aria-hidden="true" />
            {art ? (
              <PlotArt art={art} />
            ) : b ? (
              <UnknownStructure />
            ) : (
              <PlotFoundation slot={slot} />
            )}
            {dragon && dragon.slot === slot && <RoostDragonFigure dragon={dragon} />}
            {job && scaffoldArtSrc() && (
              <img
                className="scene-scaffold-art"
                src={scaffoldArtSrc()}
                alt=""
                draggable={false}
                aria-hidden="true"
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
              />
            )}
            {isSel && <span className="scene-select-ring" aria-hidden="true" />}
            {job && <Scaffold pct={pct} />}
            {b && !job && <span className="scene-pip">{`L${b.level}`}</span>}
            {job && (
              <span className="scene-pip scene-pip-building">
                {fmtEta(Math.max(0, job.finishesAt - now))}
              </span>
            )}
          </button>
        );
      })}

      {/* The dragon renders inside its Watch plot button (see
          RoostDragonFigure) so feet and shadow stay on the nest. */}
    </div>
  );
}
