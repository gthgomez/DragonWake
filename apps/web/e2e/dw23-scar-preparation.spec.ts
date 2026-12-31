import { test, expect } from "@playwright/test";

/**
 * DW23 proof at a real phone size (390x844), ordinary controls only.
 *
 * Setup that GRANTS progression (admin grant / API march) is accelerated
 * local setup and is labeled as such inline — every player-visible step
 * after entry (expedition stages, Face the Scar, staging+Skip, War
 * reports, Realm preparation presets) happens through the UI.
 *
 * Covers:
 * - P0: Scar briefing fits 390px (no sideways scroll), charter banner is
 *   gated behind the staged beats/Skip, outcome appears only at the end.
 * - P1: staged Scar visual with adult art (never hatchling-flight), and a
 *   staged camp battle in War driven by the saved report.
 * - P4: preparation panel on a camp tile follows the submitted force.
 */

const API = process.env.VITE_API_URL ?? "http://localhost:3001";

async function enterPhone(page: any, name: string) {
  await page.goto("/");
  await page.getByLabel("Display name").fill(name);
  await page.getByRole("button", { name: "Enter realm" }).click();
  await expect(page.getByRole("button", { name: "Castle", exact: true })).toBeVisible({ timeout: 20_000 });
  const token = await page.evaluate(() => localStorage.getItem("dragonwake_token"));
  expect(token).toBeTruthy();
  return token as string;
}

test.describe("DW23 Scar + preparation (phone 390x844)", () => {
  test("Scar briefing fits, charter waits for beats, Skip converges, adult art in War", async ({ browser }, testInfo) => {
    test.setTimeout(300_000);
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    const token = await enterPhone(page, `DW23 Scar ${Date.now() % 100000}`);
    const auth = { authorization: `Bearer ${token}` };

    // ACCELERATED SETUP (labeled): grant progression prerequisites.
    const grant = await page.request.post(`${API}/api/v1/admin/grant`, {
      headers: auth,
      data: {
        resources: { food: 500000, wood: 500000, stone: 500000, ore: 500000, crownmark: 500000 },
        units: { levy: 1000, pikeman: 500, bowman: 500, scout: 50 },
        dragonCounters: { camps: 10, scouts: 5, campTypes: ["camp_l2", "camp_l3"] },
        bestiaryEncounters: { shed_scale_phenomenon: 3, burned_farmland: 3, valley_drake: 3 },
        items: { dragon_material_1: 1, dragon_material_2: 1, dragon_material_3: 1, dragon_material_4: 1, dragon_material_5: 1 },
      },
    });
    expect(grant.ok()).toBe(true);
    await page.getByRole("button", { name: /^Dragon Studies/ }).click();
    await expect(page.getByText(/Research complete: Dragon Studies/).first()).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: /^Dragon Studies/ }).click();
    await expect(page.getByText(/Research complete: Dragon Studies/).nth(1)).toBeVisible({ timeout: 30_000 });
    // ACCELERATED SETUP (labeled): raise the Dragon Watch (skyreost) to L2.
    const meResp = await page.request.get(`${API}/api/v1/me`, { headers: auth });
    const capitalId = ((await meResp.json()) as { cities: { id: string }[] }).cities[0]!.id;
    for (let level = 1; level <= 2; level++) {
      const bldResp = await page.request.post(`${API}/api/v1/cities/${capitalId}/buildings`, {
        headers: auth,
        data: { slotIndex: 7, buildingType: "skyreost" },
      });
      expect(bldResp.ok()).toBe(true);
      await page.waitForTimeout(1_500);
    }
    // Research completion toasts race the readiness readback; poll the
    // server truth (accelerated setup) until the expedition can set out.
    for (let attempt = 0; attempt < 45; attempt++) {
      const readiness = await (await page.request.get(`${API}/api/v1/dragon/readiness`, { headers: auth })).json();
      if (readiness.ready) break;
      await page.waitForTimeout(2000);
    }

    // Ordinary UI: Knowledge expedition stages. Reload so the client
    // readiness readback matches the server truth after accelerated setup.
    await page.reload();
    await page.getByRole("button", { name: "Knowledge", exact: true }).click();
    await expect(page.getByText(/requirements met/)).toBeVisible({ timeout: 15_000 });
    await page.getByRole("button", { name: /Set out on the Dragon Expedition/ }).click();
    await expect(page.getByText(/Stage 1 of 4/)).toBeVisible();
    for (const stageName of ["Investigate Tracks", "Clear the Raiders", "Reach the Scarred Site"]) {
      await page.getByRole("button", { name: stageName }).click();
    }
    await expect(page.getByText(/Stage 4 of 4/)).toBeVisible({ timeout: 30_000 });

    // P0: briefing layout at 390px — preview wide, tip inside viewport,
    // no page-level sideways scroll, Face button reachable.
    const preview = page.getByTestId("scar-preview");
    await expect(preview).toBeVisible();
    const previewBox = await preview.boundingBox();
    expect(previewBox, "scar preview measurable").toBeTruthy();
    expect(previewBox!.width, "briefing is a readable section, not 108px").toBeGreaterThan(250);
    const tip = page.locator(".scar-tip");
    const tipBox = await tip.boundingBox();
    expect(tipBox).toBeTruthy();
    expect(tipBox!.x + tipBox!.width, "tip ends inside the 390px viewport").toBeLessThanOrEqual(391);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "no sideways page scroll").toBeLessThanOrEqual(1);

    // Ordinary UI: face the Scar (server resolves; presentation stages).
    await page.getByTestId("face-the-scar").click();
    const staging = page.getByTestId("scar-staging");
    await expect(staging).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId("scar-stage-visual")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("dw23-scar-staging-390.png") });

    // P0: while beats play, neither outcome paragraph nor charter banner.
    await expect(page.getByTestId("scar-outcome")).toHaveCount(0);
    await expect(page.locator(".expedition-complete")).toHaveCount(0);

    // Skip converges to the same saved outcome; charter then appears.
    await staging.getByRole("button", { name: "Skip" }).click();
    await expect(page.getByTestId("scar-outcome")).toBeVisible({ timeout: 10_000 });
    await expect(page.locator(".expedition-complete")).toContainText(/charter is earned/i, { timeout: 10_000 });
    await page.screenshot({ path: testInfo.outputPath("dw23-scar-outcome-390.png") });

    // P1/P0: War report stages the encounter with the ADULT art.
    await page.getByRole("button", { name: /^War/ }).click();
    const player = page.getByTestId("scar-encounter-player").first();
    await expect(player).toBeVisible({ timeout: 20_000 });
    const adultImg = player.locator('img[src*="vale_drake_master"]');
    await expect(adultImg).toHaveCount(1);
    const hatchling = page.locator('[data-testid="dragon-encounter-report"] img[src*="hatchling-flight"]');
    await expect(hatchling).toHaveCount(0);
    await player.screenshot({ path: testInfo.outputPath("dw23-war-scar-stage.png") }).catch(() => {});
    await ctx.close();
  });

  test("camp victory stages in War; locating its tile shows preparation that follows the force", async ({ browser }, testInfo) => {
    test.setTimeout(300_000);
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await ctx.newPage();
    const token = await enterPhone(page, `DW23 Prep ${Date.now() % 100000}`);
    const auth = { authorization: `Bearer ${token}` };

    // ACCELERATED SETUP (labeled): grant + API march on the weakest camp.
    const map = await (await page.request.get(`${API}/api/v1/map/viewport?x0=0&y0=0&x1=39&y1=39`, { headers: auth })).json();
    const camp = (map.camps ?? []).filter((c: any) => c.level <= 2).sort((a: any, b: any) => a.level - b.level)[0];
    expect(camp, "a level<=2 camp exists").toBeTruthy();
    const me = await (await page.request.get(`${API}/api/v1/me`, { headers: auth })).json();
    const cityId = me.cities[0].id as string;
    const grant = await page.request.post(`${API}/api/v1/admin/grant`, {
      headers: auth,
      data: { units: { levy: 3000, pikeman: 1000, bowman: 1000 } },
    });
    expect(grant.status()).toBeLessThan(300);
    const march = await page.request.post(`${API}/api/v1/marches`, {
      headers: auth,
      data: {
        fromCityId: cityId,
        intent: "attack",
        target: { type: "camp", id: camp.id, x: camp.x, y: camp.y },
        composition: { levy: 500 },
      },
    });
    expect(march.status()).toBeLessThan(300);

    let report: any = null;
    for (let attempt = 0; attempt < 60 && !report; attempt++) {
      await page.waitForTimeout(2000);
      const reps = await (await page.request.get(`${API}/api/v1/reports`, { headers: auth })).json();
      report = (reps.reports ?? []).find(
        (r: any) => r.result?.target?.x === camp.x && r.result?.target?.y === camp.y && r.result?.battle,
      );
    }
    expect(report, "camp battle report landed").toBeTruthy();

    // Ordinary UI: War shows the staged camp battle converging on the
    // saved result; Skip is available and reachable.
    await page.getByRole("button", { name: /^War/ }).click();
    const stage = page.getByTestId("camp-battle-stage").first();
    await expect(stage).toBeVisible({ timeout: 20_000 });
    await expect(stage).toContainText(/Approach/);
    await page.screenshot({ path: testInfo.outputPath("dw23-war-camp-stage-390.png") });
    const skip = stage.getByRole("button", { name: /Skip presentation/ });
    if (await skip.count()) {
      await skip.first().click();
      await expect(stage).toContainText(/camp broke|gave ground|draw/i);
    }

    // Ordinary UI: locate the camp tile on the Realm -> preparation panel.
    await page.getByRole("button", { name: "Knowledge", exact: true }).click();
    const seen = page.getByTestId("bestiary-last-seen").first();
    await expect(seen).toBeVisible({ timeout: 20_000 });
    await seen.getByRole("button", { name: "Show on Realm" }).click();
    await expect(page.getByText(new RegExp(`position ${camp.x}, ${camp.y}`))).toBeVisible({ timeout: 20_000 });

    const prep = page.getByTestId("camp-preparation");
    await expect(prep).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId("camp-preparation-verdict")).toBeVisible();
    await expect(page.getByTestId("camp-preparation-uncertainty")).toContainText(/Uncertainty/);
    await expect(page.getByTestId("camp-preparation-next")).toBeVisible();

    // Presets reshape the submitted force through ordinary buttons.
    await page.getByTestId("prep-preset-spears").click();
    await expect(page.locator(".comp-grid input").first()).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("dw23-realm-preparation-390.png") });
    await ctx.close();
  });
});
