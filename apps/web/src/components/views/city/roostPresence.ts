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
export function dragonSceneArt(dragon: {
  physicalState?: string | null;
}): { src: string; state: string } {
  const wounded = dragon.physicalState === "wounded";
  return {
    src: wounded
      ? "/art/dragons/vale_drake/vale_drake_injured.png"
      : "/art/dragons/vale_drake/vale_drake_roost.png",
    state: wounded ? "wounded" : "healthy",
  };
}

/** A hatchling reads visibly smaller in the roost than a grown dragon. */
export function dragonSceneScale(lifeStage?: string | null): number {
  return lifeStage === "hatchling" ? 0.55 : 1;
}
