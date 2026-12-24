# ProjectFlow

A client portal built with Payload CMS, Next.js and SQLite. Staff manage projects and documents. Clients see only their own work.

## Try both logins locally

Use Node.js 24.22.3 or later in the 24.x series and a fresh clone. Skip the manual .env setup below.

```sh
npm ci
npm run seed:demo
npm run dev -- --hostname 127.0.0.1
```

Save the two passwords printed by the seed command. Each checkout generates its own passwords.

- [Staff admin](http://localhost:3000/admin) — admin@example.test
- [Client portal](http://localhost:3000/portal) — client@example.test

Use separate browser profiles or a private window to test both roles at once. The client has one sample project with three tasks.

The command creates a local `.env` and `projectflow-demo.db` and refuses to replace an existing database. For subsequent sessions, run only the dev command. If you lose the passwords, repeat setup in another fresh clone.

## Manual setup without sample accounts

Use Node.js 24.22.3 or later in the 24.x series. Copy `.env.example` to `.env` and replace the placeholder secrets.

```sh
npm ci
npm run dev
```

Create the first staff account in [Admin](http://localhost:3000/admin), then add a client for the [portal](http://localhost:3000/portal). The [demo](http://localhost:3000/portal/demo) uses sample data and needs no login.
