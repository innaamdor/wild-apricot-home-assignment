import { Page } from '@playwright/test';
import { waitForSpinnerToDisappear } from '../helpers/waitHelpers';

/**
 * Base page class with common functionality for all page objects
 */
export abstract class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Navigate to a URL
   */
  protected async goto(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  }

  /**
   * Wait for spinner to disappear
   */
  protected async waitForPageLoad(): Promise<void> {
    await waitForSpinnerToDisappear(this.page);
  }
}

