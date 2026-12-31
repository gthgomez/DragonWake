import { describe, expect, it } from "vitest";

import {
  dragonSceneArt,
  dragonSceneScale,
  shouldRenderRoostDragon,
} from "./roostPresence";

describe("shouldRenderRoostDragon", () => {
  it("renders a dragon that is present in a known roost", () => {
    expect(shouldRenderRoostDragon({ slot: 7, away: false })).toBe(true);
    expect(shouldRenderRoostDragon({ slot: 0, away: false })).toBe(true);
  });

  it("leaves the roost actually empty when the dragon is away", () => {
    // Home Guard / approaches: no dragon image, no shadow, no fake occupant.
    expect(shouldRenderRoostDragon({ slot: 7, away: true })).toBe(false);
  });

  it("renders nothing when there is no roost slot", () => {
    expect(shouldRenderRoostDragon({ slot: null, away: false })).toBe(false);
    expect(shouldRenderRoostDragon(null)).toBe(false);
    expect(shouldRenderRoostDragon(undefined)).toBe(false);
  });
});

/**
 * Negative controls (DW2.0 P3/P5): these fail if the scene ever again shows
 * a fixed healthy perch sprite regardless of state, or shows any dragon
 * while the real one is away. A file-hash or dimension check cannot catch
 * a wrong pose; the art selection itself is pinned here.
 */
describe("dragonSceneArt / dragonSceneScale", () => {
  it("uses the wounded art for a wounded dragon — never the healthy pose", () => {
    const art = dragonSceneArt({ physicalState: "wounded" });
    expect(art.state).toBe("wounded");
    expect(art.src).toMatch(/injured/);
    expect(art.src).not.toMatch(/vale_drake_roost\.png$/);
  });

  it("uses the healthy roost art for a healthy dragon", () => {
    expect(dragonSceneArt({ physicalState: "healthy" }).src).toMatch(/wyrmling\.png$/);
    expect(dragonSceneArt({}).state).toBe("healthy");
    expect(dragonSceneArt({ lifeStage: "hatchling" }).src).toMatch(/hatchling\.png$/);
    expect(dragonSceneArt({ lifeStage: "hatchling", physicalState: "wounded" }).src).toMatch(/hatchling-injured\.png$/);
  });

  it("scales a hatchling visibly smaller than a grown dragon", () => {
    expect(dragonSceneScale("hatchling")).toBeLessThan(1);
    expect(dragonSceneScale("wyrmling")).toBeGreaterThan(dragonSceneScale("hatchling"));
    expect(dragonSceneScale("wyrmling")).toBeLessThan(1);
    expect(dragonSceneScale(undefined)).toBe(dragonSceneScale("wyrmling"));
  });
});
