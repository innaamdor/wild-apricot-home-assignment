import { test, expect } from './fixtures';
import { EventsPage, EventData } from '../src/pages/EventsPage';
import { getDateDaysFromNow } from '../src/helpers/datePicker';

test.describe('Event form validation / negative scenarios', () => {
    test('Should show alert when title is missing', async ({ loggedInPage: page }) => {
        const events = new EventsPage(page);

        await events.navigateToEventsList();
        await events.addEventButton.click();

        const invalidEvent: EventData = {
            eventType: 'Simple',
            startDate: getDateDaysFromNow(7),
        };
        await events.fillEventForm(invalidEvent);

        // Safe dialog handling: wait for dialog AND click at the same time
        const [dialog] = await Promise.all([
            page.waitForEvent('dialog'),
            events.saveButton.click(),
        ]);

        expect(dialog.message()).toContain('Event title is required');
        await dialog.accept();
    });
});
