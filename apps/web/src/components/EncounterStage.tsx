import { useEffect, useState } from "react";
import { SCAR_ADULT_ART, unitArtSrc } from "../lib/highMarchArt";

/**
 * DW23 P1: staged, server-driven encounter visuals.
 *
 * Everything shown is derived from the saved server result — authored
 * behaviors and their recorded losses for the Scar; rounds/winner/losses
 * for a camp. The presentation never invents events, and Skip / reduced
 * motion / reload all converge on the same saved outcome because the
 * underlying report is already final before anything is drawn.
 */

export type ScarBeat = {
  behavior: string;
  summary: string;
  losses?: Record<string, number>;
};

const ANCHOR_IDS = new Set(["levy", "pikeman", "shieldman", "halberdier", "dragon_slayer"]);
const MISSILE_IDS = new Set(["archer", "bowman", "crossbowman", "heavy_crossbowman", "ballista"]);
const LOOSE_IDS = new Set(["scout", "mounted_scout", "light_cavalry", "knight", "warhound", "porter", "supply_wagon"]);

export const BEAT_TITLES: Record<string, string> = {
  wing_rush: "Wing Rush",
  vane_dive: "Vane Dive",
  breaking_pressure: "Breaking Pressure",
};

/** What the formation visibly did, read from the beat's recorded losses only. */
export function formationReaction(beat: ScarBeat): string {
  const losses = Object.entries(beat.losses ?? {}).filter(([, n]) => (n ?? 0) > 0);
  if (losses.length === 0) return "The line held — no losses this beat.";
  const anchors = losses.filter(([id]) => ANCHOR_IDS.has(id));
  const missiles = losses.filter(([id]) => MISSILE_IDS.has(id));
  const loose = losses.filter(([id]) => LOOSE_IDS.has(id));
  const parts: string[] = [];
  if (anchors.length) parts.push(`anchors bore the hit (${anchors.map(([id, n]) => `${n} ${id}`).join(", ")})`);
  if (missiles.length) parts.push(`bow line was caught (${missiles.map(([id, n]) => `${n} ${id}`).join(", ")})`);
  if (loose.length) parts.push(`loose troops scattered (${loose.map(([id, n]) => `${n} ${id}`).join(", ")})`);
  if (!parts.length) parts.push(`lost ${losses.map(([id, n]) => `${n} ${id}`).join(", ")}`);
  return `Formation response: ${parts.join("; ")}.`;
}

export function ScarStageVisual({
  behaviors,
  shown,
  outcome,
  outcomeText,
}: {
  behaviors: ScarBeat[];
  shown: number;
  outcome?: string;
  outcomeText?: string;
}) {
  const current = behaviors[Math.min(Math.max(shown - 1, 0), behaviors.length - 1)];
  const done = shown >= behaviors.length;
  return (
    <div className="enc-stage" data-testid="scar-stage-visual">
      <div className={`enc-adult enc-adult-${current?.behavior ?? "enter"}${done ? " enc-adult-breakoff" : ""}`}>
        <img src={SCAR_ADULT_ART} alt="" draggable={false} />
        {current && !done && (
          <span className="enc-tell" data-testid="scar-beat-tell">
            {BEAT_TITLES[current.behavior] ?? current.behavior}
          </span>
        )}
      </div>
      <div className="enc-formation" aria-hidden="true">
        <span className="enc-line enc-line-anchors" title="Anchor line">Anchors ▰▰▰</span>
        <span className="enc-line enc-line-bows" title="Bow line">Bows ➹➹➹</span>
        <span className="enc-line enc-line-loose" title="Loose troops">Loose ○</span>
      </div>
      {current && (
        <p className="enc-beat" aria-live="polite">
          <strong>{BEAT_TITLES[current.behavior] ?? current.behavior}:</strong> {current.summary}
          <span className="muted"> {formationReaction(current)}</span>
        </p>
      )}
      {done && outcomeText && (
        <p className="enc-outcome" data-testid="scar-stage-outcome">
          <strong>{outcomeText}</strong>
          {outcome ? <span className="muted tiny"> ({outcome.replace(/_/g, " ")})</span> : null}
        </p>
      )}
    </div>
  );
}

/** Self-playing Scar replay for saved reports (War). Skip converges instantly. */
export function ScarEncounterPlayer({
  behaviors,
  outcome,
  outcomeText,
}: {
  behaviors: ScarBeat[];
  outcome?: string;
  outcomeText?: string;
}) {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [shown, setShown] = useState(reduced ? behaviors.length : 0);
  useEffect(() => {
    if (reduced || shown >= behaviors.length) return;
    const t = window.setTimeout(() => setShown((s) => s + 1), 1900);
    return () => window.clearTimeout(t);
  }, [shown, behaviors.length, reduced]);
  const done = shown >= behaviors.length;
  return (
    <div data-testid="scar-encounter-player">
      <ScarStageVisual behaviors={behaviors} shown={Math.max(shown, 1)} outcome={outcome} outcomeText={done ? outcomeText : undefined} />
      {!done && (
        <button type="button" className="enc-skip" onClick={() => setShown(behaviors.length)}>
          Skip presentation
        </button>
      )}
      {done && behaviors.length > 0 && (
        <button
          type="button"
          className="enc-skip"
          onClick={() => setShown(reduced ? behaviors.length : 1)}
        >
          Replay presentation
        </button>
      )}
    </div>
  );
}

export type CampBattleVisual = {
  winner?: string;
  rounds?: number;
  losses?: { attacker?: Record<string, number>; defender?: Record<string, number> };
  remaining?: { attacker?: Record<string, number>; defender?: Record<string, number> };
};

/**
 * Camp battle staging from the saved battle result only: approach, impact
 * over the recorded round count, then the recorded winner's aftermath.
 * No per-round events are invented — rounds is a count on the server.
 */
export function CampBattleStage({ battle, youAtk }: { battle: CampBattleVisual; youAtk: boolean }) {
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [phase, setPhase] = useState(reduced ? 2 : 0);
  useEffect(() => {
    if (reduced || phase >= 2) return;
    const t = window.setTimeout(() => setPhase((p) => p + 1), phase === 0 ? 1400 : 1800);
    return () => window.clearTimeout(t);
  }, [phase, reduced]);
  const winnerSide = battle.winner === "draw" ? "draw" : battle.winner;
  const youWon = winnerSide === "attacker" ? youAtk : winnerSide === "defender" ? !youAtk : false;
  const phaseNames = ["Approach", "Impact", "Aftermath"] as const;
  const topLossUnits = (side: Record<string, number> | undefined) =>
    Object.entries(side ?? {}).filter(([, n]) => (n ?? 0) > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const yours = topLossUnits(youAtk ? battle.losses?.attacker : battle.losses?.defender);
  const theirs = topLossUnits(youAtk ? battle.losses?.defender : battle.losses?.attacker);
  return (
    <div className="enc-stage camp-stage" data-testid="camp-battle-stage">
      <div className="enc-camp-phases" aria-hidden="true">
        {phaseNames.map((name, i) => (
          <span key={name} className={`enc-camp-phase${i <= phase ? " active" : ""}`}>{name}</span>
        ))}
      </div>
      <div className={`enc-camp-field phase-${phase}`}>
        <div className="enc-camp-side yours">
          <span className="enc-camp-label">Your company</span>
          {yours.map(([id, n]) => {
            const src = unitArtSrc(id);
            return (
              <span key={id} className="enc-token">
                {src && <img src={src} alt="" draggable={false} />}
                <span className="muted tiny">−{n} {id}</span>
              </span>
            );
          })}
          {!yours.length && <span className="muted tiny">no losses</span>}
        </div>
        <span className="enc-camp-vs" aria-hidden="true">{phase === 1 ? "⚔" : "·"}</span>
        <div className="enc-camp-side theirs">
          <span className="enc-camp-label">Camp defenders</span>
          {theirs.map(([id, n]) => {
            const src = unitArtSrc(id);
            return (
              <span key={id} className="enc-token">
                {src && <img src={src} alt="" draggable={false} />}
                <span className="muted tiny">−{n} {id}</span>
              </span>
            );
          })}
          {!theirs.length && <span className="muted tiny">no losses</span>}
        </div>
      </div>
      <p className="enc-beat" aria-live="polite">
        {phase === 0 && "The companies close on the camp ground."}
        {phase === 1 && `Impact — ${battle.rounds ?? "—"} recorded rounds of fighting.`}
        {phase === 2 &&
          (winnerSide === "draw"
            ? "Neither side held the field — a draw. The losses above are final."
            : youWon
              ? "The camp broke — your company holds the ground. Spoils and any evidence are recorded below."
              : "Your company gave ground — the survivors fall back. Replace the fallen, then scout before returning.")}
      </p>
      {phase < 2 && (
        <button type="button" className="enc-skip" onClick={() => setPhase(2)}>
          Skip presentation
        </button>
      )}
    </div>
  );
}
