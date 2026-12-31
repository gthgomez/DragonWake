/**
 * DW23 P4: preparation assessment for a camp march.
 *
 * Pure and presentational: it reads ONLY the submitted composition, the
 * camp's public level, and whether the player has scouted. It never
 * exposes hidden defenders (exact garrisons stay behind lookout-gated
 * scout intel) and never changes balance — the server still resolves
 * the battle exactly as before. Bands are rough template ranges from
 * the camp content, labelled as estimates with uncertainty.
 */

export const ANCHOR_UNIT_IDS = ["levy", "pikeman", "shieldman", "halberdier", "dragon_slayer"] as const;
export const MISSILE_UNIT_IDS = ["bowman", "longbowman", "crossbowman", "heavy_crossbowman", "ballista"] as const;
export const LOOSE_UNIT_IDS = ["scout", "mounted_scout", "light_cavalry", "knight", "warhound", "forest_ranger"] as const;

/** Rough defending-power range per camp level (template min–max, content data). */
export const CAMP_POWER_BANDS: Record<number, { low: number; high: number }> = {
  1: { low: 40, high: 60 },
  2: { low: 135, high: 180 },
  3: { low: 420, high: 520 },
  4: { low: 800, high: 1290 },
  5: { low: 1530, high: 2800 },
  6: { low: 2400, high: 5600 },
  7: { low: 4800, high: 7500 },
  8: { low: 11000, high: 15300 },
  9: { low: 18000, high: 34900 },
  10: { low: 57000, high: 63000 },
};

export type PreparationAssessment = {
  totalPower: number;
  totalCount: number;
  anchors: number;
  missiles: number;
  loose: number;
  verdict: "empty" | "outmatched" | "even" | "stronger";
  verdictText: string;
  uncertainty: "high" | "medium" | "low";
  uncertaintyText: string;
  advice: string[];
  /** The one actionable next step, verbatim for the UI. */
  nextStep: string;
};

export function assessPreparation(opts: {
  composition: Record<string, number>;
  powerOf: (unitId: string) => number;
  campLevel: number;
  scouted: boolean;
  scoutStale?: boolean;
}): PreparationAssessment {
  const { composition, powerOf, campLevel, scouted, scoutStale } = opts;
  const entries = Object.entries(composition).filter(([, n]) => (n ?? 0) > 0);
  const totalCount = entries.reduce((s, [, n]) => s + n, 0);
  const totalPower = entries.reduce((s, [id, n]) => s + powerOf(id) * n, 0);
  const sumIds = (ids: readonly string[]) =>
    entries.filter(([id]) => ids.includes(id)).reduce((s, [, n]) => s + n, 0);
  const anchors = sumIds(ANCHOR_UNIT_IDS);
  const missiles = sumIds(MISSILE_UNIT_IDS);
  const loose = sumIds(LOOSE_UNIT_IDS);

  const band = CAMP_POWER_BANDS[Math.min(10, Math.max(1, Math.round(campLevel)))];
  let verdict: PreparationAssessment["verdict"];
  let verdictText: string;
  if (totalCount === 0) {
    verdict = "empty";
    verdictText = "No company is submitted yet — advice follows the force you actually send.";
  } else if (totalPower < band.low) {
    verdict = "outmatched";
    verdictText = `On paper this force (~${Math.round(totalPower)} strength) sits below the rough strength of a level-${campLevel} camp (~${band.low}–${band.high}). Expect heavy losses unless scouting says otherwise.`;
  } else if (totalPower <= band.high) {
    verdict = "even";
    verdictText = `On paper this force (~${Math.round(totalPower)} strength) is inside the rough strength range of a level-${campLevel} camp (~${band.low}–${band.high}) — a real fight either way.`;
  } else {
    verdict = "stronger";
    verdictText = `On paper this force (~${Math.round(totalPower)} strength) exceeds the rough strength range of a level-${campLevel} camp (~${band.low}–${band.high}).`;
  }

  const uncertainty: PreparationAssessment["uncertainty"] = !scouted
    ? "high"
    : scoutStale
      ? "medium"
      : "low";
  const uncertaintyText = !scouted
    ? "You have not scouted this camp: the garrison is unknown, so these bands are guesses. Scout first to replace them with your scouts' report."
    : scoutStale
      ? "Your scout report is stale — the garrison may have changed since. Treat the numbers as approximate."
      : "Your scouts have reported this camp recently — the remaining uncertainty is the fight itself.";

  const advice: string[] = [];
  if (totalCount > 0) {
    if (missiles > 0 && anchors < missiles / 2) {
      advice.push(`Your bow line (${missiles}) outnumbers its spear cover (${anchors}) more than two to one — add anchors, or expect the bowmen to be overrun.`);
    } else if (missiles > 0 && anchors > 0) {
      advice.push("Covers match: spears can shield the bow line while it shoots.");
    }
    if (loose >= Math.max(1, totalCount / 3) && totalCount >= 3) {
      advice.push("A third or more of this force is loose mounted troops — fast, but they scatter when the fight turns. Anchors hold ground longer.");
    }
    if (anchors === 0 && missiles === 0 && loose === 0) {
      advice.push("This force has no anchors, bowmen, or mounted screen — only support companies. It cannot hold a line.");
    }
    if (verdict === "outmatched") {
      advice.push("Add companies (note: only the submitted force counts — reserves staying home do not help) or pick a softer camp.");
    }
  }

  const nextStep = !scouted
    ? "Scout this camp first (Send scouts below), then adjust the march and confirm."
    : verdict === "empty"
      ? "Muster companies below — advice will follow the force you submit."
      : verdict === "outmatched"
        ? "Strengthen the submitted force with anchors, or choose a softer camp at a nearby position."
        : "Confirm the attack when ready — or scout again if the report ages.";

  return { totalPower, totalCount, anchors, missiles, loose, verdict, verdictText, uncertainty, uncertaintyText, advice, nextStep };
}

export type PreparationPreset = "spears-first" | "bows-covered" | "all-companies";

/**
 * Deterministic presets over owned stacks (clamped to what is owned).
 * "all-companies" submits everything mustered; the others shape the line.
 */
export function presetComposition(
  stacks: Record<string, number>,
  preset: PreparationPreset,
): Record<string, number> {
  const owned = (ids: readonly string[]) =>
    ids.map((id) => [id, Math.max(0, stacks[id] ?? 0)] as const).filter(([, n]) => n > 0);
  const out: Record<string, number> = {};
  if (preset === "all-companies") {
    for (const [id, n] of Object.entries(stacks)) if (n > 0) out[id] = n;
    return out;
  }
  const anchors = owned(ANCHOR_UNIT_IDS);
  const missiles = owned(MISSILE_UNIT_IDS);
  if (preset === "spears-first") {
    for (const [id, n] of anchors) out[id] = n;
    for (const [id, n] of missiles) out[id] = Math.min(n, Math.max(0, anchors.reduce((s, [, c]) => s + c, 0)));
  } else {
    // bows-covered: bowmen limited to twice the anchor count so the
    // screen can plausibly cover them; all anchors submitted.
    const anchorTotal = anchors.reduce((s, [, c]) => s + c, 0);
    for (const [id, n] of anchors) out[id] = n;
    let budget = anchorTotal * 2;
    for (const [id, n] of missiles) {
      const take = Math.min(n, Math.max(0, budget));
      if (take > 0) out[id] = take;
      budget -= take;
    }
    if (Object.keys(out).length === 0) {
      for (const [id, n] of missiles) out[id] = n;
    }
  }
  return out;
}
