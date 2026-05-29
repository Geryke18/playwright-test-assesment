# Playwright Test Assessment
Building the foundation of a UI testing system using Playwright.

## Requirements:
nodeJS v20.x - https://nodejs.org/en/download/prebuilt-installer

### VS Code Playwright Extension:
If you use VS Code, I highly recommend downloading and using this extension. It provides an excellent development experience for writing, running, and debugging tests.

## Installation & Usage:
After cloning/downloading the repository go to the project's root directory (playwright-test-assessment) in the command line
```bash
cd playwright-test-assessment
```

Run the following command to install dependencies:
```bash
pnpm install
```

In case of any browser related issue:
```bash
pnpm exec playwright install --with-deps
```

### Running Tests:
Run all tests across all configured projects:
```bash
pnpm exec playwright test
```

Run a specific test file:
```bash
pnpm exec playwright test tests/e2e-journey.spec.ts
```

Run tests in UI mode (Interactive):
```bash
pnpm exec playwright test --ui
```

Generate and view the HTML Report:
```bash
pnpm exec playwright show-report
```
### Test Reporting & Interpretation

Playwright is configured to automatically generate a comprehensive HTML report upon test completion. 

* **Locating the Report:** After executing the tests, the framework saves the graphical report under the `playwright-report/` directory.
* **Reviewing Failures & Flakiness:**
  * Every test failure captures an inline **Visual Trace**, a terminal-style **Error Log**, and an automatic **DOM Snapshot** at the exact moment of the crash.
  * For *Scenario 8* (Visual Regression), if a screenshot mismatch occurs, the HTML report provides a **3-way sliding visual diff viewer** (Expected vs. Actual vs. Diff), highlighting pixel deviations instantly.
* **Artifacts Management:** To keep local execution clean and fast, video recordings and heavy system traces are configured to attach to the report **only on the first retry of a failed test** (`retry-with-trace`), ensuring zero clutter during normal healthy runs.

## Project Structure & Architecture
```text
├── data/                  # Raw JSON test data files
├── fixtures/              # Custom Playwright fixtures (Base test setup)
├── pages/                 # Page Object Models (POM) & App Object
├── tests/                 # Test specifications (.spec.ts) and .setup.ts and snapshots
├── types/                 # Centralized TypeScript interfaces and type definitions
├── playwright.config.ts   # Global framework configuration
└── package.json           # Project dependencies
```

## Design Decisions & Engineering Trade-offs
During the development of this framework, several conscious architectural trade-offs were made to balance speed, maintainability, and deterministic behavior.

### 1. General Architectural Decisions

* **Package Management (`pnpm`):** I deliberately chose `pnpm` over `npm` because it provides deterministic, faster dependency resolution and offers a more secure architecture through its content-addressable store.
* **Page Object Model (POM):** Used extensively to isolate UI components, locators, and actions page-by-page. This significantly enhances maintainability, keeps the code base highly organized, and makes test code intuitive to read because the current page context is always transparent.
* **Custom Fixtures over Manual Instantiation:** Instead of explicitly importing and instantiating Page Objects inside every single test file, I utilized Playwright's custom fixtures mechanism. This enables clean dependency injection and eliminates boilerplate setup code.
* **Locator Strategy & Dedicated Test IDs:** Relying on standard UI elements can be fragile. I leveraged the application's native `data-test` attributes as the single source of truth for elements. This approach aligns with Playwright's best practices, and I explicitly mapped it in `playwright.config.ts`:
    ```typescript
    testIdAttribute: 'data-test'
    ```
* **Soft Assertions (`expect.soft`):** Where applicable (such as verifying multiple simultaneous UI feedback elements), I implemented soft assertions. This prevents the test execution from aborting prematurely at the first failure, allowing developers to see all outstanding UI regressions in a single test run report.
* **DRY (Don't Repeat Yourself) Principle:** Any repetitive sequence occurring in more than one place (e.g., clicking a navigation button followed by URL and state validation) has been encapsulated into smaller, reusable helper functions.
* **Global `baseURL` Management:** The target URL is defined globally within `playwright.config.ts`. While the scope currently covers a single demo environment, this approach ensures scalability; adding staging, UAT, or other pipeline environments can be done cleanly per-project without altering the test specs.
* **Browser Context & Storage State Reuse:** To maximize execution speed and framework stability, I leveraged state reuse. Adhering to strict black-box constraints, I avoided back-door API logins during authentication setups. To maintain total test isolation, `storageState` is dynamically cleared at the beginning of the Authentication and End-to-End test suites. While this could have been separated into standalone Playwright projects in the configuration, I chose to keep the config lightweight to avoid over-engineering, accepting a negligible runtime penalty of a few seconds only when executing those specific suites in isolation.

---

### 2. Authentication Flow

* **Isolated Error Validation:** For invalid login scenarios, a `beforeEach` hook is used to handle repetitive navigation (`page.goto('/')`). Although I could have created a separate fixture for the `loginPage` that included the `goto`, that would have hidden the steps involved, and it’s better to explicitly show in the test where we are in the process; the current approach provides a clear, single fixture tied directly to login operations.
* **Reusable Action Separation:** I deliberately omitted assertions from the core `login()` function. This decouples the action from the outcome, allowing the exact same method to be reused seamlessly for both happy path entries and negative, validation-triggered inputs.
* **Simulating Real User Behavior (`click()` before `fill()`):** Technically, Playwright's `.fill()` implicitly triggers element focusing. However, I explicitly chained a `.click()` prior to filling fields to replicate authentic human workflow. In real-world QA, automated tests often pass seamlessly because they manipulate the DOM directly, while actual users encounter critical blockers because an overlay or focus-trap prevents clicking the input field itself.
* **Robust Error Indicator Locating:** Instead of relying on fragile, auto-generated paths like `locator('path').first()`, I localized the red error SVG badges by targeting them as sibling elements relative to their parent input field layout. This ensures long-term test resilience even if the internal graphics or rendering order changes.

---

### 3. Product Inventory

* **Scenario Scope Optimization:** I omitted **Scenario 4** entirely because its execution path is a strict architectural subset of **Scenario 6**. Consequently, **Scenario 6** and **Scenario 7** have been merged into a single fluid test sequence.
* **Data-Driven Foundations (`products.json`):** Hardcoding specific product names or descriptions directly into the test actions degrades flexibility. I externalized these properties into a dedicated JSON file. If product metadata shifts in the future, it is managed in a single file. This data-driven approach also scales beautifully for testing extensive multi-product workflows. While this introduces an abstraction layer where the exact product names aren't instantly visible inline inside the test script, it is a justifiable trade-off given that the application logic treats all items identically.
* **Context-Based Button Selection:** In Saucedemo, `data-test` attributes on individual "Add to cart" and "Remove" buttons change their string casing dynamically based on the product title, making them just as fragile as standard text selectors (e.g., a text change breaks the test ID anyway). To overcome this, I implemented a robust pattern: the test isolates the parent product card container by filtering for the item's name, and then selects the button dynamically using its accessible role text.
* **Encapsulated State Calculations:** Cart button actions and badge number assertions are consolidated into a single atomic Page Object function. This allows the framework to dynamically verify badge increments or decrements rather than relying on brittle, hardcoded integers in the test scripts. The method is intelligently written to handle edge cases, such as asserting the complete absence of the badge element when the cart counter reaches zero.
* **Visual Regression Guardrails (Scenario 8):** Validating proper image rendering on the Product Detail Page (PDP) necessitates screenshot comparison (`toHaveScreenshot`), which is traditionally prone to environmental flakiness. To counter cross-platform variations, I locked down a slightly smaller viewport in `playwright.config.ts`. Snapshots were captured strictly in headless mode, and the visual assertions are wrapped to execute **only during headless execution** (ideal for CI/CD environments). This guards against failures caused by distinct OS-level headed browser rendering engines. Pixel and color variance thresholds were introduced, though image updates should still ideally be baselined directly within the target deployment pipeline environment.

---

### 4. Shopping Cart

* **Dynamic and Scalable Validations:** For verifying multiple items in the cart, **Scenario 11** and **Scenario 12** were consolidated. While implementing iterative loops over object datasets might seem complex for checking just a couple of pre-defined items, it showcases an architecture designed to scale seamlessly whether validating 2, 10, or 100 products efficiently.

---

### 5. Checkout Flow

* **Object-Based Test Data Ingestion:** I implemented an object-based approach utilizing JSON structures to drive checkout validations. While this pattern could technically be back-ported to simpler fields like the login form, doing so prematurely can obscure test script readability. I prefer applying data-driven structures selectively where complex, multi-field datasets genuinely demand it.
* **Local Type Safety Boundaries:** Since the `CheckoutPrices` type definition is compact and exclusively consumed by the `CheckoutPage` class, I co-located it directly within the page object file rather than extracting it to a global types module, keeping related code cohesive.

---

### 6. End-to-End Composite Journey

* **The App Object Pattern Master Control:** To prevent "Fixture Pollution" and long, messy argument lists in comprehensive user flows like **Scenario 18**, I established a master `SauceDemoApp` class. This provides an elegant, single entry point to orchestrate all dependent Page Objects. Due to its superior readability and fluent feel, I also extended this master pattern to govern the standard checkout flow specs.