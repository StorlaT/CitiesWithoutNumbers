# Test Strategy

## Approach
Testing is risk-based. Initial focus is static serving, asset integrity, JSON validity, relative paths, and accessibility foundations. Automated browser testing is planned for later phases but Playwright is not installed or configured during Phase 1.

## Functional testing
- Entry point loads with HTTP, not only `file://`.
- The room image loads from its relative path.
- Module initialization does not generate console errors.
- Empty JSON files parse successfully.

## Navigation and keyboard testing
- Skip link and navigation controls are reachable.
- Keyboard focus is visible.
- Future room objects will have an equivalent text navigation path.

## Responsive and cross-browser testing
Test representative desktop, tablet, and mobile widths in current Chromium, Firefox, and WebKit-capable environments.

## Accessibility
Conduct manual keyboard review and automated structural checks. Confirm names, headings, contrast, focus visibility, reduced motion, and touch target suitability.

## Touch interaction
Future interaction testing will cover tap, no-hover behavior, and accidental-touch prevention.

## Asset and data validation
- Preserve and verify the original PNG.
- Check every relative asset reference.
- Validate UTF-8 and JSON syntax.
- Test missing JSON or assets using graceful fallback behavior in later implementations.

## GitHub Pages compatibility
Serve at a project-style `/CitiesWithoutNumbers/` path and verify assets and modules.

## Performance and regression
Check image payload, module count, and layout stability. Re-run prior acceptance checks after later feature changes.

## Gherkin acceptance examples
```gherkin
Feature: Static project foundation

  Scenario: The landing page loads over HTTP
    Given the project is served from a static HTTP server
    When a visitor opens the site root
    Then the Vespor room page is displayed
    And no JavaScript module import error is reported

  Scenario: The room artwork is available
    Given the page is opened through project-level hosting
    When the room section is rendered
    Then vespor-room.png loads through a relative path

  Scenario: Future data is absent rather than fabricated
    Given a campaign JSON file has no confirmed records
    When its contents are viewed
    Then it contains an empty valid collection
```
