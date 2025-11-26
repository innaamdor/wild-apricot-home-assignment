import { Page, Frame } from '@playwright/test';

/**
 * Helper functions for iframe handling
 */

/**
 * Get iframe by selector with proper retry logic
 * @param page - Playwright Page object
 * @param selector - CSS selector for the iframe
 * @param timeout - Optional timeout in milliseconds
 * @returns Frame object
 * @throws Error if iframe cannot be found
 */
export async function getFrameBySelector(
  page: Page,
  selector: string,
  timeout: number = 15000
): Promise<Frame> {
  // Wait for iframe to be attached to DOM
  await page.waitForSelector(selector, { state: 'attached', timeout });

  // Get frame with retry logic
  let frame: Frame | null = null;
  const maxRetries = 3;
  const retryDelay = 300;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const frameHandle = await page.$(selector);
    frame = await frameHandle?.contentFrame() ?? null;

    if (frame) {
      return frame;
    }

    if (attempt < maxRetries - 1) {
      await page.waitForTimeout(retryDelay);
    }
  }

  throw new Error(`Iframe with selector "${selector}" not found after ${maxRetries} attempts`);
}

