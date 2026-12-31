import { describe, expect, it } from "vitest";
import { assessPreparation, presetComposition } from "./preparation";

// Power values mirror packages/content/data/units.json (levy 1, pikeman 2,
// bowman 1, man-at-arms 3, knight 6 in content order used by tests below).
const POWER: Record<string, number> = {
  levy: 1, pikeman: 2, shieldman: 3, bowman: 1, longbowman: 4, crossbowman: 3,
  man_at_arms: 3, knight: 6, light_cavalry: 3, scout: 1,
};
const powerOf = (id: string) => POWER[id] ?? 1;

describe("assessPreparation (DW23 P4)", () => {
  it("holds the submitted army fixed while reserves vary", () => {
    const submitted = { levy: 50, bowman: 30 };
    const a = assessPreparation({ composition: submitted, powerOf, campLevel: 2, scouted: true });
    // Reserves are not an input at all: a different home garrison with the
    // same submitted force must yield the identical assessment.
    const b = assessPreparation({ composition: { ...submitted }, powerOf, campLevel: 2, scouted: true });
    expect(b).toEqual(a);
    expect(a.totalCount).toBe(80);
  });

  it("changes advice across a real tactical threshold", () => {
    const covered = assessPreparation({
      composition: { pikeman: 40, bowman: 40 }, powerOf, campLevel: 2, scouted: true,
    });
    const exposed = assessPreparation({
      composition: { pikeman: 10, bowman: 80 }, powerOf, campLevel: 2, scouted: true,
    });
    expect(covered.advice.join(" ")).not.toContain("outnumbers its spear cover");
    expect(exposed.advice.join(" ")).toContain("outnumbers its spear cover");
    expect(exposed.nextStep).toBeTruthy();
  });

  it("verdict follows the force sent, not the camp alone", () => {
    const small = assessPreparation({ composition: { levy: 20 }, powerOf, campLevel: 3, scouted: true });
    const large = assessPreparation({
      composition: { pikeman: 200, bowman: 100, man_at_arms: 50 }, powerOf, campLevel: 3, scouted: true,
    });
    expect(small.verdict).toBe("outmatched");
    expect(["even", "stronger"]).toContain(large.verdict);
  });

  it("never claims hidden defenders: unscouted means high uncertainty", () => {
    const a = assessPreparation({ composition: { levy: 100 }, powerOf, campLevel: 2, scouted: false });
    expect(a.uncertainty).toBe("high");
    expect(a.uncertaintyText).toContain("unknown");
    expect(a.nextStep).toContain("Scout");
    const stale = assessPreparation({ composition: { levy: 100 }, powerOf, campLevel: 2, scouted: true, scoutStale: true });
    expect(stale.uncertainty).toBe("medium");
  });

  it("empty submission says so plainly", () => {
    const a = assessPreparation({ composition: {}, powerOf, campLevel: 1, scouted: true });
    expect(a.verdict).toBe("empty");
    expect(a.nextStep).toContain("Muster");
  });
});

describe("presetComposition (DW23 P4)", () => {
  const stacks = { levy: 100, pikeman: 50, bowman: 80, longbowman: 40, knight: 10 };
  it("spears-first submits all anchors and caps bows at anchor count", () => {
    const p = presetComposition(stacks, "spears-first");
    expect(p.levy).toBe(100);
    expect(p.pikeman).toBe(50);
    expect((p.bowman ?? 0) + (p.longbowman ?? 0)).toBeLessThanOrEqual(150);
    expect(p.knight).toBeUndefined();
  });
  it("bows-covered keeps bowmen within twice the anchors", () => {
    const p = presetComposition(stacks, "bows-covered");
    const anchors = (p.levy ?? 0) + (p.pikeman ?? 0);
    const bows = (p.bowman ?? 0) + (p.longbowman ?? 0);
    expect(bows).toBeLessThanOrEqual(anchors * 2);
  });
  it("all-companies submits everything owned, clamped at ownership", () => {
    expect(presetComposition(stacks, "all-companies")).toEqual(stacks);
    expect(presetComposition({ levy: 0 }, "spears-first")).toEqual({});
  });
});
