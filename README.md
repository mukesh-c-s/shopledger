# ShopLedger

A Node.js and Express application for wholesale and retail billing, inventory management, and ledger tracking.

## Run locally

Install dependencies with `npm install`, then start the server with `npm start`. The app listens on `http://localhost:3000` by default.

## Project structure

- `routes/` contains the HTTP handlers.
- `lib/` contains order, inventory, pricing, tax, ledger, report, and storage logic.
- `public/` contains the browser client.

The local database is stored in `data/db.json` and is excluded from version control.