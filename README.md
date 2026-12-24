# ProjectFlow

A client portal built with **Payload CMS 3, Next.js 16, TypeScript and SQLite**. Staff manage projects in Payload. Clients sign in to see their deadlines, budgets, task progress and documents.

![StudioK project dashboard with client projects, progress and tasks](docs/projectflow.png)

## Two ways to explore

| Route | What you can do |
| --- | --- |
| [Demo](http://localhost:3000/portal/demo) | Search six sample projects, filter by status, sort by deadline and check off tasks. Reload to reset. |
| [Client portal](http://localhost:3000/portal) | Sign in with a client account to view assigned projects and download documents. |
| [Payload admin](http://localhost:3000/admin) | Create client accounts, assign projects, update tasks and upload files. |

The standalone Netlify demo runs entirely in the browser with fictional data. It contains no database or real accounts. The links above use the local Next.js server.

## Run locally

Use Node.js 24.22.3 or a newer 24.x release and npm. From a fresh checkout run

```sh
npm ci
cp .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Run the last command separately for each of `PAYLOAD_SECRET`, `CRON_SECRET` and `PREVIEW_SECRET`. Paste each generated value into its own entry in `.env`. Keep the default SQLite URL for local development.

1. Run `npm run dev`. Open [Payload admin](http://localhost:3000/admin) to initialize the database and create the first staff account.
2. In **ProjectFlow → Clients**, create a company with an email and password. Staff provision client accounts. There is no public sign-up.
3. In **Projects**, assign a project to that client, set a deadline and add tasks. In **Documents**, upload a PDF, JPEG or PNG and select the project.
4. Open [the portal](http://localhost:3000/portal) in a private window and sign in as the client. Edit a task in the admin window and refresh the portal to see the new progress.

The original Payload website template also includes pages, posts and a sample content seeder. You can skip the seeder for ProjectFlow.

## How access works

- [Collections and permissions](src/collections/Flow.ts) define separate client accounts, projects and documents. Staff use the [Users collection](src/collections/Users/index.ts). Client reads are scoped to the authenticated client ID, including files linked through a project.
- [Portal server component](src/app/%28flow%29/portal/page.tsx) authenticates the request and passes the user to the Payload Local API with `overrideAccess: false`.
- [Project board](src/app/%28flow%29/portal/board.tsx) renders the dashboard. Task editing on the board is limited to demo mode.
- Move or delete linked documents before deleting a project, and reassign projects before deleting a client.

## Build and verify

| Command | Purpose |
| --- | --- |
| `npm run check:types` | Check TypeScript without emitting files. |
| `npm run test:demo` | Build the standalone demo and verify its main interactions. |
| `npm run build` | Build the full application after initializing SQLite as described above. |
| `npm start` | Start the production build after stopping the development server. |

For a permissions check, create two clients with distinct projects. In separate sessions, confirm each sees only its own records at `/api/projects` and cannot open the other client's document URL or the admin panel.

## Publish the standalone demo

Run `npm run build:demo` and deploy only the generated `netlify-demo/` directory. The build also creates `ProjectFlow.html` for offline viewing and a ZIP on macOS. Generated files, local credentials, SQLite databases and private uploads are excluded from Git.

The full application needs a Node.js server and persistent storage for the SQLite database and uploaded files.
