import { useEffect, useMemo, useRef, useState } from "react";
import { assessPreparation, presetComposition } from "../../lib/preparation";
import type { Dispatch, SetStateAction } from "react";

import "../../styles/remediation-realm.css";

import { fmtEta, fmtNum } from "../../lib/format";
import {
  campLabel,
  commanderStateLabel,
  cityKindLabel,
  unitName,
  wildInfo,
} from "../../lib/labels";
import type {
  City,
  Commander,
  MapData,
  MapFocus,
  March,
  Player,
  UnitDef,
} from "../../lib/types";
import { RealmMap, tileAt } from "./map/RealmMap";
import { commanderArtSrc, dragonArtSrc, fieldArtForTile, unitArtSrc } from "../../lib/highMarchArt";

type LatestResult = {
  message: string;
  reportId: string | null;
  type: string | null;
  winner: string | null;
  at: number;
};

type RealmViewProps = {
  city: City | null;
  player: Player;
  mapFocus: MapFocus;
  setMapFocus: Dispatch<SetStateAction<MapFocus>>;
  mapData: MapData | null;
  selectedTile: { x: number; y: number } | null;
  setSelectedTile: (tile: { x: number; y: number } | null) => void;
  comp: Record<string, number>;
  setComp: Dispatch<SetStateAction<Record<string, number>>>;
  commandersReady: boolean;
  commanders: Commander[];
  marches: March[];
  units: UnitDef[];
  marchLeaderId: string;
  setMarchLeaderId: Dispatch<SetStateAction<string>>;
  loadMap: (focus?: MapFocus) => Promise<void>;
  setError: Dispatch<SetStateAction<string | null>>;
  recruitCommander: () => Promise<void>;
  onAbandonWild: (wildId: string) => Promise<void>;
  lastResult?: LatestResult | null;
  onOpenReports?: () => void;
  sendMarch: (opts: {
    intent: "attack" | "occupy" | "scout" | "reinforce";
    target: {
      type: "camp" | "wilderness" | "city" | "coords";
      id?: string;
      x: number;
      y: number;
    };
  }) => Promise<void>;
};

function chebyshev(x0: number, y0: number, x1: number, y1: number): number {
  return Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
}

export function RealmView({
  city,
  player,
  mapFocus,
  setMapFocus,
  mapData,
  selectedTile,
  setSelectedTile,
  comp,
  setComp,
  commandersReady,
  commanders,
  marches,
  units,
  marchLeaderId,
  setMarchLeaderId,
  loadMap,
  setError,
  recruitCommander,
  onAbandonWild,
  lastResult,
  onOpenReports,
  sendMarch,
}: RealmViewProps) {
  const [confirmIntent, setConfirmIntent] = useState<string | null>(null);
  const ordersRef = useRef<HTMLDivElement | null>(null);
  const composerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => setConfirmIntent(null), [selectedTile?.x, selectedTile?.y]);

  // An armed confirm is a safety step, not a mode — let it lapse so a later
  // click can never act on a decision made minutes ago.
  useEffect(() => {
    if (!confirmIntent) return;
    const t = window.setTimeout(() => setConfirmIntent(null), 6000);
    return () => window.clearTimeout(t);
  }, [confirmIntent]);

  // ownership and camp state change while this view is closed (marches
  // resolving in the background); refresh on entry so tile panels and the
  // map never describe a realm that no longer exists
  useEffect(() => {
    void loadMap().catch((err) => setError(String(err.message ?? err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the composition consistent with owned stacks — companies lost in
  // battle or away on march must not leave the composer stuck in an
  // over-selected state.
  useEffect(() => {
    if (!city) return;
    setComp((c) => {
      let changed = false;
      const next: Record<string, number> = {};
      for (const [k, v] of Object.entries(c)) {
        const have = city.stacks[k] ?? 0;
        if (v > have) {
          next[k] = have;
          changed = true;
        } else {
          next[k] = v;
        }
      }
      return changed ? next : c;
    });
  }, [city, setComp]);

  const roster = useMemo(() => {
    if (!city) return [] as UnitDef[];
    return units
      .filter((u) => (city.stacks[u.id] ?? 0) > 0)
      .sort((a, b) => (a.tier ?? 1) - (b.tier ?? 1));
  }, [units, city]);

  const selection = useMemo(
    () =>
      Object.entries(comp)
        .map(([k, v]) => ({ id: k, count: Math.max(0, Math.floor(Number(v) || 0)) }))
        .filter((e) => e.count > 0),
    [comp],
  );

  const selectedInfo = selectedTile
    ? tileAt(mapData, selectedTile.x, selectedTile.y)
    : null;

  const totalSelected = selection.reduce((s, e) => s + e.count, 0);
  const totalPower = selection.reduce((s, e) => {
    const def = units.find((u) => u.id === e.id);
    return s + (def?.power ?? 0) * e.count;
  }, 0);
  const totalCarry = selection.reduce((s, e) => {
    const def = units.find((u) => u.id === e.id);
    return s + (def?.carry ?? 0) * e.count;
  }, 0);

  const overSelected = selection.filter((e) => {
    const have = city?.stacks[e.id] ?? 0;
    return e.count > have;
  });

  /** Why the dispatch buttons are unavailable, in player language. */
  const dispatchReason =
    totalSelected === 0
      ? "Add companies to the march first."
      : overSelected.length > 0
        ? "You are sending more than you own — lower the highlighted counts."
        : null;

  /** March-speed factor: Muster Yard levels (mirrors server rule). */
  const speedFactor = useMemo(() => {
    const yard = city?.buildings.find((b) => b.buildingType === "rally_quay");
    return Math.max(0.6, 1 - 0.04 * (yard?.level ?? 0));
  }, [city]);

  const travelEstimate =
    city && selectedTile
      ? Math.max(
          5,
          chebyshev(city.mapX, city.mapY, selectedTile.x, selectedTile.y) * 8,
        ) *
        1000 *
        speedFactor
      : null;

  const chosen = commanders.find((c) => c.id === marchLeaderId) ?? null;

  const panBy = (dx: number, dy: number) => {
    const w = mapData?.mapW ?? 40;
    const h = mapData?.mapH ?? 40;
    const cols = mapFocus.x1 - mapFocus.x0 + 1;
    const rows = mapFocus.y1 - mapFocus.y0 + 1;
    const clamp = (v: number, lo: number, hi: number) =>
      Math.max(lo, Math.min(hi, v));
    const x0 = clamp(mapFocus.x0 - dx, 0, Math.max(0, w - cols));
    const y0 = clamp(mapFocus.y0 - dy, 0, Math.max(0, h - rows));
    const f: MapFocus = {
      x0,
      y0,
      x1: x0 + cols - 1,
      y1: y0 + rows - 1,
    };
    setMapFocus(f);
    void loadMap(f).catch((e) => setError(String(e.message ?? e)));
  };

  const centerOnCity = () => {
    if (!city) return;
    const cx = city.mapX;
    const cy = city.mapY;
    const f: MapFocus = {
      x0: Math.max(0, cx - 10),
      y0: Math.max(0, cy - 10),
      x1: Math.min(39, cx + 9),
      y1: Math.min(39, cy + 9),
    };
    setMapFocus(f);
    void loadMap(f).catch((e) => setError(String(e.message ?? e)));
  };

  const launch = (
    intent: "attack" | "occupy" | "scout" | "reinforce",
    target: {
      type: "camp" | "wilderness" | "city" | "coords";
      id?: string;
      x: number;
      y: number;
    },
  ) => {
    setConfirmIntent(null);
    void sendMarch({ intent, target });
  };

  // Selecting a tile must surface the detail + march composer so the player
  // never has to scroll past the whole map to act (F4). If the orders panel is
  // already fully on screen the player stays where they are; otherwise it
  // scrolls to the top of the panel.
  const revealOrders = () => {
    window.requestAnimationFrame(() => {
      const detail = ordersRef.current;
      const composer = composerRef.current;
      const anchor = detail ?? composer;
      if (!anchor) return;
      const viewportH =
        window.innerHeight || document.documentElement.clientHeight;
      const topVisible = detail
        ? detail.getBoundingClientRect().top >= 0
        : true;
      const bottomVisible = composer
        ? composer.getBoundingClientRect().bottom <= viewportH
        : true;
      if (topVisible && bottomVisible) return;
      const reduceMotion = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      anchor.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    });
  };

  const setMax = (id: string) => {
    const have = city?.stacks[id] ?? 0;
    setComp((c) => ({ ...c, [id]: have }));
  };
  const clearAll = () => setComp({});

  return (
    <section className="card">
      <header className="castle-head">
        <div>
          <h2>The Realm</h2>
          <p className="muted tiny">
            Drag the map to travel. Click a tile to inspect it and muster a
            march.
          </p>
        </div>
        <div className="row">
          {city && (
            <button type="button" onClick={centerOnCity}>
              Center on your keep
            </button>
          )}
        </div>
      </header>

      {lastResult && (
        <div
          className={`dispatch-result ${
            lastResult.winner === "defender"
              ? "is-defeat"
              : lastResult.winner === "attacker"
                ? "is-victory"
                : ""
          }`}
          role="status"
          data-testid="latest-dispatch"
        >
          <span className="dispatch-result-mark" aria-hidden="true">
            {lastResult.winner === "defender"
              ? "✕"
              : lastResult.winner === "attacker"
                ? "✓"
                : "✉"}
          </span>
          <div>
            <strong>Latest dispatch</strong>
            <p className="muted tiny">{lastResult.message}</p>
          </div>
          {onOpenReports && (
            <button type="button" onClick={onOpenReports}>
              View report
            </button>
          )}
        </div>
      )}

      {mapData ? (
        <RealmMap
          player={player}
          mapData={mapData}
          mapFocus={mapFocus}
          selectedTile={selectedTile}
          marches={marches}
          onPan={panBy}
          onSelectTile={(tile) => {
            setSelectedTile(tile);
            setConfirmIntent(null);
            revealOrders();
            // marches resolve while other tabs are open; refresh so the
            // inspected tile's ownership/camp state is never stale
            void loadMap().catch((err) => setError(String(err.message ?? err)));
          }}
        />
      ) : (
        <p className="muted">The realm is being surveyed…</p>
      )}

      <div className="map-legend">
        <span>
          <i className="map-swatch map-swatch-camp" /> Camp
        </span>
        <span>
          <i className="map-swatch map-swatch-wild" /> Wilds
        </span>
        <span>
          <i className="map-swatch map-swatch-claimed" /> Claimed
        </span>
        <span>
          <i className="map-swatch map-swatch-mine" /> Your keep
        </span>
        <span>
          <i className="map-swatch map-swatch-foe" /> Other settlement
        </span>
        {marches.length > 0 && (
          <span>
            <i className="map-swatch map-swatch-march" /> Active march
          </span>
        )}
      </div>

      <details className="map-jump">
        <summary>Travel to coordinates</summary>
        <form
          className="row form-inline"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const x = Math.max(
              0,
              Math.min(39, Number(data.get("jumpX") ?? 0)),
            );
            const y = Math.max(
              0,
              Math.min(39, Number(data.get("jumpY") ?? 0)),
            );
            const cols = mapFocus.x1 - mapFocus.x0 + 1;
            const rows = mapFocus.y1 - mapFocus.y0 + 1;
            const x0 = Math.max(0, Math.min(40 - cols, x - Math.floor(cols / 2)));
            const y0 = Math.max(0, Math.min(40 - rows, y - Math.floor(rows / 2)));
            const f: MapFocus = { x0, y0, x1: x0 + cols - 1, y1: y0 + rows - 1 };
            setMapFocus(f);
            void loadMap(f).catch((err) => setError(String(err.message ?? err)));
          }}
        >
          <label>
            X
            <input name="jumpX" type="number" min={0} max={39} defaultValue={city?.mapX ?? 0} />
          </label>
          <label>
            Y
            <input name="jumpY" type="number" min={0} max={39} defaultValue={city?.mapY ?? 0} />
          </label>
          <button type="submit">Travel</button>
        </form>
      </details>

      {selectedTile && selectedInfo && (
        <div className="tile-detail card-inset realm-orders" ref={ordersRef}>
          {fieldArtForTile({
            kind: selectedInfo.kind === "wild" ? "wilderness" : selectedInfo.kind === "city" ? "city" : selectedInfo.kind,
            resourceType: selectedInfo.kind === "wild" ? selectedInfo.wild.resourceType : undefined,
            cityKind: selectedInfo.kind === "city" ? selectedInfo.city.kind : undefined,
                level: selectedInfo.kind === "camp" ? selectedInfo.camp.level : selectedInfo.kind === "wild" ? selectedInfo.wild.level : undefined,
          }) && (
            <img
              src={fieldArtForTile({
                kind: selectedInfo.kind === "wild" ? "wilderness" : selectedInfo.kind === "city" ? "city" : selectedInfo.kind,
                resourceType: selectedInfo.kind === "wild" ? selectedInfo.wild.resourceType : undefined,
                cityKind: selectedInfo.kind === "city" ? selectedInfo.city.kind : undefined,
                level: selectedInfo.kind === "camp" ? selectedInfo.camp.level : selectedInfo.kind === "wild" ? selectedInfo.wild.level : undefined,
              })!}
              alt=""
              className="tile-field-art"
              data-testid="tile-field-art"
              draggable={false}
              onError={(e) => { e.currentTarget.style.display = "none"; }}
            />
          )}
          {selectedInfo.kind === "camp" && (
            <>
              <h3>
                {campLabel(selectedInfo.camp.level)} — level{" "}
                {selectedInfo.camp.level}
              </h3>
              <p className="muted tiny">
                Threat:{" "}
                {selectedInfo.camp.level <= 3
                  ? "low — raiders and highwaymen"
                  : selectedInfo.camp.level <= 7
                    ? "serious — organized and dangerous"
                    : "grave — wyrm-scarred and deadly"}{" "}
                · rough position {selectedTile.x}, {selectedTile.y}
              </p>
              <p className="muted tiny" data-testid="camp-scout-age">
                {selectedInfo.camp.scoutedAt
                  ? `Your scouts reported this camp ${fmtEta(Math.max(0, Date.now() - selectedInfo.camp.scoutedAt))} ago — the garrison may have changed since.${
                      Date.now() - selectedInfo.camp.scoutedAt > 30 * 60_000
                        ? " That report is stale; scout again before marching."
                        : ""
                    }`
                  : "No scout report on this camp yet — send scouts to learn its defenders before committing an army."}
              </p>
              {(() => {
                // DW23 P4: preparation follows the submitted force only.
                // Reserves at home never enter this assessment, and no
                // hidden garrison is exposed — only scout-known facts.
                const scoutedAt = selectedInfo.camp.scoutedAt;
                const assessment = assessPreparation({
                  composition: comp,
                  powerOf: (id) => units.find((u) => u.id === id)?.power ?? 1,
                  campLevel: selectedInfo.camp.level,
                  scouted: Boolean(scoutedAt),
                  scoutStale: Boolean(scoutedAt && Date.now() - scoutedAt > 30 * 60_000),
                });
                return (
                  <div className="camp-preparation" data-testid="camp-preparation">
                    <strong>Preparation — the force you are about to send</strong>
                    <p className="muted tiny" data-testid="camp-preparation-verdict">
                      {assessment.verdictText}
                    </p>
                    <p className="muted tiny" data-testid="camp-preparation-uncertainty">
                      Uncertainty ({assessment.uncertainty}): {assessment.uncertaintyText}
                    </p>
                    {assessment.advice.length > 0 && (
                      <ul className="prep-advice">
                        {assessment.advice.map((line, i) => (
                          <li key={i} className="muted tiny">{line}</li>
                        ))}
                      </ul>
                    )}
                    <p className="muted tiny" data-testid="camp-preparation-next">
                      <strong>Next:</strong> {assessment.nextStep}
                    </p>
                    <div className="prep-presets">
                      <button type="button" data-testid="prep-preset-spears" onClick={() => setComp(presetComposition(city?.stacks ?? {}, "spears-first"))}>
                        Spears first
                      </button>
                      <button type="button" data-testid="prep-preset-bows" onClick={() => setComp(presetComposition(city?.stacks ?? {}, "bows-covered"))}>
                        Bows behind spears
                      </button>
                      <button type="button" data-testid="prep-preset-all" onClick={() => setComp(presetComposition(city?.stacks ?? {}, "all-companies"))}>
                        All companies
                      </button>
                    </div>
                    <p className="muted tiny">
                      Presets only reshape the march below (clamped to what you own). Scouts
                      first or march now — marching on incomplete intelligence risks the whole
                      submitted force; scouting costs time but replaces guesses with a report.
                    </p>
                  </div>
                );
              })()}
            </>
          )}
          {selectedInfo.kind === "wild" && (
            <>
              <h3>
                {wildInfo(selectedInfo.wild.resourceType).label} — level{" "}
                {selectedInfo.wild.level}
              </h3>
              <p className="muted tiny">
                {wildInfo(selectedInfo.wild.resourceType).bonusLine} ·{" "}
                {selectedInfo.wild.benefit?.description ?? "Its frontier benefit is being assessed."} ·{" "}
                <strong>{selectedInfo.wild.benefit?.label ?? "Strategic frontier asset"}</strong> ·{" "}
                {selectedInfo.wild.ownerPlayerId
                  ? "held by another lord — claiming it will mean battle"
                  : "unclaimed — sending settlers will bring its bounty home"}{" "}
                · position {selectedTile.x}, {selectedTile.y}
              </p>
              {selectedInfo.wild.scoutedAt ? (
                <p className="muted tiny">
                  Your scouts last reported here{" "}
                  {fmtEta(Math.max(0, Date.now() - selectedInfo.wild.scoutedAt))} ago.
                </p>
              ) : null}
            </>
          )}
          {selectedInfo.kind === "city" && (
            <>
              <h3>{selectedInfo.city.name}</h3>
              <p className="muted tiny">
                {cityKindLabel(selectedInfo.city.kind)} ·{" "}
                {selectedInfo.city.playerId === player.id
                  ? "your own settlement"
                  : "sworn to another lord"}
                {selectedInfo.city.playerId === player.id
                  ? ""
                  : " — protection and walls may shield it"}{" "}
                · position {selectedTile.x}, {selectedTile.y}
              </p>
            </>
          )}
          {selectedInfo.kind === "empty" && (
            <>
              <h3>Open country</h3>
              {mapData?.crossings?.find(
                (c) => c.x === selectedTile.x && c.y === selectedTile.y,
              ) ? (
                <>
                {(() => {
                  const crossing = mapData!.crossings!.find(
                    (c) => c.x === selectedTile.x && c.y === selectedTile.y,
                  )!;
                  const src = dragonArtSrc({ archetype: "fen_wyrm", pose: crossing.stationed ? "guard" : "swim" });
                  return src ? (
                    <img src={src} alt="The Fen Wyrm at the crossing" className="tile-field-art" data-testid="fen-crossing-art" draggable={false} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                  ) : null;
                })()}
                <p className="muted tiny" data-testid="fen-crossing-detail">
                  <strong>The Fen Crossing.</strong>{" "}
                  {mapData.crossings!.find(
                    (c) => c.x === selectedTile.x && c.y === selectedTile.y,
                  )!.stationed
                    ? "Blockade: the Fen Wyrm is stationed at this ford — crossings are held, and Brinehold's home waters stand unguarded while it stays. Recall it from Brinehold to lift the blockade."
                    : mapData.crossings!.find(
                        (c) => c.x === selectedTile.x && c.y === selectedTile.y,
                      )!.state === "sanctuary"
                      ? "Sanctuary ground — the Fen Wyrm may now accept pact terms. Manage the pact from your Castle (Brinehold governs the ford)."
                      : "The Fen Wyrm holds this ford. Observe it, survey the crossing, and yield the spawning bank from your Castle before offering terms — stationing the wyrm here guards the crossing but leaves its home waters unguarded."}
                </p>
                </>
              ) : null}
            </>
          )}
        </div>
      )}

      <div className="composer realm-composer" ref={composerRef}>
        <h3>Muster a March</h3>
        {!city ? (
          <p className="muted">No settlement.</p>
        ) : roster.length === 0 ? (
          <p className="muted">
            No companies mustered yet — train troops at your keep.
          </p>
        ) : (
          <>
            {overSelected.length > 0 && (
              <p className="err">
                You do not have that many companies — check the highlighted
                counts.
              </p>
            )}
            <div className="comp-grid">
              {roster.map((u) => {
                const have = city.stacks[u.id] ?? 0;
                const chosen = comp[u.id] ?? 0;
                const over = chosen > have;
                return (
                  <label
                    key={u.id}
                    className={`comp-item ${over ? "comp-item-over" : ""}`}
                  >
                    {unitArtSrc(u.id) && (
                      <img src={unitArtSrc(u.id)} alt="" className="comp-unit-thumb" draggable={false} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                    )}
                    <span className="comp-name">{unitName(u.id)}</span>
                    <span className="muted tiny">
                      have {fmtNum(have)}
                      {u.power ? ` · power ${u.power}` : ""}
                    </span>
                    <span className="comp-controls">
                      <button
                        type="button"
                        aria-label={`One fewer ${unitName(u.id)}`}
                        onClick={() =>
                          setComp((c) => ({
                            ...c,
                            [u.id]: Math.max(0, (c[u.id] ?? 0) - 1),
                          }))
                        }
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={have}
                        value={chosen}
                        aria-label={`${unitName(u.id)} count to send`}
                        onChange={(e) =>
                          setComp((c) => ({
                            ...c,
                            [u.id]: Math.max(
                              0,
                              Math.min(have, Number(e.target.value) || 0),
                            ),
                          }))
                        }
                      />
                      <button
                        type="button"
                        aria-label={`One more ${unitName(u.id)}`}
                        onClick={() =>
                          setComp((c) => ({
                            ...c,
                            [u.id]: Math.min(have, (c[u.id] ?? 0) + 1),
                          }))
                        }
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="muster-max"
                        onClick={() => setMax(u.id)}
                        aria-label={`Send all available ${unitName(u.id)}`}
                      >
                        all
                      </button>
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="composer-summary">
              <span>
                Marchers: <strong>{fmtNum(totalSelected)}</strong>
              </span>
              <span>
                Strength (rough): <strong>{fmtNum(totalPower)}</strong>
              </span>
              <span>
                Carry: <strong>{fmtNum(totalCarry)}</strong>
              </span>
              {travelEstimate !== null && (
                <span>
                  One way: <strong>{fmtEta(travelEstimate)}</strong>
                </span>
              )}
              {totalSelected === 0 && (
                <span className="muted">No companies chosen yet.</span>
              )}
            </div>

            {commandersReady && (
              <div className="row form-inline commander-pick">
                <label>
                  Commander
                  <select
                    value={marchLeaderId}
                    onChange={(e) => setMarchLeaderId(e.target.value)}
                  >
                    <option value="">— no commander —</option>
                    {commanders.map((c) => (
                      <option key={c.id} value={c.id} disabled={c.state !== "available"}>
                        {c.name} {"★".repeat(Math.max(0, c.stars))} —{" "}
                        {commanderStateLabel(c.state, c.woundedUntil)}
                      </option>
                    ))}
                  </select>
                </label>
                {chosen && commanderArtSrc(chosen.name) && (
                  <img src={commanderArtSrc(chosen.name)} alt={chosen.name} className="commander-portrait" draggable={false} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                )}
                {chosen && (
                  <span className="muted tiny">
                    Leads from the front: +{chosen.attack * 2}% attack, +
                    {chosen.leadership * 2}% life &amp; defense for the march.
                  </span>
                )}
                {commanders.length === 0 && (
                  <button type="button" onClick={() => void recruitCommander()}>
                    Recruit a commander (needs a Commanders' Hall)
                  </button>
                )}
              </div>
            )}

            {(dispatchReason || confirmIntent) && (
              <p
                className={`composer-hint ${
                  confirmIntent ? "composer-hint-armed" : ""
                }`}
                data-testid="composer-hint"
              >
                {confirmIntent
                  ? "Confirm armed — press the highlighted action again to send."
                  : dispatchReason}
              </p>
            )}
            <div className="row composer-actions">
              {selectedInfo?.kind === "camp" && (
                <>
                  <button
                    type="button"
                    className={`primary ${confirmIntent === "attack" ? "confirm-armed" : ""}`}
                    disabled={totalSelected === 0 || overSelected.length > 0}
                    onClick={() =>
                      confirmIntent === "attack"
                        ? launch("attack", {
                            type: "camp",
                            id: selectedInfo.camp.id,
                            x: selectedInfo.camp.x,
                            y: selectedInfo.camp.y,
                          })
                        : setConfirmIntent("attack")
                    }
                  >
                    {confirmIntent === "attack"
                      ? "Confirm — send the attack"
                      : `Send attack (${fmtNum(totalSelected)} marching)`}
                  </button>
                  <button
                    type="button"
                    className={confirmIntent === "scout" ? "confirm-armed" : undefined}
                    disabled={totalSelected === 0 || overSelected.length > 0}
                    onClick={() =>
                      confirmIntent === "scout"
                        ? launch("scout", {
                            type: "camp",
                            id: selectedInfo.camp.id,
                            x: selectedInfo.camp.x,
                            y: selectedInfo.camp.y,
                          })
                        : setConfirmIntent("scout")
                    }
                  >
                    {confirmIntent === "scout" ? "Confirm — send scouts" : "Send scouts"}
                  </button>
                </>
              )}
              {selectedInfo?.kind === "wild" && (
                <>
                  <button
                    type="button"
                    className={`primary ${confirmIntent === "occupy" ? "confirm-armed" : ""}`}
                    disabled={
                      totalSelected === 0 ||
                      overSelected.length > 0 ||
                      Boolean(selectedInfo.wild.ownerPlayerId === player.id)
                    }
                    onClick={() =>
                      confirmIntent === "occupy"
                        ? launch("occupy", {
                            type: "wilderness",
                            id: selectedInfo.wild.id,
                            x: selectedInfo.wild.x,
                            y: selectedInfo.wild.y,
                          })
                        : setConfirmIntent("occupy")
                    }
                  >
                    {confirmIntent === "occupy"
                      ? "Confirm — send the settlers-at-arms"
                      : selectedInfo.wild.ownerPlayerId
                        ? "Contest this claim (attack)"
                        : "Claim for the realm (occupy)"}
                  </button>
                  {selectedInfo.wild.ownerPlayerId === player.id && (
                    <button
                      type="button"
                      data-testid="abandon-wild"
                      onClick={() => void onAbandonWild(selectedInfo.wild.id)}
                    >
                      Abandon this wildland
                    </button>
                  )}
                </>
              )}
              {selectedInfo?.kind === "city" && (
                <>
                  {selectedInfo.city.playerId !== player.id && (
                    <>
                      <button
                        type="button"
                        className={`primary ${confirmIntent === "attack" ? "confirm-armed" : ""}`}
                        disabled={totalSelected === 0 || overSelected.length > 0}
                        onClick={() =>
                          confirmIntent === "attack"
                            ? launch("attack", {
                                type: "city",
                                id: selectedInfo.city.id,
                                x: selectedInfo.city.x,
                                y: selectedInfo.city.y,
                              })
                            : setConfirmIntent("attack")
                        }
                      >
                        {confirmIntent === "attack"
                          ? "Confirm — march on the settlement"
                          : "March on the settlement"}
                      </button>
                      <button
                        type="button"
                        className={confirmIntent === "scout" ? "confirm-armed" : undefined}
                        disabled={totalSelected === 0 || overSelected.length > 0}
                        onClick={() =>
                          confirmIntent === "scout"
                            ? launch("scout", {
                                type: "city",
                                id: selectedInfo.city.id,
                                x: selectedInfo.city.x,
                                y: selectedInfo.city.y,
                              })
                            : setConfirmIntent("scout")
                        }
                      >
                        {confirmIntent === "scout" ? "Confirm — send scouts" : "Send scouts"}
                      </button>
                    </>
                  )}
                  {selectedInfo.city.playerId === player.id && (
                    <button
                      type="button"
                      className={confirmIntent === "reinforce" ? "confirm-armed" : undefined}
                      disabled={totalSelected === 0 || overSelected.length > 0}
                      onClick={() =>
                        confirmIntent === "reinforce"
                          ? launch("reinforce", {
                              type: "city",
                              id: selectedInfo.city.id,
                              x: selectedInfo.city.x,
                              y: selectedInfo.city.y,
                            })
                          : setConfirmIntent("reinforce")
                      }
                    >
                      {confirmIntent === "reinforce"
                        ? "Confirm — send reinforcements"
                        : "Reinforce this settlement"}
                    </button>
                  )}
                </>
              )}
              {!selectedInfo && (
                <p className="muted">
                  Select a tile on the map to choose where this march goes.
                </p>
              )}
              {totalSelected > 0 && (
                <button type="button" onClick={clearAll}>
                  Clear
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {commandersReady && commanders.length > 0 && (
        <details className="commander-roster">
          <summary>Your commanders ({commanders.length})</summary>
          <ul className="plot-list">
            {commanders.map((c) => (
              <li key={c.id} className="plot-row">
                <div>
                  <strong>{c.name}</strong>{" "}
                  <span className="muted">{"★".repeat(Math.max(0, c.stars))}</span>{" "}
                  <span className={`tiny ${c.state === "available" ? "ok" : "muted"}`}>
                    {commanderStateLabel(c.state, c.woundedUntil)}
                  </span>
                  <br />
                  <span className="muted tiny">
                    leadership {c.leadership} · attack {c.attack} · defense{" "}
                    {c.defense} · experience {fmtNum(c.xp)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
