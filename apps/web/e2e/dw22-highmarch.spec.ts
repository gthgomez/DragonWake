import { expect, test } from "@playwright/test";

/**
 * DW22 High March — painted world through normal controls.
 * No preview injection: asserts the shipped runtime itself serves the
 * painted terrain/buildings/foundations, a UI build lands and persists
 * across reload, taps stay true at phone width, and a deliberately
 * blocked scene fails the same selection assertion (negative control).
 */
const PHONE = { width: 390, height: 844 };

async function enterFresh(page: import("@playwright/test").Page, name: string) {
  await page.goto("/");
  await page.getByLabel("Display name").fill(name);
  await page.getByRole("button", { name: "Enter realm" }).click();
  await expect(page.locator(".city-scene")).toBeVisible({ timeout: 20_000 });
}

test.describe("DW22 painted castle (normal controls, no preview)", () => {
  test("painted terrain, foundations and stone-tier art load in the shipped runtime", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await enterFresh(page, "Dw22Paint" + Date.now());
    await expect(page.locator(".castle-terrain-plate")).toHaveAttribute(
      "src",
      /\/art\/highmarch\/art\/terrain\/capital\.webp$/,
    );
    // Fresh capital: Forge-Heart (slot 0) and the starter cottage render
    // from the painted kit, empty plots show painted foundation art.
    await expect(page.locator('[data-slot="0"] .scene-building')).toHaveAttribute(
      "data-art-source",
      "highmarch",
    );
    await expect(page.locator('[data-slot="0"] .scene-building')).toHaveAttribute(
      "src",
      /\/art\/highmarch\/art\/stone\/forge_heart\.png$/,
    );
    await expect(page.locator(".scene-foundation-art").first()).toBeVisible();
    // Ambient life is decorative only.
    await expect(page.locator(".scene-ambient")).toHaveCSS("pointer-events", "none");
  });

  test("UI upgrade of Homes shows construction, completes and survives reload", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await enterFresh(page, "Dw22Build" + Date.now());
    // Starter cottage is Homes L1 (slot 1 in the fresh capital).
    const homes = page.locator('[data-slot="1"]');
    await homes.scrollIntoViewIfNeeded();
    await page.locator(".scene-hit").nth(1).click({ force: true });
    const improve = page.getByRole("button", { name: /IMPROVE TO LEVEL 2|UPGRADE.*LEVEL 2|RAISE.*LEVEL 2/i }).first();
    await expect(improve).toBeVisible({ timeout: 10_000 });
    await improve.click();
    // Construction consequence is visible in the world: scaffold art or
    // the scaffold overlay + progress on the plot.
    await expect(
      page.locator('[data-slot="1"] .scene-scaffold-art, [data-slot="1"] .city-scaffold').first(),
    ).toBeVisible({ timeout: 10_000 });
    await homes.scrollIntoViewIfNeeded();
    await page.screenshot({ path: "e2e/artifacts/dw22-construction-390.png" });
    // Completion flips the same plot to L2 in scene and inspector.
    await expect(page.locator('[data-slot="1"]')).toContainText("L2", { timeout: 30_000 });
    await page.reload();
    await expect(page.locator(".city-scene")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[data-slot="1"]')).toContainText("L2", { timeout: 20_000 });
    await page.screenshot({ path: "e2e/artifacts/dw22-upgraded-390.png" });
  });

  test("blocked input fails selection; restoring it makes the same tap pass", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: PHONE, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await enterFresh(page, "Dw22Block" + Date.now());
    const hit = page.locator(".scene-hit").nth(3);
    await hit.scrollIntoViewIfNeeded();
    const box = await hit.boundingBox();
    expect(box).not.toBeNull();
    const cx = box!.x + box!.width / 2;
    const cy = box!.y + box!.height / 2;
    // Negative control: kill scene pointer input in this disposable test.
    await page.evaluate(() => {
      const scene = document.querySelector('[data-testid="castle-scene"]') as HTMLElement;
      scene.dataset.dw22Blocked = "1";
      // The hit spans explicitly re-enable pointer-events, so blocking the
      // scene box alone does nothing (measured). Block the hit layer.
      scene.style.pointerEvents = "none";
      scene.querySelectorAll<HTMLElement>(".scene-hit").forEach((h) => { h.style.pointerEvents = "none"; });
    });
    await page.touchscreen.tap(cx, cy);
    await page.waitForTimeout(400);
    await expect(page.locator('[data-slot="3"]')).not.toHaveAttribute("aria-pressed", "true");
    // Restore: the identical tap now selects plot 3.
    await page.evaluate(() => {
      const scene = document.querySelector('[data-testid="castle-scene"]') as HTMLElement;
      delete scene.dataset.dw22Blocked;
      scene.style.pointerEvents = "";
      scene.querySelectorAll<HTMLElement>(".scene-hit").forEach((h) => { h.style.pointerEvents = ""; });
    });
    await page.touchscreen.tap(cx, cy);
    await expect(page.locator('[data-slot="3"]')).toHaveAttribute("aria-pressed", "true", { timeout: 5_000 });
    await ctx.close();
  });
});
