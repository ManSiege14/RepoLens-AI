# RepoLens AI

RepoLens AI turns a public GitHub URL into a repository profile. Import a project, identify its technology stack, inspect its structure and health signals, and generate a Gemini summary grounded in the analysis.

[GitHub repository](https://github.com/ManSiege14/RepoLens-AI) · [Hosted API health](https://repolens-kt4y.onrender.com/actuator/health) · [Hosted API schema](https://repolens-kt4y.onrender.com/v3/api-docs)

## Demo walkthrough

The home page offers **Explore example report**, which reads a genuine saved analysis
bundled with the frontend, and **Try live analysis**, which opens `/dashboard`.
The example at `/demo` is statically generated and makes no requests to Render,
GitHub or Gemini. Its repository, Git commit and analysis date identify the saved scan.
Live analysis may take about a minute to start on the free backend. Temporary read
failures are retried once, within the original request timeout. Write operations
such as imports, scans and summary generation require an explicit user action.

Open your Vercel deployment or [the local dashboard](http://localhost:3000) after setup. Use a small public repository such as `https://github.com/octocat/Hello-World` for a quick walkthrough.

| Step | What to do | What to look for |
| --- | --- | --- |
| 1. Import | Paste the repository URL on the dashboard and submit it. | The repository appears in recent imports and in the searchable catalog. |
| 2. Analyze | Open the repository and click **Run analysis**. | RepoLens clones and scans the project. The detail page shows the detected technologies, structure, architecture, and health signals. A small repository may have few detections. |
| 3. Re-run | Click **Re-run analysis** on an analyzed repository. | RepoLens scans the current repository and displays the latest saved analysis. |
| 4. Summarize | Click **Generate AI summary** after analysis finishes. | With Gemini configured, the page displays a summary, strengths, concerns, and recommendations based on the snapshot. |

The catalog supports searching and filtering by owner, language, and visibility. Starting an analysis from the repository page queues a background job. You can leave the page and return to see its status. If a job fails, start another run from the same page.

### Review and share a scan

Open **Analysis history** on a repository and select a completed run. Its report records the scanned Git commit, completion time, technology stack and health findings. Evidence links open the matching files at that exact commit. Share the report by copying its page URL.

When a previous completed run exists, the report shows added and removed findings and the change in health score. Use **Compare against** to select another completed run from that repository. To try it on a project you control, scan it, commit a workflow under `.github/workflows/`, then scan again and open the new report.

History starts with the first scan after the history feature is deployed. Previously imported repositories keep their latest results. The next scan creates their first commit-linked report.

## How it works

```mermaid
flowchart LR
    User[Browser] --> Web[Next.js dashboard]
    Web --> API[Spring Boot API]
    API --> GitHub[GitHub API and JGit]
    API --> DB[(PostgreSQL)]
    API --> Gemini[Gemini API]
```

- **Frontend** uses Next.js 16, React 19, TypeScript, and Tailwind CSS in [frontend/](frontend/).
- **Backend** uses Java 21, Spring Boot, and JGit in [backend/](backend/). It imports GitHub metadata, clones repositories for analysis, and sends snapshot facts to Gemini when a summary is requested.
- **Database** uses PostgreSQL with Flyway migrations. Docker Compose publishes local PostgreSQL on port `5433`.

## Run locally

Install Java 21, Node.js 22, npm, and Docker with Docker Compose. Clone the GitHub repository and start PostgreSQL from the project root.

```sh
git clone https://github.com/ManSiege14/RepoLens-AI.git
cd RepoLens-AI
docker compose up -d postgres
```

### Start the backend

For optional AI summaries, copy [backend/.env.example](backend/.env.example) to `backend/.env`, set `GEMINI_ENABLED=true`, and fill in `GEMINI_API_KEY`. You can also supply these settings as environment variables in your IDE run configuration. Start the API from the `backend` directory.

```sh
cd backend
./mvnw spring-boot:run
```

On Windows, use `.\mvnw.cmd spring-boot:run` in PowerShell. The API listens on port `8080` by default. Check [local health](http://localhost:8080/actuator/health) and [local AI status](http://localhost:8080/api/ai/status).

| Backend setting | Purpose |
| --- | --- |
| `DB_URL` | JDBC connection URL. Local default is `jdbc:postgresql://localhost:5433/repolens`. |
| `DB_USERNAME`, `DB_PASSWORD` | Database credentials. The local Compose defaults are both `repolens`. |
| `GITHUB_TOKEN` | Optional token for higher GitHub API rate limits. |
| `GEMINI_ENABLED` | Set to `true` to enable AI summaries. |
| `GEMINI_API_KEY` | Gemini credential, stored on the backend. |
| `GEMINI_MODEL` | Optional model override. Use a model available to your Gemini project. |

### Start the frontend

From the repository root in a second terminal:

```sh
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

On PowerShell, use `Copy-Item .env.example .env.local` and `npm.cmd` if your shell blocks `npm.ps1`. Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:8080` in `frontend/.env.local` and open [localhost:3000](http://localhost:3000). Restart Next.js after changing the local API URL.

## Deploy

### Backend on Render

Deploy the Spring Boot Docker service from `backend/` using [backend/Dockerfile](backend/Dockerfile). Configure the database connection and optional GitHub and Gemini credentials in the Render service environment. Use `/actuator/health` as the health check path. After deploying the latest backend, check that `POST /api/ai/summary` appears in the deployed API schema.

### Frontend on Vercel

1. In Vercel, choose **Add New → Project** and import the GitHub repo `ManSiege14/RepoLens-AI`.
2. Select the **Next.js** framework preset and set **Root Directory** to `frontend`.
3. Leave the install, build, and output settings on their defaults. Vercel uses the frontend package and its `npm run build` script.
4. Add `NEXT_PUBLIC_API_BASE_URL` with the value `https://repolens-kt4y.onrender.com` for Production. Use your own backend origin if deploying a fork. Keep database, GitHub, and Gemini credentials in Render.
5. Click **Deploy**, open the Vercel URL, and run the demo walkthrough. If you change the Vercel environment variable later, redeploy to apply it.

See the [Vercel Git deployment guide](https://vercel.com/docs/git), [root directory setup](https://vercel.com/docs/monorepos), and [environment variable guide](https://vercel.com/docs/environment-variables).

## API reference

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/actuator/health` | Backend health |
| GET | `/api/dashboard/stats` | Catalog totals and technology statistics |
| GET | `/api/repositories` | Search, filter, and paginate repositories |
| POST | `/api/repositories/import` | Import a public repository using `url` |
| GET | `/api/repositories/{id}` | Repository details and latest analysis |
| POST | `/api/analysis` | Analyze an imported repository using `repositoryUrl` |
| POST | `/api/repositories/{id}/runs` | Queue analysis or return the existing active job |
| GET | `/api/repositories/{id}/runs` | List run IDs, timestamps, statuses and commit SHAs |
| GET | `/api/reports/{id}` | Read the saved report for a completed run |
| GET | `/api/ai/status` | Provider availability |
| POST | `/api/ai/summary` | Generate a summary using `repositoryId` |

Use the [OpenAPI schema](https://repolens-kt4y.onrender.com/v3/api-docs) for request and response types.

## Checks and troubleshooting

- From `frontend/`, run `npm run lint`, `npx tsc --noEmit`, and `npm run build`. From `backend/`, run `./mvnw test` or `.\mvnw.cmd test` on Windows.
- **The dashboard times out.** Check the configured backend origin and its health endpoint. A Render free service can take about a minute to wake after idle time. [Render documentation](https://render.com/docs/free#spinning-down-on-idle)
- **The repository does not import.** Use a public GitHub repository URL in the form `https://github.com/owner/repo`. If GitHub rate limits the API, configure `GITHUB_TOKEN` on the backend.
- **The summary is disabled or fails.** Complete analysis first and check `/api/ai/status`. If provider status is available but the request fails, confirm that the deployed schema exposes `POST /api/ai/summary` and that the configured Gemini model supports generation for your key.
