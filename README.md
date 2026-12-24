# ProjectFlow

A client portal built with Payload CMS, Next.js and SQLite. Staff manage projects and documents. Clients see only their own work.

## Local demo

Use Node.js 24.22.3 or later in the 24.x series. Start in a fresh folder without copying any .env files.

```sh
git clone --branch demo/local-logins https://github.com/AcaRadm/ProjectFlow.git ProjectFlow-demo
cd ProjectFlow-demo
npm install
npm run dev
```

| Role | Email | Password |
| --- | --- | --- |
| [Staff admin](http://127.0.0.1:3000/admin) | admin@example.test | DemoAdmin123! |
| [Client](http://127.0.0.1:3000/portal) | client@example.test | DemoClient123! |

Use a private window for the second role. If port 3000 is busy, use the local port printed by Next.js.

On first launch, npm runs the demo setup before Next.js starts. It creates a private development configuration, a local SQLite database and a sample project with three tasks. Later launches reuse your data. Existing local configurations skip setup and keep their original accounts.

These credentials are public. Keep this demo on loopback with sample data only. Do not deploy the demo database or expose the server through a tunnel.

## Manual setup without demo accounts

Use Node.js 24.22.3 or later in the 24.x series. Copy `.env.example` to `.env` and replace the placeholder secrets.

```sh
npm ci
npm run dev
```

Create the first staff account in [Admin](http://localhost:3000/admin), then add a client for the [portal](http://localhost:3000/portal). The [demo](http://localhost:3000/portal/demo) uses sample data and needs no login.
