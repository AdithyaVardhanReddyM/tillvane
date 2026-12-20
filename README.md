# Tillvane web

Tillvane is invoicing for small agencies: clients, invoices, VAT and plans. This repository is the web app and its API.

## Stack

- Vite + React 18 + React Router 6, plain CSS (`src/styles.css`)
- Vercel serverless functions in `/api` (Node, ES modules)
- Font: Manrope (self-hosted via Fontsource)

## Getting started

```bash
npm install
npx vercel dev     # web app + /api functions on http://localhost:3000
npm run build
```

Every pull request gets its own Vercel preview deployment; `main` deploys to production.

## Routes

| Path | Page |
|---|---|
| `/signin` | Sign in |
| `/` | Dashboard: outstanding, overdue, recent invoices |
| `/invoices`, `/invoices/new`, `/invoices/:id` | Invoices |
| `/clients` | Clients (the Free plan allows 3) |
| `/settings` | Workspace, plan, danger zone |

## API

`POST /api/invoices/preview` returns an invoice's subtotal, VAT and total for a client. See `api/invoices/preview.js`.

## Demo workspaces

- **Northwind Studio**: a Bristol design studio on the Studio plan, with UK, French and Spanish clients.
- **Harbor & Pine**: a Falmouth studio on the Free plan (3 clients).

Demo sign-ins are created by the workspace owner; ask in #tillvane-dev.
