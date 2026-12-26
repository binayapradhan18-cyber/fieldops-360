# FieldOps 360

FieldOps 360 is a field operations platform for organizations whose staff work on site: managers assign tasks from a desktop app, field workers carry them out on a phone, and administrators manage the organization. It is multi-tenant, so each organization sees only its own data.

This is a learning project. It is built one task at a time, and every decision is explained before the code is written.

## Requirements

| Tool           | Version used | Needed for                        |
| -------------- | ------------ | --------------------------------- |
| Node.js        | 24           | Everything                        |
| npm            | 11           | Installing and running            |
| Docker Desktop | 29           | The PostgreSQL database           |
| Expo Go        | Latest       | Running the mobile app on a phone |

## First-time setup

Run these from the project folder. The commands are written for Windows Command Prompt.

1. Install the packages for all workspaces:

   ```
   npm install
   ```

2. Create the environment files from their examples:

   ```
   copy .env.example .env
   copy apps\api\.env.example apps\api\.env
   copy apps\desktop\.env.example apps\desktop\.env
   copy apps\admin\.env.example apps\admin\.env
   ```

3. Replace every `change-me` in the new files with your own values:
   - `POSTGRES_PASSWORD` in `.env`, and the same password inside `DATABASE_URL` in `apps\api\.env`
   - `JWT_SECRET` in `apps\api\.env`: a random text of at least 32 characters
   - the three `SEED_..._PASSWORD` values in `apps\api\.env`: the passwords of the sample users

4. Start the database, then create the tables and the sample users. Docker Desktop must be running.

   ```
   npm run db:up
   cd apps\api
   npx prisma migrate deploy
   npx prisma generate
   npx prisma db seed
   cd ..\..
   ```

5. For the tests, create the test environment file and put the database password in its `DATABASE_URL`:

   ```
   copy apps\api\.env.test.example apps\api\.env.test
   ```

The `.env` and `.env.test` files hold real values and are never committed. The example files hold placeholders and are committed.

The seed creates two sample organizations, `demo` and `acme`. Log in with an organization, an email from `apps\api\.env` and its password.

## Running it

| What              | Command               | Address                      |
| ----------------- | --------------------- | ---------------------------- |
| Database and API  | `npm run dev`         | http://localhost:4000/health |
| API documentation | starts with the API   | http://localhost:4000/docs   |
| Desktop app       | `npm run dev:desktop` | http://localhost:5180        |
| Admin app         | `npm run dev:admin`   | http://localhost:5181        |
| Mobile app        | `npm run dev:mobile`  | Scan the QR code in Expo Go  |

`npm run dev` needs Docker Desktop to be running. It starts the database, waits until it is ready, and then starts the API in watch mode.

`/health` answers with status 200 when the database is reachable and 503 when it is not.

For the mobile app, the phone and the computer must be on the same Wi-Fi network.

## Folder map

```
fieldops-360/
  apps/
    api/        Express API (Node.js, TypeScript)
    desktop/    Desktop web app for managers (React, Vite)
    admin/      Admin web app (React, Vite)
    mobile/     Mobile app for field workers (React Native, Expo)
  packages/
    shared/     Constants and types used by the API and all three clients
  docs/         Notes, including the learning log
  docker-compose.yml    The PostgreSQL database
  tsconfig.base.json    TypeScript settings shared by the workspaces
  eslint.config.mjs     Lint rules for the whole project
```

This is an npm workspaces monorepo: one repository, one `npm install`, and one `node_modules` folder at the root.

## Commands

All of these run from the project root.

| Command                | What it does                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| `npm run dev`          | Starts the database and the API                                                            |
| `npm run dev:desktop`  | Starts the desktop app                                                                     |
| `npm run dev:admin`    | Starts the admin app                                                                       |
| `npm run dev:mobile`   | Starts Metro for the mobile app                                                            |
| `npm run db:up`        | Starts the database and waits until it is ready                                            |
| `npm run db:down`      | Stops the database. The data is kept in a volume.                                          |
| `npm run typecheck`    | Checks types in every workspace                                                            |
| `npm run lint`         | Runs ESLint on the whole project                                                           |
| `npm run format`       | Formats every file with Prettier                                                           |
| `npm run format:check` | Reports files that are not formatted                                                       |
| `npm test`             | Runs the API tests against the `fieldops_test` database. Needs the database to be running. |

Run `typecheck`, `lint`, `format` and `test` before every commit.

The tests use their own database, `fieldops_test`, which the first run creates. They never touch the development database.

## Decisions

Each decision is listed with its reason, so it can be revisited when the reason no longer holds.

| Decision                                                                          | Reason                                                                                                                                                          |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One repository with npm workspaces                                                | The API and the three clients share code, and one install keeps their versions together.                                                                        |
| Shared values live in `packages/shared`                                           | A list such as the task statuses is written once and imported everywhere, so the server and the screens cannot disagree.                                        |
| TypeScript 6, not 7                                                               | The ESLint plugin for TypeScript does not support version 7 yet.                                                                                                |
| One TypeScript and one ESLint setup at the root                                   | Every workspace is checked by the same rules with one command.                                                                                                  |
| React pinned to one exact version in all three clients                            | Expo requires an exact React version, and two copies of React in one project cause failures. After changing a React version, run `npm dedupe`.                  |
| Node runs the API's TypeScript files directly                                     | There is no build step during development. Imports between the API's own files must end in `.ts`.                                                               |
| Configuration in `.env` files                                                     | Ports, passwords and addresses differ per machine and must not be in the code.                                                                                  |
| PostgreSQL in Docker, on port 5433                                                | The database is defined in one file and is the same on every machine. Port 5432 is left free for a locally installed PostgreSQL.                                |
| The API reports its database in `/health` and keeps running if the database stops | A health address should tell the truth, and a database restart should not take the API down.                                                                    |
| Tables are never created by hand                                                  | Every table comes from a Prisma migration file that is committed to Git, so every machine builds the same database.                                             |
| Passwords are hashed with Argon2id from Node's own `crypto` module                | A stolen database does not reveal passwords, and no extra package is needed.                                                                                    |
| A short access token and a long refresh token                                     | The access token (a JWT, 15 minutes) is checked without a database query. The refresh token (7 days, one use) is stored only as a hash, so it can be cancelled. |
| Input is validated with Zod                                                       | One schema checks the request, gives the TypeScript type and feeds the API documentation.                                                                       |
| Permissions are checked by key, not by role name                                  | A route asks for `user.manage`. Which roles hold that permission can change without changing code.                                                              |
| Routes never query the database directly                                          | Every query goes through a repository that is bound to the caller's organization, so a route cannot forget the organization filter. A lint rule enforces it.    |
| A record of another organization answers 404, not 403                             | The API does not reveal that the record exists.                                                                                                                 |
| Tests run against a real PostgreSQL database                                      | Tenant isolation depends on real queries, so a fake database would prove nothing.                                                                               |
| Commits go directly to `main`                                                     | One person works on the project, so branches and pull requests would add steps without adding review.                                                           |

## Status

The project follows a roadmap of 11 phases.

| Phase | Subject                              | State       |
| ----- | ------------------------------------ | ----------- |
| 1     | Project setup and architecture       | Complete    |
| 2     | Authentication and authorization     | Complete    |
| 3     | PostgreSQL database and backend APIs | Not started |
