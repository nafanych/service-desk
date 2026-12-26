# Service Desk

A help desk web app for managing internal support tickets. Users submit tickets with a category, priority, and optional attachment. Support agents pick up tickets from a shared queue and send them back to the requester for review. Each ticket keeps a history of changes. Administrators manage accounts and roles and have access to an activity log.

Built with Vue 3, TypeScript, Pinia, Express, and MySQL. The interface is in Russian.

## Local setup

You need Node.js 22.18+ on the 22.x line or Node.js 24.12+, npm, and a running MySQL server.

1. Clone the repository and install dependencies.

   ```bash
   git clone https://github.com/nafanych/service-desk.git
   cd service-desk
   npm ci
   npm ci --prefix frontend
   npm ci --prefix backend
   ```

2. Create an empty database named `service-desk-db`. The backend creates the tables on startup. It connects to `localhost:3306` as `root` with an empty password by default. Update [`backend/sources/db.ts`](backend/sources/db.ts) if your local settings differ.

3. Run the frontend and backend from the repository root.

   ```bash
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173). The API runs on port `3000`.

New accounts have the `user` role. To try the shared queue or the admin panel, register an account and set its role to `executor` or `admin` in the `accounts` table. Sign in again with that account.

For optional email notifications, copy [`.env.example`](.env.example) to `.env` in the repository root and fill in the SMTP settings.

## Project structure

```text
frontend/src/        Vue pages, components, routes, and Pinia stores
backend/sources/    Express API, authentication, and ticket workflow
types/              Shared TypeScript types
service-desk-db.sql MySQL schema export
```
