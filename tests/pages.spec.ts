import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/about', '/programs', '/projects', '/stories', '/contact', '/get-involved', '/donate', '/support-us'];
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations;
const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const path of pages) {
  for (const width of [320, 768, 1440]) {
    test(`${path} fits and passes axe at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      expect(await violations(page)).toEqual([]);
      for (let i = 0; i < 3; i++) await page.locator('header').getByRole('button', { name: 'Larger text' }).click();
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }

  test(`${path} passes axe in high contrast`, async ({ page }) => {
    await page.goto(path);
    await page.locator('header').getByRole('switch', { name: 'High contrast' }).click();
    expect(await violations(page)).toEqual([]);
  });

  test(`${path} has only working links within the site`, async ({ page, request }) => {
    await page.goto(path);
    const hrefs = await page.locator('main a').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))]);
    for (const href of hrefs) {
      if (/^https?:/.test(href)) continue;
      if (href.startsWith('#')) await expect(page.locator(href), href).toHaveCount(1);
      else expect((await request.get(href)).status(), href).toBe(200);
    }
  });
}

for (const [path, button] of [['/contact', 'Send message'], ['/stories', 'Submit story'], ['/get-involved', 'Submit application']]) {
  test(`${path} form explains mistakes and moves to the first one`, async ({ page }) => {
    await page.goto(path);
    const form = page.locator('[data-form]');
    await form.getByRole('button', { name: button }).click();
    const first = form.getByLabel('First name');
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('aria-invalid', 'true');
    await expect(first).toHaveAccessibleDescription('Enter first name.');
    expect(await violations(page)).toEqual([]);
    await first.fill('Ada');
    await expect(first).not.toHaveAttribute('aria-invalid');
    await form.getByLabel('Email address').fill('ada');
    await form.getByRole('button', { name: button }).click();
    await expect(form.getByLabel('Email address')).toHaveAccessibleDescription(/name@example\.com/);
    await expect(form.getByRole('status')).toBeEmpty();
  });
}

for (const path of ['/donate', '/support-us']) {
  test(`the ${path} form takes one amount and says nothing was charged`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('radio', { name: '10,000' })).toBeChecked();
    expect(await violations(page)).toEqual([]);
    await page.getByLabel('Other Amount').fill('7500');
    await expect(page.getByRole('radio', { name: '10,000' })).not.toBeChecked();
    await page.getByRole('button', { name: 'Submit donation' }).click();
    await expect(page.locator('main').getByRole('status')).toContainText('Nothing was charged');
  });
}

test('the menu links to Support Us and the Donate button still opens the original page', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header').getByRole('link', { name: 'Donate' })).toHaveAttribute('href', '/donate');
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Support Us' });
  await link.click();
  await expect(page).toHaveURL(/\/support-us\/?$/);
  await expect(link).toHaveAttribute('aria-current', 'page');
});

test('the contact map points to Awka', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.getByTitle('Map of Awka, Anambra State, Nigeria')).toHaveAttribute('src', /google\.com\/maps\?q=Awka.*output=embed/);
});

test('a complete form says plainly that nothing was sent', async ({ page }) => {
  await page.goto('/contact');
  const form = page.locator('[data-form]');
  await form.getByLabel('First name').fill('Ada');
  await form.getByLabel('Last name').fill('Example');
  await form.getByLabel('Email address').fill('ada@example.com');
  await form.getByLabel('Message').fill('Hello');
  await form.getByRole('button', { name: 'Send message' }).click();
  await expect(form.getByRole('status')).toContainText('Nothing was sent');
  expect(page.url()).not.toContain('Ada');
});

test('a story cannot be submitted without consent', async ({ page }) => {
  await page.goto('/stories');
  const form = page.locator('[data-form]');
  for (const label of ['First name', 'Last name', 'Story title', 'Share Your Story']) await form.getByLabel(label).fill('Example');
  await form.getByLabel('Email address').fill('ada@example.com');
  await form.getByLabel('Story category').selectOption('Other');
  await form.getByRole('button', { name: 'Submit story' }).click();
  await expect(form.getByRole('checkbox')).toBeFocused();
  await expect(form.getByText('Tick this box to continue.')).toBeVisible();
});
