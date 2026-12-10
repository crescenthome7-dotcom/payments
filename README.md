# Demo Payments: React + Node + Playwright

A local-only sample for demonstrating browser automation. It contains a React
login page, a payment form with JavaScript validation, a small Node/Express API,
and Playwright end-to-end tests with an HTML report.

> **Mock only:** this project does not connect to a payment provider. Never use
> real credentials or card details. Cardholder, card number, expiry, and CVV
> stay in the browser; the server receives only a fixed `$25.00` demo amount.

## Requirements

- Node.js 20 or newer and npm
- Visual Studio Code (optional; recommended for editing)

This machine does not have a system-wide Node installation, so a verified
project-local runtime is available in `.tools/node`. In each VS Code terminal,
from the project root, make it available before running the commands below:

```sh
export PATH="$PWD/.tools/node/bin:$PATH"
```

For a fresh checkout without `.tools/node`, install Node.js 20 or newer and npm
first; the local runtime is intentionally excluded from version control.

## Install

Open this folder in VS Code, then open **Terminal → New Terminal** and run:

```sh
npm install
npx playwright install chromium
```

## Start the application

In the project terminal, run:

```sh
npm run dev
```

This starts the Node API and Vite development server. Open
<http://127.0.0.1:5173> in a browser. Keep the terminal running while using
the app or tests. Press `Ctrl+C` to stop both servers.

Demo login:

- Username: `demo_user`
- Password: `Password123!`

On the payment page, use only the fictional test data shown in the app, for
example card number `4242 4242 4242 4242`, a future expiry such as `12/30`, and
CVV `123`. The payment is simulated; no money is moved.

## Run the automated tests

In another terminal in the same project folder, run:

```sh
npm run test:e2e
```

Playwright starts the app automatically when needed, runs the browser tests,
and writes an HTML report to `playwright-report/`.

## Open the report

After the test command completes, run:

```sh
npm run report
```

The report opens in your browser and includes pass/fail results, test details,
and traces for failed tests. The command expects a report from a previous test
run.

## What the tests cover

- An unauthenticated visitor is redirected from payment to login.
- Invalid login credentials show an error.
- Valid demo credentials open the payment form.
- Required payment fields and malformed card, expiry, and CVV values are
  rejected with field-level feedback.
- Valid fictional card data produces a mock success, and the test verifies the
  payment API receives only the fixed amount—not card details.

## Project layout

```text
server/                  Node/Express demo API
src/                     React UI and browser-side validation
tests/                   Playwright end-to-end tests
playwright.config.js     Test runner, browser, report, and local server config
```
