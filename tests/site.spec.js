// End-to-end tests for the case-study site: open it in a real browser and check what a visitor sees.
const { test, expect } = require('@playwright/test');

test('English page opens with the right title', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page).toHaveTitle(/Luzli/);
});

test('Hebrew page reads right to left', async ({ page }) => {
  await page.goto('/he.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'he');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});

test('the language link goes from English to Hebrew', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('a[href="he.html"]').first().click();
  await expect(page).toHaveURL(/he\.html$/);
});

test('the prediction playground is on the page', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('#playground')).toBeVisible();
});

// Regression test: a review found the heading read as "thatlearns" in accessible text.
test('the main heading keeps the space between its words', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('Designing a planner that learns the student');
});
