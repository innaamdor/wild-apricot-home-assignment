import { Frame } from '@playwright/test';

/**
 * Date helper functions for test data generation
 */

/**
 * Get a date N days from now
 * @param days Number of days to add (can be negative for past dates)
 * @returns Date object
 */
export function getDateDaysFromNow(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

/**
 * Get a date N days ago
 * @param days Number of days to subtract
 * @returns Date object
 */
export function getDateDaysAgo(days: number): Date {
  return getDateDaysFromNow(-days);
}

/**
 * Format date for display (optional helper for logging)
 * @param date Date object
 * @returns Formatted date string
 */
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Helper functions for interacting with date pickers
 */

/**
 * Clicks a date in the date picker inside a frame
 * Note: The date picker should already be open before calling this function
 * @param frame - Playwright Frame object
 * @param date - Date object
 * @throws Error if date picker cannot be navigated
 */
export async function chooseDate(frame: Frame, date: Date): Promise<void> {
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth() + 1; // 0-indexed
  const targetDay = date.getDate();

  const calendarHeader = frame.locator('[class*=CalMonthYearContainer]');
  const nextMonthButton = frame.locator('[id*="NextMonth"]');
  const prevMonthButton = frame.locator('[id*="PrevMonth"]');

  await calendarHeader.waitFor({ state: 'visible' });

  // Navigate to correct month/year with max iterations to prevent infinite loops
  const maxIterations = 24; // Max 2 years of navigation
  let iterations = 0;

  while (iterations < maxIterations) {
    iterations++;
    const displayedText = await calendarHeader.textContent();
    if (!displayedText) {
      throw new Error('Calendar header text not found');
    }

    const [displayedMonthName, displayedYearStr] = displayedText.trim().split(' ');
    const displayedMonth = new Date(`${displayedMonthName} 1, ${displayedYearStr}`).getMonth() + 1;
    const displayedYear = Number(displayedYearStr);

    if (displayedYear === targetYear && displayedMonth === targetMonth) {
      break;
    }

    if (targetYear > displayedYear || (targetYear === displayedYear && targetMonth > displayedMonth)) {
      await nextMonthButton.first().click();
    } else {
      await prevMonthButton.first().click();
    }

    // Wait for calendar to update using proper wait instead of fixed timeout
    await calendarHeader.waitFor({ state: 'visible' });
  }

  if (iterations >= maxIterations) {
    throw new Error(`Could not navigate to target date ${date.toISOString()} after ${maxIterations} iterations`);
  }

  // Wait for the calendar to fully render and click the day
  const dayCell = frame.locator(`[class*=CalDay]`, { hasText: targetDay.toString() }).first();
  await dayCell.waitFor({ state: 'visible', timeout: 5000 });
  await dayCell.click();
}

