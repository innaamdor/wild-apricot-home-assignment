import { test, expect } from './fixtures';
import { SideNavBar } from '../src/pages/SideNavBar';
import { EventData, EventsPage } from '../src/pages/EventsPage';
import { getDateDaysFromNow } from '../src/helpers/datePicker';

test.describe('Event CRUD Operations', () => {
  test.describe.configure({ mode: 'serial' });
  test('Create, update, and delete an event', async ({ loggedInPage: page }) => {
    const eventsPage = new EventsPage(page);

    // create event
    const originalTitle = `Test Event ${Date.now()}`;
    const eventData: EventData = {
      title: originalTitle,
      eventType: 'Simple',
      startDate: getDateDaysFromNow(7),
      description: 'Automated test description'
    };

    await eventsPage.navigateToEventsList(); // ensures we are on events page
    await eventsPage.createEvent(eventData);

    // verify event exists
    await eventsPage.navigateToEventsList();
    const existsAfterCreate = await eventsPage.verifyEventExists(originalTitle, true);
    expect(existsAfterCreate).toBe(true);

    // edit event
    const updatedTitle = `${originalTitle} - Updated`;
    await eventsPage.editEvent(originalTitle, {
      title: updatedTitle,
      description: 'Updated description'
    });
    await eventsPage.navigateToEventsList();
    const existsAfterEdit = await eventsPage.verifyEventExists(updatedTitle, true);
    expect(existsAfterEdit).toBe(true);

    // delete event
    await eventsPage.deleteEvent(updatedTitle);

    // verify event deleted
    await eventsPage.navigateToEventsList();
    const deleted = await eventsPage.verifyEventExists(updatedTitle, false);
    expect(deleted).toBe(true);
  });

  test('Create multiple events and verify filtering', async ({ loggedInPage: page }) => {
    const events = new EventsPage(page);
    const sideNav = new SideNavBar(page);
    
    await events.navigateToEventsList();

    const baseTitle = `Filter Test Event ${Date.now()}`;
    const eventDataList: EventData[] = [
      { 
        title: `${baseTitle} Upcoming`, 
        eventType: 'Simple', 
        startDate: getDateDaysFromNow(7) 
      },
      { 
        title: `${baseTitle} Past`, 
        eventType: 'Simple', 
        startDate: getDateDaysFromNow(-2) 
      },
    ];
    
    // Create events
    for (const data of eventDataList) {
      await events.createEvent(data);
      await sideNav.clickMenu('Events');
    }

    // Apply filter: Upcoming
    await events.filterEvents('Upcoming');

    // Verify only the Upcoming event is visible
    const existsUpcoming = await events.verifyEventExists(`${baseTitle} Upcoming`, true);
    const existsPast = await events.verifyEventExists(`${baseTitle} Past`, false);

    expect(existsUpcoming).toBe(true);
    expect(existsPast).toBe(true);

    // Reset filter
    await events.filterEvents('All');

    // Clean up
    for (const data of eventDataList) {
      await events.deleteEvent(data.title!);
    }
  });

});
