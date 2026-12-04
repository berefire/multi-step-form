import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function fillPersonalInfo(page) {
  await page.getByLabel("Name").fill("Stephen King");
  await page.getByLabel("Email Address").fill("stephenking@lorem.com");
  await page.getByLabel("Phone Number").fill("+1 234 567 890");
}

async function next(page) {
  await page.getByRole("button", { name: /next step/i }).click();
}

async function waitForAnimations(page) {
    await page.evaluate(() => 
    Promise.all(document.getAnimations().map((animation) => animation.finished))
    );
}

test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

test("completes the whole flow", async ({ page }) => {
  await fillPersonalInfo(page);
  await next(page);

  await page.getByRole("radio", { name: /pro/i }).check({ force: true });
  await page.getByRole("switch", { name: /yearly billing/i }).click();
  await next(page);

  await page.getByRole("checkbox", { name: /online service/i }).check({ force: true });
  await page.getByRole("checkbox", { name: /larger storage/i }).check({ force: true });
  await next(page);

  await expect(page.getByRole("heading", { name: "Finishing up" })).toBeVisible();
  await expect(page.getByText("+$180/yr")).toBeVisible();

  await page.getByRole("button", { name: /confirm/i }).click();

  await expect(page.getByRole("heading", { name: "Thank you!" })).toBeFocused();
});

test("shows errors and does not advance with empty fields", async ({ page }) => {
  await next(page);

  await expect(page.getByText("This field is required")).toHaveCount(3);
  await expect(page.getByLabel("Name")).toBeFocused();
  await expect(page.getByRole("heading", { name: "Personal info" })).toBeVisible();
});

test("shows exactly one attribution", async ({ page }) => {
  const visibleLinks = page
    .getByRole("link", { name: /frontend mentor/i })
    .filter({ visible: true });

  await expect(visibleLinks).toHaveCount(1);
});

test("the navigation bar does not cover the content on the last step", async ({ page }) => {
  await fillPersonalInfo(page);
  await next(page);
  await next(page);
  await page.getByRole("checkbox", { name: /online service/i }).check({ force: true });
  await next(page);

  const total = page.getByText("+$10/mo", { exact: true }); // 9 + 1
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

  const totalBox = await total.boundingBox();
  const confirmBox = await page.getByRole("button", { name: /confirm/i }).boundingBox();

  expect(totalBox.y + totalBox.height).toBeLessThanOrEqual(confirmBox.y);
});

test("respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await fillPersonalInfo(page);
  await next(page);

  const animation = await page
    .getByRole("heading", { name: "Select your plan" })
    .evaluate((el) => getComputedStyle(el.closest("[style]")).animationName);

  expect(animation).not.toBe("step-in");
});

test.describe("accessibility", () => {
  test("first step has no violations", async ({ page }) => {
    await waitForAnimations(page);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });

  test("first step with errors has no violations", async ({ page }) => {
    await next(page);
    await waitForAnimations(page);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
});