# AI-Assisted Test Automation Framework | Playwright & TypeScript

![Playwright](https://img.shields.io/badge/Playwright-Automation-2EAD33?logo=playwright&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![Jenkins](https://img.shields.io/badge/Jenkins-CI%2FCD-D24939?logo=jenkins&logoColor=white) ![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?logo=githubactions&logoColor=white) ![MySQL](https://img.shields.io/badge/MySQL-4479A1?logo=mysql&logoColor=white) ![Allure](https://img.shields.io/badge/Allure-Reporting-orange) ![AI](https://img.shields.io/badge/AI-Assisted_Development-8A2BE2)

## Overview

A QA automation portfolio project that tests the OpenCart storefront, Fake Store API and a MySQL-backed customer registration workflow. It demonstrates reusable Page Objects and fixtures, data-driven testing, cross-browser execution, CI and automated reporting.

The repository includes shared instructions and scenario prompts for AI-assisted test development with coding agents and MCP-enabled tools.

| Application | Testing scope |
|---|---|
| OpenCart | Web UI and e-commerce workflows |
| Fake Store API | REST API validation and simulated CRUD workflows |
| MySQL | Customer registration database validation |

## Execution highlights

| Metric | Result |
|---|---|
| Framework test coverage | 49 distinct test cases (12 UI, 36 API, 1 database) |
| Latest documented Firefox UI/API run | **48/48 passed** |
| Pass rate for that run | 100% |
| Failed / skipped / retries / flaky | 0 / 0 / 0 / 0 |
| Duration | 1m 36s |
| Execution environment | QA, Windows, 1 worker |
| Run date | December 10, 2026 |
| Recorded Linux sanity run | 8/8 passed |
| Browser projects | Chromium, Firefox, WebKit |

Standard Jenkins and Docker runs exclude the database test with `--grep-invert @db`.

![Custom report overview](docs/screenshots/custom-report-overview.png)

## Technology stack

| Area | Tools |
|---|---|
| Language and runtime | TypeScript, Node.js, npm, `@types/node` |
| Test automation | `@playwright/test` 1.65.2, browser fixtures, `APIRequestContext` |
| Configuration, data and validation | dotenv, Faker, csv-parse, xlsx, Ajv |
| Database | MySQL via mysql2 |
| Reporting | Playwright HTML and JUnit XML, custom HTML, allure-playwright |
| CI and containers | Jenkins, GitHub Actions, Docker Compose |
| Development | Git, GitHub, VS Code, Codex, Playwright MCP |

The dependency manifest also includes `@axe-core/playwright` and Luxon. Check declared and locked versions in [package.json](package.json) and [package-lock.json](package-lock.json).

## Test coverage

### Web UI — 12 tests

- Customer registration, valid and invalid login, logout
- Product search, add-to-cart and an end-to-end shopping workflow
- Five data-driven login cases registered from a JSON fixture

### REST API — 36 tests

- Authentication, products, carts and users
- GET, POST, PUT and DELETE requests
- Status codes, response bodies and Ajv validation against product, cart and user JSON schemas
- Positive and negative scenarios
- Product, cart and user CRUD workflows with reusable payloads and assertions

Fake Store API simulates write operations. The chained workflows reuse the ID returned by the create request in subsequent update and delete requests.

### Database — 1 test

The test registers a generated customer in the storefront, verifies the same record in OpenCart Admin and MySQL, then removes the generated data. Run it against a dedicated test environment with OpenCart Admin credentials and MySQL permissions for the verification and cleanup queries.

## Framework architecture

```text
Playwright_Opencart/
├── api/
│   ├── endpoints/        # Centralized API routes
│   └── schemas/          # Product, cart and user JSON schemas
├── fixtures/             # Reusable fixtures
├── pages/                # Page objects
├── prompts/              # AI-assisted development prompts
├── testdata/             # External test data
├── tests/
│   ├── api/              # API scenarios
│   ├── db/               # Database validation
│   └── web/              # UI scenarios
├── utils/                # Utilities and custom reporter
├── docs/screenshots/     # Execution evidence
├── .github/workflows/playwright.yml
├── .env.example          # Configuration template
├── playwright_mcp_context.md
├── playwright.config.ts
├── Jenkinsfile
├── Dockerfile
├── docker-compose.yml
├── docker-entrypoint.sh
├── package.json
└── README.md
```

```mermaid
flowchart TD
    A[Playwright Test Runner] --> B[Configuration and project selection]
    B --> C[Web UI tests]
    B --> D[REST API tests]
    B --> E[Database test - requires configured MySQL]
    C --> F[Page objects and fixtures]
    D --> G[Endpoints and assertions]
    E --> H[MySQL validation]
    F --> I[Test results]
    G --> I
    H --> I
    I --> J[Playwright HTML]
    I --> K[Custom HTML]
    I --> L[Allure]
```

Typed fixtures supply Page Objects backed by the test's Playwright page. Shared utilities handle API assertions, Faker-generated customer data, MySQL queries and data loading. The data reader supports JSON, CSV and XLSX. The data-driven login suite reads JSON.

![Framework structure and API workflow](docs/screenshots/framework-structure.png)

## Cross-browser execution

Playwright projects target Chromium, Firefox and WebKit. Use `--project` to select a browser or repeat it for a multi-browser run. Omitting it runs the selected suite once per configured project. Local runs are headed by default. CI runs are headless unless launched with `--headed`.

```bash
npm run test:web -- --project=chromium
npm run test:web -- --project=firefox
npm run test:web -- --project=webkit
npm run test:web -- --project=firefox --project=webkit
```

The live and final custom HTML reports derive the Browser badge from the projects represented in the run. The reporter uses each project's explicit browser name or its Playwright device preset's browser type. It lists each browser once, such as `firefox, webkit`, and shows `N/A` when the run supplies no browser metadata. The fix removed the lookup that always picked the first configured project.

Local smoke checks verified the badge for Firefox, WebKit and multi-browser runs.

## Setup and execution

Use Node.js 22.13+ on the 22.x release line or Node.js 24.x, npm 10+ and Git. The Docker workflow requires Docker Compose. The database test requires a matching OpenCart and MySQL test environment.

Clone the repository and run these commands from its root.

```bash
npm ci
npx playwright install
```

Copy `.env.example` to `.env` for a fresh checkout. Use `cp .env.example .env` in Bash or `Copy-Item .env.example .env` in PowerShell. Set the application URLs, dedicated test credentials and API data for the suites you plan to run. Keep private values in the ignored `.env` file or your CI secret store.

Run the same 48-case selection as the documented Firefox execution.

```bash
npm run test:master -- --project=firefox --grep-invert @db
```

Use `npm run test:db -- --project=firefox` when OpenCart Admin and MySQL are configured. The local `test:master` script includes that case by default.

| npm command | Tag | Coverage per project |
|---|---|---|
| `npm run test:master` | `@master` | 49 cases across UI, API and database |
| `npm run test:web` | `@web` | 12 Web UI cases |
| `npm run test:api` | `@api` | 36 REST API cases |
| `npm run test:db` | `@db` | 1 database verification case |
| `npm run test:sanity` | `@sanity` | 8 core checks |
| `npm run test:regression` | `@regression` | 41 regression cases |
| `npm run test:e2e` | `@end-to-end` | 5 workflow cases |
| `npm run test:datadriven` | `@datadriven` | 5 data-driven login cases |

Tags overlap. `npm run test:master:headed` forces headed mode, and `npm run test:sanity:debug` opens the Playwright Inspector for the sanity suite.

## Reporting

### Custom HTML report

Open `custom-report/index.html` for the latest run or `custom-report/history.html` for previous runs. The live dashboard shows run metadata, outcomes, retries, severity and test durations. Test details include recorded steps and available failure attachments.

![Custom report analytics](docs/screenshots/custom-report-analytics.png)

### Native Playwright HTML report

Open the native HTML report from `reports/` with `npx playwright show-report reports`. It provides results, project information, tags, durations and available failure artifacts. JUnit XML is written to `reports/results.xml`.

![Playwright HTML report](docs/screenshots/playwright-report.png)

### Allure report

The Allure reporter writes raw results to `allure-results/`. The Jenkins Allure plugin renders the report in CI. An independently installed Allure CLI can render the same results locally.

![Allure report](docs/screenshots/allure-report.png)

The native Playwright and Allure screenshots show an earlier successful Firefox run. The custom report screenshots show the later run after the browser metadata fix.

## CI and Docker

### Jenkins

The Windows pipeline accepts `TEST_SUITE`, `BROWSER` and `MODE` parameters. It installs the selected browser, executes the suite with `@db` excluded, and archives report outputs. It publishes Playwright HTML, custom HTML, JUnit results and an Allure report when Allure results are available. The Email Extension plugin sends the build status, test suite, browser, execution mode and report links to recipients configured in Jenkins.

```mermaid
flowchart LR
    A[GitHub] --> B[Jenkins]
    B --> C[Install dependencies]
    C --> D[Execute selected tests]
    D --> E[Generate and publish reports]
    E --> F[Email notification]
```

![Jenkins success email](docs/screenshots/jenkins-notification.png)

### GitHub Actions

The Playwright Tests workflow runs on pushes and pull requests targeting `master` and supports manual dispatch with suite, browser and mode selections. It runs on Windows, defaults to Chromium in headless mode and filters out both `@api` and `@db`. It uploads Playwright HTML, custom HTML and raw Allure results as artifacts. See the [workflow definition](.github/workflows/playwright.yml).

### Docker

The image uses Playwright 1.65.2 on Ubuntu Noble. Compose loads `.env`, runs headless by default, and writes reports and test artifacts to the host through mounted directories. The entrypoint accepts a suite name followed by Playwright flags and applies `--grep-invert @db` in standard runs.

```bash
docker compose build
docker compose run --rm playwright-tests master --project=firefox
docker compose run --rm playwright-tests sanity --project=chromium
```

## AI-assisted development

The shared agent context defines conventions for Page Objects, fixtures, assertions and reporting. The scenario prompts cover the UI, API, database and utility layers. Coding agents such as Codex and Playwright Test Agents can use these files for scenario planning, test generation, debugging and refactoring. See the [agent context](playwright_mcp_context.md) and [scenario prompts](prompts/).

When configured in an agent client, Playwright MCP can assist with browser exploration and locator discovery during development. Playwright Test runs the suites and checks their assertions locally and in CI.

## Engineering practices demonstrated

- Modular test design and separation of concerns
- Page Object Model and reusable API assertions
- Externalized test data and environment configuration
- Positive, negative and workflow-based testing
- Browser and suite selection through configuration
- Automated reporting, continuous integration and containerized execution
- AI-assisted development with execution-based validation

## Author

**Rahul Kumar**
