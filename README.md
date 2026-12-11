# Fluid AI Project — Autonomous AI Agent DOCX Generator

An autonomous agent that turns a plain-language request into a finished, styled Microsoft Word (`.docx`) report. Given a prompt like *"Write a business case for an AI coffee brewer"*, it plans chapters, drafts each one, critiques and refines its own output, and compiles a formatted Word document.

It ships two interchangeable backends that implement the same pipeline:

- **Full-Stack mode** — Node.js/TypeScript server (`server.ts`) + React/Vite UI + Google Gemini SDK. Generates the document and serves it as a browser download.
- **Native Python mode** — FastAPI + `google-generativeai` + `python-docx`. Same workflow, writes the `.docx` to disk.

---

## Contents

- [How it works](#how-it-works)
- [Requirements](#requirements)
- [Quick start (Full-Stack mode)](#quick-start-full-stack-mode)
- [Quick start (Native Python mode)](#quick-start-native-python-mode)
- [API reference](#api-reference)
- [Offline fallback](#offline-fallback)
- [Project structure](#project-structure)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## How it works

Both backends run the same **Plan → Execute → Reflect → Compile** loop:

1. **Plan** — decompose the request into 3–4 chapter outlines.
2. **Execute** — write dense, professional prose for each chapter.
3. **Reflect** — score each draft out of 100, critique it, and refine it (adds metrics, SLA clauses, tables).
4. **Compile** — assemble everything into a styled `.docx`.

```
                 ┌──────────────┐
  prompt ───────►│  Plan        │  chapter outlines
                 └──────┬───────┘
                        ▼
                 ┌──────────────┐
                 │  Execute     │  draft per chapter
                 └──────┬───────┘
                        ▼
                 ┌──────────────┐
                 │  Reflect     │  score + rewrite
                 └──────┬───────┘
                        ▼
                 ┌──────────────┐
                 │  Compile     │──► .docx
                 └──────────────┘
```

The Full-Stack mode streams the loop's progress to the UI as a four-step stepper (Planning → Executing → Reflecting → Compiling).

---

## Requirements

| Tool | Version | Needed for |
| --- | --- | --- |
| Node.js | 20+ (tested on 22) | Full-Stack mode |
| Python | 3.10+ | Native Python mode |
| Google Gemini API key | — | Real generation (both modes) |

Get a key at <https://aistudio.google.com/apikey>.

---

## Quick start (Full-Stack mode)

```bash
npm install
cp .env.example .env      # then set GEMINI_API_KEY in .env
npm run dev
```

Open <http://localhost:3000>. Enter a request, watch the stepper run, download the `.docx`.

Production build:

```bash
npm run build   # bundles the client and the server into dist/
npm start       # runs dist/server.cjs on port 3000
```

Other scripts: `npm run lint` (TypeScript check, `tsc --noEmit`), `npm run clean` (remove `dist/`).

---

## Quick start (Native Python mode)

```bash
python -m venv venv
source venv/bin/activate          # Windows: .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env              # then set GEMINI_API_KEY in .env
python main.py                    # serves on http://localhost:3000
```

`main.py` starts on port **3000** by default. To run it alongside the Node server, bind Uvicorn elsewhere:

```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Interactive API docs are available at `/docs`.

---

## API reference

### Full-Stack mode (`server.ts`)

**`POST /api/agent`** (also aliased at `POST /agent`)

Request:

```json
{
  "request": "Draft a business case for an AI-powered smart coffee brewer named Barista-AI.",
  "guidelines": "Formal tone, include pricing tiers."
}
```

`request` is required (at least 10 characters in Full-Stack mode; the Python schema also caps it at 1000); `guidelines` is optional.

Success response (`201`):

```json
{
  "success": true,
  "message": "Document '...' generated successfully.",
  "docTitle": "...",
  "wordCount": 2400,
  "tasksExecuted": 4,
  "downloadId": "3f9c1a...",
  "tasks": [ { "id": "task-0", "title": "...", "description": "...", "status": "completed", "outputPreview": "..." } ],
  "logs": [ { "id": "...", "timestamp": "...", "type": "info", "message": "..." } ],
  "improvementReport": {
    "originalScore": 78,
    "improvedScore": 96,
    "feedback": "...",
    "changesMade": "..."
  }
}
```

**`GET /api/download/:id`** — streams the compiled `.docx` for a `downloadId` returned above. Documents are cached in memory and are lost when the server restarts.

### Native Python mode (`main.py`)

**`POST /agent`** → `201`

Request is the same shape (`request`, `guidelines`). Response:

```json
{
  "success": true,
  "message": "Document '...' compiled successfully.",
  "word_count": 2400,
  "tasks_executed": 4,
  "docx_file_path": "/path/to/generated.docx",
  "reflection_report": { }
}
```

This mode writes the file to disk and returns its path, rather than serving a download.

```bash
curl -X POST http://127.0.0.1:8000/agent \
  -H "Content-Type: application/json" \
  -d '{"request":"Write a technical spec for an offline-first notes app."}'
```

---

## Offline fallback

If the Gemini call fails — most commonly a rate-limit (`429`) on a shared key — the Full-Stack backend does **not** error out. It logs the failure, switches to a high-fidelity template engine, and still returns a complete `.docx` (flagged as *"offline resilient mode"* in the response `message`). The UI stays functional during demo/offline use.

---

## Project structure

```
├── server.ts                 # Express API + Vite dev server; /api/agent and /api/download/:id
├── src/                      # React UI (Vite + Tailwind)
│   ├── App.tsx               # stepper, logs, download button
│   ├── components/           # CodeIDE, PythonCodebase
│   ├── lib/docxGenerator.ts  # .docx assembly for the Node path
│   └── types.ts
├── main.py                   # FastAPI app (native Python mode)
├── agent.py                  # AutonomousAgent: plan → execute → reflect loop
├── generator.py              # DocumentCompiler: python-docx rendering
├── requirements.txt          # Python deps (pinned)
├── package.json              # Node deps + scripts
└── .env.example              # environment template (no secrets)
```

---

## Configuration

Secrets come from environment variables; nothing is committed.

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Google Gemini API key. Required for real generation. |
| `APP_URL` | Public URL of the deployment, used for self-referential links. Optional locally. |

Copy `.env.example` to `.env` and fill in your values. `.env` is git-ignored.

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `GEMINI_API_KEY is not configured` (Python mode) | `.env` missing or not loaded. Set the key and restart. |
| Response says *"offline resilient mode"* | Gemini failed (often `429` rate limit). The document is still valid — swap to a fresh key for live generation. |
| `GET /api/download/:id` returns `404` | The server restarted; the in-memory document cache was cleared. Re-run the agent. |
| Port `3000` already in use | Run the Python backend on `--port 8000`, or stop the other process. |
| `npm run dev` fails on Windows with a stderr warning | Harmless if the server prints `Server running on …`. |

---

## License

MIT — see [LICENSE](LICENSE).