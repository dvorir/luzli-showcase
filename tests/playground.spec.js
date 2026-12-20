// Tests for the prediction playground: known inputs must give known estimates.
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/index.html');
});

test('"Steady" gives a narrow range around 4h', async ({ page }) => {
  await page.getByRole('button', { name: 'Steady' }).click();
  await expect(page.locator('#est')).toHaveText('4h  (3.5h–4.5h)');
  await expect(page.locator('#why')).toContainText('Steady history');
});

test('"Getting harder" follows the trend to 5h', async ({ page }) => {
  await page.getByRole('button', { name: 'Getting harder' }).click();
  await expect(page.locator('#est')).toHaveText('5h  (4.5h–6h)');
  await expect(page.locator('#why')).toContainText('clear trend');
});

test('"Easy/hard alternating" falls back to the median with a wide range', async ({ page }) => {
  await page.getByRole('button', { name: 'Easy/hard alternating' }).click();
  await expect(page.locator('#est')).toHaveText('2.5h  (2h–6.5h)');
  await expect(page.locator('#why')).toContainText('median');
});

test('moving a slider updates the estimate and never shows NaN', async ({ page }) => {
  const before = await page.locator('#est').textContent();
  await page.locator('#e3').fill('8');
  await expect(page.locator('#est')).not.toHaveText(before);
  await expect(page.locator('#est')).not.toContainText('NaN');
});
