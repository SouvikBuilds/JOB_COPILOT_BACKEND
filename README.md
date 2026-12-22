# Job Copilot

A self-hosted assistant for finding jobs. It reads your resume, collects openings from company job boards, and uses an LLM to score how well each one fits you. You review the matches, approve the good ones and keep track of where you applied.

It is made for one person running it on their own computer. It never applies to a job for you.

## Features

- Turns a PDF resume into a structured profile
- Fetches jobs from Greenhouse, Lever and Ashby job boards
- Keeps only the titles and locations you care about
- Scores each job from 0 to 100, with a short reason
- Tracks jobs as scored, approved, rejected or applied
- Fetches and scores new jobs every morning while the server is running

## How it works

1. **Resume:** your PDF is converted to text, and the LLM extracts a profile. The profile is saved in MongoDB. Its sections are also stored in Qdrant as embeddings, which are created on your computer.
2. **Fetch:** jobs are downloaded from the companies in `src/data/companies.json`, filtered by title and location, and saved.
3. **Score:** for each new job, the most relevant parts of your resume are found in Qdrant and sent to the LLM with the job description.

**Built with:** Node.js, Express, MongoDB, Qdrant, Groq, Transformers.js, React, Vite and Tailwind CSS.

The project has two repositories: this one (the backend) and [the frontend](https://github.com/SouvikBuilds/JOB_COPILOT_FRONTEND).

## Setup

### What you need

- [Node.js](https://nodejs.org) 22.12 or newer
- [Git](https://git-scm.com)
- [Docker](https://docs.docker.com/get-started/get-docker/), to run MongoDB and Qdrant
- A [Groq API key](https://console.groq.com/keys)
- About 2 GB of free disk space

The commands below are for macOS, Linux, or Git Bash on Windows.

### 1. Get the code

```bash
mkdir job-copilot
cd job-copilot
git clone https://github.com/SouvikBuilds/JOB_COPILOT_BACKEND.git server
git clone https://github.com/SouvikBuilds/JOB_COPILOT_FRONTEND.git client
```

### 2. Start MongoDB and Qdrant

```bash
docker run -d --name jobcopilot-mongo -p 127.0.0.1:27017:27017 -v jobcopilot_mongo:/data/db mongo:8
docker run -d --name jobcopilot-qdrant -p 127.0.0.1:6333:6333 -v jobcopilot_qdrant:/qdrant/storage qdrant/qdrant
```

After restarting your computer, start them again with `docker start jobcopilot-mongo jobcopilot-qdrant`.

### 3. Set up and start the backend

```bash
cd server
npm install
mkdir -p public/uploads
cp .env.sample .env
```

Open `.env` and set `GROQ_API_KEY`. The other values already match the steps above. Then start the server:

```bash
npm run dev
```

The first start downloads an embedding model of about 450 MB, so it can take several minutes. It is ready when you see `Server is running on http://localhost:8000`.

### 4. Set up and start the frontend

In a second terminal, from the `job-copilot` folder:

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

Open <http://localhost:5173>.

### 5. First use

1. Open **Resume** and upload your resume as a PDF, up to 5 MB.
2. Open **Jobs** and click **Fetch new jobs**.
3. Click **Score new jobs**. It scores up to 20 jobs at a time and can take a minute or more.
4. Approve or reject each match. Approved jobs have a link to the application page.

Upload your resume before scoring. Without one, scores mean nothing, and scored jobs are not scored again.

## Make it yours

The defaults look for intern and entry-level jobs in India. Change these files to suit you:

- **Companies:** `src/data/companies.json`. Each entry needs a `platform` (`greenhouse`, `lever` or `ashby`), a `company` name, and a `slug`, which is the company's name in its job board address. For `https://jobs.lever.co/fampay`, the slug is `fampay`.
- **Titles and locations:** the `INCLUDE`, `EXCLUDE` and `LOCATIONS` lists in `src/utils/filterJobs.js`.
- **Scoring rules:** `src/prompt/scoreJob.js`. The prompt says the candidate is a fresher or intern, so change it if you are more experienced.
- **Daily run:** `src/jobs/daily.cron.js`. It runs at 8 AM India time and scores up to 50 jobs. A run is skipped if the server is off at that time.

## Environment variables

Backend, in `server/.env`:

| Variable | Description |
|---|---|
| `PORT` | API port. The frontend expects `8000`. |
| `ORIGIN` | Frontend address, with no slash at the end |
| `MONGO_URI` | MongoDB address without a database name, trailing slash or query string |
| `DB_NAME` | Database name |
| `QDRANT_URL` | Qdrant address. API keys are not supported yet, so use a local Qdrant. |
| `GROQ_API_KEY` | Your Groq API key |
| `GROQ_MODEL` | A Groq model that supports JSON output |

Frontend, in `client/.env`:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend address, ending in `/api/v1` |

## API

All routes start with `/api/v1`.

| Method | Route | Description |
|---|---|---|
| `GET` | `/resume` | Get the saved resume |
| `POST` | `/resume/upload` | Upload a PDF in the `resume` form field. Replaces the saved resume. |
| `GET` | `/jobs?status=scored` | List jobs. `status` is optional. |
| `POST` | `/jobs/fetch` | Fetch, filter and save jobs |
| `POST` | `/jobs/score?limit=20` | Score new jobs, 50 at most |
| `PATCH` | `/jobs/:jobId/status` | Send `{ "newStatus": "approved" }`, `"rejected"` or `"applied"` |

## Privacy and security

- **There is no login.** Anyone who can reach the API can read your resume and use your Groq quota. Keep it on your own computer, and don't put it on the internet without adding authentication.
- **Your resume text and the job descriptions are sent to Groq.** Embeddings are created locally.
- **Uploaded PDFs stay in `server/public/uploads`** until you delete them.
- Never commit your `.env` file.

## Troubleshooting

- **`ECONNREFUSED` when the server starts:** MongoDB or Qdrant isn't running. Check with `docker ps`.
- **"The server did not respond" in the browser:** check that the backend is running, and that `ORIGIN` is exactly `http://localhost:5173`.
- **Resume upload fails:** check that `server/public/uploads` exists and that your Groq key is correct. The server terminal shows the full error.
- **"Port 5173 is already in use" or "Found another Vite dev process":** the frontend is probably running in another terminal. It always uses this port, because the backend only accepts requests from that address.
- **Fetching finds no new jobs:** the title and location filters may be too strict. See [Make it yours](#make-it-yours).

## Contributing

Issues and pull requests are welcome. Run `npm run lint` and `npm run build` in `client` before opening a frontend pull request.
