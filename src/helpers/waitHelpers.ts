import { Page } from '@playwright/test';

/**
 * Helper functions for waiting on page elements
 */

/**
 * Waits for the WildApricot preloader spinner to disappear
 * @param page - Playwright Page object
 */
export async function waitForSpinnerToDisappear(page: Page): Promise<void> {
  const spinner = page.locator('#idPreloaderImage');
  await spinner.waitFor({ state: 'hidden', timeout: 30000 });
}

