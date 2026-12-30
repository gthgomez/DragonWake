import { test, expect, type Page } from "@playwright/test";

/**
 * DW2.0 P0/P5 regressions.
 *
 * - Forge-Heart: every entry point agrees on cost/duration/eligibility.
 *   The inspector must show the true Keep cost (never the old 200/200
 *   generic offer), queue exactly once, and survive reload as busy.
 * - Twelve-plot touch truth at real phone sizes: the ACTUAL viewport is
 *   asserted immediately before tapping (the old openScene helper silently
 *   reset phones to 1672x941). Hit centres must select their own plot —
 *   including Homes, whose centre used to sit under the HUD brand layer
 *   and select an empty neighbour.
 * - Negative controls a dimension/hash check cannot catch: the playable
 *   backdrop contains no painted-plate <img>, and a fresh guest (no
 *   signature dragon) shows no scene dragon at all.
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

async function assertViewport(page: Page, width: number, height: number) {
  const actual = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));
  expect(actual.width, `viewport width must be ${width} at tap time`).toBe(width);
  expect(actual.height, `viewport height must be ${height} at tap time`).toBe(height);
}

async function apiJson(page: Page, token: string, method: "get" | "post", path: string, data?: unknown) {
  const res = await page.request[method](`${API}/api/v1${path}`, {
    headers: { authorization: `Bearer ${token}` },
    data,
  });
  return { status: res.status(), body: (await res.json().catch(() => ({}))) as any };
}

test.describe("DW2.0 P0 Forge-Heart truth", () => {
  test("inspector queues the dedicated Keep action once at the true cost, busy survives reload", async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    const token = await enterRealm(page, `DW2 Keep ${Date.now() % 1000000}`);

    // Default inspector is the Forge-Heart: true L2 cost, never 200/200.
    const detail = page.locator(".city-detail");
    await expect(detail).toContainText("Forge-Heart");
    await expect(detail).toContainText("1,000");
    await expect(detail).toContainText("600");
    await expect(detail.getByRole("button", { name: /Improve to level 2/ })).toHaveCount(0);
    const upgradeBtn = detail.getByRole("button", { name: /Upgrade Forge-Heart to level 2/ });
    await expect(upgradeBtn).toBeVisible();
    await expect(upgradeBtn).toBeEnabled();

    const meBefore = await apiJson(page, token, "get", "/me");
    const cityId = meBefore.body.cities[0].id as string;
    const before = meBefore.body.cities[0].resources;

    await upgradeBtn.click();
    await expect(page.locator(".toast", { hasText: "Forge-Heart upgrade queued" })).toBeVisible({ timeout: 15_000 });

    const queues = await apiJson(page, token, "get", `/cities/${cityId}/queues`);
    const running = (queues.body.jobs ?? []).filter((j: any) => j.status === "running" && j.kind === "build");
    expect(running).toHaveLength(1);
    expect(running[0].payload.buildingType).toBe("forge_heart");
    expect(running[0].payload.upgradeTo).toBe(2);

    const meAfter = await apiJson(page, token, "get", "/me");
    const after = meAfter.body.cities[0].resources;
    expect(before.food - after.food).toBe(1000);
    expect(before.wood - after.wood).toBe(1000);
    expect(before.stone - after.stone).toBe(600);
    expect(before.crownmark - after.crownmark).toBe(200);

    // The generic endpoint agrees: busy, no second charge.
    const busy = await apiJson(page, token, "post", `/cities/${cityId}/buildings`, {
      slotIndex: 0,
      buildingType: "forge_heart",
    });
    expect(busy.status).toBe(400);
    expect(JSON.stringify(busy.body)).toMatch(/SLOT_BUSY|already in progress/);

    // Fresh page load (reload semantics): still exactly one running Keep
    // job, inspector reports busy. A new page is used rather than an
    // in-page reload — same persisted-state proof.
    await page.close();
    const page2 = await page.context().newPage();
    await page2.goto("/", { waitUntil: "domcontentloaded" });
    await page2.getByRole("button", { name: "Castle", exact: true }).waitFor({ timeout: 20_000 });
    const queues2 = await apiJson(page2, token, "get", `/cities/${cityId}/queues`);
    const running2 = (queues2.body.jobs ?? []).filter((j: any) => j.status === "running" && j.kind === "build");
    expect(running2).toHaveLength(1);
    await expect(page2.locator(".city-detail")).toContainText(/Improving to level 2|remaining/);
    await page2.close();
  });
});

test.describe("DW2.0 P5 twelve-plot taps at real viewports", () => {
  test("every hit centre selects its own plot at 390x844 and 360x800", async ({ browser }) => {
    test.setTimeout(300_000);
    const name = `DW2 Taps ${Date.now() % 1000000}`;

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
      const token = await enterRealm(page, `${name} ${size.width}`);
      expect(token).toBeTruthy();
      await assertViewport(page, size.width, size.height);

      // Negative control: fresh capital has no painted plate and no dragon.
      await expect(page.locator('img[src*="environment_plate"]')).toHaveCount(0);
      await expect(page.getByTestId("scene-dragon")).toHaveCount(0);

      const hits = page.locator(".scene-hit");
      const count = await hits.count();
      expect(count).toBeGreaterThanOrEqual(12);

      for (let i = 0; i < count; i++) {
        await hits.nth(i).scrollIntoViewIfNeeded();
        await assertViewport(page, size.width, size.height);
        const box = await hits.nth(i).boundingBox();
        expect(box, `hit ${i} must have a box at ${size.width}px`).toBeTruthy();
        // 44x44 CSS px touch contract on the hit region itself.
        expect(box!.width).toBeGreaterThanOrEqual(44);
        expect(box!.height).toBeGreaterThanOrEqual(44);
        await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
        await expect(
          page.locator("button.scene-plot").nth(i),
          `centre tap ${i} at ${size.width}px must select plot ${i}`,
        ).toHaveAttribute("aria-pressed", "true");
      }

      // Named alternative to map selection still works after tap play.
      await page.getByLabel("Structures", { exact: true }).selectOption({ index: 0 });
      await expect(page.locator(".city-detail h4").first()).toContainText("Forge-Heart");
      await ctx.close();
    }
  });

  test("landscape 915x412: hit centres select their own plots", async ({ browser }) => {
    test.setTimeout(240_000);
    const ctx = await browser.newContext({
      viewport: { width: 915, height: 412 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    const page = await ctx.newPage();
    await page.setViewportSize({ width: 915, height: 412 });
    await enterRealm(page, `DW2 Land ${Date.now() % 1000000}`);
    await assertViewport(page, 915, 412);
    const hits = page.locator(".scene-hit");
    const count = await hits.count();
    expect(count).toBeGreaterThanOrEqual(12);
    for (let i = 0; i < count; i++) {
      await hits.nth(i).scrollIntoViewIfNeeded();
      await assertViewport(page, 915, 412);
      const box = await hits.nth(i).boundingBox();
      expect(box).toBeTruthy();
      await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await expect(page.locator("button.scene-plot").nth(i)).toHaveAttribute("aria-pressed", "true");
    }
    await ctx.close();
  });
});
