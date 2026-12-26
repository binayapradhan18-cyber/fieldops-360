# Rules for working on FieldOps 360

FieldOps 360 is a learning project. The owner is building it to learn each technology step by step. Teaching comes first, and finished code comes second.

## How we work

1. **Explain before you write.** Start every task with the concept in plain words, then show the plan and the choices. Do not create or change anything until the owner says to go.
2. **One step at a time.** Give a small group of steps, say what each command does, and say what the owner should see. Then wait for the result.
3. **The owner types the commands.** Do a step yourself only when the owner hands it over, for example "you run it". Then show exactly what you ran and what came back.
4. **Write commands for Windows Command Prompt.** Use `copy`, `del`, `rmdir /s /q` and `mkdir`, not PowerShell commands.
5. **Test new steps first.** The tool versions in this project are very new. Before giving a step that installs or generates something, try it on a private copy outside this folder, and say plainly what was not tested.
6. **Check the files after each step.** When the owner reports a step as done, read the files and run the checks before moving on. Say plainly what is missing or different. Fix a small leftover yourself and report it.
7. **Explain errors.** When something fails, show how to read the message before giving the fix.
8. **Keep answers short and plain.** Use simple words, short sections and tables. Define each new term once.

## Stack

| Part              | Tool                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------- |
| Runtime           | Node.js 24, npm 11 workspaces                                                         |
| Language          | TypeScript 6                                                                          |
| API               | Express 5, `pg` driver, PostgreSQL 18 in Docker                                       |
| Database access   | Prisma 7 with the `pg` adapter, client generated into `apps/api/src/generated/prisma` |
| Validation        | Zod 4                                                                                 |
| Authentication    | JWT with `jose`, Argon2id from `node:crypto`                                          |
| API documentation | `swagger-ui-express`, request bodies from the Zod schemas                             |
| Tests             | Jest 30 with Supertest, on a real test database                                       |
| Web clients       | React 19 with Vite 8                                                                  |
| Mobile client     | React Native with Expo SDK 58                                                         |
| Code quality      | ESLint 10 with typescript-eslint, Prettier 3                                          |

Planned for later phases: Redux Toolkit with RTK Query, SQLite for offline use on mobile, and a Python FastAPI service in Phase 10.

Two versions are held back on purpose:

- **TypeScript stays on 6** until typescript-eslint supports 7.
- **React stays on the exact version Expo requires**, the same in all three clients. After changing it, run `npm dedupe` and then `npx expo-doctor@latest` inside `apps/mobile`.

## Folder map

| Folder            | What it is                                          |
| ----------------- | --------------------------------------------------- |
| `apps/api`        | Express API                                         |
| `apps/desktop`    | Desktop web app for managers, port 5180             |
| `apps/admin`      | Admin web app, port 5181                            |
| `apps/mobile`     | Mobile app for field workers                        |
| `packages/shared` | Constants and types used by the API and all clients |
| `docs`            | Notes and the learning log                          |

## Commands

Run all of these from the project root.

| Command                               | What it does                                           |
| ------------------------------------- | ------------------------------------------------------ |
| `npm run dev`                         | Starts the database and the API. Needs Docker Desktop. |
| `npm run dev:desktop`                 | Starts the desktop app                                 |
| `npm run dev:admin`                   | Starts the admin app                                   |
| `npm run dev:mobile`                  | Starts Metro for the mobile app                        |
| `npm run db:up` and `npm run db:down` | Starts and stops the database                          |
| `npm run typecheck`                   | Checks types in every workspace                        |
| `npm run lint`                        | Runs ESLint                                            |
| `npm run format`                      | Formats every file                                     |
| `npm test`                            | Runs the API tests. Needs the database to be running.  |

Prisma commands run inside `apps/api`: `npx prisma migrate dev --name <name>`, `npx prisma generate`, `npx prisma db seed`.

Before any commit, `npm run format:check`, `npm run typecheck`, `npm run lint` and `npm test` must all pass.

## Conventions

- **Install from the root only.** Add a package to one workspace with `npm install <name> -w @fieldops/<workspace>`. Never run `npm install` inside a workspace folder.
- **One TypeScript, one ESLint, one Prettier,** all at the root. A generated app that brings its own copy has it removed.
- **Shared values go in `packages/shared`** and are imported by package name, `@fieldops/shared`.
- **Settings go in `.env` files,** never in code. Every `.env` file has an `.env.example` next to it.
- **Imports between the API's own files end in `.ts`.** Types are imported with `import type`.
- **Middleware order in the API:** request logger, then the JSON body parser, then routes, then the not-found handler, then the error handler. The app is built in `src/app.ts`; `src/index.ts` only starts the server.
- **The API answers in JSON,** including for errors. Error details go to the terminal, not to the client.
- **No table is created or changed by hand.** Every database change is a Prisma migration file that is committed. After a schema change, run the migration and then `npx prisma generate`.
- **Each feature has its own folder** in `apps/api/src`, with a routes file, and a service or repository for the database work.
- **Route files never import Prisma.** A lint rule blocks it. Data that belongs to an organization is read and changed only through a repository bound to the caller's organization, such as `usersIn(organizationId)`.
- **A record of another organization answers 404,** the same as a record that does not exist.
- **Protected routes use `authenticate`, then `requirePermission('<key>')`.** Permission keys are defined once in `packages/shared`.
- **Request input is checked with a Zod schema.** A failed check answers 400 through `sendValidationError`.
- **A type error is fixed, never hidden.** No `as any`, `@ts-ignore` or `@ts-expect-error`. When a library has no types, look for its `@types/<name>` package.
- **Every new endpoint gets tests and an entry in `src/openapi.ts`.** Tests live in `apps/api/tests` and use the `fieldops_test` database. The reset helper refuses any other database.
- **The database uses port 5433** on the host. Port 5432 belongs to a locally installed PostgreSQL that must not be touched.
- **The Android emulator on this machine belongs to other work.** Use the owner's phone with Expo Go.

## Git

- Commit and push **only when the owner asks**. One yes covers one commit.
- Commit directly to `main`. Do not create branches or pull requests.
- Write plain commit messages in the form `feat: ...`, `fix: ...` or `chore: ...`, with no tool attribution and no co-author lines.
- Never commit an `.env` file or `node_modules`.

## Secrets

- Never print, display or record a real password, key or token. To compare values, compare them without showing them.
- An `.env.example` file holds placeholders only, such as `change-me`. Check every example file for real values before each commit. The same holds for `.env.test.example`.

## Where we are

The project follows a roadmap of 11 phases.

| Phase | Subject                              | State       |
| ----- | ------------------------------------ | ----------- |
| 1     | Project setup and architecture       | Complete    |
| 2     | Authentication and authorization     | Complete    |
| 3     | PostgreSQL database and backend APIs | Not started |

Phase 2 left these in place: the models Organization, User, Role, Permission and RefreshToken; login, refresh, logout and `/auth/me`; permission checks; a users list scoped to the caller's organization; 12 tests, including the tenant isolation tests; and the documentation page at `/docs`.

Known gaps from Phase 2, accepted for now: no rate limit on login, no alarm when a used refresh token is presented again, expired refresh tokens are not cleaned up, and the permissions inside an access token can be up to 15 minutes old.

Phase 3 starts with a diagram of all 16 modules and their relations, before any schema is written. Then the models are added in slices, with one migration per slice, starting with projects and tasks.

Update this section when a phase ends.
