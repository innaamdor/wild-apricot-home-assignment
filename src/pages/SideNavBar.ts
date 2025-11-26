import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SideNavBar extends BasePage {
  readonly navBar: Locator;

  constructor(page: Page) {
    super(page);
    this.navBar = page.locator('ul[data-test-id="admin-panel-main-menu"]');
  }

  /**
   * Get menu item locator by name
   * @param name - Menu item name
   * @returns Locator for the menu item
   */
  menuItem(name: string): Locator {
    return this.navBar.locator(`li:has-text("${name}") > a`);
  }

  /**
   * Click main menu item safely with proper waiting
   * @param name - Menu item name to click
   */
  async clickMenu(name: string): Promise<void> {
    const item = this.menuItem(name);
    await item.waitFor({ state: 'visible', timeout: 5000 });
    await item.click();
    await this.waitForPageLoad();
  }
}
