import { Fragment, useEffect, useState } from "react";
import "../../styles/reports.css";
import { speciesArtSrc } from "../../lib/alphaDragons";
import { iconArtSrc } from "../../lib/highMarchArt";
import { ScarStageVisual } from "../EncounterStage";
import { knowledgeStateLabel } from "../../lib/labels";
import { ArtImage } from "../../ui/ArtImage";
import { Icon } from "../../ui/icons";
import type { BestiaryEntryDef } from "../../lib/types";
import { buildScarComposition, scarPreviewFromComposition } from "../../lib/scar";

type KnowledgeViewProps = {
  readinessStatus: any;
  bestiaryEntries: any[];
  bestiaryDefs: BestiaryEntryDef[];
  expeditionStatus: any;
  clueData: any;
  dragonObjectives?: Array<{ id: string; title: string; description: string; complete: boolean }>;
  formulas: unknown;
  startDragonExpedition: () => Promise<void>;
  completeDragonStage: (stageNumber: number) => Promise<void>;
  startDragonWarCouncil: () => Promise<void>;
  loadCodex: () => Promise<void>;
  livingDragons?: any;
  faceScarEncounter?: (composition: Record<string, number>) => Promise<{
    outcome: string;
    charterEarned: boolean;
    behaviors: Array<{ behavior: string; summary: string; losses?: Record<string, number> }>;
  } | null>;
  cityStacks?: Record<string, number>;
  codifyDragonKnowledge?: (questionId: string) => Promise<void>;
  /** DW2.1 P3: jump to the Realm tile where this evidence was earned. */
  onLocateEvidence?: (x: number, y: number) => void;
};

/** Encounter thresholds at which observation deepens (server rule). */
const OBS_THRESHOLDS = [3, 7, 15, 30];

const QUESTION_TITLES: Record<string, string> = {
  vane_reading: "Vane Reading",
  fen_silt: "Wet silt-pack",
};

/** Codified knowledge names a capability, never a percentage. */
const CAPABILITY_TEXT: Record<string, string> = {
  vane_reading: "keepers can read temperament tells",
  fen_silt: "ford signaling — terms can be offered at the crossing",
};

const READINESS_HINTS: Record<string, string> = {
  bestiary_threshold:
    "Break camps and record what your company finds — every creature observed is a page in the Bestiary.",
  research_level:
    "Any study advanced at your keep deepens the scholarship of the realm.",
  item_count:
    "Distinct dragon materials — clues and relics gathered from camps and expeditions.",
  camps_defeated:
    "Camps of different levels each count once. Wider hunts, broader knowledge.",
};

const FORMULA_TERMS: Record<string, string> = {
  rulesVersion: "Rules version",
  openDistanceFlat: "Open-field engagement distance",
  rngMin: "Fortune (lowest roll)",
  rngMax: "Fortune (highest roll)",
  notes: "Scribe's note",
};

function formulaEntries(formulas: unknown): [string, string][] | null {
  if (
    !formulas ||
    typeof formulas !== "object" ||
    Array.isArray(formulas)
  ) {
    return null;
  }
  return Object.entries(formulas as Record<string, unknown>).map(
    ([key, value]) => [
      key,
      typeof value === "string" || typeof value === "number"
        ? String(value)
        : JSON.stringify(value ?? null),
    ],
  );
}

function nextThreshold(encounters: number): number | null {
  for (const t of OBS_THRESHOLDS) if (encounters < t) return t;
  return null;
}

export function KnowledgeView({
  readinessStatus,
  bestiaryEntries,
  bestiaryDefs,
  expeditionStatus,
  clueData,
  dragonObjectives = [],
  formulas,
  startDragonExpedition,
  completeDragonStage,
  startDragonWarCouncil,
  loadCodex,
  livingDragons,
  faceScarEncounter,
  cityStacks = {},
  codifyDragonKnowledge,
  onLocateEvidence,
}: KnowledgeViewProps) {
  const formulaRows = formulaEntries(formulas);

  // DW2.0 P3: staged Scar replay. The server resolves the encounter; this
  // panel only narrates its recorded beats, skippably, and never promises
  // an outcome the server did not return.
  const [scarStaged, setScarStaged] = useState<{
    outcome: string;
    charterEarned: boolean;
    behaviors: Array<{ behavior: string; summary: string; losses?: Record<string, number> }>;
  } | null>(null);
  const [scarBeat, setScarBeat] = useState(0);
  const [scarSkip, setScarSkip] = useState(false);
  useEffect(() => {
    if (!scarStaged || scarSkip) return;
    if (scarBeat >= scarStaged.behaviors.length) return;
    const t = window.setTimeout(() => setScarBeat((b) => b + 1), 1700);
    return () => window.clearTimeout(t);
  }, [scarStaged, scarBeat, scarSkip]);
  // DW23 P0: the charter banner must not appear before the first staged
  // beat. The server resolves instantly and refreshKnowledge flips
  // charterEarned while the beats are still playing — hold the banner
  // until the presentation finishes or is skipped.
  const scarPresentationDone =
    !scarStaged || scarSkip || scarBeat >= scarStaged.behaviors.length;
  // The server can hold multiple records for an entry; render each creature
  // once so the Bestiary never shows the same card twice.
  const seenEntries = new Set<string>();
  const uniqueEntries = bestiaryEntries.filter((e) => {
    const id = String(e.entryId ?? "");
    if (!id) return true;
    if (seenEntries.has(id)) return false;
    seenEntries.add(id);
    return true;
  });
  const studiedCount = uniqueEntries.filter(
    (e) => (e.observationLevel ?? 0) >= 1,
  ).length;
  // DW2.1 P3: an earned sign, or none. The field notice below used to
  // assert the watch had already found heat/tracks for EVERY player,
  // including a fresh guest who had earned nothing.
  const hasEarnedSign =
    (clueData?.clues?.filter((c: any) => (c.count ?? 0) > 0).length ?? 0) > 0 ||
    uniqueEntries.some((e) => (e.encounterCount ?? 0) > 0) ||
    Boolean(
      readinessStatus?.presence?.state &&
        readinessStatus.presence.state !== "DORMANT",
    );

  return (
    <section className="card">
      <header className="knowledge-head">
        <span className="knowledge-silhouette" aria-hidden="true">
          <Icon name="dragon" size={44} />
        </span>
        <div>
          <h2>Knowledge</h2>
          <p className="muted tiny">
            Wings have been seen over the border fens. What the realm knows of
            dragons lives here — and what it does not yet know.
          </p>
        </div>
      </header>

      <section className="dragon-presence" aria-label="Dragon presence">
        <div className="dragon-presence-art" aria-hidden="true">
          <span className="dragon-presence-wing dragon-presence-wing-left" />
          <span className="dragon-presence-wing dragon-presence-wing-right" />
          <span className="dragon-presence-eye" />
        </div>
        <div>
          <span className="eyebrow">Field notice · northern marches</span>
          <h3>{hasEarnedSign ? "The sky is not empty" : "No sign, yet"}</h3>
          <p className="muted tiny">
            {hasEarnedSign
              ? "Your watch has found heat where there should be frost, and tracks too large for any known beast. Every expedition begins with evidence, not allegiance."
              : "No sign worth recording has reached this watch. Win a camp in the Realm and bring back what your company finds — rumor is not evidence."}
          </p>
        </div>
      </section>

      {dragonObjectives.length > 0 && (
        <section className="r2-objectives" data-testid="dragon-objectives" aria-label="Dragon campaign objectives">
          <div className="eyebrow">The Awakening · campaign path</div>
          <h3>What changes the kingdom next</h3>
          <div className="r2-objective-grid">
            {dragonObjectives.map((objective) => (
              <div key={objective.id} className={`r2-objective ${objective.complete ? "complete" : ""}`}>
                <span aria-hidden="true">{objective.complete ? "✓" : "○"}</span>
                <div><strong>{objective.title}</strong><p className="muted tiny">{objective.description}</p></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <h3 className="codex-heading">Dragon Readiness</h3>
      {readinessStatus ? (
        <div>
          <div className="readiness-bar">
            <span>
              {readinessStatus.requirements.filter((r: any) => r.met).length}/
              {readinessStatus.requirements.length} requirements met
            </span>
          </div>
          {readinessStatus.requirements.map((req: any) => (
            <div
              key={req.id}
              className={`readiness-req ${req.met ? "met" : "unmet"}`}
            >
              <span aria-hidden="true">{req.met ? "✓" : "○"}</span>
              <span>
                {req.description}
                {!req.met && READINESS_HINTS[req.id] && (
                  <span className="muted tiny readiness-hint">
                    {" "}
                    — {READINESS_HINTS[req.id]}
                  </span>
                )}
              </span>
            </div>
          ))}
          {readinessStatus.ready && (
            <div className="readiness-ready">
              The realm stands ready — the Dragon Expedition may set out.
            </div>
          )}
          {readinessStatus.presence?.state === "BATTLE_READY" && (
            <div className="readiness-ready">
              Dragon War Council: spend 1,000 food, 1,000 wood, and 600 stone
              to create a persistent war plan.
              <button type="button" className="button" onClick={() => void startDragonWarCouncil()}>
                Convene council
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="muted">The scribes are consulting their records…</p>
      )}

      <h3 className="codex-heading">Bestiary</h3>
      {uniqueEntries.length > 0 ? (
        <div className="bestiary-grid">
          {uniqueEntries.map((entry: any, i: number) => {
            const def = bestiaryDefs.find((d) => d.id === entry.entryId);
            const obs = entry.observationLevel ?? 0;
            const enc = entry.encounterCount ?? 0;
            const next = nextThreshold(enc);
            const known = obs >= 1;
            const weakness = def?.confirmed_weakness ?? def?.suspected_weakness;
            const art = known && def ? speciesArtSrc(def.id) : undefined;
            return (
              <div
                key={entry.entryId ?? i}
                className={`bestiary-entry ${known ? "bestiary-known" : "bestiary-rumor"}`}
              >
                <div className="bestiary-media">
                  {art ? (
                    <ArtImage
                      src={art}
                      className="bestiary-art"
                      alt=""
                      fallback={<Icon name="dragon" size={30} />}
                    />
                  ) : (
                    <span className="bestiary-art-fallback" aria-hidden="true">
                      <Icon name="dragon" size={30} />
                    </span>
                  )}
                </div>
                <div className="bestiary-body">
                  <div className="bestiary-subject">
                    <Icon name="dragon" size={16} />
                    {known
                      ? (def?.subject ?? entry.entryId)
                      : "Unidentified creature"}
                  </div>
                  <div className="bestiary-level">
                    Study {obs}/4 · {enc} encounter{enc === 1 ? "" : "s"}
                    {next ? ` · ${next - enc} more to deeper study` : " · fully studied"}
                  </div>
                  {known && def?.habitat && (
                    <div className="bestiary-facts">
                      Haunts: {def.habitat}
                    </div>
                  )}
                  {known && def?.known_attacks?.length ? (
                    <div className="bestiary-facts">
                      Known attacks: {def.known_attacks.join(", ")}
                    </div>
                  ) : null}
                  {known && weakness && (
                    <div className="bestiary-facts">
                      Weakness (as known): {weakness}
                    </div>
                  )}
                  {entry.lastSeen && (
                    <div className="bestiary-facts muted tiny" data-testid="bestiary-last-seen">
                      {known
                        ? `Last seen at the camp at (${entry.lastSeen.x}, ${entry.lastSeen.y}).`
                        : `One encounter at the camp at (${entry.lastSeen.x}, ${entry.lastSeen.y}) — earned, but not yet identified.`}
                      {onLocateEvidence && (
                        <button
                          type="button"
                          className="linkish"
                          onClick={() =>
                            onLocateEvidence(entry.lastSeen.x, entry.lastSeen.y)
                          }
                        >
                          Show on Realm
                        </button>
                      )}
                    </div>
                  )}
                  {!known && (
                    <div className="bestiary-facts muted tiny">
                      Rumors only — more encounters will give this creature a
                      name.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="muted">
          No creatures recorded yet. Camps, wilds, and expeditions will fill
          these pages — the scribes wait with quill ready.
        </p>
      )}
      {studiedCount > 0 && (
        <p className="muted tiny">
          {studiedCount} creature{studiedCount === 1 ? "" : "s"} under study.
        </p>
      )}

      {clueData && (
        <section className="dragon-evidence" aria-label="Dragon evidence">
          <div className="dragon-evidence-head">
            <h3 className="codex-heading">Evidence in the keep</h3>
            <span className="muted tiny">
              {clueData.clues?.length ?? 0} clue types recorded
            </span>
          </div>
          {clueData.clues?.length ? (
            <div className="clue-plates">
              {clueData.clues.map((clue: any) => (
                <article className={`clue-plate clue-${clue.rarity}`} key={clue.id}>
                  {iconArtSrc(clue.id) ? (
                    <img src={iconArtSrc(clue.id)} alt="" className="clue-plate-icon" draggable={false} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                  ) : (
                    <span className="clue-plate-mark" aria-hidden="true">✦</span>
                  )}
                  <strong>{clue.name}</strong>
                  <span className="muted tiny">{clue.count} recovered</span>
                  <p className="muted tiny">{clue.description}</p>
                </article>
              ))}
            </div>
          ) : (
            <p className="muted tiny">
              No physical evidence yet. Scout a camp to learn its strength,
              then win it — the first sign is recovered from the field your
              company takes, not from a report alone.
            </p>
          )}
        </section>
      )}

      <h3 className="codex-heading">Dragon Expedition</h3>
      {expeditionStatus ? (
        <div>
          <div className="expedition-name">{expeditionStatus.name}</div>
          {expeditionStatus.charterEarned && scarPresentationDone ? (
            <div className="expedition-complete">
              The charter is earned — found your Marcher Keep from the Castle.
            </div>
          ) : expeditionStatus.charterEarned ? null : (expeditionStatus.currentStage ?? 0) > 0 ? (
            <div>
              <div className="expedition-stage">
                Stage {expeditionStatus.currentStage} of{" "}
                {expeditionStatus.stages.length}
              </div>
              {expeditionStatus.stages.map((stage: any, idx: number) => {
                // Completing stage N is gated on the NEXT stage's
                // requirements (server rule: entering N+1 needs them).
                const next = expeditionStatus.stages[idx + 1];
                const requires = next?.requires ?? {};
                const scoutsDone =
                  (expeditionStatus.progress?.scoutsSent ?? 0) >=
                  (requires.scouts ?? 0);
                const campsDone =
                  (expeditionStatus.progress?.campsDefeated ?? 0) >=
                  (requires.camps ?? 0);
                const current = stage.stage === expeditionStatus.currentStage;
                return (
                  <div
                    key={stage.stage}
                    className={`expedition-stage-item ${
                      stage.stage < expeditionStatus.currentStage
                        ? "completed"
                        : current
                          ? "current"
                          : "locked"
                    }`}
                  >
                    <span aria-hidden="true">
                      {stage.stage < expeditionStatus.currentStage
                        ? "✓"
                        : current
                          ? "→"
                          : "○"}
                    </span>
                    <span>
                      {stage.name}
                      {requires.scouts || requires.camps ? (
                        <span className="muted tiny">
                          {" "}
                          · needs {requires.scouts ?? 0} scout landings (
                          {expeditionStatus.progress?.scoutsSent ?? 0} so far),{" "}
                          {requires.camps ?? 0} camps broken (
                          {expeditionStatus.progress?.campsDefeated ?? 0} so
                          far)
                        </span>
                      ) : null}
                    </span>
                    {current && stage.type === "encounter" && (
                      <>
                        {(() => {
                          // DW2.1 P4: preview derives ONLY from the exact
                          // company the Face button submits (lib/scar.ts).
                          // Reserves that stay home — e.g. men-at-arms —
                          // can no longer flip the warning.
                          const scarComposition = buildScarComposition(cityStacks ?? {});
                          const { anchorMass, missileMass, warning } =
                            scarPreviewFromComposition(scarComposition);
                          const vane = livingDragons?.knowledge?.find(
                            (k: any) => k.questionId === "vane_reading",
                          );
                          return (
                            <div className="scar-preview" data-testid="scar-preview">
                              <p className="muted tiny">
                                Your marshalled company: <strong>{anchorMass} anchors</strong> (levy,
                                pikemen, shieldmen), <strong>{missileMass} bowmen</strong>. The dragon
                                is not fought — it is survived.
                              </p>
                              {warning === "empty" ? (
                                <p className="action-hint" data-testid="scar-exposure-warning">
                                  No company stands marshalled — muster spears or bowmen at the
                                  capital first; an empty field faces the Scar alone.
                                </p>
                              ) : warning === "exposed-bow-line" ? (
                                <p className="action-hint" data-testid="scar-exposure-warning">
                                  Exposed bow line: your bowmen outnumber their spear cover more than
                                  two to one. Whatever the vanes signal, an uncovered line will be
                                  punished — muster more anchors first if you can.
                                </p>
                              ) : warning === "unanchored-column" ? (
                                <p className="action-hint" data-testid="scar-exposure-warning">
                                  Unanchored column: your melee mass outnumbers its anchors — a wing
                                  rush scatters exactly that shape.
                                </p>
                              ) : (
                                <p className="muted tiny">
                                  Anchors can cover the bow line — the shape the evidence recommends.
                                </p>
                              )}
                              {vane && vane.state !== "rumored" && (
                                <p className="muted tiny">
                                  Your keepers' vane reading: the great vanes snap upright a breath
                                  before the stoop — brace for the dive.
                                </p>
                              )}
                            </div>
                          );
                        })()}
                        <button
                          type="button"
                          data-testid="face-the-scar"
                          onClick={async () => {
                            // March the marshalled company — the same
                            // composition the preview above describes
                            // (lib/scar.ts). Anchors hold the line, bowmen
                            // ride behind it; the dragon is not fought,
                            // it is survived.
                            const composition = buildScarComposition(cityStacks ?? {});
                            const reduced = window.matchMedia(
                              "(prefers-reduced-motion: reduce)",
                            ).matches;
                            const result = await faceScarEncounter?.(composition);
                            if (result) {
                              setScarStaged(result);
                              setScarSkip(reduced);
                              setScarBeat(reduced ? result.behaviors.length : 0);
                            }
                          }}
                        >
                          Face the Scar
                        </button>
                        <p className="muted tiny scar-tip">
                          Spears anchor the line; bowmen need spear cover; loose
                          horses scatter. Survive, and the clutch is found — no
                          kill or loot is promised for surviving.
                        </p>
                      </>
                    )}
                    {current && stage.type !== "encounter" && (
                      <button
                        type="button"
                        disabled={!(scoutsDone && campsDone)}
                        onClick={() =>
                          void completeDragonStage(stage.stage)
                        }
                      >
                        {stage.name}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <p className="muted">
                The expedition waits on the readiness of the realm — every
                requirement above must be met before it sets out.
              </p>
              {readinessStatus?.ready && (
                <button
                  type="button"
                  className="primary"
                  onClick={() => void startDragonExpedition()}
                >
                  Set out on the Dragon Expedition
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <p className="muted">The expedition's banners are being counted…</p>
      )}

{scarStaged && (
  <div className="scar-staging" data-testid="scar-staging" aria-live="polite">
    <div className="scar-staging-head">
      <strong>The Scar encounter</strong>
      {!scarSkip && scarBeat < scarStaged.behaviors.length && (
        <button
          type="button"
          onClick={() => {
            setScarSkip(true);
            setScarBeat(scarStaged.behaviors.length);
          }}
        >
          Skip
        </button>
      )}
    </div>
    <ScarStageVisual
      behaviors={scarStaged.behaviors}
      shown={scarSkip ? scarStaged.behaviors.length : Math.max(scarBeat, 1)}
    />
    <ol className="scar-beats">
      {scarStaged.behaviors.slice(0, scarSkip ? undefined : scarBeat).map((beat, i) => (
        <li key={i}>
          {beat.summary}
          {Object.values(beat.losses ?? {}).some((n) => (n ?? 0) > 0) && (
            <span className="muted tiny">
              {" "}— lost{" "}
              {Object.entries(beat.losses ?? {})
                .filter(([, n]) => (n ?? 0) > 0)
                .map(([id, n]) => `${n} ${id}`)
                .join(", ")}
            </span>
          )}
        </li>
      ))}
    </ol>
    {(scarSkip || scarBeat >= scarStaged.behaviors.length) && (
      <p data-testid="scar-outcome">
        <strong>
          {scarStaged.outcome === "survived"
            ? "You held the clutch ground."
            : scarStaged.outcome === "driven_back"
              ? "Driven back in order."
              : "Routed."}
        </strong>{" "}
        {scarStaged.outcome === "survived"
          ? "The great drake broke off and flew east — it is still out there. An abandoned clutch remains at the Scar, and the expedition charter is earned. The full dispatch is in War."
          : scarStaged.outcome === "driven_back"
            ? "The adult still holds the clutch ground. Anchor the line and cover the bowmen, then return — the full dispatch, with every loss, is in War."
            : "The company scattered. Regather what remains before you think of returning."}
      </p>
    )}
  </div>
)}

      {livingDragons?.knowledge?.length > 0 && (
        <section data-testid="dragon-knowledge">
          <h3 className="codex-heading">Dragon knowledge</h3>
          {livingDragons.knowledge.map((k: any) => (
            <div key={k.questionId} className="readiness-req">
              <span>
                {QUESTION_TITLES[k.questionId] ?? k.questionId} — {knowledgeStateLabel(k.state)}
                {k.state === "proven" && CAPABILITY_TEXT[k.questionId] ? (
                  <span className="muted tiny"> · {CAPABILITY_TEXT[k.questionId]}</span>
                ) : null}
              </span>
              {k.state === "supported" && (
                <button type="button" onClick={() => void codifyDragonKnowledge?.(k.questionId)}>
                  Record findings
                </button>
              )}
              {k.state === "observed" && (
                <p className="muted tiny">
                  Repeating the same kind of watching adds notes, not
                  certainty — this needs a different kind of evidence.
                </p>
              )}
              {k.notes?.length > 0 && (
                <ul className="field-notes" data-testid={`field-notes-${k.questionId}`}>
                  {k.notes.slice().reverse().map((n: any, i: number) => (
                    <li key={i}>
                      <em>{n.source}</em> ({String(n.kind).replace(/_/g, " ")}): {n.summary}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      <h3 className="codex-heading">Dragon Evidence</h3>
      {clueData && clueData.clues?.length > 0 ? (
        <div>
          {clueData.clues.map((clue: any) => (
            <div
              key={clue.id}
              className={`clue-item clue-${clue.rarity}`}
            >
              <span className="clue-name">
                {iconArtSrc(clue.id) ? (
                <img src={iconArtSrc(clue.id)} alt="" className="clue-item-icon" draggable={false} onError={(e) => { e.currentTarget.style.display = "none"; }} />
              ) : (
                <Icon name="dragon" size={13} />
              )}{" "}{clue.name}
              </span>
              <span className="clue-count">×{clue.count}</span>
              <span className="clue-desc">{clue.description}</span>
            </div>
          ))}
          {clueData.dragonMaterials > 0 && (
            <div className="dragon-materials">
              Dragon materials gathered: {clueData.dragonMaterials}
            </div>
          )}
          {clueData.dailyClueCap && (
            <p className="muted tiny">
              Evidence recovered today: {clueData.dailyClueCap.used}/
              {clueData.dailyClueCap.cap} — the huntsmen can only carry so
              much.
            </p>
          )}
        </div>
      ) : (
        <p className="muted">
          No dragon evidence yet. Victories over larger camps sometimes yield
          scales, claws, and stranger things.
        </p>
      )}

      <details className="codex-formulas">
        <summary className="codex-formulas-summary">
          <Icon name="flask" size={14} />
          Scribe's Table (advanced)
        </summary>
        <div className="codex-reload-row">
          <button type="button" onClick={() => void loadCodex()}>
            Reload the tables
          </button>
        </div>
        {formulaRows ? (
          <dl className="codex-formula-list">
            {formulaRows.map(([key, value]) => (
              <Fragment key={key}>
                <dt className="codex-formula-term">
                  {FORMULA_TERMS[key] ??
                    key.replace(/([a-z])([A-Z])/g, "$1 $2")}
                </dt>
                <dd className="codex-formula-desc">{value}</dd>
              </Fragment>
            ))}
          </dl>
        ) : (
          <p className="muted">No formulas recorded in the codex yet.</p>
        )}
      </details>
    </section>
  );
}
