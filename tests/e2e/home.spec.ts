import {test, expect} from '@playwright/test';

test('home runs five full screens and the full-width header hides down and returns up', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/en');
  const header = page.locator('header');
  await expect(header).not.toHaveAttribute('data-hidden', '');
  await expect(header).toHaveAttribute('data-tone', 'dark');
  const bar = (await header.boundingBox())!;
  expect(bar.x).toBe(0);
  expect(bar.y).toBe(0);
  expect(bar.width).toBe(1440);
  for (const id of ['#top', '#body', '#equipment', '#featured', '#closing']) {
    const height = await page.locator(id).evaluate(el => el.getBoundingClientRect().height);
    expect(height).toBeGreaterThanOrEqual(900);
  }
  // Hero keeps only eyebrow, headline and description; the browse grids live in their own screens.
  await expect(page.locator('#top input')).toHaveCount(0);
  await expect(page.locator('#top dl')).toHaveCount(0);
  await expect(page.locator('#top')).toContainText('Find your next movement.');
  await expect(page.locator('#top').getByRole('heading', {name: /browse by body part/i})).toHaveCount(0);
  await expect(page.locator('#body').getByRole('heading', {name: /browse by body part/i})).toBeVisible();
  await expect(page.locator('#equipment').getByRole('heading', {name: /train by equipment/i})).toBeVisible();
  await expect(page.locator('#closing footer')).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)).toContain('y');
  await page.mouse.move(600, 450);
  await page.mouse.wheel(0, 400);
  await expect(header).toHaveAttribute('data-hidden', '');
  await page.waitForTimeout(750);
  await page.mouse.wheel(0, -200);
  await expect(header).not.toHaveAttribute('data-hidden', '');
});

test('home body and equipment cards flip and navigate, featured cards and the closing CTA work', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  await page.goto('/en');

  const body = page.locator('#body a[aria-label^="chest" i]');
  await body.scrollIntoViewIfNeeded();
  const bodyBack = body.locator('[role=group] > div > div').nth(1);
  await expect(bodyBack).toHaveAttribute('inert', '');
  await body.hover();
  await expect(bodyBack).not.toHaveAttribute('inert');
  await expect(bodyBack).toContainText('chest');
  await expect(bodyBack.locator('svg')).toHaveCount(1);
  await body.click();
  await expect(page).toHaveURL(/\/en\/exercises\?category=chest$/);

  await page.goto('/en');
  const equipment = page.locator('#equipment a[aria-label^="dumbbell" i]');
  await equipment.scrollIntoViewIfNeeded();
  const equipmentBack = equipment.locator('[role=group] > div > div').nth(1);
  await expect(equipmentBack).toHaveAttribute('inert', '');
  await equipment.hover();
  await expect(equipmentBack).not.toHaveAttribute('inert');
  await expect(equipmentBack).toContainText('dumbbell');
  await expect(equipmentBack.locator('svg')).toHaveCount(1);
  await equipment.click();
  await expect(page).toHaveURL(/\/en\/exercises\?equipment=dumbbell$/);

  await page.goto('/en');
  const card = page.locator('#featured a[href$="/0025"]');
  await card.scrollIntoViewIfNeeded();
  await expect(page.locator('#featured a[href^="/en/exercises/"]')).toHaveCount(6);
  await card.hover();
  await expect(card.locator('ol')).toBeVisible();
  await expect(card.locator('img')).toHaveCount(2);

  await page.goto('/en');
  await page.locator('#closing').getByRole('link', {name: 'Explore the library', exact: true}).click();
  await expect(page).toHaveURL(/\/en\/exercises$/);
});

test('home dark mode inverts exercise media', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/en');
  const image = page.locator('#featured a[href$="/0025"] img').first();
  expect(await image.evaluate(el => getComputedStyle(el).filter)).toContain('invert(0)');
  await page.getByRole('combobox', {name: 'Appearance'}).click();
  await page.getByRole('option', {name: 'Dark', exact: true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'exercises-session');
  expect(await image.evaluate(el => getComputedStyle(el).filter)).toContain('invert(1)');
});
