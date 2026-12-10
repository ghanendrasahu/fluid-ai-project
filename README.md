# Fluid AI Project — Autonomous AI Agent DOCX Generator

An autonomous AI agent that turns a vague prompt into a polished Microsoft Word
(`.docx`) report. Built as a "60-Minute Python AI Engineer Autonomous Agent Build
Challenge" — it ships a dynamic React + Vite sandbox UI and a complete backend
that can run in two modes:

1. **Full-Stack UI Mode** (Node.js / TypeScript + Gemini SDK) — a web interface to
   trigger the agent, watch step-by-step progress, inspect generated code live,
   and download styled `.docx` files.
2. **Native Python API Mode** (FastAPI + `python-docx` + `google-generativeai`) —
   a clean Python microservice implementing the same specification.

---

## Architecture Overview

The system implements an autonomous **Plan → Execute → Reflect → Compile** loop:

1. **Deconstruction & Planning** — takes a vague user prompt and decomposes it into
   3–4 detailed chapter outlines.
2. **Autonomous Execution** — generates extensive, dense, professional prose for
   each chapter.
3. **Critic-Reflection** — reviews each generated draft, scores it out of 100,
   critiques it, and performs a high-fidelity refinement pass that injects
   tactical metrics, precise SLAs, and detailed tables.
4. **Professional DOCX Compilation** — formats the text into `.docx` documents with
   a polished slate-indigo typographic scale and structured layout metadata.

```
server.ts ──► Gemini (@google/genai) ──► agent loop ──► docxGenerator.ts ──► .docx
   │                                           ▲
   └──────────── React UI (Vite) ──────────────┘
```

---

## Prerequisites

- **Node.js** 20+ (built and tested on Node 22)
- **Python** 3.10+ (only for the native FastAPI mode)
- A **Google Gemini API key** (required for real generation)

---

## Run the Full-Stack UI & Sandbox

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure the API key — create a `.env` file (copy `.env.example`):

   ```bash
   cp .env.example .env
   # then edit .env and set GEMINI_API_KEY="your_key_here"
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open <http://localhost:3000> to interact with the full sandbox.

Production build:

```bash
npm run build   # compiles the client and bundles the server
npm start       # serves the bundled server
```

---

## Run the Native Python FastAPI Backend

### Step 1 — Open the project in VS Code

`File → Open Folder…` and select this project directory.

### Step 2 — Create and activate a virtual environment

**Windows (PowerShell):**

```powershell
python -m venv venv
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
.\venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3 — Install dependencies

```powershell
pip install -r requirements.txt
```

### Step 4 — Configure environment variables

Create a `.env` file in the project root (or copy `.env.example`) and add your
Google Gemini API key:

```powershell
New-Item -Path .env -ItemType File
Add-Content -Path .env -Value "GEMINI_API_KEY=your_actual_gemini_api_key_here"
```

### Step 5 — Run the FastAPI server

```powershell
python main.py
```

`python main.py` starts on port `3000` by default. To avoid clashing with the web
server, run it directly via Uvicorn on port `8000`:

```powershell
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### Step 6 — Test the API endpoint

```powershell
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:8000/agent" `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"request": "Draft an extensive Business Case and Marketing Proposal for our new AI-powered smart coffee brewer named Barista-AI."}'
```

---

## Project Layout

```
├── server.ts              # Express + Vite dev server, /api/agent endpoint (Gemini)
├── src/                   # React UI (Vite)
│   ├── App.tsx
│   ├── components/        # CodeIDE, PythonCodebase
│   ├── lib/docxGenerator.ts
│   └── types.ts
├── main.py                # FastAPI app (native Python mode)
├── agent.py               # Plan → Execute → Reflect agent loop (Python)
├── generator.py           # python-docx document generation
├── requirements.txt       # Python dependencies
├── package.json           # Node dependencies and scripts
└── .env.example           # Environment variable template (no secrets)
```

---

## Configuration

All secrets are read from environment variables — nothing is committed.

| Variable         | Purpose                                            |
| ---------------- | -------------------------------------------------- |
| `GEMINI_API_KEY` | Google Gemini API key used by the agent            |
| `APP_URL`        | Public URL of the app (self-referential links)     |

Copy `.env.example` to `.env` and fill in your own values. `.env` is git-ignored.

---

## License

Released under the MIT License. See [LICENSE](LICENSE).
