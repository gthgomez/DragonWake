import { describe, expect, it } from "vitest";
import {
  buildScarComposition,
  scarPreviewForStacks,
  scarPreviewFromComposition,
} from "./scar";

describe("Scar preview derives from the sent company (DW2.1 P4)", () => {
  it("adding reserve men-at-arms changes neither composition nor advice", () => {
    const before = scarPreviewForStacks({ levy: 10, bowman: 10 });
    const after = scarPreviewForStacks({
      levy: 10,
      bowman: 10,
      man_at_arms: 20,
    });
    expect(after.composition).toEqual(before.composition);
    expect(after.composition).toEqual({ levy: 10, bowman: 10 });
    expect(after.warning).toBe(before.warning);
    expect(after.warning).toBe("covered");
    expect(after.meleeMass).toBe(10);
  });

  it("crossing the coverage threshold with a SENT unit flips the warning", () => {
    const covered = scarPreviewForStacks({ levy: 10, bowman: 10 });
    const exposed = scarPreviewForStacks({ levy: 10, bowman: 30 });
    expect(covered.warning).toBe("covered");
    expect(exposed.warning).toBe("exposed-bow-line");
    // The flipped warning is about troops that actually deploy.
    expect(exposed.composition).toEqual({ levy: 10, bowman: 30 });
  });

  it("empty garrison previews empty, scouts are capped at five, reserves excluded", () => {
    expect(scarPreviewForStacks({}).warning).toBe("empty");
    expect(
      buildScarComposition({ scout: 40, knight: 12, levy: 3 }),
    ).toEqual({ levy: 3, scout: 5 });
  });

  it("a sent non-anchor melee unit is unanchored (server beat 1 parity)", () => {
    // Not reachable through today's muster — pinned so the derivation
    // stays honest if the muster ever sends man_at_arms.
    const preview = scarPreviewFromComposition({
      levy: 10,
      bowman: 10,
      man_at_arms: 20,
    });
    expect(preview.warning).toBe("unanchored-column");
    expect(preview.meleeMass).toBe(30);
  });
});
