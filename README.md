# RepoLens AI

GitHub repository intelligence: import public repositories, analyze stacks and structure, and inspect health signals.

## Architecture

- **Backend:** Java 21, Spring Boot, PostgreSQL, Flyway, GitHub API, JGit (`backend/`)
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS (`frontend/`)
- **Database:** PostgreSQL 17 via Docker Compose (host port **5433**)

## Backend

```bash
docker compose up -d
```

Configure `backend/src/main/resources/application.properties` or environment variables. Defaults:

- JDBC URL `jdbc:postgresql://localhost:5433/repolens`
- User/password `repolens` / `repolens`
- HTTP port **8080**

Optional:

- `GITHUB_TOKEN` for GitHub API rate limits
- `GEMINI_ENABLED` / `GEMINI_API_KEY` for AI providers (status and optional summaries)

For local Gemini setup, copy `backend/.env.example` to `backend/.env` and enter your
key there. Git ignores that file. On Render, set both variables on the backend service.

Run the Spring Boot application from `backend/` (IDE or Maven).

API origin: `http://localhost:8080`

## Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Default API URL in `.env.example` is `http://localhost:8080`. Keep production URLs in your local `.env.local` or deployment settings; do not commit secrets.

App: [http://localhost:3000](http://localhost:3000)

See `frontend/README.md` for UI workflows and the endpoints used.

## API surface

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/dashboard/stats` | Catalog statistics |
| GET | `/api/repositories` | Search, filter, paginate imports |
| POST | `/api/repositories/import` | Import from a GitHub URL |
| GET | `/api/repositories/{id}` | Details, analysis, snapshot |
| POST | `/api/analysis` | Analyze an imported repo by `htmlUrl` |
| GET | `/api/ai/status` | AI provider availability |
| POST | `/api/ai/summary` | Generate an AI summary from snapshot analysis (`repositoryId`) |
