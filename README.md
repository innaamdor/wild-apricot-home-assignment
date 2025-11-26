# Wild Apricot E2E Test Automation

This project contains end-to-end test automation for Wild Apricot event management functionality using Playwright and TypeScript.

## 📦 Running the Test Suite

▶️ Install Dependencies
`npm install`

▶️ Install Playwright Browsers
`npx playwright install`

▶️ Run All Tests
`npx playwright test --headed`

▶️ Run Tests in a Specific Browser
`npx playwright test --project=firefox`

▶️ Run a Single Test File
`npx playwright test tests/events/event-negative.spec.ts`


## ⚙️ Configuration

Create a `.env` file in the root directory:

TEST_EMAIL=you@example.com
TEST_PASSWORD=yourpassword
WILDAPRICOT_BASE_URL=https://youraccount.wildapricot.org


**Important:**
- Never commit the `.env` file (should be in `.gitignore`)
- Use a dedicated test account with admin permissions
- Do not use production credentials


## 📁 Project Structure & Design

```
Wild Apricot  AI - Inna Amdor
├─ .env
├─ README.md
├─ package-lock.json
├─ package.json
├─ playwright.config.ts
├─ src
│  ├─ helpers
│  │  ├─ datePicker.ts
│  │  ├─ iframeHelpers.ts
│  │  └─ waitHelpers.ts
│  └─ pages
│     ├─ BasePage.ts
│     ├─ EventsPage.ts
│     ├─ LoginPage.ts
│     └─ SideNavBar.ts
├─ test-results
├─ tests
│  ├─ event.e2e.spec.ts
│  ├─ event.negative.spec.ts
│  └─ fixtures.ts
└─ tsconfig.json

```

### Design Notes

**Page Object Model (POM)**: The project follows the Page Object Model pattern to separate test logic from page interaction logic. Each page/component has its own class with:
- Locators defined as class properties
- Methods for page interactions
- Clear separation of concerns

**Fixtures**: The `loggedInPage` fixture automatically handles authentication, eliminating the need to repeat login logic in every test. This ensures tests are focused on what they're testing, not setup.

**Helpers**: Utility functions are organized by concern (dates, iframes, waiting)

**TypeScript**: Full TypeScript usage ensures type safety, better IDE support, and catches errors at compile time.

## ⚠️ Assumptions & Limitations

### Assumptions

1. **Active Test Account**: An active test account with admin access already exists. **No sign-up/registration tests are included** due to time constraints - the project assumes a pre-existing account.
2. **Serial Execution**: CRUD tests run serially to avoid data conflicts
3. **Iframe Handling**: Events are displayed in iframes, requiring special handling

### Limitations

1. **No Sign-Up Tests**: Account creation/registration is not tested - assumes existing account
2. **Parallel Execution**: Tests cannot run in parallel due to shared test account and data dependencies
3. **Single Test Account**: All tests use the same account, limiting parallel execution capabilities
4. **Test Data Cleanup**: Manual cleanup may be needed if tests fail mid-execution


**Recommended Improvements**:
More flows to add with additional time:

- Test data builders and factories (see Test Data Management section)
- Better error handling and retry mechanisms
- Screenshot on failure
- CI/CD integration
- API-level testing for setup/teardown
- Reporting tool and Test Result Dashboards: Integrate with reporting tools like Allure, TestRail, or custom dashboards to visualize test execution trends over time
- Real-time Monitoring: Set up real-time notifications for test failures (Slack, email, Teams)
- Metrics Collection: Track key metrics

## 📊 Test Data Management

Effective test data management ensures tests are **reliable, repeatable, and isolated**, especially when dealing with shared accounts in Wild Apricot.

### Current Approach
- All tests create their own events inline.
- Each test cleans up its events after execution.
- A single test account is used, which limits parallel execution.
- Events are tagged with timestamps to avoid collisions (e.g., `Test Event 1698891234567`).

#### 1. Unique Identifiers
- Append timestamps or unique worker IDs to event titles, e.g.
Ensures no conflicts with existing events or between parallel tests.

#### 2. Isolation
Consider using separate test accounts per parallel worker.
Each account can have its own event namespace to avoid shared-state conflicts.

#### 3. Test Data Cleanup
Always delete events created during the test. implement retry deletion in afterEach hooks to handle transient issues (e.g., network latency or iframe delays).

####  4. Parallel Execution Considerations
If using multiple workers, prepend worker IDs to all event titles to avoid collisions

#### 5. Centralized Test Data Factory
Create a utility or builder function to generate events with defaults, timestamps, and optional overrides:


## 🔮 Missing Test Coverage

### 1. Search Functionality
- Test search with special characters
- Test partial matches and case sensitivity
- Test search with no results
- Test search performance with large datasets

### 2. Event Parameters
Currently tested: title, type, start date, location, description  
Additional parameters to test:
- End date and time, timezone settings
- Recurrence patterns
- Registration settings, capacity limits, pricing/tickets
- Categories/tags, custom fields
- Event visibility, registration deadlines, waitlist settings
- Event duplication

### 3. Negative & Validation Testing
- Missing required fields
- Invalid dates (end < start)
- Too long titles/descriptions
- Invalid characters
- Disabled fields based on event type

### 4. Protected Page Access
- Try opening `/admin/*` URLs without authentication
- Verify redirect to login
- Test behavior of expired sessions

### 5. Authentication Flows
- Full login/logout flows
- Wrong credentials
- Password reset flow
- Multi-tab session behavior

### 6. Sign-Up / Registration (if enabled for test accounts)
- New user registration
- Email verification

### 7. More End-to-End Scenarios
- Full event lifecycle with registration
- Edit event → check persistence
- Delete event → verify removal
- Bulk operations (select, edit, delete)
- Pagination
- Sorting (by date, title, type)
- Search with special characters or partial matches
- Cross-browser testing (Firefox, Safari, Edge)
- Mobile/responsive testing
- Accessibility testing
- Performance testing

## ⚠️ Known Flakiness in Headless Mode

Some tests occasionally fail when running in headless mode, while they pass consistently in headed (browser-visible) mode. Failures are usually related to:

- Timing issues with iframe loading
- Slow network responses or dynamic content not being ready
- Elements not yet interactable at the time of click or selection

Due to time limits I didn't fix at this point but considered future improvements:

- Use waitForSelector or locator.waitFor more strategically for dynamic elements.
- Add retries for flaky interactions.
- Ensure frames are fully loaded before interacting with elements.
- Implement helper functions that reliably wait for frames and their content.
- Add small delays or wait for animations to complete.
- Consider network throttling to simulate realistic load.
- Use Playwright’s force options (e.g., click({ force: true })) carefully when appropriate.

Thank you very much for reading this!
Inna


