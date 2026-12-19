# RepoLens frontend

Next.js 16 App Router dashboard for the RepoLens Spring Boot API.

## Prerequisites

- Node.js 20+
- The RepoLens backend running (default `http://localhost:8080`)
- PostgreSQL available as documented in the repository root README

## Setup

```bash
cd frontend
npm install
```

Copy environment config:

```bash
cp .env.example .env.local
```

`.env.example` targets the local API. For production, set `NEXT_PUBLIC_API_BASE_URL` to the deployed backend origin with **no trailing slash**.

Do not commit `.env.local`. It is gitignored and can differ per machine.

For local development against the Spring Boot API, use `http://localhost:8080`.
If you point the frontend at a Render free service, the first dashboard load after
the service has been idle can take about a minute.

## Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build
npm run start
npm run lint
```

## What the UI talks to

All requests go to `NEXT_PUBLIC_API_BASE_URL`:

- `GET /api/dashboard/stats`
- `GET /api/repositories` (search, filters, pagination)
- `POST /api/repositories/import`
- `GET /api/repositories/{id}`
- `POST /api/analysis` (uses the imported repository `htmlUrl`)
- `GET /api/ai/status`
- `POST /api/ai/summary` (requires a completed snapshot analysis)

AI summaries are generated only when a provider is available. The UI never invents summary text.

## Workflow

1. Import a public GitHub URL (`https://github.com/owner/repo`).
2. Open the repository details page.
3. Run analysis. That clones the repo on the backend and may take a while.
4. Inspect languages, frameworks, build tools, infrastructure, structure, architecture, and health from persisted API data.
5. If AI is enabled, generate a summary from snapshot facts.

Starting analysis queues a background job. The repository page polls for status and lists saved runs. Open a completed report to inspect its evidence or compare it with another run. Copy the report URL to share the saved result.
