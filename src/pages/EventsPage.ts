import { Page, Locator, expect, Frame } from '@playwright/test';
import { chooseDate } from '../helpers/datePicker';
import { waitForSpinnerToDisappear } from '../helpers/waitHelpers';
import { getFrameBySelector } from '../helpers/iframeHelpers';
import { SideNavBar } from './SideNavBar';
import { BasePage } from './BasePage';

// Note: Current fields cover only the basic event attributes. This type can be expanded to include
// all available event options to support broader and more full test coverage.
export type EventData = {
  title?: string;
  eventType?: 'Simple' | 'Advanced';
  startDate?: Date;
  location?: string;
  description?: string;
};

export class EventsPage extends BasePage {
  // Main page locators
  readonly addEventButton: Locator;
  readonly saveButton: Locator;
  readonly editButton: Locator;
  readonly deleteDropdownButton: Locator;
  readonly deleteMenuItem: Locator;
  private sideNav: SideNavBar;

  constructor(page: Page) {
    super(page);
    this.sideNav = new SideNavBar(page);

    this.addEventButton = page.getByRole('button', { name: 'Create new event' });
    this.saveButton = page.locator('button[id*="publishButton"]');
    this.editButton = page.getByRole('button', { name: 'Edit' });
    this.deleteDropdownButton = page.locator('button[id*="EventDetailsViewMode_EditBtn"]');
    this.deleteMenuItem = page.locator('a.dropdown-item', { hasText: 'Delete event' });
  }

  /**
   * Create a new event.
   * @param event - Event data to create
   * @throws Error if event title is missing
   */
  async createEvent(event: EventData): Promise<void> {
    await this.addEventButton.waitFor({ state: 'visible', timeout: 10000 });
    await this.addEventButton.click();
    await this.fillEventForm(event);
    await this.saveAndWaitForLoad(event.title);
    console.log(`Event created: "${event.title}"`);
  }

  /**
   * Edit an existing event by title.
   * @param title - Current event title
   * @param updatedData - Updated event data
   * @throws Error if updated title is missing
   */
  async editEvent(title: string, updatedData: EventData): Promise<void> {
    if (!updatedData.title) {
      throw new Error('Updated event title is required');
    }

    await this.openEventRowByTitle(title);
    await this.editButton.click();
    await this.fillEventForm(updatedData);
    await this.saveAndWaitForLoad(updatedData.title);
    console.log(`Event edited: "${title}" → "${updatedData.title}"`);
  }

  /**
   * Delete an event by title.
   * @param title - Event title to delete
   */
  async deleteEvent(title: string): Promise<void> {
    await this.openEventRowByTitle(title);

    this.page.once('dialog', async (dialog) => {
      expect(dialog.message()).toContain('Do you really want to delete this event?');
      await dialog.accept();
    });

    await this.deleteDropdownButton.click();
    await this.deleteMenuItem.click();

    await waitForSpinnerToDisappear(this.page);
    console.log(`Event deleted: "${title}"`);
  }

  /**
  * Navigate to Events list.
  */
  async navigateToEventsList(): Promise<void> {
    await this.sideNav.clickMenu('Events');
    await this.addEventButton.waitFor({ state: 'visible', timeout: 10000 });

    // Wait for iframe to be ready
    const frame = await this.getEventFrame();

    // Wait for the events table/list to be loaded inside the iframe
    // Look for common table elements that indicate the list is loaded
    await frame.locator('table, .table, tbody, tr').first().waitFor({
      state: 'attached',
      timeout: 15000
    }).catch(() => {
      // If table doesn't exist, wait for any content to load
      return frame.locator('body').waitFor({ state: 'attached', timeout: 15000 });
    });

    // Additional wait for spinner to disappear to ensure page is fully loaded
    await waitForSpinnerToDisappear(this.page);
  }
  /**
   * Filter events inside iframe.
   * @param filterValue - Filter option
   */
  async filterEvents(filterValue: string): Promise<void> {
    const frame = await this.getEventFrame();
    const filter = frame.locator('#ctl00_content_filter');

    await filter.waitFor({ state: 'visible', timeout: 10000 });
    await filter.click();

    // Select the desired option
    await filter.selectOption({ value: filterValue });

    // Wait for page to reload/update after filter
    await this.waitForPageLoad();
  }

  /**
   * Search events inside iframe.
   */
  async searchEvents(searchText: string) {
    const frame = await this.getEventFrame();
    const searchBox = frame.locator('#ctl00_content_SearchBox');
    await searchBox.fill(searchText);
    await searchBox.press('Enter');
    await waitForSpinnerToDisappear(this.page);
  }

  /**
   * Verify whether an event exists in the list.
   * @param title - Event title to check.
   * @param shouldExist - Expected existence state.
   * @param timeout - Max time to wait.
   * @returns true if actual state matches expected.
   */
  async verifyEventExists(
    title: string,
    shouldExist: boolean,
    timeout: number = 15000
  ): Promise<boolean> {
    // First ensure the iframe and its content are loaded
    const frame = await this.getEventFrame();

    // Wait for the table/list to be present and loaded
    await frame.locator('table, .table, tbody').first().waitFor({
      state: 'attached',
      timeout: 10000
    }).catch(() => {
      // Fallback: wait for any content
      return frame.locator('body').waitFor({ state: 'attached', timeout: 10000 });
    });

    // Wait for spinner to disappear to ensure content is fully loaded
    await waitForSpinnerToDisappear(this.page);

    const row = frame.locator('tr', { hasText: title });
    const target = row.first();

    try {
      if (shouldExist) {
        await target.waitFor({ state: 'visible', timeout });
      } else {
        // Wait for event to disappear from DOM
        // First check if it exists, then wait for it to be detached
        const initialCount = await row.count();
        if (initialCount > 0) {
          await target.waitFor({ state: 'detached', timeout });
        }
      }
    } catch (error) {
      // intentionally ignored — fallback to count-based check
      console.debug(`Wait for event "${title}" timed out, falling back to count check`);
    }

    // Final verification using count
    const exists = (await row.count()) > 0;
    const result = exists === shouldExist;

    if (!result) {
      console.warn(
        `Event existence mismatch for "${title}". Expected: ${shouldExist}, Actual: ${exists}`
      );
    }

    return result;
  }


  // /**
  //  * Open event row by title.
  //  */
  private async openEventRowByTitle(title: string, timeout: number = 5000) {
    const frame = await this.getEventFrame();
    const row = frame.locator('tr', { hasText: title });
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      const count = await row.count();
      if (count > 0) {
        // wait for it to be visible
        await row.first().waitFor({ state: 'visible', timeout: 1000 });
        await row.first().click();
        return;
      }
      // small delay before retry
      await frame.waitForTimeout(200);
    }

    throw new Error(`Event row not found or not visible within ${timeout}ms: "${title}"`);
  }


  /**
   * Fill the event form inside iframe.
   * @param event - Event data to fill in the form
   */
  async fillEventForm(event: EventData): Promise<void> {
    // Choose type on main page
    if (event.eventType) {
      await this.page.getByRole('link', { name: event.eventType }).click();
    }

    const frame = await this.getEventFrame();

    if (event.title) {
      await frame.fill('#eventDetailsMain_editTitle', event.title);
    }
    if (event.startDate) {
      await frame.page().keyboard.press('Escape');
      await frame.locator('#eventDetailsMain_editDate_PU').click();
      await chooseDate(frame, event.startDate);
    }
    if (event.location) {
      await frame.fill('#tdLocation', event.location);
    }
    if (event.description) {
      const descFrame = frame.frameLocator('[id*=idEditorIFrame]');
      await descFrame.locator('body').fill(event.description);
    }
  }


  /**
   * Helper: save and wait for event to load in iframe.
   * @param title - Event title to wait for
   */
  private async saveAndWaitForLoad(title: string | undefined): Promise<void> {
    await this.saveButton.click();
    const frame = await this.getEventFrame();
    await frame.locator(`text=${title}`).first().waitFor({
      state: 'visible',
      timeout: 10000
    });
    await this.waitForPageLoad();
  }

  /**
   * Get iframe containing event content.
   * @returns Frame object for the event content iframe
   */
  private async getEventFrame(): Promise<Frame> {
    return getFrameBySelector(this.page, '#contentFrame');
  }
}
