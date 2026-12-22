# Velora

**Every move matters.**

![Node.js 24 LTS](https://img.shields.io/badge/Node.js-24_LTS-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-HTTP-000000?logo=express&logoColor=white)
![GraphQL](https://img.shields.io/badge/GraphQL-code--first-E10098?logo=graphql&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Sequelize-003B57?logo=sqlite&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)

Velora is a fitness activity and social tracking platform. Users can record workouts, set goals, join challenges and follow other athletes.


**Contents:** [Features](#features) · [Tech stack](#tech-stack) · [Architecture](#architecture) · [Quick start](#quick-start) · [Who does what](#who-does-what) · [Documentation](#documentation) · [Git workflow](#git-workflow)

## Features

- **Profiles:** register, log in, edit your profile and follow other users.
- **Activities:** record runs, rides and walks, with distance, duration and pace.
- **Goals and statistics:** set distance goals and see your totals for a chosen period.
- **Challenges:** join challenges and compete on the leaderboard.
- **Social feed:** see public activities, like them and comment.
- **Notifications:** receive them in real time and read them later.
- **Search:** find users, public activities and challenges.

## Tech stack

| Part | Technologies |
| --- | --- |
| **Backend** | Node.js 24 LTS, Express, GraphQL.js (code-first) |
| **Database** | SQLite, Sequelize |
| **Authentication** | JWT, bcrypt |
| **Performance and real time** | DataLoader, graphql-ws |
| **Frontend** | React, Vite |
| **Testing and deployment** | Jest, Supertest, Docker Compose |


## Architecture

How a request will travel through the finished app:

```mermaid
flowchart LR
    Client["React app / Altair"] --> API["Express + GraphQL"]
    API --> Resolvers["Resolvers"]
    Resolvers --> Services["Services<br/>(business rules)"]
    Resolvers --> Loaders["DataLoaders<br/>(nested data)"]
    Services --> Models["Sequelize models"]
    Loaders --> Models
    Models --> DB[("SQLite")]
```

## Quick start

You need [Node.js 24 LTS](https://nodejs.org) and [Git](https://git-scm.com).

```bash
git clone https://github.com/Matei50/Velora.git
cd Velora
npm ci
```

Copy `.env.example` to a new file named `.env`:

```bash
cp .env.example .env
```

In PowerShell, use `Copy-Item .env.example .env`. Then start the server:

```bash
npm run dev
```

| Variable | What it does | Default in `.env.example` |
| --- | --- | --- |
| `PORT` | Port the API listens on | `3000` |
| `NODE_ENV` | `development`, `test` or `production` | `development` |
| `CORS_ORIGIN` | Frontend address allowed to call the API | `http://localhost:5173` |

## Who does what

Each person builds one backend module, its tests and one part of the frontend.

| Person | Responsible for | Frontend |
| --- | --- | --- |
| **P1** | Accounts, profiles and follow | Login, register and app skeleton |
| **P2** | Activities, statistics and goals | Dashboard |
| **P3** | Challenges and leaderboard | Challenges screen |
| **P4** | Social feed, notifications and Docker | Feed and styling |

### P1: Identity and profiles

- [x] V-01 Project setup and environment configuration
- [ ] V-02 User, Profile and Follow models
- [ ] V-03 Register and login
- [ ] V-04 Access checks (logged in, role, owner)
- [ ] V-05 Profile API
- [ ] V-06 Follow and unfollow
- [ ] V-07 Demo users
- [ ] V-08 Tests and Flow A
- [ ] V-33 Frontend: login, register and app skeleton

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

## Documentation

When your part works, replace its "To be added" line below and tick your tasks above.

### Flow A: Account, profile and follow (P1)

`Register` → `Login` → `UpdateMyProfile` → `FollowUser` → `MyFollowing`

_To be added: variables, expected results, one failing case and the roles and error codes._

### Flow B: Activities, statistics and goals (P2)

`CreateActivity` → `UpdateActivity` → `MyActivities` → `MyStatistics` → `CreateGoal` → `MyGoals`

_To be added: variables, expected results, one failing case and the SQL query count before and after DataLoader._

### Flow C: Challenge and leaderboard (P3)

`CreateChallenge` → `JoinChallenge` → `CreateActivity` → `ChallengeDetails` → `Leaderboard`

_To be added: variables, expected results, one failing case, the ER diagram and 3 to 5 design decisions._

### Flow D: Feed and notifications (P4)

`NotificationReceived` → `Feed` → `LikeActivity` → `AddComment` → `MyNotifications` → `MarkNotificationRead`

_To be added: variables, expected results, one failing case, Docker commands and links to the generated schema and the Altair collection._

### Shared commands 

_To be added: database migrations and seeders, tests and coverage, and how to start the frontend._

## Git workflow

1. Create a branch for your task.
2. Make small commits with clear messages, such as `feat(V-02): add identity models and migrations`.
3. Open a pull request to `main`.


