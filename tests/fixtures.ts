import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';

/**
 * Validate that required environment variables are set
 */
function validateConfig(): void {
  const baseUrl = process.env.WILDAPRICOT_BASE_URL;
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;

  if (!baseUrl) {
    throw new Error('WILDAPRICOT_BASE_URL not defined in .env');
  }
  if (!email) {
    throw new Error('TEST_EMAIL not defined in .env');
  }
  if (!password) {
    throw new Error('TEST_PASSWORD not defined in .env');
  }
}

// Validate config on import
validateConfig();

/**
 * Extended test fixture with logged-in user
 * This fixture automatically logs in before each test that uses it
 */
export const test = base.extend<{
  loggedInPage: Page;
}>({
  loggedInPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(
      process.env.TEST_EMAIL!,
      process.env.TEST_PASSWORD!
    );
    await use(page);
  },
});

export { expect } from '@playwright/test';

