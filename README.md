# ProjectFlow

A client portal built with Payload CMS, Next.js and SQLite. Staff manage projects and documents. Clients see only their own work.

## Run locally

Use Node.js 24.22.3 or later in the 24.x series. Copy `.env.example` to `.env` and replace the placeholder secrets.

```sh
npm ci
npm run dev
```

Create the first staff account in [Admin](http://localhost:3000/admin), then add a client for the [portal](http://localhost:3000/portal). The [demo](http://localhost:3000/portal/demo) uses sample data and needs no login.
