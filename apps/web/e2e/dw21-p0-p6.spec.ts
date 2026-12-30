import { test, expect, type Page, type TestInfo } from "@playwright/test";

/**
 * DW2.1 regressions (supersedes DW2.0 completion labels).
 *
 * P2 opening/taps: at 390×844 the reviewed build's settlement began at
 * y≈1138. These tests assert the ACTUAL viewport at tap time, that the
 * Forge-Heart is visible on the first phone screen without scrolling,
 * and that taps at hit-centre AND ±16 CSS px horizontally select their
 * own plot at four viewports, fresh and populated. The DW2.0 audit
 * measured 19/48 offset taps selecting a neighbour — centre-only
 * passing is not accepted here.
 *
 * P3 chain (API-accelerated setup, labeled): fresh guest earns nothing
 * (clues [] and "No sign, yet"); one camp victory then yields a
 * clueDrop rendered in the War dispatch, a Bestiary entry carrying
 * lastSeen provenance, a Show-on-Realm jump to that exact tile, and
 * persistence across reload. The unassisted UI journey remains
 * closed-mockup-v1.spec.ts.
 */

const API = process.env.VITE_API_URL ?? "http://localhost:3001";

async function enterRealm(page: Page, name: string): Promise<string> {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByLabel("Display name").fill(name);
  await page.getByRole("button", { name: "Enter realm" }).click();
  await page.getByRole("button", { name: "Castle", exact: true }).waitFor({ timeout: 20_000 });
  const token = await page.evaluate(() => localStorage.getItem("dragonwake_token"));
  if (!token) throw new Error("no session token after entering the realm");
  return token;
}

async function assertViewport(page: Page, w: number, h: number) {
  const actual = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  expect(actual.width, `viewport width must be ${w}`).toBe(w);
  expect(actual.height, `viewport height must be ${h}`).toBe(h);
}

async function tapPlot(page: Page, i: number, dx: number, dy = 0) {
  const hits = page.locator(".scene-hit");
  await hits.nth(i).scrollIntoViewIfNeeded();
  const box = await hits.nth(i).boundingBox();
  expect(box, `hit ${i} must have a box`).toBeTruthy();
  await page.touchscreen.tap(box!.x + box!.width / 2 + dx, box!.y + box!.height / 2 + dy);
  await expect(
    page.locator("button.scene-plot").nth(i),
    `tap (${dx},${dy}) on plot ${i} must select plot ${i}`,
  ).toHaveAttribute("aria-pressed", "true", { timeout: 5_000 });
}

test.describe("DW2.1 P2 kingdom-first opening (390x844)", () => {
  test("settlement + Forge-Heart + next action share the first phone screen", async ({ browser }, testInfo: TestInfo) => {
    test.setTimeout(120_000);
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.setViewportSize({ width: 390, height: 844 });
    await enterRealm(page, `DW21 Open ${Date.now() % 100000}`);
    await page.waitForTimeout(1500);
    await assertViewport(page, 390, 844);

    const forge = page.locator("button.scene-plot").first();
    const box = await forge.boundingBox();
    expect(box).toBeTruthy();
    // No scroll happened: scrollY must be 0 and the citadel inside the fold.
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);
    expect(box!.y, "Forge-Heart top must be in the first screen").toBeLessThan(700);
    expect(box!.y + box!.height).toBeLessThanOrEqual(844);
    // Next useful action visible without scrolling: the objective strip.
    await expect(page.getByText(/Raise Homes beyond the first cottage/).first()).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("p0-fresh-390x844.png") });
    await ctx.close();
  });
});

test.describe("DW2.1 P2 twelve-plot taps: centres and ±16px offsets", () => {
  test("fresh capital at 390x844 and 360x800", async ({ browser }) => {
    test.setTimeout(600_000);
    for (const size of [
      { width: 390, height: 844 },
      { width: 360, height: 800 },
    ]) {
      const ctx = await browser.newContext({
        viewport: size,
        hasTouch: true,
        deviceScaleFactor: 2,
        reducedMotion: "reduce",
      });
      const page = await ctx.newPage();
      await page.setViewportSize(size);
      await enterRealm(page, `DW21 Taps ${size.width} ${Date.now() % 100000}`);
      await assertViewport(page, size.width, size.height);
      const count = await page.locator(".scene-hit").count();
      expect(count).toBeGreaterThanOrEqual(12);

      for (let i = 0; i < count; i++) {
        await assertViewport(page, size.width, size.height);
        await tapPlot(page, i, 0);
      }
      for (let i = 0; i < count; i++) {
        await tapPlot(page, i, -16);
        await tapPlot(page, i, 16);
      }
      await ctx.close();
    }
  });

  test("landscape 915x412 and tablet 1024x768 centres + offsets", async ({ browser }) => {
    test.setTimeout(600_000);
    for (const size of [
      { width: 915, height: 412 },
      { width: 1024, height: 768 },
    ]) {
      const ctx = await browser.newContext({
        viewport: size,
        hasTouch: true,
        reducedMotion: "reduce",
      });
      const page = await ctx.newPage();
      await page.setViewportSize(size);
      await enterRealm(page, `DW21 Wide ${size.width} ${Date.now() % 100000}`);
      await assertViewport(page, size.width, size.height);
      const count = await page.locator(".scene-hit").count();
      expect(count).toBeGreaterThanOrEqual(12);
      for (let i = 0; i < count; i++) {
        await assertViewport(page, size.width, size.height);
        await tapPlot(page, i, 0);
      }
      for (let i = 0; i < count; i++) {
        await tapPlot(page, i, -16);
        await tapPlot(page, i, 16);
      }
      await ctx.close();
    }
  });

  test("populated capital: built plots keep their own centres/offsets at 390x844", async ({ browser }, testInfo: TestInfo) => {
    test.setTimeout(300_000);
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.setViewportSize({ width: 390, height: 844 });
    const token = await enterRealm(page, `DW21 Pop ${Date.now() % 100000}`);
    const me = await (await page.request.get(`${API}/api/v1/me`, {
      headers: { authorization: `Bearer ${token}` },
    })).json();
    const cityId = me.cities[0].id as string;
    // Accelerated setup (API builds): Homes on 1, Barracks 2, Watch 7
    // (Watch needs Dragon Studies 1 — researched first, fast-time).
    const build = async (slotIndex: number, buildingType: string) => {
      for (let attempt = 0; attempt < 20; attempt++) {
        const res = await page.request.post(`${API}/api/v1/cities/${cityId}/buildings`, {
          headers: { authorization: `Bearer ${token}` },
          data: { slotIndex, buildingType },
        });
        if (res.status() < 300) return;
        if (attempt === 19) throw new Error(`build ${buildingType} slot ${slotIndex}: ${await res.text()}`);
        await page.waitForTimeout(1500);
      }
    };
    await build(1, "habitation");
    await build(2, "barracks");
    const research = await page.request.post(`${API}/api/v1/cities/${cityId}/research`, {
      headers: { authorization: `Bearer ${token}` },
      data: { techId: "dragon_studies" },
    });
    expect(research.status(), `research dragon_studies: ${await research.text()}`).toBeLessThan(300);
    for (let attempt = 0; attempt < 40; attempt++) {
      const m = await (await page.request.get(`${API}/api/v1/me`, { headers: { authorization: `Bearer ${token}` } })).json();
      if ((m.cities[0].research?.dragon_studies ?? 0) >= 1) break;
      await page.waitForTimeout(1500);
    }
    await build(7, "skyreost");
    await page.waitForTimeout(1500);
    await assertViewport(page, 390, 844);
    for (const i of [0, 1, 2, 7]) {
      await tapPlot(page, i, 0);
      await tapPlot(page, i, -16);
      await tapPlot(page, i, 16);
    }
    // The Watch inspector is the named structure actually selected.
    await tapPlot(page, 7, 0);
    await expect(page.locator(".city-detail")).toContainText(/Dragon Watch|Watch/i);
    await page.screenshot({ path: testInfo.outputPath("p2-populated-390x844.png") });
    await ctx.close();
  });
});

test.describe("DW2.1 P3 discovery chain (accelerated setup)", () => {
  test("fresh guest has no sign; one earned victory carries evidence end to end", async ({ browser }, testInfo: TestInfo) => {
    test.setTimeout(300_000);
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const token = await enterRealm(page, `DW21 Chain ${Date.now() % 100000}`);
    const auth = { authorization: `Bearer ${token}` };

    // No qualifying report => sign absent (API + Watch copy).
    const clues0 = await (await page.request.get(`${API}/api/v1/dragon/clues`, { headers: auth })).json();
    expect(clues0.clues, "fresh guest must own zero clue types").toEqual([]);
    await page.getByRole("button", { name: "Knowledge", exact: true }).click();
    await expect(page.getByText("No sign, yet")).toBeVisible();
    await page.getByRole("button", { name: "Castle", exact: true }).click();

    // Accelerated: grant troops, march on the weakest camp via API.
    const map = await (await page.request.get(`${API}/api/v1/map/viewport?x0=0&y0=0&x1=39&y1=39`, { headers: auth })).json();
    const camp = map.camps.filter((c: any) => c.level <= 2).sort((a: any, b: any) => a.level - b.level)[0];
    expect(camp, "a level<=2 camp exists").toBeTruthy();
    const me = await (await page.request.get(`${API}/api/v1/me`, { headers: auth })).json();
    const cityId = me.cities[0].id as string;
    const grant = await page.request.post(`${API}/api/v1/admin/grant`, {
      headers: auth,
      data: { units: { levy: 3000 } },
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
    expect(march.status(), "attack march dispatched").toBeLessThan(300);

    // Poll reports until the victory dispatch carrying clueDrop lands.
    let report: any = null;
    for (let attempt = 0; attempt < 60 && !report; attempt++) {
      await page.waitForTimeout(2000);
      const reps = await (await page.request.get(`${API}/api/v1/reports`, { headers: auth })).json();
      report = (reps.reports ?? []).find(
        (r: any) => r.result?.clueDrop && r.result?.battle?.winner === "attacker",
      );
    }
    expect(report, "victory dispatch with clueDrop").toBeTruthy();
    expect(report.result.target.x).toBe(camp.x);
    expect(report.result.target.y).toBe(camp.y);

    // War dispatch renders the same evidence at the same place.
    await page.getByRole("button", { name: /^War/ }).click();
    const clueLine = page.getByTestId("report-clue-drop");
    await expect(clueLine).toBeVisible({ timeout: 20_000 });
    await expect(clueLine).toContainText(report.result.clueDrop.name);
    await expect(clueLine).toContainText(`(${camp.x}, ${camp.y})`);

    // Bestiary carries provenance; Show on Realm lands on that tile.
    await page.getByRole("button", { name: "Knowledge", exact: true }).click();
    const seen = page.getByTestId("bestiary-last-seen").first();
    await expect(seen).toBeVisible({ timeout: 20_000 });
    await expect(seen).toContainText(`(${camp.x}, ${camp.y})`);
    await seen.getByRole("button", { name: "Show on Realm" }).click();
    await expect(page.getByText(new RegExp(`position ${camp.x}, ${camp.y}`))).toBeVisible({ timeout: 20_000 });
    await page.screenshot({ path: testInfo.outputPath("p3-realm-after-locate.png") });

    // Reload persistence: fresh document, same session token.
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Knowledge", exact: true }).click();
    await expect(page.getByTestId("bestiary-last-seen").first()).toBeVisible({ timeout: 20_000 });
    const clues1 = await (await page.request.get(`${API}/api/v1/dragon/clues`, { headers: auth })).json();
    expect(clues1.clues.length).toBeGreaterThanOrEqual(1);
    expect(clues1.clues.every((c: any) => c.count > 0)).toBe(true);
    await ctx.close();
  });
});
