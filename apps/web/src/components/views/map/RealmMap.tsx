import { useMemo, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";

import "./map.css";

import { fmtEta } from "../../../lib/format";
import { campLabel, intentLabel, wildInfo } from "../../../lib/labels";
import type { MapData, MapFocus, March, Player } from "../../../lib/types";
import { Icon } from "../../../ui/icons";

export type TileInfo =
  | { kind: "camp"; camp: MapData["camps"][number] }
  | { kind: "wild"; wild: MapData["wilderness"][number] }
  | { kind: "city"; city: MapData["cities"][number] }
  | { kind: "empty" };

export function tileAt(
  mapData: MapData | null,
  x: number,
  y: number,
): TileInfo | null {
  if (!mapData) return null;
  const camp = mapData.camps.find((c) => c.x === x && c.y === y);
  if (camp) return { kind: "camp", camp };
  const wild = mapData.wilderness.find((w) => w.x === x && w.y === y);
  if (wild) return { kind: "wild", wild };
  const cty = mapData.cities.find((c) => c.x === x && c.y === y);
  if (cty) return { kind: "city", city: cty };
  return { kind: "empty" };
}

export type RealmMapProps = {
  player: Player;
  mapData: MapData;
  mapFocus: MapFocus;
  selectedTile: { x: number; y: number } | null;
  onSelectTile: (tile: { x: number; y: number }) => void;
  /** Pan by whole tiles (positive = reveal content right/down). */
  onPan?: (dxTiles: number, dyTiles: number) => void;
  marches?: March[];
};

const GROUND_VARIANTS = 4;

function terrainHash(x: number, y: number): number {
  let h =
    Math.imul(x + 0x9e3779b9, 0x85ebca6b) ^
    Math.imul(y + 0x68bc21eb, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x27d4eb2f);
  h ^= h >>> 13;
  return h >>> 0;
}

function groundVariant(x: number, y: number): number {
  return terrainHash(x, y) % GROUND_VARIANTS;
}

function groundFlipped(x: number, y: number): boolean {
  return (terrainHash(x, y) & 64) !== 0;
}

type Tier = "t1" | "t2" | "t3";

function tierOf(level: number): Tier {
  if (level >= 5) return "t3";
  if (level >= 3) return "t2";
  return "t1";
}

const CAMP_GLYPH_SIZE: Record<Tier, number> = { t1: 11, t2: 14, t3: 17 };

function LeafGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="map-glyph-svg"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 19C5 10.5 10.5 5 19 5c0 8.5-5.5 14-14 14Z" />
      <path d="M6.5 17.5C9.5 14.5 13 11 17.5 6.5" />
    </svg>
  );
}

function FordGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="map-glyph-svg"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.6 5-.5" />
      <path d="M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.6 5-.5" />
      <path d="M9 9V4M15 9V4M9 4h6" />
    </svg>
  );
}

function WildGlyph({ resourceType }: { resourceType: string }) {
  if (resourceType === "quarry") {
    return (
      <span className="map-glyph">
        <Icon name="stone" size={13} />
      </span>
    );
  }
  if (resourceType === "iron_hills") {
    return (
      <span className="map-glyph">
        <Icon name="ore" size={13} />
      </span>
    );
  }
  if (resourceType === "fertile_land") {
    return (
      <span className="map-glyph">
        <Icon name="food" size={13} />
      </span>
    );
  }
  if (resourceType === "crossroads" || resourceType === "watch_hill") {
    return (
      <span className="map-glyph">
        <Icon name="shield" size={13} />
      </span>
    );
  }
  return (
    <span className="map-glyph">
      <LeafGlyph />
    </span>
  );
}

type MarchPath = {
  id: string;
  ox: number;
  oy: number;
  intent: string;
};

type MarchMark = {
  key: string;
  tx: number;
  ty: number;
  intent: string;
  paths: MarchPath[];
  chips: string[];
};

function marchIntentClass(intent: string): string {
  if (intent === "attack") return "map-march-attack";
  if (intent === "scout") return "map-march-scout";
  if (intent === "reinforce") return "map-march-reinforce";
  return "map-march-other";
}

function etaLabel(m: March, now: number): string {
  if (m.status === "returning") return "returning";
  if (m.status === "resolving") return "settling the field";
  return fmtEta(m.arriveAt - now);
}

const DRAG_THRESHOLD_PX = 10;

export function RealmMap({
  player,
  mapData,
  mapFocus,
  selectedTile,
  onSelectTile,
  onPan,
  marches = [],
}: RealmMapProps) {
  const cols = mapFocus.x1 - mapFocus.x0 + 1;
  const rows = mapFocus.y1 - mapFocus.y0 + 1;
  const worldW = mapData.mapW ?? null;
  const worldH = mapData.mapH ?? null;
  const now = Date.now();

  const frameRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);
  const movedRef = useRef(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [dragging, setDragging] = useState(false);

  const endDrag = (commit: boolean) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    const off = dragOffset;
    movedRef.current = Math.hypot(off.x, off.y) > DRAG_THRESHOLD_PX;
    setDragOffset({ x: 0, y: 0 });
    if (!commit || !d || !onPan) return;
    const frame = frameRef.current;
    if (!frame) return;
    const tileW = frame.clientWidth / cols;
    const tileH = frame.clientHeight / rows;
    // Dragging content right (positive dx) reveals ground to the west.
    const dx = Math.round(off.x / tileW);
    const dy = Math.round(off.y / tileH);
    if (dx !== 0 || dy !== 0) onPan(dx, dy);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    drag.current = { startX: e.clientX, startY: e.clientY, active: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.active && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
    d.active = true;
    setDragging(true);
    setDragOffset({ x: dx, y: dy });
  };
  const onPointerUp = () => endDrag(true);
  const onCancel = () => endDrag(false);

  const marks = useMemo<MarchMark[]>(() => {
    const byTarget = new Map<string, MarchMark>();
    for (const m of marches) {
      const tx = m.targetX;
      const ty = m.targetY;
      if (!Number.isFinite(tx) || !Number.isFinite(ty)) continue;
      if (
        tx < mapFocus.x0 ||
        tx > mapFocus.x1 ||
        ty < mapFocus.y0 ||
        ty > mapFocus.y1
      ) {
        continue;
      }
      const key = `${tx},${ty}`;
      let mark = byTarget.get(key);
      if (!mark) {
        mark = { key, tx, ty, intent: m.intent, paths: [], chips: [] };
        byTarget.set(key, mark);
      }
      mark.chips.push(`${intentLabel(m.intent)} · ${etaLabel(m, now)}`);
      const originCity = mapData.cities.find((c) => c.id === m.fromCityId);
      if (
        m.status === "en_route" &&
        originCity &&
        originCity.x >= mapFocus.x0 &&
        originCity.x <= mapFocus.x1 &&
        originCity.y >= mapFocus.y0 &&
        originCity.y <= mapFocus.y1 &&
        !(originCity.x === tx && originCity.y === ty)
      ) {
        mark.paths.push({
          id: m.id,
          ox: originCity.x,
          oy: originCity.y,
          intent: m.intent,
        });
      }
    }
    return [...byTarget.values()];
  }, [marches, mapData, mapFocus, now]);

  // Settlement roads (DW2.0 P2): each settlement links to its nearest
  // neighbour in view — real positions only, connecting the realm's places
  // instead of leaving isolated squares. Forest pines mark the heavily
  // wooded ground variants so woodland reads across tile boundaries.
  const roads = useMemo(() => {
    const cities = mapData.cities;
    const seen = new Set<string>();
    const out: { key: string; x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const c of cities) {
      let best: ((typeof cities)[number]) | null = null;
      let bestD = Infinity;
      for (const o of cities) {
        if (o.id === c.id) continue;
        const d = (o.x - c.x) ** 2 + (o.y - c.y) ** 2;
        if (d < bestD) { bestD = d; best = o; }
      }
      if (!best) continue;
      const key = [c.id, best.id].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        key,
        x1: c.x - mapFocus.x0 + 0.5,
        y1: c.y - mapFocus.y0 + 0.5,
        x2: best.x - mapFocus.x0 + 0.5,
        y2: best.y - mapFocus.y0 + 0.5,
      });
    }
    return out;
  }, [mapData.cities, mapFocus]);

  const forestPines = useMemo(() => {
    const out: { key: string; d: string }[] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const x = mapFocus.x0 + col;
        const y = mapFocus.y0 + row;
        if (groundVariant(x, y) !== 2) continue;
        const h = terrainHash(x * 3 + 1, y * 5 + 2);
        const px = col + 0.28 + (h % 40) / 100;
        const py = row + 0.72 - (h % 30) / 200;
        const s = 0.16 + (h % 10) / 160;
        out.push({
          key: `${x},${y}`,
          d: `M${px} ${py - s * 2.2} L${px + s} ${py} L${px - s} ${py} Z`,
        });
      }
    }
    return out;
  }, [cols, rows, mapFocus]);

  const crossingAtTile = (x: number, y: number) =>
    mapData.crossings?.find((c) => c.x === x && c.y === y) ?? null;

  return (
    <>
      <div
        className={`map-frame ${dragging ? "map-panning" : ""}`}
        ref={frameRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onCancel}
        onPointerCancel={onCancel}
      >
        <div
          className="map-grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            transform: dragOffset
              ? `translate(${dragOffset.x}px, ${dragOffset.y}px)`
              : undefined,
          }}
          role="grid"
          aria-label="Realm map — drag to travel, click a tile to inspect"
          aria-rowcount={rows}
          aria-colcount={cols}
        >
          {Array.from({ length: rows }, (_, row) => {
            const y = mapFocus.y0 + row;
            return Array.from({ length: cols }, (_, col) => {
              const x = mapFocus.x0 + col;
              const t = tileAt(mapData, x, y)!;
              const isMineCity =
                t.kind === "city" && t.city.playerId === player.id;
              const v = groundVariant(x, y);
              const cls = ["map-tile", `map-g${v}`];
              if (t.kind === "empty" && groundFlipped(x, y)) {
                cls.push("map-flip");
              }
              let label = `Open ground at ${x}, ${y}`;
              if (t.kind === "camp") {
                cls.push("map-camp");
                label = `${t.camp.band ?? campLabel(t.camp.level)}, level ${t.camp.level}, at ${x}, ${y}`;
              } else if (t.kind === "wild") {
                cls.push("map-wild");
                if (t.wild.ownerPlayerId) cls.push("map-wild-claimed");
                label = `${wildInfo(t.wild.resourceType).label}, level ${t.wild.level}${
                  t.wild.ownerPlayerId ? ", claimed" : ", unclaimed"
                }, at ${x}, ${y}`;
              } else if (t.kind === "city") {
                const mine = t.city.playerId === player.id;
                cls.push("map-city", mine ? "map-city-mine" : "map-city-foe");
                label = `${t.city.name} at ${x}, ${y}${
                  mine ? ", your settlement" : ""
                }`;
              }
              const crossing = crossingAtTile(x, y);
              if (crossing) {
                cls.push("map-crossing-tile");
                label += `, Fen Crossing — ${crossing.state === "sanctuary" ? "sanctuary ground" : "the ford is held by the Fen Wyrm"}`;
              }
              if (worldW !== null && x === 0) cls.push("map-edge-w");
              if (worldH !== null && y === 0) cls.push("map-edge-n");
              if (worldW !== null && x === worldW - 1) cls.push("map-edge-e");
              if (worldH !== null && y === worldH - 1) cls.push("map-edge-s");
              const selected = selectedTile?.x === x && selectedTile?.y === y;
              if (selected) cls.push("map-selected");
              return (
                <button
                  key={`${x}-${y}`}
                  type="button"
                  className={cls.join(" ")}
                  aria-label={label}
                  title={label}
                  aria-pressed={selected}
                  onClick={(e) => {
                    if (movedRef.current) {
                      e.preventDefault();
                      movedRef.current = false;
                      return;
                    }
                    onSelectTile({ x, y });
                  }}
                >
                  {t.kind === "camp" && (
                    <>
                      <span className="map-glyph">
                        <Icon
                          name="sword"
                          size={CAMP_GLYPH_SIZE[tierOf(t.camp.level)]}
                        />
                      </span>
                      <span className="map-badge" title={t.camp.band ?? campLabel(t.camp.level)}>{t.camp.level}</span>
                    </>
                  )}
                  {crossing && (
                    <span className="map-glyph map-glyph-ford">
                      <FordGlyph />
                    </span>
                  )}
                  {t.kind === "wild" && <WildGlyph resourceType={t.wild.resourceType} />}
                  {t.kind === "city" && (
                    <span
                      className={
                        isMineCity ? "map-glyph map-glyph-mine-crown" : "map-glyph"
                      }
                    >
                      <Icon name="crown" size={isMineCity ? 15 : 13} />
                    </span>
                  )}
                </button>
              );
            });
          })}
        </div>

        {(
          <>
            <svg
              className="map-paths"
              viewBox={`0 0 ${cols} ${rows}`}
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              {forestPines.map((p) => (
                <path key={`pine-${p.key}`} className="map-forest-pine" d={p.d} />
              ))}
              {roads.map((r) => (
                <line key={`road-${r.key}`} className="map-road" x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} />
              ))}
              {marks.flatMap((mark) =>
                mark.paths.map((p) => {
                  const x1 = p.ox - mapFocus.x0 + 0.5;
                  const y1 = p.oy - mapFocus.y0 + 0.5;
                  const x2 = mark.tx - mapFocus.x0 + 0.5;
                  const y2 = mark.ty - mapFocus.y0 + 0.5;
                  return (
                    <g key={p.id} className={marchIntentClass(p.intent)}>
                      <line
                        className="map-path-base"
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                      />
                      <line
                        className="map-path-dots"
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                      />
                      <circle
                        className="map-path-origin"
                        cx={x1}
                        cy={y1}
                        r={0.3}
                      />
                    </g>
                  );
                }),
              )}
            </svg>
            <div
              className="map-overlay"
              aria-hidden="true"
              style={{
                gridTemplateColumns: `repeat(${cols}, 1fr)`,
                gridTemplateRows: `repeat(${rows}, 1fr)`,
              }}
            >
              {marks.map((mark) => (
                <div
                  key={mark.key}
                  className={`map-beacon ${marchIntentClass(mark.intent)}`}
                  style={{
                    gridRow: mark.ty - mapFocus.y0 + 1,
                    gridColumn: mark.tx - mapFocus.x0 + 1,
                  }}
                >
                  <span className="map-beacon-ring" />
                  {mark.chips.map((chip, i) => (
                    <span
                      key={`${mark.key}-${i}`}
                      className="map-chip"
                      style={{ "--chip-i": i } as CSSProperties}
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {marks.length > 0 && (
        <p className="map-sr-only">
          {`${marks.length} active march${marks.length === 1 ? "" : "es"}: ${marks
            .flatMap((m) => m.chips)
            .join("; ")}`}
        </p>
      )}
    </>
  );
}
