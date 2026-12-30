# Velora

**Every move matters.**

![Node.js 24 LTS](https://img.shields.io/badge/Node.js-24_LTS-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-HTTP-000000?logo=express&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-code--first-E10098?logo=graphql&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Sequelize-003B57?logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)

Velora is a fitness and social tracking platform. 

**Contents:** [Features](#features) · [Tech stack](#tech-stack) · [Architecture](#architecture) · [Quick start](#quick-start) · [Database](#database) · [Documentation](#documentation) · [Flow A](#flow-a-account-profile-and-follow) · [Testing](#testing) · [Who does what](#who-does-what) · [Git workflow](#git-workflow)

## Features

| Feature | What users can do | Status |
| --- | --- | --- |
| Accounts | Register, log in and see their own account details. | API and frontend implemented |
| Profiles | View a public profile and edit their own profile. | API implemented; own profile page in the frontend |
| Social connections | Follow and unfollow users, see who they follow and who follows them. | API implemented; lists on the profile page |
| Activities | Record runs, rides and walks with distance, duration and pace. | Planned |
| Goals and statistics | Set distance goals and view totals for a selected period. | Planned |
| Challenges | Join challenges and compete on a leaderboard. | Planned |
| Feed and notifications | See public activities, like and comment, and receive notifications. | Planned |
| Search | Find users, public activities and challenges. | Planned |

## Tech stack

| Part | Technologies |
| --- | --- |
| Backend | Node.js 24 LTS, JavaScript ES modules, Express, `graphql-http` |
| API | GraphQL.js, code-first schema |
| Database | SQLite, Sequelize, Sequelize CLI migrations and seeders |
| Authentication | JWT, bcrypt |
| Nested data | DataLoader |
| Demo data | `@faker-js/faker` |
| Frontend | React, Vite, React Router (in `web/`) |
| Testing | Jest, Supertest (backend) |
| Planned | `graphql-ws`, Docker Compose |

## Architecture

The Express app serves GraphQL at `/graphql`. The request context holds the authenticated user and a fresh set of DataLoaders. Resolvers check access and pass business operations to services. Nested profile fields use the profile loader.

```mermaid
flowchart LR
    Browser["React app"] --> Vite["Vite dev server"]
    Vite -->|"/graphql"| API["Express + GraphQL"]
    Altair["Altair"] --> API
    API --> Context["Request context"]
    Context --> Resolvers["Resolvers"]
    Resolvers --> Services["Services"]
    Resolvers --> Loaders["DataLoaders"]
    Services --> Models["Sequelize models"]
    Loaders --> Models
    Models --> DB[("SQLite")]
```

| Location | Responsibility |
| --- | --- |
| `src/server.js`, `src/app.js` | Start the HTTP server and configure the GraphQL handler, CORS and request context. |
| `src/config/env.cjs` | Read and validate environment settings. |
| `src/auth/` | Sign and verify tokens, load the current user and enforce access rules. |
| `src/graphql/` | Define the schema, inputs, output types, queries, mutations and loaders. |
| `src/services/` | Register and authenticate users, update profiles and manage follows. |
| `src/db/` | Configure SQLite, define models, run migrations, seed and reset databases. |
| `web/src/graphql/` | Send GraphQL requests and define the frontend operations. |
| `web/src/context/` | Hold the signed-in user and token in memory. |
| `web/src/components/`, `web/src/pages/` | Define the layouts, route protection and screens. |

## Quick start

### 1. Install the backend

Install [Node.js 24 LTS](https://nodejs.org/) and [Git](https://git-scm.com/). Use [Altair](https://altairgraphql.dev/) for the manual API walkthrough. Run the commands from the repository root.

```bash
git clone https://github.com/Matei50/Velora.git
cd Velora
node -v
npm ci
```

### 2. Configure the environment

Copy the template once. Do not overwrite an existing `.env`.

```powershell
Copy-Item .env.example .env
```

On Linux or macOS, use `cp .env.example .env`.

Generate a local signing secret and paste the output into `JWT_SECRET` in `.env`. Do not commit the file or share the secret.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

| Variable | Local example | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | Selects the app environment. |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed frontend origin |
| `DB_STORAGE` | `./data/velora.sqlite` | Development database file |
| `DB_TEST_STORAGE` | `./data/test.sqlite` | Separate test database file |
| `JWT_SECRET` | Locally generated value | Signs and verifies tokens. |
| `JWT_EXPIRES_IN` | `1h` | Example token lifetime. Keep the template value if already set. |

### 3. Prepare the development database (first time only)

On a fresh clone, run the migrations and seed the demo accounts once. If you already have data, check the migration status and skip the seed command if the demo accounts exist.

```bash
npm run db:migrate -- --env development
npm run db:seed -- --env development
```

### 4. Run the backend and the frontend

Use two PowerShell terminals, both opened in the repository root.

**First time**, after steps 1–3:

```powershell
# Terminal 1: backend
npm run dev
```

```powershell
# Terminal 2: frontend
cd web
npm ci
npm run dev
```

**Every day after that:**

```powershell
# Terminal 1: backend
npm run dev
```

```powershell
# Terminal 2: frontend
cd web
npm run dev
```

Do not seed or reset the database on each start. After pulling changes, run `npm ci` again in the folder whose `package-lock.json` changed, and `npm run db:migrate -- --env development` from the root if there are new migrations.

Stop each server with `Ctrl+C`. To run the backend without watch mode, use `npm start` in Terminal 1.

| Address | Default URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| GraphQL endpoint | `http://localhost:3000/graphql` |

The frontend sends its requests to `/graphql` on its own address. The Vite development server forwards them to Express at `http://localhost:<PORT>`, using `PORT` from the root `.env` or `3000` if it is not set. Restart both servers after changing `PORT`. The proxy is set in [`web/vite.config.js`](web/vite.config.js). If port `5173` is busy, Vite picks another one and prints the URL in the terminal.

### 5. Check the API

**Available on `feature/identity-profile`:** the GraphQL API for accounts, profiles and follow relationships, with SQLite migrations, demo data and a local reset command. The React frontend covers registration, login, the signed-in layout and the user's own profile. Dashboard, Feed and Challenges have routes but no content yet. You can also try the API in Altair without the frontend.

In Altair, set the method to `POST` and the endpoint to `http://localhost:3000/graphql`. Use the port from your `.env` if you changed it.

```graphql
query HealthCheck {
  health
}
```

Expected response: `{"data":{"health":"OK"}}`. This checks the endpoint. Use [Flow A](#flow-a-account-profile-and-follow) to check the database and authentication.

## Database

The app uses migrations rather than `sequelize.sync()`. `src/db/config.cjs` maps `development` and `production` to `DB_STORAGE` and `test` to `DB_TEST_STORAGE`. The project does not define a third SQLite file for production.

### Identity models

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : has
    USERS ||--o{ FOLLOWS : follows_as_follower
    USERS ||--o{ FOLLOWS : followed_as_target
    USERS {
        int id PK
        string email UK
        string passwordHash
        string role
    }
    USER_PROFILES {
        int id PK
        int userId FK, UK
        string displayName
        int age
        text bio
        string imageUrl
        string city
    }
    FOLLOWS {
        int id PK
        int followerId FK
        int followedId FK
        datetime createdAt
    }
```

- `users` stores a unique email, a bcrypt hash and a role. New registrations default to `user`.
- `user_profiles.userId` is unique. Registration creates the user and profile in a single transaction. Optional profile fields can be `null`.
- `follows` represents a directed relationship. `followerId` follows `followedId`. A unique index on the pair prevents duplicates, and the service rejects self-follow.
- Deleting a user cascades to their profile and to both incoming and outgoing follow relationships.

### Migration and seed commands

These examples target the test database. Replace `test` with `development` only when working on the development database.

```bash
npm run db:migrate:status -- --env test
npm run db:migrate -- --env test
npm run db:seed -- --env test
```

`db:seed` runs all seeders. The identity seeder uses fixed email addresses, so **do not run it twice on the same populated database**. For a clean demo, use the reset command below. To roll back the latest migration on a disposable database, run `npm run db:migrate:undo -- --env test`. Its `down` step can remove tables and data.

### Reset a local database

**Reset deletes all data in the selected database, including accounts created manually.** Stop the server and close other connections first. Back up any data you want to keep. Choose **one** command:

| Target | Command | File replaced |
| --- | --- | --- |
| Test | `npm run db:reset -- --env test` | `data/test.sqlite` |
| Development | `npm run db:reset -- --env development` | `data/velora.sqlite` |

`src/db/reset.js` requires an explicit `--env`. It refuses production and checks the selected path against the two local files above. It deletes the selected file, runs all migrations, then runs the seeders. If migration fails, seeding stops. Reset is not a backup or an atomic operation.

### Demo accounts
 
It creates **50 accounts, 50 profiles and 100 follows**. Each account follows the next two in the list, wrapping around at the end. Each account therefore starts with two followers and two followed users.

| Role | Example email | Local demo password |
| --- | --- | --- |
| `user` | `runner1@velora.test` through `runner49@velora.test` | `RunnerDemoV07!` |
| `admin` | `admin@velora.test` | `AdminDemoV07!` |

These are public, disposable credentials for local demos only. Do not seed an environment exposed to the public. Use the ID returned by the API rather than assuming a specific SQLite ID.

To inspect the demo accounts in the test database without printing password hashes or writing data:

```bash
node -e "const db = new (require('node:sqlite').DatabaseSync)('./data/test.sqlite', { readOnly: true }); console.table(db.prepare('SELECT id, email, role FROM users ORDER BY id LIMIT 5').all()); db.close();"
```

## Documentation

### Identity API

| GraphQL field | Access | Result |
| --- | --- | --- |
| `register(input: RegisterInput!)` | Public | Creates an account and profile; returns user details. |
| `login(input: LoginInput!)` | Public | Returns a token for the supplied credentials. |
| `me` | Signed in | The current user's ID, email, role and requested profile fields. |
| `userProfile(userId: ID!)` | Public | Public profile fields, without the account email or password hash. |
| `updateMyProfile(input: ProfileInput!)` | Signed in | Updates only the fields supplied for the current user's profile. |
| `followUser(targetUserId: ID!)` | Signed in | Returns `true` when the relationship is created. |
| `unfollowUser(targetUserId: ID!)` | Signed in | Returns `true` when the relationship is removed. |
| `myFollowing` | Signed in | Users the current user follows, with nested profiles. |
| `myFollowers` | Signed in | Users who follow the current user, with nested profiles. |

### Authentication and access checks

Send the token in the HTTP header `Authorization: Bearer <token>`. In Altair, select **Auth → Bearer Token** and paste only the token. Set it in each tab that sends a protected request. Never paste the token into GraphQL variables.

`getUserFromRequest` verifies the token and looks up the user once per request. A missing or invalid token leaves `currentUser` empty. Protected fields use the guards in `src/auth/guards.js`:

- `requireAuth(context)` returns the signed-in user.
- `requireRole(context, requiredRole)` checks the user's role.
- `requireOwner(context, ownerId)` checks ownership. An admin does not automatically pass this check for another user's resource.

The roles are `user` and `admin`. Registration does not accept a role from the client. `updateMyProfile` takes the owner ID from the authenticated user, not from its input.

### GraphQL errors

Check `errors[0].extensions.code`, even when the HTTP response is `200 OK`.

| Code | Example |
| --- | --- |
| `UNAUTHENTICATED` | Invalid login credentials or a protected request without a valid token. |
| `FORBIDDEN` | A signed-in user fails a role or ownership check. |
| `BAD_USER_INPUT` | Duplicate email, short password, invalid target ID, self-follow or duplicate follow. |
| `NOT_FOUND` | Missing profile, missing follow target or an attempt to remove a nonexistent follow. |
| `INTERNAL_SERVER_ERROR` | An unexpected failure handled by the API. |

### Flow A: Account, profile and follow

**P1 · Altair walkthrough** — `Register` → `Login` → `UpdateMyProfile` → `FollowUser` → `MyFollowing`.

[Import the Flow A collection in Altair](docs/altair/flow-a.agc)


Use a running API and a seeded database in the **same environment**. The steps below use development. Keep the GraphQL operation in the **Query** pane and the JSON in **Variables**. Use `{}` for operations that declare no variables. If you repeat the walkthrough, choose a new email for the new account.

#### 1. Register a new account

```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    id
    email
    role
  }
}
```

```json
{
  "input": {
    "email": "alex.flow-a@example.test",
    "password": "LocalFlowA123!",
    "displayName": "Alex"
  }
}
```

Expect `data.register` to contain a new ID, the email and `role: "user"`. Save the ID for the self-follow check. The password must be at least 10 characters and at most 72 bytes.

#### 2. Log in and set the token

```graphql
mutation Login($input: LoginInput!) {
  login(input: $input) {
    token
  }
}
```

```json
{
  "input": {
    "email": "alex.flow-a@example.test",
    "password": "LocalFlowA123!"
  }
}
```

Copy `data.login.token` into **Auth → Bearer Token** for the next requests. Use the same email you chose in step 1. The token expires according to `JWT_EXPIRES_IN`.

#### 3. Update only the city

```graphql
mutation UpdateMyProfile($input: ProfileInput!) {
  updateMyProfile(input: $input) {
    displayName
    city
    bio
    imageUrl
  }
}
```

```json
{
  "input": {
    "city": "Pitești"
  }
}
```

Expect `city` to be `"Pitești"` and `displayName` to remain `"Alex"`. The other fields should be unchanged. Do not send a `userId`.

#### 4. Follow a demo user

Choose a seeded user, not the account you just registered. To get the target ID, run `Login` in a **separate tab** with the credentials below:

```json
{
  "input": {
    "email": "runner1@velora.test",
    "password": "RunnerDemoV07!"
  }
}
```

With the runner's token in that tab, run `Me` with variables `{}`:

```graphql
query Me {
  me {
    id
    email
    role
    profile {
      displayName
      city
    }
  }
}
```

Copy `data.me.id`. **Switch back to Alex's token** for the mutation below. Replace `<runner-id>` with the ID you just copied, keeping the quotes.

```graphql
mutation FollowUser($targetUserId: ID!) {
  followUser(targetUserId: $targetUserId)
}
```

```json
{
  "targetUserId": "<runner-id>"
}
```

Expect `{"data":{"followUser":true}}`. If you send the same request again, expect `BAD_USER_INPUT` because the relationship already exists.

#### 5. Check the relationship

Run this query with Alex's token and variables `{}`:

```graphql
query MyFollowing {
  myFollowing {
    id
    profile {
      displayName
      city
    }
  }
}
```

The result should contain the runner's ID and nested profile. To check the opposite direction, run `MyFollowers` with the **runner's token** and variables `{}`:

```graphql
query MyFollowers {
  myFollowers {
    id
    profile {
      displayName
    }
  }
}
```

The list should include Alex. The seeded runner already has followers, so look for Alex's ID rather than checking that the list has only one entry.

#### Optional checks: public profile and unfollow

To look up a profile without a token, use `UserProfile`. Replace `<runner-id>` with the ID from step 4.

```graphql
query UserProfile($userId: ID!) {
  userProfile(userId: $userId) {
    displayName
    bio
    imageUrl
    city
  }
}
```

```json
{
  "userId": "<runner-id>"
}
```

To remove the relationship, use **Alex's token** and the same `targetUserId` variables as in step 4.

```graphql
mutation UnfollowUser($targetUserId: ID!) {
  unfollowUser(targetUserId: $targetUserId)
}
```

Expect `{"data":{"unfollowUser":true}}`. Run `MyFollowing` again to confirm the runner is no longer listed. A second unfollow should return `NOT_FOUND`.

#### Failing cases

| Operation | Change to the request | Expected code |
| --- | --- | --- |
| `Register` | Repeat the same email with a valid password. | `BAD_USER_INPUT` |
| `Register` | Use a password shorter than 10 characters. | `BAD_USER_INPUT` |
| `Login` | Supply an incorrect password. | `UNAUTHENTICATED` |
| `UpdateMyProfile` | Remove the authorization header. | `UNAUTHENTICATED` |
| `FollowUser` | Use Alex's own ID as `targetUserId`. | `BAD_USER_INPUT` |
| `FollowUser` | Repeat an existing follow. | `BAD_USER_INPUT` |
| `UserProfile` | Set `userId` to `"0"`. | `BAD_USER_INPUT` |
| `UserProfile` | Use a positive ID that is absent from the database. | `NOT_FOUND` |

## Testing

### Run the API against the test database

Prepare the test database once using the [database commands](#database). If it already contains the demo data, skip seeding. Stop the development server before starting another instance on the same port.

**PowerShell** — run this from a fresh terminal:

```powershell
$env:NODE_ENV = 'test'
npm run dev
```

After stopping the server with `Ctrl+C`, run `Remove-Item Env:NODE_ENV` in that terminal to return to the setting in `.env`. On Linux or macOS, use `NODE_ENV=test npm run dev`.

The Altair endpoint stays the same. The server environment, not the Altair tab, selects the database. Log in again after switching databases or resetting one.

### Verification status

| Check | Result |
| --- | --- |
| Migrations and identity seed | All three migrations and the seeder ran on `test.sqlite`. |
| Seed data | 1 admin, 49 regular users, 50 profiles, 100 follows, 0 self-follows and 0 duplicate pairs. |
| Reset | `npm run db:reset -- --env test` rebuilt the schema and reran the seeder. |
| Access guards | All 10 unit tests passed for authentication, role and ownership checks. | 
| Altair | Manual checks covered registration errors, login, profile lookup, follow, unfollow and both connection lists. |

### Backend tests and coverage

Run these commands from the repository root. The `pretest` script applies pending migrations to the test database before Jest runs. You do not need to start the API manually.

```bash
npm test
npm test -- --coverage
```

The suite covers successful requests, error cases, authentication, role checks and ownership. The [Flow A test](tests/api/flowA.test.js) verifies registration, login, profile updates and follow relationships from both users' perspectives. The [seeder test](tests/integration/identitySeeder.test.js) uses an in-memory SQLite database.

Latest local run: **50 tests passed across 10 suites**.

| Statements | Branches | Functions | Lines |
| ---: | ---: | ---: | ---: |
| 84.93% | 78.64% | 91.83% | 84.54% |


### Frontend verification

Run this command from `web/`, not from the repository root:

```powershell
cd web
npm run build
```

| Check | Command in `web/` |
| --- | --- |
| Production build | `npm run build` writes the result to `web/dist/`. |
| Lint | Not available. `web/package.json` has no `lint` script. |
| Automated tests | Not available. `web/package.json` has no `test` script. |

**Manual check.** Start both servers as described in [Quick start](#quick-start). Registration creates a real account in the selected database. To keep it out of the development data, [run the API against the test database](#run-the-api-against-the-test-database).

#### Screenshots

![Velora login screen](docs/screenshots/Login.png)

![Velora profile screen](docs/screenshots/Profile.png)

1. **Register:** open `http://localhost:5173/register` and create an account with a password of at least 10 characters. You should return to `/login` with a confirmation message.
2. **Log in:** use the same email and password.
3. **Dashboard:** you should land on `/dashboard`, with the shared header at the top. The area below it is empty for now.
4. **Log out:** select **Log out**. You should return to `/login`.
5. **Protected route:** open `http://localhost:5173/dashboard` while signed out. You should be redirected to `/login`.

Refreshing the page signs you out, and you need to log in again. This is expected: the session is stored only in memory, not in cookies or browser storage.

### Other flows and shared deliverables

| Flow | Planned operations | Additional documentation |
| --- | --- | --- |
| B · Activities, statistics and goals (P2) | `CreateActivity` → `UpdateActivity` → `MyActivities` → `MyStatistics` → `CreateGoal` → `MyGoals` | SQL query counts before and after DataLoader |
| C · Challenges and leaderboard (P3) | `CreateChallenge` → `JoinChallenge` → `CreateActivity` → `ChallengeDetails` → `Leaderboard` | Full ER diagram and challenge design decisions |
| D · Feed and notifications (P4) | `NotificationReceived` → `Feed` → `LikeActivity` → `AddComment` → `MyNotifications` → `MarkNotificationRead` | Docker commands, generated GraphQL SDL and exported Altair collection |

Docker commands and automated frontend tests are not available yet.

## Who does what

Each person owns a backend module, its tests and part of the frontend. The checklist tracks implementation, not whether a pull request has been merged.

| Person | Responsible for | Frontend |
| --- | --- | --- |
| **P1** | Accounts, profiles and follow relationships | Login, registration and app skeleton |
| **P2** | Activities, statistics and goals | Dashboard |
| **P3** | Challenges and leaderboard | Challenges screen |
| **P4** | Social feed, notifications and Docker | Feed and styling |

### P1: Identity and profiles

- [x] V-01 Project setup and environment configuration
- [x] V-02 User, UserProfile and Follow models, associations and migrations
- [x] V-03 Registration and login
- [x] V-04 Authentication, role and ownership guards
- [x] V-05 Profile API and nested profile loading
- [x] V-06 Follow, unfollow, following and followers
- [x] V-07 Demo accounts, profiles, follows and local database reset
- [x] V-08 Automated tests and Flow A verification
- [x] V-33 Frontend: login, registration and app skeleton

### P2: Activities and analytics

- [ ] V-09 Activity and Goal models
- [ ] V-10 Create, read, update and delete activities
- [ ] V-11 Enums and filters
- [ ] V-12 Pace calculation
- [ ] V-13 Statistics and goals
- [ ] V-14 Core DataLoaders
- [ ] V-15 N+1 audit
- [ ] V-16 Tests and Flow B
- [ ] V-34 Frontend: dashboard

### P3: Challenges and leaderboard

- [ ] V-17 Challenge and participation models
- [ ] V-18 Challenge API
- [ ] V-19 Join and leave, using transactions
- [ ] V-20 Progress calculation
- [ ] V-21 Leaderboard
- [ ] V-22 Demo data
- [ ] V-23 Tests and Flow C
- [ ] V-24 ER diagram and design decisions
- [ ] V-35 Frontend: challenges screen

### P4: Social, real time and delivery

- [ ] V-25 Comment, Like and Notification models
- [ ] V-26 Likes and comments
- [ ] V-27 Feed
- [ ] V-28 Search
- [ ] V-29 Real-time notifications
- [ ] V-30 Docker
- [ ] V-31 Tests and Flow D
- [ ] V-32 Altair collection and final README
- [ ] V-36 Frontend: feed and responsive styling

## Git workflow

1. Work on a feature branch and keep commits focused. For example, `feat(V-07): seed demo users, profiles and follow relationships`.
2. Stage only the files for the change. Keep `.env`, SQLite files, real credentials, tokens and local scratch scripts out of Git.
3. Review the staged diff, push the branch and open a pull request to `main`.


