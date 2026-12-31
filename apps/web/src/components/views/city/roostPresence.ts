/**
 * Roost presence — the small, testable rules deciding whether and how the
 * signature dragon is rendered as a physical inhabitant of the scene.
 *
 * A dragon that is away (Home Guard, or not yet present) must leave an
 * actually empty roost; rendering a dimmed dragon there would misrepresent
 * authoritative state. When present, the scene must show the SAME art the
 * roost card shows for this dragon's actual physical state — healthy or
 * wounded — scaled by life stage, so a player can recognize the individual
 * across the scene, the card and reports.
 */
export type RoostPresence = {
  slot: number | null;
  away: boolean;
};

export function shouldRenderRoostDragon(
  presence: RoostPresence | null | undefined,
): boolean {
  return Boolean(presence) && !presence!.away && presence!.slot != null;
}

export type DragonScenePresence = RoostPresence & {
  physicalState?: string | null;
  lifeStage?: string | null;
};

/** The one art choice shared by the scene dragon and the roost card. */
import { dragonArtSrc } from "../../../lib/highMarchArt";

export function dragonSceneArt(dragon: {
  physicalState?: string | null;
  lifeStage?: string | null;
}): { src: string; state: string; fallbackSrc: string } {
  const wounded = dragon.physicalState === "wounded";
  const fallbackSrc = wounded
    ? "/art/dragons/vale_drake/vale_drake_injured.png"
    : "/art/dragons/vale_drake/vale_drake_roost.png";
  // DW22: the same painted individual in scene, roost card and reports.
  // Life stage comes from server state (not the preview's width guess);
  // wounded dragons get the authored injured pose, never the healthy one.
  const src =
    dragonArtSrc({
      archetype: "signature",
      lifeStage: dragon.lifeStage ?? null,
      physicalState: dragon.physicalState ?? null,
      pose: "roost",
    }) ?? fallbackSrc;
  return {
    src,
    state: wounded ? "wounded" : "healthy",
    fallbackSrc,
  };
}

/**
 * A hatchling reads visibly smaller in the roost than a grown dragon.
 * DW22: the wyrmling's authored pose is tall — at scale 1 its head left
 * the scene frame (measured in capture). DW23 P3: 0.72 still grazed the
 * portrait scene top in the PR #25 review;
 * 0.62 keeps the whole grown dragon on the nest with headroom, while
 * staying clearly larger than the hatchling.
 */
export function dragonSceneScale(lifeStage?: string | null): number {
  return lifeStage === "hatchling" ? 0.55 : 0.62;
}
