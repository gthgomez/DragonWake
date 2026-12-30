/**
 * Scar company + preview (DW2.1 P4).
 *
 * One composition value feeds BOTH the preview warning and the Face the
 * Scar submission, so advice can never again be computed from troops
 * that stay home. The DW2.0 bug: the warning added reserve men-at-arms
 * (`cityStacks.man_at_arms`) to melee mass while the muster never sent
 * them — adding 20 reservists flipped the warning with an identical
 * submitted force.
 *
 * Sets mirror the server's authoritative scoring
 * (`apps/server/src/dragons/living.ts` ANCHOR_UNITS / LOOSE_UNITS and
 * `scoreTerritoryEncounter`): anchors are braced spear units, missiles
 * are range-role units, and the beat thresholds are anchor*2 >= melee
 * (wing rush) and anchor*2 >= missile (vane dive). Role pins below are
 * for the units this muster can send; unknown ids count as neither.
 */

/** Braced spear units that anchor the line (server ANCHOR_UNITS). */
export const SCAR_ANCHOR_IDS = [
  "levy",
  "pikeman",
  "shieldman",
  "halberdier",
  "dragon_slayer",
] as const;

/** Range-role units the muster sends behind the anchors. */
export const SCAR_MISSILE_IDS = [
  "bowman",
  "longbowman",
  "crossbowman",
  "heavy_crossbowman",
] as const;

/** Melee-role ids that are NOT anchors (server counts them in meleeMass). */
export const SCAR_MELEE_NON_ANCHOR_IDS = ["man_at_arms", "sapper"] as const;

export type ScarWarning = "empty" | "exposed-bow-line" | "unanchored-column" | "covered";

export type ScarPreview = {
  anchorMass: number;
  missileMass: number;
  meleeMass: number;
  warning: ScarWarning;
};

/**
 * The exact company "Face the Scar" submits: every anchor and missile
 * unit in the capital stacks, plus up to five scouts. Reserves of any
 * other type (men-at-arms, cavalry, …) stay home and must not influence
 * either the preview or the server outcome.
 */
export function buildScarComposition(
  stacks: Record<string, number>,
): Record<string, number> {
  const composition: Record<string, number> = {};
  for (const id of [...SCAR_ANCHOR_IDS, ...SCAR_MISSILE_IDS]) {
    const n = stacks[id] ?? 0;
    if (n > 0) composition[id] = n;
  }
  const scouts = Math.min(5, stacks.scout ?? 0);
  if (scouts > 0) composition.scout = scouts;
  return composition;
}

/** Derive the warning from the SENT composition only — never from stacks. */
export function scarPreviewFromComposition(
  composition: Record<string, number>,
): ScarPreview {
  const sum = (ids: readonly string[]) =>
    ids.reduce((s, id) => s + (composition[id] ?? 0), 0);
  const anchorMass = sum(SCAR_ANCHOR_IDS);
  const missileMass = sum(SCAR_MISSILE_IDS);
  const meleeMass = anchorMass + sum(SCAR_MELEE_NON_ANCHOR_IDS);
  const total = Object.values(composition).reduce((a, b) => a + b, 0);

  let warning: ScarWarning;
  if (total === 0) warning = "empty";
  else if (missileMass > 0 && anchorMass * 2 < missileMass)
    warning = "exposed-bow-line";
  else if (meleeMass > 0 && anchorMass * 2 < meleeMass)
    warning = "unanchored-column";
  else warning = "covered";

  return { anchorMass, missileMass, meleeMass, warning };
}

/** Convenience: preview for a capital's stacks, via the sent composition. */
export function scarPreviewForStacks(
  stacks: Record<string, number>,
): ScarPreview & { composition: Record<string, number> } {
  const composition = buildScarComposition(stacks);
  return { composition, ...scarPreviewFromComposition(composition) };
}
