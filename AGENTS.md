# Repository Guidelines

## Project Structure

ShopLedger is a small Node.js and Express application. `server.js` wires the API routes and serves the browser client. Put business logic in `lib/` (orders, inventory, pricing, tax, ledger, reports, and JSON storage) and HTTP handlers in `routes/`. The UI lives in `public/` (`index.html`, `js/`, and `css/`); `docs/architecture.svg` documents the design. `data/db.json` is the local application database.

## Build, Run, and Test

- `npm install` installs dependencies from `package-lock.json`.
- `npm start` starts the server at `http://localhost:3000` (or the port set by `PORT`).
- `npm test` currently exits with an “no test specified” error; no test framework or suite is configured yet. Do not treat it as a passing validation command.

There is no separate build or lint script. For changes, run the app and manually exercise the relevant UI or API flow; add automated tests if introducing a test framework or expanding behavior.

## Coding Style

Follow the existing CommonJS JavaScript style: two-space indentation, single-quoted strings, semicolons, and `var` declarations. Use descriptive lower camel case for functions and variables. Keep route-specific request and response handling in `routes/`, and reusable domain behavior in `lib/`. Match surrounding file conventions when editing HTML, CSS, and browser JavaScript.

## Data and Configuration

`lib/store.js` reads and writes `data/db.json` directly. Treat this file as persistent local data: avoid overwriting unrelated records or committing temporary test changes. Keep machine-specific settings out of tracked data. Server settings and shop/tax defaults are in `config.js`; use environment variables for deployment-specific values where supported.

## Commits and Pull Requests

No Git history or repository-specific PR template is available here, so use clear imperative commit subjects (for example, `Fix order cancellation inventory release`). PRs should explain the user-visible change, note affected routes or data behavior, include manual verification steps, and add screenshots for UI changes. Call out any data migration or configuration impact.

