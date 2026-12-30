import { describe, expect, it } from "vitest";

import {
  canAfford,
  costText,
  formatIntel,
  formatIntelForPlayer,
  keepUpgradeCost,
  keepUpgradeSeconds,
  resourceShortfall,
  shortfallText,
} from "./format";
import type { Resources } from "./types";

const res: Resources = { food: 300, wood: 10, stone: 0, ore: 0, crownmark: 0 };

describe("availability helpers", () => {
  it("lists only the resources the player cannot cover", () => {
    expect(resourceShortfall(res, { food: 500, wood: 40, stone: 0 })).toEqual([
      { resource: "food", have: 300, need: 500 },
      { resource: "wood", have: 10, need: 40 },
    ]);
  });

  it("formats a shortfall line with have / need", () => {
    expect(shortfallText(res, { food: 500 })).toBe("food 300 / 500");
    expect(shortfallText(res, { food: 100 })).toBe("");
  });

  it("formats a full cost line, skipping zero costs", () => {
    expect(costText({ food: 500, wood: 0, crownmark: 3 })).toBe(
      "500 food · 3 crownmarks",
    );
  });

  it("agrees with canAfford on the same inputs", () => {
    expect(canAfford(res, { food: 500 })).toBe(false);
    expect(canAfford(res, { food: 100 })).toBe(true);
  });
});

/**
 * P0 pin: the client Keep numbers must equal the server's single calculation
 * (apps/server/src/world.ts keepUpgradeCost). Reaching L2 is 1000/1000/600/200
 * over about 180s — never the old generic 200 food / 200 wood fallback.
 */
describe("Forge-Heart Keep cost mirror (P0)", () => {
  it("matches the server formula for L2 and beyond", () => {
    expect(keepUpgradeCost(2)).toEqual({ food: 1000, wood: 1000, stone: 600, crownmark: 200 });
    expect(keepUpgradeCost(5)).toEqual({ food: 2500, wood: 2500, stone: 1500, crownmark: 500 });
    expect(keepUpgradeSeconds(2)).toBe(180);
    expect(keepUpgradeSeconds(10)).toBe(900);
  });
});

describe("intel formatting", () => {
  it("formats a known intel kind unchanged", () => {
    expect(
      formatIntel({
        kind: "camp",
        level: 4,
        threatBand: "high",
        exampleComp: "3 spears",
      }),
    ).toBe("Level 4 camp · threat high · mustering roughly 3 spears");
    expect(
      formatIntelForPlayer({
        kind: "wilderness",
        resourceType: "iron_hills",
        level: 2,
      }),
    ).toBe("Iron Hills (level 2) · unclaimed");
  });

  it("DW2.1 P5: city intel surfaces the nested dragon read (Fen Wyrm away/home)", () => {
    const text = formatIntel({
      kind: "city",
      cityName: "Brinehold",
      ownerName: "Warden",
      defensePosture: "open",
      troopCount: 12,
      dragon: {
        kind: "fen_wyrm",
        summary: "The Fen Wyrm is away from Brinehold — coiled at the crossing.",
        away: true,
        raidWindow: true,
      },
    });
    expect(text).toContain("Fen Wyrm is away");
    expect(formatIntelForPlayer({ kind: "city", dragon: { summary: "x" } })).toContain("x");
  });

  it("falls back to the server summary for an unknown kind", () => {
    const payload = { kind: "empty", summary: "Nothing but dust here." };
    expect(formatIntel(payload)).toBe("");
    expect(formatIntelForPlayer(payload)).toBe("Nothing but dust here.");
  });

  it("never renders raw JSON for unknown array or object kinds", () => {
    const unknownObject = { kind: "mystery", secretId: "abc123" };
    expect(formatIntelForPlayer(unknownObject)).toBe("");
    expect(formatIntelForPlayer(unknownObject)).not.toContain("secretId");

    const unknownArray = [{ kind: "mystery", secretId: "abc123" }];
    expect(formatIntelForPlayer(unknownArray)).toBe("");

    expect(formatIntelForPlayer(42)).toBe("");
    expect(formatIntelForPlayer(null)).toBe("");
  });
});
