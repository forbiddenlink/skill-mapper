import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function dismissOnboarding(page: Page) {
  try {
    const skipButton = page.getByRole('button', { name: /skip and start from scratch/i });
    await skipButton.waitFor({ state: 'visible', timeout: 2000 });
    await skipButton.click();
  } catch {
    // already dismissed / not shown
  }
}

async function openUtility(page: Page, name: RegExp) {
  await page.getByRole('toolbar', { name: /utility tools/i }).getByRole('button', { name }).click();
}

test.describe('Skill Mapper - Core Functionality', () => {
  test('should load the home page', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await expect(page.locator('aside[aria-label="Game statistics"]').getByText(/Operator/i)).toBeVisible();
    await expect(page.locator('aside[aria-label="Game statistics"]').getByText(/Lvl\s+\d+/i)).toBeVisible();
  });

  test('should display skill nodes', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    const nodes = await page.locator('[data-id]').count();
    expect(nodes).toBeGreaterThan(0);
  });

  test('should allow clicking on available skills', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await dismissOnboarding(page);

    const availableSkill = page.locator('[data-status="available"]').first();
    if (await availableSkill.count() > 0) {
      await availableSkill.click();
      await expect(page.getByRole('dialog', { name: /.+/ })).toBeVisible();
    }
  });

  test('should toggle sound', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await dismissOnboarding(page);
    await page.getByRole('button', { name: /sound|volume/i }).click();
  });

  test('should open stats panel', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await dismissOnboarding(page);

    await openUtility(page, /view statistics|statistics/i);
    await expect(page.getByRole('dialog', { name: /learning statistics/i })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: /learning statistics/i })).not.toBeVisible();
  });

  test('should open analytics dashboard', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await dismissOnboarding(page);

    await openUtility(page, /analytics/i);
    await expect(page.getByRole('dialog', { name: /learning analytics|analytics/i })).toBeVisible();
  });

  test('should navigate with keyboard', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
  });
});

test.describe('Accessibility Tests', () => {
  test('should not have automatically detectable accessibility issues', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .disableRules(['color-contrast'])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });

    const liveRegions = page.locator('[aria-live]');
    expect(await liveRegions.count()).toBeGreaterThan(0);

    const buttons = page.locator('button');
    const buttonCount = await buttons.count();

    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const ariaLabel = await button.getAttribute('aria-label');
      const text = await button.textContent();
      const title = await button.getAttribute('title');

      expect(
        (text && text.trim().length > 0) ||
          (ariaLabel && ariaLabel.trim().length > 0) ||
          (title && title.trim().length > 0)
      ).toBeTruthy();
    }
  });
});

test.describe('Product loop', () => {
  test('utility FAB rail opens stats and features hub opens daily challenge', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await dismissOnboarding(page);

    await openUtility(page, /view statistics|statistics/i);
    await expect(page.getByRole('dialog', { name: /learning statistics/i })).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: 'Daily Challenge', exact: true }).click();
    await expect(page.getByText(/Daily Challenge:/i)).toBeVisible();
  });

  test('share progress can be opened from HUD', async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await dismissOnboarding(page);

    await page.getByRole('button', { name: /share progress/i }).click();
    await expect(page.getByRole('dialog', { name: /share your progress/i })).toBeVisible();
  });
});

test.describe('PWA Functionality', () => {
  test('should have manifest', async ({ page }) => {
    await page.goto('/');

    const manifestLink = page.locator('link[rel="manifest"]');
    await expect(manifestLink).toHaveCount(1);

    const href = await manifestLink.getAttribute('href');
    expect(href).toBe('/manifest.json');
  });

  test('should support service worker API', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const swSupported = await page.evaluate(() => 'serviceWorker' in navigator);
    expect(swSupported).toBeTruthy();

    // In development next-pwa is disabled; production serves /sw.js.
    const swResponse = await page.request.get('/sw.js');
    expect([200, 404]).toContain(swResponse.status());
  });
});

test.describe('Skill challenge', () => {
  // A fresh browser context has no saved progress, so onboarding always opens.
  async function openTree(page: Page) {
    await page.goto('/');
    await page.waitForSelector('.react-flow', { timeout: 10000 });
    await page.getByRole('button', { name: /skip and start from scratch/i }).click({ timeout: 15000 });
    await expect(page.locator('.fixed.inset-0')).toHaveCount(0);
  }

  // The tree only renders nodes inside the viewport, so fit it before asserting on a node.
  // dispatchEvent: the bottom-left dock overlaps the React Flow controls at this viewport.
  async function nodeAfterFitView(page: Page, name: string) {
    await page.getByRole('button', { name: 'fit view' }).dispatchEvent('click');
    return page.getByRole('group', { name });
  }

  async function passQuizFor(page: Page, title: string) {
    // The coach card opens the skill wherever it sits in the canvas.
    await page.getByRole('button', { name: new RegExp(`Start with .${title}.`) }).click();
    await page.getByRole('button', { name: 'Start learning' }).click();
    await page.getByRole('button', { name: 'Take challenge' }).click();

    const challenge = page.getByRole('dialog', { name: 'Skill challenge' });
    // Every Web Standards question must be answered correctly to reach the explain step.
    await challenge.getByRole('button', { name: /<h1>/ }).click();
    await challenge.getByRole('button', { name: /^C\s*alt$/ }).click();
    await challenge.getByRole('button', { name: /navigation landmark/ }).click();
    await challenge.getByRole('button', { name: /no native HTML element/ }).click();
    await challenge.getByRole('button', { name: /unique, descriptive <title>/ }).click();
    return challenge;
  }

  test('mastering a skill through quiz and explanation unlocks its dependents', async ({ page }) => {
    await page.route('**/api/ai/feedback', (route) =>
      route.fulfill({
        json: { isCorrect: true, feedback: 'Clear and accurate explanation.', encouragement: 'Nice.' },
      })
    );

    await openTree(page);
    await expect(await nodeAfterFitView(page, 'JavaScript ESNext, locked')).toBeAttached();
    const challenge = await passQuizFor(page, 'Web Standards');

    await challenge
      .getByRole('textbox', { name: /in your own words/i })
      .fill('Semantic HTML and ARIA make pages usable by screen readers and search engines.');
    await challenge.getByRole('button', { name: 'Submit' }).click();

    await expect(challenge.getByText('Clear and accurate explanation.')).toBeVisible();
    await challenge.getByRole('button', { name: 'Claim XP' }).click();

    await page.getByRole('button', { name: 'Close skill details' }).click();
    await expect(await nodeAfterFitView(page, 'Web Standards, mastered')).toBeAttached();
    await expect(page.getByRole('group', { name: 'JavaScript ESNext, available to start' })).toBeAttached();
  });

  test('a rejected explanation keeps the skill unmastered and shows feedback', async ({ page }) => {
    await page.route('**/api/ai/feedback', (route) =>
      route.fulfill({
        json: { isCorrect: false, feedback: 'This describes CSS, not HTML semantics.', encouragement: 'Try again.' },
      })
    );

    await openTree(page);
    const challenge = await passQuizFor(page, 'Web Standards');
    await challenge.getByRole('textbox', { name: /in your own words/i }).fill('It is how you make text blue with styles.');
    await challenge.getByRole('button', { name: 'Submit' }).click();

    await expect(challenge.getByText('This describes CSS, not HTML semantics.')).toBeVisible();
    await expect(challenge.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(challenge.getByRole('button', { name: 'Claim XP' })).toHaveCount(0);
  });
});
