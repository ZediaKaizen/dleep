import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const axe = (page: Page) =>
  new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const rootSize = (page: Page) =>
  page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`home fits and passes axe at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect((await axe(page)).violations).toEqual([]);
    for (let i = 0; i < 3; i++) await page.locator('header').getByRole('button', { name: 'Larger text' }).click();
    expect(await rootSize(page)).toBe(24);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
}

test('high contrast passes axe and both settings survive a new page', async ({ page }) => {
  await page.goto('/');
  await page.locator('header').getByRole('switch', { name: 'High contrast' }).click();
  await page.locator('header').getByRole('button', { name: 'Larger text' }).click();
  expect((await axe(page)).violations).toEqual([]);
  await page.goto('/about');
  await expect(page.locator('header').getByRole('switch', { name: 'High contrast' })).toHaveAttribute('aria-checked', 'true');
  expect(await rootSize(page)).toBe(18);
  await page.locator('header').getByRole('button', { name: 'Smaller text' }).click();
  expect(await rootSize(page)).toBe(16);
});

test('the footer tools work and stay in step with the header', async ({ page }) => {
  await page.goto('/');
  await page.locator('footer').getByRole('switch', { name: 'High contrast' }).click();
  await expect(page.locator('header').getByRole('switch', { name: 'High contrast' })).toBeChecked();
  await page.locator('footer').getByRole('button', { name: 'Larger text' }).click();
  expect(await rootSize(page)).toBe(18);
});

test('corrupt saved settings fall back to defaults', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('dleep-tools', '{"size":99,"contrast":'));
  await page.goto('/');
  expect(await rootSize(page)).toBe(16);
  await page.locator('header').getByRole('button', { name: 'Larger text' }).click();
  expect(await rootSize(page)).toBe(18);
});

test('tools still work when storage is blocked', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await page.goto('/');
  await page.locator('header').getByRole('button', { name: 'Larger text' }).click();
  expect(await rootSize(page)).toBe(18);
});

test('skip link is first and moves to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('mobile menu opens, and Escape closes it and returns focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Menu' });
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About Us' });
  await expect(link).toBeHidden();
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(link).toBeVisible();
  expect((await axe(page)).violations).toEqual([]);
  await link.focus();
  await page.keyboard.press('Escape');
  await expect(link).toBeHidden();
  await expect(button).toBeFocused();
});

test('menu is reachable without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'About Us' })).toBeVisible();
  await ctx.close();
});

test('read aloud speaks the page and can be stopped', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any;
    w.spoken = []; w.cancelled = 0;
    w.SpeechSynthesisUtterance = class { constructor(public text: string) {} };
    Object.defineProperty(window, 'speechSynthesis', {
      value: { speak: (u: any) => w.spoken.push(u.text), cancel: () => w.cancelled++, getVoices: () => [] },
    });
  });
  await page.goto('/');
  const button = page.locator('header').getByRole('switch', { name: 'read this page aloud' });
  await button.click();
  expect(await page.evaluate(() => (window as any).spoken.join(' '))).toContain('Empowering a Barrier-Free Nigeria.');
  await expect(button).toBeChecked();
  await button.click();
  await expect(button).not.toBeChecked();
  expect(await page.evaluate(() => (window as any).cancelled)).toBeGreaterThan(0);
});

test('read aloud is hidden without speech support', async ({ page }) => {
  await page.addInitScript(() => { delete (window as any).speechSynthesis; delete (Window.prototype as any).speechSynthesis; });
  await page.goto('/');
  await expect(page.locator('header').getByRole('button', { name: 'Larger text' })).toBeVisible();
  await expect(page.locator('header').getByRole('switch', { name: 'read this page aloud' })).toBeHidden();
});

test('newsletter says plainly that nothing was sent yet', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email address').fill('someone@example.com');
  await page.getByRole('button', { name: 'Subscribe' }).click();
  await expect(page.getByRole('status')).toContainText('Nothing was sent');
  expect(page.url()).not.toContain('someone');
});

test('every internal link on Home leads to a page', async ({ page, request }) => {
  await page.goto('/');
  const hrefs = await page.locator('a[href^="/"]').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))]);
  expect(hrefs.length).toBeGreaterThan(8);
  for (const href of hrefs) expect((await request.get(href)).status(), href).toBe(200);
});

test('preview is kept out of search engines', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  await expect(page.getByText('placeholders').first()).toBeVisible();
});
