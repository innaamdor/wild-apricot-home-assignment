import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {

  // Locators
  readonly loginLink = '.loginLink';
  readonly emailInput = '#ctl00_ContentArea_loginViewControl_loginControl_userName';
  readonly passwordInput = '#ctl00_ContentArea_loginViewControl_loginControl_Password';
  readonly loginButton = '#ctl00_ContentArea_loginViewControl_loginControl_Login';
  readonly adminViewLink = 'text=Admin view';

  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to login page
   */
  async goto(): Promise<void> {
    const baseUrl = process.env.WILDAPRICOT_BASE_URL;
    if (!baseUrl) {
      throw new Error('WILDAPRICOT_BASE_URL not defined in .env');
    }
    await this.page.goto(baseUrl, { 
      waitUntil: 'domcontentloaded', 
      timeout: 30000 
    });
  }

  /**
   * Perform login with given credentials and navigate to Admin view
   * @param email User email (required)
   * @param password User password (required)
   */
  async login(email: string, password: string): Promise<void> {
    const userEmail = email;
    const userPassword = password;

    if (!userEmail || !userPassword) {
      throw new Error('Email and password are required for login');
    }

    // Click login link if present
    await this.page.click(this.loginLink);

    // Fill credentials
    await this.page.fill(this.emailInput, userEmail);
    await this.page.fill(this.passwordInput, userPassword);

    // Click login
    await this.page.click(this.loginButton);

    // Wait for navigation and click Admin view link
    await this.page.waitForLoadState('networkidle');
    await this.page.getByRole('link', { name: 'Admin view' }).click();
    await this.waitForPageLoad();
  }
}
