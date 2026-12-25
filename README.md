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
| [North Studio](http://127.0.0.1:3000/portal) | client@example.test | DemoClient123! |
| [Hotel Vela](http://127.0.0.1:3000/portal) | vela@example.test | DemoVela123! |

Use a private window for the second role. If port 3000 is busy, use the local port printed by Next.js.

On first launch, npm runs the demo setup before Next.js starts. It creates a private development configuration, a local SQLite database and four projects with tasks, comments and downloadable PNG palettes. Later launches reuse your data. Existing local configurations skip setup and keep their original accounts.

These credentials are public. Keep this demo on loopback with sample data only. Do not deploy the demo database or expose the server through a tunnel.

## What to try

1. Sign in as North Studio. Open the website project, view its palette and post a comment. Refresh to see the saved message.
2. In a separate browser profile, sign in as staff. Find the message in ProjectFlow → Comments. Open /portal as staff to reply.
3. In Projects, change the gallery task to Done and save. Refresh the client view to see progress rise from 33% to 67%.
4. Sign out of the client portal and sign in as Hotel Vela. Only Hotel booking and its own conversation and palette should appear.

The public /portal/demo page is an independent sandbox. Use /portal for these saved changes. For a previous installation, clone into a new folder to try the expanded sample data.

## Manual setup without demo accounts

Use Node.js 24.22.3 or later in the 24.x series. Copy `.env.example` to `.env` and replace the placeholder secrets.

```sh
npm ci
npm run dev
```

Create the first staff account in [Admin](http://localhost:3000/admin), then add a client for the [portal](http://localhost:3000/portal). The [demo](http://localhost:3000/portal/demo) uses sample data and needs no login.
